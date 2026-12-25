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
// Os dois corpos têm a mesma altura e o mesmo alvo: muda só o desenho.
function buildChar(o) {
  // o: corpo, skin, hair, hcol, eye, face, hat, top, shirt, det, cost, low, pants, detb, shoe, sapato
  const g = new T3.Group(),
    b = G.box,
    leg = [],
    arm = [],
    F = o.corpo === 'f',
    top = o.top || 'camiseta',
    low = top === 'vestido' ? 'nada' : o.low || 'calca',
    pes = o.shoe || 'bota',
    sap = o.sapato || '#2b2523',
    cost = o.cost || (o.bag ? 'mochila' : 'nada'),
    sh = shade(o.shirt, 0.72),
    pt = shade(o.pants, 0.7),
    sk = shade(o.skin, 0.8),
    tronco = new T3.Group();
  tronco.position.y = 0.72;
  g.add(tronco);
  for (const s of [-1, 1]) {
    const l = new T3.Group(),
      w = F ? 0.236 : 0.262,
      d = F ? 0.255 : 0.28;
    l.position.set(s * (F ? 0.122 : 0.135), 0.72, 0);
    l.rotation.order = 'YXZ';
    // perna: o comprimento da roupa depende da peça
    const pano = { calca: 0.5, cargo: 0.5, legging: 0.5, short: 0.24, saia: 0.1, nada: 0.06 }[low];
    if (pano < 0.5) part(l, b, o.skin, 0, -0.25, 0, w * 0.93, 0.5, d * 0.93);
    part(
      l,
      b,
      o.pants,
      0,
      -pano / 2 + 0.01,
      0,
      low === 'legging' ? w * 0.95 : w,
      pano,
      low === 'legging' ? d * 0.95 : d,
    );
    if (low === 'calca') part(l, b, pt, 0, -0.44, 0, w + 0.008, 0.06, d + 0.008);
    if (low === 'short') part(l, b, pt, 0, -0.215, 0, w + 0.012, 0.05, d + 0.012);
    if (low === 'legging') part(l, b, o.detb || o.det, s * w * 0.48, -0.24, 0, 0.012, 0.46, 0.06);
    // debaixo da saia a coxa leva o mesmo pano: ao correr, o que aparece na frente é tecido
    if (low === 'saia' || low === 'nada')
      part(l, b, low === 'saia' ? o.pants : o.shirt, 0, -0.115, 0, w + 0.035, 0.26, d + 0.075);
    if (low === 'cargo') {
      part(l, b, pt, s * (w * 0.5 + 0.02), -0.28, 0, 0.05, 0.17, d * 0.7);
      part(l, b, pt, 0, -0.46, 0, w + 0.02, 0.05, d + 0.02);
    }
    if (pes === 'bota') part(l, b, sap, 0, -0.595, -0.015, w + 0.013, 0.25, d + 0.04);
    if (pes === 'tenis') {
      part(l, b, o.skin, 0, -0.51, 0, w * 0.9, 0.08, d * 0.9);
      part(l, b, sap, 0, -0.61, -0.025, w + 0.01, 0.13, d + 0.06);
      part(l, b, sap === '#ffffff' ? '#aab4b9' : '#ffffff', 0, -0.695, -0.025, w + 0.02, 0.05, d + 0.08);
    }
    if (pes === 'sandalia') {
      part(l, b, o.skin, 0, -0.58, -0.015, w * 0.92, 0.2, d + 0.01);
      part(l, b, sap, 0, -0.7, -0.02, w + 0.01, 0.04, d + 0.06);
      part(l, b, sap, 0, -0.62, -0.1, w + 0.01, 0.05, 0.07);
      part(l, b, sap, 0, -0.52, 0, w, 0.035, d * 0.98);
    }
    g.add(bake(l));
    leg.push(l);
    const a = new T3.Group(),
      aw = F ? 0.2 : 0.235,
      ad = F ? 0.235 : 0.27;
    a.position.set(s * (F ? 0.345 : 0.385), 0.56, 0);
    a.rotation.order = 'YXZ';
    const longa = top === 'jaqueta' || top === 'moletom';
    if (top === 'regata' || (top === 'vestido' && F)) part(a, b, o.skin, 0, -0.18, 0, aw * 0.93, 0.62, ad * 0.93);
    else {
      part(a, b, o.shirt, 0, longa ? -0.17 : -0.08, 0, aw, longa ? 0.54 : 0.36, ad);
      part(a, b, sh, 0, longa ? -0.44 : -0.27, 0, aw + 0.01, 0.06, ad + 0.01);
      if (!longa) part(a, b, o.skin, 0, -0.4, 0, aw * 0.92, 0.22, ad * 0.92);
    }
    part(a, b, '#33302e', 0, -0.56, 0, aw * 0.97, 0.12, ad * 0.97);
    tronco.add(bake(a));
    arm.push(a);
  }
  const body = new T3.Group();
  tronco.add(body);
  // tronco: ombro, cintura e quadril. No corpo feminino a cintura é mais fina
  const om = F ? 0.47 : 0.53,
    ci = F ? 0.4 : 0.53,
    qd = F ? 0.49 : 0.535,
    P_ = F ? 0.265 : 0.29,
    curto = top === 'cropped';
  part(body, b, o.shirt, 0, 0.51, 0, om, 0.3, P_);
  if (F) part(body, b, o.shirt, 0, 0.45, -0.03, om * 0.9, 0.17, P_ + 0.02);
  part(body, b, curto ? o.skin : o.shirt, 0, 0.27, 0, curto ? ci * 0.97 : ci, 0.2, curto ? P_ * 0.95 : P_ * 0.98);
  part(body, b, curto ? o.skin : sh, 0, 0.13, 0, curto ? qd * 0.95 : qd, 0.12, P_ + 0.004);
  part(body, b, low === 'nada' ? sh : o.pants, 0, 0.02, 0, qd, 0.09, P_ + 0.01);
  if (low !== 'saia' && low !== 'nada' && low !== 'legging') {
    part(body, b, '#2b2523', 0, 0.06, 0, qd + 0.01, 0.07, P_ + 0.016);
    part(body, b, o.detb || o.det, 0, 0.06, -P_ / 2 - 0.012, 0.11, 0.085, 0.02);
  }
  const fr = -P_ / 2 - (F ? 0.024 : 0.005); // frente do peito
  if (top === 'camiseta') {
    part(body, b, o.det, 0, 0.44, fr, 0.24, 0.15, 0.02);
    for (const s of [-1, 1]) {
      part(body, b, o.det, s * 0.165, 0.5, fr, 0.06, 0.29, 0.018);
      part(body, b, o.det, s * 0.165 * (ci / 0.53), 0.25, -P_ / 2 - 0.004, 0.06, 0.24, 0.018);
    }
  }
  if (top === 'regata') {
    part(body, b, o.skin, 0, 0.63, fr + 0.01, 0.2, 0.08, 0.03);
    part(body, b, o.det, 0, 0.42, fr, om * 0.92, 0.05, 0.018);
    for (const s of [-1, 1]) part(body, b, o.skin, s * om * 0.44, 0.63, 0, om * 0.14, 0.075, P_ + 0.02);
  }
  if (curto) {
    part(body, b, sh, 0, 0.375, 0, om * 0.97, 0.04, P_ + 0.03);
    part(body, b, o.det, 0, 0.5, fr, 0.16, 0.1, 0.018);
  }
  if (top === 'jaqueta') {
    part(body, b, o.det, 0, 0.36, fr, 0.15, 0.56, 0.02);
    for (const s of [-1, 1]) {
      part(body, b, sh, s * 0.09, 0.4, fr - 0.006, 0.035, 0.5, 0.03);
      part(body, b, sh, s * 0.1, 0.64, fr + 0.02, 0.13, 0.07, 0.08, [0, 0, s * 0.35]);
      part(body, b, sh, s * om * 0.32, 0.26, -P_ / 2 - 0.008, 0.1, 0.035, 0.02);
    }
  }
  if (top === 'moletom') {
    part(body, b, sh, 0, 0.64, 0.12, om * 0.8, 0.16, 0.16);
    part(body, b, sh, 0, 0.23, -P_ / 2 - 0.012, ci * 0.62, 0.14, 0.03);
    part(body, b, o.det, 0, 0.47, fr, 0.2, 0.07, 0.018);
    for (const s of [-1, 1]) part(body, b, '#ffffff', s * 0.05, 0.57, fr - 0.004, 0.016, 0.14, 0.016);
  }
  // saia e barra do vestido: abrem em degraus e não acompanham o passo, como pano mais duro
  if (low === 'saia' || low === 'nada') {
    const c = low === 'saia' ? o.pants : o.shirt,
      dt = low === 'saia' ? o.detb || o.det : o.det;
    part(body, b, c, 0, 0.0, 0, qd + 0.03, 0.12, P_ + 0.05);
    part(body, b, c, 0, -0.1, 0, qd + 0.08, 0.12, P_ + 0.13);
    part(body, b, c, 0, -0.2, 0, qd + 0.13, 0.1, P_ + 0.21);
    part(body, b, dt, 0, -0.255, 0, qd + 0.14, 0.025, P_ + 0.22);
    if (low === 'nada') part(body, b, o.det, 0, 0.17, 0, ci + 0.015, 0.05, P_ + 0.01);
  }
  // costas
  const z = P_ / 2;
  if (cost === 'mochila') {
    part(body, b, shade(o.det, 0.85), 0, 0.36, z + 0.095, 0.42, 0.48, 0.2);
    part(body, b, o.det, 0, 0.51, z + 0.105, 0.44, 0.2, 0.23);
    part(body, b, '#5b4632', 0, 0.26, z + 0.21, 0.25, 0.17, 0.05);
    part(body, G.cyl, '#7b6a4a', 0, 0.67, z + 0.095, 0.13, 0.44, 0.13, [0, 0, Math.PI / 2]);
  }
  if (cost === 'bolsa') {
    part(body, b, '#5b4632', 0, 0.36, 0, 0.055, 0.74, P_ + 0.045, [0, 0, 0.62]);
    part(body, b, '#8a5c34', 0.29, 0.02, 0.04, 0.13, 0.24, 0.3);
    part(body, b, '#a9743f', 0.3, 0.1, 0.04, 0.14, 0.1, 0.32);
    part(body, b, '#ffc72e', 0.372, 0.06, 0.04, 0.01, 0.05, 0.06);
  }
  if (cost === 'capa') {
    part(body, b, o.det, 0, 0.62, z + 0.01, om + 0.05, 0.08, 0.1);
    part(body, b, o.shirt, 0, 0.36, z + 0.055, om, 0.5, 0.03, [-0.07, 0, 0]);
    part(body, b, o.shirt, 0, -0.08, z + 0.115, om + 0.07, 0.46, 0.03, [-0.17, 0, 0]);
    part(body, b, o.det, 0, -0.3, z + 0.157, om + 0.08, 0.035, 0.035, [-0.17, 0, 0]);
  }
  if (cost === 'violao') {
    const r = [0, 0, 0.55],
      V = (geo, c, u, a, e, f, k = 0) =>
        part(body, geo, c, -Math.sin(0.55) * u, 0.3 + Math.cos(0.55) * u, z + 0.09 + k, a, e, f, r);
    V(G.box, '#b9702f', -0.17, 0.36, 0.3, 0.12);
    V(G.box, '#b9702f', 0.06, 0.28, 0.2, 0.12);
    V(G.box, '#3a2314', -0.05, 0.11, 0.11, 0.02, 0.065);
    V(G.box, '#4a2c18', 0.36, 0.07, 0.46, 0.05);
    V(G.box, '#2b1a10', 0.62, 0.11, 0.12, 0.05);
  }
  if (cost === 'asas')
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        part(
          body,
          b,
          i % 2 ? '#e4ecf2' : '#ffffff',
          s * (0.2 + i * 0.13),
          0.52 - i * 0.035,
          z + 0.06 + i * 0.03,
          0.15,
          0.56 - i * 0.07,
          0.04,
          [0, s * 0.3, s * -0.32],
        );
  if (cost === 'foguete') {
    for (const s of [-1, 1]) {
      part(body, G.cyl, '#dfe6ea', s * 0.13, 0.34, z + 0.12, 0.2, 0.44, 0.2);
      part(body, G.cone, '#d23c2c', s * 0.13, 0.64, z + 0.12, 0.2, 0.17, 0.2);
      part(body, G.cyl, '#3a4348', s * 0.13, 0.09, z + 0.12, 0.15, 0.08, 0.15);
      part(body, G.cone, glow('#ffb12e'), s * 0.13, -0.02, z + 0.12, 0.12, 0.17, 0.12, [Math.PI, 0, 0]);
    }
    part(body, b, '#3a4348', 0, 0.38, z + 0.05, 0.3, 0.12, 0.08);
  }
  const vest = new T3.Group();
  part(vest, b, '#39474d', 0, 0.37, 0, om + 0.05, 0.46, P_ + 0.08);
  for (const s of [-1, 0, 1]) part(vest, b, '#28343a', s * 0.16, 0.26, -P_ / 2 - 0.045, 0.13, 0.17, 0.07);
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
  buildFace(c, o, F, sk);
  buildHair(c, o.hair, o.hcol, o.hat && o.hat !== 'nenhum', cost !== 'nada' && cost !== 'bolsa');
  buildHat(c, o.hat);
  bake(c);
  const hand = new T3.Group();
  hand.position.y = -0.55;
  arm[1].add(hand);
  g.userData = { leg, arm, head, body, hand, vest, tronco, ph: 0 };
  return g;
}
function buildFace(c, o, F, sk) {
  const b = G.box,
    f = o.face,
    pele = o.hair === 'careca' && !F ? sk : shade(o.hcol, 0.85);
  part(c, b, sk, 0, F ? -0.065 : -0.05, -0.26, F ? 0.06 : 0.09, F ? 0.05 : 0.09, F ? 0.02 : 0.03);
  for (const s of [-1, 1]) {
    if (F) {
      // olho maior com brilho, cílio só no canto de fora e sobrancelha fina, alta e levemente arqueada
      part(c, b, '#ffffff', s * 0.13, 0.022, -0.248, 0.135, 0.135, 0.02);
      part(c, b, o.eye || '#1d1a1a', s * 0.112, 0.018, -0.254, 0.08, 0.127, 0.02);
      part(c, b, '#ffffff', s * 0.092, 0.055, -0.266, 0.026, 0.03, 0.004);
      part(c, b, '#3a2622', s * 0.135, 0.094, -0.255, 0.145, 0.014, 0.022);
      part(c, b, '#3a2622', s * 0.212, 0.108, -0.256, 0.034, 0.024, 0.022, [0, 0, s * 0.5]);
      part(c, b, pele, s * 0.105, 0.172, -0.25, 0.07, 0.018, 0.02, [0, 0, s * 0.16]);
      part(c, b, pele, s * 0.17, 0.174, -0.25, 0.07, 0.016, 0.02, [0, 0, s * -0.22]);
      part(c, b, '#f0958c', s * 0.19, -0.075, -0.2485, 0.07, 0.035, 0.006);
    } else {
      part(c, b, '#ffffff', s * 0.13, 0.03, -0.248, 0.13, 0.1, 0.02);
      part(c, b, o.eye || '#1d1a1a', s * 0.105, 0.03, -0.254, 0.065, 0.1, 0.02);
      part(c, b, pele, s * 0.13, 0.115, -0.25, 0.15, 0.035, 0.03);
    }
    if (f === 'blush') part(c, b, '#f08a8a', s * 0.185, -0.07, -0.249, 0.09, 0.045, 0.01);
    if (f === 'sardas')
      for (let i = 0; i < 3; i++)
        part(c, b, shade(o.skin, 0.66), s * (0.12 + i * 0.04), -0.06 - (i % 2) * 0.035, -0.249, 0.018, 0.018, 0.01);
    if (f === 'pintura') part(c, b, o.det || '#c5372c', s * 0.17, -0.065, -0.25, 0.14, 0.03, 0.012);
    if (f === 'oculos') {
      for (const [x, y, w, h] of [
        [0, 0.075, 0.19, 0.02],
        [0, -0.075, 0.19, 0.02],
        [0.095, 0, 0.02, 0.17],
        [-0.095, 0, 0.02, 0.17],
      ])
        part(c, b, '#23262c', s * 0.13 + x, 0.03 + y, -0.27, w, h, 0.02);
      part(c, b, '#23262c', s * 0.26, 0.06, -0.13, 0.015, 0.025, 0.27);
    }
    if (f === 'escuros') {
      part(c, b, '#15171b', s * 0.13, 0.035, -0.272, 0.2, 0.13, 0.03);
      part(c, b, '#15171b', s * 0.262, 0.07, -0.13, 0.015, 0.03, 0.28);
    }
  }
  if (f === 'oculos' || f === 'escuros') part(c, b, '#15171b', 0, 0.06, -0.272, 0.08, 0.025, 0.02);
  if (F) {
    // boca com os cantos para cima
    const l = f === 'batom' ? '#d8304a' : '#b8544e';
    part(c, b, l, 0, -0.158, -0.249, 0.11, f === 'batom' ? 0.045 : 0.026, 0.02);
    for (const s of [-1, 1]) part(c, b, l, s * 0.064, -0.144, -0.249, 0.026, 0.026, 0.02);
  } else if (f === 'batom') part(c, b, '#d8304a', 0, -0.15, -0.25, 0.15, 0.055, 0.022);
  else part(c, b, '#8a3f35', 0, -0.15, -0.248, 0.16, 0.035, 0.02);
  if (f === 'barba') {
    part(c, b, pele, 0, -0.215, -0.13, 0.525, 0.1, 0.27);
    for (const s of [-1, 1]) part(c, b, pele, s * 0.215, -0.1, -0.14, 0.095, 0.16, 0.25);
    part(c, b, pele, 0, -0.1, -0.252, 0.24, 0.035, 0.03);
  }
  if (f === 'bigode')
    for (const s of [-1, 1]) part(c, b, pele, s * 0.065, -0.105, -0.258, 0.14, 0.045, 0.03, [0, 0, s * 0.18]);
}
function buildHair(c, k, h, chapeu, costas) {
  if (!k || k === 'careca') return;
  const b = G.box,
    h2 = shade(h, 0.8),
    H = (cor, ...a) => part(c, b, cor, ...a),
    lados = (y, t, z = 0.09, p = 0.26) => {
      for (const s of [-1, 1]) H(h, s * 0.262, y, z, 0.04, t, p);
    };
  // mechas na frente dos ombros: é o que mostra o cabelo para quem está de frente
  const mechas = (y, t, x = 0.262, w = 0.075, z = -0.2) => {
    for (const s of [-1, 1]) {
      H(h, s * x, 0.12, -0.17, 0.05, 0.24, 0.16);
      H(h, s * x, y, z, w, t, 0.09);
    }
  };
  if (k === 'moicano') {
    for (let i = 0; i < 4; i++) H(h, 0, 0.32 + (i % 2) * 0.03, -0.17 + i * 0.13, 0.11, 0.24, 0.14);
    return;
  }
  // o volume do topo some debaixo do chapéu
  if (k === 'afro') {
    if (!chapeu) {
      H(h, 0, 0.34, 0.04, 0.68, 0.3, 0.64);
      H(h, 0, 0.44, 0.04, 0.5, 0.2, 0.48);
    } else H(h, 0, 0.235, 0.012, 0.55, 0.11, 0.57);
    H(h, 0, 0.08, 0.28, 0.66, 0.44, 0.16);
    for (const s of [-1, 1]) H(h, s * 0.315, 0.08, 0.1, 0.13, 0.42, 0.36);
    return;
  }
  H(h, 0, 0.235, 0.012, 0.55, 0.11, 0.57);
  H(h, 0, 0.07, 0.235, 0.55, 0.38, 0.09);
  if (k === 'curto') lados(0.1, 0.22);
  if (k === 'longo' || k === 'franja') {
    lados(0.0, 0.42, 0.1, 0.3);
    mechas(-0.17, 0.42);
    // com algo nas costas o cabelo para nos ombros
    if (costas) H(h, 0, -0.13, 0.255, 0.5, 0.24, 0.1);
    else {
      H(h, 0, -0.2, 0.255, 0.5, 0.42, 0.1);
      H(h2, 0, -0.42, 0.255, 0.44, 0.06, 0.09);
    }
  }
  if (k === 'franja') {
    // debaixo do chapéu a franja desce pelos lados, sem furar a aba
    if (!chapeu) H(h, 0, 0.2, -0.262, 0.5, 0.09, 0.05);
    for (const s of [-1, 1]) H(h, s * 0.225, chapeu ? 0.0 : 0.07, -0.255, 0.06, 0.2, 0.045);
  }
  if (k === 'rabo') {
    lados(0.11, 0.2);
    H('#d8304a', 0, 0.17, 0.31, 0.13, 0.12, 0.08);
    H(h, 0, 0.1, 0.4, 0.2, 0.26, 0.17, [0.35, 0, 0]);
    H(h, 0, costas ? -0.06 : -0.13, costas ? 0.5 : 0.44, 0.17, costas ? 0.2 : 0.34, 0.14, [costas ? 0.5 : 0.06, 0, 0]);
    if (!costas) H(h2, 0, -0.33, 0.44, 0.11, 0.12, 0.1);
    mechas(-0.05, 0.22, 0.262, 0.045);
    if (!chapeu) for (const s of [-1, 1]) H(h, s * 0.15, 0.205, -0.262, 0.2, 0.08, 0.04, [0, 0, s * -0.3]);
  }
  if (k === 'coque') {
    lados(0.12, 0.18);
    mechas(-0.02, 0.18, 0.262, 0.04);
    if (!chapeu) H(h, -0.06, 0.205, -0.262, 0.38, 0.08, 0.04, [0, 0, 0.12]);
    H(h, 0, chapeu ? 0.1 : 0.37, chapeu ? 0.34 : 0.1, 0.26, 0.24, 0.26);
    H(h2, 0, chapeu ? 0.1 : 0.27, chapeu ? 0.3 : 0.1, 0.2, 0.06, 0.2);
  }
  if (k === 'chanel') {
    lados(0.0, 0.42, 0.02, 0.46);
    H(h, 0, -0.05, 0.255, 0.56, 0.36, 0.1);
    mechas(-0.03, 0.26, 0.262, 0.07);
    if (!chapeu) H(h, 0, 0.2, -0.26, 0.5, 0.09, 0.045);
  }
  if ((k === 'trancas' || k === 'maria') && !chapeu)
    for (const s of [-1, 1]) H(h, s * 0.14, 0.2, -0.262, 0.23, 0.08, 0.04, [0, 0, s * -0.22]);
  if (k === 'trancas' || k === 'maria')
    for (const s of [-1, 1]) {
      H(h, s * 0.262, 0.1, 0.09, 0.04, 0.22, 0.3);
      if (k === 'trancas')
        for (let i = 0; i < 5; i++)
          H(i % 2 ? h2 : h, s * 0.27, -0.06 - i * 0.105, -0.16 - i * 0.012, 0.11 - i * 0.007, 0.11, 0.11);
      else {
        H('#e85fa8', s * 0.3, 0.17, 0.12, 0.07, 0.11, 0.11);
        H(h, s * 0.4, 0.07, 0.14, 0.17, 0.26, 0.17, [0, 0, s * 0.35]);
        H(h, s * 0.45, -0.13, 0.14, 0.13, 0.24, 0.13);
      }
      if (k === 'trancas') H('#ffc72e', s * 0.27, -0.57, -0.22, 0.09, 0.04, 0.09);
    }
  if (k === 'cacheado') {
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        H(i % 2 ? h : h2, s * (0.28 + (i % 2) * 0.02), 0.13 - i * 0.12, -0.2, 0.1, 0.13, 0.12);
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++)
        H(i % 2 ? h2 : h, s * (0.29 + (i % 2) * 0.03), 0.17 - i * 0.12, 0.08 + (i % 2) * 0.05, 0.13, 0.13, 0.26);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) H((i + j) % 2 ? h : h2, -0.21 + i * 0.14, 0.12 - j * 0.17, 0.29, 0.15, 0.17, 0.12);
    if (!chapeu)
      for (let i = 0; i < 4; i++) H(i % 2 ? h : h2, -0.2 + i * 0.133, 0.3, -0.12 + (i % 2) * 0.1, 0.16, 0.12, 0.22);
  }
}
const lookOpts = l => {
  const L = limpaLook(l),
    f = FITS[L.fit],
    q = FITS[L.fitb];
  return {
    corpo: L.body || 'm',
    skin: SKINS[L.skin],
    hair: L.hair,
    hcol: HCOL[L.hc],
    eye: EYES[L.eye],
    face: L.face,
    hat: L.hat,
    top: L.top,
    shirt: f[1],
    det: f[3],
    cost: L.cost,
    low: L.low,
    pants: q[2],
    detb: q[3],
    shoe: L.shoe,
    sapato: SAPC[L.sc],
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
