function stairs(W, x, z, dx, dz, n, w, col) {
  for (let i = 0; i < n; i++) {
    const h = 0.42 * (i + 1),
      a = x + dx * i * 0.62,
      b = z + dz * i * 0.62;
    W.B.box(a, 0, b, dx ? 0.62 : w, h, dz ? 0.62 : w, i % 2 ? col : shade(col, 0.85));
    solid(W, a, 0, b, dx ? 0.62 : w, h, dz ? 0.62 : w);
  }
}
const SETOR = ['#d0862f', '#2f9aa0', '#8a5ac0', '#5f9a3c', '#c5475a'],
  corSala = k => SETOR[Math.floor(k / 3) % SETOR.length];
function genSub(n, bm) {
  const rooms = 13,
    L = 17,
    hx = 12,
    hz = (rooms * L) / 2,
    W = newWorld('sub', hx + 0.5, hz + 0.5),
    B = W.B,
    h = 9.5,
    Y = '#c7a13b';
  for (let i = 0; i < hx * 2; i += 2)
    for (let j = 0; j < (rooms * L) / 2; j++)
      B.box(
        -hx + 1 + i,
        -0.1,
        -hz + j * 2 + 1,
        1.95,
        0.1,
        1.95,
        (i / 2 + j) % 5 ? bm.ground : corSala(rooms - 1 - Math.floor((j * 2 + 1) / L)),
      );
  for (const s of [-1, 1]) {
    B.box(s * (hx + 0.2), 0, 0, 0.4, h, hz * 2, bm.wall);
    solid(W, s * (hx + 0.2), 0, 0, 0.4, h, hz * 2 + 1);
    B.box(0, 0, s * (hz + 0.2), hx * 2 + 1, h, 0.4, bm.wall);
    solid(W, 0, 0, s * (hz + 0.2), hx * 2 + 1, h, 0.4);
    B.box(s * (hx - 0.1), 8.6, 0, 0.25, 0.25, hz * 2, Y);
    B.box(s * (hx - 0.15), 0.1, 0, 0.3, 0.5, hz * 2, '#48707a');
  }
  const C = new Bld();
  C.box(0, h, 0, hx * 2 + 1, 0.2, hz * 2, '#3f646d');
  for (let i = 0; i <= rooms * 2; i++) C.box(0, h - 0.25, -hz + (i * L) / 2, hx * 2, 0.28, 0.45, Y);
  W.ceil = C.mesh(false);
  W.g.add(W.ceil);
  solid(W, 0, h, 0, hx * 2 + 1, 0.3, hz * 2, { roof: 1 });
  W.start = [0, hz - 4];
  W.boss = [0, -hz + 8];
  for (let k = 0; k < rooms; k++) {
    const zc = hz - L / 2 - k * L;
    for (const s of [-1, 1])
      for (const q of [-5, 5]) {
        B.add(G.torus, s * (hx - 0.05), 2.3, zc + q, 0.9, 0.9, 0.9, Y, 0, Math.PI / 2);
        for (let u = 0; u < 8; u++)
          B.add(
            G.ball,
            s * (hx - 0.16),
            2.3 + Math.sin(u * 0.785) * 0.9,
            zc + q + Math.cos(u * 0.785) * 0.9,
            0.1,
            0.1,
            0.1,
            '#f1dc96',
          );
        const d = new T3.Mesh(G.disc, glow('#5fe0f0'));
        d.position.set(s * (hx - 0.07), 2.3, zc + q);
        d.rotation.y = (-s * Math.PI) / 2;
        d.scale.set(0.86, 0.86, 1);
        W.g.add(d);
      }
    // cada setor tem a sua cor: faixa na parede, pilares da porta e número de bolinhas para se achar
    for (const s of [-1, 1]) {
      B.box(s * (hx - 0.06), 3.6, zc, 0.1, 1.1, L - 1.2, corSala(k));
      B.box(s * (hx - 0.12), 5.1, zc, 0.14, 0.18, L - 1.2, '#f1dc96');
      for (let u = 0; u <= k % 4; u++)
        B.add(G.ball, s * (hx - 0.12), 4.15, zc - 1.2 + u * 0.8, 0.14, 0.42, 0.42, '#ffffff');
    }
    for (const q of [-4, 4]) part(W.g, G.box, glow('#eafcff'), q, h - 0.32, zc, 3, 0.06, 0.4).castShadow = false;
    for (const s of [-1, 1]) {
      for (let u = 0; u < 3; u++)
        B.add(
          G.cyl,
          s * (hx - 0.4 - u * 0.24),
          9 - u * 0.12,
          zc,
          0.15,
          L,
          0.15,
          ['#b5533c', Y, '#7f9aa0'][u],
          Math.PI / 2,
        );
      B.box(s * (hx - 0.14), 0.9, zc, 0.12, 0.8, 1.3, '#2b464e');
      B.box(s * (hx - 0.2), 1.25, zc - 0.3, 0.06, 0.14, 0.14, pick(['#ff6a55', '#54e0c0', '#ffcc4a']));
      B.add(G.torus, s * (hx - 0.25), 1.1, zc + 2, 0.35, 0.35, 0.5, '#c5372c', 0, Math.PI / 2);
    }
    if (k < rooms - 1) {
      const zb = zc - L / 2,
        ox = rnd(-7, 7);
      wallHole(W, B, 'x', zb, -hx, hx, h, 0.4, bm.wall, ox, 3.2, 0, 3.4);
      for (const s of [-1, 1]) B.box(ox + s * 1.68, 0, zb, 0.2, 3.4, 0.6, corSala(k + 1));
      B.box(ox, 3.4, zb, 3.6, 0.2, 0.6, corSala(k + 1));
    }
    if (k > 0 && k < rooms - 1) {
      const s = k % 2 ? 1 : -1,
        duct = k % 3 === 2,
        x0 = s > 0 ? 5.5 : -hx,
        x1 = s > 0 ? hx : -5.5;
      // cabine lateral
      wallHole(W, B, 'z', s * 5.5, zc - 3.4, zc + 3.4, 3.6, 0.25, bm.roof, zc, duct ? 1.6 : 2.7, 0, duct ? 1.25 : 3.2);
      wall(W, B, 'x', zc - 3.4, x0, x1, 0, 3.6, 0.25, bm.roof);
      wall(W, B, 'x', zc + 3.4, x0, x1, 0, 3.6, 0.25, bm.roof);
      // o teto da cabine é uma passarela: sobe pela escada, tem baú em cima de algumas
      B.box((x0 + x1) / 2, 3.6, zc, Math.abs(x1 - x0) + 0.3, 0.2, 7, '#48707a');
      solid(W, (x0 + x1) / 2, 3.6, zc, Math.abs(x1 - x0) + 0.3, 0.2, 7);
      const sx = s * 4.6;
      stairs(W, sx, zc + 7.2, 0, -0.92, 9, 1.7, '#5f8b91');
      B.box(s * 5.4, 3.8, zc - 1.6, 0.08, 0.9, 3.6, Y);
      if (k % 2 === 0) addChest(W, s * 10.6, zc - 1.5, false, 3.8);
      else for (let q = 0; q < 2; q++) addCrate(W, s * (8 + q * 2), zc - 1.6, 3.8);
      addChest(W, s * 10.8, zc - 2.2, duct);
      B.box(s * 11, 0.5, zc + 1.9, 1.3, 0.2, 2.3, '#d8dfe0');
      solid(W, s * 11, 0, zc + 1.9, 1.3, 0.7, 2.3);
      for (let q = 0; q < (k === 5 ? 0 : 4); q++) {
        const x = -s * rnd(1, 10),
          z = zc + rnd(-6, 6);
        if (free(W, x, z, 1.2))
          q % 2
            ? addCrate(W, x, z)
            : (B.add(G.cyl, x, 1.2, z, 1.5, 2.4, 1.5, '#d0862f'),
              B.add(G.cyl, x, 1.5, z, 1.56, 0.24, 1.56, '#f3e2b0'),
              solid(W, x, 0, z, 1.35, 2.4, 1.35));
      }
      if (k % 3 === 1) {
        B.box(-s * 8.5, 0, zc, 4, 1.1, 0.9, '#48707a');
        solid(W, -s * 8.5, 0, zc, 4, 1.1, 0.9);
      }
      if (k % 4 === 3) addBarrel(W, -s * 4, zc + 3);
      W.spawns.push([-s * 6, zc - 2], [-s * 4, zc + 5], [0, zc - 6]);
      if (!duct) W.spawns.push([s * 8.5, zc]);
      if (k % 2 === 0) {
        const w = new T3.Mesh(
          new T3.PlaneGeometry(hx * 2, L - 0.5),
          new T3.MeshLambertMaterial({ color: '#35c3d8', transparent: true, opacity: 0.5 }),
        );
        w.rotation.x = -Math.PI / 2;
        w.position.set(0, 0.4, zc);
        W.g.add(w);
        W.water.push([zc - L / 2, zc + L / 2, w]);
      } else {
        const m = new T3.Group();
        part(m, G.cyl, '#48d6ea', 0, 0.7, 0, 0.5, 1.3, 0.5);
        part(m, G.cyl, '#ffffff', 0, 1.42, 0, 0.2, 0.2, 0.2);
        bake(m);
        m.position.set(-s * 11.3, 0, zc + 5);
        W.g.add(m);
        solid(W, -s * 11.3, 0, zc + 5, 0.5, 1.4, 0.5);
        W.o2s.push({ x: -s * 11.3, z: zc + 5, m });
      }
    } else if (k === 0) {
      addCrate(W, -8, zc - 4);
      addCrate(W, -8, zc - 4, 1.1);
      addBarrel(W, 8.5, zc - 5);
    } else {
      for (const s of [-1, 1]) {
        B.box(s * 7, 0, zc + 2, 3, 1.1, 0.9, '#48707a');
        solid(W, s * 7, 0, zc + 2, 3, 1.1, 0.9);
      }
      B.box(0, 0, -hz + 1, 8, 1.3, 1.2, '#2b464e');
      for (let i = 0; i < 7; i++)
        part(W.g, G.box, glow(pick(['#ffcc4a', '#54e0c0', '#ff6a55'])), -3 + i, 1.34, -hz + 1, 0.4, 0.06, 0.4);
    }
  }
  {
    const z = k => hz - L / 2 - k * L,
      p = k => spot(W, (RND() < 0.5 ? -1 : 1) * rnd(1, 3), z(k), 2.5);
    tunel(W, p(2), p(7), 1);
    tunel(W, p(4), p(rooms - 3), 1);
  }
  cofre(W, 0, hz - L / 2 - 5 * L, bm, true);
  W.o2 = 100;
  return W;
}
