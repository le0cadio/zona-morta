// ---------- chefes e criaturas ----------
function buildKnight() {
  const g = new T3.Group(),
    b = G.bev,
    H = new T3.Group(),
    leg = [];
  g.add(H);
  const D = '#2a1a16',
    E = '#ff7a1e',
    M = '#4a2a22';
  part(H, b, M, 0, 1.75, 0.1, 1, 1, 2.5);
  part(H, b, M, 0, 2.35, -1.25, 0.6, 1.3, 0.8, [0.5, 0, 0]);
  part(H, b, M, 0, 3.05, -1.75, 0.5, 0.55, 1.1, [0.25, 0, 0]);
  part(H, b, D, 0, 1.9, 0.1, 1.12, 0.7, 1.5);
  part(H, b, D, 0, 2.75, -1.35, 0.66, 0.7, 0.5, [0.5, 0, 0]);
  for (const s of [-1, 1]) {
    part(H, G.ball, glow('#ffe066'), s * 0.26, 3.15, -2, 0.12, 0.12, 0.12);
    part(H, G.cone, E, s * 0.16, 3.45, -1.4, 0.14, 0.4, 0.14);
  }
  for (const [x, z] of [
    [-0.36, -0.8],
    [0.36, -0.8],
    [-0.36, 1],
    [0.36, 1],
  ]) {
    const l = new T3.Group();
    l.position.set(x, 1.35, z);
    part(l, b, M, 0, -0.45, 0, 0.3, 0.95, 0.32);
    part(l, b, D, 0, -1.1, 0, 0.26, 0.5, 0.28);
    part(l, b, E, 0, -1.32, -0.03, 0.32, 0.12, 0.38);
    H.add(bake(l));
    leg.push(l);
  }
  const R = new T3.Group();
  R.position.set(0, 2.2, 0.15);
  H.add(R);
  part(R, b, '#1d1512', 0, 0.65, 0, 0.8, 0.95, 0.5);
  part(R, b, E, 0, 0.75, -0.27, 0.4, 0.4, 0.04);
  part(R, b, '#1d1512', 0, 1.45, 0, 0.56, 0.56, 0.54);
  part(R, b, glow('#ffd34a'), 0, 1.45, -0.28, 0.36, 0.08, 0.03);
  for (const s of [-1, 1]) {
    part(R, G.cone, '#c9b8a0', s * 0.32, 1.85, 0, 0.14, 0.6, 0.14, [0, 0, -s * 0.5]);
    part(R, b, '#1d1512', s * 0.52, 0.75, -0.05, 0.24, 0.8, 0.26);
    part(R, b, '#1d1512', s * 0.46, 0.05, -0.1, 0.28, 0.8, 0.34);
  }
  const W1 = new T3.Group();
  W1.position.set(0.65, 0.6, -0.2);
  part(W1, G.cyl, '#6b4630', 0, 0.3, -1, 0.1, 4, 0.1, [-1.35, 0, 0]);
  part(W1, G.cone, '#d8dfe2', 0, 0.78, -3.05, 0.26, 0.9, 0.26, [-1.35, 0, 0]);
  R.add(bake(W1));
  bake(R);
  bake(H);
  const arm = [];
  for (const [x, y, z, sx, sy, sz] of [
    [0, 0.72, -0.3, 0.9, 1, 0.16],
    [0, 0.72, 0.3, 0.9, 1, 0.16],
    [0, 1.5, 0, 0.68, 0.68, 0.66],
  ]) {
    const a = part(R, b, '#d9a441', x, y, z, sx, sy, sz);
    a.userData.keep = 1;
    arm.push(a);
  }
  for (const s of [-1, 1]) {
    const a = part(H, b, '#c08a2e', s * 0.56, 1.95, 0.1, 0.12, 0.85, 1.9);
    a.userData.keep = 1;
    arm.push(a);
  }
  g.userData = { leg, H, R, arm, ph: 0, spec: 1 };
  return g;
}
function buildMachine() {
  const g = new T3.Group(),
    b = G.bev,
    H = new T3.Group(),
    leg = [];
  g.add(H);
  part(H, b, '#39464c', 0, 2.1, 0, 1.5, 1.4, 1.1);
  part(H, b, '#20292d', 0, 1.3, 0, 1, 0.5, 0.8);
  part(H, b, '#c5372c', 0, 2.35, -0.57, 0.9, 0.35, 0.06);
  part(H, b, '#20292d', 0, 3.05, 0, 0.75, 0.55, 0.7);
  part(H, b, glow('#ff2a2a'), 0, 3.08, -0.36, 0.55, 0.14, 0.04);
  for (const s of [-1, 1]) {
    part(H, G.cyl, '#7a868c', s * 0.5, 3.1, 0.45, 0.2, 1, 0.2);
    const l = new T3.Group();
    l.position.set(s * 0.42, 1.25, 0);
    part(l, b, '#39464c', 0, -0.4, 0, 0.42, 0.8, 0.5);
    part(l, b, '#20292d', 0, -1.05, -0.1, 0.55, 0.4, 0.9);
    H.add(bake(l));
    leg.push(l);
    const a = new T3.Group();
    a.position.set(s * 1, 2.5, 0);
    part(a, b, '#5a676e', 0, -0.4, 0, 0.42, 1, 0.46);
    part(a, G.cyl, '#aab4b9', 0, -1.15, -0.15, 0.8, 0.16, 0.8, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++)
      part(
        a,
        G.cone,
        '#e8eef1',
        Math.cos(i * 0.785) * 0.46,
        -1.15 + Math.sin(i * 0.785) * 0.46,
        -0.15,
        0.14,
        0.22,
        0.14,
        [0, 0, i * 0.785 - 1.57],
      );
    H.add(bake(a));
    leg.push(a);
  }
  bake(H);
  g.userData = { leg, H, ph: 0, spec: 2, arm: [] };
  return g;
}
function buildWorm() {
  const g = new T3.Group(),
    segs = [],
    b = ['#b8834a', '#a3713c'];
  for (let i = 0; i < 12; i++) {
    const s = new T3.Group(),
      r = i === 0 ? 2.1 : 2.3 - i * 0.13;
    part(s, G.cyl, b[i % 2], 0, 0, 0, r, 1.5, r, [Math.PI / 2, 0, 0]);
    part(s, G.cyl, '#7d5429', 0, 0, 0.6, r * 1.06, 0.22, r * 1.06, [Math.PI / 2, 0, 0]);
    if (i === 0) {
      part(s, G.cyl, '#4a1f16', 0, 0, -0.78, 1.7, 0.1, 1.7, [Math.PI / 2, 0, 0]);
      for (let k = 0; k < 10; k++) {
        const a = k * 0.628;
        part(s, G.cone, '#f4ead2', Math.cos(a) * 0.8, Math.sin(a) * 0.8, -1, 0.26, 0.75, 0.26, [
          -1.57 + Math.sin(a) * 0.5,
          0,
          -Math.cos(a) * 0.5,
        ]);
      }
    }
    if (i > 0 && i < 9) part(s, G.cone, '#8a5c30', 0, r * 0.5, 0, 0.35, 0.6, 0.5);
    bake(s);
    g.add(s);
    segs.push(s);
  }
  g.userData = { segs };
  return g;
}

// quadrúpede genérico: cada cenário tem o seu
const FERAS = {
  dragonete: {
    n: 'Dragonete',
    c: '#4a9a8a',
    c2: '#ffb04a',
    w: 0.5,
    l: 1.2,
    h: 0.55,
    cab: 0.44,
    foc: 0.3,
    rabo: 1.1,
    olho: '#ffe04a',
    asa: '#e0662a',
  },
  lobo: { n: 'Lobo', c: '#8d99a6', c2: '#5f6b78', w: 0.42, l: 1.15, h: 0.62, cab: 0.4, foc: 0.34, rabo: 0.6 },
  cao: { n: 'Cão raivoso', c: '#6b4a36', c2: '#3a2a22', w: 0.4, l: 1.05, h: 0.6, cab: 0.4, foc: 0.3, rabo: 0.4 },
  pantera: {
    n: 'Pantera',
    c: '#23222e',
    c2: '#15141c',
    w: 0.44,
    l: 1.35,
    h: 0.62,
    cab: 0.42,
    foc: 0.2,
    rabo: 0.95,
    olho: '#b6ff4a',
  },
  urso: { n: 'Urso', c: '#f0f2f0', c2: '#cdd3d4', w: 0.78, l: 1.5, h: 0.7, cab: 0.56, foc: 0.3, rabo: 0.12 },
  jacare: { n: 'Jacaré', c: '#4a6a3a', c2: '#35502c', w: 0.62, l: 1.7, h: 0.3, cab: 0.46, foc: 0.75, rabo: 1.3 },
  salamandra: {
    n: 'Salamandra',
    c: '#3a2222',
    c2: '#ff6a1e',
    w: 0.5,
    l: 1.5,
    h: 0.32,
    cab: 0.46,
    foc: 0.3,
    rabo: 1.2,
    olho: '#ffd34a',
  },
  escorpiao: {
    n: 'Escorpião',
    c: '#7a3f22',
    c2: '#4a2414',
    w: 0.7,
    l: 1.1,
    h: 0.34,
    cab: 0.3,
    foc: 0,
    rabo: 0,
    ferrao: 1,
  },
  caranguejo: {
    n: 'Caranguejo',
    c: '#c5482f',
    c2: '#8a2f1f',
    w: 1.05,
    l: 0.7,
    h: 0.36,
    cab: 0.2,
    foc: 0,
    rabo: 0,
    garra: 1,
  },
  // mundo 2. esc: tamanho, hp e vel: multiplicadores, pe: pares de patas
  cachorro: {
    n: 'Cão infectado',
    c: '#6e6a5a',
    c2: '#7a1f24',
    w: 0.42,
    l: 1.15,
    h: 0.62,
    cab: 0.42,
    foc: 0.36,
    rabo: 0.5,
    olho: '#ffe25a',
    osso: 1,
    esc: 1.15,
    vel: 1.12,
  },
  lacraia: {
    n: 'Lacraia',
    c: '#3a2a5a',
    c2: '#ff4fd8',
    w: 0.6,
    l: 2.6,
    h: 0.3,
    cab: 0.55,
    foc: 0.2,
    rabo: 0.9,
    pe: 7,
    esc: 1.2,
    hp: 1.5,
    olho: '#7dffcf',
  },
  andarilho: {
    n: 'Peixe andarilho',
    c: '#3a5a6a',
    c2: '#8a4a3a',
    w: 0.8,
    l: 1.2,
    h: 0.5,
    cab: 0.75,
    foc: 0.25,
    rabo: 0.8,
    pe: 2,
    esc: 1.2,
    hp: 1.5,
    isca: 1,
    olho: '#ffffff',
  },
  aranha: {
    n: 'Aranha',
    c: '#241a2a',
    c2: '#4a2a4a',
    w: 0.75,
    l: 1,
    h: 0.5,
    cab: 0.4,
    foc: 0,
    rabo: 0,
    pe: 4,
    longa: 1,
    esc: 1.2,
    hp: 1.1,
    vel: 1.1,
    olho: '#ff3a5a',
  },
  cervo: {
    n: 'Cervo morto',
    c: '#6a5a4c',
    c2: '#e2dcc8',
    w: 0.5,
    l: 1.3,
    h: 1.05,
    cab: 0.4,
    foc: 0.36,
    rabo: 0.2,
    osso: 1,
    chifre: 1,
    esc: 1.25,
    hp: 2,
    olho: '#ffb45a',
  },
  brasa: {
    n: 'Cão de gelo negro',
    c: '#141c24',
    c2: '#4ae0ff',
    w: 0.5,
    l: 1.25,
    h: 0.66,
    cab: 0.46,
    foc: 0.34,
    rabo: 0.7,
    esc: 1.25,
    hp: 1.5,
    vel: 1.08,
    olho: '#4ae0ff',
    osso: 1,
  },
  crocodilo: {
    n: 'Crocodilo gigante',
    c: '#4a3a6a',
    c2: '#7a64a4',
    w: 0.95,
    l: 2.1,
    h: 0.34,
    cab: 0.72,
    foc: 1.1,
    rabo: 1.7,
    esc: 1.55,
    hp: 4.2,
    vel: 0.86,
    dm: 1.6,
    olho: '#d8ff5a',
  },
  ratazana: {
    n: 'Ratazana',
    c: '#5a5048',
    c2: '#c08a8a',
    w: 0.42,
    l: 0.85,
    h: 0.32,
    cab: 0.36,
    foc: 0.26,
    rabo: 1.1,
    esc: 1.15,
    hp: 0.75,
    vel: 1.15,
    olho: '#ff4a4a',
  },
};
const FERA2_DE = {
  deserto: 'lacraia',
  sub: 'andarilho',
  selva: 'aranha',
  neve: 'cervo',
  vulcao: 'brasa',
  pantano: 'crocodilo',
  cidade: 'ratazana',
};
const FERA_DE = {
  deserto: 'escorpiao',
  sub: 'caranguejo',
  selva: 'pantera',
  neve: 'lobo',
  vulcao: 'salamandra',
  pantano: 'jacare',
  cidade: 'cao',
};
function buildFera(k) {
  const f = FERAS[k],
    g = new T3.Group(),
    b = G.bev,
    H = new T3.Group(),
    leg = [];
  g.add(H);
  const y = f.h + 0.18;
  part(H, b, f.c, 0, y, 0, f.w, f.w * 0.95, f.l);
  part(H, b, f.c2, 0, y + f.w * 0.36, 0, f.w * 0.7, f.w * 0.3, f.l * 0.92);
  const hz = -f.l / 2 - f.cab * 0.35,
    hy = y + (f.h > 0.5 ? 0.24 : 0.04);
  part(H, b, f.c, 0, hy, hz, f.cab, f.cab * 0.85, f.cab);
  if (f.foc) part(H, b, f.c2, 0, hy - 0.07, hz - f.cab * 0.5 - f.foc / 2 + 0.06, f.cab * 0.6, f.cab * 0.42, f.foc);
  for (const s of [-1, 1]) {
    part(H, G.ball, glow(f.olho || '#ff4a2a'), s * f.cab * 0.36, hy + 0.08, hz - f.cab * 0.45, 0.075, 0.075, 0.075);
    if (f.h > 0.5) part(H, G.cone, f.c2, s * f.cab * 0.32, hy + f.cab * 0.55, hz + 0.04, 0.13, 0.22, 0.1);
  }
  if (f.rabo)
    for (let i = 0; i < 3; i++)
      part(
        H,
        b,
        i % 2 ? f.c2 : f.c,
        0,
        y + (f.h > 0.5 ? 0.08 * i : -0.05 * i),
        f.l / 2 + (f.rabo * (i + 0.5)) / 3,
        f.w * (0.4 - i * 0.11),
        f.w * (0.36 - i * 0.1),
        f.rabo / 2.6,
      );
  if (f.ferrao)
    for (let i = 0; i < 5; i++)
      part(
        H,
        b,
        i % 2 ? f.c2 : f.c,
        0,
        y + 0.1 + Math.sin(i * 0.6) * 0.95,
        f.l / 2 + 0.3 - Math.max(0, i - 1) * 0.34,
        0.22,
        0.22,
        0.26,
      );
  if (f.ferrao) part(H, G.cone, '#ffd34a', 0, y + 0.92, -0.35, 0.16, 0.36, 0.16, [-2.1, 0, 0]);
  if (f.garra || f.ferrao)
    for (const s of [-1, 1]) {
      part(H, b, f.c, s * f.w * 0.62, y, hz - 0.12, 0.18, 0.18, 0.5);
      part(H, b, f.c2, s * f.w * 0.66, y + 0.02, hz - 0.5, 0.34, 0.24, 0.36);
    }
  if (f.osso)
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        part(H, b, '#e2dcc8', s * f.w * 0.5, y, -f.l * 0.28 + i * f.l * 0.17, 0.05, f.w * 0.6, 0.07);
  if (f.chifre)
    for (const s of [-1, 1]) {
      part(H, b, '#c8b898', s * 0.3, hy + 0.5, hz, 0.08, 0.75, 0.08, [0, 0, -s * 0.6]);
      part(H, b, '#c8b898', s * 0.58, hy + 0.95, hz, 0.07, 0.6, 0.07, [0, 0, s * 0.2]);
      part(H, b, '#c8b898', s * 0.42, hy + 0.85, hz - 0.18, 0.06, 0.45, 0.06, [-0.6, 0, 0]);
    }
  if (f.isca) {
    part(H, b, f.c2, 0, hy + 0.65, hz - 0.2, 0.05, 0.6, 0.05, [0.5, 0, 0]);
    part(H, G.ball, glow('#7dffcf'), 0, hy + 0.95, hz - 0.45, 0.22, 0.22, 0.22);
    for (let i = 0; i < 5; i++) part(H, G.cone, '#ffffff', (i - 2) * 0.13, hy - 0.12, hz - 0.42, 0.09, 0.24, 0.09);
  }
  // cada asa é uma peça própria: bate e abre quando o bicho voa
  const asas = [];
  if (f.asa)
    for (const s of [-1, 1]) {
      const a = new T3.Group();
      a.position.set(s * 0.2, y + 0.2, 0);
      part(a, b, f.c, s * 0.62, 0.03, -0.14, 1.24, 0.08, 0.1);
      for (let i = 0; i < 4; i++)
        part(a, b, i % 2 ? f.c2 : f.asa, s * (0.17 + i * 0.3), 0, 0.2 - i * 0.03, 0.31, 0.04, 0.78 - i * 0.14);
      a.rotation.z = s * 0.6;
      H.add(bake(a));
      asas.push(a);
    }
  const n = f.pe || (f.garra || f.ferrao ? 3 : 2);
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const l = new T3.Group();
      l.position.set(s * f.w * (f.h > 0.5 ? 0.36 : 0.55), f.h + 0.05, -f.l * 0.36 + (f.l * 0.72 * i) / (n - 1));
      if (f.longa) {
        part(l, b, f.c2, s * 0.4, 0.2, 0, 0.9, 0.1, 0.1, [0, 0, s * 0.5]);
        part(l, b, f.c, s * 0.9, -0.1, 0, 0.1, 1, 0.1, [0, 0, s * 0.3]);
        H.add(bake(l));
        leg.push(l);
        continue;
      }
      part(l, b, f.c2, 0, -f.h * 0.3, 0, 0.17, f.h * 0.65, 0.18);
      part(l, b, f.c, 0, -f.h * 0.78, -0.04, 0.15, f.h * 0.5, 0.24);
      H.add(bake(l));
      leg.push(l);
    }
  bake(H);
  g.userData = { leg, H, ph: 0, spec: 3, arm: [], asas };
  return g;
}
function animFera(g, v, dt, at = 0) {
  const u = g.userData;
  u.v = mix(u.v || 0, v, Math.min(1, dt * 9));
  u.fl = Math.max(0, (u.fl || 0) - dt * 5);
  u.ph += dt * (u.v > 0.2 ? 4 + u.v * 1.7 : 0);
  const a = Math.min(1, u.v / 4),
    run = clamp((u.v - 3) / 4, 0, 1);
  u.leg.forEach((l, i) => {
    const s = i % 2,
      f = i >> 1;
    l.rotation.x =
      Math.sin(u.ph + (f % 2 ? Math.PI * mix(1, 0.75, run) : 0) + s * mix(Math.PI, 0.45, run)) *
      a *
      mix(0.6, 0.95, run);
  });
  u.H.position.y = Math.abs(Math.sin(u.ph)) * a * mix(0.03, 0.12, run);
  u.H.rotation.x = Math.sin(u.ph + 0.6) * a * mix(0.02, 0.12, run) - at * 0.35;
  u.H.position.z = -at * 0.3;
}
