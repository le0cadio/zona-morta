function updShots(dt) {
  for (const s of shots) {
    s.l -= dt;
    if (s.g) {
      s.vy -= s.g * dt;
      s.m.rotation.x += dt * 11;
    }
    const n = Math.ceil((Math.hypot(s.vx, s.vy, s.vz) * dt) / 0.3);
    for (let i = 0; i < n && s.l > 0; i++) {
      const k = dt / n;
      s.x += s.vx * k;
      s.y += s.vy * k;
      s.z += s.vz * k;
      let hit = s.y < 0 || !!hits(W, s.x, s.y - 0.05, s.z, 0.05, 0.1);
      if (s.mine) {
        for (const e of E)
          if (e.ty === 'colosso') hit = hit || (!e.dead && (gomoPerto(e, s.x, s.y, s.z)?.d ?? 9) < 0.2);
          else if (e.hb) hit = hit || (!e.dead && !e.oculto && distEsferas(e, s.x, s.y, s.z) < 0.15);
          else if (!e.dead && Math.hypot(e.x - s.x, e.z - s.z) < 0.6 * e.s && s.y < e.y + 2 * e.s && s.y > e.y)
            hit = true;
      } else if (Math.hypot(P.x - s.x, P.z - s.z) < 0.42 && s.y > P.y && s.y < P.y + (P.cr ? 1.1 : 1.85)) {
        if (!s.aoe) hurtP(s.dmg, s.x - s.vx, s.z - s.vz, s.src);
        hit = true;
      }
      if (hit) {
        s.l = 0;
        if (s.ac) acido(s.x, s.z, s.dmg);
        else if (s.aoe) boom(s.x, Math.max(0.3, s.y), s.z, s.aoe, s.dmg, !!s.mine, s.fx, s.src);
        else burst(s.x, s.y, s.z, '#ffb070', 3, 2, 0.07);
      }
    }
    s.m.position.set(s.x, s.y, s.z);
    if (s.mine && !s.g && RND() < 0.6) burst(s.x, s.y, s.z, '#d8d2c8', 1, 0.6, 0.2);
    if (s.l <= 0) rm(s.m);
  }
  shots = shots.filter(s => s.l > 0);
}
function updFx(dt) {
  if (faixaK?.visible && (mode !== 'play' || boss?.ty !== 'cavaleiro' || boss.dead)) somefaixa();
  updFire(dt);
  updCacos(dt);
  updAvisos(dt);
  updGelo(dt);
  updAcido(dt);
  updTitaFx(dt);
  updVoando(dt);
  for (let i = 0; i < 160; i++) {
    const p = parts.L[i];
    if (p.t <= 0) continue;
    p.t -= dt;
    p.vy -= 12 * dt;
    p.x += p.vx * dt;
    p.y = Math.max(0.05, p.y + p.vy * dt);
    p.z += p.vz * dt;
    const s = p.t <= 0 ? 0 : p.s * Math.min(1, p.t * 4);
    _m.makeRotationY(p.t * 9);
    _m.scale(_s.set(s, s, s));
    _m.setPosition(p.x, p.y, p.z);
    parts.setMatrixAt(i, _m);
  }
  parts.instanceMatrix.needsUpdate = true;
  for (const m of tracers) if (m.visible && (m.t -= dt) < 0) m.visible = false;
  for (const b of booms) {
    b.t += dt * 3.2;
    b.scale.setScalar(b.R * Math.min(1, 0.3 + b.t));
    b.material.opacity = Math.max(0, 1 - b.t);
    if (b.t > 1) {
      scene.remove(b);
      b.material.dispose();
    }
  }
  booms = booms.filter(b => b.t <= 1);
  for (const n of nums) {
    n.t -= dt;
    n.y += dt * 1.4;
    _a.set(n.x, n.y, n.z).project(cam);
    n.s.style.transform = `translate(${(_a.x * 0.5 + 0.5) * innerWidth}px,${(-_a.y * 0.5 + 0.5) * innerHeight}px) translate(-50%,-50%)`;
    n.s.style.opacity = _a.z > 1 ? 0 : Math.min(1, n.t * 3);
    if (n.t <= 0) n.s.remove();
  }
  nums = nums.filter(n => n.t > 0);
  for (const l of loot) {
    l.t += dt;
    const d = Math.hypot(l.x - P.x, l.z - P.z);
    {
      const c = hits(W, l.x, l.y - 0.02, l.z, 0.05, 0.02);
      l.vy -= 15 * dt;
      l.y += l.vy * dt;
      const ch = c && l.vy <= 0 && c.y1 < l.y + 0.5 ? c.y1 : 0;
      if (l.y <= ch) {
        l.y = ch;
        l.vy = l.vy < -2 ? -l.vy * 0.38 : 0;
      }
      l.g.scale.setScalar(Math.min(1, l.t * 5));
    }
    if (
      l.t > 0.5 &&
      !(l.k === 'vest' && P.vest >= 100) &&
      !(l.k === 'pot' && S.pots >= POTS) &&
      d < (l.k === 'weapon' ? 1.5 : 3) &&
      Math.abs(l.y - P.y) < 2.2 &&
      mode === 'play'
    ) {
      if (d < 1.1 || l.k === 'weapon') {
        take(l);
        l.gone = true;
        rm(l.g);
        continue;
      }
      l.x += (P.x - l.x) * dt * 9;
      l.z += (P.z - l.z) * dt * 9;
    }
    l.g.position.set(l.x, l.y + 0.35 + Math.sin(l.t * 3) * 0.08, l.z);
    l.g.rotation.y = l.t * 1.8;
  }
  loot = loot.filter(l => !l.gone);
  for (const c of W.chests || [])
    if (c.open && !(c.fim > 1.4)) {
      c.fim = (c.fim || 0) + dt;
      c.lv = (c.lv || 0) + ((1.9 - c.lid.rotation.x) * 95 - (c.lv || 0) * 8.5) * dt;
      c.lid.rotation.x += c.lv * dt;
      if (c.m) {
        const s = 1 + Math.sin(Math.min(1, c.fim * 3) * Math.PI) * 0.1;
        c.m.scale.set(1 / s, s, 1 / s);
      }
      if (c.fim < 0.5 && RND() < dt * 40)
        flama(c.x + rnd(-0.3, 0.3), c.y + 0.6, c.z + rnd(-0.2, 0.2), 0.35, 0, 0, 0, 1.6);
    }
  for (const f of W.tick) f(time);
  for (const w of W.water) w[2].position.y = 0.4 + Math.sin(time * 1.6) * 0.05;
  if (dust.visible) {
    dust.position.set(P.x, 0, P.z);
    const a = dust.geometry.attributes.position,
      sn = W.kind === 'neve',
      n = W.vento || (W.st ? 14 : sn ? 0.8 : 1.2);
    dust.material.size = W.st || W.vento ? 0.14 : 0.08;
    for (let i = 0; i < a.count; i++) {
      let x = a.getX(i) + dt * n,
        y = a.getY(i) - dt * (W.inv ? -0.9 : sn ? 2 : 0.15);
      if (x > 16) x -= 32;
      if (y < 0) y += 12;
      else if (y > 12) y -= 12;
      a.setXYZ(i, x, y, a.getZ(i));
    }
    a.needsUpdate = true;
  }
}
