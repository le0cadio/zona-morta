// ---------- chefes montados por golpes ----------
// Cada chefe é um corpo, uma lista de golpes e uma fraqueza. updTita cuida do resto.
// d: quanto sente fora das aberturas; hb: esferas de acerto [frente, altura, raio, cabeça]
const TITAS = {
  golem: {
    n: 'Golem de Magma',
    dica: 'Quebre um hidrante perto dele. Molhado, ele endurece e sente tudo.',
    d: 0.3,
    vel: 3.6,
    golpes: ['anel', 'chuva', 'some', 'investe'],
    hb: [
      [0.2, 1.7, 1.15],
      [0.35, 3.1, 0.7, 1],
    ],
  },
  escorpia: {
    n: 'Rainha Escorpiã',
    dica: 'Saia do círculo. O ferrão fica preso no chão por um instante.',
    vel: 5.4,
    golpes: ['salto', 'some', 'cuspe', 'invoca'],
    cria: 'fera',
    hb: [
      [0, 1.3, 1.35],
      [1.7, 1.3, 0.75, 1],
      [-1.4, 1.9, 0.8],
    ],
  },
  afogado: {
    n: 'O Afogado',
    dica: 'Pule os anéis. Quando a investida dele acerta a parede, ele fica tonto.',
    vel: 3.4,
    golpes: ['anel', 'investe', 'cuspe', 'invoca'],
    cria: 'zumbi',
    hb: [
      [0, 1.6, 1],
      [0.1, 2.9, 0.65, 1],
    ],
  },
  viuva: {
    n: 'Viúva Negra',
    dica: 'Quebre os ovos antes que nasçam. A teia te deixa lento.',
    vel: 6,
    golpes: ['salto', 'teia', 'ovos', 'cuspe'],
    cria: 'fera',
    hb: [
      [-1, 1.7, 1.45],
      [1.1, 1.4, 0.8, 1],
    ],
  },
  wendigo: {
    n: 'Wendigo',
    dica: 'Ele some na nevasca e volta debaixo do círculo.',
    vel: 6.2,
    golpes: ['some', 'investe', 'invoca', 'some'],
    cria: 'veloz',
    hb: [
      [0, 1.9, 0.85],
      [0.35, 3.3, 0.62, 1],
    ],
  },
  dragao: {
    n: 'Dragão de Ossos',
    dica: 'Atire enquanto ele voa: com dano suficiente, ele cai.',
    vel: 4.2,
    golpes: ['voa', 'investe', 'chuva', 'voa'],
    hb: [
      [0, 1.7, 1.3],
      [2, 2.5, 0.8, 1],
      [-1.6, 1.5, 0.8],
    ],
  },
  reicroc: {
    n: 'Rei Crocodilo',
    dica: 'Ele mergulha na lama e morde por baixo. Ataque quando ele cansar.',
    vel: 4.6,
    golpes: ['some', 'investe', 'anel', 'salto'],
    hb: [
      [0, 1.1, 1.25],
      [2.2, 1.1, 0.85, 1],
      [-1.8, 0.9, 0.9],
    ],
  },
  abominacao: {
    n: 'Abominação',
    dica: 'Ela come infectados para se curar. Elimine-os antes.',
    vel: 3.2,
    golpes: ['chuva', 'anel', 'invoca', 'come'],
    cria: 'zumbi',
    hb: [
      [0, 1.8, 1.35],
      [0.4, 3.3, 0.75, 1],
    ],
  },
  eco: {
    n: 'Seu Eco',
    dica: 'Ele é você. Os reflexos somem com poucos tiros; só um é o verdadeiro.',
    d: 0.9,
    vel: 6,
    golpes: ['tiro', 'some', 'tiro', 'salto'],
    hb: [
      [0, 1.5, 0.75],
      [0, 2.75, 0.5, 1],
    ],
  },
};
const BOSS2 = ['escorpia', 'afogado', 'viuva', 'wendigo', 'dragao', 'reicroc', 'abominacao', 'eco'];
const ehTita = e => Object.hasOwn(TITAS, e.ty);
const danoTita = (e, d, cab) =>
  d * ({ tonto: 2, frio: 2.2, cansa: 1.5 }[e.ks] || TITAS[e.ty].d || 0.75) * (cab ? 1 : 0.85);

// ---------- corpos ----------
function membros(H, l, cor, cor2, h, w) {
  return l.map(([x, y, z, a = 0]) => {
    const g = new T3.Group();
    g.position.set(x, y, z);
    part(g, G.box, cor, 0, -h * 0.28, 0, w, h * 0.62, w * 1.05, [0, 0, a]);
    part(g, G.box, cor2, 0, -h * 0.76, -0.05, w * 1.1, h * 0.48, w * 1.25);
    H.add(bake(g));
    return g;
  });
}
function humano2(o) {
  const g = new T3.Group(),
    H = new T3.Group(),
    b = G.box,
    { c, c2, olho } = o,
    w = o.w || 1.5;
  g.add(H);
  part(H, b, c, 0, 1.75, 0, w, 1.5, 0.95);
  part(H, b, c2, 0, 2.45, 0.08, w * 1.15, 0.45, 1.1);
  part(H, b, c, 0, 3.05, -0.25, 0.95, 0.9, 0.9);
  part(H, b, '#1a0d10', 0, 2.82, -0.71, 0.6, 0.26, 0.05);
  for (const s of [-1, 1]) {
    part(H, b, glow(olho), s * 0.22, 3.18, -0.71, 0.2, 0.13, 0.04);
    for (let i = 0; i < 2; i++) part(H, G.cone, '#efe8d4', s * (0.1 + i * 0.13), 2.74, -0.74, 0.09, 0.2, 0.08);
  }
  const leg = membros(
      H,
      [
        [-w * 0.28, 1.05, 0],
        [w * 0.28, 1.05, 0],
      ],
      c,
      c2,
      1.05,
      0.52,
    ),
    braco = membros(
      H,
      [
        [-w * 0.68, 2.5, 0],
        [w * 0.68, 2.5, 0],
      ],
      c,
      c2,
      o.bl || 1.75,
      o.bw || 0.5,
    );
  o.extra?.(H, b);
  bake(H);
  return Object.assign(g, { userData: { leg, H, braco, arm: [], ph: 0, spec: 6 } });
}
function quadrupede2(o) {
  const g = new T3.Group(),
    H = new T3.Group(),
    leg = [],
    cauda = [],
    { c, c2 } = o;
  g.add(H);
  for (let i = 0; i < o.pares; i++)
    for (const s of [-1, 1]) {
      const l = new T3.Group(),
        z = mix(-o.l * 0.4, o.l * 0.4, o.pares > 1 ? i / (o.pares - 1) : 0.5);
      l.position.set(s * o.w * 0.5, o.h, z);
      if (o.aranha) {
        part(l, G.box, c2, s * 0.75, 0.35, 0, 1.6, 0.2, 0.2, [0, 0, s * 0.5]);
        part(l, G.box, c, s * 1.75, -0.25, 0, 0.18, 2, 0.18, [0, 0, s * 0.3]);
      } else {
        part(l, G.box, c, 0, -o.h * 0.3, 0, 0.5, o.h * 0.75, 0.6);
        part(l, G.box, c2, 0, -o.h * 0.82, -0.1, 0.56, o.h * 0.36, 0.85);
      }
      H.add(bake(l));
      leg.push(l);
    }
  let pai = H,
    pos = [0, o.h + 0.2, o.l * 0.5];
  for (let i = 0; i < (o.cauda || 0); i++) {
    const q = new T3.Group(),
      r = o.rc * (1 - i / (o.cauda + 1.5));
    q.position.set(...pos);
    part(q, G.box, i % 2 ? c2 : c, 0, 0, 0.45, r, r, 1);
    if (o.espinho) part(q, G.cone, c2, 0, r * 0.7, 0.45, 0.24, 0.5, 0.24);
    if (o.ferrao && i === o.cauda - 1) part(q, G.cone, glow('#ffd34a'), 0, -0.25, 1.1, 0.45, 1.1, 0.45, [2.2, 0, 0]);
    pai.add(bake(q));
    cauda.push(q);
    pai = q;
    pos = [0, 0, 0.88];
  }
  const boca = new T3.Group();
  o.extra?.(H, boca);
  bake(boca);
  H.add(boca);
  bake(H);
  return Object.assign(g, { userData: { leg, H, cauda, boca, arm: [], ph: 0, spec: 6, quad: 1, ferrao: o.ferrao } });
}
const CORPOS = {
  golem() {
    const g = humano2({
        c: '#2e2224',
        c2: '#443233',
        olho: '#ffd34a',
        w: 2,
        bw: 0.8,
        bl: 2.1,
        extra(H) {
          for (const [x, y, z] of [
            [-0.8, 2.75, 0.1],
            [0.8, 2.7, 0.2],
            [0, 2.95, 0.5],
            [-0.5, 1.2, 0.4],
            [0.6, 1.3, -0.3],
          ])
            part(H, G.rock, '#3a2b2c', x, y, z, 1.1, 0.95, 1.1);
        },
      }),
      u = g.userData;
    // rachaduras acesas: apagam quando ele esfria
    u.brilho = [];
    for (const [x, y, z, a, b] of [
      [0, 1.8, -0.5, 0.16, 1.1],
      [-0.5, 1.6, -0.5, 0.5, 0.12],
      [0.5, 2.1, -0.5, 0.55, 0.12],
      [0.3, 1.35, -0.5, 0.12, 0.6],
      [0, 2.55, -0.52, 1.5, 0.1],
    ])
      u.brilho.push(part(u.H, G.box, glow('#ff7a1e'), x, y, z, a, b, 0.05));
    return g;
  },
  escorpia: () =>
    quadrupede2({
      c: '#3b2a5c',
      c2: '#5a3f8a',
      l: 2.6,
      w: 1.5,
      h: 1,
      pares: 4,
      aranha: 1,
      cauda: 6,
      rc: 0.8,
      ferrao: 1,
      extra(H) {
        part(H, G.ball, '#3b2a5c', 0, 1.3, 0.1, 2.1, 1.2, 3);
        for (let i = 0; i < 4; i++) part(H, G.box, '#5a3f8a', 0, 1.82, -0.8 + i * 0.6, 1.5, 0.16, 0.42);
        part(H, G.box, '#5a3f8a', 0, 1.3, -1.55, 1.3, 0.8, 0.7);
        for (const s of [-1, 1]) {
          for (let i = 0; i < 3; i++)
            part(H, G.ball, glow('#ff4fd8'), s * (0.18 + i * 0.17), 1.5 + (i % 2) * 0.12, -1.92, 0.16, 0.16, 0.08);
          part(H, G.box, '#3b2a5c', s * 1.25, 1.1, -1.7, 0.4, 0.4, 1.6, [0, s * -0.3, 0]);
          part(H, G.ball, '#5a3f8a', s * 1.5, 1.1, -2.7, 1, 0.75, 1.1);
          for (const q of [-1, 1])
            part(H, G.cone, '#d8c4ff', s * 1.5 + q * 0.24, 1.1, -3.4, 0.3, 1, 0.3, [-1.57, 0, q * 0.2]);
        }
      },
    }),
  afogado: () =>
    humano2({
      c: '#4a5a52',
      c2: '#8a6a34',
      olho: '#8ffff0',
      w: 1.5,
      bw: 0.55,
      extra(H) {
        // escafandro enferrujado com algas
        part(H, G.ball, '#8a6a34', 0, 3.1, -0.2, 1.4, 1.35, 1.35);
        part(H, G.cyl, '#5a4420', 0, 3.1, -0.86, 0.85, 0.12, 0.85, [1.57, 0, 0]);
        part(H, G.cyl, glow('#8ffff0', 0.7), 0, 3.1, -0.93, 0.62, 0.08, 0.62, [1.57, 0, 0]);
        part(H, G.cyl, '#5a4420', 0, 2.52, 0, 1.3, 0.2, 1.2);
        for (let i = 0; i < 9; i++)
          part(
            H,
            G.box,
            '#3f6a3a',
            Math.sin(i * 2.1) * 0.7,
            2 - (i % 3) * 0.25,
            Math.cos(i * 2.1) * 0.5,
            0.14,
            1,
            0.06,
            [0, 0, Math.sin(i) * 0.3],
          );
        part(H, G.cyl, '#6a5428', 0, 1.9, 0.75, 0.6, 1.3, 0.6);
      },
    }),
  viuva: () =>
    quadrupede2({
      c: '#1c1420',
      c2: '#3a2440',
      l: 1.8,
      w: 1.2,
      h: 1.3,
      pares: 4,
      aranha: 1,
      extra(H) {
        part(H, G.ball, '#1c1420', 0, 1.8, 1.5, 2.9, 2.5, 3.1);
        part(H, G.rock, glow('#ff3a5a'), 0, 2.95, 1.6, 0.8, 0.5, 1.3);
        part(H, G.ball, '#3a2440', 0, 1.4, -0.3, 1.6, 1.2, 1.7);
        part(H, G.ball, '#1c1420', 0, 1.35, -1.2, 1.15, 1, 1);
        for (let i = 0; i < 6; i++)
          part(H, G.ball, glow('#ff3a5a'), ((i % 3) - 1) * 0.3, 1.45 + (i > 2 ? 0.26 : 0), -1.68, 0.2, 0.2, 0.1);
        for (const s of [-1, 1]) part(H, G.cone, '#e8dcc8', s * 0.25, 0.9, -1.6, 0.2, 0.7, 0.2, [Math.PI + 0.3, 0, 0]);
      },
    }),
  wendigo: () =>
    humano2({
      c: '#cdbfae',
      c2: '#5a4638',
      olho: '#ff5a3c',
      w: 1.05,
      bw: 0.3,
      bl: 2.5,
      extra(H) {
        for (let i = 0; i < 4; i++) part(H, G.box, '#efe8d4', 0, 1.35 + i * 0.26, -0.5, 0.9, 0.09, 0.08);
        part(H, G.box, '#efe8d4', 0, 2.95, -0.85, 0.55, 0.5, 0.7);
        for (const s of [-1, 1]) {
          part(H, G.box, '#8a7460', s * 0.55, 3.8, -0.2, 0.12, 1, 0.12, [0, 0, -s * 0.6]);
          part(H, G.box, '#8a7460', s * 1.05, 4.35, -0.2, 0.1, 0.9, 0.1, [0, 0, s * 0.2]);
          part(H, G.box, '#8a7460', s * 0.75, 4.35, -0.4, 0.08, 0.6, 0.08, [-0.5, 0, s * 0.3]);
        }
        for (let i = 0; i < 8; i++)
          part(H, G.tuft, '#5a4638', Math.sin(i) * 0.6, 2.5, Math.cos(i) * 0.4 + 0.2, 0.5, 0.9, 0.5, [0.4, i, 0]);
      },
    }),
  dragao() {
    const g = quadrupede2({
        c: '#e4dcc4',
        c2: '#a89a78',
        l: 2.6,
        w: 1.3,
        h: 1.2,
        pares: 2,
        cauda: 6,
        rc: 0.6,
        espinho: 1,
        extra(H, boca) {
          part(H, G.box, '#a89a78', 0, 1.9, 0, 0.5, 0.5, 3);
          for (let i = 0; i < 6; i++)
            for (const s of [-1, 1])
              part(H, G.box, '#e4dcc4', s * 0.6, 1.5, -1.1 + i * 0.44, 0.14, 1.1, 0.16, [0, 0, s * 0.35]);
          part(H, G.ball, glow('#4ae0ff', 0.7), 0, 1.5, -0.2, 0.8, 0.8, 1.2);
          for (let i = 0; i < 3; i++)
            part(H, G.box, i % 2 ? '#a89a78' : '#e4dcc4', 0, 2.1 + i * 0.2, -1.5 - i * 0.4, 0.42, 0.42, 0.5);
          part(H, G.box, '#e4dcc4', 0, 2.75, -2.6, 0.9, 0.55, 1.4);
          for (const s of [-1, 1]) {
            part(H, G.ball, glow('#4ae0ff'), s * 0.32, 2.9, -2.85, 0.22, 0.22, 0.22);
            part(H, G.cone, '#a89a78', s * 0.35, 3.25, -2, 0.24, 1, 0.24, [0.9, 0, 0]);
          }
          part(boca, G.box, '#a89a78', 0, 2.38, -2.6, 0.7, 0.18, 1.25);
          for (let i = 0; i < 4; i++)
            for (const s of [-1, 1]) part(boca, G.cone, '#ffffff', s * 0.3, 2.55, -2.2 - i * 0.28, 0.1, 0.24, 0.1);
        },
      }),
      u = g.userData;
    u.asa = [-1, 1].map(s => {
      const a = new T3.Group();
      a.position.set(s * 0.5, 2, -0.3);
      part(a, G.box, '#e4dcc4', s * 1.6, 0.1, 0, 3.4, 0.16, 0.18);
      for (let i = 0; i < 4; i++) {
        part(a, G.box, '#e4dcc4', s * (0.7 + i * 0.85), 0.05, 0.9, 0.1, 0.1, 1.9);
        part(a, G.box, '#3a5a7a', s * (0.7 + i * 0.85), 0, 0.85, 0.75, 0.04, 1.6 - i * 0.18);
      }
      u.H.add(bake(a));
      return a;
    });
    return g;
  },
  reicroc: () =>
    quadrupede2({
      c: '#4a3a6a',
      c2: '#6e5a94',
      l: 3.2,
      w: 1.9,
      h: 0.75,
      pares: 2,
      cauda: 5,
      rc: 1.1,
      espinho: 1,
      extra(H, boca) {
        part(H, G.box, '#4a3a6a', 0, 1.1, 0, 1.9, 1.1, 3.4);
        part(H, G.box, '#c4b4e0', 0, 0.62, 0, 1.6, 0.3, 3.2);
        for (let i = 0; i < 6; i++)
          for (const s of [-0.45, 0.45]) part(H, G.cone, '#6e5a94', s, 1.85, -1.4 + i * 0.55, 0.4, 0.6, 0.45);
        part(H, G.box, '#4a3a6a', 0, 1.3, -2.2, 1.5, 0.75, 1.1);
        part(H, G.box, '#6e5a94', 0, 1.35, -3.3, 1.15, 0.42, 1.7);
        for (const s of [-1, 1]) {
          part(H, G.ball, glow('#d8ff5a'), s * 0.5, 1.8, -2.4, 0.3, 0.3, 0.3);
          for (let i = 0; i < 5; i++)
            part(H, G.cone, '#ffffff', s * 0.5, 1.05, -2.75 - i * 0.3, 0.16, 0.32, 0.16, [Math.PI, 0, 0]);
        }
        // coroa de ossos
        for (let i = 0; i < 5; i++) part(H, G.cone, '#ffc72e', (i - 2) * 0.28, 2, -1.95, 0.22, 0.6, 0.22);
        part(boca, G.box, '#6e5a94', 0, 0.85, -3.1, 1.1, 0.24, 1.9);
        for (const s of [-1, 1])
          for (let i = 0; i < 5; i++) part(boca, G.cone, '#ffffff', s * 0.45, 1.08, -2.6 - i * 0.32, 0.15, 0.3, 0.15);
      },
    }),
  abominacao: () =>
    humano2({
      c: '#7a5a62',
      c2: '#94707a',
      olho: '#ffe25a',
      w: 2.2,
      bw: 0.75,
      bl: 2,
      extra(H) {
        // vários corpos costurados num só
        for (const [x, y, z, s] of [
          [-0.8, 2.9, 0.1, 0.55],
          [0.85, 2.8, 0.15, 0.6],
          [0.5, 1.5, -0.55, 0.45],
          [-0.6, 1.9, -0.55, 0.4],
        ]) {
          part(H, G.box, pick(PELES2), x, y, z, s, s, s, [0, x, 0.2 * x]);
          part(H, G.box, glow('#ffe25a'), x - 0.1, y + 0.05, z - s * 0.52, 0.09, 0.08, 0.03);
          part(H, G.box, glow('#ffe25a'), x + 0.1, y + 0.05, z - s * 0.52, 0.09, 0.08, 0.03);
          part(H, G.box, '#1a0d10', x, y - 0.12, z - s * 0.52, 0.18, 0.08, 0.03);
        }
        for (let i = 0; i < 6; i++)
          part(H, G.box, '#2a1a1e', -0.9 + i * 0.36, 1.75, -0.49, 0.05, 0.3, 0.03, [0, 0, 0.3]);
        part(H, G.box, '#7a5a62', 1.15, 1.6, 0.2, 0.3, 0.3, 1, [0, 0.4, 0]);
      },
    }),
  eco() {
    const L = lookOpts(S.look),
      g = buildChar({ ...L, skin: avesso(L.skin), shirt: avesso(L.shirt), pants: avesso(L.pants), det: '#ff4fd8' }),
      u = g.userData;
    for (const s of [-1, 1]) part(u.head, G.box, glow('#ff4fd8'), s * 0.12, 0.285, -0.27, 0.12, 0.1, 0.02);
    g.scale.setScalar(1.6);
    setGun(g, 'akm', 3);
    u.spec = 6;
    u.eco = 1;
    return g;
  },
};
function animTita(e, dt) {
  const u = e.g.userData,
    k = e.ks,
    v = e.mv;
  // clarão curto: com arma automática o chefe não pode ficar laranja o tempo todo
  if ((u.fl || 0) > 0.6 && time > (u.fT || 0)) u.fT = time + 0.34;
  pisca(e.g, (u.fT || 0) - time > 0.27);
  if (u.eco) {
    u.hot = true;
    u.kick = Math.max(0, (u.kick || 0) - dt * 8);
    animChar(e.g, v, dt, k === 'agacha' || k === 'cansa' || k === 'tonto', k === 'tonto' ? -0.5 : 0, e.y > 0.3);
    return;
  }
  u.fl = Math.max(0, (u.fl || 0) - dt * 5);
  u.ph += dt * Math.min(11, v * (u.quad ? 1.9 : 1.5));
  const s = Math.sin(u.ph),
    a = Math.min(1, v / 4),
    K = Math.min(1, dt * 11),
    vai = (q, x, z = 0) => {
      q.rotation.x += (x - q.rotation.x) * K;
      q.rotation.z += (z - q.rotation.z) * K;
    };
  let inc = 0,
    rol = 0,
    alt = Math.abs(s) * a * 0.1;
  u.leg.forEach((l, i) => {
    const f = Math.sin(u.ph + (u.quad ? (i >> 1) * 1.7 + (i % 2) * Math.PI : i * Math.PI)) * a;
    if (u.leg.length > 4) {
      l.rotation.y = f * 0.45;
      l.rotation.z = Math.max(0, f) * 0.25 * (i % 2 ? 1 : -1);
    } else l.rotation.x = f * 0.7;
  });
  if (k === 'soco' || k === 'bola' || k === 'cospe') inc = u.quad ? 0.32 : 0.18;
  else if (k === 'mira' || k === 'agacha') {
    inc = -0.22 + Math.sin(time * 28) * 0.03;
    alt = -0.3;
  } else if (k === 'rola') inc = -0.35;
  else if (k === 'grita' || k === 'ovo' || k === 'teia') inc = 0.3 + Math.sin(time * 30) * 0.04;
  else if (k === 'tonto' || k === 'cansa') {
    inc = -0.2;
    rol = Math.sin(time * 6) * 0.12;
    alt = -0.25;
    if (RND() < 0.2) burst(e.x, e.y + 4, e.z, '#ffe066', 1, 1.6, 0.18);
  } else if (k === 'salto') inc = clamp((e.vy || 0) * 0.05, -0.5, 0.5);
  u.H.rotation.x = mix(u.H.rotation.x, inc - e.sw * 0.25, K);
  u.H.rotation.z = mix(u.H.rotation.z, rol, K);
  u.H.position.y = mix(u.H.position.y, alt, K);
  if (u.braco) {
    const c = k === 'soco' || k === 'bola' ? 2.9 : k === 'mira' ? 1 : k === 'grita' ? 1.6 : k === 'cospe' ? 0.4 : null;
    vai(u.braco[0], c ?? -s * a * 0.8 + e.sw * 1.6, c === 1.6 ? -0.7 : 0);
    vai(u.braco[1], c ?? s * a * 0.8 + e.sw * 1.6, c === 1.6 ? 0.7 : 0);
  }
  u.cauda?.forEach((q, i) => {
    q.rotation.y = Math.sin(time * 2.4 - i * 0.6) * 0.16;
    q.rotation.x = u.ferrao
      ? k === 'agacha' || k === 'salto'
        ? -0.72
        : -0.5 - Math.sin(time * 2) * 0.04
      : Math.sin(time * 1.8 - i) * 0.05;
  });
  if (u.boca) {
    const ab = ['cospe', 'grita', 'rola', 'agacha', 'salto', 'voa', 'bafo', 'rasante', 'ronda'].includes(k)
      ? 0.45
      : 0.06;
    u.boca.rotation.x = mix(u.boca.rotation.x, -ab * 0.12, K);
    u.boca.position.y = mix(u.boca.position.y, -ab * 0.25, K);
  }
  if (ehDragao(e)) animDragao(e, dt);
  else if (u.asa) {
    const f = k === 'voa' ? Math.sin(time * 8) * 0.7 : 0.5 + Math.sin(time * 1.5) * 0.06;
    u.asa[0].rotation.z = -f;
    u.asa[1].rotation.z = f;
  }
  if (u.brilho) {
    const on = k !== 'frio';
    for (const m of u.brilho) m.visible = on;
    if (on && RND() < dt * 16) flama(e.x + rnd(-1, 1), e.y + rnd(1, 3.4), e.z + rnd(-1, 1), 0.7);
    if (!on && RND() < dt * 20) burst(e.x + rnd(-1, 1), e.y + 2.6, e.z + rnd(-1, 1), '#e8f6ff', 1, 1.6, 0.3);
  }
}
// ---------- efeitos compartilhados pelo grupo ----------
let marcas = [],
  jatos = [],
  teias = [];
function limpaTitas() {
  limpaDragoes();
  for (const q of [...marcas, ...jatos, ...teias]) if (q.m) scene.remove(q.m);
  marcas = [];
  jatos = [];
  teias = [];
}
function marca(x, z, r) {
  const m = new T3.Mesh(G.disc, glow('#ff5a3c', 0.42));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.09, z);
  scene.add(m);
  marcas.push({ m, r: r || 3.4, t: 1 });
  snd.tone(200, 420, 0.5, 0.1, 'sawtooth');
}
function teia(x, z) {
  const g = new T3.Group();
  for (let i = 0; i < 6; i++) part(g, G.box, '#e8e2f0', 0, 0.06, 0, 5.6, 0.05, 0.1, [0, i * 0.524, 0]);
  for (const r of [1, 1.9, 2.7]) {
    const m = new T3.Mesh(G.torus, mat('#e8e2f0'));
    m.rotation.x = Math.PI / 2;
    m.scale.set(r, r, 0.25);
    m.position.y = 0.05;
    g.add(m);
  }
  g.position.set(x, 0, z);
  scene.add(g);
  const p = [x, z, 2.8];
  (W.poca || (W.poca = [])).push(p);
  teias.push({ m: g, p, t: 11 });
  burst(x, 0.5, z, '#ffffff', 12, 4, 0.12);
}
function ovo(x, z) {
  const m = new T3.Group();
  part(m, G.ball, '#d8c8e0', 0, 0.7, 0, 1.1, 1.5, 1.1);
  for (let i = 0; i < 5; i++)
    part(
      m,
      G.ball,
      glow('#ff3a5a', 0.8),
      Math.sin(i * 2) * 0.45,
      0.6 + (i % 3) * 0.25,
      Math.cos(i * 2) * 0.45,
      0.2,
      0.2,
      0.2,
    );
  m.position.set(x, 0, z);
  W.g.add(m);
  const b = solid(W, x, 0, z, 0.9, 1.4, 0.9, { hp: 45, kind: 'ovo' });
  Object.assign(b, { mesh: m, x, z, nasce: time + 7.5 });
  W.breaks.push(b);
  navGrid(W);
}
function hidrante(x, z) {
  const m = new T3.Group();
  part(m, G.cyl, '#2f7fd0', 0, 0.55, 0, 0.6, 1.1, 0.6);
  part(m, G.ball, '#2f7fd0', 0, 1.15, 0, 0.62, 0.5, 0.62);
  part(m, G.cyl, '#ffffff', 0, 0.75, 0, 1, 0.24, 0.3, [0, 0, 1.57]);
  part(m, G.cyl, '#ffd34a', 0, 0.12, 0, 0.8, 0.2, 0.8);
  bake(m);
  part(m, G.cone, glow('#48d6ea', 0.8), 0, 2.3, 0, 0.45, 0.7, 0.45, [Math.PI, 0, 0]);
  m.position.set(x, 0, z);
  W.g.add(m);
  const b = solid(W, x, 0, z, 0.7, 1.4, 0.7, { hp: 30, kind: 'hidrante' });
  Object.assign(b, { mesh: m, x, z });
  W.breaks.push(b);
  navGrid(W);
  burst(x, 0.8, z, '#9fe3f2', 14, 4, 0.18);
}
const jato = (x, z) => {
  jatos.push({ x, z, t: 4 });
  snd.noise(1.6, 2600, 0.3);
};
function pocaLava(x, z, r) {
  const L = W.lava || (W.lava = []);
  if (L.length > 30) return;
  L.push([x, z, r]);
  const m = new T3.Mesh(G.disc, new T3.MeshBasicMaterial({ color: '#ff7a1e' }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.06, z);
  m.scale.setScalar(r);
  W.g.add(m);
  W.tick.push(t => m.material.color.setRGB(1, 0.3 + Math.sin(t * 2 + x) * 0.09, 0.05));
  for (let i = 0; i < 14; i++) flama(x + rnd(-r, r), 0.3, z + rnd(-r, r), 1.4);
}
function updTitaFx(dt) {
  updDragoesFx(dt);
  for (const q of marcas) {
    q.t -= dt;
    q.m.scale.setScalar(q.r * (1 + Math.sin(time * 18) * 0.06));
    if (q.t <= 0) scene.remove(q.m);
  }
  marcas = marcas.filter(q => q.t > 0);
  for (const j of jatos) {
    j.t -= dt;
    for (let i = 0; i < 3; i++)
      burst(j.x + rnd(-0.3, 0.3), 1 + rnd(0, 2.5), j.z + rnd(-0.3, 0.3), '#9fe3f2', 1, 6, 0.24);
  }
  jatos = jatos.filter(j => j.t > 0);
  for (const q of teias) {
    q.t -= dt;
    if (q.t <= 0) {
      scene.remove(q.m);
      W.poca = (W.poca || []).filter(p => p !== q.p);
    }
  }
  teias = teias.filter(q => q.t > 0);
}
// ---------- comportamento ----------
function esferasDe(e) {
  const s = Math.sin(e.yaw),
    c = Math.cos(e.yaw);
  return e.hb.map(([f, y, r, h]) => ({ x: e.x - s * f, y: e.y + y, z: e.z - c * f, r, h }));
}
function raioEsferas(e, ox, oy, oz, v, max) {
  let b = max,
    h = -1;
  for (const p of esferasDe(e)) {
    const x = p.x - ox,
      y = p.y - oy,
      z = p.z - oz,
      t = x * v.x + y * v.y + z * v.z,
      q = x * x + y * y + z * z - t * t;
    if (t <= 0 || q > p.r * p.r) continue;
    const k = Math.max(0, t - Math.sqrt(p.r * p.r - q));
    if (k < b) {
      b = k;
      h = p.h ? 1 : 0;
    }
  }
  return { t: b, h };
}
const distEsferas = (e, x, y, z) =>
  Math.max(0, Math.min(...esferasDe(e).map(p => Math.hypot(p.x - x, p.y - y, p.z - z) - p.r)));
function titaTonto(e, k = 'tonto', t = 4) {
  e.ks = k;
  e.kt = t;
  e.vy = 0;
  net.cast({ t: 'tt', k: k === 'frio' ? 1 : 0 });
  avisoTita(k === 'frio');
}
function avisoTita(frio) {
  toast(frio ? 'Endureceu!' : 'Tonto!');
  tip('Ataque agora: ele sente muito mais');
  snd.play('win');
  P.shake = Math.max(P.shake || 0, 0.5);
}
function entraTita(e) {
  const d = TITAS[e.ty];
  toast(d.n);
  tip(d.dica);
  snd.tone(70, 40, 1.6, 0.3, 'sawtooth');
  P.shake = 0.8;
}
function updTita(e, dt, T) {
  if (ehDragao(e)) return updDragao(e, dt, T);
  const D = TITAS[e.ty],
    ox = e.x,
    oz = e.z,
    dx = T.x - e.x,
    dz = T.z - e.z,
    d = Math.hypot(dx, dz) || 1,
    ang = (x, z) => Math.atan2(-x, -z),
    fur = e.hp < e.mh * 0.6,
    raiva = 1 + (fur ? 0.2 : 0) + (e.fz > 1 ? 0.08 : 0) + S.hab * 0.12,
    Lx = W.hx - 3,
    Lz = W.hz - 3,
    turn = (to, k) => {
      let a = to - e.yaw;
      e.yaw += clamp(Math.atan2(Math.sin(a), Math.cos(a)), -k * dt, k * dt);
    },
    vai = (k, t) => {
      e.ks = k;
      e.kt = t;
    },
    mira = (q = 0.5) => {
      const x = clamp(T.x + T.vx * q, -Lx, Lx),
        z = clamp(T.z + T.vz * q, -Lz, Lz);
      return hits(W, x, 0.1, z, 0.6, 1.6) ? spot(W, x, z, 1.5) : [x, z];
    },
    area = (r, k) => {
      for (const f of allFoes()) if (Math.hypot(f.x - e.x, f.z - e.z) < r && f.y < e.y + 2.4) hitT(f, e, e.dm * k);
    },
    cria = (ty, n) => {
      if (E.filter(o => !o.dead).length > 24) return;
      for (let i = 0; i < n; i++) {
        const q = spot(W, e.x, e.z, 5),
          o = hspawn(ty, q[0], q[1]);
        o.ref = 1;
        o.st = 'fight';
        o.alT = 999;
      }
    };
  let sp = 0,
    chao = true;
  e.see = true;
  e.T = T;
  e.kt -= dt;
  e.hcd = (e.hcd || 0) - dt;
  // fraqueza do golem: água
  if (e.ty === 'golem') {
    if (e.ks !== 'frio' && !e.oculto && jatos.some(j => Math.hypot(j.x - e.x, j.z - e.z) < 6.5))
      titaTonto(e, 'frio', 6);
    if ((e.hdT = (e.hdT ?? 0) - dt) < 0) {
      e.hdT = 9;
      const n = W.breaks.filter(b => b.kind === 'hidrante' && !b.dead).length;
      for (let i = n; i < 3; i++) {
        const a = rnd(6.28),
          q = spot(W, clamp(T.x + Math.cos(a) * 8, -Lx, Lx), clamp(T.z + Math.sin(a) * 8, -Lz, Lz), 3);
        if (allFoes().every(f => Math.hypot(f.x - q[0], f.z - q[1]) > 2)) lanca2('hi', hidrante, q[0], q[1]);
      }
    }
  }
  if (e.ty === 'viuva')
    for (const b of W.breaks)
      if (b.kind === 'ovo' && !b.dead && time > b.nasce) {
        hurtB(b, 1e5);
        for (let i = 0; i < 2 && E.filter(o => !o.dead).length < 24; i++) {
          const o = hspawn('fera', b.x + rnd(-0.5, 0.5), b.z + rnd(-0.5, 0.5));
          o.ref = 1;
          o.st = 'fight';
        }
      }
  if (e.ty === 'eco' && fur && !e.clone) {
    e.clone = 1;
    toast('Reflexos');
    cria('reflexo', 3);
  }
  switch (e.ks) {
    case 'anda': {
      if (T.nav) W.nav.d = T.nav;
      const f = d < 3 ? [dx / d, dz / d] : flowDir(W, e.x, e.z) || [dx / d, dz / d];
      turn(ang(f[0], f[1]), 3.6);
      if (d > 2.4) sp = D.vel * raiva;
      if (d < 3.2 && e.hcd < 0) {
        e.hcd = 1.5;
        e.sw = 1;
        hitT(T, e, e.dm * 0.6);
      }
      if (e.kt < 0) {
        e.gi = ((e.gi ?? -1) + (RND() < 0.25 ? 2 : 1)) % D.golpes.length;
        let g = D.golpes[e.gi];
        if (g === 'investe' && d < 5) g = D.golpes.includes('anel') ? 'anel' : 'salto';
        const com = {
          anel: ['soco', 0.85],
          chuva: ['bola', 0.8],
          investe: ['mira', 1 / raiva],
          salto: ['agacha', 0.95],
          cuspe: ['cospe', 0.7],
          invoca: ['grita', 1],
          some: ['some', 0.7],
          voa: ['voa', 8],
          ovos: ['ovo', 0.9],
          teia: ['teia', 0.7],
          come: ['come', 5],
          tiro: ['tiro', 2.6],
        }[g];
        vai(...com);
        e.bt = 0;
        if (g === 'salto') {
          e.alvo = mira(0.6);
          lanca2('mk', marca, e.alvo[0], e.alvo[1], 3.6);
        }
        if (g === 'voa') e.hv = e.hp;
        snd.tone(110, g === 'investe' ? 420 : 220, 0.6, 0.15, 'sawtooth');
      }
      break;
    }
    case 'soco':
      turn(ang(dx, dz), 2.6);
      if (e.kt < 0) {
        vai('anda', rnd(0.9, 1.6));
        e.sw = 1;
        lanca2('an', anel, e.x, e.z, e.dm * 0.7, e.ty);
        if (e.ty === 'golem') lanca2('pl', pocaLava, ...mira(0.3), 2.2);
      }
      break;
    case 'bola':
      turn(ang(dx, dz), 2.6);
      if (e.kt < 0) {
        vai('anda', rnd(0.9, 1.5));
        lanca2('pd', pedra, ...mira(0.8), e.dm * 0.6);
        for (let i = 0; i < 2 + (fur ? 1 : 0); i++)
          lanca2('pd', pedra, clamp(T.x + rnd(-6, 6), -Lx, Lx), clamp(T.z + rnd(-6, 6), -Lz, Lz), e.dm * 0.6);
      }
      break;
    case 'mira':
      turn(ang(T.x + T.vx * 0.4 - e.x, T.z + T.vz * 0.4 - e.z), 3.4);
      if (e.kt < 0) {
        vai('rola', Math.min(2.4, 0.8 + d / 14));
        snd.play('boom');
      }
      break;
    case 'rola': {
      turn(ang(dx, dz), d < 5 ? 0.1 : 0.7);
      sp = 14 * raiva;
      const nx = e.x - Math.sin(e.yaw) * 1.6,
        nz = e.z - Math.cos(e.yaw) * 1.6,
        h = W.houses.find(h => nx > h.x0 - 0.6 && nx < h.x1 + 0.6 && nz > h.z0 - 0.6 && nz < h.z1 + 0.6);
      for (const b of W.breaks) if (!b.dead && Math.hypot(b.x - e.x, b.z - e.z) < 2.2) hurtB(b, 1e5);
      if (h) {
        derruba(W.casas.indexOf(h));
        titaTonto(e);
        sp = 0;
      } else if (e.kt < 0) vai('anda', rnd(0.7, 1.3));
      if (e.hcd < 0)
        for (const f of allFoes())
          if (Math.hypot(f.x - e.x, f.z - e.z) < 2.3 && f.y < 2.2) {
            hitT(f, e, e.dm);
            e.hcd = 1.2;
          }
      break;
    }
    case 'agacha':
      turn(ang(e.alvo[0] - e.x, e.alvo[1] - e.z), 6);
      if (e.kt < 0) {
        e.de = [e.x, e.z];
        vai('salto', 0.8);
      }
      break;
    case 'salto': {
      const k = clamp(1 - e.kt / 0.8, 0, 1);
      chao = false;
      e.x = mix(e.de[0], e.alvo[0], k);
      e.z = mix(e.de[1], e.alvo[1], k);
      e.y = Math.sin(k * Math.PI) * 5 + (e.sai ? mix(-4, 0, k) : 0);
      e.vy = Math.cos(k * Math.PI) * 9;
      if (k >= 1) {
        e.y = 0;
        e.vy = 0;
        e.sai = 0;
        e.sw = 1;
        area(3.7, 1);
        lanca2('ip', impacto, e.x, e.z);
        vai('cansa', e.ty === 'escorpia' ? 2.6 : 1.9);
      }
      break;
    }
    case 'cospe':
      turn(ang(dx, dz), 4);
      if (e.kt < 0) {
        vai('anda', rnd(0.8, 1.4));
        for (const l of [-0.28, 0, 0.28]) cuspe(e, l);
      }
      break;
    case 'grita':
      if (e.kt < 0) {
        vai('anda', rnd(1, 1.6));
        net.cast({ t: 'gri', x: R2(e.x), z: R2(e.z) });
        grito(e.x, e.z);
        cria(D.cria, 2 + (fur ? 1 : 0));
      }
      break;
    case 'some':
      e.y = mix(e.y, -4.5, Math.min(1, dt * 5));
      chao = false;
      if (e.kt < 0) vai('fundo', rnd(1.4, 2.2) / raiva);
      break;
    case 'fundo': {
      chao = false;
      e.y = -5;
      const p = Math.min(1, dt * 1.6);
      e.x += dx * p;
      e.z += dz * p;
      if (e.kt < 0) {
        e.alvo = mira(0.55);
        lanca2('mk', marca, e.alvo[0], e.alvo[1], 3.6);
        vai('aviso', 0.95);
      }
      break;
    }
    case 'aviso':
      chao = false;
      e.y = -5;
      e.x = e.alvo[0];
      e.z = e.alvo[1];
      e.yaw = ang(dx, dz);
      if (e.kt < 0) {
        // sai do chão e já acerta quem ficou no círculo
        area(3.7, 1);
        lanca2('ip', impacto, e.x, e.z);
        if (e.ty === 'golem') lanca2('pl', pocaLava, e.x + rnd(-3, 3), e.z + rnd(-3, 3), 2.4);
        e.de = [e.x, e.z];
        e.sai = 1;
        vai('salto', 0.8);
      }
      break;
    case 'voa': {
      chao = false;
      const a = time * 0.75;
      e.y = mix(e.y, 6.2, Math.min(1, dt * 2));
      const vx = clamp(T.x + Math.cos(a) * 11, -Lx, Lx) - e.x,
        vz = clamp(T.z + Math.sin(a) * 11, -Lz, Lz) - e.z,
        l = Math.hypot(vx, vz) || 1,
        s = Math.min(l, 10 * dt);
      e.x += (vx / l) * s;
      e.z += (vz / l) * s;
      turn(ang(vx, vz), 3);
      if ((e.bt -= dt) < 0) {
        e.bt = 1 / raiva;
        lanca2('pd', pedra, ...mira(0.7), e.dm * 0.55);
      }
      if (e.hv - e.hp > e.mh * 0.055) {
        area(3, 0.5);
        lanca2('ip', impacto, e.x, e.z);
        titaTonto(e, 'tonto', 5);
      } else if (e.kt < 0) vai('cansa', 2);
      break;
    }
    case 'ovo':
      if (e.kt < 0) {
        vai('anda', rnd(1, 1.6));
        for (let i = 0; i < 3; i++) {
          const q = spot(W, e.x + rnd(-6, 6), e.z + rnd(-6, 6), 2);
          if (allFoes().every(f => Math.hypot(f.x - q[0], f.z - q[1]) > 1.8)) lanca2('ov', ovo, q[0], q[1]);
        }
      }
      break;
    case 'teia':
      turn(ang(dx, dz), 4);
      if (e.kt < 0) {
        vai('anda', rnd(0.6, 1));
        lanca2('te', teia, ...mira(0.6));
      }
      break;
    case 'come': {
      const o = E.filter(o => o !== e && !o.dead && o.t && !isBoss(o)).sort(
        (a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z),
      )[0];
      if (!o || Math.hypot(o.x - e.x, o.z - e.z) > 26) {
        vai('grita', 1);
        break;
      }
      const l = Math.hypot(o.x - e.x, o.z - e.z);
      turn(ang(o.x - e.x, o.z - e.z), 4);
      sp = D.vel * 1.5;
      if (l < 2.6) {
        hitE(o, 1e6, false, false, false, '');
        e.hp = Math.min(e.mh, e.hp + e.mh * 0.05);
        e.sw = 1;
        burst(o.x, 1, o.z, '#9be36a', 20, 5, 0.2);
        snd.play('heal');
        vai('anda', 1.4);
      } else if (e.kt < 0) vai('anda', 0.6);
      break;
    }
    case 'tiro':
      turn(ang(dx, dz), 5);
      e.bt = (e.bt || 0) - dt;
      if (e.bt < 0) {
        e.bt = 0.14;
        if (!ray(W, e.x, 1.6, e.z, dx / d, 0, dz / d, d - 0.5).hit) eshoot({ ...e, dm: e.dm * 0.22 }, 24, 0.05);
      }
      {
        const l = Math.sin(time * 1.4) > 0 ? 1 : -1;
        move(e, (dz / d) * l * 4.5 * dt, (-dx / d) * l * 4.5 * dt, 0.5, 1.7);
      }
      if (e.kt < 0) vai('anda', rnd(0.4, 0.9));
      break;
    default:
      if (e.kt < 0) vai('anda', 0.7);
  }
  e.oculto = e.ks === 'fundo' || e.ks === 'aviso' || (e.ks === 'some' && e.y < -2.5);
  if (sp) {
    e.blk = false;
    move(e, -Math.sin(e.yaw) * sp * dt, -Math.cos(e.yaw) * sp * dt, 0.5, 1.7);
    if (e.blk && e.ks === 'rola') {
      if ((e.pbk = (e.pbk || 0) + dt) > 0.18) {
        e.pbk = 0;
        titaTonto(e, 'tonto', 3);
      }
    } else e.pbk = 0;
  }
  if (chao) fall(e, dt, 0.5, 1.7);
  putSpec(e, dt, ox, oz);
}
function impacto(x, z) {
  snd.play('boom');
  for (let i = 0; i < 3; i++) burst(x + rnd(-1, 1), 0.3, z + rnd(-1, 1), W.bm.ground || '#8a7a6a', 10, 7, 0.32);
  P.shake = Math.max(P.shake || 0, 0.75 - Math.hypot(P.x - x, P.z - z) * 0.025);
}
// efeitos vistos em todos os aparelhos
function titaFx(e, dt) {
  e.oculto = e.ks === 'fundo' || e.ks === 'aviso' || (e.ks === 'some' && e.y < -2.5);
  e.g.visible = !e.oculto;
  if ((e.ks === 'fundo' || e.ks === 'some' || e.ks === 'aviso') && RND() < dt * 40)
    burst(e.x + rnd(-1.6, 1.6), 0.2, e.z + rnd(-1.6, 1.6), W.bm.ground || '#8a7a6a', 1, 3, 0.34);
}
