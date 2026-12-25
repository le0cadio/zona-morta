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
  // a mochila da fase só vale durante a fase: na tela de fim ela já foi guardada, então tudo vai para o inventário
  mundoT = () => (run && mode === 'play' ? run : null),
  armasT = () => {
    const v = {},
      run = mundoT();
    return [...(run ? run.items : []), ...S.inv].filter(w => !v[w.k] && (v[w.k] = 1));
  },
  prataT = () => (mundoT() ? run.silver : S.silver),
  pente = w => (mundoT() ? P.guns.find(q => q.w.id === w.id) || (run.st[w.id] = stored(w)) : null),
  balasT = w => {
    if (WEAP[w.k].melee) return 0;
    if (!mundoT()) return S.am[w.k] || 0;
    const q = pente(w);
    return q.am + q.res;
  };
const amigoT = c => [...net.all().values()].find(p => p.code === c),
  pertoT = p => !!p && net.aqui(p) && Math.hypot(p.x - P.x, p.z - P.z) < 6 && !p.down;
// ---------- recibo ----------
// Quem confirma guarda a troca em S.travas; quem fecha guarda em S.feitas. As duas sobrevivem a queda e a fechar o jogo.
// Enquanto um dos lados não souber como acabou, eles se perguntam de novo. Assim nada some nem duplica.
const envia = (c, m) => (net.ligado(c) ? net.direto(c, m) : net.to(c, m));
const recibo = (c, a, q) => envia(c, { t: 'tr', a, id: q.id, m: q.m, d: q.d });
const pendente = c => !!(S.travas?.[c] || S.feitas?.[c]);
function resolveTrocas() {
  const agora = Date.now();
  for (const c in S.travas || {})
    if (agora - S.travas[c].t > 7 * 864e5) destrava(c, 'Uma troca antiga não foi fechada. Seus itens voltaram.');
    else if ((T?.c !== c || agora - S.travas[c].t > 4000) && net.alcanca(c)) recibo(c, 'est', S.travas[c]);
  for (const c in S.feitas || {})
    if (agora - S.feitas[c].t > 7 * 864e5) delete S.feitas[c];
    else if (agora - S.feitas[c].t > 2500 && net.alcanca(c)) recibo(c, 'vai', S.feitas[c]);
}
function chegaRecibo(c, d) {
  const q = S.travas?.[c],
    f = S.feitas?.[c];
  if (d.a === 'vai') {
    if (q && q.id === d.id && q.m === d.d && q.d === d.m) {
      // o que eu dei já saiu na hora em que confirmei: agora só entra o que veio
      delete S.travas[c];
      entrega(q);
    }
    // já fechei esta: confirma de novo, porque o primeiro recibo pode ter se perdido
    return recibo(c, 'vi', d);
  }
  if (d.a === 'vi') {
    if (f?.id === d.id) {
      delete S.feitas[c];
      store.save();
    }
    return;
  }
  if (d.a === 'est') {
    if (f?.id === d.id) recibo(c, 'vai', f);
    else if (T?.id !== d.id) recibo(c, 'nf', d);
    return;
  }
  if (d.a === 'nf' && q?.id === d.id) {
    destrava(c, 'A troca não foi fechada. Seus itens voltaram.');
    if (T?.id === d.id) fimTroca();
  }
}
function pedeTroca(p) {
  if (pendente(p.code)) {
    resolveTrocas();
    return tip('Conferindo a troca anterior com ' + p.name + '. Tente de novo em instantes.');
  }
  if (T || time < trocaT) return tip('Espere um pouco para pedir de novo');
  trocaT = time + 4;
  net.to(p.code, { t: 'tr', a: 'pe' });
  tip('Pedido de troca enviado para ' + p.name);
}
function abreTroca(p, id = '') {
  T = {
    id,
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
  T.pub = publica();
  if (P.ride != null) rideOff();
  telaTroca();
}
// o que o outro lado enxerga da minha oferta
function publica() {
  // o que é infinito não pode sair daqui, senão todo amigo do dono teria tudo também
  if (ehDono) T.meu = vazioT();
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
  if (['vai', 'vi', 'est', 'nf'].includes(d.a)) return chegaRecibo(p.code, d);
  if (d.a === 'pe') {
    if (T || askF || P.down || !pertoT(p) || pendente(p.code) || (mode !== 'lobby' && mode !== 'play'))
      return net.to(p.code, { t: 'tr', a: 'nao' });
    return ask(
      p.name + ' quer trocar itens com você',
      () => {
        if (T || !pertoT(p)) return;
        const id = Math.random().toString(36).slice(2, 10);
        net.to(p.code, { t: 'tr', a: 'si', id });
        abreTroca(p, id);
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
      if (pertoT(p) && !P.down) abreTroca(p, String(d.id || '').slice(0, 12));
      else net.to(p.code, { t: 'tr', a: 'fim' });
    }
    return;
  }
  if (!T || T.c !== p.code) {
    // falando de uma troca que aqui já acabou
    if (d.a !== 'fim') net.to(p.code, { t: 'tr', a: 'fim' });
    return;
  }
  switch (d.a) {
    case 'of':
      T.dele = limpaT(d.o);
      T.rd = d.r | 0;
      T.ok = T.okd = false;
      destrava(p.code);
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
      destrava(p.code);
      break;
    case 'fim':
      tip(p.name + ' encerrou a troca');
      return fimTroca();
  }
  ladoTroca();
}
function confirmaT() {
  if (!T || T.ok || !cabeT()) return;
  // mexeu no controle e confirmou logo em seguida: manda a oferta antes
  if (T.pend || JSON.stringify(publica()) !== JSON.stringify(T.pub)) mudei();
  T.ok = true;
  if (!T.lider) {
    // a partir daqui só o líder sabe se fechou: guarda tudo para concluir mesmo que a conexão caia
    // e o que foi prometido sai já daqui, para ninguém gastar, vender ou perder enquanto espera a resposta
    const q = foto();
    (S.travas ||= {})[T.c] = { ...q, saiu: tira(q), t: Date.now() };
    store.save();
  }
  diz('ok', { m: T.rm, d: T.rd });
  if (T.lider && T.okd) return fecha2();
  ladoTroca();
}
const foto = () => ({ id: T.id, c: T.c, n: T.n, m: T.rm, d: T.rd, meu: T.meu, pub: T.pub, dele: T.dele });
// a troca não aconteceu: o que estava separado volta para o lugar de onde saiu
function destrava(c, aviso) {
  const q = S.travas?.[c];
  if (!q) return;
  delete S.travas[c];
  if (q.saiu) devolve(q.saiu);
  store.save();
  if (aviso) tip(aviso);
}
function fecha2() {
  const q = foto();
  // o registro e a entrega são gravados juntos; só depois o outro lado fica sabendo
  (S.feitas ||= {})[q.c] = { id: q.id, m: q.m, d: q.d, t: Date.now() };
  tira(q);
  entrega(q);
  recibo(q.c, 'vai', q);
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
  // se eu já tinha confirmado, a trava continua guardada e se resolve com o recibo
  fimTroca();
}
// a ligação caiu: a troca aberta acaba na hora, e o que já estava confirmado se resolve pelo recibo
function quedaTroca(c, dono) {
  if (!T || (T.c !== c && !dono)) return;
  tip(
    S.travas?.[T.c]
      ? 'A conexão caiu. O que você deu está guardado e a troca se resolve quando ' + T.n + ' voltar.'
      : 'A conexão caiu. A troca foi interrompida.',
  );
  fimTroca();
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
  if (!pertoT(p) || P.down || (mode !== 'lobby' && mode !== 'play')) {
    tip(p.queda ? 'A conexão caiu. A troca foi interrompida.' : 'Troca encerrada: vocês se afastaram');
    saiTroca();
  } else if (ui !== 'troca') saiTroca();
}
const cabeT = () => T.ok || S.pots - T.meu.p + T.dele.p <= POTS;
// tira de mim o que foi prometido e devolve a lista exata do que saiu
function tira(q) {
  const { meu, pub } = q,
    run = mundoT(),
    L = armasT(),
    saiu = { w: [], b: [], p: Math.min(S.pots, pub.p), s: Math.min(prataT(), pub.s) };
  for (const [id, n] of Object.entries(meu.b)) {
    const w = L.find(w => w.id === +id);
    if (!w || meu.w.includes(+id) || !(n > 0)) continue;
    const v = Math.min(n, balasT(w));
    saiu.b.push({ id: w.id, k: w.k, n: v });
    if (!run) S.am[w.k] = (S.am[w.k] || 0) - v;
    else {
      const s = pente(w),
        r = Math.min(s.res, v);
      s.res -= r;
      s.am -= v - r;
    }
  }
  for (const id of meu.w) {
    const w = L.find(w => w.id === id);
    if (!w) continue;
    saiu.w.push({
      id,
      k: w.k,
      r: w.r,
      l: w.l,
      a: balasT(w),
      inv: S.inv.some(o => o.id === id) ? 1 : 0,
      mao: run ? P.guns.findIndex(g => g.w.id === id) : S.eq.indexOf(id),
    });
    S.inv = S.inv.filter(o => o.k !== w.k);
    delete S.am[w.k];
    if (run) {
      run.items = run.items.filter(o => o.k !== w.k);
      P.guns = P.guns.filter(q => q.w.k !== w.k);
      delete run.st[id];
    }
  }
  S.pots -= saiu.p;
  if (run) run.silver -= saiu.s;
  else S.silver -= saiu.s;
  // as duas armas de início sempre voltam, simples
  for (const w of START()) if (!S.inv.some(o => o.k === w.k)) S.inv.push({ ...w, id: S.nid++ });
  arrumaT();
  return saiu;
}
function arrumaT() {
  if (mundoT()) {
    if (!P.guns.length) P.guns.push(stored(S.inv.find(w => w.k === 'faca')));
    P.gi = Math.min(P.gi, P.guns.length - 1);
    P.rel = 0;
    vmKey = '';
  } else if (mode === 'lobby') loadout();
  hud();
}
const maisPrata = n => {
  const run = mundoT();
  run ? (run.silver += n) : (S.silver += n);
};
// poção que não cabe mais vira prata, no preço da loja
const maisPot = n => maisPrata((n - ganhaPot(n)) * SHOP[0][3]);
// o caminho de volta de `tira`. Sem prêmio nem melhoria: ninguém pode lucrar confirmando e cancelando
function devolve(s) {
  const run = mundoT();
  for (const q of s.w) {
    const lugar = q.inv || !run ? S.inv : run.items,
      tem = lugar.find(o => o.k === q.k);
    let w = { id: q.id, k: q.k, r: q.r, l: q.l };
    if (tem && !inicial(tem)) {
      tem.r = Math.max(tem.r, w.r);
      tem.l = Math.max(tem.l, w.l);
      w = tem;
    } else {
      if (tem) {
        lugar.splice(lugar.indexOf(tem), 1);
        if (S.mel === tem.id) S.mel = w.id;
        P.guns = P.guns.filter(g => g.w.id !== tem.id);
      }
      lugar.push(w);
    }
    if (run) {
      const g = run.st[w.id] || (WEAP[w.k].melee ? { w, am: 0, res: 0 } : mk(w, 0));
      if (!WEAP[w.k].melee) g.res += q.a;
      if (g.am < 1 && g.res) Object.assign(g, mk(w, g.res));
      run.st[w.id] = g;
      if (q.mao >= 0 && P.guns.length < HANDS && !P.guns.some(o => o.w.k === w.k)) P.guns.splice(q.mao, 0, g);
    } else {
      S.am[w.k] = (S.am[w.k] || 0) + q.a;
      if (q.mao >= 0 && S.eq.length < 2 && !S.eq.includes(w.id)) S.eq.splice(q.mao, 0, w.id);
    }
  }
  for (const b of s.b) {
    const w = armasT().find(o => o.id === b.id);
    if (!w) balasPara(b.k, b.n);
    else if (run) pente(w).res += b.n;
    else S.am[w.k] = (S.am[w.k] || 0) + b.n;
  }
  maisPot(s.p);
  maisPrata(s.s);
  arrumaT();
}
// entra o que o outro lado deu
function entrega(q) {
  const { dele, n } = q,
    run = mundoT();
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
  maisPot(dele.p);
  maisPrata(dele.s);
  arrumaT();
  store.save();
  if (T?.id === q.id) fimTroca();
  snd.play('win');
  toast('Troca feita');
  ct('troca');
  feed('Troca com ' + n, '#bfe08a');
}
// bala serve em qualquer arma de fogo; munição explosiva só na mesma arma
function balasPara(k, n) {
  const run = mundoT(),
    L = armasT().filter(w => !WEAP[w.k].melee),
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
  const L = ehDono ? [] : armasT();
  panel(
    'Troca com ' + esc(T.n),
    `<div class="tro"><section id="tr-m"><h3 class="sec">Você dá</h3>${ehDono ? '<p>A conta de dono recebe itens, mas não dá: só ela pode ter tudo.</p>' : ''}${ehDono ? '' : faixaT('Prata', prataT(), T.meu.s, 's') + faixaT('Poções', S.pots, T.meu.p, 'p')}${L.map(
      w => {
        const n = balasT(w),
          d = T.meu.w.includes(w.id);
        return `<div class="ti${d ? ' on' : ''}" style="--r:${RAR[w.r].c}"><img alt="" src="${thumb(w.k, w.r)}"><div><strong>${WEAP[w.k].n}</strong> <small>${RAR[w.r].n}, nível ${w.l}</small>${d ? (n ? `<p>Vai com ${n} balas</p>` : '') : faixaT('Balas', n, Math.min(n, T.meu.b[w.id] || 0), 'b', w.id)}</div>${inicial(w) ? '' : `<button data-a="trw" data-id="${w.id}" class="${d ? '' : 'pri'}">${d ? 'Tirar' : 'Dar'}</button>`}</div>`;
      },
    ).join(
      '',
    )}</section><section><h3 class="sec">${esc(T.n)} dá</h3><div id="tr-d"></div></section></div><footer id="tr-f"></footer>`,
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
    `<p>${!cabeT() ? 'Não cabe: o máximo é ' + POTS + ' poções.' : T.okd ? esc(T.n) + ' confirmou.' : T.ok ? 'Esperando ' + esc(T.n) + ' confirmar.' : 'A troca só acontece quando os dois confirmam.'}</p><i class="mais" aria-hidden="true">Role para ver mais</i><div class="acts">${T.ok ? '<button data-a="trm">Mudar oferta</button>' : `<button class="pri" data-a="trok" ${cabeT() ? '' : 'disabled'}>Confirmar</button>`}<button data-a="fechar">Cancelar</button></div>`;
  temMais();
}
function temMais() {
  const b = document.querySelector('#panel .body');
  if (b && $('tr-f')) $('tr-f').classList.toggle('tem', b.scrollHeight - b.scrollTop - b.clientHeight > 14);
}
document.addEventListener('scroll', () => ui === 'troca' && temMais(), true);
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
