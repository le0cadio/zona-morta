// ---------- mundo 3: a terra dos dragões ----------
// Fases 17 a 24. Mesmos construtores de mapa do mundo 1, com céu, cores e ninhos próprios.
// Cada linha: cenário de base, nome, céu alto, horizonte, névoa, sol, chão, chão 2, pedra, cor do portal, alcance
const TERRAS = [
  ['selva', 'Ninho Velho', '#2f7fb0', '#ffd08a', '#d8c48a', '#fff0c8', '#7f9a4a', '#6a8340', '#8a7a5e', '#ff9a3a', 104],
  [
    'deserto',
    'Dunas de Escama',
    '#7a4a86',
    '#ffb066',
    '#e8a878',
    '#ffe0b8',
    '#d98f5a',
    '#c27a48',
    '#a85a3e',
    '#ffcf5a',
    118,
  ],
  [
    'pantano',
    'Brejo do Bafo',
    '#24483a',
    '#b8d86a',
    '#7a9a58',
    '#eaffb8',
    '#4f6a34',
    '#3f562c',
    '#566a48',
    '#9be34a',
    72,
  ],
  ['neve', 'Pico Gelado', '#28508a', '#c8f0ff', '#a8d0e8', '#e8fbff', '#dcecf6', '#b8d4e6', '#7a98b0', '#7fe0ff', 98],
  [
    'cidade',
    'Ruínas do Trovão',
    '#1e2a52',
    '#b88aff',
    '#6a649a',
    '#e0d4ff',
    '#5c5a72',
    '#4c4a62',
    '#4a4660',
    '#ffe04a',
    96,
  ],
  [
    'vulcao',
    'Garganta de Magma',
    '#3a0f14',
    '#ff7a2e',
    '#8a3a24',
    '#ffd0a0',
    '#4a2f2c',
    '#3a2422',
    '#2c1e20',
    '#ff5a1e',
    92,
  ],
  [
    'selva',
    'Vale das Duas Sombras',
    '#4a1f5a',
    '#ff8ab0',
    '#a8607e',
    '#ffd8e8',
    '#6a5a72',
    '#584860',
    '#5e4a68',
    '#ff6ab0',
    90,
  ],
  [
    'vulcao',
    'Trono do Rei',
    '#5a0a0a',
    '#ffc24a',
    '#a84a1e',
    '#fff0c0',
    '#5e2a1c',
    '#4a1f16',
    '#3a1a16',
    '#ffd23a',
    104,
  ],
];
const terras = new Map();
function terraDe(b) {
  if (!terras.has(b)) {
    const [id, n, sky, hor, fog, sun, ground, ground2, rock, c, far] = TERRAS[b - 1],
      base = BIOMES.find(q => q.id === id);
    terras.set(b, { ...base, n, clan: 'Caçadores', sky, hor, fog, sun, ground, ground2, rock, c, far, d3: b });
  }
  return terras.get(b);
}
const MODOS3 = ['normal', 'tempo', 'normal', 'normal', 'tempo', 'normal', 'furtivo', 'normal'];

// dragões que só passam voando lá no alto
function bandoNoCeu(W, n, R) {
  const cores = Object.values(DRAGOES);
  for (let i = 0; i < n; i++) {
    const g = corpoDragao(cores[(i * 3 + 1) % cores.length]),
      u = g.userData,
      r = R * (0.55 + 0.45 * ((i + 1) / n)),
      h = 26 + i * 5,
      f = i * 2.1,
      v = (i % 2 ? -1 : 1) * (0.1 + 0.02 * i);
    g.scale.setScalar(1.5);
    W.g.add(g);
    W.tick.push(t => {
      const a = f + t * v;
      g.position.set(Math.cos(a) * r, h + Math.sin(t * 0.5 + i) * 3, Math.sin(a) * r);
      g.rotation.y = v > 0 ? Math.PI - a : -a;
      bateAsa(u, t * 5 + i, 0.55);
    });
  }
}
// ninhos de galhos com ovos e ossos gigantes. Só enfeite: não atrapalham o caminho
function ninhos(W, bm) {
  const B = new Bld(false),
    cs = ['#ffd9a0', '#ffb0a0', '#b8e8d0', '#d0c0ff'];
  for (const c of shuffle(W.spawns.slice()).slice(0, 7)) {
    const [x, z] = spot(W, c[0], c[1], 7);
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * 6.283;
      B.add(
        G.box,
        x + Math.cos(a) * 1.5,
        0.14,
        z + Math.sin(a) * 1.5,
        1.2,
        0.2,
        0.2,
        k % 2 ? '#7a5230' : '#5e3f24',
        0,
        -a + 1.3,
        rnd(-0.2, 0.2),
      );
    }
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + rnd(1);
      B.add(G.ball, x + Math.cos(a) * 0.55, 0.36, z + Math.sin(a) * 0.55, 0.55, 0.78, 0.55, pick(cs), 0, 0, 0);
    }
  }
  for (const c of shuffle(W.spawns.slice()).slice(0, 4)) {
    const [x, z] = spot(W, c[0], c[1], 9),
      a = rnd(6.283);
    for (let k = 0; k < 5; k++)
      for (const s of [-1, 1])
        B.add(
          G.cone,
          x + Math.sin(a) * (k - 2) * 1.2 + Math.cos(a) * s * 1.5,
          1.2,
          z + Math.cos(a) * (k - 2) * 1.2 - Math.sin(a) * s * 1.5,
          0.32,
          2.9 - Math.abs(k - 2) * 0.4,
          0.32,
          bm.id === 'neve' ? '#b8c4cc' : '#efe6cc',
          0,
          a,
          s * 0.35,
        );
  }
  W.g.add(B.mesh(false));
}
function genDragoes(n, bm) {
  const W = genOutdoor(n, bm);
  ninhos(W, bm);
  bandoNoCeu(W, 2, 74);
  W.d3 = 1;
  return W;
}

// ---------- passagem ----------
// O último chefe do mundo 2 abre um portal. Quem passa guarda o saque e chega à ilha dos dragões.
const ehPortal3 = n => n === 2 * FASES_M;
function passaPortal() {
  for (const l of loot.slice()) if (!l.gone && l.k !== 'vest') take(l);
  soltar();
  if (P.ride != null) rideOff();
  vence();
  bank(1);
  const chegou = S.max > 2 * FASES_M;
  if (chegou) S.mundo = 3;
  store.save();
  run = null;
  lobby();
  clarao2();
  rugido(0.8);
  if (chegou) {
    toast('Mundo 3: Dragões');
    tip('No ar, só tiro machuca. Quando ele pousa, só golpe de perto.');
  } else tip('Você viu o portal dos dragões. Vença a fase 16 no seu jogo para passar.');
}
