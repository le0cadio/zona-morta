// O passo segue a direção real do movimento (de lado e de costas também), o quadril desce até o pé tocar o chão
// e, no ar, a passada para e a perna que estava na frente vira a do salto.
function animChar(ch, sp0, dt, cr, pitch = 0, air = false, swing = 0, vy = 0) {
  const u = ch.userData,
    K = v => Math.min(1, dt * v);
  u.sp = mix(u.sp || 0, sp0, K(11));
  const sp = u.sp;
  u.tm = (u.tm ?? (u.sid = RND() * 50)) + dt;
  u.ac = mix(u.ac || 0, clamp((sp0 - (u.sp1 ?? sp0)) / Math.max(dt, 0.004), -14, 14), K(7));
  u.sp1 = sp0;
  const px = ch.position.x,
    pz = ch.position.z,
    ry = ch.rotation.y,
    dx = px - (u.px ?? px),
    dz = pz - (u.pz ?? pz);
  u.px = px;
  u.pz = pz;
  // direção do movimento em relação ao corpo; de costas, o passo roda ao contrário
  let rel = u.rel || 0;
  const st = Math.hypot(dx, dz);
  if (sp > 0.5 && st > 0.002 && st < 2) {
    let r = Math.atan2(-dx, -dz) - ry;
    r = Math.atan2(Math.sin(r), Math.cos(r));
    const back = Math.abs(r) > (u.back > 0 ? 1.5 : 1.95);
    u.back = back ? 1 : -1;
    if (back) r -= Math.sign(r) * Math.PI;
    rel = mix(rel, clamp(r, -1.1, 1.1), K(10));
  } else rel = mix(rel, 0, K(8));
  u.rel = rel;
  let ty = ry - (u.ry ?? ry);
  u.ry = ry;
  ty = Math.atan2(Math.sin(ty), Math.cos(ty));
  u.roll = mix(u.roll || 0, clamp((ty / Math.max(dt, 0.004)) * 0.03, -0.16, 0.16) * Math.min(1, sp / 5), K(6));
  if (air && !u.wasAir) {
    u.lead = Math.sin(u.ph) >= 0 ? 0 : 1;
    u.jr = Math.min(1, sp / 5);
    u.vy = vy;
  }
  if (u.wasAir && !air) {
    u.land = 1;
    u.ph = u.lead ? Math.PI : 0;
  }
  u.wasAir = air;
  u.vira = mix(u.vira || 0, sp < 0.6 && !air ? Math.min(1, (Math.abs(ty) / Math.max(dt, 0.004)) * 0.35) : 0, K(8));
  if (!air && sp > 0.25) u.ph += dt * (3.6 + sp * 1.12) * (u.back > 0 ? -1 : 1);
  else if (u.vira > 0.08) u.ph += dt * 8.5;
  u.air = mix(u.air || 0, air ? 1 : 0, K(air ? 16 : 12));
  u.land = Math.max(0, (u.land || 0) - dt * 4.2);
  u.vy = mix(u.vy || 0, vy, K(12));
  const A = u.air,
    G1 = 1 - A,
    a = Math.max(Math.min(1, sp / 3.2), (u.vira || 0) * 0.38),
    run = clamp((sp - 4.2) / 3, 0, 1),
    t = clamp((6 - u.vy) / 12, 0, 1),
    e = t * t * (3 - 2 * t),
    up = 1 - 2 * e,
    J = u.jr || 0,
    L = Math.sin(Math.min(1, u.land) * Math.PI) * 0.17;
  const fold = Math.acos(clamp(1 - (cr ? 0.3 : 0) / 0.72 - L / 0.72, 0.25, 1)),
    amp = a * mix(0.5, 0.88, run),
    th = [],
    kn = [];
  let reach = 0;
  for (const i of [0, 1]) {
    const f = u.ph + i * Math.PI,
      sw = Math.max(0, Math.cos(f)),
      q = Math.sin(f),
      front = u.lead === i;
    const g0 = q * amp + a * mix(0.06, 0.2, run) + fold,
      k0 = -(a * (0.12 + mix(0.75, 1.55, run) * sw * sw + 0.16 * Math.max(0, q)) + fold * 2);
    reach = Math.max(reach, 0.36 * Math.cos(g0) + 0.36 * Math.cos(g0 + k0));
    const g1 = front ? mix(mix(0.75, 1.3, J), mix(0.3, 0.55, J), e) : mix(mix(0.5, -0.45, J), mix(0.12, -0.2, J), e),
      k1 = front ? mix(-1.35, -0.3, e) : mix(mix(-1.25, -1.15, J), -0.35, e);
    th[i] = mix(g0, g1, A);
    kn[i] = mix(k0, k1, A);
  }
  const s = Math.sin(u.ph) * a,
    hop = run * 0.07 * Math.abs(Math.cos(u.ph)),
    d = (reach - 0.72 + hop) * G1;
  u.leg.forEach((q, i) => {
    q.rotation.set(th[i], rel * 0.9 * G1, (i ? 1 : -1) * A * 0.07, 'YXZ');
    q.userData.k.rotation.x = kn[i];
    q.position.set(i ? 0.15 : -0.15, 0.72 + d, 0);
  });
  // correndo sem atirar, a arma desce para a frente do corpo
  const ml = WEAP[u.k]?.melee || u.k === 'dinamite',
    gun = u.k && !ml,
    cy = (u.carry = mix(u.carry || 0, gun && sp > 6.1 && !u.hot ? 1 : 0, K(9))),
    tw = s * mix(0.1, 0.2, run) * (gun ? mix(0.45, 1, cy) : 1) * G1;
  const par = (1 - Math.min(1, sp / 1.2)) * G1,
    resp = Math.sin(u.tm * 2.1) * par,
    gin = Math.sin(u.tm * 0.63) * par;
  const lean =
      (clamp(-u.ac * 0.011, -0.13, 0.17) + resp * 0.014 - (run * 0.2 + a * 0.05)) *
        G1 *
        (u.back > 0 ? -0.4 : 1) *
        Math.cos(rel) -
      (cr ? 0.16 : 0) -
      A * J * mix(0.3, 0.06, e) -
      L * 0.9,
    side = (u.roll - rel * 0.07 * a) * G1 + gin * 0.022;
  const aR = 1.35 + pitch * 0.8,
    aL = 1.25 + pitch * 0.8,
    set = (q, x, z, k) => {
      q.rotation.x = x;
      q.rotation.z = z;
      q.userData.k.rotation.x = k;
    };
  if (gun) {
    set(u.arm[1], mix(aR, 0.62 - s * 0.2, cy), 0, mix(0, 0.75, cy));
    set(u.arm[0], mix(aL, 0.8 + s * 0.2, cy), mix(0.45, 0.5, cy), mix(0, 0.7, cy));
  } else {
    const b = mix(0.25, 1.45, Math.max(run, a * 0.35)),
      sw = mix(0.65, 1, run);
    set(
      u.arm[1],
      mix(u.k ? 0.75 - swing * 1.8 + swing * 3 - s * 0.25 : -s * sw, u.k ? 1.3 : -0.6 + up * 0.7, A),
      mix(0, u.k ? 0 : 0.5 + e * 0.5, A),
      u.k ? 0.35 * (1 - swing) : mix(b, 0.4, A),
    );
    set(u.arm[0], mix(s * sw, 0.7 + up * 0.7, A), mix(0, -0.5 - e * 0.5, A), mix(b, 0.4, A));
  }
  const y = d - L * 0.1 * A;
  u.body.position.y = y;
  u.body.rotation.set(lean, -tw + rel * 0.28 * G1, side);
  u.body.scale.y = 1 + A * Math.abs(up) * 0.05 - L * 0.2;
  const sL = Math.sin(lean),
    sS = Math.sin(side);
  u.head.position.set(-sS * 0.9, 1.64 + y - L * 0.16 - Math.abs(sL) * 0.1, sL * 0.95);
  u.head.rotation.set(pitch * 0.6 + A * up * 0.1 - lean * 0.35, 0, side * 0.4);
  u.arm.forEach((q, i) => {
    const c = i ? 0.39 : -0.39;
    q.position.set(c * Math.cos(tw) - sS * 0.7, 1.28 + y + c * sS, sL * 0.7 + c * Math.sin(tw));
  });
  u.hand.position.set(
    mix(0.24, 0.1, cy) - sS * 0.6,
    mix(1.12 + pitch * 0.3, 0.95 + Math.abs(s) * 0.03, cy) + y,
    mix(-0.42, -0.4, cy) + sL * 0.65,
  );
  u.hand.rotation.set(
    mix(pitch + (ml ? -swing * 2 + 0.2 : 0), -0.42, cy),
    mix(0, 0.95 + s * 0.08, cy),
    mix(0, 0.25, cy),
    'YXZ',
  ); // ---- camadas por cima da pose: respiração, olhar, recuo, recarga, troca, golpes e impacto
  u.body.position.y += resp * 0.008;
  for (const q of u.arm) q.position.y += resp * 0.012;
  if (!u.k || u.vig)
    u.head.rotation.y = mix(u.head.rotation.y, Math.sin(u.tm * 0.45) * Math.sin(u.tm * 0.9 + 1) * 0.75 * par, K(4));
  else u.head.rotation.y = mix(u.head.rotation.y, 0, K(6));
  const H = u.hand,
    kk = u.kick || 0;
  if (kk > 0) {
    H.position.z += kk * 0.11;
    H.rotation.x += kk * 0.16;
    u.body.rotation.x += kk * 0.06;
    u.head.rotation.x += kk * 0.05;
    if (gun) {
      u.arm[0].userData.k.rotation.x += kk * 0.35;
      u.arm[1].userData.k.rotation.x += kk * 0.35;
    }
  }
  const rl = u.rl || 0;
  if (rl > 0 && gun) {
    const e2 = Math.sin(rl * Math.PI),
      p2 = Math.max(0, Math.sin(rl * Math.PI * 3));
    H.rotation.z += e2 * 0.55;
    H.rotation.x -= e2 * 0.3;
    H.position.y -= e2 * 0.07;
    u.arm[0].rotation.x = mix(u.arm[0].rotation.x, 0.35 + p2 * 0.75, e2);
    u.arm[0].userData.k.rotation.x = mix(u.arm[0].userData.k.rotation.x, 1.1, e2);
    u.head.rotation.x -= e2 * 0.22;
  }
  if ((u.tr = Math.max(0, (u.tr || 0) - dt * 4)) > 0) {
    H.position.y -= u.tr * 0.35;
    H.rotation.x -= u.tr * 0.9;
    u.arm[1].rotation.x -= u.tr * 0.6;
  }
  if (swing > 0.9 && !u.gOn) {
    u.gOn = 1;
    u.gol = (u.gol || 0) + 1;
  } else if (swing < 0.4) u.gOn = 0;
  if (swing > 0 && (ml || u.golpe)) golpe(u, 1 - swing);
  if ((u.fl = Math.max(0, (u.fl || 0) - dt * 5.5)) > 0) {
    const f = Math.sin(u.fl * Math.PI * 0.5),
      s = Math.sin(ry),
      c = Math.cos(ry),
      fz = u.fx * s + u.fz * c,
      fx = u.fx * c - u.fz * s;
    u.body.rotation.x += fz * f * 0.42;
    u.body.rotation.z -= fx * f * 0.4;
    u.head.rotation.x += fz * f * 0.6;
    u.head.rotation.z -= fx * f * 0.5;
    for (const q of u.arm) q.rotation.z += (q === u.arm[0] ? -1 : 1) * f * 0.4;
  }
}
// golpes: r = da direita para a esquerda, l = volta, o = de cima, t = estocada, p e q = socos
const GOLPES = {
  lanca: 'tto',
  soco: 'pq',
  machado: 'orl',
  martelo: 'oor',
  pe: 'orl',
  taco: 'rlo',
  foice: 'rl',
  corrente: 'rlo',
  adaga: 'trl',
  faca: 'rlt',
};
const arco = q =>
  q < 0.22 ? -0.18 * Math.sin((q / 0.22) * Math.PI * 0.5) : -0.18 + 1.18 * (1 - Math.pow(1 - (q - 0.22) / 0.78, 3));
function golpe(u, q) {
  const s = GOLPES[u.k] || 'rlo',
    k = s[(u.gol || 0) % s.length],
    e = arco(q),
    w = Math.min(1, q * 7, (1 - q) * 3.2),
    H = u.hand,
    A = u.arm[1],
    B = u.arm[0],
    y = H.position.y,
    set = (px, py, pz, rx, ry, rz, ax, az, ak, by) => {
      H.position.set(mix(H.position.x, px, w), mix(y, y + py, w), mix(H.position.z, pz, w));
      H.rotation.set(mix(H.rotation.x, rx, w), mix(H.rotation.y, ry, w), mix(H.rotation.z, rz, w), 'YXZ');
      A.rotation.x = mix(A.rotation.x, ax, w);
      A.rotation.z = mix(A.rotation.z, az, w);
      A.userData.k.rotation.x = mix(A.userData.k.rotation.x, ak, w);
      u.body.rotation.y += by * w;
      u.head.rotation.y -= by * w * 0.5;
    };
  if (k === 'r' || k === 'l') {
    const d = k === 'r' ? 1 : -1,
      v = mix(1.25, -1.35, e) * d;
    set(mix(0.62, -0.42, (1 - v / 1.3) / 2), 0.06, -0.5, -1.4, v, d * 0.35, 1.35, -v * 0.55, 0.35, v * 0.42);
  } else if (k === 'o')
    set(
      0.12,
      mix(0.42, -0.2, e),
      mix(-0.16, -0.66, e),
      mix(0.75, -1.95, e),
      0,
      0,
      mix(2.7, 0.75, e),
      0,
      mix(0.7, 0.1, e),
      mix(0.25, -0.2, e),
    );
  else if (k === 't')
    set(
      0.16,
      0.05,
      mix(-0.12, -1.0, Math.sin(Math.min(1, e) * Math.PI * 0.5 + 0.0) * (q > 0.6 ? 1 - (q - 0.6) * 1.6 : 1)),
      -1.5,
      0,
      0,
      1.45,
      0.12,
      mix(1.5, 0.05, e),
      mix(0.5, -0.3, e),
    );
  else {
    const d = k === 'p' ? 1 : -1,
      f = Math.sin((Math.max(0, q - 0.12) / 0.88) * Math.PI);
    set(d * 0.2, 0.1, -0.42 - f * 0.55, -0.35, d * 0.15, 0, 1.5, 0.1, d > 0 ? 1.4 * (1 - f) : 1.5, -d * f * 0.55);
    B.rotation.x = mix(B.rotation.x, 1.5, w);
    B.userData.k.rotation.x = mix(B.userData.k.rotation.x, d < 0 ? 1.4 * (1 - f) : 1.5, w);
  }
}
// queda: o corpo gira para o lado do impacto, os membros soltam e ele quica uma vez no chão
function cai(g, o, t) {
  const u = g.userData;
  if (!o.qd) {
    const l = Math.hypot(o.hx || 0, o.hz || 0),
      a = Math.random() * 0.7 - 0.35,
      s = Math.sin(g.rotation.y),
      c = Math.cos(g.rotation.y),
      x = l ? o.hx / l : s,
      z = l ? o.hz / l : c;
    o.qd = {
      ax: new T3.Vector3(z * Math.cos(a) - x * Math.sin(a), 0, -(x * Math.cos(a) + z * Math.sin(a))).normalize(),
      q: g.quaternion.clone(),
      x,
      z,
      f: o.hf || 1,
      l: [0, 1, 2, 3, 4, 5].map(() => Math.random()),
      v: o.hv || 0,
    };
  }
  const Q = o.qd,
    k = Math.min(1, t / 0.42),
    b = t > 0.42 ? Math.abs(Math.sin((t - 0.42) * 9)) * Math.exp(-(t - 0.42) * 7) * 0.22 : 0,
    th = 1.5 * k * k - b;
  g.quaternion.setFromAxisAngle(Q.ax, th).multiply(Q.q);
  const v = Math.max(0, Q.v * t - 9 * t * t),
    s = (1 - Math.exp(-t * 4.5)) * 0.75 * Q.f;
  g.position.set(o.x + Q.x * s, (o.y || 0) + v + 0.14 * k, o.z + Q.z * s);
  if (u.spec || !u.arm?.length || !u.arm[0].userData.k) return;
  const e = k * (2 - k),
    L = Q.l;
  u.leg.forEach((q, i) => {
    q.rotation.x = mix(q.rotation.x, L[i] * 1.1 - 0.25, e * 0.35);
    q.rotation.z = mix(q.rotation.z, (i ? 1 : -1) * L[i] * 0.35, e * 0.35);
    q.userData.k.rotation.x = mix(q.userData.k.rotation.x, -L[i + 2] * 1.5, e * 0.35);
  });
  u.arm.forEach((q, i) => {
    q.rotation.x = mix(q.rotation.x, L[i + 4] * 3 - 0.6, e * 0.3);
    q.rotation.z = mix(q.rotation.z, (i ? 1 : -1) * (0.5 + L[i] * 0.9), e * 0.3);
    q.userData.k.rotation.x = mix(q.userData.k.rotation.x, L[i + 1] * 0.9, e * 0.3);
  });
  u.head.rotation.x = mix(u.head.rotation.x, (L[5] - 0.5) * 0.9, e * 0.2);
  if (u.hand.children[0]) {
    u.hand.position.y = mix(u.hand.position.y, 0.95, e * 0.2);
    u.hand.rotation.z = mix(u.hand.rotation.z, 1.2, e * 0.2);
  }
}
// caído esperando ajuda, ajoelhado ajudando, sentado na montaria e puxando alguém
function poseChar(ch, p, t) {
  const u = ch.userData,
    K = (q, x, z, k) => {
      q.rotation.x = x;
      q.rotation.z = z;
      q.userData.k.rotation.x = k;
    },
    s = Math.sin(t * 2.6);
  if (p === 'caido') {
    K(u.leg[0], -0.2 + s * 0.12, -0.12, -0.35 - s * 0.2);
    K(u.leg[1], 0.35, 0.15, -1.1);
    K(u.arm[0], 2.5 + s * 0.25, -0.35, 0.3);
    K(u.arm[1], 1.1, 0.5, 0.9);
    u.head.rotation.x = 0.5 + s * 0.1;
    u.hand.visible = false;
  } else if (p === 'ajuda') {
    const d = -0.36;
    K(u.leg[0], 1.5, -0.1, -1.5);
    K(u.leg[1], 0.05, 0.1, -1.75);
    for (const q of u.leg) q.position.y = 0.72 + d;
    u.body.position.y = d;
    u.body.rotation.x = -0.42;
    u.head.position.set(0, 1.6 + d, -0.5);
    u.head.rotation.x = -0.35;
    u.arm.forEach((q, i) => {
      q.position.y = 1.26 + d;
      q.position.z = -0.4;
      K(q, 0.9 + Math.sin(t * 9 + i * 2) * 0.22, i ? -0.18 : 0.18, 0.35 + Math.sin(t * 9 + i * 2) * 0.3);
    });
    u.hand.visible = false;
  } else if (p === 'monta') {
    K(u.leg[0], 1.15, -0.55, -1.0);
    K(u.leg[1], 1.15, 0.55, -1.0);
    for (const q of u.leg) q.position.y = 0.72;
    u.body.rotation.x = -0.16 + s * 0.03;
    if (!u.k || WEAP[u.k]?.melee) {
      K(u.arm[0], 0.95, 0.1, 0.5);
      K(u.arm[1], 0.95, -0.1, 0.5);
    }
  } else if (p === 'puxa') {
    u.body.rotation.x += 0.22;
    u.arm.forEach((q, i) => K(q, -0.75, i ? -0.08 : 0.08, 0.15));
    u.hand.visible = false;
  }
}
function danceChar(ch, t, id) {
  const u = ch.userData,
    b = t * 7.2,
    S1 = Math.sin(b),
    C = Math.cos(b),
    h = Math.abs(S1);
  const set = (l0, l1, a0, a1, z0, z1, y, ry, rz) => {
    u.leg[0].rotation.set(l0, 0, 0);
    u.leg[1].rotation.set(l1, 0, 0);
    u.arm[0].rotation.set(a0, 0, z0);
    u.arm[1].rotation.set(a1, 0, z1);
    u.body.scale.y = 1;
    for (const q of u.leg) {
      q.position.y = 0.72;
      q.userData.k.rotation.x = 0;
      if (y < 0) {
        const f = Math.acos(1 + Math.max(-0.5, y) / 0.72);
        q.rotation.x += f;
        q.userData.k.rotation.x = -f * 2;
        q.position.y = 0.72 + y;
      }
    }
    for (const q of u.arm) {
      q.position.y = 1.28 + y;
      q.position.z = 0;
    }
    u.body.position.y = y;
    u.body.rotation.set(0, ry, rz);
    u.head.position.set(-rz * 0.6, 1.64 + y, 0);
    u.head.rotation.set(0, ry * 0.6, rz);
  };
  u.hand.visible = false;
  for (const q of u.arm) q.userData.k.rotation.x = 0.25;
  for (const q of u.leg) q.position.x = q === u.leg[0] ? -0.15 : 0.15;
  const kn = (a, b) => {
      u.leg[0].userData.k.rotation.x += a;
      u.leg[1].userData.k.rotation.x += b;
    },
    el = (a, b) => {
      u.arm[0].userData.k.rotation.x = a;
      u.arm[1].userData.k.rotation.x = b;
    },
    s2 = Math.sin(b * 0.5),
    c2 = Math.cos(b * 0.5),
    P = Math.max(0, S1),
    N = Math.max(0, -S1);
  if (id === 0) {
    set(P * 0.55, N * 0.55, 0.95 + S1 * 0.5, 0.95 - S1 * 0.5, -0.25, 0.25, -h * 0.09, S1 * 0.38, S1 * 0.13);
    kn(-P * 1.1, -N * 1.1);
    el(1.1 + S1 * 0.4, 1.1 - S1 * 0.4);
  } else if (id === 1) {
    const q = Math.round(S1 * 1.6) / 1.6,
      w = Math.round(C * 1.6) / 1.6;
    set(
      0,
      0,
      q > 0 ? 1.57 : 0.2,
      q > 0 ? 0.2 : 1.57,
      w > 0 ? -1.3 : -0.1,
      w > 0 ? 0.1 : 1.3,
      q > 0 ? -0.05 : 0,
      q * 0.55,
      0,
    );
    el(q > 0 ? 1.57 : 0, q > 0 ? 0 : 1.57);
    u.head.rotation.y = -q * 0.6;
  } else if (id === 2) {
    set(0.35 + S1 * 0.2, -0.5 - S1 * 0.2, 0.3, 0.3, -1.45 + h * 0.3, 1.45 - h * 0.3, h * 0.16, 0, S1 * 0.06);
    kn(-0.4, -0.9);
    el(0.25, 0.25);
    ch.rotation.y += 0.13;
  } else if (id === 3) {
    set(
      -0.1,
      -0.1,
      2.7 + Math.sin(b * 0.7) * 0.45,
      2.7 + Math.sin(b * 0.7 + 1.4) * 0.45,
      -0.35 + S1 * 0.3,
      0.35 + S1 * 0.3,
      -0.1 - h * 0.07,
      s2 * 0.25,
      Math.sin(b * 0.7) * 0.26,
    );
    el(0.5 + Math.sin(b * 0.7 + 0.8) * 0.6, 0.5 + Math.sin(b * 0.7 + 2.2) * 0.6);
  } else {
    set(P * 1.25, N * 1.25, 2.6 + N * 0.4, 2.6 + P * 0.4, -0.3 - P * 0.3, 0.3 + N * 0.3, h * 0.26 - 0.04, c2 * 0.35, 0);
    kn(-P * 1.5, -N * 1.5);
    el(P * 1.2, N * 1.2);
  }
}
