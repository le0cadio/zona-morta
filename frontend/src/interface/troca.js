// ---------- troca entre amigos ----------
// Dois lados montam uma oferta e confirmam. Quem tem o menor código é o líder: só ele fecha a troca.
// Depois de confirmar, o outro lado fica travado até o líder responder, então ninguém perde nem duplica item.
const POTS = 10;
let trT,
  T = null,
  trocaT = 0;
// poção além do limite vira prata
function ganhaPot(n = 1) {
  const c = Math.max(0, Math.min(n, POTS - S.pots));
  S.pots += c;
  return c;
}
const vazioT = () => ({ w: [], b: {}, p: 0, s: 0 }),
  inicial = w => (w.k === 'pistola' || w.k === 'faca') && w.r === 0 && w.l === 1,
  armasT = () => {
    const v = {};
    return [...(run ? run.items : []), ...S.inv].filter(w => !v[w.k] && (v[w.k] = 1));
  },
  prataT = () => (run ? run.silver : S.silver),
  pente = w => (run ? P.guns.find(q => q.w.id === w.id) || (run.st[w.id] = stored(w)) : null),
  balasT = w => {
    if (WEAP[w.k].melee) return 0;
    if (!run) return S.am[w.k] || 0;
    const q = pente(w);
    return q.am + q.res;
  };
const amigoT = c => [...net.all().values()].find(p => p.code === c),
  pertoT = p => !!p && net.aqui(p) && Math.hypot(p.x - P.x, p.z - P.z) < 6 && !p.down;
function pedeTroca(p) {
  if (T || time < trocaT) return tip('Espere um pouco para pedir de novo');
  trocaT = time + 4;
  net.to(p.code, { t: 'tr', a: 'pe' });
  tip('Pedido de troca enviado para ' + p.name);
}
function abreTroca(p) {
  T = {
    c: p.code,
    n: p.name,
    meu: vazioT(),
    rm: 0,
    dele: { w: [], b: [], p: 0, s: 0 },
    rd: 0,
    ok: false,
    okd: false,
    lider: net.me() < p.code,
  };
  if (P.ride != null) rideOff();
  telaTroca();
}
// o que o outro lado enxerga da minha oferta
function publica() {
  const L = armasT(),
    a = id => L.find(w => w.id === +id);
  return {
    w: T.meu.w
      .map(a)
      .filter(Boolean)
      .map(w => ({ k: w.k, r: w.r, l: w.l, a: balasT(w) })),
    b: Object.entries(T.meu.b)
      .filter(([id, n]) => n > 0 && a(id) && !T.meu.w.includes(+id))
      .map(([id, n]) => ({ k: a(id).k, n: Math.min(n, balasT(a(id))) })),
    p: Math.min(T.meu.p, S.pots),
    s: Math.min(T.meu.s, prataT()),
  };
}
// nada do que chega pela rede é usado sem conferir
function limpaT(o) {
  const N = (v, b) => (Number.isFinite(+v) ? clamp(Math.floor(+v), 0, b) : 0),
    L = v => (Array.isArray(v) ? v.slice(0, 40).filter(q => q && Object.hasOwn(WEAP, q.k)) : []);
  o = o && typeof o === 'object' ? o : {};
  return {
    w: L(o.w).map(q => ({ k: q.k, r: N(q.r, RAR.length - 1), l: Math.max(1, N(q.l, LMAX)), a: N(q.a, 5000) })),
    b: L(o.b).map(q => ({ k: q.k, n: N(q.n, 5000) })),
    p: N(o.p, POTS),
    s: N(o.s, 1e7),
  };
}
const diz = (a, o) => net.to(T.c, { t: 'tr', a, ...o });
function mudei() {
  if (!T || T.ok) return;
  clearTimeout(trT);
  T.pend = 0;
  T.rm++;
  T.okd = false;
  T.pub = publica();
  diz('of', { r: T.rm, o: T.pub });
  ladoTroca();
}
function chegaTroca(p, d) {
  if (d.a === 'pe') {
    if (T || askF || P.down || !pertoT(p) || (mode !== 'lobby' && mode !== 'play'))
      return net.to(p.code, { t: 'tr', a: 'nao' });
    return ask(
      p.name + ' quer trocar itens com você',
      () => {
        if (T || !pertoT(p)) return;
        net.to(p.code, { t: 'tr', a: 'si' });
        abreTroca(p);
      },
      () => net.to(p.code, { t: 'tr', a: 'nao' }),
      12,
    );
  }
  if (d.a === 'nao') return tip(p.name + ' não pode trocar agora');
  if (d.a === 'si') {
    // só vale como resposta a um pedido recente
    if (!T && time < trocaT + 12 && trocaT) {
      trocaT = 0;
      if (pertoT(p) && !P.down) abreTroca(p);
      else net.to(p.code, { t: 'tr', a: 'fim' });
    }
    return;
  }
  if (!T || T.c !== p.code) return;
  switch (d.a) {
    case 'of':
      T.dele = limpaT(d.o);
      T.rd = d.r | 0;
      T.ok = T.okd = false;
      snd.play('coin');
      break;
    case 'ok':
      if (d.m !== T.rd || d.d !== T.rm) return;
      if (T.pend) return;
      T.okd = true;
      if (T.lider && T.ok) return fecha2();
      break;
    case 'mu':
      T.okd = false;
      if (T.lider) diz('so');
      break;
    case 'so':
      T.ok = false;
      break;
    case 'vai':
      if (!T.lider && T.ok && d.m === T.rd && d.d === T.rm) executa();
      return;
    case 'fim':
      if (!T.saindo) {
        diz('fim');
        tip(p.name + ' encerrou a troca');
      }
      return fimTroca();
  }
  ladoTroca();
}
function confirmaT() {
  if (!T || T.ok || !cabeT()) return;
  // mexeu no controle e confirmou logo em seguida: manda a oferta antes
  if (T.pend) mudei();
  T.ok = true;
  diz('ok', { m: T.rm, d: T.rd });
  if (T.lider && T.okd) return fecha2();
  ladoTroca();
}
function fecha2() {
  diz('vai', { m: T.rm, d: T.rd });
  executa();
}
function mudaT() {
  if (!T?.ok) return;
  diz('mu');
  if (T.lider) T.ok = false;
  ladoTroca();
}
function saiTroca() {
  if (!T) return;
  diz('fim');
  // travado: espera a resposta do líder, porque a troca pode já ter sido fechada
  if (T.ok && !T.lider) {
    T.saindo = 1;
    if (ui === 'troca') closeP();
  } else fimTroca();
}
function fimTroca() {
  T = null;
  if (ui === 'troca') closeP();
}
// chamado a cada quadro: afastou, caiu ou mudou de lugar, acabou
function updTroca() {
  if (!T) return;
  const p = amigoT(T.c);
  if (!p) return fimTroca();
  if (!T.saindo && (!pertoT(p) || P.down || (mode !== 'lobby' && mode !== 'play'))) {
    tip('Troca encerrada: vocês se afastaram');
    saiTroca();
  } else if (!T.saindo && ui !== 'troca') saiTroca();
}
const cabeT = () => S.pots - T.meu.p + T.dele.p <= POTS;
function executa() {
  const { meu, dele, n } = T,
    pub = T.pub || { s: 0, p: 0 },
    L = armasT();
  // sai o que é meu
  for (const [id, q] of Object.entries(meu.b)) {
    const w = L.find(w => w.id === +id);
    if (!w || meu.w.includes(+id) || !(q > 0)) continue;
    if (!run) S.am[w.k] = Math.max(0, (S.am[w.k] || 0) - q);
    else {
      const s = pente(w),
        r = Math.min(s.res, q);
      s.res -= r;
      s.am = Math.max(0, s.am - (q - r));
    }
  }
  for (const id of meu.w) {
    const w = L.find(w => w.id === id);
    if (!w) continue;
    S.inv = S.inv.filter(o => o.k !== w.k);
    delete S.am[w.k];
    if (run) {
      run.items = run.items.filter(o => o.k !== w.k);
      P.guns = P.guns.filter(q => q.w.k !== w.k);
      delete run.st[id];
    }
  }
  S.pots = Math.max(0, S.pots - pub.p);
  if (run) run.silver = Math.max(0, run.silver - pub.s);
  else S.silver = Math.max(0, S.silver - pub.s);
  // as duas armas de início sempre voltam, simples
  for (const w of START()) if (!S.inv.some(o => o.k === w.k)) S.inv.push({ ...w, id: S.nid++ });
  // entra o que veio
  for (const q of dele.w) {
    const w = { id: S.nid++, k: q.k, r: q.r, l: q.l };
    if (run) {
      const tem = [...run.items, ...S.inv, ...P.guns.map(g => g.w)].find(o => o.k === w.k);
      if (!tem) {
        run.items.push(w);
        run.st[w.id] = WEAP[w.k].melee ? { w, am: 0, res: 0 } : mk(w, q.a);
        feed(WEAP[w.k].n + ' na mochila', RAR[w.r].c);
      } else {
        // já tem essa arma: fica com o melhor das duas e ganha o valor da pior em prata, como na ilha
        run.silver += sellVal(w.r > tem.r ? { ...tem } : w);
        tem.r = Math.max(tem.r, w.r);
        tem.l = Math.max(tem.l, w.l);
        feed(WEAP[w.k].n + ' melhorada: ' + RAR[tem.r].n.toLowerCase() + ', nível ' + tem.l, RAR[tem.r].c);
        if (q.a) balasPara(w.k, q.a);
      }
    } else {
      S.inv.push(w);
      if (q.a) S.am[w.k] = (S.am[w.k] || 0) + q.a;
    }
  }
  norm(S);
  for (const q of dele.b) balasPara(q.k, q.n);
  ganhaPot(dele.p);
  if (run) run.silver += dele.s;
  else S.silver += dele.s;
  if (run) {
    if (!P.guns.length) P.guns.push(stored(S.inv.find(w => w.k === 'faca')));
    P.gi = Math.min(P.gi, P.guns.length - 1);
    P.rel = 0;
    vmKey = '';
  } else loadout();
  store.save();
  T = null;
  if (ui === 'troca') closeP();
  snd.play('win');
  toast('Troca feita');
  ct('troca');
  feed('Troca com ' + n, '#bfe08a');
  hud();
}
// bala serve em qualquer arma de fogo; munição explosiva só na mesma arma
function balasPara(k, n) {
  const L = armasT().filter(w => !WEAP[w.k].melee),
    igual = L.find(w => w.k === k),
    ok = w => !WEAP[w.k].aoe,
    mao = run && ok(gun().w) && !isM(gun().w.k) ? L.find(w => w.id === gun().w.id) : null,
    w = igual || (WEAP[k].aoe ? null : mao || L.find(ok));
  if (!w) return feed('Munição de ' + WEAP[k].n + ' perdida: falta a arma', '#ff9aa6');
  if (run) pente(w).res += n;
  else S.am[w.k] = (S.am[w.k] || 0) + n;
  feed('+' + n + ' balas: ' + WEAP[w.k].n, '#bfe08a');
}
// ---------- tela ----------
const faixaT = (t, max, v, k, id = '') =>
  max > 0
    ? `<label class="tq"><span>${t}</span><input type="range" min="0" max="${max}" value="${v}" data-tr="${k}" data-id="${id}" aria-label="${t}"><b>${v}</b></label>`
    : '';
function telaTroca() {
  const L = armasT();
  panel(
    'Troca com ' + esc(T.n),
    `<div class="tro"><section id="tr-m"><h3 class="sec">Você dá</h3>${L.map(w => {
      const n = balasT(w),
        d = T.meu.w.includes(w.id);
      return `<div class="ti${d ? ' on' : ''}" style="--r:${RAR[w.r].c}"><img alt="" src="${thumb(w.k, w.r)}"><div><strong>${WEAP[w.k].n}</strong> <small>${RAR[w.r].n}, nível ${w.l}</small>${d ? (n ? `<p>Vai com ${n} balas</p>` : '') : faixaT('Balas', n, Math.min(n, T.meu.b[w.id] || 0), 'b', w.id)}</div>${inicial(w) ? '' : `<button data-a="trw" data-id="${w.id}" class="${d ? '' : 'pri'}">${d ? 'Tirar' : 'Dar'}</button>`}</div>`;
    }).join(
      '',
    )}${faixaT('Poções', S.pots, T.meu.p, 'p')}${faixaT('Prata', prataT(), T.meu.s, 's')}</section><section><h3 class="sec">${esc(T.n)} dá</h3><div id="tr-d"></div></section></div><footer id="tr-f"></footer>`,
    false,
    'troca',
  );
  ladoTroca();
}
function nomeNaTroca(c, n) {
  if (T?.c !== c) return;
  T.n = n;
  if (ui === 'troca' && !T.ok) telaTroca();
}
function ladoTroca() {
  if (!T || ui !== 'troca') return;
  const o = T.dele,
    I = [
      ...o.w.map(
        w =>
          `<div class="ti" style="--r:${RAR[w.r].c}"><img alt="" src="${thumb(w.k, w.r)}"><div><strong>${WEAP[w.k].n}</strong> <small>${RAR[w.r].n}, nível ${w.l}</small>${w.a ? `<p>Com ${w.a} balas</p>` : ''}</div></div>`,
      ),
      ...o.b.map(
        b => `<div class="ti"><div><strong>${b.n} balas</strong> <small>de ${WEAP[b.k].n}</small></div></div>`,
      ),
      o.p ? `<div class="ti"><div><strong>${o.p} ${o.p > 1 ? 'poções' : 'poção'}</strong></div></div>` : '',
      o.s ? `<div class="ti"><div><strong>${o.s} de prata</strong></div></div>` : '',
    ].join('');
  $('tr-d').innerHTML = I || '<p>Nada ainda.</p>';
  $('tr-m').classList.toggle('trava', T.ok);
  for (const e of $('tr-m').querySelectorAll('input,button')) e.disabled = T.ok;
  $('tr-f').innerHTML =
    `<p>${!cabeT() ? 'Não cabe: o máximo é ' + POTS + ' poções.' : T.okd ? esc(T.n) + ' confirmou.' : T.ok ? 'Esperando ' + esc(T.n) + ' confirmar.' : 'A troca só acontece quando os dois confirmam.'}</p><div class="acts">${T.ok ? '<button data-a="trm">Mudar oferta</button>' : `<button class="pri" data-a="trok" ${cabeT() ? '' : 'disabled'}>Confirmar</button>`}<button data-a="fechar">Cancelar</button></div>`;
}
function armaT(id) {
  if (!T || T.ok) return;
  const i = T.meu.w.indexOf(id);
  i >= 0 ? T.meu.w.splice(i, 1) : T.meu.w.push(id);
  mudei();
  telaTroca();
}
document.addEventListener('input', e => {
  const k = e.target?.dataset?.tr,
    v = +e.target?.value;
  if (!k || !T || T.ok) return;
  e.target.nextElementSibling.textContent = v;
  if (k === 'b') T.meu.b[e.target.dataset.id] = v;
  else T.meu[k] = v;
  // avisa o outro lado quando o dedo para, não a cada passo; até lá não dá para confirmar
  T.okd = false;
  T.pend = 1;
  clearTimeout(trT);
  trT = setTimeout(mudei, 160);
});
