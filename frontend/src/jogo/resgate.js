// ---------- resgate: arrastar até um lugar seguro e levantar em 10 segundos ----------
const REV = 10;
// resgate interrompido não volta ao zero: o que já foi feito vale por 12 segundos
const jaLevantou = c => (P.rvG?.c === c && time < P.rvG.ate ? P.rvG.t : REV);
const caido = () => net.mates().find(m => m.code === P.drag) || null;
// seguro: nenhum inimigo colado, e nenhum enxergando o lugar
function seguro(x, z) {
  for (const e of E) {
    if (e.dead || !e.t) continue;
    const dx = x - e.x,
      dz = z - e.z,
      d = Math.hypot(dx, dz);
    if (d < 9) return false;
    if (d < (isBoss(e) ? 34 : 24) && e.st !== 'idle' && !ray(W, e.x, 1.5, e.z, dx / d, -0.02, dz / d, d - 0.4).hit)
      return false;
  }
  return true;
}
function soltar() {
  if (P.drag) {
    net.to(P.drag, { t: 'dg', s: 1 });
    P.drag = null;
  }
  P.rev = null;
}
function updRev(dt) {
  if (P.down) return;
  const m = P.drag && caido();
  if (P.drag && (!m || !m.down || Math.hypot(m.x - P.x, m.z - P.z) > 5)) soltar();
  if (P.drag && time > (P.dgT || 0)) {
    P.dgT = time + 0.09;
    const v = vdir(P.yaw, 0);
    let x = P.x - v.x * 1.15,
      z = P.z - v.z * 1.15;
    if (hits(W, x, P.y + 0.1, z, 0.25, 0.6)) {
      x = P.x;
      z = P.z;
    }
    net.to(P.drag, { t: 'dg', x: R2(x), y: R2(P.y), z: R2(z) });
  }
  const r = P.rev;
  if (r) {
    const q = net.mates().find(o => o.code === r.c);
    if (!q || !q.down) P.rev = null;
    else if (Math.hypot(q.x - P.x, q.z - P.z) > 2.6) {
      P.rev = null;
      tip('Você se afastou');
    } else if (inp.fire) {
      P.rev = null;
      tip('Resgate interrompido');
    } else if (!seguro(q.x, q.z)) {
      P.rev = null;
      tip('Inimigo por perto. Leve ' + q.name + ' para longe.');
    } else {
      r.t -= dt;
      P.rvG = { c: r.c, t: r.t, ate: time + 12 };
      if (time > (r.s || 0)) {
        r.s = time + 0.25;
        net.to(r.c, { t: 'rg', v: R2(r.t) });
      }
      if (r.t <= 0) {
        P.rev = P.rvG = null;
        net.to(r.c, { t: 'rv' });
        ct('levantou');
        snd.play('heal');
        feed('Você levantou ' + q.name, '#9be36a');
      }
    }
  }
}
function die() {
  if (mode !== 'play') return;
  if (!P.down && (net.mates().some(m => !m.down) || net.espera())) return goDown();
  soltar();
  if (run.arena) {
    P.venceu = false;
    P.down = 0;
    net.cast({ t: 'lv' });
    return endArena();
  }
  P.venceu = false;
  ct('caiu');
  ajusta(-0.17);
  P.down = 0;
  net.cast({ t: 'lv' });
  const r = run,
    b = bank(0.5);
  mode = 'end';
  music.stop();
  snd.play('boom');
  panel(
    'Você caiu',
    `<p>${nomeFase(r.n)}, ${r.kills} ${r.kills === 1 ? 'inimigo eliminado' : 'inimigos eliminados'}. Metade da mochila ficou para trás.</p>${textoQueda()}${rows(
      [
        ['Prata perdida', '-' + b.l.silver],
        ['Ouro perdido', '-' + b.l.gold],
        ['Armas perdidas', '-' + b.lost],
      ],
    )}${b.keep.length ? '<p>Você salvou:</p>' + chips(b.keep) : ''}<div class="acts"><button class="pri" data-a="tentar" data-n="${r.n}">Tentar de novo</button><button data-a="lobby">Voltar ao lobby</button></div>`,
    true,
  );
}
