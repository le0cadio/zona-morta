// ---------- missões ----------
// Cada missão usa um jeito de jogar (v). Quem cria uma nova só descreve aqui e desenha o modelo.
//   usar: chegar e apertar o botão            circulo: ficar dentro até completar (t segundos, r metros)
//   tiro: destruir atirando ou batendo        levar: pegar e carregar até o farol
//   janela: ligar todos antes de o tempo t acabar        carrinho: anda sozinho enquanto alguém está perto
const MISSAO = {
  refem: { v: 'circulo', n: 3, t: 4, r: 3.2, st: 'Soltando', guarda: 2 },
  cargas: { v: 'usar', n: 3, guarda: 2 },
  escolta: { v: 'carrinho', n: 1 },
  cristal: { v: 'tiro', n: 3, hp: 170, guarda: 1 },
  vazamento: { v: 'circulo', n: 4, t: 4.5, r: 3, st: 'Fechando' },
  ninho: { v: 'tiro', n: 4, hp: 150, solta: 1 },
  sobrev: { v: 'levar', n: 3, guarda: 2 },
  valvula: { v: 'janela', n: 3, t: 75, guarda: 1 },
  preso: { v: 'circulo', n: 3, t: 5, r: 3.2, st: 'Abrindo a jaula', guarda: 3 },
  luz: { v: 'tiro', n: 4, hp: 90, guarda: 2 },
  // opcional: aparece num lugar da primeira etapa, para dar motivo de voltar
  cofre: { v: 'circulo', n: 1, t: 7, r: 3, st: 'Abrindo o cofre', extra: 1 },
};
Object.assign(OBJ, {
  refem: ['Solte 3 reféns: fique ao lado da jaula', '', 'Reféns'],
  cargas: ['Plante 3 cargas nos depósitos', 'Plantar carga', 'Cargas'],
  escolta: ['Escolte o carrinho: ele só anda com você perto', '', 'Escolta'],
  cristal: ['Quebre 3 cristais do espelho', '', 'Cristais'],
  vazamento: ['Feche 4 vazamentos: fique ao lado. Cada um devolve ar', '', 'Vazamentos'],
  ninho: ['Destrua 4 ninhos antes que soltem mais feras', '', 'Ninhos'],
  sobrev: ['Leve 3 sobreviventes ao farol', 'Carregar sobrevivente', 'Sobreviventes'],
  valvula: ['Abra as 3 válvulas em menos de 75 segundos', 'Abrir válvula', 'Válvulas'],
  preso: ['Solte 3 presos: fique ao lado da jaula', '', 'Presos'],
  luz: ['Apague 4 holofotes a tiro', '', 'Holofotes'],
  cofre: ['Opcional: abra o cofre', '', 'Cofre'],
});
const NOME_ETAPA = {
  capitao: 'Caçar os capitães',
  radio: 'Defender o rádio',
  fenda: 'Fechar as fendas',
  guardiao: 'Caçar os guardiões',
  nucleo: 'Acender o farol',
  refem: 'Soltar os reféns',
  cargas: 'Plantar as cargas',
  escolta: 'Escoltar o carrinho',
  cristal: 'Quebrar os cristais',
  vazamento: 'Fechar os vazamentos',
  ninho: 'Destruir os ninhos',
  sobrev: 'Salvar os sobreviventes',
  valvula: 'Abrir as válvulas',
  preso: 'Soltar os presos',
  luz: 'Apagar os holofotes',
};
const nomeEtapa = o => NOME_ETAPA[o?.k] || 'Explorar',
  // núcleo e sobrevivente são carregados do mesmo jeito
  deLevar = o => !!o && (o.k === 'nucleo' || o.k === 'sobrev'),
  levando = () => (W.objs || []).find(deLevar),
  verbo = o => MISSAO[o.k]?.v || '',
  // o que o jogador precisa procurar agora, incluindo o opcional
  abertos = () => [...ativos(), ...(W.objs || []).filter(o => o.extra && o.got < o.need && etapa() > 0 && !boss)];
// Etapas de cada fase do mundo 1. X é explorar: duas tarefas sorteadas. A última nunca se repete em fases seguidas.
const ORDEM1 = [
  ['X', 'capitao', 'radio'],
  ['X', 'escolta', 'capitao'],
  ['capitao', 'refem', 'cargas'],
  ['X', 'refem', 'radio'],
  ['cargas', 'capitao', 'escolta'],
  ['escolta', 'X', 'capitao'],
  ['refem', 'X', 'cargas'],
  ['capitao', 'escolta', 'radio'],
];
// Mundo 2: cada cenário tem uma missão que só existe nele
const ORDEM2 = [
  ['cristal', 'guardiao', 'fenda'],
  ['vazamento', 'nucleo', 'guardiao'],
  ['guardiao', 'fenda', 'ninho'],
  ['fenda', 'guardiao', 'sobrev'],
  ['nucleo', 'valvula', 'guardiao'],
  ['guardiao', 'nucleo', 'preso'],
  ['luz', 'fenda', 'guardiao'],
  ['nucleo', 'guardiao', 'cristal'],
];
let aplicando = false; // montando a fase de quem volta: sem explosão nem prêmio de novo
const carrinho = () => (W?.objs || []).find(o => o.co);
const boneco = (cor, calca) =>
  buildChar({
    corpo: 'm',
    skin: '#d9a27a',
    hair: 'curto',
    hcol: '#3a2a20',
    hat: 'nenhum',
    shirt: cor,
    pants: calca,
    det: cor,
    bag: 0,
  });
const MODELO = {
  jaula(g, cor) {
    const c = boneco(cor, '#4a5058');
    c.position.y = 0.1;
    c.userData.hand && (c.userData.hand.visible = false);
    const b = new T3.Group();
    part(b, G.box, '#39474d', 0, 0.06, 0, 2, 0.12, 2);
    part(b, G.box, '#39474d', 0, 2.5, 0, 2, 0.12, 2);
    for (let i = 0; i < 12; i++) {
      const l = i >> 2,
        t = -0.9 + (i % 4) * 0.6,
        [x, z] = l === 0 ? [t, -0.9] : l === 1 ? [t, 0.9] : [i % 2 ? 0.9 : -0.9, i % 4 < 2 ? -0.3 : 0.3];
      part(b, G.cyl, '#8a979d', x, 1.28, z, 0.07, 2.4, 0.07);
    }
    bake(b);
    g.add(c, b);
    g.userData.gente = c;
  },
  refem: g => MODELO.jaula(g, '#e8b23a'),
  preso: g => MODELO.jaula(g, '#7dffcf'),
  cargas(g) {
    part(g, G.box, '#6a4a2a', 0, 0.5, 0, 1.7, 1, 1.1);
    part(g, G.box, '#c5372c', 0, 0.62, 0, 1.74, 0.24, 1.14);
    part(g, G.cyl, '#8f2419', -0.4, 1.3, 0, 0.5, 0.7, 0.5);
    part(g, G.cyl, '#8f2419', 0.35, 1.3, 0.1, 0.5, 0.7, 0.5);
    part(g, G.ball, glow('#ffc72e'), 0, 1.2, -0.6, 0.18, 0.18, 0.18);
    bake(g);
  },
  cristal(g) {
    part(g, G.cyl, '#2a3550', 0, 0.15, 0, 1.6, 0.3, 1.6);
    for (const [x, z, h, r] of [
      [0, 0, 2.6, 0.15],
      [0.45, 0.2, 1.6, -0.35],
      [-0.4, -0.2, 1.8, 0.4],
    ])
      part(g, G.rock, glow('#8fe4ff'), x, 0.2 + h / 2, z, 0.55, h, 0.55, [0, 0, r]);
    bake(g);
  },
  vazamento(g) {
    part(g, G.cyl, '#7f9aa0', 0, 0.5, 0, 0.7, 1, 0.7);
    part(g, G.torus, '#c5372c', 0, 1.15, 0, 0.5, 0.5, 0.7, [Math.PI / 2, 0, 0]);
    part(g, G.cone, glow('#9ff2ff', 0.55), 0, 2.2, 0, 1.2, 2, 1.2, [Math.PI, 0, 0]);
    bake(g);
  },
  ninho(g) {
    for (let i = 0; i < 9; i++)
      part(
        g,
        G.rock,
        i % 2 ? '#6a2a4a' : '#8a3a5a',
        Math.cos(i * 0.7) * 0.9,
        0.35,
        Math.sin(i * 0.7) * 0.9,
        0.8,
        0.8,
        0.8,
        [0, i, 0],
      );
    for (let i = 0; i < 4; i++)
      part(g, G.ball, glow('#ff4a7a'), Math.cos(i * 1.6) * 0.4, 0.7, Math.sin(i * 1.6) * 0.4, 0.55, 0.75, 0.55);
    bake(g);
  },
  sobrev(g) {
    const c = boneco('#e06a3a', '#4a3a30');
    c.userData.hand && (c.userData.hand.visible = false);
    part(g, G.disc, glow('#ffb45a', 0.4), 0, 0.06, 0, 1.4, 1.4, 1, [-Math.PI / 2, 0, 0]);
    g.add(c);
    g.userData.gente = c;
  },
  valvula(g) {
    part(g, G.box, '#39474d', 0, 0.6, 0, 1, 1.2, 0.7);
    part(g, G.cyl, '#7f9aa0', 0, 1.6, 0.1, 0.3, 0.9, 0.3);
    bake(g);
    g.userData.roda = part(g, G.torus, glow('#ff5a3c'), 0, 1.3, 0.5, 0.5, 0.5, 0.8);
  },
  luz(g) {
    part(g, G.cyl, '#39474d', 0, 1.7, 0, 0.18, 3.4, 0.18);
    part(g, G.box, '#2b464e', 0, 0.15, 0, 0.9, 0.3, 0.9);
    part(g, G.box, '#4a565c', 0, 3.5, 0, 0.9, 0.6, 0.5);
    bake(g);
    part(g, G.box, glow('#fff2b0'), 0, 3.5, 0.3, 1.1, 0.75, 0.08);
    part(g, G.box, glow('#fff2b0'), 0, 3.5, -0.3, 1.1, 0.75, 0.08);
    part(g, G.cone, glow('#fff2b0', 0.3), 0, 1.9, 2.3, 3.2, 4.4, 3.2, [-0.95, 0, 0]);
    part(g, G.disc, glow('#fff2b0', 0.35), 0, 0.08, 0, 2.2, 2.2, 1, [-Math.PI / 2, 0, 0]);
  },
  cofre(g) {
    part(g, G.box, '#4a565c', 0, 0.75, 0, 1.5, 1.5, 1.2);
    part(g, G.box, '#ffc72e', 0, 0.75, 0.6, 1.2, 1.2, 0.06);
    part(g, G.torus, '#39474d', 0, 0.8, 0.66, 0.35, 0.35, 0.6);
    bake(g);
  },
  escolta(g) {
    part(g, G.box, '#6a4a2a', 0, 0.75, 0, 1.6, 0.25, 2.4);
    for (const s of [-1, 1]) {
      part(g, G.box, '#8a6238', s * 0.76, 1.1, 0, 0.1, 0.55, 2.4);
      for (const q of [-0.8, 0.8]) part(g, G.cyl, '#2b2b2f', s * 0.85, 0.4, q, 0.75, 0.16, 0.75, [0, 0, Math.PI / 2]);
    }
    part(g, G.box, '#5f8a3c', 0, 1.25, 0.3, 1.2, 0.8, 1.2);
    part(g, G.box, glow('#ffc72e'), 0, 1.72, 0.3, 0.4, 0.08, 0.4);
    part(g, G.cyl, '#aab4b9', 0.6, 2, -0.9, 0.06, 2, 0.06);
    part(g, G.box, glow('#5dff9a'), 0.95, 2.7, -0.9, 0.7, 0.4, 0.04);
    bake(g);
  },
};
const emCasa = (x, z) =>
  (W.houses || []).some(h => x > h.x0 - 1.5 && x < h.x1 + 1.5 && z > h.z0 - 1.5 && z < h.z1 + 1.5);
// duas missões no mesmo lugar confundem: procura outro ponto quando já tem uma colada.
// `fora` evita o interior das casas, para o que é grande demais
function longeDasOutras(lugar, i, fora, dist = 4.5) {
  let q = lugar(i);
  for (
    let t = 1;
    t < 18 &&
    ((fora && t < 12 && emCasa(q[0], q[1])) ||
      W.objs.some(o => o.pts.some(p => Math.hypot(p.x - q[0], p.z - q[1]) < dist)));
    t++
  )
    q = lugar(i + (t > 5 ? t - 5 : 0));
  return q;
}
// Cria a missão no mapa. Roda dentro da geração com semente: mesma ordem de sorteio em todos os aparelhos.
function novaMissao(k, e, lugar, n, bm) {
  const M = MISSAO[k],
    o = { k, need: M.n, got: 0, pts: [], e };
  if (M.extra) o.extra = 1;
  W.objs.push(o);
  if (M.v === 'carrinho') return criaCarrinho(o, lugar);
  for (let i = 0; i < M.n; i++) {
    const [x, z] = longeDasOutras(
        lugar,
        i,
        ['luz', 'cristal', 'refem', 'preso'].includes(k),
        M.r ? M.r * 2 + 2 : 4.5, // os círculos de duas jaulas não podem se encostar
      ),
      g = new T3.Group();
    MODELO[k](g);
    g.position.set(x, 0, z);
    g.rotation.y = Math.atan2(W.start[0] - x, W.start[1] - z);
    W.g.add(g);
    const p = { x, z, y: 0, g, done: false, sel: 0, nT: 5 + i * 3 };
    // feixe de luz por cima dos telhados: dá para achar de longe, mesmo dentro de casa
    if (W.kind !== 'sub')
      part(g, G.cyl, glow(M.extra ? '#ffc72e' : '#d9b3ff', 0.5), 0, 9, 0, 0.8, 13, 0.8).castShadow = false;
    if (M.v === 'circulo') {
      p.a = new T3.Mesh(G.torus, glow(M.extra ? '#ffc72e' : '#7dffcf', 0.9));
      p.p = new T3.Mesh(G.disc, glow(M.extra ? '#ffc72e' : '#7dffcf', 0.35));
      for (const m of [p.a, p.p]) m.rotation.x = -Math.PI / 2;
      p.a.scale.set(M.r, M.r, 1);
      p.a.position.y = 0.1;
      p.p.scale.setScalar(0.01);
      p.p.position.y = 0.08;
      g.add(p.a, p.p);
    }
    if (M.v === 'tiro') {
      const alto = k === 'luz' ? 3.9 : k === 'ninho' ? 1.2 : 2.4,
        b = solid(W, x, 0, z, k === 'luz' ? 0.8 : 1.5, alto, k === 'luz' ? 0.8 : 1.5, {
          hp: M.hp * (1 + 0.06 * (n - 9)),
          kind: 'missao',
        });
      Object.assign(b, { mesh: g, x, z, mis: [W.objs.length - 1, i] });
      W.breaks.push(b);
      p.b = b;
      navGrid(W);
      alcance(W);
      // quem já estava ali sai de dentro da pedra
      for (const e of E) if (Math.hypot(e.x - x, e.z - z) < 2.5 || !chega(W, e.x, e.z)) [e.x, e.z] = spot(W, x, z, 6);
    }
    o.pts.push(p);
    for (let q = 0; q < (M.guarda || 0); q++) {
      const s = spot(W, x, z, 5);
      spawn(pick(refTipos()), s[0], s[1], n, bm);
    }
  }
  return o;
}
// cofre opcional, num lugar da primeira etapa: motivo para voltar por um caminho já feito
function poeCofre(n, bm) {
  const p = W.objs.find(o => !o.e && o.pts.length)?.pts[0] || { x: W.spawns[0][0], z: W.spawns[0][1] };
  novaMissao('cofre', 9, () => spot(W, p.x, p.z, W.kind === 'sub' ? 3 : 6), n, bm);
  W.objs.at(-1).pts[0].g.visible = false;
}
function premioCofre(x, z) {
  let w = null;
  for (let i = 0; i < 30 && !w; i++) w = rollWeapon(3);
  w ? drop('weapon', w, x, z) : drop('gold', 8, x, z);
}
// ---------- carrinho ----------
// Segue uma trilha calculada na geração. Só o dono do mundo move; os outros recebem quantos metros ele andou.
const CARRO = 1.55;
function criaCarrinho(o, lugar) {
  navGrid(W);
  const L = [...Array(14)].map((_, i) => lugar(i)),
    F = L.filter(q => !emCasa(q[0], q[1])),
    Q = (F.length > 3 ? F : L).slice(0, 8),
    pares = [];
  for (const a of Q) for (const b of Q) if (a !== b) pares.push([a, b, Math.hypot(a[0] - b[0], a[1] - b[1])]);
  pares.sort((p, q) => Math.abs(p[2] - 48) - Math.abs(q[2] - 48));
  let T,
    S_ = [0];
  for (const [a, b] of pares.slice(0, 8)) {
    flow(W, b[0], b[1]);
    const t = [[a[0], a[1]]],
      s = [0];
    let [x, z] = a;
    // teto de 80 metros, para a escolta não cansar
    while (Math.hypot(x - b[0], z - b[1]) > 1.2 && s.at(-1) < 80 && t.length < 200) {
      const f = flowDir(W, x, z);
      if (!f) break;
      x += f[0] * 0.8;
      z += f[1] * 0.8;
      t.push([x, z]);
      s.push(s.at(-1) + Math.hypot(f[0], f[1]) * 0.8);
    }
    if (!T || s.at(-1) > S_.at(-1)) {
      T = t;
      S_ = s;
    }
    if (S_.at(-1) > 38) break;
  }
  const a = T[0];
  const g = new T3.Group();
  MODELO.escolta(g);
  g.position.set(a[0], 0, a[1]);
  W.g.add(g);
  const fim = T[T.length - 1],
    m = new T3.Mesh(G.torus, glow('#5dff9a', 0.9));
  m.rotation.x = -Math.PI / 2;
  m.scale.set(2.2, 2.2, 1);
  m.position.set(fim[0], 0.1, fim[1]);
  W.g.add(m);
  o.tr = T;
  o.co = S_;
  o.s = 0;
  o.w = 4;
  o.pts.push({ x: a[0], z: a[1], y: 0, g, done: false });
  return o;
}
function poeCarrinho(o, s, dt) {
  const L = o.co[o.co.length - 1];
  o.s = clamp(s, 0, L);
  let i = 0;
  while (i < o.co.length - 2 && o.co[i + 1] < o.s) i++;
  const a = o.tr[i],
    b = o.tr[i + 1] || a,
    k = (o.s - o.co[i]) / Math.max(0.01, (o.co[i + 1] ?? o.co[i]) - o.co[i]),
    p = o.pts[0];
  p.x = a[0] + (b[0] - a[0]) * k;
  p.z = a[1] + (b[1] - a[1]) * k;
  p.g.position.set(p.x, 0, p.z);
  let v = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) - p.g.rotation.y;
  v = Math.atan2(Math.sin(v), Math.cos(v));
  p.g.rotation.y += v * Math.min(1, dt * 4);
}
function updCarrinho(o, j, dt) {
  const p = o.pts[0];
  if (p.done) return;
  const perto = allFoes().some(f => Math.hypot(f.x - p.x, f.z - p.z) < 6);
  o.anda = perto;
  if (net.guest()) {
    // desliza até a posição que o dono mandou
    if (o.alvo != null) poeCarrinho(o, o.s + (o.alvo - o.s) * Math.min(1, dt * 5), dt);
    return;
  }
  if (perto) poeCarrinho(o, o.s + CARRO * dt, dt);
  o.w -= dt;
  if (o.w < 0 && perto) {
    o.w = 14;
    chamaLeva(p.x, p.z, run.pc + Math.min(3, 1 + (run.n >> 2)));
  }
  if (o.s >= o.co[o.co.length - 1] - 0.05) objHit(j, 0);
}
// leva de inimigos que já vem atrás do grupo, com aviso do lado
function chamaLeva(x, z, q, dist = 28) {
  if (E.filter(e => !e.dead).length > 42) return;
  // escolhe um lado em que caiba gente longe da vista
  let l = rnd(6.28),
    ok = 0;
  for (let i = 0; i < 12; i++, l += 0.7)
    if (Math.abs(x + Math.cos(l) * dist) < W.hx - 2 && Math.abs(z + Math.sin(l) * dist) < W.hz - 2) break;
  for (let i = 0; i < q; i++) {
    const a = l + rnd(-0.5, 0.5),
      c = spot(
        W,
        clamp(x + Math.cos(a) * dist, -W.hx + 4, W.hx - 4),
        clamp(z + Math.sin(a) * dist, -W.hz + 4, W.hz - 4),
        5,
      );
    if (allFoes().some(f => Math.hypot(c[0] - f.x, c[1] - f.z) < 13)) continue;
    const e = hspawn(pick(refTipos()), c[0], c[1]);
    e.ref = 1;
    e.st = 'alert';
    e.alT = 999;
    ok = 1;
  }
  if (!ok) return;
  net.cast({ t: 'ld', x: R2(x + Math.cos(l) * dist), z: R2(z + Math.sin(l) * dist) });
  avisoLado(x + Math.cos(l) * dist, z + Math.sin(l) * dist);
}
function updMissoes(dt) {
  if (!W.objs || run.b === undefined) return;
  const A = abertos();
  W.objs.forEach((o, j) => {
    const M = MISSAO[o.k];
    if (!M || o.got >= o.need || !A.includes(o)) {
      if (M?.extra && o.pts[0]) o.pts[0].g.visible = A.includes(o) || o.got >= o.need;
      return;
    }
    if (M.extra) o.pts[0].g.visible = true;
    if (M.v === 'carrinho') return updCarrinho(o, j, dt);
    if (M.v === 'janela') return updJanela(o, dt);
    o.pts.forEach((p, i) => {
      if (p.done) return;
      if (M.solta && !net.guest()) {
        p.nT -= dt;
        if (p.nT < 0) {
          p.nT = 15;
          if (E.filter(e => !e.dead).length < 34 && allFoes().some(f => Math.hypot(f.x - p.x, f.z - p.z) < 30)) {
            const q = spot(W, p.x, p.z, 3),
              e = hspawn('fera', q[0], q[1]);
            e.ref = 1;
            e.st = 'alert';
            e.alT = 30;
            burst(p.x, 0.8, p.z, '#ff4a7a', 12, 4, 0.18);
          }
        }
      }
      if (M.v !== 'circulo') return;
      const dentro = Math.hypot(P.x - p.x, P.z - p.z) < M.r && !P.down && P.ride == null;
      p.sel = clamp(p.sel + (dentro ? dt / M.t : -dt / (M.t * 2)), 0, 1);
      p.a.rotation.z += dt * 1.6;
      p.p.scale.setScalar(0.01 + p.sel * M.r);
      if (!dentro) return;
      W.fecha = p.sel;
      W.fechaT = time;
      W.fechaN = M.st;
      if (time > (W.fdT || 0)) {
        W.fdT = time + 0.5;
        snd.tone(300 + p.sel * 500, 320 + p.sel * 520, 0.1, 0.05, 'triangle');
      }
      if (p.sel >= 1) objHit(j, i);
    });
  });
  ocioso(dt);
}
// ---------- válvulas ----------
function ligaValvula(j, i, remoto) {
  const o = W.objs?.[j],
    p = o?.pts[i];
  if (!p || p.lig || p.done || verbo(o) !== 'janela') return;
  p.lig = 1;
  if (!(o.jt > 0)) o.jt = MISSAO[o.k].t;
  p.g.userData.roda.material = glow('#5dff9a');
  p.g.userData.roda.rotation.z += 1.6;
  snd.play('item');
  if (!remoto) net.cast({ t: 'vv', j, i });
  const f = o.pts.filter(p => !p.lig).length;
  feed(f ? 'Válvula aberta. Faltam ' + f : 'Pressão liberada', '#9be36a');
  // quem conta é sempre o dono do mundo: se dois abrem juntos, cada um acha que ainda falta uma
  if (!f) soltaPressao(o);
}
const soltaPressao = o => net.guest() || o.pts.forEach((_, q) => objHit(W.objs.indexOf(o), q));
function updJanela(o, dt) {
  for (const p of o.pts) if (p.lig) p.g.userData.roda.rotation.z += dt * 2;
  // três abertas sem conclusão: o dono sumiu no meio, e quem assumiu conclui
  if (o.pts.every(p => p.lig)) return soltaPressao(o);
  if (!(o.jt > 0)) return;
  o.jt -= dt;
  if (o.jt > 0 || net.guest()) return;
  net.cast({ t: 'vr', j: W.objs.indexOf(o) });
  fechaValvulas(o);
}
function fechaValvulas(o) {
  if (!o || verbo(o) !== 'janela' || o.got) return;
  o.jt = 0;
  for (const p of o.pts) {
    p.lig = 0;
    p.g.userData.roda.material = glow('#ff5a3c');
  }
  snd.tone(500, 200, 0.4, 0.12);
  tip('A pressão voltou. Abra as três de novo, mais rápido.');
}
// estado das válvulas para quem entra no meio e para o save
const janela = () => (W?.objs || []).find(o => verbo(o) === 'janela'),
  fotoJanela = () => (janela() ? [Math.ceil(janela().jt || 0), ...janela().pts.map(p => (p.lig ? 1 : 0))] : undefined);
function poeJanela(v) {
  const o = janela();
  if (!o || !Array.isArray(v) || o.got) return;
  o.jt = clamp(+v[0] || 0, 0, MISSAO[o.k].t);
  o.pts.forEach((p, i) => {
    p.lig = v[i + 1] ? 1 : 0;
    p.g.userData.roda.material = glow(p.lig ? '#5dff9a' : '#ff5a3c');
  });
}
// ---------- o que acontece ao completar ----------
function fimMissao(o, p, i, remoto) {
  const g = p.g;
  if (o.k === 'cargas') {
    const { x, z } = p;
    if (restaurando || aplicando) return W.g.remove(g);
    if (!remoto) tip('Carga armada. Saia de perto!');
    for (let q = 0; q < 3; q++) setTimeout(() => mode === 'play' && snd.tone(900, 900, 0.08, 0.1), q * 900);
    const r = run;
    setTimeout(() => {
      if (run !== r || mode !== 'play') return;
      W.g.remove(g);
      boom(x, 1, z, 6, remoto ? 0 : 160, true, remoto ? 'amigo' : false, 'propria');
    }, 2800);
    return;
  }
  if (g.userData.gente && !restaurando) {
    // o refém corre para longe e some
    const c = g.userData.gente,
      a = Math.atan2(W.start[0] - p.x, W.start[1] - p.z);
    burst(p.x, 1, p.z, '#ffe2a8', 16, 4, 0.16);
    W.g.remove(g);
    c.position.set(p.x, 0, p.z);
    c.rotation.y = a + Math.PI;
    W.g.add(c);
    let t = 0;
    const L = p.x,
      M = p.z,
      f = () => {
        t += 0.016;
        c.position.set(L + Math.sin(a) * t * 5, 0, M + Math.cos(a) * t * 5);
        animChar(c, 5, 0.016, false, 0, false, 0);
        if (t > 2.2) c.visible = false;
      };
    W.tick.push(f);
    if (!remoto) drop(RND() < 0.5 ? 'pot' : 'ammo', RND() < 0.5 ? 1 : 0, p.x + 1, p.z);
    return;
  }
  if (o.k === 'valvula') return;
  if (o.k === 'vazamento') {
    W.g.remove(g);
    burst(p.x, 1.2, p.z, '#9ff2ff', 20, 5, 0.16);
    W.o2 = Math.min(100, (W.o2 || 0) + 30);
    W.w = 0;
    return;
  }
  if (o.k === 'escolta') {
    burst(p.x, 1.6, p.z, '#5dff9a', 26, 6, 0.18);
    if (!remoto || !restaurando) {
      drop('pot', 1, p.x + 1.6, p.z);
      drop('ammo', 0, p.x - 1.6, p.z);
    }
    return;
  }
  if (o.k === 'cofre') {
    W.g.remove(g);
    burst(p.x, 1, p.z, '#ffc72e', 30, 6, 0.18);
    if (restaurando || aplicando) return;
    // cada jogador recebe o próprio prêmio, como nos baús
    drop('gold', 6 + run.n, p.x, p.z + 1);
    drop('vest', 0, p.x + 1.2, p.z);
    premioCofre(p.x - 1.2, p.z);
    if (!net.guest()) chamaLeva(p.x, p.z, 3 + run.pc, 24);
    return;
  }
  W.g.remove(g);
  burst(p.x, 1.4, p.z, '#ffc72e', 24, 5, 0.15);
}
// ---------- sem tempo morto ----------
// Se ninguém vê inimigo por perto há um tempo, uma patrulha pequena vai atrás do grupo.
function ocioso(dt) {
  if (net.guest() || run.b || run.def || extract || run.modo === 'furtivo' || run.modo === 'cacada') return;
  const F = allFoes();
  if (!F.length) return;
  const vazio = !E.some(e => !e.dead && F.some(f => Math.hypot(e.x - f.x, e.z - f.z) < 30));
  run.oc = vazio ? (run.oc || 0) + dt : 0;
  if (run.oc < 9) return;
  run.oc = -8;
  const f = pick(F);
  chamaLeva(f.x, f.z, 1 + run.pc + (run.n > 4 ? 1 : 0), W.kind === 'sub' ? 22 : 26);
}
