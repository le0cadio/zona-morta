function portal(W, x, z, col, txt, sub, ry = 0) {
  const g = new T3.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  for (const s of [-1, 1]) {
    part(g, G.box, '#e9e1cf', s * 1.5, 1.5, 0, 0.6, 3, 0.7);
    part(g, G.box, col, s * 1.5, 0.25, 0, 0.8, 0.5, 0.9);
  }
  part(g, G.box, '#e9e1cf', 0, 3.2, 0, 4, 0.6, 0.8);
  part(g, G.box, col, 0, 3.6, 0, 3.2, 0.25, 0.7);
  const p = new T3.Mesh(new T3.PlaneGeometry(2.5, 2.9), glow(col, 0.75));
  p.position.y = 1.5;
  g.add(p);
  W.tick.push(t => {
    p.scale.x = 1 + Math.sin(t * 3) * 0.03;
  });
  if (txt) {
    const l = label(txt, '#0d3038', sub);
    l.position.y = 5;
    g.add(l);
  }
  W.g.add(g);
  return g;
}

// um portal só na ilha: nele se escolhe o mundo
const PORTAL_M = [9, 38],
  MUNDO_N = ['', 'O lado de cima', 'O Avesso', 'Dragões'],
  MUNDO_C = ['', '#48d6ea', '#ff4fd8', '#ffb02e'],
  abriuMundo = m => m <= mundoDe(S.max);
function portalMundos() {
  const d = m => {
    const feitas = clamp(S.max - 1 - (m - 1) * FASES_M, 0, FASES_M);
    if (!abriuMundo(m)) return 'Vença as 8 fases do mundo ' + (m - 1);
    return feitas >= FASES_M ? 'Completo' : feitas + ' de ' + FASES_M + ' fases vencidas';
  };
  panel(
    'Para qual mundo?',
    `<div class="mundos">${[1, 2, 3]
      .map(
        m =>
          `<button data-a="mundo${m}" style="--c:${MUNDO_C[m]}"${abriuMundo(m) && m !== S.mundo ? '' : ' disabled'} class="${abriuMundo(m) ? '' : 'preso'}"><i></i><b>Mundo ${m}</b><span>${MUNDO_N[m]}</span><small>${m === S.mundo ? 'Você está aqui' : d(m)}</small></button>`,
      )
      .join('')}</div><div class="acts"><button data-a="fechar">Ficar aqui</button></div>`,
    true,
    'mundos',
  );
}
// a mesma ilha nos três mundos; no segundo, com as cores viradas e a cidade no céu
function genLobby() {
  if (S.mundo === 3) {
    const w = genIlha();
    bandoNoCeu(w, 4, 92);
    w.d3 = 1;
    return w;
  }
  if (S.mundo !== 2) return genIlha();
  const w = comTinta(genIlha);
  ceuInvertido(w, 105);
  w.inv = 1;
  return w;
}
function genIlha() {
  const RZ = 74,
    W = newWorld('lobby', RZ, RZ + 20),
    B = W.B,
    bm = { id: 'lobby', wall: '#f1e2c0', roof: '#d8613c', rock: '#b8a88d', c: '#2f9aa0' };
  W.rad = RZ - 3;
  clouds(W, 220);
  B.add(G.cyl, 0, -2.52, 0, 2, 5, 2, '#8fbf5c');
  const isl = new T3.Mesh(flat(new T3.CylinderGeometry(RZ + 1, RZ - 7, 5, 48)), mat('#86b957'));
  isl.position.y = -2.5;
  isl.receiveShadow = true;
  W.g.add(isl);
  const bch = new T3.Mesh(flat(new T3.CylinderGeometry(RZ + 7, RZ + 12, 1.6, 48)), mat('#efd9a3'));
  bch.position.y = -2.6;
  bch.receiveShadow = true;
  W.g.add(bch);
  const disc = (r, y, c) => {
    const m = new T3.Mesh(flat(new T3.CylinderGeometry(r, r, 0.06, 40)), mat(c));
    m.position.y = y;
    m.receiveShadow = true;
    W.g.add(m);
  };
  disc(17, 0.01, '#dcc387');
  disc(15.6, 0.035, '#efd9a3');
  disc(8, 0.06, '#e0c281');
  const seaM = new T3.MeshPhongMaterial({ color: '#25a0b4', specular: '#cfefff', shininess: 70, flatShading: true }),
    sT = { value: 0 };
  seaM.onBeforeCompile = s => {
    s.uniforms.uT = sT;
    s.vertexShader =
      'uniform float uT;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        'vec3 transformed=position;transformed.z+=sin(position.x*.13+uT)*.5+cos(position.y*.17+uT*.8)*.5+sin((position.x+position.y)*.3+uT*1.6)*.16;',
      );
  };
  const sea = new T3.Mesh(new T3.PlaneGeometry(620, 620, 90, 90), seaM);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -3.1;
  W.g.add(sea);
  W.tick.push(t => (sT.value = t));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.28 + 0.3;
    B.add(
      G.cone,
      Math.cos(a) * 190,
      2,
      Math.sin(a) * 190,
      rnd(32, 60),
      rnd(22, 46),
      rnd(32, 60),
      pick(['#7fae8a', '#d9b06a', '#a8c4d8']),
      0,
      i,
    );
  }
  // fonte com cristal
  B.add(G.cyl, 0, 0.35, 0, 6, 0.7, 6, '#e9e1cf');
  B.add(G.cyl, 0, 0.74, 0, 5.1, 0.06, 5.1, '#46c2d3');
  B.add(G.cyl, 0, 0.8, 0, 2.2, 1.2, 2.2, '#d9ceb4');
  B.add(G.cyl, 0, 1.42, 0, 2.9, 0.2, 2.9, '#e9e1cf');
  B.box(0, 1.5, 0, 1, 1.8, 1, '#d9ceb4');
  solid(W, 0, 0, 0, 4.4, 0.7, 5.8);
  solid(W, 0, 0, 0, 5.8, 0.7, 4.4);
  solid(W, 0, 0, 0, 2, 3.3, 2);
  const cr = part(W.g, G.rock, '#ff6a3d', 0, 4.6, 0, 1.9, 2.8, 1.9);
  W.tick.push(t => {
    cr.rotation.y = t * 0.6;
    cr.position.y = 4.6 + Math.sin(t * 1.3) * 0.18;
  });
  const path = (x, z, s = 16) => {
    const l = Math.hypot(x, z),
      m = (l + s) / 2;
    B.box((x / l) * m, -0.05, (z / l) * m, 3.4, 0.1, l - s, '#e3cb92', Math.atan2(x, z));
  };
  const m2 = S.mundo === 2,
    base = (S.mundo - 1) * FASES_M,
    L = S.mundo === 3 ? TERRAS.map((_, i) => terraDe(i + 1)) : BIOMES;
  L.forEach((b, i) => {
    const a = -1.08 + (i * 2.16) / (L.length - 1),
      x = Math.sin(a) * 39,
      z = -Math.cos(a) * 39;
    let n = 0;
    for (let p = base + 1; p <= Math.min(S.max, S.mundo === MUNDOS ? 9999 : base + FASES_M); p++)
      if ((baseDe(p) - 1) % L.length === i) n = p;
    const nb = m2 ? inverte(b) : b;
    path(x, z);
    portal(
      W,
      x,
      z,
      n ? nb.c : '#8b979a',
      nb.n,
      n ? 'Fase ' + baseDe(n) + (n > MUNDOS * FASES_M ? '+' : '') : 'Bloqueado',
      -a,
    );
    B.add(G.cyl, x, 0.04, z, 7, 0.1, 7, '#d9ceb4');
    W.uses.push({
      x: x - Math.sin(a) * 0.8,
      z: z + Math.cos(a) * 0.8,
      r: 3,
      t: n ? 'Entrar: ' + nb.n + ', ' + nomeFase(n).toLowerCase() : 'Vença a fase ' + i + ' para abrir',
      go: n ? 'fase' : '',
      n,
    });
  });
  const stall = (x, z, ry, col, t, npc, go) => {
    path(x, z);
    const g = new T3.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    part(g, G.bev, '#a87442', 0, 0.55, 0, 5, 1.1, 1);
    for (let i = 0; i < 5; i++) part(g, G.box, i % 2 ? '#96653a' : '#b67f4c', -2 + i, 0.55, -0.51, 0.94, 0.96, 0.04);
    part(g, G.bev, '#c98f55', 0, 1.14, 0, 5.3, 0.14, 1.3);
    for (const s of [-1, 1]) for (const q of [0, 2.2]) part(g, G.bev, '#7a5230', s * 2.5, 1.7, q - 0.2, 0.2, 3.4, 0.2);
    for (let i = 0; i < 8; i++)
      part(g, G.box, i % 2 ? '#fff6e4' : col, -2.45 + i * 0.7, 3.5, 0.7, 0.7, 0.12, 3.3, [0.16, 0, 0]);
    part(g, G.bev, '#8a5c2e', 0, 1.2, 2.2, 5, 2.4, 0.12);
    bake(g, true);
    const c = buildChar(npc);
    c.position.set(0, 0, 1.2);
    g.add(c);
    W.tick.push(t => animChar(c, 0, 0.016, false, Math.sin(t * 1.5) * 0.08));
    const l = label(t);
    l.position.y = 4.9;
    g.add(l);
    W.g.add(g);
    const h = Math.abs(Math.cos(ry)) > 0.7;
    solid(W, x + Math.sin(ry) * 0.8, 0, z + Math.cos(ry) * 0.8, h ? 5.2 : 3, 1.3, h ? 3 : 5.2);
    W.uses.push({ x: x - Math.sin(ry) * 1.7, z: z - Math.cos(ry) * 1.7, r: 3, t: 'Abrir ' + t.toLowerCase(), go });
    return g;
  };
  const N = (s, h, sh, d, hat, corpo = 'm') => ({
    corpo,
    skin: SKINS[s],
    hair: h,
    hcol: HCOL[1],
    hat,
    shirt: sh,
    pants: '#3b3430',
    det: d,
    bag: 0,
  });
  const ar = stall(
    -28,
    4,
    -Math.PI / 2,
    '#d8482f',
    'Inventário',
    N(3, 'careca', '#d8482f', '#f1c550', 'nenhum'),
    'inv',
  );
  ['akm', 'doze', 'winchester'].forEach((k, i) => {
    const q = buildGun(k, 2);
    q.position.set(-1.5 + i * 1.5, 1.28, 0);
    q.rotation.set(0, 0.5, Math.PI / 2);
    ar.add(q);
  });
  ['espada', 'machado', 'martelo'].forEach((k, i) => {
    const q = buildGun(k, 1);
    q.position.set(-1.5 + i * 1.5, 1.7, 2.08);
    ar.add(q);
  });
  stall(28, 4, Math.PI / 2, '#1a8a94', 'Loja', N(1, 'longo', '#1a8a94', '#ffffff', 'bone'), 'loja');
  stall(-16, 29, 0, '#e8a02c', 'Vestiário', N(4, 'moicano', '#e8a02c', '#3b3430', 'nenhum'), 'vest');
  stall(16, 29, 0, '#5f8f3e', 'Treinamento', N(2, 'curto', '#5f8f3e', '#f1c550', 'capacete'), 'treino');
  for (const [x, z, d] of [
    [-34, 19, 3],
    [34, 19, 2],
    [-39, -6, 3],
    [39, -6, 2],
    [-30, 46, 3],
    [30, 46, 2],
    [-52, -22, 3],
    [52, -22, 2],
    [-14, 52, 3],
    [14, 52, 2],
  ])
    house(W, x, z, bm, { chest: false, deco: 1, door: d });
  // portal dos mundos: um cristal para cada um, apagado enquanto está fechado
  {
    const [x, z] = PORTAL_M,
      g = portal(W, x, z, MUNDO_C[S.mundo], 'Portal dos mundos', 'Mundo ' + S.mundo + ': ' + MUNDO_N[S.mundo]);
    B.add(G.cyl, x, 0.05, z, 8, 0.12, 8, '#d9ceb4');
    [1, 2, 3].forEach(m => {
      const c = part(g, G.rock, abriuMundo(m) ? glow(MUNDO_C[m]) : '#5a6b6e', 0, 0, 0, 0.5, 0.8, 0.5);
      W.tick.push(t => {
        const a = t * 0.5 + m * 2.094;
        c.position.set(Math.cos(a) * 3.3, 2.2 + Math.sin(t * 1.4 + m) * 0.3, Math.sin(a) * 3.3);
        c.rotation.y = t;
      });
    });
    W.uses.push({ x, z: z - 0.8, r: 3.2, t: 'Escolher o mundo', go: 'mundos' });
  }
  // píer, barcos, postes, bancos
  for (let i = 0; i < 17; i++) B.box(0, -0.16, RZ - 2 + i * 1.05, 3.4, 0.18, 0.95, i % 2 ? '#a87442' : '#96653a');
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1]) B.add(G.cyl, s * 1.7, -1.6, RZ + i * 3.6, 0.3, 4.4, 0.3, '#7a5230');
  path(0, RZ - 2, 16);
  // pesca no fim do píer
  W.pier = RZ + 14;
  const bob = new T3.Group();
  part(bob, G.ball, '#ff4a3a', 0, 0.12, 0, 0.34, 0.34, 0.34);
  part(bob, G.ball, '#ffffff', 0, -0.04, 0, 0.35, 0.26, 0.35);
  bob.position.set(0, -2.4, RZ + 18);
  bob.visible = false;
  W.g.add(bob);
  W.bob = bob;
  const fl = label('Pesca', '#1a8a94');
  fl.position.set(0, 3.4, RZ + 13);
  W.g.add(fl);
  B.box(1.3, 0.02, RZ + 13.2, 0.7, 0.5, 0.5, '#8a5c2e');
  W.uses.push({ x: 0, z: RZ + 13, r: 2.6, t: 'Pescar', go: 'fish' });
  // torre de escalada
  const TX = 57,
    TZ = 13;
  path(TX - 6, TZ - 1);
  B.box(TX, 0, TZ, 3.4, 14.6, 3.4, '#d9ceb4');
  for (let y = 2; y < 14; y += 3) B.box(TX, y, TZ, 3.7, 0.4, 3.7, '#d8613c');
  solid(W, TX, 0, TZ, 3.4, 14.6, 3.4);
  W.park = [];
  for (let i = 0; i < 17; i++) {
    const a = Math.PI + 0.25 + i * 0.6,
      x = TX + Math.cos(a) * 7,
      z = TZ + Math.sin(a) * 7,
      y = 0.35 + i * 0.8,
      s = i % 5 === 4 ? 2.6 : 1.9;
    B.box(x, y, z, s, 0.35, s, ['#ff6a3d', '#2f9aa0', '#ffc02e'][i % 3]);
    B.add(G.cyl, x, y / 2, z, 0.18, y, 0.18, '#7a5230');
    solid(W, x, y, z, s, 0.35, s);
    W.park.push([x, y + 0.35, z]);
  }
  {
    const a = Math.PI + 0.25 + 16 * 0.6,
      x = TX + Math.cos(a) * 3.6,
      z = TZ + Math.sin(a) * 3.6;
    B.box(x, 13.75, z, 2.8, 0.35, 2.8, '#e9e1cf');
    solid(W, x, 13.75, z, 2.8, 0.35, 2.8);
    B.box(TX, 14.6, TZ, 4.4, 0.3, 4.4, '#e9e1cf');
    solid(W, TX, 14.6, TZ, 4.4, 0.3, 4.4);
    W.park.push([x, 14.1, z], [TX, 14.9, TZ]);
    part(W.g, G.cyl, '#7a5230', TX, 16.5, TZ, 0.12, 3.4, 0.12);
    part(W.g, G.box, '#ff6a3d', TX + 0.75, 17.6, TZ, 1.4, 0.9, 0.06);
  }
  const pl = label('Escalada', '#2f9aa0', S.park ? 'Recorde: ' + S.park.toFixed(1) + 's' : 'Suba até a bandeira');
  pl.position.set(TX - 9, 4.2, TZ - 1);
  W.g.add(pl);
  B.add(G.cyl, W.park[0][0] - 2.6, 0.05, W.park[0][2], 3, 0.1, 3, '#ffc02e');
  W.pad = [W.park[0][0] - 2.6, W.park[0][2]];
  // arena
  const AX = -57,
    AZ = 13;
  path(AX + 4, AZ - 1);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.283;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.38) continue;
    const x = AX + Math.cos(a) * 9.5,
      z = AZ + Math.sin(a) * 9.5;
    B.box(x, 0, z, 1, 5.2, 3.05, i % 2 ? '#e3cfa2' : '#d6bf8e', -a);
    B.box(x, 5.2, z, 1.3, 0.5, 3.1, '#c5492e', -a);
    solid(W, x, 0, z, 2, 5.6, 2);
  }
  portal(
    W,
    AX - 1,
    AZ - 4,
    '#ffb02e',
    'Duelo 1v1',
    S.ct.duelo ? 'Vitórias: ' + S.ct.duelo : 'Jogador contra jogador',
    Math.PI / 2,
  );
  W.uses.push({ x: AX + 0.2, z: AZ - 4, r: 2.6, t: 'Duelar com um amigo', go: 'duelo' });
  portal(W, AX - 1, AZ + 3.5, '#e0413a', 'Arena', S.arena ? 'Recorde: onda ' + S.arena : 'Ondas sem fim', Math.PI / 2);
  W.uses.push({ x: AX + 0.2, z: AZ + 3.5, r: 2.6, t: 'Entrar na arena', go: 'arena' });
  // cristais escondidos: os mesmos lugares, renovam todo dia
  W.crys = [
    [-39, -6, 4.6],
    [39, -6, 4.6],
    [0, -52, 0.9],
    [-60, -14, 0.9],
    [62, -8, 0.9],
    [-46, 44, 0.9],
    [46, 46, 0.9],
    [TX, TZ, 16],
    [0, RZ + 9, 0.9],
    [-22, -34, 0.9],
    [23, -34, 0.9],
    [-34, 19, 4.6],
  ].map(([x, z, y], i) => ({ x, z, y, i, m: null }));
  const got = daily('cr').ids;
  for (const c of W.crys) {
    if (got.includes(c.i)) continue;
    const m = new T3.Group();
    part(m, G.rock, '#7a5cff', 0, 0, 0, 0.55, 0.95, 0.55);
    part(m, G.rock, glow('#c9b8ff', 0.35), 0, 0, 0, 0.95, 1.4, 0.95).castShadow = false;
    m.position.set(c.x, c.y, c.z);
    W.g.add(m);
    c.m = m;
    W.tick.push(t => {
      m.rotation.y = t * 1.5;
      m.position.y = c.y + Math.sin(t * 2 + c.i) * 0.12;
    });
  }
  for (const x of [-37.4, 37.4]) {
    const s = Math.sign(x);
    for (let i = 0; i < 3; i++) {
      const cx = x + s * -4.6,
        cz = -6 + 1.3 - i * 1.2;
      for (let k = 0; k <= i; k++) addCrate(W, cx - s * 1.4, cz, k * 1.1);
    }
  }
  for (let i = 0; i < 3; i++) for (let k = 0; k <= i; k++) addCrate(W, -27.4, 20.3 - i * 1.2, k * 1.1);
  for (const [x, z, c] of [
    [6, RZ + 12, '#d8482f'],
    [-7, RZ + 9, '#1a8a94'],
  ]) {
    const b = new T3.Group();
    part(b, G.bev, c, 0, 0.4, 0, 2.4, 1, 5);
    part(b, G.bev, '#fff6e4', 0, 0.95, 0, 2.6, 0.16, 5.2);
    part(b, G.bev, '#fff6e4', 0, 1.7, 0.6, 1.5, 1.4, 1.6);
    part(b, G.box, '#7fe3f2', 0, 1.9, -0.22, 1.2, 0.6, 0.06);
    part(b, G.cyl, '#7a5230', 0, 3, -1, 0.12, 3.4, 0.12);
    bake(b);
    b.position.set(x, -2.9, z);
    W.g.add(b);
    W.tick.push(t => {
      b.position.y = -2.8 + Math.sin(t + x) * 0.2;
      b.rotation.z = Math.sin(t * 0.8 + x) * 0.05;
    });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.28 + 0.26,
      x = Math.cos(a) * 18.4,
      z = Math.sin(a) * 18.4;
    B.box(x, 0, z, 0.4, 0.3, 0.4, '#5a6468');
    B.add(G.cyl, x, 1.7, z, 0.14, 3.2, 0.14, '#3a4549');
    const m = part(W.g, G.ball, glow('#ffe9a8'), x, 3.45, z, 0.46, 0.46, 0.46);
    m.castShadow = false;
    solid(W, x, 0, z, 0.35, 3, 0.35);
    if (i % 2) {
      const q = a + 0.26,
        u = Math.cos(q) * 15,
        v = Math.sin(q) * 15;
      B.box(u, 0.4, v, 2, 0.12, 0.6, '#a87442', -q + Math.PI / 2);
      B.box(u, 0, v, 1.6, 0.4, 0.3, '#5a6468', -q + Math.PI / 2);
    }
  }
  const clear = (x, z, r) => !hits(W, x, 0.1, z, r, 2) && !W.uses.some(u => Math.hypot(u.x - x, u.z - z) < 6);
  for (let i = 0; i < 190; i++) {
    const a = rnd(6.28),
      r = rnd(22, RZ - 3),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (
      !clear(x, z, 1.2) ||
      (Math.abs(x) < 3 && z > 0) ||
      Math.hypot(x - 57, z - 13) < 14 ||
      Math.hypot(x + 57, z - 13) < 12 ||
      W.crys.some(c => Math.hypot(c.x - x, c.z - z) < 2.5)
    )
      continue;
    const s = rnd(0.9, 1.5);
    if (i % 4 < 2 && r > 30) {
      B.add(G.cyl, x, 1.6 * s, z, 0.42 * s, 3.4 * s, 0.42 * s, '#9a6b42', 0.08, 0, 0.06);
      for (let k = 0; k < 7; k++)
        B.add(
          G.bev,
          x + Math.cos(k * 0.9) * 1.15 * s,
          3.35 * s,
          z + Math.sin(k * 0.9) * 1.15 * s,
          2.3 * s,
          0.12,
          0.6 * s,
          k % 2 ? '#4f9a48' : '#62b054',
          0,
          -k * 0.9,
          -0.38,
        );
      solid(W, x, 0, z, 0.5, 3, 0.5);
    } else if (i % 4 === 2) {
      B.add(G.rock, x, 0.4, z, 1.8, 1.3, 1.6, '#b8a88d', 0, i);
      solid(W, x, 0, z, 1.2, 0.8, 1.1);
    } else
      for (let k = 0; k < 5; k++)
        B.add(
          G.ball,
          x + rnd(-0.9, 0.9),
          0.35,
          z + rnd(-0.9, 0.9),
          rnd(0.7, 1.2),
          rnd(0.7, 1),
          rnd(0.7, 1.2),
          pick(['#5f9a45', '#6faa4d', '#4f8a3f']),
          0,
          k,
        );
  }
  for (let i = 0; i < 1700; i++) {
    const a = rnd(6.28),
      r = Math.sqrt(rnd(300, (RZ - 1) * (RZ - 1))),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (
      hits(W, x, 0.02, z, 0.2, 0.3) ||
      W.houses.some(h => x > h.x0 - 0.5 && x < h.x1 + 0.5 && z > h.z0 - 0.5 && z < h.z1 + 0.5)
    )
      continue;
    const f = i % 9 === 0;
    B.add(G.tuft, x, 0.16, z, 0.16, rnd(0.3, 0.5), 0.16, pick(['#a2cf68', '#79ab4a', '#94c25c']), rnd(-0.3, 0.3), i, 0);
    if (f) B.add(G.rock, x + 0.1, 0.4, z, 0.2, 0.16, 0.2, pick(['#ff7a5a', '#ffd34a', '#ffffff', '#b98cff']));
  }
  // moradores que dão missão
  const sign = (t, c) => {
    const l = label(t, c);
    l.scale.multiplyScalar(0.42);
    l.userData.fix = 1;
    return l;
  };
  for (let i = 0; i < 3; i++) {
    const c = buildChar(
      N(
        i + 1,
        ['trancas', 'curto', 'cacheado'][i],
        ['#c98a3a', '#7a5aa8', '#3f8a5a'][i],
        '#fff6e4',
        'nenhum',
        i === 1 ? 'm' : 'f',
      ),
    );
    W.g.add(c);
    const nm = sign(nomeNpc(i), '#0d3038'),
      a1 = sign('Missão', '#ff6a3d'),
      a2 = sign('Prêmio', '#3f8a3a');
    nm.position.y = 2.25;
    a1.position.y = a2.position.y = 2.75;
    c.add(nm, a1, a2);
    const u = { x: 0, z: 0, r: 2.8, t: 'Falar com ' + nomeNpc(i), go: 'quest' + i };
    W.uses.push(u);
    let a = i * 2.1 + 0.9,
      lt = 0,
      sp = 0;
    W.tick.push(t => {
      const dt = Math.min(0.05, Math.max(0, t - lt));
      lt = t;
      const near = mode === 'lobby' && Math.hypot(P.x - u.x, P.z - u.z) < 3.6,
        R = 11.5 + i * 1.1;
      sp += ((near ? 0 : 1.5) - sp) * Math.min(1, dt * 6);
      a += (sp / R) * dt;
      u.x = Math.cos(a) * R;
      u.z = Math.sin(a) * R;
      c.position.set(u.x, 0, u.z);
      const f = near ? Math.atan2(-(P.x - u.x), -(P.z - u.z)) : Math.PI - a;
      let q = f - c.rotation.y;
      c.rotation.y += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 7);
      animChar(c, sp * 1.3, dt);
      const Q = S.qs[i];
      a1.visible = !Q || !Q.on;
      a2.visible = !!Q && !!Q.on && Q.p >= Q.n;
    });
  }
  W.start = [0, 12];
  return W;
}
