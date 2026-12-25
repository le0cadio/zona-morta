// ---------- mundo ----------
function newWorld(kind, hx, hz) {
  const W = {
    kind,
    hx,
    hz,
    boxes: [],
    bk: new Map(),
    g: new T3.Group(),
    houses: [],
    bushes: [],
    chests: [],
    o2s: [],
    uses: [],
    breaks: [],
    water: [],
    spawns: [],
    slip: false,
    tick: [],
    B: new Bld(),
  };
  return W;
}
const BK = 4,
  key = (a, b) => a * 1000 + b;
function solid(W, x, y, z, w, h, d, o = {}) {
  const b = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, ...o };
  W.boxes.push(b);
  for (let i = Math.floor(b.x0 / BK); i <= Math.floor(b.x1 / BK); i++)
    for (let j = Math.floor(b.z0 / BK); j <= Math.floor(b.z1 / BK); j++) {
      const k = key(i, j);
      let a = W.bk.get(k);
      if (!a) W.bk.set(k, (a = []));
      a.push(b);
    }
  return b;
}
function hits(W, x, y, z, r, h) {
  for (let i = Math.floor((x - r) / BK); i <= Math.floor((x + r) / BK); i++)
    for (let j = Math.floor((z - r) / BK); j <= Math.floor((z + r) / BK); j++) {
      const a = W.bk.get(key(i, j));
      if (a)
        for (const b of a)
          if (
            !b.dead &&
            x + r > b.x0 &&
            x - r < b.x1 &&
            z + r > b.z0 &&
            z - r < b.z1 &&
            y < b.y1 - 0.001 &&
            y + h > b.y0 + 0.001
          )
            return b;
    }
  return null;
}
function ray(W, ox, oy, oz, dx, dy, dz, max) {
  let best = max,
    hit = null;
  if (dy < 0) {
    const t = -oy / dy;
    if (t < best && t > 0) {
      best = t;
      hit = { ground: 1 };
    }
  }
  for (const b of W.boxes) {
    if (b.dead) continue;
    let a = 0,
      z = best;
    const t = (o, d, lo, hi) => {
      if (Math.abs(d) < 1e-7) return o >= lo && o <= hi;
      let p = (lo - o) / d,
        q = (hi - o) / d;
      if (p > q) {
        const s = p;
        p = q;
        q = s;
      }
      if (p > a) a = p;
      if (q < z) z = q;
      return a <= z;
    };
    if (t(ox, dx, b.x0, b.x1) && t(oy, dy, b.y0, b.y1) && t(oz, dz, b.z0, b.z1) && a < best) {
      best = a;
      hit = b;
    }
  }
  return { t: best, hit };
}
function navGrid(W) {
  const nx = (W.hx * 2) | 0,
    nz = (W.hz * 2) | 0,
    bl = new Uint8Array(nx * nz);
  for (const b of W.boxes)
    if (!b.dead && b.y0 < 1.6 && b.y1 > 0.5)
      for (
        let i = Math.max(0, Math.floor(b.x0 - 0.35 + W.hx));
        i <= Math.min(nx - 1, Math.floor(b.x1 + 0.35 + W.hx));
        i++
      )
        for (
          let j = Math.max(0, Math.floor(b.z0 - 0.35 + W.hz));
          j <= Math.min(nz - 1, Math.floor(b.z1 + 0.35 + W.hz));
          j++
        ) {
          const cx = i + 0.5 - W.hx,
            cz = j + 0.5 - W.hz;
          if (cx > b.x0 - 0.42 && cx < b.x1 + 0.42 && cz > b.z0 - 0.42 && cz < b.z1 + 0.42) bl[j * nx + i] = 1;
        }
  for (const l of W.lava || [])
    for (let i = Math.floor(l[0] - l[2] + W.hx); i <= l[0] + l[2] + W.hx; i++)
      for (let j = Math.floor(l[1] - l[2] + W.hz); j <= l[1] + l[2] + W.hz; j++)
        if (
          i >= 0 &&
          j >= 0 &&
          i < nx &&
          j < nz &&
          Math.hypot(i + 0.5 - W.hx - l[0], j + 0.5 - W.hz - l[1]) < l[2] + 0.2
        )
          bl[j * nx + i] = 1;
  W.nav = { nx, nz, bl, d: new Int16Array(nx * nz) };
}
// célula livre mais próxima sem parede no meio: vale para quem está colado em uma parede
function freeCell(W, x, z, ok) {
  const { nx, nz } = W.nav,
    ci = (x + W.hx) | 0,
    cj = (z + W.hz) | 0,
    l = [];
  for (let a = -2; a <= 2; a++)
    for (let b = -2; b <= 2; b++) {
      const i = ci + a,
        j = cj + b;
      if (i < 0 || j < 0 || i >= nx || j >= nz || !ok(j * nx + i)) continue;
      const dx = i + 0.5 - W.hx - x,
        dz = j + 0.5 - W.hz - z,
        D = Math.hypot(dx, dz) || 0.01;
      l.push([D, i, j, dx / D, dz / D]);
    }
  l.sort((a, b) => a[0] - b[0]);
  for (const c of l) if (!ray(W, x, 0.95, z, c[3], 0, c[4], c[0]).hit) return c;
  return null;
}
// true quando há parede de verdade no meio; móvel e janela baixa não contam
function paredeEntre(W, x, z, a, b) {
  const l = Math.hypot(a - x, b - z) || 0.01;
  return ray(W, x, 2.7, z, (a - x) / l, 0, (b - z) / l, l).hit;
}
// células alcançáveis a partir da entrada, calculadas uma vez por grade
function miolo(W) {
  const n = W.nav;
  if (n.m !== undefined || !W.start) return n.m;
  const s = (clamp((W.start[1] + W.hz) | 0, 0, n.nz - 1) * n.nx + clamp((W.start[0] + W.hx) | 0, 0, n.nx - 1)) | 0;
  if (n.bl[s]) return (n.m = null);
  const m = new Uint8Array(n.nx * n.nz),
    q = [s];
  m[s] = 1;
  for (let h = 0; h < q.length; h++) {
    const c = q[h],
      a = c % n.nx;
    for (const k of [a > 0 ? c - 1 : -1, a < n.nx - 1 ? c + 1 : -1, c - n.nx, c + n.nx])
      if (k >= 0 && k < m.length && !m[k] && !n.bl[k]) {
        m[k] = 1;
        q.push(k);
      }
  }
  return (n.m = m);
}
function flow(W, x, z) {
  const { nx, nz, bl, d } = W.nav;
  d.fill(-1);
  let i = clamp((x + W.hx) | 0, 0, nx - 1),
    j = clamp((z + W.hz) | 0, 0, nz - 1);
  // canto isolado também conta como bloqueado: o alvo passa a ser a célula ligada ao resto do mapa
  const m = miolo(W),
    ok = k => (m ? !!m[k] : !bl[k]);
  if (!ok(j * nx + i)) {
    const c = freeCell(W, x, z, ok);
    if (c) {
      i = c[1];
      j = c[2];
    } else {
      let D = 1e9;
      const ci = i,
        cj = j;
      for (let a = -5; a < 6; a++)
        for (let b = -5; b < 6; b++) {
          const u = ci + a,
            v = cj + b;
          if (u < 0 || v < 0 || u >= nx || v >= nz || !ok(v * nx + u)) continue;
          // prefere a célula do mesmo lado da parede: por cima dos móveis, abaixo do teto
          const q = a * a + b * b + (paredeEntre(W, x, z, u + 0.5 - W.hx, v + 0.5 - W.hz) ? 100 : 0);
          if (q >= D) continue;
          D = q;
          i = u;
          j = v;
        }
    }
  }
  const q = [j * nx + i];
  d[q[0]] = 0;
  for (let h = 0; h < q.length; h++) {
    const c = q[h],
      a = c % nx,
      v = d[c] + 1;
    if (a > 0 && d[c - 1] < 0 && !bl[c - 1]) {
      d[c - 1] = v;
      q.push(c - 1);
    }
    if (a < nx - 1 && d[c + 1] < 0 && !bl[c + 1]) {
      d[c + 1] = v;
      q.push(c + 1);
    }
    if (c >= nx && d[c - nx] < 0 && !bl[c - nx]) {
      d[c - nx] = v;
      q.push(c - nx);
    }
    if (c < nx * (nz - 1) && d[c + nx] < 0 && !bl[c + nx]) {
      d[c + nx] = v;
      q.push(c + nx);
    }
  }
}
function flowDir(W, x, z) {
  const { nx, nz, d, bl } = W.nav,
    i = clamp((x + W.hx) | 0, 0, nx - 1),
    j = clamp((z + W.hz) | 0, 0, nz - 1);
  let bd = d[j * nx + i],
    bi = -1,
    bj;
  if (bd < 0) {
    const c = freeCell(W, x, z, k => d[k] >= 0);
    return c ? [c[3], c[4]] : null;
  }
  for (let a = -1; a < 2; a++)
    for (let b = -1; b < 2; b++) {
      const u = i + a,
        v = j + b;
      if ((!a && !b) || u < 0 || v < 0 || u >= nx || v >= nz) continue;
      const c = d[v * nx + u];
      if (c < 0 || c >= bd) continue;
      if (a && b && (bl[j * nx + u] || bl[v * nx + i])) continue;
      bd = c;
      bi = u;
      bj = v;
    }
  if (bi < 0) return null;
  const dx = bi + 0.5 - W.hx - x,
    dz = bj + 0.5 - W.hz - z,
    l = Math.hypot(dx, dz) || 1;
  return [dx / l, dz / l];
}
const free = (W, x, z, r = 0.6) => Math.abs(x) < W.hx - 1 && Math.abs(z) < W.hz - 1 && !hits(W, x, 0.1, z, r, 1.6);
// lugar livre e com caminho a pé desde o começo da fase
const chega = (W, x, z) =>
  !W.alc || W.alc[clamp((z + W.hz) | 0, 0, W.nav.nz - 1) * W.nav.nx + clamp((x + W.hx) | 0, 0, W.nav.nx - 1)] > 0;
function spot(W, x, z, s) {
  for (let i = 0; i < 70; i++) {
    const k = i < 40 ? s : s * (1 + (i - 39) * 0.12),
      a = x + rnd(-k, k),
      b = z + rnd(-k, k);
    if (free(W, a, b) && chega(W, a, b)) return [a, b];
  }
  return [x, z];
}
function alcance(W) {
  if (!W.nav) return;
  flow(W, ...W.start);
  W.alc = Uint8Array.from(W.nav.d, v => (v >= 0 ? 1 : 0));
  for (const t of W.tuneis || [])
    for (const p of t)
      if (!chega(W, p[0], p[1])) {
        const q = spot(W, p[0], p[1], 3);
        p[2]?.position.set(q[0], 0, q[1]);
        p[0] = q[0];
        p[1] = q[1];
      }
}

function wall(W, B, ax, f, a0, a1, y0, y1, t, col) {
  if (a1 - a0 < 0.05 || y1 - y0 < 0.05) return;
  const c = (a0 + a1) / 2,
    l = a1 - a0;
  if (ax === 'x') {
    B.box(c, y0, f, l, y1 - y0, t, col);
    solid(W, c, y0, f, l, y1 - y0, t);
  } else {
    B.box(f, y0, c, t, y1 - y0, l, col);
    solid(W, f, y0, c, t, y1 - y0, l);
  }
}
function wallHole(W, B, ax, f, a0, a1, h, t, col, oc, ow, o0, o1) {
  wall(W, B, ax, f, a0, oc - ow / 2, 0, h, t, col);
  wall(W, B, ax, f, oc + ow / 2, a1, 0, h, t, col);
  wall(W, B, ax, f, oc - ow / 2, oc + ow / 2, 0, o0, t, col);
  wall(W, B, ax, f, oc - ow / 2, oc + ow / 2, o1, h, t, col);
}
function addCrate(W, x, z, y = 0, s = 1.1) {
  const m = new T3.Group();
  part(m, G.box, '#c08a4b', 0, s / 2, 0, s * 0.94, s * 0.96, s * 0.94);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) part(m, G.bev, '#8a5c2e', a * s * 0.45, s / 2, b * s * 0.45, s * 0.13, s, s * 0.13);
    for (const y of [0.06, 0.94]) {
      part(m, G.bev, '#9b6a37', 0, s * y, a * s * 0.46, s, s * 0.13, s * 0.1);
      part(m, G.bev, '#9b6a37', a * s * 0.46, s * y, 0, s * 0.1, s * 0.13, s);
    }
    part(m, G.box, '#9b6a37', 0, s / 2, a * s * 0.47, s * 1.05, s * 0.1, s * 0.04, [0, 0, 0.72]);
  }
  bake(m, true);
  m.position.set(x, y, z);
  W.g.add(m);
  const b = solid(W, x, y, z, s, s, s, { hp: 45, kind: 'crate' });
  b.mesh = m;
  b.x = x;
  b.z = z;
  W.breaks.push(b);
}
function addBarrel(W, x, z) {
  const m = new T3.Group();
  part(m, G.cyl, '#d23c2c', 0, 0.55, 0, 0.75, 1.1, 0.75);
  part(m, G.cyl, '#ffd34a', 0, 0.6, 0, 0.78, 0.22, 0.78);
  for (const y of [0.06, 0.32, 0.88, 1.07]) part(m, G.cyl, '#8f2419', 0, y, 0, 0.8, 0.06, 0.8);
  bake(m, true);
  m.position.set(x, 0, z);
  W.g.add(m);
  const b = solid(W, x, 0, z, 0.7, 1.1, 0.7, { hp: 20, kind: 'barrel' });
  b.mesh = m;
  b.x = x;
  b.z = z;
  W.breaks.push(b);
}
function addChest(W, x, z, lock = false, y = 0, ry = 0) {
  const m = new T3.Group(),
    c = lock ? '#e0a51f' : '#9a5b2c',
    d = lock ? '#fff0a8' : '#e0b24a';
  part(m, G.bev, c, 0, 0.28, 0, 1, 0.56, 0.66);
  for (const s of [-1, 1]) part(m, G.bev, d, s * 0.42, 0.28, 0, 0.1, 0.6, 0.7);
  part(m, G.box, d, 0, 0.3, 0, 0.12, 0.6, 0.7);
  const lid = new T3.Group();
  bake(m, true);
  lid.position.set(0, 0.56, 0.33);
  for (const s of [-1, 1]) part(lid, G.bev, d, s * 0.42, 0.13, -0.33, 0.1, 0.3, 0.74);
  part(lid, G.bev, c, 0, 0.13, -0.33, 1.04, 0.26, 0.7);
  part(lid, G.box, d, 0, 0.13, -0.33, 0.14, 0.28, 0.74);
  part(lid, G.box, '#3a2a1a', 0, 0, -0.7, 0.18, 0.2, 0.06);
  bake(lid);
  m.add(lid);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  W.g.add(m);
  solid(W, x, y, z, 0.9, 0.6, 0.8, { fica: 1 });
  W.chests.push({ x, y, z, lock, lid, open: false, m });
}

function frame(B, ax, f, c, ow, y0, y1, col) {
  const b = (a, y, l, h) => (ax === 'x' ? B.box(a, y, f, l, h, 0.42, col) : B.box(f, y, a, 0.42, h, l, col));
  for (const s of [-1, 1]) b(c + s * (ow / 2 + 0.06), y0, 0.14, y1 - y0 + 0.1);
  b(c, y1, ow + 0.3, 0.15);
  if (y0 > 0) b(c, y0 - 0.12, ow + 0.4, 0.13);
}
function house(W, cx, cz, bm, o = {}) {
  const B0 = W.B,
    i0 = W.boxes.length,
    B = (W.B = o.deco ? B0 : new Bld()),
    big = o.big,
    w = big ? rnd(14.5, 16) : rnd(9, 10.4),
    d = big ? rnd(10, 11.2) : rnd(8.8, 10),
    h = 4,
    t = 0.3,
    x0 = cx - w / 2,
    x1 = cx + w / 2,
    z0 = cz - d / 2,
    z1 = cz + d / 2,
    door = o.door ?? (big ? (RND() * 2) | 0 : (RND() * 4) | 0),
    col = bm.wall,
    fr = shade(bm.roof, 0.75);
  const seg = (isD, ax, f, a0, a1) => {
    let c = (a0 + a1) / 2;
    if (isD) {
      c += rnd(-0.5, 0.5);
      wallHole(W, B, ax, f, a0, a1, h, t, col, c, 2.7, 0, 3.2);
      frame(B, ax, f, c, 2.7, 0, 3.2, fr);
      const s = ax === 'x' ? Math.sign(f - cz) : Math.sign(f - cx);
      if (ax === 'x') B.add(G.box, c, 3.6, f + s * 0.6, 3.2, 0.08, 1.3, bm.c || fr, s * 0.25);
      else B.add(G.box, f + s * 0.6, 3.6, c, 1.3, 0.08, 3.2, bm.c || fr, 0, 0, -s * 0.25);
    } else {
      wallHole(W, B, ax, f, a0, a1, h, t, col, c, 2.2, 1.1, 2.5);
      frame(B, ax, f, c, 2.2, 1.1, 2.5, fr);
    }
  };
  const side = (i, ax, f, a0, a1) => {
    if (big && ax === 'x') {
      const c = (a0 + a1) / 2;
      seg(i === door, ax, f, a0, c);
      seg(i !== door, ax, f, c, a1);
    } else seg(i === door && !big, ax, f, a0, a1);
  };
  side(0, 'x', z1, x0, x1);
  side(1, 'x', z0, x0, x1);
  side(2, 'z', x0, z0, z1);
  side(3, 'z', x1, z0, z1);
  if (big) wallHole(W, B, 'z', cx, z0, z1, h, 0.25, col, cz, 2.7, 0, 3.2);
  for (let i = 0; i < w - 0.4; i++) B.box(x0 + 0.5 + i, 0, cz, 0.94, 0.07, d - 0.3, i % 2 ? '#8d6a48' : '#81603f');
  B.box(big ? cx - w / 4 : cx, 0.07, cz, big ? 3.6 : 3, 0.03, 2.4, pick(['#b8483a', '#2f7f86', '#d8a23c', '#6a5a9a']));
  for (const a of [x0, x1]) for (const b of [z0, z1]) B.box(a, 0, b, 0.46, h + 0.02, 0.46, fr);
  B.box(cx, -0.09, cz, w + 0.7, 0.12, d + 0.7, shade(bm.rock, 0.9));
  const R = new Bld();
  if (bm.id === 'deserto') {
    R.box(cx, h, cz, w + 0.3, 0.22, d + 0.3, bm.roof);
    for (const s of [-1, 1]) {
      R.box(cx, h + 0.2, cz + (s * d) / 2, w + 0.4, 0.32, 0.26, bm.wall);
      R.box(cx + (s * w) / 2, h + 0.2, cz, 0.26, 0.32, d, bm.wall);
      for (let i = 0; i < 4; i++)
        R.add(
          G.cyl,
          cx - w / 2 + (w * (i + 0.5)) / 4,
          h - 0.12,
          cz + s * (d / 2 + 0.2),
          0.16,
          0.5,
          0.16,
          '#7a5230',
          Math.PI / 2,
        );
    }
    R.add(G.cyl, cx - w * 0.28, h + 0.8, cz + d * 0.25, 1.1, 1.1, 1.1, bm.roof);
  } else {
    R.box(cx, h, cz, w + 1, 0.24, d + 1, bm.roof);
    if (bm.id === 'neve')
      for (let i = 0; i < 7; i++)
        R.add(
          G.cone,
          cx + rnd(-w / 2, w / 2),
          h - 0.12,
          cz + pick([-1, 1]) * (d / 2 + 0.45),
          0.14,
          0.5,
          0.14,
          '#cfe6f7',
          Math.PI,
        );
    R.box(cx + w * 0.25, h + 0.2, cz - d * 0.25, 0.7, 1, 0.7, bm.rock);
    R.box(cx + w * 0.25, h + 1.2, cz - d * 0.25, 0.9, 0.16, 0.9, shade(bm.rock, 0.7));
    R.box(cx, h + 0.24, cz, w * 0.7, 0.18, d * 0.7, shade(bm.roof, 0.92));
  }
  const roof = R.mesh();
  W.g.add(roof);
  solid(W, cx, h, cz, w + 0.3, 0.22, d + 0.3, { roof: 1 });
  W.houses.push({ x0, x1, z0, z1, roof });
  const cs = [
    [x0 + 1.1, z0 + 1.1],
    [x1 - 1.1, z0 + 1.1],
    [x0 + 1.1, z1 - 1.1],
    [x1 - 1.1, z1 - 1.1],
  ];
  shuffle(cs);
  const table = ([tx, tz]) => {
      B.box(tx, 0.75, tz, 1.5, 0.1, 0.9, '#a87442');
      for (const s of [-1, 1]) B.box(tx + s * 0.6, 0, tz, 0.12, 0.75, 0.7, '#7a5230');
      B.add(G.cyl, tx + 0.3, 0.95, tz, 0.16, 0.26, 0.16, '#d8e6e8');
      B.box(tx - 0.35, 0.85, tz, 0.4, 0.08, 0.3, '#c5372c');
      solid(W, tx, 0, tz, 1.5, 0.85, 0.9);
    },
    shelf = ([tx, tz]) => {
      B.box(tx, 0, tz, 1.3, 0.1, 0.5, '#6f4a2c');
      for (const s of [-1, 1]) B.box(tx + s * 0.62, 0, tz, 0.08, 2, 0.5, '#6f4a2c');
      for (const y of [0.6, 1.2, 1.8]) {
        B.box(tx, y, tz, 1.3, 0.07, 0.5, '#8d6238');
        for (let i = 0; i < 4; i++)
          if (RND() < 0.75)
            B.box(
              tx - 0.42 + i * 0.28,
              y + 0.07,
              tz,
              0.17,
              rnd(0.18, 0.36),
              0.28,
              pick(['#c5372c', '#2f7f86', '#e2b23a', '#e9e1cf', '#5f8a3c']),
            );
      }
      solid(W, tx, 0, tz, 1.3, 2, 0.5);
    },
    bed = ([tx, tz]) => {
      B.box(tx, 0, tz, 1.1, 0.35, 1.7, '#7a5230');
      B.box(tx, 0.35, tz, 1.05, 0.18, 1.6, '#e9e1cf');
      B.box(tx, 0.4, tz + 0.3, 1.08, 0.16, 1, pick(['#2f7f86', '#b8483a']));
      B.box(tx, 0.52, tz - 0.6, 0.7, 0.12, 0.35, '#ffffff');
      solid(W, tx, 0, tz, 1.1, 0.55, 1.7);
    };
  if (o.chest !== false) {
    addChest(W, cs[0][0], cs[0][1], RND() < 0.25);
    if (big) addChest(W, cs[3][0], cs[3][1], true);
  } else table(cs[0]);
  pick([table, shelf])(cs[1]);
  (RND() < 0.5 ? bed : shelf)(cs[2]);
  if (!big && RND() < 0.4) addCrate(W, cs[3][0], cs[3][1]);
  if (o.deco) return;
  {
    const H = W.houses[W.houses.length - 1];
    H.mesh = B.mesh();
    W.g.add(H.mesh);
    H.bx = W.boxes.slice(i0).filter(b => !b.fica && !b.kind);
    H.cx = cx;
    H.cz = cz;
    H.w = w;
    H.d = d;
    H.bm = bm;
    W.B = B0;
  }
  W.spawns.push([cx - (big ? w / 4 : 0), cz]);
  if (big) W.spawns.push([cx + w / 4, cz]);
  if (!big && RND() < 0.45) {
    const px = x1 + 1.3;
    if (free(W, px, cz, 0.5) && door !== 3) {
      addCrate(W, px, cz - 1.2, 0);
      addCrate(W, px, cz, 0);
      addCrate(W, px, cz, 1.1);
      (W.pick0 = W.pick0 || []).push([cx, h + 0.25, cz]);
    }
  }
}
function mureta(W, x, z, w, d, bm) {
  const m = new T3.Group();
  part(m, G.box, bm.wall, 0, 0.52, 0, w, 1.05, d);
  part(m, G.box, shade(bm.wall, 0.8), 0, 1.11, 0, w + 0.2, 0.12, d + 0.2);
  bake(m, true);
  m.position.set(x, 0, z);
  W.g.add(m);
  const b = solid(W, x, 0, z, w, 1.15, d, { hp: 900, kind: 'mureta' });
  b.mesh = m;
  b.x = x;
  b.z = z;
  W.breaks.push(b);
}
// cofre: sala de pedra sem porta. A parede rachada cai com tiro, golpe ou explosão
function cofre(W, x, z, bm, ry) {
  const B = W.B,
    c = shade(bm.rock, 0.95),
    s = ry ? 1 : -1;
  B.box(x, -0.05, z, 4.6, 0.12, 4.6, shade(bm.rock, 0.7));
  for (const [a, b, w, d] of [
    [-2, 0, 0.5, 4.4],
    [2, 0, 0.5, 4.4],
    [0, -s * 2, 4.4, 0.5],
  ]) {
    B.box(x + a, 0, z + b, w, 3, d, c);
    solid(W, x + a, 0, z + b, w, 3, d);
  }
  for (const a of [-1.45, 1.45]) {
    B.box(x + a, 0, z + s * 2, 1.1, 3, 0.5, c);
    solid(W, x + a, 0, z + s * 2, 1.1, 3, 0.5);
  }
  B.box(x, 2.5, z + s * 2, 1.9, 0.5, 0.5, c);
  solid(W, x, 2.5, z + s * 2, 1.9, 0.5, 0.5);
  B.box(x, 3, z, 4.9, 0.3, 4.9, shade(bm.rock, 0.8));
  solid(W, x, 3, z, 4.9, 0.3, 4.9, { roof: 1 });
  const m = new T3.Group();
  part(m, G.box, shade(bm.rock, 1.12), 0, 1.25, 0, 1.8, 2.5, 0.36);
  for (const [a, b, r] of [
    [0, 1.5, 0.5],
    [0.25, 1.1, -0.6],
    [-0.3, 0.8, 0.9],
    [0.1, 1.95, -0.2],
    [-0.1, 0.45, -0.4],
  ])
    for (const q of [-1, 1]) part(m, G.box, '#1a1614', a, b, q * 0.19, 0.05, 0.62, 0.02, [0, 0, r]);
  bake(m);
  m.position.set(x, 0, z + s * 2);
  W.g.add(m);
  const b = solid(W, x, 0, z + s * 2, 1.8, 2.5, 0.4, { hp: 150, kind: 'rachada' });
  b.mesh = m;
  b.x = x;
  b.z = z + s * 2;
  W.breaks.push(b);
  addChest(W, x - 0.7, z - s * 0.9, false);
  W.chests[W.chests.length - 1].bom = 1;
  addChest(W, x + 0.9, z - s * 0.9, true);
  W.cofres = (W.cofres || 0) + 1;
}
// passagem secreta: duas tampas ligadas por baixo da terra
function tunel(W, a, b, sub) {
  for (const p of [a, b]) {
    const m = new T3.Group();
    if (sub) {
      part(m, G.box, '#2b464e', 0, 0.06, 0, 1.5, 0.12, 1.5);
      for (let i = 0; i < 4; i++) part(m, G.box, '#0c1a1e', 0, 0.13, -0.5 + i * 0.33, 1.2, 0.03, 0.14);
    } else {
      part(m, G.box, '#6f4a2c', 0, 0.05, 0, 1.5, 0.1, 1.5);
      for (const s of [-1, 1]) part(m, G.box, '#4a3020', s * 0.45, 0.11, 0, 0.12, 0.04, 1.4);
      part(m, G.torus, '#9aa4a8', 0.4, 0.14, 0.4, 0.14, 0.14, 0.14, [1.57, 0, 0]);
    }
    bake(m);
    m.position.set(p[0], 0, p[1]);
    W.g.add(m);
    p[2] = m;
  }
  (W.tuneis = W.tuneis || []).push([a, b]);
}
function clouds(W, R) {
  const b = new Bld(false);
  for (let i = 0; i < 16; i++) {
    const a = rnd(6.28),
      r = rnd(50, R),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      y = rnd(46, 70),
      s = rnd(5, 10);
    for (let k = 0; k < 4; k++)
      b.add(
        G.ball,
        x + (k - 1.5) * s * 0.75,
        y + rnd(-0.6, 0.6),
        z + rnd(-2, 2),
        s * rnd(1, 1.6),
        s * rnd(0.45, 0.7),
        s * rnd(0.9, 1.3),
        '#ffffff',
      );
  }
  const m = b.mesh(false, CLOUD);
  m.receiveShadow = false;
  W.g.add(m);
  W.tick.push(t => (m.rotation.y = t * 0.004));
}

function ground(W, bm, H) {
  const g = flat(new T3.PlaneGeometry(H * 2 + 110, H * 2 + 110, 64, 64)).clone(),
    p = g.attributes.position,
    c = [];
  const a = new T3.Color(tom(bm.ground)),
    b = new T3.Color(tom(bm.ground2)),
    n = (x, y) => Math.sin(x * 0.21) * Math.cos(y * 0.17) + Math.sin(x * 0.07 + y * 0.09);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      o = Math.max(0, Math.max(Math.abs(x), Math.abs(y)) - H - 1);
    p.setZ(i, o > 0 ? Math.min(o * 0.3, 7) * (0.7 + 0.4 * n(x, y)) : 0);
  }
  for (let i = 0; i < p.count; i += 3) {
    const k = clamp(0.5 + n(p.getX(i), p.getY(i)) * 0.3 + rnd(-0.15, 0.15), 0, 1);
    _col.copy(a).lerp(b, k);
    for (let j = 0; j < 3; j++) c.push(_col.r, _col.g, _col.b);
  }
  g.setAttribute('color', new T3.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  const m = new T3.Mesh(g, VC);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  W.g.add(m);
}
function deco(W, bm, x, z, out) {
  const B = W.B,
    s = out ? rnd(1.6, 3.4) : rnd(0.9, 1.4);
  if (bm.id === 'deserto') {
    if (RND() < 0.5) {
      B.add(G.cyl, x, 1.3 * s, z, 0.55 * s, 2.6 * s, 0.55 * s, '#5f9152');
      B.add(G.cyl, x + 0.55 * s, 1.5 * s, z, 0.3 * s, 1.1 * s, 0.3 * s, '#6ba05c');
      B.add(G.cyl, x + 0.35 * s, 1.05 * s, z, 0.3 * s, 0.6 * s, 0.3 * s, '#6ba05c', 0, 0, 1.57);
      B.add(G.cyl, x - 0.5 * s, 1.9 * s, z, 0.28 * s, 0.9 * s, 0.28 * s, '#6ba05c');
      if (!out) solid(W, x, 0, z, 0.6 * s, 2.6 * s, 0.6 * s);
      return;
    }
  }
  if (bm.id === 'selva') {
    if (RND() < 0.75) {
      B.add(G.cyl, x, 1.6 * s, z, 0.35 * s, 3.2 * s, 0.35 * s, '#7b5534');
      for (let i = 0; i < 4; i++)
        B.add(
          G.rock,
          x + rnd(-0.8, 0.8) * s,
          (3.2 + rnd(0.9)) * s,
          z + rnd(-0.8, 0.8) * s,
          2 * s,
          1.4 * s,
          2 * s,
          pick(['#3f7d3a', '#4f9343', '#2f6b38']),
          0,
          rnd(3),
        );
      if (!out) solid(W, x, 0, z, 0.4 * s, 3 * s, 0.4 * s);
      return;
    }
  }
  if (bm.id === 'neve') {
    if (RND() < 0.75) {
      B.add(G.cyl, x, 0.5 * s, z, 0.35 * s, 1 * s, 0.35 * s, '#6b4a33');
      for (let i = 0; i < 3; i++) {
        B.add(G.cone, x, (1.4 + i * 0.85) * s, z, (2.3 - i * 0.6) * s, 1.4 * s, (2.3 - i * 0.6) * s, '#2f6a60', 0, i);
        B.add(
          G.cone,
          x,
          (1.72 + i * 0.85) * s,
          z,
          (1.5 - i * 0.4) * s,
          0.8 * s,
          (1.5 - i * 0.4) * s,
          '#f7fbff',
          0,
          i + 0.3,
        );
      }
      if (!out) solid(W, x, 0, z, 0.45 * s, 3 * s, 0.45 * s);
      return;
    }
  }
  if (bm.id === 'pantano') {
    if (RND() < 0.6) {
      B.add(G.cyl, x, 1.5 * s, z, 0.42 * s, 3 * s, 0.42 * s, '#4a4232', rnd(-0.12, 0.12), 0, rnd(-0.12, 0.12));
      for (let i = 0; i < 4; i++) {
        const a = i * 1.6 + rnd(1);
        B.add(
          G.cyl,
          x + Math.cos(a) * 0.7 * s,
          (2.2 + i * 0.3) * s,
          z + Math.sin(a) * 0.7 * s,
          0.14 * s,
          1.5 * s,
          0.14 * s,
          '#3f382b',
          Math.sin(a) * 1.1,
          0,
          -Math.cos(a) * 1.1,
        );
        if (i % 2)
          B.add(
            G.rock,
            x + Math.cos(a) * 1.2 * s,
            (2.7 + i * 0.3) * s,
            z + Math.sin(a) * 1.2 * s,
            1.1 * s,
            0.5 * s,
            1.1 * s,
            '#5f7a3a',
          );
      }
      if (!out) solid(W, x, 0, z, 0.5 * s, 3 * s, 0.5 * s);
      return;
    }
    if (RND() < 0.5) {
      for (let i = 0; i < 4; i++) {
        const a = rnd(-1, 1),
          b = rnd(-1, 1),
          q = rnd(0.5, 1.2);
        B.add(G.cyl, x + a, q / 2, z + b, 0.14, q, 0.14, '#d8d2b0');
        B.add(G.cone, x + a, q + 0.12, z + b, 0.6, 0.34, 0.6, pick(['#8a5ac0', '#4ac0a0', '#c05a7a']));
      }
      return;
    }
  }
  if (bm.id === 'cidade') {
    const r = RND();
    if (r < 0.4) {
      const a = RND() < 0.5,
        c = pick(['#8a3a32', '#4a6a7a', '#b0a68a', '#3c4048']),
        X = (dx, y, dz, w, h, d, q) =>
          a
            ? B.box(x + dx * s, y * s, z + dz * s, w * s, h * s, d * s, q)
            : B.box(x + dz * s, y * s, z + dx * s, d * s, h * s, w * s, q);
      X(0, 0.28, 0, 3.4, 0.55, 1.6, c);
      X(-0.1, 0.83, 0, 1.8, 0.5, 1.4, shade(c, 0.8));
      X(-0.1, 0.88, 0, 1.84, 0.34, 1.2, '#20282e');
      for (const p of [-1.1, 1.1]) for (const q of [-0.75, 0.75]) X(p, 0, q, 0.6, 0.56, 0.24, '#17191c');
      if (!out) solid(W, x, 0, z, (a ? 3.4 : 1.6) * s, 1.35 * s, (a ? 1.6 : 3.4) * s);
      return;
    }
    if (r < 0.6) {
      B.add(G.cyl, x, 2.6, z, 0.16, 5.2, 0.16, '#3c4248', rnd(-0.06, 0.06), 0, rnd(-0.06, 0.06));
      B.box(x + 0.5, 5.1, z, 1.3, 0.12, 0.2, '#3c4248');
      if (!out) solid(W, x, 0, z, 0.3, 5, 0.3);
      return;
    }
    if (out && r < 0.95) {
      const h = rnd(8, 24);
      B.box(x, 0, z, rnd(6, 10), h, rnd(6, 10), pick(['#6d6f76', '#7c7873', '#5c626c']));
      return;
    }
  }
  if (bm.id === 'vulcao' && RND() < 0.35) {
    const q = rnd(1.6, 3.2) * s;
    B.add(G.cone, x, q * 0.45, z, 1.5 * s, q, 1.5 * s, '#2f2627', 0, rnd(3));
    B.add(G.cone, x, q * 0.62, z, 0.85 * s, q * 0.7, 0.85 * s, '#ff7a2e', 0, rnd(3));
    if (!out) solid(W, x, 0, z, 0.9 * s, q * 0.8, 0.9 * s);
    return;
  }
  const h = rnd(1.2, 2) * s,
    w = rnd(1.6, 2.6) * s;
  B.add(G.rock, x, h * 0.35, z, w, h * 1.3, w, bm.rock, rnd(0.3), rnd(6), rnd(0.3), 0.12);
  if (!out) solid(W, x, 0, z, w * 0.68, h * 0.85, w * 0.68);
}
