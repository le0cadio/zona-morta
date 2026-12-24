function genArena() {
  const H = 30,
    bm = BIOMES[0],
    W = newWorld('arena', H, H),
    B = W.B;
  ground(W, bm, H);
  clouds(W, 150);
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * 6.283,
      x = Math.cos(a) * 29,
      z = Math.sin(a) * 29;
    B.box(x, 0, z, 1.4, 5, 4.3, i % 2 ? '#e3cfa2' : '#d6bf8e', -a);
    B.box(x, 5, z, 1.8, 0.6, 4.4, '#c5492e', -a);
    for (let k = 1; k < 4; k++)
      B.box(
        Math.cos(a) * (30 + k * 1.6),
        0,
        Math.sin(a) * (30 + k * 1.6),
        1.7,
        5 + k * 0.9,
        4.9,
        k % 2 ? '#cdb383' : '#d9c293',
        -a,
      );
    if (i % 4 === 0) {
      B.add(G.cyl, x * 0.97, 3.2, z * 0.97, 0.18, 6, 0.18, '#7a5230');
      B.box(x * 0.95, 3.4, z * 0.95, 0.1, 2.4, 1.5, i % 8 ? '#c5372c' : '#2f7f86', -a);
    }
  }
  W.rad = 27.4;
  for (const [x, z] of [
    [-11, 0],
    [11, 0],
    [0, -11],
    [0, 11],
  ]) {
    B.box(x, 0, z, 1.8, 4, 1.8, bm.wall);
    B.box(x, 4, z, 2.3, 0.4, 2.3, bm.roof);
    solid(W, x, 0, z, 1.8, 4.4, 1.8);
  }
  for (const [x, z, h] of [
    [-15, -13, 1],
    [15, -13, 0],
    [-15, 13, 0],
    [15, 13, 1],
    [-5, -18, 1],
    [5, 18, 1],
    [-19, 2, 0],
    [19, -3, 0],
  ]) {
    B.box(x, 0, z, h ? 4 : 0.8, 1.15, h ? 0.8 : 4, '#cdb383');
    solid(W, x, 0, z, h ? 4 : 0.8, 1.15, h ? 0.8 : 4);
  }
  for (const [x, z] of [
    [-7, -7],
    [7, 7],
    [8, -19],
    [-9, 19],
  ])
    addCrate(W, x, z);
  for (const [x, z] of [
    [7, -7],
    [-7, 7],
    [20, 9],
    [-20, -9],
  ])
    addBarrel(W, x, z);
  W.start = [0, 4];
  W.boss = [0, -20];
  return W;
}

function genTrain() {
  const W = newWorld('treino', 14, 26),
    bm = BIOMES[2];
  ground(W, bm, 28);
  const B = W.B;
  for (const s of [-1, 1]) {
    B.box(s * 14, 0, 0, 0.6, 2.6, 54, '#a97c50');
    solid(W, s * 14, 0, 0, 0.6, 2.6, 54);
  }
  B.box(0, 0, -26, 28, 4, 0.6, '#8a6038');
  solid(W, 0, 0, -26, 28, 4, 0.6);
  B.box(0, 0, 17, 12, 1.05, 0.6, '#c98f55');
  solid(W, 0, 0, 17, 12, 1.05, 0.6);
  [
    [-6, 4],
    [6, 2],
    [0, -6],
    [-8, -12],
    [8, -14],
  ].forEach(([x, z]) => {
    B.box(x, 0, z, 3, 1, 0.6, '#c98f55');
    solid(W, x, 0, z, 3, 1, 0.6);
  });
  for (let i = 0; i < 30; i++) deco(W, bm, (i % 2 ? 1 : -1) * rnd(18, 34), rnd(-40, 30), true);
  W.start = [0, 20];
  return W;
}
function finish(W) {
  W.casas = W.houses.slice();
  const m = W.B.mesh();
  W.g.add(m);
  W.B = null;
  navGrid(W);
  return W;
}
function dispose(W) {
  W.g.traverse(o => {
    if (o.geometry && !shared.has(o.geometry)) o.geometry.dispose();
    if (o.isSprite) {
      o.material.map.dispose();
      o.material.dispose();
    }
  });
}
