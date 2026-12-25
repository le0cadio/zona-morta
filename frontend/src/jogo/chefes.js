// ---------- Cavaleiro de Fogo e Máquina ----------
const hitT = (T, e, d) =>
  T === P
    ? hurtP(d, e.x, e.z, e.tipo || e.ty)
    : net.to(T.code, { t: 'm', d: R2(d), x: R2(e.x), z: R2(e.z), s: e.tipo || e.ty });
function allFoes() {
  return [...(P.down ? [] : [P]), ...(run?.coop ? net.mates().filter(m => !m.down) : [])];
}
// Aviso do golpe no chão, igual para todos do grupo. Laranja: ainda está mirando e a faixa gira com ele.
// Vermelho: travou, vai exatamente por ali. É a hora de sair de lado. O círculo mostra onde o salto cai.
const CARGA = 26, // metros: a faixa e a investida têm o mesmo tamanho
  TRAVA = 0.55;
let faixaK = null;
function somefaixa() {
  if (faixaK) faixaK.visible = false;
}
function faixaCavaleiro(e) {
  const mira = e.ks === 'mira',
    trava = e.ks === 'trava';
  if (e.dead || (!mira && !trava && e.ks !== 'salto')) return somefaixa();
  if (!faixaK) {
    faixaK = new T3.Group();
    for (const [geo, c, o] of [
      [new T3.PlaneGeometry(1, 1), '#ffa024', 0.45],
      [new T3.PlaneGeometry(1, 1), '#ff1a1a', 0.7],
      [G.disc, '#ff1a1a', 0.62],
    ]) {
      const m = new T3.Mesh(geo, glow(c, o));
      m.rotation.x = -Math.PI / 2;
      m.renderOrder = 2;
      faixaK.add(m);
    }
  }
  if (faixaK.parent !== scene) scene.add(faixaK);
  const [f, v, c] = faixaK.children;
  faixaK.visible = true;
  f.visible = mira;
  v.visible = trava;
  c.visible = !mira && !trava;
  faixaK.position.set(e.x, 0.1, e.z);
  faixaK.rotation.y = e.yaw;
  for (const m of [f, v]) {
    m.scale.set(4.4, CARGA, 1);
    m.position.z = -CARGA / 2;
  }
  c.scale.setScalar(6.5 * (0.92 + Math.sin(time * 18) * 0.08));
}
function animSpec(e, dt) {
  if (e.g.userData.spec === 4) return animYeti(e, dt);
  if (e.g.userData.spec === 5) return colossoRemoto(e, dt);
  if (e.g.userData.spec === 6) {
    titaFx(e, dt);
    return animTita(e, dt);
  }
  const u = e.g.userData,
    v = e.mv;
  u.ph += dt * (u.spec === 1 ? Math.min(v, 14) * 0.75 : v * 1.5);
  if (u.spec === 1) {
    faixaCavaleiro(e);
    const a = Math.min(1, v / 7);
    u.leg.forEach((l, i) => (l.rotation.x = Math.sin(u.ph * 1.6 + (i < 2 ? 0 : 2.2) + (i % 2) * 0.6) * a * 0.95));
    u.H.position.y = Math.abs(Math.sin(u.ph * 1.6)) * a * 0.22;
    u.H.rotation.x =
      e.ks === 'mira' || e.ks === 'trava'
        ? -0.22 + Math.sin(time * 20) * 0.02
        : e.ks === 'salto'
          ? -0.55
          : e.ks === 'lanca'
            ? -0.1
            : Math.sin(u.ph * 1.6) * a * 0.07;
    u.H.rotation.z = e.ks === 'tonto' ? Math.sin(time * 7) * 0.13 : 0;
    u.arm.forEach((m, i) => (m.visible = e.arm > [0, 1, 0, 1, 2][i]));
    if (v > 5 && time > (e.ft || 0)) {
      e.ft = time + 0.12;
      // o rastro mostra por onde ele passou, mas apaga a tempo de o lugar voltar a ser seguro
      addFire(e.x, e.z, 8);
    }
    {
      const s = Math.sin(e.yaw),
        c = Math.cos(e.yaw),
        H = u.H.position.y;
      for (let i = 0; i < (touch ? 2 : 4); i++) {
        const q = pick(CHAMAS);
        flama(e.x + q[0] * c + q[2] * s, e.y + q[1] + H, e.z - q[0] * s + q[2] * c, q[3], 0, e.vx0 || 0, e.vz0 || 0);
      }
      if (RND() < 0.12) flama(e.x, e.y + 4, e.z, 1.6, 1);
    }
  } else {
    u.leg[0].rotation.x = Math.sin(u.ph) * 0.6;
    u.leg[2].rotation.x = -Math.sin(u.ph) * 0.6;
    u.leg[1].rotation.x = e.sw > 0.1 ? 1.9 : 0.5 + Math.sin(u.ph) * 0.2;
    u.leg[3].rotation.x = e.sw > 0.1 ? 1.9 : 0.5 - Math.sin(u.ph) * 0.2;
    u.H.position.y = Math.abs(Math.sin(u.ph)) * 0.1;
    if (time > (e.fp || 0)) {
      e.fp = time + 0.12;
      burst(e.x, e.y + 3.6, e.z, '#5a6066', 1, 1, 0.25);
    }
  }
}
function putSpec(e, dt, ox, oz) {
  const v = Math.hypot(e.x - ox, e.z - oz) / Math.max(dt, 0.001);
  e.mv += (v - e.mv) * 0.25;
  e.sw = Math.max(0, e.sw - dt * 3);
  e.g.visible = true;
  e.g.position.set(e.x, e.y, e.z);
  e.g.rotation.y = e.yaw;
  animSpec(e, dt);
}
// crina, rabo, cascos, elmo e ponta da lança, no espaço do cavalo: x, y, z, tamanho
const CHAMAS = [
  [0, 3.35, -1.35, 0.8],
  [0, 3.05, -1, 0.85],
  [0, 2.75, -0.7, 0.8],
  [0, 3.45, -1.7, 0.6],
  [0, 2, 1.5, 0.8],
  [0, 1.8, 1.9, 0.7],
  [0, 1.5, 2.2, 0.6],
  [-0.36, 0.2, -0.8, 0.5],
  [0.36, 0.2, -0.8, 0.5],
  [-0.36, 0.2, 1, 0.5],
  [0.36, 0.2, 1, 0.5],
  [0, 4.3, 0.15, 0.75],
  [0.65, 3.7, -3.2, 0.55],
];
// Persegue desviando das casas, mira adiantando o seu movimento e atropela tudo na investida.
// Casa no caminho cai. Com armadura, a batida racha uma placa e ele fica tonto.
function updKnight(e, dt, T) {
  const ox = e.x,
    oz = e.z,
    dx = T.x - e.x,
    dz = T.z - e.z,
    d = Math.hypot(dx, dz) || 1,
    ang = (x, z) => Math.atan2(-x, -z),
    turn = (to, k) => {
      let a = to - e.yaw;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      e.yaw += clamp(a, -k * dt, k * dt);
      return Math.abs(a);
    };
  e.kt -= dt;
  e.see = true;
  e.hcd = (e.hcd || 0) - dt;
  let sp = 0;
  const raiva = 1 + (e.arm <= 0 ? 0.18 : 0) + S.hab * 0.15,
    lead = ang(T.x + T.vx * 0.55 - e.x, T.z + T.vz * 0.55 - e.z),
    vai = (k, t) => {
      e.ks = k;
      e.kt = t;
    };
  if (e.ks === 'anda') {
    if (T.nav) W.nav.d = T.nav;
    const f = d < 7 ? [dx / d, dz / d] : flowDir(W, e.x, e.z) || [dx / d, dz / d];
    turn(ang(f[0], f[1]), 2.8);
    sp = 6 * raiva;
    if (e.kt < 0) {
      const r = RND();
      if (d < 8.5 && r < 0.6) {
        vai('salto', 1);
        snd.tone(120, 300, 0.6, 0.16, 'sawtooth');
      } else if (d > 20 && r < 0.45) {
        vai('lanca', 0.9);
        snd.tone(300, 700, 0.6, 0.12, 'sawtooth');
      } else if (d > CARGA - 3) {
        // longe demais para a investida: chega mais perto antes
        e.kt = 0.5;
      } else {
        vai('mira', 0.95 / raiva);
        snd.tone(160, 420, 0.5, 0.16, 'sawtooth');
      }
    }
  } else if (e.ks === 'mira') {
    turn(lead, 3.4);
    if (e.kt < 0) {
      vai('trava', TRAVA);
      snd.tone(700, 700, 0.14, 0.14, 'square');
    }
  } else if (e.ks === 'trava') {
    if (e.kt < 0) {
      e.vc = (16 + Math.min(5, run.n * 0.3)) * raiva;
      vai('carga', CARGA / e.vc);
      e.bt = 0;
      snd.play('boom');
    }
  } else if (e.ks === 'carga') {
    sp = e.vc || 16;
    if (e.kt < 0) vai('anda', rnd(0.6, 1.5));
  } else if (e.ks === 'salto') {
    turn(ang(dx, dz), 2);
    if (e.kt < 0) {
      vai('anda', rnd(1, 1.8));
      e.sw = 1;
      for (let i = 0; i < 14; i++) {
        const a = i * 0.449;
        addFire(e.x + Math.cos(a) * 4, e.z + Math.sin(a) * 4, 7, 1.2);
        if (i % 2) addFire(e.x + Math.cos(a) * 7, e.z + Math.sin(a) * 7, 5);
      }
      net.cast({ t: 'sl', x: R2(e.x), z: R2(e.z) });
      snd.play('boom');
      P.shake = Math.max(P.shake || 0, 0.7 - Math.hypot(P.x - e.x, P.z - e.z) * 0.02);
      for (const f of allFoes()) if (Math.hypot(f.x - e.x, f.z - e.z) < 6.5 && f.y < 1) hitT(f, e, e.dm * 0.6);
    }
  } else if (e.ks === 'lanca') {
    turn(lead, 3);
    if (e.kt < 0) {
      vai('anda', 1.2);
      for (const s of [-0.14, 0, 0.14]) {
        const y = e.yaw;
        e.yaw += s;
        e.T = { ...T, x: e.x - Math.sin(e.yaw) * d, z: e.z - Math.cos(e.yaw) * d, vx: 0, vz: 0 };
        eshoot(e, 20, 0.01, 3);
        e.yaw = y;
      }
      e.T = T;
    }
  } else if (e.kt < 0) vai('anda', 0.7);
  if (sp) {
    const nx = e.x - Math.sin(e.yaw) * sp * dt,
      nz = e.z - Math.cos(e.yaw) * sp * dt,
      lim = W.hx - 3,
      out = Math.abs(nx) > lim || Math.abs(nz) > lim;
    for (const b of W.breaks)
      if (!b.dead && nx > b.x0 - 1.1 && nx < b.x1 + 1.1 && nz > b.z0 - 1.1 && nz < b.z1 + 1.1) hurtB(b, 1e5);
    const h = W.houses.find(h => nx > h.x0 - 1.1 && nx < h.x1 + 1.1 && nz > h.z0 - 1.1 && nz < h.z1 + 1.1);
    if (h && (e.ks === 'carga' || e.arm <= 0 || (e.enc = (e.enc || 0) + dt) > 0.5)) {
      const carga = e.ks === 'carga';
      e.enc = 0;
      derruba(W.casas.indexOf(h));
      if (carga && e.arm > 0) {
        vai('tonto', 3.2);
        e.arm--;
        net.cast({ t: 'ar', v: e.arm });
        armaduraFoi(e);
      }
    } else if (h) {
      let a = ang(dx, dz);
      turn(a + (Math.sin(time * 0.7) > 0 ? 1.2 : -1.2), 3);
    }
    if (out) {
      if (e.ks === 'carga') vai('anda', 0.5);
      turn(ang(-e.x, -e.z), 5);
      e.x = clamp(nx, -lim, lim);
      e.z = clamp(nz, -lim, lim);
    } else if (!h || h.fim) {
      e.x = nx;
      e.z = nz;
    }
    if (e.hcd < 0)
      for (const f of allFoes())
        if (Math.hypot(f.x - e.x, f.z - e.z) < (e.ks === 'carga' ? 2.1 : 1.7) && f.y < 2.6) {
          hitT(f, e, e.dm * (e.ks === 'carga' ? 1 : 0.5));
          e.hcd = 1.3;
        }
    for (const o of E)
      if (o !== e && !o.dead && o.t && !isBoss(o) && e.ks === 'carga' && Math.hypot(o.x - e.x, o.z - e.z) < 1.9)
        hitE(o, 1e5, false, false, false, '');
  }
  putSpec(e, dt, ox, oz);
}
function armaduraFoi(e) {
  if (e.arm > 0) {
    toast('Armadura rachada');
    tip(e.arm > 1 ? 'Faltam ' + e.arm + ' batidas' : 'Falta 1 batida');
  } else {
    toast('Armadura quebrada');
    tip('Agora ele sente. Ataque!');
  }
  snd.play('win');
}
function updMachine(e, dt, T) {
  const ox = e.x,
    oz = e.z,
    d = Math.hypot(T.x - e.x, T.z - e.z);
  e.see = true;
  e.life -= dt;
  e.hcd = (e.hcd || 0) - dt;
  if (T.nav) W.nav.d = T.nav;
  const f = d < 2.5 ? [(T.x - e.x) / d, (T.z - e.z) / d] : flowDir(W, e.x, e.z);
  if (f) {
    for (const b of W.breaks) if (!b.dead && Math.hypot(b.x - e.x, b.z - e.z) < 1.9) hurtB(b, 1e5);
    const sp = e.hcd > 0.7 ? 1.5 : e.t.sp + Math.min(1.2, run.n * 0.06);
    move(e, f[0] * sp * dt, f[1] * sp * dt, 0.36, 1.7);
    let a = Math.atan2(-f[0], -f[1]) - e.yaw;
    e.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7);
  }
  fall(e, dt, 0.36, 1.7);
  if (e.hcd < 0)
    for (const q of allFoes())
      if (Math.hypot(q.x - e.x, q.z - e.z) < 2.3 && Math.abs(q.y - e.y) < 2.4) {
        e.sw = 1;
        e.hcd = 1.5;
        hitT(q, e, e.dm);
        snd.play('machado');
      }
  run.fuga = Math.max(0, e.life);
  putSpec(e, dt, ox, oz);
  if (e.life <= 0) {
    net.cast({ t: 'k', i: e.id, h: 0, m: 0, by: '' });
    boom(e.x, 1.8, e.z, 3, 0, true, 'amigo');
    killE(e, false, false, false);
  }
}
