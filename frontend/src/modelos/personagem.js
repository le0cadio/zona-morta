function buildHat(g, h) {
  const H = (geo, c, x, y, z, a, b, d, o) => part(g, geo === G.box ? G.bev : geo, c, x, y, z, a, b, d, o);
  if (h === 'bone') {
    H(G.box, '#e2553d', 0, 0.27, 0.0, 0.52, 0.16, 0.52);
    H(G.box, '#c4432e', 0, 0.21, -0.36, 0.42, 0.05, 0.26);
  }
  if (h === 'cowboy') {
    H(G.cyl, '#9a6334', 0, 0.23, 0, 0.95, 0.05, 0.95);
    H(G.cyl, '#a96f3c', 0, 0.38, 0, 0.5, 0.28, 0.5);
    H(G.cyl, '#4a2c18', 0, 0.28, 0, 0.53, 0.06, 0.53);
  }
  if (h === 'capacete') {
    H(G.ball, '#5f7053', 0, 0.16, 0, 0.72, 0.6, 0.72);
    H(G.box, '#46543d', 0, 0.12, -0.3, 0.56, 0.07, 0.14);
  }
  if (h === 'gorro') {
    H(G.cyl, '#ffffff', 0, 0.24, 0, 0.6, 0.13, 0.6);
    H(G.cone, '#d8302f', 0, 0.5, 0.04, 0.54, 0.5, 0.54, [0.25, 0, 0]);
    H(G.ball, '#ffffff', 0, 0.74, 0.13, 0.17, 0.17, 0.17);
  }
  if (h === 'mergulho') {
    H(G.box, '#ffcc33', 0, 0.04, -0.26, 0.46, 0.22, 0.08);
    H(G.box, '#7fe3f2', 0, 0.04, -0.3, 0.38, 0.15, 0.04);
    H(G.cyl, '#ffcc33', 0.29, 0.18, -0.05, 0.06, 0.5, 0.06);
  }
  if (h === 'palha') {
    H(G.cyl, '#d8bb6a', 0, 0.24, 0, 1.15, 0.04, 1.15);
    H(G.cone, '#e2c87c', 0, 0.38, 0, 0.8, 0.32, 0.8);
    H(G.cyl, '#7a3a2a', 0, 0.29, 0, 0.56, 0.05, 0.56);
  }
  if (h === 'gorro2') {
    H(G.box, '#3c4450', 0, 0.2, 0.02, 0.55, 0.26, 0.54);
    H(G.box, '#2b313a', 0, 0.1, 0.02, 0.57, 0.08, 0.56);
  }
  if (h === 'viking') {
    H(G.ball, '#8a949a', 0, 0.18, 0, 0.7, 0.52, 0.7);
    H(G.box, '#c9a24a', 0, 0.1, 0, 0.6, 0.07, 0.6);
    for (const s of [-1, 1]) H(G.cone, '#f4ead2', s * 0.38, 0.42, 0, 0.14, 0.46, 0.14, [0, 0, -s * 0.5]);
  }
  if (h === 'cartola') {
    H(G.cyl, '#1d1f24', 0, 0.25, 0, 0.86, 0.05, 0.86);
    H(G.cyl, '#23262c', 0, 0.52, 0, 0.52, 0.52, 0.52);
    H(G.cyl, '#c5372c', 0, 0.32, 0, 0.54, 0.08, 0.54);
  }
  if (h === 'ninja') {
    H(G.box, '#c5372c', 0, 0.13, 0, 0.53, 0.1, 0.5);
    for (const s of [-1, 1]) H(G.box, '#c5372c', s * 0.06, 0.06, 0.36, 0.06, 0.05, 0.28, [0.5, 0, 0]);
  }
  if (h === 'fone') {
    H(G.box, '#2b313a', 0, 0.28, 0, 0.56, 0.06, 0.12);
    for (const s of [-1, 1]) H(G.cyl, '#ff6a3d', s * 0.28, 0.02, 0, 0.24, 0.1, 0.24, [0, 0, 1.57]);
  }
  if (h === 'tubarao') {
    H(G.box, '#5f8aa6', 0, 0.16, 0.05, 0.6, 0.34, 0.6);
    H(G.cone, '#5f8aa6', 0, 0.5, 0.1, 0.14, 0.4, 0.34);
    H(G.box, '#e8f0f4', 0, 0.02, -0.26, 0.5, 0.05, 0.06);
    for (const s of [-1, 1]) H(G.ball, '#10161a', s * 0.27, 0.2, -0.18, 0.08, 0.08, 0.08);
  }
  if (h === 'chama')
    for (let i = 0; i < 6; i++)
      H(
        G.cone,
        glow(['#ff5a1e', '#ffb12e', '#ffe07a'][i % 3], 0.92),
        ((i % 3) - 1) * 0.15,
        0.42 + (i % 2) * 0.1,
        (i > 2 ? 1 : -1) * 0.1,
        0.26,
        0.6,
        0.26,
        [0, 0, ((i % 3) - 1) * -0.25],
      );
  if (h === 'capuz') {
    H(G.box, '#17191f', 0, 0.12, 0.06, 0.6, 0.46, 0.52);
    H(G.box, '#17191f', 0, -0.18, -0.02, 0.54, 0.2, 0.5);
    H(G.box, glow('#ff3a3a'), 0, 0.03, -0.262, 0.3, 0.035, 0.02);
  }
  if (h === 'respirador') {
    H(G.ball, '#c9a24a', 0, 0.04, 0, 0.78, 0.8, 0.78);
    H(G.cyl, glow('#8feaff', 0.8), 0, 0.04, -0.34, 0.34, 0.06, 0.34, [1.57, 0, 0]);
    H(G.torus, '#8a6a2a', 0, 0.04, -0.35, 0.2, 0.2, 0.2);
    H(G.cyl, '#c9a24a', 0, -0.32, 0, 0.62, 0.12, 0.62);
  }
  if (h === 'coroa') {
    H(G.cyl, '#ffc72e', 0, 0.29, 0, 0.5, 0.12, 0.5);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      H(G.cone, '#ffc72e', Math.sin(a) * 0.21, 0.42, Math.cos(a) * 0.21, 0.13, 0.2, 0.13);
    }
  }
}
const shade = (c, f) => '#' + new T3.Color(c).multiplyScalar(f).getHexString();
function buildChar(o) {
  // o: skin, hair, hcol, hat, shirt, pants, det, bag
  const g = new T3.Group(),
    b = G.bev,
    leg = [],
    arm = [],
    sh = shade(o.shirt, 0.7),
    pt = shade(o.pants, 0.65),
    sk = shade(o.skin, 0.8);
  for (const s of [-1, 1]) {
    const l = new T3.Group();
    l.position.set(s * 0.15, 0.72, 0);
    part(l, b, o.pants, 0, -0.17, 0, 0.25, 0.4, 0.27);
    bake(l);
    const k = new T3.Group();
    k.position.y = -0.36;
    part(k, b, pt, 0, 0.02, -0.02, 0.235, 0.14, 0.26);
    part(k, b, o.pants, 0, -0.1, 0, 0.22, 0.24, 0.24);
    part(k, b, '#2b2523', 0, -0.24, -0.04, 0.25, 0.18, 0.36);
    part(k, b, '#151212', 0, -0.33, -0.05, 0.27, 0.06, 0.4);
    l.add(bake(k));
    l.userData.k = k;
    g.add(l);
    leg.push(l);
    const a = new T3.Group();
    a.position.set(s * 0.39, 1.28, 0);
    part(a, b, o.shirt, 0, -0.08, 0, 0.22, 0.28, 0.25);
    part(a, b, sh, 0, -0.21, 0, 0.2, 0.08, 0.23);
    bake(a);
    const f = new T3.Group();
    f.position.y = -0.24;
    part(f, b, o.skin, 0, -0.08, 0, 0.15, 0.22, 0.16);
    part(f, b, '#33302e', 0, -0.23, 0, 0.17, 0.15, 0.18);
    a.add(bake(f));
    a.userData.k = f;
    g.add(a);
    arm.push(a);
  }
  const body = new T3.Group();
  g.add(body);
  part(body, b, o.shirt, 0, 1.12, 0, 0.6, 0.5, 0.36);
  part(body, b, sh, 0, 0.88, 0, 0.54, 0.2, 0.33);
  part(body, b, '#2b2523', 0, 0.77, 0, 0.57, 0.09, 0.36);
  part(body, b, o.det, 0, 0.77, -0.18, 0.13, 0.1, 0.04);
  part(body, b, o.det, 0, 1.18, -0.18, 0.26, 0.16, 0.03);
  part(body, b, sh, 0, 1.37, 0, 0.3, 0.08, 0.3);
  for (const s of [-1, 1]) part(body, b, o.det, s * 0.2, 1.12, -0.17, 0.07, 0.5, 0.05);
  if (o.bag) {
    part(body, b, shade(o.det, 0.85), 0, 1.1, 0.28, 0.44, 0.5, 0.22);
    part(body, b, o.det, 0, 1.26, 0.29, 0.46, 0.2, 0.25);
    part(body, b, '#5b4632', 0, 1.0, 0.4, 0.26, 0.18, 0.06);
    part(body, G.cyl, '#7b6a4a', 0, 1.42, 0.28, 0.13, 0.46, 0.13, [0, 0, Math.PI / 2]);
  }
  const vest = new T3.Group();
  part(vest, b, '#39474d', 0, 1.1, 0, 0.66, 0.46, 0.44);
  for (const s of [-1, 0, 1]) part(vest, b, '#28343a', s * 0.19, 0.98, -0.22, 0.15, 0.18, 0.08);
  bake(vest);
  body.add(vest);
  bake(body);
  vest.visible = false;
  const head = new T3.Group();
  head.position.set(0, 1.64, 0);
  g.add(head);
  part(head, b, o.skin, 0, 0, 0, 0.5, 0.48, 0.47);
  part(head, b, sk, 0, -0.04, -0.245, 0.08, 0.1, 0.05);
  for (const s of [-1, 1]) {
    part(head, b, '#ffffff', s * 0.12, 0.03, -0.235, 0.12, 0.11, 0.03);
    part(head, b, '#1d1a1a', s * 0.11, 0.025, -0.248, 0.06, 0.09, 0.03);
    part(head, b, o.hair === 'careca' ? sk : o.hcol, s * 0.12, 0.115, -0.24, 0.14, 0.035, 0.04);
    part(head, b, sk, s * 0.26, 0, 0.02, 0.05, 0.13, 0.1);
  }
  part(head, b, '#8a3f35', 0, -0.14, -0.238, 0.15, 0.035, 0.03);
  if (o.hair && o.hair !== 'careca') {
    const h = o.hcol;
    if (o.hair === 'moicano')
      for (let i = 0; i < 4; i++) part(head, b, h, 0, 0.3 + (i % 2) * 0.03, -0.17 + i * 0.13, 0.11, 0.24, 0.14);
    else {
      part(head, b, h, 0, 0.23, 0.03, 0.54, 0.13, 0.52);
      part(head, b, h, 0, 0.07, 0.23, 0.54, 0.36, 0.11);
      for (const s of [-1, 1]) part(head, b, h, s * 0.26, 0.12, 0.1, 0.05, 0.2, 0.26);
      if (o.hair === 'longo') part(head, b, h, 0, -0.18, 0.25, 0.5, 0.42, 0.13);
    }
  }
  buildHat(head, o.hat);
  bake(head);
  const hand = new T3.Group();
  hand.position.set(0.24, 1.12, -0.42);
  g.add(hand);
  g.userData = { leg, arm, head, body, hand, vest, ph: 0 };
  return g;
}
const lookOpts = L => {
  const f = FITS[L.fit] || FITS.recruta;
  return {
    skin: SKINS[L.skin],
    hair: L.hair,
    hcol: HCOL[L.hc],
    hat: L.hat,
    shirt: f[1],
    pants: f[2],
    det: f[3],
    bag: L.bag,
  };
};
function setGun(ch, k, r) {
  const h = ch.userData.hand;
  free3(h);
  h.clear();
  if (k) {
    const q = buildGun(k, r);
    q.scale.setScalar(1.12);
    h.add(q);
  }
  ch.userData.k = k;
}
const mix = (a, b, k) => a + (b - a) * k;
