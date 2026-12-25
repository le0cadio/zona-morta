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
  if (h === 'galinha') {
    H(G.box, '#ffffff', 0, 0.42, 0.05, 0.42, 0.34, 0.5);
    H(G.box, '#ffffff', 0, 0.68, -0.12, 0.26, 0.3, 0.26);
    H(G.box, '#e0413a', 0, 0.87, -0.12, 0.08, 0.12, 0.2);
    H(G.box, '#ffb02e', 0, 0.67, -0.3, 0.14, 0.08, 0.14);
    H(G.box, '#e0413a', 0, 0.58, -0.27, 0.07, 0.1, 0.06);
    H(G.box, '#ffffff', 0, 0.58, 0.34, 0.2, 0.26, 0.14);
    for (const s of [-1, 1]) {
      H(G.box, '#16191d', s * 0.135, 0.73, -0.17, 0.02, 0.06, 0.06);
      H(G.box, '#e6ebee', s * 0.24, 0.44, 0.07, 0.08, 0.22, 0.32);
    }
  }
  if (h === 'disco') {
    H(G.cyl, '#5a6468', 0, 0.3, 0, 0.2, 0.12, 0.2);
    H(G.ball, '#dfe8ec', 0, 0.62, 0, 0.62, 0.62, 0.62);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        y = Math.cos(i * 0.47) * 0.27,
        r = Math.sqrt(0.09 - y * y);
      H(
        G.box,
        glow(['#ff6ad5', '#48d6ea', '#ffe066', '#9be36a'][i % 4]),
        Math.cos(a) * r,
        0.62 + y,
        Math.sin(a) * r,
        0.09,
        0.09,
        0.09,
      );
    }
  }
  if (h === 'yeti') {
    H(G.box, '#eef4f8', 0, 0.2, 0.04, 0.62, 0.36, 0.58);
    H(G.box, '#c9d8e4', 0, 0.06, 0.3, 0.6, 0.6, 0.12);
    for (const s of [-1, 1]) {
      H(G.box, '#eef4f8', s * 0.29, -0.02, 0.06, 0.08, 0.4, 0.48);
      H(G.cone, '#6d5a48', s * 0.27, 0.48, 0, 0.14, 0.42, 0.14, [0, 0, -s * 0.5]);
      H(G.box, glow('#ffe066'), s * 0.13, 0.24, -0.285, 0.09, 0.07, 0.03);
    }
  }
  if (h === 'cone') {
    H(G.box, '#ff7a2e', 0, 0.28, 0, 0.66, 0.06, 0.66);
    H(G.cone, '#ff7a2e', 0, 0.66, 0, 0.46, 0.76, 0.46);
    H(G.cyl, '#ffffff', 0, 0.56, 0, 0.36, 0.1, 0.36);
  }
  if (h === 'tv') {
    H(G.box, '#7a4a2e', 0, 0.02, 0.0, 0.74, 0.62, 0.62);
    H(G.box, glow('#8feaff'), -0.06, 0.03, -0.315, 0.48, 0.42, 0.02);
    H(G.box, '#10333c', -0.17, 0.09, -0.33, 0.07, 0.12, 0.02);
    H(G.box, '#10333c', 0.05, 0.09, -0.33, 0.07, 0.12, 0.02);
    H(G.box, '#10333c', -0.06, -0.09, -0.33, 0.24, 0.05, 0.02);
    for (const s of [-1, 1]) {
      H(G.box, '#e9e1cf', 0.28, 0.02 + s * 0.12, -0.32, 0.08, 0.08, 0.03);
      H(G.box, '#aab4b9', s * 0.14, 0.52, 0, 0.03, 0.46, 0.03, [0, 0, -s * 0.5]);
    }
  }
  if (h === 'bolo') {
    H(G.cyl, '#f0a6bd', 0, 0.36, 0, 0.62, 0.24, 0.62);
    H(G.cyl, '#fff6e4', 0, 0.49, 0, 0.66, 0.06, 0.66);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      H(
        G.box,
        ['#48d6ea', '#ffe066', '#9be36a', '#c9b8ff', '#ff6a4d'][i],
        Math.sin(a) * 0.2,
        0.61,
        Math.cos(a) * 0.2,
        0.05,
        0.2,
        0.05,
      );
      H(G.cone, glow('#ffb12e'), Math.sin(a) * 0.2, 0.76, Math.cos(a) * 0.2, 0.07, 0.13, 0.07);
    }
  }
  if (h === 'verme') {
    H(G.box, '#a5683a', 0, 0.2, 0.05, 0.66, 0.44, 0.62);
    H(G.box, '#6f4426', 0, 0.02, 0.05, 0.68, 0.08, 0.64);
    H(G.box, '#4a1410', 0, 0.44, 0.05, 0.42, 0.04, 0.4);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785;
      H(G.cone, '#f4ead2', Math.sin(a) * 0.24, 0.54, 0.05 + Math.cos(a) * 0.23, 0.1, 0.26, 0.1);
    }
  }
  if (h === 'magma') {
    H(G.rock, '#2e2224', 0, 0.3, 0, 0.8, 0.6, 0.78);
    H(G.rock, '#443233', 0.2, 0.5, 0.1, 0.4, 0.36, 0.4);
    for (let i = 0; i < 5; i++)
      H(G.box, glow('#ff7a1e'), Math.sin(i * 1.26) * 0.3, 0.36, Math.cos(i * 1.26) * 0.3, 0.14, 0.05, 0.14, [
        0,
        i,
        0.4,
      ]);
  }
  if (h === 'cerebro') {
    H(G.box, '#e8a0ac', 0, 0.33, 0, 0.46, 0.22, 0.48);
    for (let i = 0; i < 8; i++)
      H(G.ball, i % 2 ? '#d88694' : '#f0b4be', ((i % 2) - 0.5) * 0.24, 0.42, -0.18 + (i >> 1) * 0.12, 0.24, 0.16, 0.16);
    H(G.box, '#7a1f24', 0, 0.24, 0, 0.55, 0.05, 0.55);
  }
  if (h === 'chifres')
    for (const s of [-1, 1]) {
      H(G.box, '#8a7460', s * 0.3, 0.46, 0, 0.07, 0.5, 0.07, [0, 0, -s * 0.6]);
      H(G.box, '#8a7460', s * 0.5, 0.76, 0, 0.06, 0.46, 0.06, [0, 0, s * 0.15]);
      H(G.box, '#8a7460', s * 0.38, 0.68, -0.14, 0.05, 0.34, 0.05, [-0.6, 0, 0]);
    }
  if (h === 'balde') {
    H(G.cyl, '#8a979e', 0, 0.2, 0, 0.84, 0.5, 0.84);
    H(G.cyl, '#6d7a81', 0, -0.03, 0, 0.9, 0.06, 0.9);
    H(G.box, '#c9b8a0', 0, 0.02, -0.46, 0.3, 0.03, 0.03);
  }
  if (h === 'polvo') {
    H(G.ball, '#b04fc4', 0, 0.44, 0.02, 0.7, 0.62, 0.7);
    for (const s of [-1, 1]) {
      H(G.box, '#ffffff', s * 0.14, 0.44, -0.31, 0.13, 0.15, 0.04);
      H(G.box, '#1d1a1a', s * 0.12, 0.43, -0.335, 0.06, 0.09, 0.02);
    }
    for (let i = 0; i < 8; i++) {
      if (i === 0) continue;
      const a = Math.PI + i * 0.785;
      H(G.box, i % 2 ? '#c56ad6' : '#9a3fae', Math.sin(a) * 0.34, 0.06, Math.cos(a) * 0.34, 0.12, 0.42, 0.12, [
        Math.cos(a) * -0.25,
        0,
        Math.sin(a) * 0.25,
      ]);
    }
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
// Boneco de blocos: cada membro é uma peça só, com um único ponto de giro.
// O tronco gira no quadril e leva junto cabeça, braços e o que estiver na mão.
function buildChar(o) {
  // o: skin, hair, hcol, hat, shirt, pants, det, bag
  const g = new T3.Group(),
    b = G.box,
    leg = [],
    arm = [],
    sh = shade(o.shirt, 0.72),
    pt = shade(o.pants, 0.7),
    sk = shade(o.skin, 0.8),
    tronco = new T3.Group();
  tronco.position.y = 0.72;
  g.add(tronco);
  for (const s of [-1, 1]) {
    const l = new T3.Group();
    l.position.set(s * 0.135, 0.72, 0);
    l.rotation.order = 'YXZ';
    part(l, b, o.pants, 0, -0.24, 0, 0.262, 0.5, 0.28);
    part(l, b, pt, 0, -0.44, 0, 0.27, 0.06, 0.288);
    part(l, b, '#2b2523', 0, -0.595, -0.015, 0.275, 0.25, 0.32);
    g.add(bake(l));
    leg.push(l);
    const a = new T3.Group();
    a.position.set(s * 0.385, 0.56, 0);
    a.rotation.order = 'YXZ';
    part(a, b, o.shirt, 0, -0.08, 0, 0.235, 0.36, 0.27);
    part(a, b, sh, 0, -0.27, 0, 0.245, 0.06, 0.28);
    part(a, b, o.skin, 0, -0.4, 0, 0.215, 0.22, 0.25);
    part(a, b, '#33302e', 0, -0.56, 0, 0.228, 0.12, 0.262);
    tronco.add(bake(a));
    arm.push(a);
  }
  const body = new T3.Group();
  tronco.add(body);
  part(body, b, o.shirt, 0, 0.36, 0, 0.53, 0.6, 0.29);
  part(body, b, sh, 0, 0.13, 0, 0.535, 0.12, 0.295);
  part(body, b, '#2b2523', 0, 0.04, 0, 0.545, 0.09, 0.305);
  part(body, b, o.det, 0, 0.04, -0.155, 0.12, 0.1, 0.02);
  part(body, b, o.det, 0, 0.42, -0.15, 0.24, 0.15, 0.02);
  for (const s of [-1, 1]) part(body, b, o.det, s * 0.18, 0.4, -0.147, 0.07, 0.5, 0.02);
  if (o.bag) {
    part(body, b, shade(o.det, 0.85), 0, 0.36, 0.24, 0.42, 0.48, 0.2);
    part(body, b, o.det, 0, 0.51, 0.25, 0.44, 0.2, 0.23);
    part(body, b, '#5b4632', 0, 0.26, 0.355, 0.25, 0.17, 0.05);
    part(body, G.cyl, '#7b6a4a', 0, 0.67, 0.24, 0.13, 0.44, 0.13, [0, 0, Math.PI / 2]);
  }
  const vest = new T3.Group();
  part(vest, b, '#39474d', 0, 0.37, 0, 0.58, 0.46, 0.36);
  for (const s of [-1, 0, 1]) part(vest, b, '#28343a', s * 0.17, 0.26, -0.19, 0.14, 0.17, 0.07);
  bake(vest);
  body.add(vest);
  bake(body);
  vest.visible = false;
  // a cabeça gira no pescoço
  const head = new T3.Group(),
    c = new T3.Group();
  head.position.y = 0.66;
  head.rotation.order = 'YXZ';
  tronco.add(head);
  c.position.y = 0.255;
  head.add(c);
  part(c, b, o.skin, 0, 0, 0, 0.51, 0.51, 0.5);
  part(c, b, sk, 0, -0.05, -0.26, 0.09, 0.09, 0.03);
  for (const s of [-1, 1]) {
    part(c, b, '#ffffff', s * 0.13, 0.03, -0.248, 0.13, 0.1, 0.02);
    part(c, b, '#1d1a1a', s * 0.105, 0.03, -0.254, 0.065, 0.1, 0.02);
    part(c, b, o.hair === 'careca' ? sk : o.hcol, s * 0.13, 0.115, -0.25, 0.15, 0.035, 0.03);
  }
  part(c, b, '#8a3f35', 0, -0.15, -0.248, 0.16, 0.035, 0.02);
  if (o.hair && o.hair !== 'careca') {
    const h = o.hcol;
    if (o.hair === 'moicano')
      for (let i = 0; i < 4; i++) part(c, b, h, 0, 0.32 + (i % 2) * 0.03, -0.17 + i * 0.13, 0.11, 0.24, 0.14);
    else {
      part(c, b, h, 0, 0.235, 0.012, 0.55, 0.11, 0.57);
      part(c, b, h, 0, 0.07, 0.235, 0.55, 0.38, 0.09);
      for (const s of [-1, 1]) part(c, b, h, s * 0.262, 0.1, 0.09, 0.04, 0.22, 0.26);
      if (o.hair === 'longo') part(c, b, h, 0, -0.2, 0.255, 0.5, 0.42, 0.1);
    }
  }
  buildHat(c, o.hat);
  bake(c);
  const hand = new T3.Group();
  hand.position.y = -0.55;
  arm[1].add(hand);
  g.userData = { leg, arm, head, body, hand, vest, tronco, ph: 0 };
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
const CURTAS = new Set(['pistola', 'deagle', 'r38']);
function setGun(ch, k, r) {
  const h = ch.userData.hand;
  free3(h);
  h.clear();
  if (k) {
    const q = buildGun(k, r);
    q.scale.setScalar(CURTAS.has(k) ? 1.45 : 1.25);
    h.add(q);
  }
  ch.userData.k = k;
}
const mix = (a, b, k) => a + (b - a) * k;
