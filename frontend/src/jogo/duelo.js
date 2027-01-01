// ---------- duelo: jogador contra jogador ----------
// 1v1 entre amigos (com 3 ou 4 no grupo, todos contra todos). Ganha quem fizer 3 pontos.
// Cada round: banimento de armas, contagem, luta. Ninguém leva arma, colete, poção nem melhoria: tudo é igual.
// O dono do mundo conduz os rounds (mensagem 'du'); cada aparelho decide a própria vida, conferindo o tiro que recebe.
const DUELO = 9998, // número usado na votação do grupo, no lugar da fase
  DU_PONTOS = 3,
  DU_BANS = 3,
  DU_T = { ban: 15, conta: 3, luta: 90, ponto: 3.5 },
  DU_ARMAS = Object.keys(WEAP).filter(k => !WEAP[k].melee),
  DU_FORCA = 0.5, // as armas foram feitas contra bots: metade do dano dá tempo de reagir
  // acerto fino por arma, para nenhuma ser inútil nem imbatível quando cair no sorteio
  DU_AJUSTE = {
    pistola: 1.9,
    besta: 1.3,
    winchester: 1.6,
    cano2: 1.25,
    r38: 1.1,
    mk14: 1.1,
    m16: 0.8,
    m249: 0.75,
    qbz: 0.8,
    uzi: 0.85,
    akm: 0.85,
    an94: 0.85,
  },
  DU_TETO = 95; // nenhum tiro sozinho derruba quem está com a vida cheia
const emDuelo = () => !!run?.duelo && mode === 'play';
function duelo(o = {}) {
  const seed = o.seed ?? newSeed();
  guardaVitoria();
  P.dz = P.dzT = P.dzq = 0;
  run = {
    n: 1,
    arena: 1,
    duelo: 1,
    modo: 'normal',
    seed,
    pc: o.pc || 2,
    coop: !!o.coop,
    wave: 0,
    wt: null,
    silver: 0,
    gold: 0,
    items: [],
    kills: 0,
    st: {},
    need: 1e9,
    got: 0,
    b: 1,
    du: { f: '', t: 12, r: 0, q: [], v: {}, a: [], b: {}, ok: [], m: [], w: '' },
  };
  P.ride = P.drag = P.rev = null;
  P.down = P.vest = 0;
  P.hp = maxHp();
  P.dores = [];
  P.guns = [armaDu('faca', 0)];
  P.gi = 0;
  eid = 0;
  store.save();
  const mapa = seeded(seed, () => {
    const id = pick(['deserto', 'selva', 'neve', 'vulcao']),
      bm = BIOMES.find(b => b.id === id);
    return [genDuelo(bm), bm];
  });
  setMap(...mapa);
  dress();
  mode = 'play';
  music.start();
  hud();
  closeP();
  toast('Duelo');
}
const armaDu = (k, i) => ({
  w: { id: -1 - i, k, r: 0, l: 1 },
  am: WEAP[k].mag || 0,
  res: WEAP[k].aoe ? 2 : (WEAP[k].res || 0) + (WEAP[k].mag || 0),
});
const nomeDu = c => (c === net.me() ? 'Você' : net.all().get(c)?.name || 'Amigo');

// ---------- o dono conduz ----------
function mandaDu() {
  const d = run.du;
  d.env = 0.5;
  net.cast({
    t: 'du',
    f: d.f,
    s: R2(Math.max(0, d.t)),
    r: d.r,
    q: d.q,
    v: d.v,
    a: d.a,
    b: d.b,
    ok: d.ok,
    m: d.m,
    w: d.w,
  });
}
function faseDu(f) {
  const d = run.du;
  d.t = DU_T[f] || 0;
  if (f === 'ban') {
    d.r++;
    d.b = {};
    d.ok = [];
    d.m = [];
    d.a = [];
    d.w = '';
  }
  if (f === 'conta') {
    const fora = new Set(Object.values(d.b).flat());
    d.a = shuffle(DU_ARMAS.filter(k => !fora.has(k))).slice(0, 2);
  }
  d.f = f;
  mandaDu();
  entraDu(f);
}
function pontoDu(w) {
  const d = run.du;
  d.w = w || '';
  if (w) d.v[w] = (d.v[w] || 0) + 1;
  faseDu('ponto');
}
// alguém caiu neste round
function caiuDu(c) {
  const d = run.du;
  if (net.guest() || d.f !== 'luta' || !d.q.includes(c) || d.m.includes(c)) return;
  d.m.push(c);
  const vivos = d.q.filter(q => !d.m.includes(q));
  if (vivos.length < 2) pontoDu(vivos[0]);
  else mandaDu();
}
function conduzDu(dt) {
  const d = run.du;
  if (!d.f) {
    // espera todos carregarem o mapa
    const L = [...net.all().values()].filter(p => !p.longe && !p.queda);
    if (!L.length || (!L.every(p => net.aqui(p)) && d.t > 0)) return;
    d.q = [net.me(), ...L.filter(p => net.aqui(p)).map(p => p.code)].sort();
    if (d.q.length < 2) return fimDuelo(net.me(), 1);
    for (const c of d.q) d.v[c] = 0;
    return faseDu('ban');
  }
  // quem saiu perde o lugar; quem só caiu da rede tem um tempo para voltar
  d.some ||= {};
  for (const c of d.q.slice()) {
    if (c === net.me()) continue;
    const p = net.all().get(c);
    d.some[c] = p && net.aqui(p) ? 0 : (d.some[c] || 0) + dt;
    if (p && d.some[c] < (p.queda || p.longe ? 20 : 2)) continue;
    caiuDu(c);
    d.q = d.q.filter(q => q !== c);
    feed(nomeDu(c) + ' saiu do duelo', '#ffc9a0');
    if (d.q.length < 2) return fimDuelo(net.me(), 1);
  }
  if ((d.env -= dt) <= 0) mandaDu();
  if (d.f === 'ban' && d.t > 1 && d.q.every(c => d.ok.includes(c))) d.t = 1;
  if (d.t > 0) return;
  if (d.f === 'ban') faseDu('conta');
  else if (d.f === 'conta') faseDu('luta');
  else if (d.f === 'luta') {
    // acabou o tempo: ponto de quem tem mais vida. Empate não vale ponto
    const L = d.q
      .filter(c => !d.m.includes(c))
      .map(c => [c, c === net.me() ? (P.hp / maxHp()) * 100 : net.all().get(c)?.hp || 0])
      .sort((a, b) => b[1] - a[1]);
    pontoDu(L[1] && L[0][1] - L[1][1] < 1 ? '' : L[0]?.[0]);
  } else if (d.f === 'ponto') {
    const w = d.q.find(c => d.v[c] >= DU_PONTOS);
    if (!w) return faseDu('ban');
    d.w = w;
    d.f = 'acabou';
    mandaDu();
    fimDuelo(w);
  }
}
// o convidado recebe o estado do dono
function chegaDu(m) {
  const d = run.du,
    cod = l => (Array.isArray(l) ? l.filter(c => typeof c === 'string' && /^[A-Z0-9]{6}$/.test(c)).slice(0, 4) : []),
    arm = l => (Array.isArray(l) ? l.filter(k => DU_ARMAS.includes(k)).slice(0, DU_BANS) : []),
    f = [...Object.keys(DU_T), 'acabou'].includes(m.f) ? m.f : '',
    mudou = f !== d.f || (+m.r | 0) !== d.r;
  if (!f) return;
  d.q = cod(m.q);
  d.v = Object.fromEntries(d.q.map(c => [c, clamp(+m.v?.[c] || 0, 0, 9) | 0]));
  d.r = clamp(+m.r || 0, 0, 99) | 0;
  d.a = arm(m.a).slice(0, 2);
  d.ok = cod(m.ok);
  d.m = cod(m.m);
  d.w = cod([m.w])[0] || '';
  const meus = mudou ? [] : d.b[net.me()] || [];
  d.b = Object.fromEntries(d.q.map(c => [c, c === net.me() ? meus : arm(m.b?.[c])]));
  if (mudou || Math.abs(d.t - m.s) > 0.6) d.t = clamp(+m.s || 0, 0, 99);
  d.f = f;
  if (f === 'acabou') return fimDuelo(d.w);
  if (mudou) entraDu(f);
  else if (f === 'ban') pintaBan();
}

// ---------- o que cada aparelho faz em cada momento ----------
function vagaDu() {
  const d = run.du,
    i = Math.max(0, d.q.indexOf(net.me())),
    // em dois, um de cada lado; a cada round o mapa gira um quarto de volta
    a = ((d.q.length === 2 ? i * 2 : i) + d.r) * (Math.PI / 2),
    x = Math.round(Math.cos(a) * W.vaga),
    z = Math.round(Math.sin(a) * W.vaga);
  return [x, z, Math.atan2(x, z)];
}
function preparaDu() {
  const d = run.du;
  d.pr = d.r;
  [P.x, P.z, P.yaw] = vagaDu();
  P.face = P.yaw;
  P.y = P.vx = P.vy = P.vz = P.pitch = P.down = P.rel = P.cd = P.dz = 0;
  P.hp = maxHp();
  P.dores = [];
}
function armaDuelo() {
  const d = run.du;
  P.guns = [...d.a, 'faca'].map(armaDu);
  P.gi = 0;
  P.rel = 0;
  vmKey = '';
  d.ar = d.r;
}
function entraDu(f) {
  const d = run.du;
  if (d.pr !== d.r) {
    preparaDu();
    // voltou de uma queda no meio da luta: não recupera a vida toda
    if (f === 'luta' || f === 'ponto') P.hp = maxHp() / 2;
  }
  if (f === 'ban') {
    P.guns = [armaDu('faca', 0)];
    P.gi = 0;
    vmKey = '';
    inp.fire = false;
    closeP();
    document.exitPointerLock?.();
    pintaBan();
    return;
  }
  if (ui === 'ban') {
    closeP();
    lock();
  }
  if (d.ar !== d.r) armaDuelo();
  if (f === 'conta') {
    toast('Round ' + d.r);
    tip('Armas do round: ' + d.a.map(k => WEAP[k].n).join(' e '));
  } else if (f === 'luta') {
    P.inv = 0;
    toast('Lutem!');
    snd.play('grunt');
  } else if (f === 'ponto') {
    toast(!d.w ? 'Empate' : d.w === net.me() ? 'Ponto seu!' : 'Ponto de ' + nomeDu(d.w));
    snd.play(d.w === net.me() ? 'heal' : 'boom');
  }
  hud();
}
function updDuelo(dt) {
  const d = run.du;
  if (!net.on()) return fimDuelo(net.me(), 1);
  d.t -= dt;
  rivais();
  if (!net.guest()) conduzDu(dt);
  if (!emDuelo()) return;
  if (d.f !== 'luta') P.inv = Math.max(P.inv, 0.3);
  if (d.f !== 'luta' && d.f !== 'ponto') {
    // parado no lugar até valer; dá para olhar em volta
    if (d.q.length) [P.x, P.z] = vagaDu();
    P.vx = P.vz = 0;
    P.cd = Math.max(P.cd, 0.15);
  }
  if (d.f === 'ban') {
    if (!ui) pintaBan();
    const e = $('bant');
    if (e) e.textContent = Math.max(0, Math.ceil(d.t)) + 's';
  }
}
// cada rival vira um alvo comum: mira, golpe e explosão já sabem lidar com alvo
function rivais() {
  const d = run.du;
  for (const c of d.q) {
    if (c === net.me()) continue;
    const p = net.all().get(c);
    let e = E.find(e => e.code === c);
    if (!e)
      E.push(
        (e = {
          ty: 'rival',
          code: c,
          id: 9000 + E.length,
          g: new T3.Group(),
          x: 0,
          y: 0,
          z: 0,
          yaw: 0,
          vx: 0,
          vz: 0,
          s: 1,
          r: 0.35,
          hp: 100,
          mh: 100,
          st: 'fight',
          dead: 0,
        }),
      );
    const vivo = p && net.aqui(p) && !p.down && !d.m.includes(c);
    e.dead = vivo ? 0 : 1;
    if (!vivo) continue;
    e.x = p.x;
    e.y = p.y;
    e.z = p.z;
    e.yaw = p.yaw;
    e.hp = p.hp;
    // agachado ou deslizando fica mais baixo
    e.s = p.dz ? 0.55 : p.cr ? 0.72 : 1;
  }
  for (const e of E) if (!d.q.includes(e.code)) e.gone = true;
}

// ---------- dano ----------
// quem atira avisa; quem leva confere e decide
function acertaRival(e, d, head) {
  if (run.du?.f !== 'luta' || P.down) return;
  if (!byM && !expl) d *= DU_AJUSTE[gun().w.k] || 1;
  marker(head);
  snd.play(head ? 'head' : 'hit');
  burst(e.x, e.y + 1.2 * e.s, e.z, '#ffd9a0', 4, 2.5, 0.08);
  net.to(e.code, {
    t: 'pv',
    d: R2(Math.min(DU_TETO, d * DU_FORCA)),
    x: R2(P.x),
    z: R2(P.z),
    k: byM ? 'faca' : gun().w.k,
  });
}
function levaTiro(who, m) {
  const d = run.du;
  if (!emDuelo() || d.f !== 'luta' || P.down || !d.q.includes(who) || d.m.includes(who)) return;
  // só vale arma que está no round
  if (m.k !== 'faca' && !d.a.includes(m.k)) return;
  const v = clamp(+m.d || 0, 0, DU_TETO),
    L = (d.lev ||= {}),
    q = L[who] && time - L[who].t < 1 ? L[who] : (L[who] = { t: time, s: 0 });
  // mais do que qualquer arma consegue em um segundo
  if (!v || q.s + v > 260) return;
  q.s += v;
  d.por = who;
  tiraVida(v, clamp(+m.x || 0, -99, 99), clamp(+m.z || 0, -99, 99));
}
function tiraVida(d, x, z) {
  P.hp -= d;
  P.hurtT = 0;
  snd.play('hurt');
  $('vig').style.opacity = Math.min(1, 0.35 + d / 40);
  $('dir').style.transform = `rotate(${-(Math.atan2(-(x - P.x), -(z - P.z)) - P.yaw)}rad)`;
  $('dir').style.opacity = 1;
  if (P.hp > 0) return;
  P.hp = 0;
  P.down = 1;
  inp.fire = false;
  tip(run.du.por ? nomeDu(run.du.por) + ' te derrubou' : 'Você caiu sozinho');
  run.du.por = '';
  net.guest() ? net.host({ t: 'mo' }) : caiuDu(net.me());
}

// ---------- banimento ----------
function pintaBan() {
  const d = run.du,
    eu = d.b[net.me()] || [],
    de = k => d.q.filter(c => d.b[c]?.includes(k)),
    ok = d.ok.includes(net.me()) || d.euOk === d.r;
  const v = JSON.stringify([d.r, d.b, d.ok, ok]);
  if (ui === 'ban' && d.pint === v) return;
  d.pint = v;
  const rol = ui === 'ban' ? $('panel').querySelector('.body')?.scrollTop || 0 : 0;
  panel(
    `Round ${d.r}: bana até ${DU_BANS} armas <b id="bant">${Math.max(0, Math.ceil(d.t))}s</b>`,
    `<div class="banp"><p>${placarDu()}. As armas do round saem das que sobrarem, iguais para todos.</p><button class="pri" data-a="banok"${ok ? ' disabled' : ''}>${ok ? 'Esperando...' : 'Pronto (' + eu.length + '/' + DU_BANS + ')'}</button></div><div class="bans">${DU_ARMAS.map(
      k => {
        const q = de(k);
        return `<button data-a="ban" data-k="${k}" class="${q.length ? 'fora' : ''}" aria-pressed="${eu.includes(k)}"${ok || (q.length && !eu.includes(k)) ? ' disabled' : ''}><img src="${thumb(k, 0)}" alt=""><b>${WEAP[k].n}</b>${q.length ? `<i>${q.map(c => esc(nomeDu(c))).join(', ')}</i>` : ''}</button>`;
      },
    ).join('')}</div>`,
    true,
    'ban',
  );
  const b = $('panel').querySelector('.body');
  if (b) b.scrollTop = rol;
}
function bane(k) {
  const d = run?.du;
  if (!emDuelo() || d.f !== 'ban' || d.euOk === d.r || !DU_ARMAS.includes(k)) return;
  const l = (d.b[net.me()] ||= []),
    i = l.indexOf(k);
  if (i >= 0) l.splice(i, 1);
  else if (l.length >= DU_BANS) return tip('Você já baniu ' + DU_BANS + '. Toque em uma para liberar.');
  else l.push(k);
  snd.play('item');
  enviaBan();
}
function prontoBan() {
  const d = run?.du;
  if (!emDuelo() || d.f !== 'ban') return;
  d.euOk = d.r;
  if (!net.guest() && !d.ok.includes(net.me())) d.ok.push(net.me());
  enviaBan();
}
function enviaBan() {
  const d = run.du;
  if (net.guest()) net.host({ t: 'db', r: d.r, l: d.b[net.me()] || [], o: d.euOk === d.r ? 1 : 0 });
  else mandaDu();
  pintaBan();
}
// o dono recebe o banimento de alguém
function chegaBan(who, m) {
  const d = run.du;
  if (net.guest() || d.f !== 'ban' || m.r !== d.r || !d.q.includes(who) || d.ok.includes(who)) return;
  d.b[who] = [...new Set((Array.isArray(m.l) ? m.l : []).filter(k => DU_ARMAS.includes(k)))].slice(0, DU_BANS);
  if (m.o) d.ok.push(who);
  mandaDu();
  pintaBan();
}

// ---------- placar e fim ----------
const placarDu = () => {
  const d = run.du,
    l = [net.me(), ...d.q.filter(c => c !== net.me())];
  return l.length === 2
    ? `Você ${d.v[l[0]] || 0} x ${d.v[l[1]] || 0} ${esc(nomeDu(l[1]))}`
    : l.map(c => esc(nomeDu(c)) + ' ' + (d.v[c] || 0)).join(' · ');
};
function hudDuelo() {
  const d = run.du,
    t = Math.max(0, Math.ceil(d.t));
  if (!d.f) return 'Esperando o outro jogador';
  return (
    `Você ${d.v[net.me()] || 0}` +
    d.q
      .filter(c => c !== net.me())
      .map(
        c =>
          (d.q.length === 2 ? ' x ' : ' · ') +
          (d.q.length === 2 ? (d.v[c] || 0) + ' ' + nomeDu(c) : nomeDu(c) + ' ' + (d.v[c] || 0)),
      )
      .join('') +
    (d.f === 'luta' ? '  ' + t + 's' : d.f === 'conta' ? '  Começa em ' + t : '')
  );
}
function fimDuelo(w, wo) {
  const eu = w === net.me(),
    d = run.du,
    pl = d.q.length > 1 ? placarDu() : '';
  if (eu && !wo) ct('duelo');
  P.venceu = false;
  P.down = 0;
  mode = 'end';
  music.stop();
  snd.play(eu ? 'heal' : 'boom');
  const nome = nomeDu(w);
  run.guardada = 1;
  panel(
    eu ? 'Você venceu o duelo' : esc(nome) + ' venceu o duelo',
    `${pl ? `<div class="big">${pl}</div>` : ''}<p>${wo ? 'O outro jogador saiu. Esta vitória não conta.' : eu ? 'Duelos vencidos: ' + S.ct.duelo + '.' : 'Peça a revanche.'} Ninguém perde nada em duelo.</p><div class="acts">${net.party() ? '<button class="pri" data-a="duelo">Revanche</button>' : ''}<button data-a="lobby">Voltar ao lobby</button></div>`,
    true,
  );
}
function saiDuelo() {
  net.cast({ t: 'lv' });
  lobby();
}

// ---------- mapa: um quarto sorteado e repetido nos quatro lados, para ninguém levar vantagem ----------
function genDuelo(bm) {
  const H = 24,
    W = newWorld('arena', H, H),
    B = W.B;
  ground(W, bm, H);
  clouds(W, 150);
  const poe = (x, z, w, h, l, cor, y = 0) => {
    for (let k = 0; k < 4; k++) {
      const par = k % 2 === 0;
      B.box(x, y, z, par ? w : l, h, par ? l : w, cor);
      solid(W, x, y, z, par ? w : l, h, par ? l : w);
      [x, z] = [-z, x];
    }
  };
  const cor = ['#d8573c', '#3a8fb0', '#e0a63a', '#6a9a4a'];
  poe(H - 0.5, 0, 1, 5, H * 2, bm.wall);
  poe(H - 0.5, 0, 1.4, 0.5, H * 2, bm.roof, 5);
  W.vaga = 20;
  // centro: plataforma com um pilar que corta a visão de ponta a ponta
  B.box(0, 0, 0, 7, 0.7, 7, bm.roof);
  solid(W, 0, 0, 0, 7, 0.7, 7);
  B.box(0, 0.7, 0, 2.4, 4, 2.4, bm.wall);
  solid(W, 0, 0.7, 0, 2.4, 4, 2.4);
  // muro baixo na frente de cada vaga
  poe(16, 0, 0.9, 1.15, 4.5, bm.wall);
  // parede alta, de um lado ou do outro
  poe(10.5, pick([-4.5, 4.5]), 0.9, 2.9, 5, bm.wall);
  // canto: contêiner, que também esconde uma vaga da vizinha, e caixa para subir
  const cx = rnd(10.3, 11.5),
    cz = rnd(10.3, 11.5);
  poe(cx, cz, 2.6, 2.3, 5.4, pick(cor));
  poe(cx - 2.3, cz + 1.4, 1.6, 1.15, 1.6, '#b07a48');
  // caixas soltas no meio do caminho
  poe(7.5, rnd(7, 8.5), 1.7, pick([1.15, 2.2]), 1.7, '#b07a48');
  poe(rnd(17, 18.5), rnd(7, 8), pick([1.2, 3.2]), 1.15, 1.2, bm.wall);
  W.start = [W.vaga, 0];
  W.boss = [0, -10];
  return W;
}
