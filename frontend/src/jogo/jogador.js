// ---------- atualização ----------
function move(e, dx, dz, r, h) {
  for (const [a, b] of [
    [dx, 0],
    [0, dz],
  ]) {
    if (!a && !b) continue;
    const x = clamp(e.x + a, -W.hx + 0.4, W.hx - 0.4),
      z = clamp(e.z + b, -W.hz + 0.4, W.hz - 0.4),
      o = hits(W, x, e.y, z, r, h);
    if (!o) {
      e.x = x;
      e.z = z;
    } else if (o.y1 - e.y <= 0.55 && e.gr !== false && !hits(W, x, o.y1 + 0.01, z, r, h)) {
      e.x = x;
      e.z = z;
      e.y = o.y1;
    } else e.blk = true;
  }
  if (W.rad) {
    const l = Math.hypot(e.x, e.z);
    if (l > W.rad && !(W.pier && Math.abs(e.x) < 1.75 && e.z > 0 && e.z < W.pier)) {
      e.x *= W.rad / l;
      e.z *= W.rad / l;
    }
  }
}
function fall(e, dt, r, h) {
  e.vy -= (evento('lua') ? 8.5 : 20) * dt;
  let y = e.y + e.vy * dt;
  e.gr = false;
  for (let i = 0; i < 4; i++) {
    const o = hits(W, e.x, y, e.z, r, h);
    if (!o) break;
    if (e.vy <= 0 && o.y1 <= e.y + 0.35) {
      y = o.y1;
      e.vy = 0;
      e.gr = true;
    } else if (e.vy > 0) {
      y = o.y0 - h - 0.002;
      e.vy = 0;
    } else break;
  }
  if (y <= 0) {
    y = 0;
    e.vy = 0;
    e.gr = true;
  }
  e.y = y;
}
// ---------- deslize ----------
// Correndo, agachar faz deslizar. No ar também vale: o deslize sai na hora em que o pé toca o chão.
const DESLIZE = 0.8;
// l: quanto o analógico está puxado; mx e mz: para onde, já no mundo
function pedeDeslize(cr, l, mx, mz) {
  const novo = cr && !P.crA,
    v = Math.hypot(P.vx, P.vz),
    // ainda quer correr, e para o mesmo lado em que o corpo vai
    corre =
      l > 0.25 &&
      !!(K.ShiftLeft || K.ShiftRight || inp.runT || J.run) &&
      v > 4 &&
      (P.vx * mx + P.vz * mz) / (v * l) > 0.5,
    livre = P.ride == null && P.leva == null && !P.rev && !inp.aim;
  P.crA = cr;
  if (!cr) P.dzq = 0;
  else if (novo && corre && livre && !(P.dz > 0)) {
    if (time > (P.dzE || 0)) {
      P.dzq = 1;
      P.dzx = P.vx / v;
      P.dzz = P.vz / v;
    } else inp.crT = false; // acabou de deslizar e continua correndo: não vira agachar parado
  }
  if (!P.dzq || !P.gr || P.dz > 0) return;
  P.dzq = 0;
  // no pouso confere de novo: quem soltou ou inverteu o analógico no ar só agacha
  if (!corre || !livre || P.vx * P.dzx + P.vz * P.dzz < v * 0.5) return;
  P.dz = P.dzT = DESLIZE * (W.slip ? 1.5 : 1);
  P.dzx = P.vx / v;
  P.dzz = P.vz / v;
  P.dzAr = 0;
  snd.noise(0.5, 1500, 0.16);
  if (mode === 'play') noise(P.x, P.z, 9);
}
// devolve true enquanto o deslize manda na velocidade: começa mais rápido que a corrida e perde força
function deslize(dt, f) {
  if (!(P.dz > 0)) return false;
  P.dz -= dt;
  // um degrau não interrompe; cair de verdade, sim
  P.dzAr = P.gr ? 0 : P.dzAr + dt;
  if (P.dz <= 0 || P.dzAr > 0.4 || P.ride != null) {
    fimDeslize();
    return false;
  }
  const q = 1 - P.dz / P.dzT,
    v = (11 - 6.2 * q * q) * f;
  P.vx = P.dzx * v;
  P.vz = P.dzz * v;
  if (S.cam && Math.random() < dt * 26)
    burst(P.x - P.dzx * 0.4, P.y + 0.08, P.z - P.dzz * 0.4, '#efe2c4', 2, 1.4, 0.12);
  return true;
}
function fimDeslize() {
  if (!P.dzT) return;
  P.dz = P.dzT = 0;
  P.dzE = time + 0.5;
  inp.crT = false; // no celular levanta sozinho; no teclado continua agachado enquanto a tecla estiver apertada
}
function updP(dt) {
  if (inp.aim && (isM(gun().w.k) || WEAP[gun().w.k].thr)) inp.aim = false;
  if (P.down) {
    // se quem pode ajudar está reconectando, o tempo para
    const ajuda = net.mates().some(m => !m.down),
      espera = !ajuda && net.espera();
    P.rvT = (P.rvT || 0) - dt;
    if (P.rvT <= 0 && !espera) P.down -= dt;
    J.x = J.y = P.dz = 0;
    for (const q in K) K[q] = false;
    inp.fire = inp.jump = inp.runT = false;
    if (!run?.duelo && !espera && (P.down <= 0 || !ajuda)) {
      P.down = 0.001;
      die();
      return;
    }
  }
  let mx = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) + J.x,
    mz = (K.KeyS ? 1 : 0) - (K.KeyW ? 1 : 0) + J.y;
  const l = Math.hypot(mx, mz);
  if (l > 1) {
    mx /= l;
    mz /= l;
  }
  if (K.ArrowLeft) P.yaw += dt * 2.4;
  if (K.ArrowRight) P.yaw -= dt * 2.4;
  if (K.ArrowUp) P.pitch = Math.min(1.4, P.pitch + dt * 1.6);
  if (K.ArrowDown) P.pitch = Math.max(-1.4, P.pitch - dt * 1.6);
  const cr = !!(K.KeyC || inp.crT);
  pedeDeslize(
    cr,
    l > 1 ? 1 : l,
    mx * Math.cos(P.yaw) + mz * Math.sin(P.yaw),
    -mx * Math.sin(P.yaw) + mz * Math.cos(P.yaw),
  );
  if (cr || P.dz > 0) P.cr = true;
  else if (P.cr && !hits(W, P.x, P.y + 0.02, P.z, 0.32, 1.72)) P.cr = false;
  P.run =
    !P.cr && P.leva == null && !inp.aim && !P.rev && !!(K.ShiftLeft || K.ShiftRight || inp.runT || J.run) && l > 0.25;
  if (
    W.lava &&
    mode === 'play' &&
    P.y < 0.3 &&
    P.ride == null &&
    time > (P.lvT || 0) &&
    W.lava.some(l => Math.hypot(l[0] - P.x, l[1] - P.z) < l[2] - 0.2)
  ) {
    P.lvT = time + 0.5;
    hurtP(14, P.x, P.z, 'lava');
    for (let i = 0; i < 5; i++) flama(P.x + rnd(-0.4, 0.4), 0.3, P.z + rnd(-0.4, 0.4), 1);
  }
  const wet =
      (W.fundo > 0.12 && P.y < W.fundo) ||
      ((W.water.some(w => P.z > w[0] && P.z < w[1]) ||
        (W.poca || []).some(l => Math.hypot(l[0] - P.x, l[1] - P.z) < l[2])) &&
        P.y < 0.5),
    sp =
      (P.dzq ? 7.8 : P.cr ? 2.3 : P.run ? 7.8 : inp.aim ? 3 : 4.9) *
      (isM(gun().w.k) ? 1.1 : 1) *
      (1 + 0.07 * vant('veloz')) *
      (wet ? (W.fundo > 0.12 ? 0.8 : 0.65) : 1),
    c = Math.cos(P.yaw),
    s = Math.sin(P.yaw),
    tx = (mx * c + mz * s) * sp,
    tz = (-mx * s + mz * c) * sp,
    k = 1 - Math.exp(-dt * (W.slip ? 2.6 : P.gr ? 13 : 4));
  if (!deslize(dt, wet ? 0.65 : 1)) {
    P.vx += (tx - P.vx) * k;
    P.vz += (tz - P.vz) * k;
  }
  if (inp.runT && !inp.runH) {
    if (l < 0.15) {
      P.idle = (P.idle || 0) + dt;
      if (P.idle > 0.35) inp.runT = false;
    } else P.idle = 0;
  } else P.idle = 0;
  const h = P.cr ? 1.02 : 1.72,
    W1 = P.ride != null ? W.worms?.[P.ride] : null;
  if (W1) {
    if (P.rodeo > 0) rodeo(dt, mx);
    else {
      const m = Math.min(1, l);
      W1.go = l > 0.15 ? [Math.atan2(-(mx * c + mz * s), -(-mx * s + mz * c)), m] : null;
      W1.desce = voador(W1) && (K.KeyC || inp.crT) ? 1 : 0;
      if (net.guest() && time > (P.stT || 0)) {
        P.stT = time + 0.08;
        net.host({ t: 'ws', i: P.ride, g: W1.go && W1.go.map(R2), d: W1.desce });
      }
    }
    P.x += (W1.x - P.x) * Math.min(1, dt * 14);
    P.z += (W1.z - P.z) * Math.min(1, dt * 14);
    P.y = W1.tipo ? W1.y + MONTA[W1.tipo].a + W1.g.userData.H.position.y : W1.y + 1.15;
    P.vx = P.vz = P.vy = 0;
    P.gr = true;
    if (voador(W1)) {
      // segurar o pulo continua batendo as asas
      if ((K.Space || inp.jump || inp.jumpH) && time > (P.asaT || 0)) {
        P.asaT = time + 0.3;
        inp.crT = false;
        bateVoo(W1);
        if (net.guest()) net.host({ t: 'wv', i: P.ride });
        snd.noise(0.2, 500, 0.16);
      }
      inp.jump = false;
      if (W1.y < 0.1 && W1.desce) inp.crT = false;
    } else if (K.Space || inp.jump) {
      inp.jump = false;
      K.Space = false;
      if (!(P.rodeo > 0)) rideOff();
    }
  } else move(P, P.vx * dt, P.vz * dt, 0.32, h);
  if ((K.Space || inp.jump) && P.gr && !W1) {
    P.vy = 7.4;
    fimDeslize();
    snd.play('jump');
  }
  inp.jump = false;
  const g0 = P.gr,
    v0 = P.vy;
  if (!W1) fall(P, dt, 0.32, h);
  if (S.cam && !W1) {
    if (!g0 && P.gr && v0 < -3) burst(P.x, P.y + 0.08, P.z, '#efe2c4', 7, 1.8, 0.13);
    else if (g0 && !P.gr && P.vy > 3) burst(P.x, P.y + 0.05, P.z, '#efe2c4', 4, 1.3, 0.1);
  }
  P.ey += ((P.dz > 0 ? 0.72 : P.cr ? 0.92 : 1.6) - P.ey) * Math.min(1, dt * 12);
  P.cd -= dt;
  P.inv -= dt;
  autoT();
  {
    let f =
      S.cam === 2
        ? P.tgt
          ? Math.atan2(-(P.tgt.x - P.x), -(P.tgt.z - P.z))
          : Math.hypot(P.vx, P.vz) > 0.6
            ? Math.atan2(-P.vx, -P.vz)
            : P.face
        : P.yaw;
    let q = f - (P.face || 0);
    q = Math.atan2(Math.sin(q), Math.cos(q));
    P.face = S.cam === 2 ? (P.face || 0) + q * Math.min(1, dt * 14) : f;
  }
  P.rec = Math.max(0, P.rec - dt * 2.2);
  P.swing = Math.max(0, P.swing - dt / clamp(WEAP[gun().w.k].melee ? WEAP[gun().w.k].rate * 0.85 : 0.3, 0.2, 0.6));
  P.trT = Math.max(0, (P.trT || 0) - dt * 4.2);
  P.kick = Math.max(0, (P.kick || 0) - dt * 9);
  if (P.rel > 0) {
    P.rel -= dt;
    if (P.rel <= 0) {
      P.rel = 0;
      const g = gun(),
        d = WEAP[g.w.k],
        n = Math.min(d.mag - g.am, g.res);
      g.am += n;
      g.res -= n;
      snd.play('reload');
      hud();
    }
  }
  if (mode !== 'lobby') {
    if (inp.fire) {
      fire(inp.fresh);
      inp.fresh = false;
      hud();
    }
  }
  if (mode === 'play') {
    P.hurtT += dt;
    P.seen = E.some(e => !e.dead && e.see && (!e.T || e.T === P));
    P.stepT = (P.stepT || 0) - dt;
    const v = Math.hypot(P.vx, P.vz);
    if (v > 1 && P.stepT < 0) {
      P.stepT = 0.5;
      P.cr || noise(P.x, P.z, P.run ? 14 : 6);
    }
    if (W.kind === 'sub' && !extract) {
      W.o2 -= dt * 0.55;
      if (W.o2 <= 0) {
        W.o2 = 0;
        P.hp -= dt * 6;
        anotaDor('ar', dt * 6);
        P.hurtT = 0;
        if (P.hp <= 0) die();
      }
      if (W.o2 < 25 && !W.w) {
        W.w = 1;
        tip('Oxigênio acabando. Procure um cilindro azul.');
      }
      if (W.o2 > 50) W.w = 0;
    }
    if (W.kind === 'deserto' && !W.inv && !(W.cl > 0.5)) {
      P.storm += dt;
      const q = P.storm % 50,
        on = q > 34;
      if (on && !W.st) tip('Tempestade de areia: os bots também enxergam menos');
      W.st = on;
      scene.fog.far += ((on ? 24 : W.bm.far) - scene.fog.far) * dt * 0.8;
      scene.fog.near += ((on ? 2 : W.bm.far * 0.25) - scene.fog.near) * dt * 0.8;
    }
    P.hid = P.cr && W.bushes.some(b => Math.hypot(b[0] - P.x, b[1] - P.z) < b[2]);
  }
}
function eshoot(e, sp, spread, aoe) {
  const T = e.T || P,
    h = 1.25 * e.s,
    ox = e.x - Math.sin(e.yaw) * 0.6 * e.s,
    oz = e.z - Math.cos(e.yaw) * 0.6 * e.s,
    oy = e.y + h;
  const ld = (Math.hypot(T.x - ox, T.z - oz) / sp) * 0.35;
  const dx = T.x + T.vx * ld - ox,
    dy = T.y + (T.cr ? 0.6 : 1.15) - oy,
    dz = T.z + T.vz * ld - oz,
    l = Math.hypot(dx, dy, dz) || 1;
  spread *= 1.75 - S.hab;
  e.g.userData.kick = 1;
  clarao(ox, oy, oz, 0.55);
  flama(ox, oy, oz, 0.24, 2, 0, 0, 0);
  const v = [dx / l + rnd(-spread, spread), dy / l + rnd(-spread, spread) * 0.6, dz / l + rnd(-spread, spread)];
  const m = new T3.Mesh(G.ball, glow(aoe ? '#ff5a2e' : '#ff9a4a'));
  m.scale.setScalar(aoe ? 0.42 : 0.16);
  m.position.set(ox, oy, oz);
  scene.add(m);
  net.cast({
    t: 'es',
    a: [ox, oy, oz].map(R2),
    v: v.map(q => R2(q * sp)),
    d: R2(e.dm * (aoe ? 3 : 1)),
    r: aoe || 0,
    s: e.ty,
  });
  shots.push({
    m,
    x: ox,
    y: oy,
    z: oz,
    vx: v[0] * sp,
    vy: v[1] * sp,
    vz: v[2] * sp,
    l: 4,
    dmg: e.dm * (aoe ? 3 : 1),
    aoe: aoe || 0,
    src: e.ty,
  });
  snd.play('enemy');
}
