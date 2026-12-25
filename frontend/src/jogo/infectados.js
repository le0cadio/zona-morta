// ---------- inimigos do mundo 2 ----------
const PELES2 = ['#7f9a6a', '#8fa87a', '#6c8a74', '#9aa38a', '#74806a'];
const TRAPO = ['#4a3a4e', '#3a4652', '#5a4236', '#40503f', '#2f3340'];
// papéis do mundo 2, na ordem em que a sorte escolhe
function papel2() {
  const r = RND();
  return r < 0.34
    ? 'zumbi'
    : r < 0.54
      ? 'veloz'
      : r < 0.68
        ? 'cuspidor'
        : r < 0.78
          ? 'inchado'
          : r < 0.86
            ? 'vulto'
            : r < 0.94
              ? 'casco'
              : 'gritador';
}
function buildInfectado(ty) {
  const v = {
      zumbi: {},
      veloz: { shirt: '#6a2f2f' },
      cuspidor: { shirt: '#4f6a1e', skin: '#a3c25a' },
      inchado: { skin: '#a88fb0', shirt: '#5a3f62' },
      gritador: { skin: '#d8d2c4', shirt: '#e6e0d2', pants: '#b8b0a0' },
      vulto: { skin: '#120d1c', shirt: '#0d0915', pants: '#0d0915' },
      casco: { shirt: '#3f4a44' },
      guardiao: { skin: '#5f7a5a', shirt: '#2a1f2e', pants: '#1d1622' },
      reflexo: {},
    }[ty],
    g = buildChar({
      corpo: E.length % 2 ? 'f' : 'm',
      skin: pick(PELES2),
      hair: RND() < 0.4 ? 'careca' : 'curto',
      hcol: '#2a2622',
      hat: 'nenhum',
      shirt: pick(TRAPO),
      pants: pick(TRAPO),
      det: '#6a3a34',
      bag: 0,
      ...v,
    }),
    u = g.userData;
  const olho = { vulto: '#c98bff', gritador: '#ff4a4a', cuspidor: '#c8ff4a' }[ty] || '#ffe25a';
  for (const s of [-1, 1]) part(u.head, G.box, glow(olho), s * 0.12, 0.285, -0.27, 0.1, 0.08, 0.02);
  // boca aberta, costela à mostra e pedaços faltando
  part(u.head, G.box, '#2a0c10', 0, 0.1, -0.262, ty === 'gritador' ? 0.3 : 0.2, ty === 'gritador' ? 0.24 : 0.1, 0.03);
  if (ty !== 'vulto') {
    part(u.tronco, G.box, '#7a1f24', 0.13, 0.3, -0.155, 0.2, 0.26, 0.03);
    for (let i = 0; i < 3; i++) part(u.tronco, G.box, '#e2dcc8', 0.13, 0.22 + i * 0.08, -0.17, 0.18, 0.025, 0.02);
  }
  if (ty === 'inchado') {
    const b = new T3.Group();
    part(b, G.ball, '#a88fb0', 0, 0.3, -0.12, 0.98, 0.9, 0.95);
    for (let i = 0; i < 7; i++)
      part(b, G.ball, glow('#d8ff5a'), Math.sin(i * 2) * 0.38, 0.25 + Math.cos(i * 1.7) * 0.28, -0.46, 0.16, 0.16, 0.1);
    u.tronco.add(bake(b));
  }
  if (ty === 'casco') {
    const b = new T3.Group();
    part(b, G.ball, '#5a6a5e', 0, 0.36, 0.26, 0.95, 1.1, 0.55);
    for (let i = 0; i < 5; i++)
      part(b, G.cone, '#2c3630', Math.sin(i * 1.3) * 0.25, 0.1 + i * 0.14, 0.52, 0.2, 0.3, 0.2, [1.5, 0, 0]);
    u.tronco.add(bake(b));
  }
  if (ty === 'guardiao') {
    const b = new T3.Group();
    for (const s of [-1, 1]) {
      part(b, G.box, '#6a5a72', s * 0.4, 0.66, 0, 0.36, 0.22, 0.44);
      part(b, G.cone, '#d8d2c4', s * 0.44, 0.88, 0, 0.18, 0.4, 0.18, [0, 0, -s * 0.4]);
    }
    part(b, G.box, '#6a5a72', 0, 0.38, -0.17, 0.5, 0.4, 0.08);
    u.tronco.add(bake(b));
  }
  if (ty === 'cuspidor') part(u.head, G.ball, '#b8d86a', 0, 0.03, -0.18, 0.42, 0.3, 0.3);
  u.zumbi = ty === 'reflexo' ? 0 : ty === 'vulto' || ty === 'gritador' ? 0.4 : 1;
  return g;
}
// ácido: poça que queima por alguns segundos
let acidos = [];
function acido(x, z, d, r = 2, t = 5) {
  const m = new T3.Mesh(G.disc, glow('#a8ff3a', 0.5));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.08, z);
  scene.add(m);
  acidos.push({ m, x, z, d, r, t, l: t });
  burst(x, 0.4, z, '#a8ff3a', 12, 4, 0.16);
  snd.noise(0.3, 900, 0.18);
}
function limpaAcido() {
  for (const a of acidos) scene.remove(a.m);
  acidos = [];
}
function updAcido(dt) {
  for (const a of acidos) {
    a.t -= dt;
    a.m.scale.setScalar(a.r * Math.min(1, (a.l - a.t) * 6, a.t * 2));
    if (a.t <= 0) scene.remove(a.m);
    else if (
      a.d &&
      mode === 'play' &&
      P.y < 0.7 &&
      P.ride == null &&
      time > (P.acT || 0) &&
      Math.hypot(a.x - P.x, a.z - P.z) < a.r
    ) {
      P.acT = time + 0.5;
      hurtP(a.d * 0.4, a.x, a.z, 'acido');
    }
  }
  acidos = acidos.filter(a => a.t > 0);
}
function cuspe(e, lado = 0) {
  const T = e.T || P,
    o = [e.x - Math.sin(e.yaw) * e.s * 0.5, e.y + 1.5 * e.s, e.z - Math.cos(e.yaw) * e.s * 0.5],
    d = Math.hypot(T.x - o[0], T.z - o[2]),
    q = clamp(d / 15, 0.45, 1.5),
    a = Math.atan2(T.x + T.vx * q * 0.5 - o[0], T.z + T.vz * q * 0.5 - o[2]) + lado,
    v = [(Math.sin(a) * d) / q, (T.y + 0.3 - o[1]) / q + 7 * q, (Math.cos(a) * d) / q],
    D = e.dm;
  solta(o, v, D, e.ty);
  net.cast({ t: 'es', a: o.map(R2), v: v.map(R2), d: R2(D), r: 0, g: 14, c: 1, s: e.ty });
  e.sw = 1;
}
function solta(o, v, d, src) {
  const m = new T3.Mesh(G.ball, glow('#b8ff4a'));
  m.scale.setScalar(0.42);
  m.position.set(...o);
  scene.add(m);
  shots.push({ m, x: o[0], y: o[1], z: o[2], vx: v[0], vy: v[1], vz: v[2], g: 14, l: 4, dmg: d, aoe: 0, ac: 1, src });
  snd.play('enemy');
}
function grito(x, z) {
  snd.tone(900, 1900, 0.7, 0.16, 'sawtooth');
  snd.tone(1400, 700, 0.8, 0.1, 'square');
  const m = new T3.Mesh(G.ball, new T3.MeshBasicMaterial({ color: '#ff5a7a', transparent: true, opacity: 0.4 }));
  m.position.set(x, 1.4, z);
  m.t = 0;
  m.R = 11;
  scene.add(m);
  booms.push(m);
  if (Math.hypot(P.x - x, P.z - z) < 12) P.treme = 1;
}
function estouraInchado(e) {
  burst(e.x, 1.1, e.z, '#d8ff5a', 26, 8, 0.24);
  burst(e.x, 1.1, e.z, '#7a1f24', 14, 6, 0.2);
  snd.play('boom');
  acido(e.x, e.z, e.dm, 3.2, 6);
  const d = Math.hypot(P.x - e.x, P.z - e.z);
  if (d < 4.2) hurtP(e.dm * (1.6 - d * 0.25), e.x, e.z, 'inchado');
  if (net.guest()) return;
  for (const o of E)
    if (o !== e && !o.dead && o.t && Math.hypot(o.x - e.x, o.z - e.z) < 4.6) hitE(o, 150, false, false, false, '');
}
// habilidades próprias; devolve true quando a rotina comum não deve atacar
function poder2(e, dt, T, d) {
  const u = e.g.userData;
  e.pT = (e.pT ?? rnd(1, 4)) - dt;
  switch (e.ty) {
    case 'inchado':
      if (e.pav > 0) {
        e.pav -= dt;
        pisca(e.g, Math.sin(time * 34) > 0);
        if (e.pav <= 0) hitE(e, 1e6, false, false, false, '');
        return true;
      }
      if (e.see && d < 2.5) {
        e.pav = 0.85;
        snd.tone(300, 1200, 0.8, 0.12, 'square');
      }
      return false;
    case 'cuspidor':
      if (e.see && e.st === 'fight' && e.pT < 0 && d < 24) {
        e.pT = 2.9 - S.hab * 0.8;
        cuspe(e);
      }
      return true;
    case 'gritador':
      if (e.see && e.pT < 0) {
        e.pT = 9;
        e.sw = 1;
        net.cast({ t: 'gri', x: R2(e.x), z: R2(e.z) });
        grito(e.x, e.z);
        noise(e.x, e.z, 38);
        for (const o of E) if (!o.dead && o.t && Math.hypot(o.x - e.x, o.z - e.z) < 24) o.furia = time + 6;
      }
      return true;
    case 'vulto':
      if (e.see && e.pT < 0 && d > 4 && d < 26) {
        e.pT = 5.5 - S.hab * 1.5;
        const y = T === P ? P.yaw : T.yaw || 0,
          x = T.x + Math.sin(y) * 3.4,
          z = T.z + Math.cos(y) * 3.4;
        burst(e.x, 1, e.z, '#7a4ac0', 16, 3, 0.2);
        if (free(W, x, z, 0.5)) {
          e.x = x;
          e.z = z;
          e.y = T.y < 1 ? 0 : e.y;
          e.cd = Math.max(e.cd, 0.75);
          burst(x, 1, z, '#c98bff', 16, 3, 0.2);
          snd.tone(1200, 200, 0.3, 0.08, 'triangle');
        }
      }
      return false;
    case 'guardiao':
      if (e.see && e.pT < 0 && d < 10) {
        if (!e.bat) {
          e.bat = 0.75;
          e.sw = 1;
          snd.tone(120, 260, 0.6, 0.14, 'sawtooth');
        } else if ((e.bat -= dt) <= 0) {
          e.bat = 0;
          e.pT = 6.5;
          lanca2('an', anel, e.x, e.z, e.dm, e.ty);
        }
        u.golpe = true;
        return true;
      }
  }
  return false;
}
