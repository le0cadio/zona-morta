// ---------- casas que caem ----------
function derruba(i, remote) {
  return W.inv ? comTinta(() => derrubaJa(i, remote)) : derrubaJa(i, remote);
}
function derrubaJa(i, remote) {
  const h = W.casas?.[i];
  if (!h || h.fim) return;
  h.fim = 1;
  if (!remote) net.cast({ t: 'ch', i });
  for (const b of h.bx) b.dead = true;
  W.g.remove(h.mesh);
  W.g.remove(h.roof);
  free3(h.mesh);
  free3(h.roof);
  W.houses = W.houses.filter(q => q !== h);
  const B = new Bld(),
    c = h.bm.wall,
    k = shade(c, 0.55),
    { x0, x1, z0, z1 } = h;
  for (const [ax, f, a, b] of [
    ['x', z0, x0, x1],
    ['x', z1, x0, x1],
    ['z', x0, z0, z1],
    ['z', x1, z0, z1],
  ])
    for (let t = a; t < b; t += 0.95) {
      const y = RND() < 0.22 ? rnd(1.2, 2.5) : rnd(0.15, 0.75),
        w = 0.95;
      ax === 'x'
        ? B.box(t + w / 2, 0, f, w, y, 0.32, RND() < 0.5 ? c : k, rnd(-0.1, 0.1))
        : B.box(f, 0, t + w / 2, 0.32, y, w, RND() < 0.5 ? c : k, rnd(-0.1, 0.1));
      if (y > 1.1) solid(W, ax === 'x' ? t + w / 2 : f, 0, ax === 'x' ? f : t + w / 2, 0.9, y, 0.9);
    }
  for (let i = 0; i < 26; i++)
    B.add(
      RND() < 0.55 ? G.box : G.rock,
      rnd(x0 - 1.4, x1 + 1.4),
      rnd(0.05, 0.4),
      rnd(z0 - 1.4, z1 + 1.4),
      rnd(0.4, 1.5),
      rnd(0.2, 0.6),
      rnd(0.3, 1),
      pick([c, k, shade(h.bm.roof, 0.6), '#2a211c']),
      rnd(0.7),
      rnd(6),
      rnd(0.7),
    );
  for (let i = 0; i < 9; i++)
    B.add(G.box, rnd(x0, x1), rnd(0.4, 1.1), rnd(z0, z1), 0.18, 0.16, rnd(2, 4), '#2e211a', rnd(-0.5, 0.5), rnd(6), 0);
  W.g.add(B.mesh());
  for (let i = 0; i < (W.kind === 'deserto' ? 1 : 5); i++)
    addFire(rnd(x0 + 1, x1 - 1), rnd(z0 + 1, z1 - 1), rnd(45, 110), rnd(1, 1.9));
  for (let i = 0; i < 4; i++) queima(rnd(x0, x1), rnd(z0, z1), rnd(2, 3.4));
  for (let i = 0; i < 34; i++)
    flama(rnd(x0, x1), rnd(0.3, 3), rnd(z0, z1), rnd(1.4, 3), i % 3 ? 1 : 0, rnd(-3, 3), rnd(-3, 3));
  for (let i = 0; i < 3; i++) burst(rnd(x0, x1), 2, rnd(z0, z1), c, 16, 7, 0.34);
  snd.play('boom');
  snd.noise(1.3, 420, 0.7);
  navGrid(W);
  const d = Math.hypot(h.cx - P.x, h.cz - P.z);
  P.shake = Math.max(P.shake || 0, 0.9 - d * 0.014);
  if (P.x > x0 - 0.5 && P.x < x1 + 0.5 && P.z > z0 - 0.5 && P.z < z1 + 0.5) hurtP(40, h.cx, h.cz, 'desabou');
  (W.objs || []).forEach((o, j) => {
    if (o.k === 'pintar')
      o.pts.forEach((p, i) => {
        if (p.x > x0 - 1 && p.x < x1 + 1 && p.z > z0 - 1 && p.z < z1 + 1) {
          p.g.visible = false;
          if (!p.done) objHit(j, i, true);
        }
      });
  });
}
