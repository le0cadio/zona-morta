// ---------- mundo invertido ----------
// As fases 1 a 8 são o mundo 1. Da 9 à 16, cada fase é o avesso de uma delas (da 17 em diante, mundo/dragonico.js):
// mesmas paisagens com as cores viradas, uma cidade pendurada no céu e outros inimigos, chefes e missões.
const FASES_M = 8;
const MUNDOS = 3;
const mundoDe = n => Math.min(MUNDOS, Math.ceil(n / FASES_M)),
  baseDe = n => ((n - 1) % FASES_M) + 1;

// enquanto TINT está ligado, tudo que é construído nasce com a cor invertida
let TINT = false;
const _t1 = new T3.Color(),
  _th = { h: 0, s: 0, l: 0 },
  tons = new Map();
function tom(c) {
  if (!TINT || typeof c !== 'string') return c;
  return avesso(c);
}
function avesso(c) {
  if (tons.has(c)) return tons.get(c);
  _t1.set(c);
  _t1.getHSL(_th, T3.SRGBColorSpace);
  // matiz oposto e claro vira escuro; o fundo de escala evita preto e branco puros
  _t1.setHSL((_th.h + 0.5) % 1, Math.min(0.75, _th.s * 0.8 + 0.06), 0.13 + (1 - _th.l) * 0.5, T3.SRGBColorSpace);
  const r = '#' + _t1.getHexString(T3.SRGBColorSpace);
  tons.set(c, r);
  return r;
}
function comTinta(f) {
  const a = TINT;
  TINT = true;
  try {
    return f();
  } finally {
    TINT = a;
  }
}
const CEU2 = {
  deserto: ['#0b1230', '#4a7bd8', '#22345f', '#b9ccff', 'Deserto de Vidro', 100],
  sub: ['#1a0b06', '#6a3a1c', '#3a2416', '#ffd9b0', 'Naufrágio Vermelho', 58],
  selva: ['#1c0820', '#b04a8a', '#4a2446', '#ffc4ec', 'Selva Podre', 82],
  neve: ['#1a0c08', '#a8653a', '#46291c', '#ffd2ac', 'Neve de Cinzas', 84],
  vulcao: ['#06222c', '#3fd0e6', '#1c5866', '#c4f6ff', 'Vulcão Congelado', 84],
  pantano: ['#160a26', '#7a4ac0', '#38265c', '#dcc4ff', 'Pântano dos Afogados', 60],
  cidade: ['#1a1206', '#c0852c', '#4c3818', '#ffe0a6', 'Cidade Pendurada', 92],
};
const bmInv = new Map();
function inverte(b) {
  if (!bmInv.has(b.id)) {
    const c = CEU2[b.id],
      o = { ...b, raw: b, inv: 1, sky: c[0], hor: c[1], fog: c[2], sun: c[3], n: c[4], far: c[5] };
    for (const k of ['ground', 'ground2', 'wall', 'roof', 'rock', 'shirt', 'pants']) o[k] = avesso(b[k]);
    o.c = c[1];
    bmInv.set(b.id, o);
  }
  return bmInv.get(b.id);
}
// a cidade de cabeça para baixo que cobre o céu
function ceuInvertido(W, R) {
  const B = new Bld(false),
    H = 47;
  for (let i = 0; i < 95; i++) {
    const a = rnd(6.283),
      r = Math.sqrt(rnd(0, 1)) * R,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      h = rnd(5, 19),
      w = rnd(4, 9),
      c = pick(['#2c2440', '#3a2c50', '#241d36', '#463358']);
    B.add(G.box, x, H - h / 2, z, w, h, w * rnd(0.7, 1.2), c, 0, rnd(6), 0);
    if (i % 3 === 0) B.add(G.cone, x, H - h - 1.6, z, w * 0.8, 3.4, w * 0.8, '#1b1528', Math.PI, 0, 0);
    for (let k = 0; k < 3; k++)
      B.add(G.box, x + rnd(-w, w) * 0.4, H - h * rnd(0.3, 0.9), z + w * 0.5, 0.7, 1, 0.3, '#ffb45a', 0, 0, 0);
  }
  for (let i = 0; i < 46; i++) {
    const a = rnd(6.283),
      r = rnd(8, R);
    B.add(G.cone, Math.cos(a) * r, H - 5, Math.sin(a) * r, rnd(3, 8), rnd(10, 26), rnd(3, 8), '#1f1830', Math.PI, i, 0);
  }
  const m = B.mesh(false);
  m.receiveShadow = false;
  W.g.add(m);
}
// o que muda nas regras de cada fase do mundo 2
const MODOS2 = ['normal', 'colapso', 'normal', 'cego', 'colapso', 'horda', 'normal', 'cego'];
const DICA_MODO2 = {
  normal: '',
  colapso: 'Colapso: o tempo só aumenta quando você elimina alguém. ',
  cego: 'Eles não enxergam, só escutam. Ande agachado. ',
  horda: 'Uma horda chega a cada meio minuto. ',
};
// rascunho da história: uma pista por fase vencida
const PISTAS = [
  'Na parede, alguém escreveu: "não caí, fui puxado".',
  'O diário do capitão termina no dia em que você nasceu.',
  'Uma foto antiga mostra você nesta selva. Você nunca esteve aqui.',
  'As pegadas na cinza têm o tamanho exato do seu pé.',
  'O rádio repete a sua voz pedindo socorro.',
  'Os infectados param por um segundo quando ouvem o seu nome.',
  'Na cidade, todas as portas têm o número da sua casa.',
  'O Eco sussurrou: "se você voltar, eu fico".',
];

// ---------- missões do mundo 2 ----------
// Fendas: ficar dentro do círculo até fechar. Enquanto abertas, saem inimigos delas.
// Núcleos: em vez de defender um lugar, você atravessa o mapa carregando algo que te deixa lento.
function makeObjs2(n, bm) {
  const longe = shuffle(W.spawns.slice()).filter(
      c => Math.hypot(c[0] - W.start[0], c[1] - W.start[1]) > 20 && Math.hypot(c[0] - W.boss[0], c[1] - W.boss[1]) > 10,
    ),
    novo = (k, need, e) => {
      const o = { k, need, got: 0, pts: [], e };
      W.objs.push(o);
      return o;
    },
    lugar = i => {
      const c = longe[i % longe.length];
      return spot(W, c[0], c[1], W.kind === 'sub' ? 2 : 3);
    };
  // a ordem das etapas muda de fase para fase, e cada cenário tem uma missão só dele
  const ordem = ORDEM2[baseDe(n) - 1];
  W.objs = [];
  ordem.forEach((k, e) => {
    if (k === 'fenda') fendas(novo(k, 3, e), lugar);
    else if (k === 'guardiao') {
      const cap = novo(k, n % 8 < 3 ? 1 : 2, e);
      for (let i = 0; i < cap.need; i++) spawn(k, ...lugar(3 + i), n, bm);
    } else if (k === 'nucleo') nucleos(novo(k, 3, e), lugar);
    else novaMissao(k, e, i => lugar(i + 5 + e), n, bm);
  });
  if (levando()) farol();
  poeCofre(n, bm);
}
function fendas(f, lugar) {
  for (let i = 0; i < 3; i++) {
    const [x, z] = longeDasOutras(lugar, i),
      g = new T3.Group(),
      r = new T3.Mesh(G.disc, glow('#1a0626')),
      a = new T3.Mesh(G.torus, glow('#ff4fd8', 0.9)),
      p = new T3.Mesh(G.disc, glow('#7dffcf', 0.4));
    for (const m of [r, a, p]) m.rotation.x = -Math.PI / 2;
    r.scale.setScalar(1.7);
    r.position.y = 0.07;
    a.scale.setScalar(1.75);
    a.position.y = 0.12;
    p.scale.setScalar(0.01);
    p.position.y = 0.09;
    g.add(r, a, p);
    for (let k = 0; k < 7; k++) {
      const q = k * 0.9;
      part(g, G.rock, '#3a2c50', Math.cos(q) * 2, 0.2, Math.sin(q) * 2, 0.8, 0.7, 0.8, [0, q, 0]);
    }
    g.position.set(x, 0, z);
    W.g.add(g);
    f.pts.push({ x, z, y: 0, g, done: false, sel: 0, a, p, nT: 4 + i * 3 });
  }
}
function nucleos(c, lugar) {
  for (let i = 0; i < 3; i++) {
    const [x, z] = longeDasOutras(lugar, 8 + i),
      g = new T3.Group();
    part(g, G.cyl, '#3a2c50', 0, 0.2, 0, 1, 0.4, 1);
    part(g, G.rock, glow('#7dffcf'), 0, 1, 0, 0.6, 0.9, 0.6);
    g.position.set(x, 0, z);
    W.g.add(g);
    W.tick.push(t => (g.rotation.y = t * 1.4));
    c.pts.push({ x, z, y: 0, g, done: false });
  }
}
function farol() {
  const [fx, fz] = spot(W, W.start[0] + 7, W.start[1] - 5, 2),
    F = new T3.Group();
  part(F, G.cyl, '#3a2c50', 0, 0.3, 0, 2.2, 0.6, 2.2);
  part(F, G.cyl, '#463358', 0, 2.2, 0, 0.9, 3.8, 0.9);
  part(F, G.cone, '#241d36', 0, 5.2, 0, 1.7, 1.2, 1.7);
  const luzF = part(F, G.ball, glow('#7dffcf', 0.35), 0, 4.4, 0, 1, 1, 1);
  F.position.set(fx, 0, fz);
  W.g.add(F);
  solid(W, fx, 0, fz, 1.2, 4, 1.2);
  navGrid(W);
  W.farol = { x: fx, z: fz, luz: luzF };
}
function updInv(dt) {
  if (!W.inv || !W.objs) return;
  const j = W.objs.findIndex(o => o.k === 'fenda'),
    F = W.objs[j];
  if (F && etapa() === F.e)
    F.pts.forEach((p, i) => {
      if (p.done) return;
      const d = Math.hypot(P.x - p.x, P.z - p.z),
        dentro = d < 4.6 && !P.down;
      p.sel = clamp(p.sel + (dentro ? dt / 7 : -dt / 14), 0, 1);
      p.a.rotation.z += dt * 2;
      p.p.scale.setScalar(0.01 + p.sel * 4.6);
      if (dentro && time > (W.fdT || 0)) {
        W.fdT = time + 0.5;
        snd.tone(300 + p.sel * 500, 320 + p.sel * 520, 0.1, 0.05, 'triangle');
      }
      if (dentro) {
        W.fecha = p.sel;
        W.fechaT = time;
        W.fechaN = 'Fechando a fenda';
      }
      if (p.sel >= 1) {
        objHit(j, i);
        ct('fenda');
        return;
      }
      if (net.guest()) return;
      // a fenda cospe um inimigo de tempos em tempos quando há alguém por perto
      p.nT -= dt * (allFoes().some(f => Math.hypot(f.x - p.x, f.z - p.z) < 9) ? 1.6 : 1);
      if (p.nT < 0) {
        p.nT = 11 - S.hab * 3;
        if (E.filter(e => !e.dead).length < 44 && allFoes().some(f => Math.hypot(f.x - p.x, f.z - p.z) < 42)) {
          const e = hspawn(pick(['zumbi', 'zumbi', 'veloz']), p.x, p.z);
          e.ref = 1;
          e.st = 'alert';
          e.alT = 30;
          burst(p.x, 0.6, p.z, '#ff4fd8', 14, 5, 0.18);
        }
      }
    });
  if (run.modo === 'horda' && !run.b && !net.guest()) {
    run.hoT = (run.hoT ?? 32) - dt;
    if (run.hoT < 0) {
      run.hoT = 34;
      const L = allFoes(),
        c = W.spawns.filter(c => L.every(f => Math.hypot(c[0] - f.x, c[1] - f.z) > 28));
      if (c.length && E.filter(e => !e.dead).length < 42) {
        const a = pick(c);
        net.cast({ t: 'ld', x: R2(a[0]), z: R2(a[1]) });
        avisoLado(a[0], a[1]);
        for (let i = 0; i < 3 + run.pc; i++) {
          const q = spot(W, a[0], a[1], 5),
            e = hspawn(pick(['zumbi', 'veloz', 'cachorro']), q[0], q[1]);
          e.ref = 1;
          e.st = 'alert';
          e.alT = 999;
        }
      }
    }
  }
  if (P.leva != null && (P.down || !ativos().some(deLevar))) largaNucleo();
}
function pegaNucleo(i) {
  const o = levando(),
    gente = o.k === 'sobrev';
  P.leva = i;
  o.pts[i].g.visible = false;
  snd.play('item');
  toast(gente ? 'Sobrevivente nas costas' : 'Núcleo na mão');
  tip('Leve até o farol. Você não consegue correr.');
}
function largaNucleo() {
  const p = levando()?.pts[P.leva];
  if (p && !p.done) p.g.visible = true;
  P.leva = null;
}
function entregaNucleo() {
  const o = levando(),
    i = P.leva;
  P.leva = null;
  objHit(W.objs.indexOf(o), i);
  W.farol.luz.scale.setScalar(1 + o.got * 0.5);
  burst(W.farol.x, 4.4, W.farol.z, '#7dffcf', 26, 6, 0.18);
}
