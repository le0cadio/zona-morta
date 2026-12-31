// ---------- Yeti, o chefe da neve ----------
// Ele ergue colunas de gelo e rola na sua direção. Se bater numa coluna, fica tonto e sente muito mais dano.
// O soco no chão solta um anel que se evita pulando. Na metade da vida, começa a avalanche.
let aneis = [],
  pedras = [],
  subindo = [];
function limpaGelo() {
  for (const q of [...aneis, ...pedras]) {
    scene.remove(q.m);
    if (q.s) scene.remove(q.s);
  }
  aneis = [];
  pedras = [];
  subindo = [];
}
function buildYeti() {
  const g = new T3.Group(),
    H = new T3.Group(),
    b = G.box,
    A = '#eef4f8',
    C = '#c9d8e4',
    F = '#5b86a8',
    leg = [],
    braco = [];
  g.add(H);
  part(H, b, A, 0, 1.75, 0, 1.55, 1.6, 1.05);
  part(H, b, C, 0, 1.6, -0.5, 1.05, 1.1, 0.1);
  part(H, b, C, 0, 2.62, 0.05, 1.75, 0.3, 1.15);
  part(H, b, A, 0, 3.08, -0.18, 1.05, 0.95, 0.95);
  part(H, b, F, 0, 2.98, -0.67, 0.78, 0.62, 0.06);
  part(H, b, C, 0, 3.36, -0.68, 0.86, 0.14, 0.1);
  part(H, b, '#2a3d4e', 0, 2.8, -0.71, 0.5, 0.16, 0.04);
  for (const s of [-1, 1]) {
    part(H, b, glow('#ffe066'), s * 0.2, 3.12, -0.71, 0.16, 0.12, 0.03);
    part(H, b, '#ffffff', s * 0.16, 2.86, -0.74, 0.08, 0.14, 0.04);
    part(H, G.cone, '#6d5a48', s * 0.6, 3.62, -0.1, 0.24, 0.7, 0.24, [0, 0, -s * 0.6]);
    const l = new T3.Group();
    l.position.set(s * 0.42, 0.98, 0);
    part(l, b, A, 0, -0.35, 0, 0.6, 0.8, 0.68);
    part(l, b, F, 0, -0.86, -0.08, 0.66, 0.24, 0.86);
    H.add(bake(l));
    leg.push(l);
    const a = new T3.Group();
    a.position.set(s * 1.04, 2.45, 0);
    part(a, b, A, 0, -0.6, 0, 0.56, 1.4, 0.62);
    part(a, b, C, 0, -1.2, 0, 0.62, 0.3, 0.68);
    part(a, b, F, 0, -1.5, 0, 0.64, 0.4, 0.7);
    H.add(bake(a));
    braco.push(a);
  }
  bake(H);
  const bola = new T3.Group();
  part(bola, G.ball, '#f3f8fc', 0, 0, 0, 3.1, 3.1, 3.1);
  for (let i = 0; i < 6; i++)
    part(
      bola,
      G.rock,
      i % 2 ? '#c9d8e4' : '#9fc3dc',
      Math.cos(i) * 1.3,
      Math.sin(i * 2.3) * 1.1,
      Math.sin(i) * 1.3,
      0.7,
      0.7,
      0.7,
    );
  bake(bola);
  bola.position.y = 1.5;
  bola.visible = false;
  g.add(bola);
  g.userData = { leg, H, braco, bola, arm: [], ph: 0, spec: 4 };
  return g;
}
function animYeti(e, dt) {
  const u = e.g.userData,
    v = e.mv,
    k = e.ks,
    rola = k === 'rola',
    a = Math.min(1, v / 5);
  u.ph += dt * v * 1.35;
  u.bola.visible = rola;
  u.H.visible = !rola;
  if (rola) {
    u.bola.rotation.x -= dt * 9;
    if (RND() < 0.7) burst(e.x + rnd(-1, 1), 0.3, e.z + rnd(-1, 1), '#ffffff', 2, 2.5, 0.28);
    return;
  }
  const s = Math.sin(u.ph),
    m = (q, x, z = 0) => {
      q.rotation.x += (x - q.rotation.x) * Math.min(1, dt * 14);
      q.rotation.z += (z - q.rotation.z) * Math.min(1, dt * 14);
    };
  u.leg[0].rotation.x = s * a * 0.7;
  u.leg[1].rotation.x = -s * a * 0.7;
  u.H.rotation.z = s * a * 0.07;
  u.H.position.y = Math.abs(s) * a * 0.12;
  if (k === 'soco' || k === 'bola') {
    m(u.braco[0], 3, 0.15);
    m(u.braco[1], 3, -0.15);
    u.H.rotation.x = 0.16 + Math.sin(time * 30) * 0.02;
  } else if (k === 'gelo') {
    m(u.braco[0], 1.2, -0.5);
    m(u.braco[1], 1.2, 0.5);
    u.H.rotation.x = -0.25 + Math.sin(time * 34) * 0.03;
  } else if (k === 'mira') {
    m(u.braco[0], 0.9, 0.5);
    m(u.braco[1], 0.9, -0.5);
    u.H.rotation.x = -0.6 + Math.sin(time * 26) * 0.03;
  } else if (k === 'tonto') {
    m(u.braco[0], 0.1, -0.25);
    m(u.braco[1], 0.1, 0.25);
    u.H.rotation.x = -0.18;
    u.H.rotation.z = Math.sin(time * 6) * 0.2;
    if (RND() < 0.2) burst(e.x, 4.1, e.z, '#ffe066', 1, 1.6, 0.18);
  } else {
    if (e.sw > 0.6) u.braco[0].rotation.x = u.braco[1].rotation.x = 0.5;
    m(u.braco[0], -s * a * 0.8 + e.sw * 0.6);
    m(u.braco[1], s * a * 0.8 + e.sw * 0.6);
    u.H.rotation.x = -0.1 * a - e.sw * 0.3;
  }
}
// coluna de gelo: serve de cobertura e de armadilha para ele
function coluna(x, z) {
  const m = new T3.Group();
  for (const [a, b, h, r, i] of [
    [0, 0, 3.2, 1.25, 0.04],
    [0.45, 0.2, 2.1, 0.8, -0.16],
    [-0.4, -0.25, 2.4, 0.85, 0.15],
    [0.1, -0.5, 1.5, 0.7, 0.05],
  ])
    part(m, G.cone, i > 0 ? '#a9dcf5' : '#d8f2ff', a, h / 2, b, r, h, r, [i, a * 5, -i]);
  bake(m);
  m.position.set(x, -3, z);
  W.g.add(m);
  const b = solid(W, x, 0, z, 1.3, 2.6, 1.3, { hp: 420, kind: 'gelo' });
  b.mesh = m;
  b.x = x;
  b.z = z;
  W.breaks.push(b);
  navGrid(W);
  subindo.push(m);
  burst(x, 0.3, z, '#d8f2ff', 14, 4.5, 0.2);
  snd.tone(500, 1500, 0.25, 0.09, 'triangle');
}
function anel(x, z, d, src = boss?.ty || 'guardiao') {
  const m = new T3.Mesh(G.torus, glow('#bfeaff', 0.85));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.18, z);
  scene.add(m);
  aneis.push({ m, x, z, r: 1.2, d, ok: 0, src });
  snd.play('boom');
  burst(x, 0.3, z, '#ffffff', 24, 6, 0.24);
  P.shake = Math.max(P.shake || 0, 0.6 - Math.hypot(P.x - x, P.z - z) * 0.02);
}
const brasas = () => W.kind === 'vulcao' && !W.inv;
function pedra(x, z, d) {
  const m = new T3.Mesh(G.rock, brasas() ? glow('#ff7a1e') : mat(W.kind === 'neve' && !W.inv ? '#e6f1f8' : '#b87a48')),
    s = new T3.Mesh(G.disc, glow('#ff5a3c', 0.4));
  m.scale.setScalar(2.3);
  m.position.set(x, 24, z);
  s.rotation.x = -Math.PI / 2;
  s.position.set(x, 0.07, z);
  scene.add(m, s);
  const teto = W.houses.some(h => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1);
  s.visible = !teto;
  pedras.push({ m, s, x, z, t: 1.3, d, teto });
}
function updGelo(dt) {
  for (const m of subindo) m.position.y = Math.min(0, m.position.y + dt * 12);
  subindo = subindo.filter(m => m.position.y < 0);
  for (const q of aneis) {
    q.r += dt * 10;
    q.m.scale.set(q.r, q.r, 1.6);
    const l = Math.hypot(P.x - q.x, P.z - q.z);
    if (!q.ok && l < q.r + 0.4 && q.r > 1.5) {
      q.ok = 1;
      if (l > q.r - 1.6) {
        if (P.y < 0.5) hurtP(q.d, q.x, q.z, q.src);
        else {
          ct('desvio');
          feed('Desviou!', '#bfeaff');
        }
      }
    }
    if (q.r > 15) scene.remove(q.m);
  }
  aneis = aneis.filter(q => q.r <= 15);
  for (const q of pedras) {
    q.t -= dt;
    q.m.position.y = 0.7 + Math.max(0, q.t) * 18;
    q.m.rotation.x += dt * 5;
    if (brasas()) flama(q.x, q.m.position.y + 1, q.z, 1.7);
    q.s.scale.setScalar(2.1 * (1.05 - Math.max(0, q.t) * 0.5));
    if (q.t <= 0 || (q.teto && q.m.position.y < 4.4)) {
      q.t = 0;
      scene.remove(q.m);
      scene.remove(q.s);
      const fogo = brasas(),
        y = q.teto ? 4.2 : 0.6;
      burst(q.x, y, q.z, W.kind === 'neve' && !W.inv ? '#ffffff' : fogo ? '#ff9a3a' : '#c78a55', 16, 5, 0.3);
      snd.noise(0.25, 500, 0.3);
      // o telhado segura a pedra
      if (!q.teto) {
        if (fogo) addFire(q.x, q.z, 6);
        if (Math.hypot(P.x - q.x, P.z - q.z) < 2.2 && P.y < 2.4) hurtP(q.d, q.x, q.z, 'pedra');
      }
    }
  }
  pedras = pedras.filter(q => q.t > 0);
}
const lanca2 = (t, f, x, z, d, s) => {
  net.cast({ t, x: R2(x), z: R2(z), d: R2(d || 0), s });
  f(x, z, d, s);
};
function updYeti(e, dt, T) {
  const ox = e.x,
    oz = e.z,
    dx = T.x - e.x,
    dz = T.z - e.z,
    d = Math.hypot(dx, dz) || 1,
    ang = (x, z) => Math.atan2(-x, -z),
    turn = (to, k) => {
      let a = to - e.yaw;
      e.yaw += clamp(Math.atan2(Math.sin(a), Math.cos(a)), -k * dt, k * dt);
    },
    vai = (k, t) => {
      e.ks = k;
      e.kt = t;
    },
    fur = e.hp < e.mh * 0.6,
    raiva = 1 + (fur ? 0.2 : 0) + (e.fz > 1 ? 0.08 : 0) + S.hab * 0.12;
  e.see = true;
  e.kt -= dt;
  e.hcd = (e.hcd || 0) - dt;
  let sp = 0;
  if (e.ks === 'anda') {
    if (T.nav) W.nav.d = T.nav;
    const f = d < 3 ? [dx / d, dz / d] : flowDir(W, e.x, e.z) || [dx / d, dz / d];
    turn(ang(f[0], f[1]), 3.4);
    if (d > 2) sp = 4.3 * raiva;
    if (d < 2.9 && e.hcd < 0) {
      e.hcd = 1.6;
      e.sw = 1;
      hitT(T, e, e.dm * 0.6);
    }
    if (e.kt < 0) {
      const perto = W.breaks.filter(b => b.kind === 'gelo' && !b.dead && Math.hypot(b.x - T.x, b.z - T.z) < 13).length;
      if (d < 6 && RND() < 0.65) vai('soco', 0.85);
      else if (perto < 2) vai('gelo', 0.8);
      else if (d > 7 && RND() < 0.25) vai('bola', 0.8);
      else vai('mira', 1.05 / raiva);
      snd.tone(e.ks === 'gelo' ? 260 : 110, e.ks === 'mira' ? 420 : 240, 0.6, 0.16, 'sawtooth');
    }
  } else if (e.ks === 'soco') {
    turn(ang(dx, dz), 2.5);
    if (e.kt < 0) {
      vai('anda', rnd(1, 1.7));
      e.sw = 1;
      lanca2('an', anel, e.x, e.z, e.dm * 0.7, e.ty);
    }
  } else if (e.ks === 'gelo') {
    turn(ang(dx, dz), 2.5);
    if (e.kt < 0) {
      vai('anda', rnd(0.5, 1));
      // uma fica atrás do jogador, na linha da investida
      const a0 = Math.atan2(dx, dz);
      for (const s of [0, 1.9, -1.9]) {
        const x = T.x + Math.sin(a0 + s) * 5.5,
          z = T.z + Math.cos(a0 + s) * 5.5;
        if (free(W, x, z, 0.8) && allFoes().every(f => Math.hypot(f.x - x, f.z - z) > 1.8)) lanca2('co', coluna, x, z);
      }
    }
  } else if (e.ks === 'bola') {
    turn(ang(dx, dz), 2.5);
    if (e.kt < 0) {
      vai('anda', rnd(1, 1.6));
      lanca2('pd', pedra, T.x + T.vx * 0.8, T.z + T.vz * 0.8, e.dm * 0.6);
      for (let i = 0; i < 2; i++) lanca2('pd', pedra, T.x + rnd(-5, 5), T.z + rnd(-5, 5), e.dm * 0.6);
    }
  } else if (e.ks === 'mira') {
    turn(ang(T.x + T.vx * 0.4 - e.x, T.z + T.vz * 0.4 - e.z), 3.2);
    if (e.kt < 0) {
      vai('rola', Math.min(2.6, 0.9 + d / 13));
      snd.play('boom');
    }
  } else if (e.ks === 'rola') {
    turn(ang(dx, dz), d < 5 ? 0.1 : 0.7);
    sp = 14.5 * raiva;
    for (const b of W.breaks)
      if (!b.dead && Math.hypot(b.x - e.x, b.z - e.z) < 2.1) {
        const g = b.kind === 'gelo';
        hurtB(b, 1e5);
        if (g) {
          vai('tonto', 3.8);
          sp = 0;
          P.shake = Math.max(P.shake || 0, 0.7);
          net.cast({ t: 'yt' });
          yetiTonto();
          break;
        }
      }
    if (e.ks === 'rola' && e.kt < 0) vai('anda', rnd(0.8, 1.4));
    if (e.ks === 'rola' && e.hcd < 0)
      for (const f of allFoes())
        if (Math.hypot(f.x - e.x, f.z - e.z) < 2.1 && f.y < 2.2) {
          hitT(f, e, e.dm);
          e.hcd = 1.2;
        }
  } else if (e.kt < 0) vai('anda', 0.8);
  if (sp) {
    e.blk = false;
    move(e, -Math.sin(e.yaw) * sp * dt, -Math.cos(e.yaw) * sp * dt, 0.5, 1.7);
    if (e.blk && e.ks === 'rola') {
      if ((e.pbk = (e.pbk || 0) + dt) > 0.25) vai('anda', 0.8);
    } else e.pbk = 0;
  }
  fall(e, dt, 0.5, 1.7);
  if (fur && !e.aval) {
    e.aval = 1;
    toast('Avalanche');
    tip('Saia dos círculos vermelhos');
    snd.play('boom');
  }
  if (fur && (e.avT = (e.avT || 0) - dt) < 0) {
    e.avT = 1.15 - S.hab * 0.3;
    const f = pick(allFoes());
    if (f) lanca2('pd', pedra, f.x + rnd(-6, 6), f.z + rnd(-6, 6), e.dm * 0.5);
  }
  putSpec(e, dt, ox, oz);
}
function yetiTonto() {
  toast('Tonto!');
  tip('Ataque agora: ele sente o dobro');
  snd.play('win');
}
