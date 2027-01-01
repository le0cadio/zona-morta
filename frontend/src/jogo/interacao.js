// ---------- interação ----------
let use = null;
const _k1v = new T3.Vector3();
function findUse() {
  updTroca();
  use = null;
  let b = 9;
  const c = (d, o) => {
    if (d < b) {
      b = d;
      use = o;
    }
  };
  if (mode === 'lobby')
    for (const u of W.uses) {
      const d = Math.hypot(u.x - P.x, u.z - P.z);
      if (d < u.r)
        c(d, {
          t:
            u.go === 'fish'
              ? fish
                ? fish.bite
                  ? 'PUXE!'
                  : 'Esperando a boia afundar'
                : `Pescar (${FISH_MAX - daily('fish').n} hoje)`
              : u.t,
          hot: u.go === 'fish' && fish?.bite,
          f: () =>
            u.go === 'fish'
              ? doFish()
              : u.go === 'duelo'
                ? act('duelo')
                : u.go === 'arena'
                  ? net.propose(0)
                  : u.go === 'fase'
                    ? net.propose(u.n)
                    : u.go
                      ? act(u.go)
                      : tip(u.t),
        });
    }
  if (mode === 'play') {
    for (const h of W.chests)
      if (!h.open || h.items.length) {
        const d = Math.hypot(h.x - P.x, h.z - P.z);
        if (d < 2.1 && Math.abs(h.y - P.y) < 2)
          c(d, { t: h.open ? 'Ver o que sobrou' : h.lock ? 'Arrombar baú' : 'Abrir baú', f: () => openChest(h) });
      }
    for (const o of W.o2s)
      if (!o.used) {
        const d = Math.hypot(o.x - P.x, o.z - P.z);
        if (d < 2)
          c(d, {
            t: 'Usar oxigênio',
            f: () => {
              o.used = true;
              o.m.visible = false;
              W.o2 = 100;
              snd.play('item');
              feed('Oxigênio cheio', '#48d6ea');
            },
          });
      }
    if (extract && Math.hypot(extract.x - P.x, extract.z - P.z) < 2.3)
      c(0, {
        t: ehPortal3(run.n) ? 'Ir para o mundo 3' : run.coop ? 'Extrair com o grupo' : 'Extrair',
        f: () => win(),
      });
    (W.objs || []).forEach(
      (o, j) =>
        o.e <= etapa() &&
        o.k !== 'fenda' &&
        !['circulo', 'tiro', 'carrinho'].includes(verbo(o)) &&
        !(deLevar(o) && (P.ride != null || P.leva != null)) &&
        o.pts.forEach((p, i) => {
          if (p.done || p.lig || (o.k === 'radio' && run.def && !run.def.fa)) return;
          const d = Math.hypot(p.x - P.x, p.z - P.z);
          if (d < 2.2 && P.y < 1.6)
            c(
              d - 1.5, // a missão vem antes de baú e passagem
              run.def && o.k === 'radio'
                ? { t: 'Girar a antena', hot: 1, f: giraAntena }
                : {
                    t: OBJ[o.k][1],
                    f: () =>
                      o.k === 'radio'
                        ? ligaRadio()
                        : deLevar(o)
                          ? pegaNucleo(i)
                          : verbo(o) === 'janela'
                            ? ligaValvula(j, i)
                            : objHit(j, i),
                  },
            );
        }),
    );
    if (P.leva != null)
      c(8, { t: levando()?.k === 'sobrev' ? 'Largar o sobrevivente' : 'Largar o núcleo', f: largaNucleo });
    if (P.leva != null && W.farol && Math.hypot(W.farol.x - P.x, W.farol.z - P.z) < 3.2)
      c(-1, { t: levando()?.k === 'sobrev' ? 'Deixar no farol' : 'Acender com o núcleo', hot: 1, f: entregaNucleo });
    (W.worms || []).forEach((w, i) => {
      const d = Math.hypot(w.x - P.x, w.z - P.z);
      if (P.ride == null && !w.ride && podeMontar(w) && (w.stun > 0 || P.cr) && d < (w.tipo ? 4 : 5.5))
        c(-0.8, { t: 'Montar: ' + nomeW(w).toLowerCase(), hot: 1, f: () => rideOn(i) });
    });
    for (const t of W.tuneis || [])
      for (const s of [0, 1])
        if (Math.hypot(t[s][0] - P.x, t[s][1] - P.z) < 1.5 && P.y < 1)
          c(0.2, { t: W.kind === 'sub' ? 'Entrar no duto' : 'Descer pela passagem', f: () => passagem(t[1 - s]) });
    if (P.ride != null && !(P.rodeo > 0)) c(-2, { t: 'Descer', f: () => rideOff() });
    for (const m of net.mates())
      if (m.down && !P.rev) {
        const d = Math.hypot(m.x - P.x, m.z - P.z);
        if (d < 2.4) {
          const ok = seguro(m.x, m.z);
          c(
            -3,
            ok
              ? {
                  t: 'Levantar ' + m.name + ' (' + Math.ceil(jaLevantou(m.code)) + ' s)',
                  hot: 1,
                  f: () => {
                    soltar();
                    P.rev = { c: m.code, t: jaLevantou(m.code) };
                    tip('Fique perto e não atire');
                  },
                }
              : P.drag
                ? { t: 'Soltar ' + m.name, f: soltar }
                : {
                    t: 'Arrastar ' + m.name,
                    hot: 1,
                    f: () => {
                      P.drag = m.code;
                      tip('Leve ' + m.name + ' para longe dos inimigos');
                    },
                  },
          );
        }
      }
    if (P.down) use = null;
  }
  // perto de um amigo de pé: o botão aparece em cima dele
  if (!P.down && !T && !ui && !run?.duelo)
    for (const m of net.all().values()) {
      const d = m.ch && !m.down && net.aqui(m) ? Math.hypot(m.x - P.x, m.z - P.z) : 9;
      if (d < 2.8) c(d + 1, { t: 'Trocar com ' + m.name, em: m, f: () => pedeTroca(m) });
    }
  const p = $('use');
  let lugar = null;
  if (use?.em) {
    cam.updateMatrixWorld();
    const v = _k1v.set(use.em.x, use.em.y + 3, use.em.z).project(cam);
    if (v.z < 1 && Math.abs(v.x) < 0.8 && Math.abs(v.y) < 0.85) lugar = v;
  }
  p.style.left = lugar ? (lugar.x * 0.5 + 0.5) * 100 + '%' : '';
  p.style.top = lugar ? clamp((0.5 - lugar.y * 0.5) * 100, 16, 66) + '%' : '';
  p.style.bottom = p.style.right = lugar ? 'auto' : '';
  p.style.transform = lugar ? 'translate(-50%, -50%)' : '';
  p.style.animation = lugar ? 'none' : '';
  p.hidden = !use;
  p.classList.toggle('hot', !!use?.hot);
  if (use && p.dataset.t !== use.t) {
    p.dataset.t = use.t;
    p.innerHTML = (touch ? '' : '<kbd>E</kbd>') + esc(use.t);
  }
}

function passagem(b) {
  soltar();
  const f = $('fade');
  f.className = '';
  void f.offsetWidth;
  f.className = 'on';
  snd.noise(0.5, 500, 0.3);
  setTimeout(() => {
    if (mode !== 'play') return;
    P.x = b[0];
    P.z = b[1];
    P.y = 0;
    P.vx = P.vz = 0;
    P.inv = Math.max(P.inv, 0.8);
    if (!net.guest())
      for (const e of E)
        if (e.T === P) {
          e.see = false;
          e.lost = 9;
          e.inv = null;
        }
    ct('segredo');
  }, 260);
}
