// Animação de blocos: membros retos, um giro por membro e poses fáceis de ler de longe.
const _qa = new T3.Quaternion(),
  _qb = new T3.Quaternion(),
  _ea = new T3.Euler();
const membro = (q, x, y = 0, z = 0) => q.rotation.set(x, y, z);
// deixa o que está na mão apontando para onde o personagem mira, seja qual for a pose do braço
function miraMao(u, x, y, z = 0) {
  _qa.copy(u.tronco.quaternion).multiply(u.arm[1].quaternion).invert();
  u.hand.quaternion.copy(_qa.multiply(_qb.setFromEuler(_ea.set(x, y, z, 'YXZ'))));
}
// clarão vermelho de quem acabou de levar dano
const VCR = new T3.MeshLambertMaterial({ vertexColors: true, color: '#ff8a7a', emissive: '#c01808' });
function pisca(g, on) {
  const u = g.userData;
  if (!!u.verm === on) return;
  u.verm = on;
  g.traverse(m => {
    if (on && m.isMesh && (m.material === VC || m.material === VCE)) {
      m.material = VCR;
    } else if (!on && m.material === VCR) m.material = u.inv ? VCE : VC;
  });
}
// direção do passo em relação ao corpo; de costas, o passo roda ao contrário
function rumo(ch, u, sp, dt) {
  const px = ch.position.x,
    pz = ch.position.z,
    ry = ch.rotation.y,
    dx = px - (u.px ?? px),
    dz = pz - (u.pz ?? pz),
    st = Math.hypot(dx, dz);
  u.px = px;
  u.pz = pz;
  let alvo = 0;
  if (sp > 0.5 && st > 0.002 && st < 2) {
    let r = Math.atan2(-dx, -dz) - ry;
    r = Math.atan2(Math.sin(r), Math.cos(r));
    u.back = Math.abs(r) > (u.back ? 1.5 : 1.95);
    if (u.back) r -= Math.sign(r) * Math.PI;
    alvo = clamp(r, -0.9, 0.9);
  }
  u.rel = mix(u.rel || 0, alvo, Math.min(1, dt * 12));
}
function animChar(ch, sp0, dt, cr, pitch = 0, air = false, swing = 0, vy = 0) {
  const u = ch.userData,
    K = v => Math.min(1, dt * v),
    [LE, LD] = u.leg,
    [BE, BD] = u.arm;
  u.tm = (u.tm ?? RND() * 50) + dt;
  u.sp = mix(u.sp || 0, sp0, K(14));
  rumo(ch, u, sp0, dt);
  const sp = u.sp,
    amp = Math.min(1, sp / 7.8),
    pd = !u.k,
    ml = WEAP[u.k]?.melee || u.k === 'dinamite',
    arma = u.k && !ml;
  if (!air && sp > 0.2) u.ph += dt * Math.min(14.5, 4 + sp * 1.45) * (u.back ? -1 : 1);
  if (u.noAr && !air) u.pouso = 1;
  u.noAr = air;
  u.ar = mix(u.ar || 0, air ? 1 : 0, K(16));
  u.pouso = Math.max(0, (u.pouso || 0) - dt * 5);
  u.cr = mix(u.cr || 0, cr ? 1 : 0, K(16));
  const A = u.ar,
    C = u.cr,
    chao = 1 - A,
    s = Math.sin(u.ph),
    passo = s * amp * 1.12 * (1 - C * 0.35),
    sobe = clamp(vy / 6, -1, 1),
    imp = Math.sin(u.pouso * Math.PI) * 0.1,
    bal = Math.cos(u.tm * 1.8) * 0.045 + 0.05,
    bal2 = Math.sin(u.tm * 1.34) * 0.05;
  // pernas
  const dq = -(1 - Math.cos(passo)) * 0.4 * chao,
    zq = C * 0.2,
    salto = 0.25 + 0.45 * amp;
  membro(LE, mix(passo, salto, A), u.rel * chao, -A * 0.04);
  membro(LD, mix(-passo, -salto * 0.8, A), u.rel * chao, A * 0.04);
  LE.position.set(-0.135, 0.72 + dq, zq);
  LD.position.set(0.135, 0.72 + dq, zq);
  // correndo sem atirar, a arma desce para a frente do corpo
  const leva = (u.leva = mix(u.leva || 0, arma && sp > 6.1 && !u.hot && !u.dz ? 1 : 0, K(12))),
    curta = CURTAS.has(u.k),
    giro = curta
      ? mix(0.25, -s * 0.13 * amp, leva)
      : arma
        ? mix(-0.42, -0.2 + s * 0.12 * amp, leva)
        : -s * 0.13 * amp * chao;
  u.tronco.position.set(0, 0.72 + dq - C * 0.13 - imp + Math.abs(s) * amp * 0.045 * chao, zq);
  u.tronco.rotation.set(-C * 0.48 - amp * 0.1 * chao - A * 0.06, giro + u.rel * 0.35 * chao, 0, 'YXZ');
  const incl = u.tronco.rotation.x,
    ty = u.tronco.rotation.y;
  // braços
  if (curta) {
    // pistola numa mão só; a outra acompanha o passo
    membro(BD, mix(1.55 + pitch, 0.7 + passo * 0.4, leva) - incl, mix(0.12 - ty, 0, leva), 0);
    membro(BE, mix(-passo * 0.9, -passo * 1.05, leva) - bal2 - incl * 0.5, 0, -bal);
  } else if (arma) {
    const m = 1.52 + pitch - incl;
    membro(BD, mix(m, 0.95 - incl + s * 0.1 * amp, leva), 0.38 - ty, 0);
    membro(BE, mix(m - 0.02, 1.02 - incl - s * 0.1 * amp, leva), -0.78 - ty * 0.9, 0);
  } else {
    const solto = ml ? 0.45 : 1.05;
    membro(BD, mix(-passo * -solto + (ml ? 0.42 : bal2), 0.5 - sobe * 0.7, A), 0, mix(bal, 0.55 - sobe * 0.45, A));
    membro(BE, mix(-passo * 1.05 - bal2, 0.5 - sobe * 0.7, A), 0, -mix(bal, 0.55 - sobe * 0.45, A));
    BD.rotation.x -= incl * 0.5;
    BE.rotation.x -= incl * 0.5;
  }
  // infectado: braços esticados e passo torto
  if (u.zumbi && !arma && !(swing > 0)) {
    const z = u.zumbi * (u.vig ? 0.45 : 1);
    BD.rotation.x = mix(BD.rotation.x, 1.45 + s * 0.12 - incl, z);
    BE.rotation.x = mix(BE.rotation.x, 1.35 - s * 0.14 - incl, z);
    u.tronco.rotation.z = s * 0.09 * z + 0.05;
  }
  // cabeça: sempre olha para onde o jogador olha
  const olha = (pd || u.vig) && sp < 0.5 ? Math.sin(u.tm * 0.5) * Math.sin(u.tm * 1.1 + 1) * 0.8 : 0;
  u.oy = mix(u.oy || 0, olha, K(5));
  u.head.rotation.set(pitch * 0.85 - incl, u.oy - ty, 0);
  u.head.position.z = 0;
  // recuo do tiro
  const kk = u.kick || 0;
  if (kk > 0 && arma) {
    BD.rotation.x += kk * 0.16;
    if (!curta) BE.rotation.x += kk * 0.16;
    u.tronco.rotation.x += kk * 0.05;
  }
  // recarga: a mão esquerda tira o pente, busca outro na cintura e encaixa
  const rl = u.rl || 0;
  let rz = 0,
    rx = 0;
  if (rl > 0 && arma) {
    const e = Math.min(1, rl * 7, (1 - rl) * 7),
      desce = Math.max(0, Math.sin(rl * Math.PI * 2 - 0.5));
    BE.rotation.x = mix(BE.rotation.x, 1.35 - desce * 1.3, e);
    BE.rotation.y = mix(BE.rotation.y, mix(-0.5, 0.1, desce), e);
    BD.rotation.x -= e * 0.25;
    rz = e * 0.5;
    rx = e * 0.35;
    u.head.rotation.x -= e * 0.3;
  }
  // troca de arma: o braço desce e volta
  if ((u.tr = Math.max(0, (u.tr || 0) - dt * 4)) > 0) BD.rotation.x -= u.tr * 1.1;
  if (swing > 0.9 && !u.gOn) {
    u.gOn = 1;
    u.gol = (u.gol || 0) + 1;
  } else if (swing < 0.4) u.gOn = 0;
  let pulso = -1.25;
  if (swing > 0 && (ml || u.golpe || pd)) pulso = golpe(u, 1 - swing, pitch);
  if ((u.fl = Math.max(0, (u.fl || 0) - dt * 5)) > 0) {
    const f = Math.sin(u.fl * Math.PI * 0.5),
      a = Math.sin(ch.rotation.y),
      c = Math.cos(ch.rotation.y);
    u.tronco.rotation.x += (u.fx * a + u.fz * c) * f * 0.4;
    u.tronco.rotation.z -= (u.fx * c - u.fz * a) * f * 0.35;
  }
  // deslizando: quadril no chão, uma perna esticada para a frente, a outra dobrada e o tronco para trás
  const D = (u.dzm = mix(u.dzm || 0, u.dz ? 1 : 0, K(15)));
  if (D > 0.01) {
    const y = mix(LE.position.y, 0.26, D);
    membro(LE, mix(LE.rotation.x, 1.42, D), 0, -0.06 * D);
    membro(LD, mix(LD.rotation.x, 1.22, D), 0, 0.24 * D);
    LE.position.y = LD.position.y = y;
    LD.position.y += 0.05 * D;
    u.tronco.position.y = mix(u.tronco.position.y, 0.24, D);
    const volta = mix(0, 0.42 - u.tronco.rotation.x, D);
    u.tronco.rotation.x += volta;
    u.head.rotation.x -= volta * 0.9;
    BD.rotation.x -= volta;
    if (arma && !curta) BE.rotation.x -= volta;
    else BE.rotation.x = mix(BE.rotation.x, -0.9, D);
  }
  if (arma) {
    u.hand.position.set(0, curta ? -0.62 : -0.55, curta ? -0.06 : 0);
    miraMao(u, mix(pitch, -0.55, leva) + kk * 0.14 + rx, mix(0, 0.75, leva), rz + leva * 0.2);
  } else {
    u.hand.position.set(0, -0.56, -0.03);
    u.hand.rotation.set(pulso, 0, 0);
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
  dinamite: 'o',
  '': 'pq',
};
// prepara rápido, bate forte e segura um instante no fim
const arco = q =>
  q < 0.2 ? -0.2 * Math.sin((q / 0.2) * Math.PI * 0.5) : -0.2 + 1.2 * (1 - Math.pow(1 - (q - 0.2) / 0.8, 4));
// devolve o ângulo do pulso: a lâmina estica na linha do braço durante o golpe
function golpe(u, q, pitch) {
  const s = GOLPES[u.k || ''] || 'rlo',
    k = s[(u.gol || 0) % s.length],
    e = arco(q),
    w = Math.min(1, q * 9, (1 - q) * 4),
    [BE, BD] = u.arm,
    T = u.tronco,
    poe = (m, x, y, z = 0) => membro(m, mix(m.rotation.x, x, w), mix(m.rotation.y, y, w), mix(m.rotation.z, z, w)),
    gira = v => {
      T.rotation.y += v * w;
      u.head.rotation.y -= v * w;
    };
  if (k === 'r' || k === 'l') {
    const d = k === 'r' ? 1 : -1;
    gira(mix(-0.55, 0.6, e) * d);
    poe(BD, 1.5 + pitch, mix(-0.95, 1.0, e) * d, 0);
    poe(BE, -0.35, 0, -0.35);
    return mix(-1.25, -2.75, w);
  }
  if (k === 'o') {
    T.rotation.x += mix(0.2, -0.3, e) * w;
    gira(mix(-0.2, 0.2, e));
    poe(BD, mix(3.0, 0.55, e) + pitch, 0.12);
    poe(BE, mix(1.2, -0.5, e), 0, -0.2);
    return mix(-1.25, mix(-1.3, -2.5, e), w);
  }
  if (k === 't') {
    const f = q < 0.2 ? -q * 2.5 : Math.min(1, (q - 0.2) * 7) * Math.min(1, (1 - q) * 2.4);
    gira(f * 0.75);
    poe(BD, mix(0.75, 1.55, Math.max(0, f)) + pitch, 0.1);
    BD.position.z = 0;
    poe(BE, -0.5 * f, 0, -0.25);
    return mix(-1.25, mix(-2.2, -3.05, Math.max(0, f)), w);
  }
  const d = k === 'p' ? 1 : -1,
    f = Math.sin(Math.min(1, q * 1.25) * Math.PI);
  gira(d * f * 0.65);
  poe(BD, d > 0 ? mix(1.0, 1.6, f) + pitch : 0.9, d > 0 ? 0.25 : 0.4);
  poe(BE, d < 0 ? mix(1.0, 1.6, f) + pitch : 0.9, d < 0 ? -0.25 : -0.4);
  return -1.25;
}
// queda: tomba para o lado do impacto, inteiro, quica uma vez e some numa nuvem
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
      l: [0, 1, 2, 3].map(() => Math.random()),
      v: o.hv || 0,
    };
  }
  const Q = o.qd,
    k = Math.min(1, t / 0.36),
    b = t > 0.36 ? Math.abs(Math.sin((t - 0.36) * 10)) * Math.exp(-(t - 0.36) * 8) * 0.25 : 0;
  g.quaternion.setFromAxisAngle(Q.ax, 1.55 * k * k - b).multiply(Q.q);
  const v = Math.max(0, Q.v * t - 9 * t * t),
    s = (1 - Math.exp(-t * 4.5)) * 0.8 * Q.f;
  g.position.set(o.x + Q.x * s, (o.y || 0) + v + 0.16 * k, o.z + Q.z * s);
  if (u.spec || !u.arm?.length) return;
  const e = Math.min(1, t * 5) * 0.3,
    vai = (m, x, z) => membro(m, mix(m.rotation.x, x, e), mix(m.rotation.y, 0, e), mix(m.rotation.z, z, e)),
    L = Q.l;
  vai(u.leg[0], L[0] * 0.7 - 0.2, -0.12);
  vai(u.leg[1], L[1] * 0.7 - 0.4, 0.12);
  vai(u.arm[0], L[2] * 2.4 - 0.3, -0.5);
  vai(u.arm[1], L[3] * 2.4 - 0.3, 0.5);
  u.tronco.rotation.set(0, mix(u.tronco.rotation.y, 0, e), 0);
}
// caído esperando ajuda, agachado ajudando, sentado na montaria e puxando alguém
function poseChar(ch, p, t) {
  const u = ch.userData,
    [LE, LD] = u.leg,
    [BE, BD] = u.arm,
    T = u.tronco,
    s = Math.sin(t * 3);
  if (p === 'caido') {
    membro(LE, 0.1 + s * 0.15, 0, -0.18);
    membro(LD, 0.1 - s * 0.15, 0, 0.18);
    T.rotation.set(0, 0, 0);
    membro(BE, 1.7 + s * 0.35, 0, -0.35);
    membro(BD, 0.2, 0, 1.1);
    u.head.rotation.set(0.35 + s * 0.12, s * 0.3, 0);
    u.hand.visible = false;
  } else if (p === 'ajuda') {
    const b = Math.sin(t * 11);
    membro(LE, 0.75, 0, -0.08);
    membro(LD, -0.6, 0, 0.08);
    LE.position.y = LD.position.y = 0.56;
    T.position.set(0, 0.54, 0);
    T.rotation.set(-0.75 + b * 0.05, 0, 0);
    membro(BE, 1.25 + b * 0.25, -0.25, 0);
    membro(BD, 1.25 - b * 0.25, 0.25, 0);
    u.head.rotation.set(0.25, 0, 0);
    u.hand.visible = false;
  } else if (p === 'monta') {
    membro(LE, 1.2, 0.45, 0);
    membro(LD, 1.2, -0.45, 0);
    LE.position.set(-0.135, 0.72, 0);
    LD.position.set(0.135, 0.72, 0);
    T.position.set(0, 0.72, 0);
    if (!u.k || WEAP[u.k]?.melee) {
      membro(BE, 1.0 + s * 0.08, -0.2, 0);
      membro(BD, 1.0 - s * 0.08, 0.2, 0);
    }
  } else if (p === 'puxa') {
    T.rotation.set(0.2, 0, 0);
    membro(BE, -0.8, 0, 0.1);
    membro(BD, -0.8, 0, -0.1);
    u.hand.visible = false;
  }
}
// ---------- danças ----------
// cada dança recebe a batida b (uma volta = um passo) e devolve a pose
// l: pernas, a: braços [x, y, z], t: tronco, c: cabeça, y: altura, r: corpo inteiro
const passo01 = v => {
  const i = Math.floor(v),
    f = v - i;
  return i + (f < 0.35 ? 1 - Math.pow(1 - f / 0.35, 3) : 1);
};
const PASSOS = {
  balanco: b => {
    const s = Math.sin(b * Math.PI),
      q = Math.abs(s);
    return {
      l: [
        [0, 0, -0.05 - Math.max(0, s) * 0.25],
        [0, 0, 0.05 + Math.max(0, -s) * 0.25],
      ],
      a: [
        [1.3 + s * 0.6, -0.3, 0],
        [1.3 - s * 0.6, 0.3, 0],
      ],
      t: [0, s * 0.45, s * 0.12],
      c: [q * 0.2, -s * 0.3, 0],
      y: -q * 0.03,
    };
  },
  robo: b => {
    const i = Math.floor(b) % 4,
      v = passo01(b) % 2,
      d = i < 2 ? 1 : -1,
      u = i % 2;
    return {
      l: [
        [0, 0, 0],
        [0, 0, 0],
      ],
      a: [
        [u ? 1.57 : 0, 0, u ? 0 : -1.57],
        [u ? 0 : 1.57, 0, u ? 1.57 : 0],
      ],
      t: [0, d * 0.6 * (v > 1 ? 2 - v : v), 0],
      c: [0, -d * 0.7, 0],
      y: 0,
    };
  },
  giro: b => ({
    l: [
      [0, 0, -0.12],
      [0.5 + Math.sin(b * 6) * 0.3, 0, 0.3],
    ],
    a: [
      [0, 0, -1.6],
      [0, 0, 1.6],
    ],
    t: [0, 0, Math.sin(b * 6) * 0.06],
    c: [0, 0, 0],
    y: Math.abs(Math.sin(b * Math.PI)) * 0.12,
    r: [0, b * 5, 0],
  }),
  onda: b => {
    const s = Math.sin(b * Math.PI);
    return {
      l: [
        [0, 0, -0.1],
        [0, 0, 0.1],
      ],
      a: [
        [0, 0, -1.57 - s * 0.6],
        [0, 0, 1.57 - s * 0.6],
      ],
      t: [0, 0, s * 0.18],
      c: [0, 0, -s * 0.3],
      y: 0,
    };
  },
  vitoria: b => {
    const q = Math.abs(Math.sin(b * Math.PI)),
      s = Math.floor(b) % 2 ? 1 : -1;
    return {
      l: [
        [q * 0.5 * s, 0, -0.06],
        [-q * 0.5 * s, 0, 0.06],
      ],
      a: [
        [2.9, 0, -0.35 - q * 0.35],
        [2.9, 0, 0.35 + q * 0.35],
      ],
      t: [0, 0, 0],
      c: [0.25, 0, 0],
      y: q * 0.42,
    };
  },
  polichinelo: b => {
    const q = Math.abs(Math.sin(b * Math.PI));
    return {
      l: [
        [0, 0, -q * 0.55],
        [0, 0, q * 0.55],
      ],
      a: [
        [0, 0, -0.1 - q * 2.7],
        [0, 0, 0.1 + q * 2.7],
      ],
      t: [0, 0, 0],
      c: [0, 0, 0],
      y: q * 0.12 - 0.05 * q,
    };
  },
  zumbi: b => {
    const s = Math.sin(b * Math.PI);
    return {
      l: [
        [s * 0.4, 0, 0],
        [-s * 0.4, 0, 0],
      ],
      a: [
        [1.55 + s * 0.12, 0, 0],
        [1.55 - s * 0.12, 0, 0],
      ],
      t: [0, s * 0.12, s * 0.16],
      c: [0, s * 0.3, s * 0.45],
      y: 0,
    };
  },
  batidao: b => {
    const q = Math.abs(Math.sin(b * Math.PI)),
      s = Math.floor(b / 2) % 2 ? 1 : -1;
    return {
      l: [
        [0.15, 0, -0.18],
        [0.15, 0, 0.18],
      ],
      a: [
        [s > 0 ? 2.8 : 0.9, 0, -0.1],
        [s > 0 ? 0.9 : 2.8, 0, 0.1],
      ],
      t: [-0.15 - q * 0.3, s * 0.25, 0],
      c: [0.2 - q * 0.75, 0, 0],
      y: -q * 0.04,
    };
  },
  deslize: b => {
    const s = Math.sin(b * Math.PI);
    return {
      l: [
        [s * 0.75, 0, 0],
        [-s * 0.75, 0, 0],
      ],
      a: [
        [-s * 0.5, 0, -0.1],
        [s * 0.5, 0, 0.1],
      ],
      t: [-0.18, 0, 0],
      c: [0.1, Math.floor(b / 4) % 2 ? 0.5 : -0.5, 0],
      y: -0.07,
      p: Math.sin(b * 0.7) * 1.1,
    };
  },
  minhocao: b => {
    const s = Math.sin(b * Math.PI);
    return {
      l: [
        [-0.35 + s * 0.45, 0, -0.05],
        [-0.35 + s * 0.45, 0, 0.05],
      ],
      a: [
        [2.6 - s * 0.5, 0, -0.2],
        [2.6 - s * 0.5, 0, 0.2],
      ],
      t: [0.25 + s * 0.35, 0, 0],
      c: [0.6 + s * 0.3, 0, 0],
      y: 0.14 + Math.max(0, s) * 0.16,
      r: [-1.5, 0, 0],
    };
  },
  bananeira: b => {
    const s = Math.sin(b * Math.PI);
    return {
      l: [
        [s * 0.55, 0, -0.25],
        [-s * 0.55, 0, 0.25],
      ],
      a: [
        [3.0 + s * 0.22, 0, -0.12],
        [3.0 - s * 0.22, 0, 0.12],
      ],
      t: [0, 0, 0],
      c: [0.4, 0, 0],
      y: 1.86,
      r: [Math.PI, b * 0.6, 0],
    };
  },
  foguete: b => {
    const f = (b / 3) % 1,
      v = f < 0.25 ? 0 : (f - 0.25) / 0.75,
      h = 4 * v * (1 - v);
    return {
      l: [
        [0, 0, -0.03],
        [0, 0, 0.03],
      ],
      a:
        f < 0.25
          ? [
              [-0.5, 0, -0.3],
              [-0.5, 0, 0.3],
            ]
          : [
              [3.1, 0, 0.08],
              [3.1, 0, -0.08],
            ],
      t: [f < 0.25 ? -0.5 * Math.sin(f * 4 * Math.PI) : 0, 0, 0],
      c: [0.2, 0, 0],
      y: h * 1.9,
      r: [0, v * Math.PI * 6, 0],
    };
  },
  mortal: b => {
    const f = (b / 2.5) % 1,
      v = f < 0.3 ? 0 : (f - 0.3) / 0.7,
      h = 4 * v * (1 - v);
    return {
      l: [
        [h * 1.2, 0, 0],
        [h * 1.2, 0, 0],
      ],
      a:
        f < 0.3
          ? [
              [2.8, 0, -0.1],
              [2.8, 0, 0.1],
            ]
          : [
              [h * 1.6, 0, 0],
              [h * 1.6, 0, 0],
            ],
      t: [f < 0.3 ? -0.3 * Math.sin((f / 0.3) * Math.PI) : -h * 0.5, 0, 0],
      c: [0, 0, 0],
      y: h * 1.15,
      r: [v * Math.PI * 2, 0, 0],
      m: 1,
    };
  },
};
function danceChar(ch, t, id) {
  const u = ch.userData,
    d = DANCES[id] || DANCES[0],
    q = PASSOS[d.k](t * (d.v || 2.3)),
    [LE, LD] = u.leg,
    [BE, BD] = u.arm;
  u.hand.visible = false;
  membro(LE, ...q.l[0]);
  membro(LD, ...q.l[1]);
  membro(BE, ...q.a[0]);
  membro(BD, ...q.a[1]);
  LE.position.set(-0.135, 0.72, 0);
  LD.position.set(0.135, 0.72, 0);
  u.tronco.position.set(0, 0.72, 0);
  u.tronco.rotation.set(...q.t, 'YXZ');
  u.head.rotation.set(...q.c);
  const ry = ch.rotation.y,
    r = q.r || [0, 0, 0];
  ch.rotation.set(r[0], ry + r[1], r[2], 'YXZ');
  let y = q.y;
  // o mortal gira em volta da cintura, não dos pés
  if (q.m) {
    const a = r[0];
    y += 0.9 - 0.9 * Math.cos(a);
    ch.position.x -= Math.sin(ry) * 0.9 * Math.sin(a);
    ch.position.z -= Math.cos(ry) * 0.9 * Math.sin(a);
  }
  if (q.p) {
    ch.position.x += Math.cos(ry) * q.p;
    ch.position.z -= Math.sin(ry) * q.p;
  }
  ch.position.y += Math.max(0, y);
}
