// ---------- efeitos ----------
function burst(x, y, z, c, n = 8, v = 4, s = 0.12) {
  for (let i = 0; i < n; i++) {
    const k = (parts.i = (parts.i + 1) % 160),
      p = parts.L[k];
    Object.assign(p, {
      t: rnd(0.35, 0.8),
      x,
      y,
      z,
      vx: rnd(-v, v),
      vy: rnd(0, v * 1.2),
      vz: rnd(-v, v),
      s: rnd(0.6, 1.3) * s,
    });
    parts.setColorAt(k, _col.set(c));
  }
  parts.instanceColor.needsUpdate = true;
}
function casca() {
  if (isM(gun().w.k) || S.gfx === 2) return;
  const r = Math.cos(P.yaw),
    s = -Math.sin(P.yaw),
    k = (parts.i = (parts.i + 1) % 160);
  Object.assign(parts.L[k], {
    t: 0.75,
    x: P.x + r * 0.28 + Math.sin(P.yaw) * -0.35,
    y: P.y + P.ey - 0.2,
    z: P.z + s * 0.28 - Math.cos(P.yaw) * 0.35,
    vx: r * rnd(1.6, 2.8) + P.vx * 0.6,
    vy: rnd(2, 3.2),
    vz: s * rnd(1.6, 2.8) + P.vz * 0.6,
    s: 0.05,
  });
  parts.setColorAt(k, _col.set('#e8b84a'));
  parts.instanceColor.needsUpdate = true;
}
let clar = null;
const clarao = (x, y, z, f = 1) => {
  clar = { x, y, z, t: 0.07, f };
};
// pedaços grandes que voam quando algo quebra
const cacos = [];
function estilhaca(x, y, z, c, n, t) {
  for (let i = 0; i < n; i++) {
    const m = new T3.Mesh(G.box, mat(i % 3 ? c : shade(c, 0.7)));
    m.scale.set(rnd(0.08, 0.2) * t, rnd(0.3, 0.75) * t, rnd(0.05, 0.12) * t);
    m.position.set(x + rnd(-0.4, 0.4), y + rnd(-0.3, 0.4), z + rnd(-0.4, 0.4));
    m.castShadow = true;
    scene.add(m);
    cacos.push({
      m,
      vx: rnd(-4, 4),
      vy: rnd(2.5, 6),
      vz: rnd(-4, 4),
      rx: rnd(-12, 12),
      rz: rnd(-12, 12),
      t: rnd(1.4, 2.2),
    });
  }
  while (cacos.length > 60) scene.remove(cacos.shift().m);
}
function updCacos(dt) {
  for (const c of cacos) {
    c.t -= dt;
    c.vy -= 16 * dt;
    const p = c.m.position;
    p.x += c.vx * dt;
    p.y += c.vy * dt;
    p.z += c.vz * dt;
    if (p.y < 0.06) {
      p.y = 0.06;
      if (c.vy < -1) c.vy *= -0.35;
      else c.vy = 0;
      c.vx *= 0.7;
      c.vz *= 0.7;
      c.rx *= 0.6;
      c.rz *= 0.6;
    }
    c.m.rotation.x += c.rx * dt;
    c.m.rotation.z += c.rz * dt;
    if (c.t < 0.35) c.m.scale.multiplyScalar(Math.max(0.01, 1 - dt * 8));
  }
  for (let i = cacos.length - 1; i >= 0; i--)
    if (cacos[i].t <= 0) {
      scene.remove(cacos[i].m);
      cacos.splice(i, 1);
    }
}
function trace(ax, ay, az, bx, by, bz, c = '#ffe9a0') {
  const m = tracers.find(t => !t.visible) || tracers[0];
  _a.set(ax, ay, az);
  _b.set(bx, by, bz);
  const l = _a.distanceTo(_b);
  m.position.copy(_a).lerp(_b, 0.5);
  m.lookAt(_b);
  m.scale.set(0.035, 0.035, l);
  m.material = glow(c, 0.85);
  m.visible = true;
  m.t = 0.05;
}
function boom(x, y, z, r, dmg, mine = true, fx = false, src = '') {
  if (mine && !fx && dmg > 0)
    (W.worms || []).forEach((w, i) => {
      if (!w.ride && w.y > -1.2 && Math.hypot(w.x - x, w.z - z) < r + 1.5) wormShot(i, dmg);
    });
  snd.play('boom');
  for (const c of ['#ff7a2e', '#ffe08a']) {
    const m = new T3.Mesh(G.ball, new T3.MeshBasicMaterial({ color: c, transparent: true }));
    m.position.set(x, y, z);
    m.t = 0;
    m.R = r * (c === '#ffe08a' ? 1.3 : 2);
    scene.add(m);
    booms.push(m);
  }
  burst(x, y, z, '#5a4a42', 14, 8, 0.25);
  for (let i = 0; i < 12; i++)
    flama(x + rnd(-1, 1), y + rnd(0, 0.8), z + rnd(-1, 1), rnd(1.2, 2.2), 0, rnd(-3, 3), rnd(-3, 3));
  for (let i = 0; i < 5; i++) flama(x + rnd(-1, 1), y + 0.6, z + rnd(-1, 1), rnd(1.6, 2.6), 1);
  queima(x, z, r * 0.45);
  burst(x, y, z, '#ffb14a', 10, 9, 0.18);
  for (const e of E)
    if (!e.dead) {
      const d = distE(e, x, y, z);
      if (d < r + 0.5) empurra(e, x, z, 2.6, 5.5);
      if (d < r + 0.5 && mine && !fx) hurtX(e, dmg * (1 - (0.6 * d) / (r + 0.5)), false, true);
    }
  const d = Math.hypot(P.x - x, P.y + 1 - y, P.z - z);
  if (d < r && fx !== 'amigo')
    hurtP((mine ? 0.4 : 1) * dmg * (1 - (0.7 * d) / r), x, z, src || (mine ? 'propria' : 'explosao'));
  for (const b of W.breaks) if (!b.dead && Math.hypot(b.x - x, (b.y0 + b.y1) / 2 - y, b.z - z) < r) hurtB(b, 100, fx);
  noise(x, z, 40);
}
function hurtB(b, d, fx) {
  if (b.dead || !b.hp) return;
  b.hp -= d;
  if (b.hp > 0) return;
  b.dead = true;
  W.g.remove(b.mesh);
  free3(b.mesh);
  if (!fx) net.cast({ t: 'b', i: W.breaks.indexOf(b) });
  const y = (b.y0 + b.y1) / 2;
  navGrid(W);
  if (!fx && run && !['gelo', 'ovo', 'hidrante', 'missao'].includes(b.kind)) ct('quebra');
  if (b.kind === 'hidrante') {
    jato(b.x, b.z);
    return;
  }
  if (b.kind === 'missao') {
    snd.noise(0.3, 1200, 0.3);
    if (b.mis) objHit(b.mis[0], b.mis[1], !!fx);
    return;
  }
  if (b.kind === 'ovo') {
    burst(b.x, 0.8, b.z, '#ff3a5a', 18, 5, 0.2);
    snd.noise(0.2, 900, 0.3);
    return;
  }
  if (b.kind === 'gelo') {
    burst(b.x, 1.4, b.z, '#d8f2ff', 22, 6, 0.24);
    estilhaca(b.x, 1.2, b.z, '#a9dcf5', 14, 1.5);
    snd.tone(1600, 500, 0.25, 0.12, 'triangle');
    return;
  }
  if (b.kind === 'barrel')
    setTimeout(() => W.breaks.includes(b) && boom(b.x, y, b.z, 4.5, 95, true, fx, 'explosao'), 70);
  else {
    if (b.kind === 'rachada') {
      snd.play('boom');
      toast('Passagem aberta');
      ct('segredo');
    }
    {
      const c = b.kind === 'mureta' || b.kind === 'rachada' ? W.bm.wall || '#b0a090' : '#b98447';
      burst(b.x, y, b.z, c, 8, 4, 0.18);
      estilhaca(b.x, y, b.z, c, b.kind === 'crate' ? 9 : 14, b.kind === 'crate' ? 1 : 1.5);
    }
    if (fx || !run) return;
    const q = RND();
    if (b.kind === 'mureta' || b.kind === 'rachada') return;
    if (q < 0.34) drop('silver', 0, b.x, b.z, b.y0);
    else if (q < 0.4) drop('pot', 1, b.x, b.z, b.y0);
    else if (q < 0.46) drop('vest', 0, b.x, b.z, b.y0);
    else if (q < 0.78) drop('mat', 'suc', b.x, b.z, b.y0);
  }
}
function num(e, d, h) {
  const s = document.createElement('b');
  s.className = 'num' + (h ? ' hs' : '');
  s.textContent = e.ty === 'alvo' ? '+' + e.pts : Math.round(d);
  $('nums').append(s);
  nums.push({ s, x: e.x + rnd(-0.2, 0.2), y: e.y + 2 * e.s, z: e.z, t: 0.7 });
}
function marker(h) {
  const m = $('hit');
  m.className = '';
  void m.offsetWidth;
  m.className = h ? 'on hs' : 'on';
}
