function genOutdoor(n, bm) {
  const N = 7,
    H = 78,
    W = newWorld(bm.id, H, H),
    B = W.B;
  ground(W, bm, H);
  clouds(W, 170);
  const cs = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cs.push([i, j]);
  const C = k => -66 + k * 22;
  const sc = 1 + ((RND() * 5) | 0),
    bc = 1 + ((RND() * 5) | 0);
  W.start = [C(sc), C(6) + 5];
  W.boss = [C(bc), C(0)];
  // estrada do começo até o chefe
  const rd = shade(bm.ground2, 0.86),
    mid = C(2 + ((RND() * 3) | 0)) + 11;
  const R = (x, z, w, d) => B.box(x, -0.06, z, w, 0.1, d, rd);
  R(C(sc), (C(6) + 5 + mid) / 2, 3.6, C(6) + 5 - mid + 3.6);
  R(C(bc), (C(0) + mid) / 2, 3.6, mid - C(0) + 3.6);
  if (sc !== bc) R((C(sc) + C(bc)) / 2, mid, Math.abs(C(sc) - C(bc)) + 3.6, 3.55);
  const rest = cs.filter(c => !(c[0] === sc && c[1] === 6) && !(c[0] === bc && c[1] === 0));
  shuffle(rest);
  for (const [a, b] of [
    [-7, -6],
    [7, -6],
    [-7, 6],
    [7, 6],
  ]) {
    B.box(W.boss[0] + a, 0, W.boss[1] + b, 1.6, 3.4, 1.6, bm.wall);
    B.box(W.boss[0] + a, 3.4, W.boss[1] + b, 2, 0.35, 2, bm.roof);
    solid(W, W.boss[0] + a, 0, W.boss[1] + b, 1.6, 3.7, 1.6);
  }
  rest.forEach(([i, j], q) => {
    const x = C(i) + rnd(-1.5, 1.5),
      z = C(j) + rnd(-1.5, 1.5);
    if (q < 4) house(W, x, z, bm, { big: 1 });
    else if (q < 18) house(W, x, z, bm, { chest: q < 9 });
    else if (q === 18 || q === 25) {
      cofre(W, x, z, bm, RND() < 0.5);
      W.spawns.push([x + 6, z]);
    } else {
      W.spawns.push([x, z]);
      const a = RND() < 0.5;
      for (const s of [-1, 1]) {
        const px = x + (a ? s * 3.4 : s * 2.2),
          pz = z + (a ? s * 2.2 : s * 3.4);
        mureta(W, px, pz, a ? 3.4 : 0.7, a ? 0.7 : 3.4, bm);
      }
      for (let k = 0; k < 4; k++) {
        const a = x + rnd(-8, 8),
          b = z + rnd(-8, 8);
        if (free(W, a, b, 1.6)) deco(W, bm, a, b);
      }
      if (q === 20 || q === 29 || q === 36) addChest(W, x, z, q === 36);
    }
  });
  for (let i = 0; i < 105; i++) {
    const x = rnd(-H + 3, H - 3),
      z = rnd(-H + 3, H - 3);
    if (
      free(W, x, z, 1.8) &&
      Math.hypot(x - W.start[0], z - W.start[1]) > 6 &&
      Math.hypot(x - W.boss[0], z - W.boss[1]) > 9
    ) {
      const r = RND();
      r < 0.17 ? addBarrel(W, x, z) : r < 0.36 ? addCrate(W, x, z) : deco(W, bm, x, z);
    }
  }
  {
    const c = shuffle(W.houses.slice(4)),
      lado = h => {
        const q = spot(W, h.cx, h.cz, 1.6);
        return q;
      };
    for (let i = 0; i < 2; i++) if (c[i * 2 + 1]) tunel(W, lado(c[i * 2]), lado(c[i * 2 + 1]));
  }
  if (bm.id === 'vulcao' || bm.id === 'pantano') {
    const L = [];
    for (let i = 0; i < 90 && L.length < 16; i++) {
      const x = rnd(-H + 6, H - 6),
        z = rnd(-H + 6, H - 6),
        r = rnd(1.8, 3.6);
      if (
        !free(W, x, z, r + 0.4) ||
        Math.hypot(x - W.start[0], z - W.start[1]) < 10 ||
        Math.hypot(x - W.boss[0], z - W.boss[1]) < 10 ||
        Math.abs(x - C(sc)) < r + 2.4 ||
        Math.abs(x - C(bc)) < r + 2.4 ||
        Math.abs(z - mid) < r + 2.4 ||
        W.houses.some(h => x > h.x0 - r - 1.6 && x < h.x1 + r + 1.6 && z > h.z0 - r - 1.6 && z < h.z1 + r + 1.6) ||
        (W.tuneis || []).flat().some(t => Math.hypot(t[0] - x, t[1] - z) < r + 1.5) ||
        L.some(l => Math.hypot(l[0] - x, l[1] - z) < l[2] + r + 1.5)
      )
        continue;
      L.push([x, z, r]);
      const lv = bm.id === 'vulcao',
        m = new T3.Mesh(
          G.disc,
          lv
            ? new T3.MeshBasicMaterial({ color: tom('#ff7a1e') })
            : new T3.MeshLambertMaterial({ color: tom('#5a7a4a'), transparent: true, opacity: 0.85 }),
        );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.05, z);
      m.scale.set(r, r, 1);
      W.g.add(m);
      for (let k = 0; k < 12; k++) {
        const a = k * 0.524 + rnd(0.2);
        B.add(
          G.rock,
          x + Math.cos(a) * r,
          0.08,
          z + Math.sin(a) * r,
          rnd(0.6, 1.1),
          rnd(0.3, 0.55),
          rnd(0.6, 1.1),
          lv ? '#2c2324' : '#4a5638',
          0,
          k,
        );
      }
      if (lv) {
        const frio = TINT;
        W.tick.push(t => {
          const k = 0.3 + Math.sin(t * 2 + x) * 0.09;
          frio ? m.material.color.setRGB(0.05, k + 0.25, 1) : m.material.color.setRGB(1, k, 0.05);
        });
      }
    }
    if (bm.id === 'vulcao') W.lava = L;
    else W.poca = L;
  }
  if (bm.id === 'selva' || bm.id === 'pantano')
    for (let i = 0; i < 60; i++) {
      const x = rnd(-H + 4, H - 4),
        z = rnd(-H + 4, H - 4);
      if (!free(W, x, z, 1.3)) continue;
      for (let k = 0; k < 7; k++)
        B.add(
          G.tuft,
          x + rnd(-1.1, 1.1),
          0.75,
          z + rnd(-1.1, 1.1),
          0.9,
          rnd(1.4, 2),
          0.9,
          pick(bm.id === 'selva' ? ['#7fb04a', '#8fbf52', '#6a9c40'] : ['#6a7a42', '#7d8a4c', '#59683a']),
          rnd(-0.25, 0.25),
          rnd(3),
          rnd(-0.25, 0.25),
        );
      W.bushes.push([x, z, 1.7]);
    }
  // vegetação rasteira e pedrinhas
  const tc = {
    deserto: ['#c9a24f', '#b98d44'],
    selva: ['#83b34c', '#97c455', '#5f9440'],
    neve: ['#ffffff', '#cddcea'],
    vulcao: ['#5a4644', '#6a3a2c'],
    pantano: ['#6a7a42', '#8a9a55'],
    cidade: ['#6f7a5a', '#5a6150'],
  }[bm.id];
  for (let i = 0; i < 1500; i++) {
    const x = rnd(-H - 8, H + 8),
      z = rnd(-H - 8, H + 8);
    if (
      Math.max(Math.abs(x), Math.abs(z)) < H &&
      (hits(W, x, 0.05, z, 0.3, 0.4) ||
        W.houses.some(h => x > h.x0 - 0.5 && x < h.x1 + 0.5 && z > h.z0 - 0.5 && z < h.z1 + 0.5))
    )
      continue;
    const r = RND();
    if (r < 0.12) B.add(G.rock, x, 0.06, z, rnd(0.2, 0.5), rnd(0.15, 0.35), rnd(0.2, 0.5), bm.rock, 0, i);
    else if (!['deserto', 'vulcao', 'cidade'].includes(bm.id) || r < 0.4)
      for (let k = 0; k < (bm.id === 'selva' ? 3 : 1); k++)
        B.add(
          G.tuft,
          x + rnd(-0.2, 0.2),
          0.14,
          z + rnd(-0.2, 0.2),
          rnd(0.1, 0.2),
          rnd(0.25, 0.5),
          rnd(0.1, 0.2),
          pick(tc),
          rnd(-0.3, 0.3),
          rnd(3),
          rnd(-0.3, 0.3),
        );
  }
  for (let i = 0; i < 120; i++) {
    const s = pick([0, 1, 2, 3]),
      a = rnd(-H - 18, H + 18),
      r = H + rnd(3, 22),
      x = s < 2 ? a : s === 2 ? r : -r,
      z = s < 2 ? (s ? r : -r) : a;
    deco(W, bm, x, z, true);
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 6.28,
      q = H * 1.42 + 34;
    B.add(
      G.cone,
      Math.cos(a) * q,
      8,
      Math.sin(a) * q,
      rnd(40, 66),
      rnd(26, 52),
      rnd(40, 66),
      bm.id === 'selva' ? '#5d8f63' : bm.rock,
      0,
      rnd(3),
    );
  }
  W.slip = bm.id === 'neve';
  return W;
}
