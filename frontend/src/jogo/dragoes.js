// ---------- os oito dragões do mundo 3 ----------
// Regra de todos: no ar só arma de fogo machuca; pousado, só golpe de perto.
// ar: ataques enquanto voa; chao: ataques pousado; tAr e tChao: segundos em cada lugar; q: bolas por vez
const DRAGOES = {
  brasinha: {
    n: 'Brasinha',
    c: '#f08a3a',
    c2: '#ffcf7a',
    c3: '#c8502a',
    luz: '#ffd23a',
    chifre: 1,
    esc: 0.78,
    el: 'fogo',
    hp: 470,
    dmg: 34,
    vel: 3.6,
    ar: ['bola'],
    chao: ['bafo', 'rabo'],
    q: 1,
    tAr: 12,
    tChao: 12,
    cad: 2.5,
  },
  serpe: {
    n: 'Serpe das Dunas',
    c: '#d8b070',
    c2: '#f2dcae',
    c3: '#a8643a',
    luz: '#4ae0d0',
    chifre: 2,
    esc: 0.95,
    el: 'fogo',
    hp: 540,
    dmg: 38,
    vel: 4.6,
    ar: ['rasante', 'bola'],
    chao: ['bote', 'bafo'],
    q: 1,
    tAr: 12,
    tChao: 11,
    cad: 2.3,
  },
  bafo: {
    n: 'Bafo Verde',
    c: '#5a8a3a',
    c2: '#c8d86a',
    c3: '#7a4a7a',
    luz: '#ff8a4a',
    chifre: 3,
    esc: 1,
    el: 'gas',
    hp: 590,
    dmg: 38,
    vel: 3.5,
    ar: ['bola', 'bola', 'rasante'],
    chao: ['bafo', 'rabo'],
    q: 2,
    tAr: 13,
    tChao: 11,
    cad: 2.5,
  },
  geada: {
    n: 'Geada',
    c: '#9fd4ec',
    c2: '#f2fbff',
    c3: '#4a7ab8',
    luz: '#3a6aff',
    chifre: 2,
    esc: 1,
    el: 'gelo',
    hp: 620,
    dmg: 40,
    vel: 4,
    ar: ['bola', 'rasante'],
    chao: ['rabo', 'bafo', 'bote'],
    q: 2,
    tAr: 13,
    tChao: 10,
    cad: 2.3,
  },
  trovoada: {
    n: 'Trovoada',
    c: '#5a4a9a',
    c2: '#ffe04a',
    c3: '#8a7ad8',
    luz: '#fff27a',
    chifre: 3,
    esc: 1.05,
    el: 'raio',
    hp: 650,
    dmg: 42,
    vel: 4.6,
    ar: ['raio', 'rasante', 'raio'],
    chao: ['bote', 'bafo', 'rabo'],
    q: 3,
    tAr: 13,
    tChao: 10,
    cad: 2.1,
  },
  magmar: {
    n: 'Dente de Magma',
    c: '#5a3230',
    c2: '#ff6a1e',
    c3: '#c83a1a',
    luz: '#ffb03a',
    chifre: 1,
    esc: 1.15,
    el: 'lava',
    hp: 720,
    dmg: 44,
    vel: 3.5,
    ar: ['bola', 'chuva'],
    chao: ['rabo', 'bafo', 'rabo'],
    q: 2,
    tAr: 13,
    tChao: 11,
    cad: 2.3,
  },
  gemeos: {
    n: 'Duas-Cabeças',
    c: '#b0487a',
    c2: '#ffd0e0',
    c3: '#5a2a7a',
    luz: '#8affd0',
    chifre: 2,
    esc: 1.1,
    cabecas: 2,
    el: 'fogo',
    hp: 740,
    dmg: 44,
    vel: 4.2,
    ar: ['bola', 'rasante', 'bola'],
    chao: ['bafo', 'bote', 'rabo'],
    q: 4,
    tAr: 13,
    tChao: 11,
    cad: 2.3,
  },
  rei: {
    n: 'Rei das Chamas',
    c: '#a81e24',
    c2: '#ffd23a',
    c3: '#e0662a',
    luz: '#ffffff',
    chifre: 4,
    esc: 1.3,
    el: 'fogo',
    hp: 860,
    dmg: 46,
    vel: 4.4,
    ar: ['bola', 'rasante', 'raio', 'chuva'],
    chao: ['bafo', 'rabo', 'bote'],
    q: 3,
    tAr: 14,
    tChao: 11,
    cad: 2,
  },
};
const BOSS3 = Object.keys(DRAGOES),
  ELEM = {
    fogo: ['#ff8a2a', '#ffd23a'],
    gas: ['#9be34a', '#d8ff7a'],
    gelo: ['#8fdcff', '#ffffff'],
    raio: ['#ffe04a', '#c8b0ff'],
    lava: ['#ff5a1e', '#ffb03a'],
  },
  ELEMS = Object.keys(ELEM);
const ehDragao = e => Object.hasOwn(DRAGOES, e.ty),
  noAr = e => e.y > 1.5;
for (const [k, d] of Object.entries(DRAGOES)) {
  const s = d.esc;
  TITAS[k] = {
    n: d.n,
    dica: 'No ar, atire. Quando ele pousar, bata de perto: cada um só funciona na sua hora.',
    vel: d.vel,
    golpes: d.chao,
    hb: [
      [0, 1.6, 1.3],
      [2.3, 2.9, 0.85, 1],
      [-1.8, 1.5, 0.85],
    ].map(([f, y, r, h]) => [f * s, y * s, r * s, h]),
  };
  ETY[k] = { hp: d.hp, sp: 5, r: 200, want: 0, k: '', rate: 1, dmg: d.dmg, sv: 190 };
  CORPOS[k] = () => corpoDragao(d);
}
function rugido(f = 1) {
  snd.tone(190 * f, 60 * f, 1.3, 0.28, 'sawtooth');
  snd.tone(240 * f, 85 * f, 1, 0.14, 'square');
  snd.noise(1, 500, 0.3);
}

// ---------- corpo ----------
function corpoDragao(o) {
  const { c, c2, c3, luz } = o,
    b = G.box,
    duas = o.cabecas === 2,
    g = quadrupede2({
      c,
      c2: c3,
      l: 2.7,
      w: 1.25,
      h: 1.25,
      pares: 2,
      cauda: 7,
      rc: 0.62,
      espinho: 1,
      extra(H, boca) {
        part(H, b, c, 0, 1.85, 0, 1.35, 1.15, 2.9);
        part(H, b, c2, 0, 1.32, -0.05, 1, 0.3, 2.7);
        for (let i = 0; i < 5; i++)
          part(H, G.cone, c3, 0, 2.62, -1.1 + i * 0.58, 0.3, 0.62 - Math.abs(i - 2) * 0.07, 0.34);
        for (const x of duas ? [-0.62, 0.62] : [0]) {
          const r = x * 0.35;
          for (let i = 0; i < 4; i++) {
            const k = 0.78 - i * 0.07;
            part(H, b, c, x * (0.4 + i * 0.28), 2.1 + i * 0.27, -1.45 - i * 0.34, k, k, 0.55, [0.4, 0, 0]);
            part(H, b, c2, x * (0.4 + i * 0.28), 1.86 + i * 0.27, -1.62 - i * 0.34, k * 0.7, 0.3, 0.5, [0.4, 0, 0]);
          }
          const X = x * 1.3,
            p = (gr, geo, cor, dx, y, z, w, h, l, rot) =>
              part(gr, geo, cor, X + dx * Math.cos(r), y, z + dx * Math.sin(r), w, h, l, rot);
          p(H, b, c, 0, 3.15, -2.75, 0.98, 0.72, 0.95);
          p(H, b, c, 0, 3.06, -3.4, 0.68, 0.42, 0.75);
          p(H, b, c3, 0, 3.55, -2.7, 0.5, 0.14, 0.8);
          p(boca, b, c2, 0, 2.76, -3.2, 0.6, 0.18, 1.05);
          for (const s of [-1, 1]) {
            p(H, G.ball, glow(luz), s * 0.42, 3.3, -3.12, 0.2, 0.24, 0.2);
            p(H, b, c3, s * 0.42, 3.5, -3.05, 0.34, 0.1, 0.4, [0, 0, s * -0.25]);
            p(H, G.ball, '#2a1512', s * 0.17, 3.2, -3.79, 0.09, 0.09, 0.09);
            for (let i = 0; i < 3; i++)
              p(H, G.cone, '#ffffff', s * 0.27, 2.8, -3.05 - i * 0.28, 0.1, 0.22, 0.1, [Math.PI, 0, 0]);
            // quatro jeitos de chifre, para cada um ter a sua sombra
            if (o.chifre === 1) p(H, G.cone, c2, s * 0.34, 3.78, -2.45, 0.2, 0.6, 0.2, [0.5, 0, 0]);
            if (o.chifre >= 2) p(H, G.cone, c2, s * 0.36, 3.8, -2.25, 0.24, 1.25, 0.24, [1.05, 0, s * -0.2]);
            if (o.chifre === 3) p(H, b, c3, s * 0.62, 3.2, -2.45, 0.5, 0.75, 0.08, [0, s * 0.5, 0]);
            if (o.chifre === 4) {
              p(H, G.cone, c2, s * 0.6, 3.6, -2.4, 0.2, 0.95, 0.2, [0.7, 0, s * -0.9]);
              p(H, G.cone, c2, s * 0.12, 3.95, -2.75, 0.18, 0.7, 0.18, [0.1, 0, 0]);
            }
          }
        }
      },
    }),
    u = g.userData;
  u.ponta = [];
  u.asa = [-1, 1].map(s => {
    const a = new T3.Group(),
      q = new T3.Group();
    a.position.set(s * 0.6, 2.35, -0.5);
    part(a, b, c, s * 1.15, 0.06, -0.1, 2.4, 0.22, 0.26);
    for (let i = 0; i < 3; i++)
      part(a, b, i % 2 ? c2 : c3, s * (0.4 + i * 0.78), 0, 0.95 - i * 0.04, 0.8, 0.05, 2 + i * 0.16);
    q.position.set(s * 2.3, 0.05, 0);
    part(q, b, c, s * 1.1, 0, -0.12, 2.3, 0.16, 0.2);
    for (let i = 0; i < 3; i++)
      part(q, b, i % 2 ? c3 : c2, s * (0.36 + i * 0.72), -0.02, 0.9 - i * 0.24, 0.74, 0.05, 2.1 - i * 0.55);
    part(q, G.cone, c2, 0, 0.1, -0.4, 0.2, 0.6, 0.2, [-1.4, 0, 0]);
    a.add(bake(q));
    u.H.add(bake(a));
    u.ponta.push(q);
    return a;
  });
  u.esc = o.esc;
  g.scale.setScalar(o.esc);
  return g;
}
// bake junta só as peças soltas; a ponta continua se mexendo sozinha
function bateAsa(u, f, k) {
  const a = Math.sin(f) * k + 0.1,
    p = Math.sin(f - 0.9) * k * 0.8;
  u.asa[0].rotation.z = -a;
  u.asa[1].rotation.z = a;
  u.ponta[0].rotation.z = -p;
  u.ponta[1].rotation.z = p;
}
function animDragao(e, dt) {
  const u = e.g.userData,
    ar = noAr(e);
  // cada aparelho avisa a troca: é o que decide qual arma usar
  if (e === boss && u.ar !== undefined && u.ar !== ar && e.ks !== 'salto')
    tip(ar ? 'Ele voou: atire!' : 'Ele pousou! Pegue a arma de perto e bata!');
  u.ar = ar;
  if (ar) {
    u.bt = (u.bt || 0) + dt * (e.ks === 'rasante' ? 3 : 8.5);
    bateAsa(u, u.bt, e.ks === 'rasante' ? 0.16 : 0.62);
    for (const l of u.leg) l.rotation.x = mix(l.rotation.x, 0.9, Math.min(1, dt * 6));
  } else {
    // pousado, recolhe as asas
    const K = Math.min(1, dt * 7);
    for (const [i, s] of [-1, 1].entries()) {
      u.asa[i].rotation.z = mix(u.asa[i].rotation.z, s * (e.ks === 'tonto' ? 0.15 : 0.95), K);
      u.ponta[i].rotation.z = mix(u.ponta[i].rotation.z, s * (e.ks === 'tonto' ? 0.1 : -2.1), K);
    }
  }
}

// ---------- dano: cada arma na sua hora ----------
function danoDragao(e, d, cab, perto) {
  if (noAr(e) === !!perto) return 0;
  return d * (e.ks === 'tonto' ? 1.5 : 1) * (perto ? 1.35 : cab ? 0.85 : 0.72);
}
function dragaoBloqueia(e, perto) {
  snd.tone(1500, 700, 0.06, 0.05);
  burst(e.x, e.y + 1.6, e.z, '#ffe9a0', 3, 3, 0.07);
  if (time < (P.tipB || 0)) return;
  P.tipB = time + 4;
  tip(perto ? 'No ar, só tiro machuca!' : 'Ele pousou: agora só golpe de perto machuca!');
}

// ---------- ataques, iguais em todos os aparelhos ----------
const LEQUE = 9,
  ABRE = 0.5;
let sopros = [];
function limpaDragoes() {
  for (const q of sopros) for (const m of q.ms) scene.remove(m);
  sopros = [];
}
const disco = (x, z, r, cor, o = 0.42) => {
  const m = new T3.Mesh(G.disc, glow(cor, o));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.09, z);
  m.scale.setScalar(r);
  scene.add(m);
  return m;
};
const tetoEm = (x, z) => W.houses.find(h => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1);
// k: 0 bola de fogo, 1 bafo em leque, 2 raio. a: destino ou direção
function soltaSopro(q) {
  const cor = ELEM[q.el];
  q.ms = [];
  q.ok = 0;
  if (q.k === 0) {
    const m = new T3.Mesh(G.ball, glow(cor[1]));
    m.scale.setScalar(1);
    m.position.set(q.x, q.y, q.z);
    scene.add(m);
    q.ms.push(m);
    if (!q.h && !tetoEm(q.a, q.b)) q.ms.push(disco(q.a, q.b, 2.3, '#ff3a2a'));
    q.T = q.t = q.h ? 0.95 : 1.25;
  } else if (q.k === 1) {
    const m = new T3.Mesh(new T3.CircleGeometry(LEQUE, 14, Math.PI / 2 - ABRE, ABRE * 2), glow('#ff3a2a', 0.38));
    m.rotation.set(-Math.PI / 2, 0, q.a);
    m.position.set(q.x, 0.1, q.z);
    scene.add(m);
    q.ms.push(m);
    q.t = 1.75;
  } else {
    q.ms.push(disco(q.x, q.z, 2.1, cor[0], 0.5));
    q.t = 1;
  }
  sopros.push(q);
}
const queimaP = (q, k = 1) => hurtP(q.d * k, q.x, q.z, q.src);
function rastro(x, z, el, d) {
  if (el === 'gas') acido(x, z, d * 0.5, 2, 5);
  else if (el === 'lava') (W.lava || []).length < 10 ? pocaLava(x, z, 1.7) : addFire(x, z, 2.2, 1.3);
  else if (el === 'gelo') teia(x, z);
  else if (el === 'fogo') addFire(x, z, 2.2, 1.3);
}
function updDragoesFx(dt) {
  for (const q of sopros) {
    q.t -= dt;
    const cor = ELEM[q.el];
    if (q.k === 0) {
      const k = clamp(1 - q.t / q.T, 0, 1),
        m = q.ms[0];
      m.position.set(mix(q.x, q.a, k), mix(q.y, q.h || 0.3, q.h ? k : k * k), mix(q.z, q.b, k));
      if (RND() < dt * 40) burst(m.position.x, m.position.y, m.position.z, cor[0], 1, 1.2, 0.26);
      if (q.t <= 0 && q.h) {
        // tiro contra quem voa: estoura no ar, na altura mirada
        for (const c of cor) burst(q.a, q.h, q.b, c, 12, 6, 0.3);
        snd.play('boom');
        if (Math.hypot(P.x - q.a, P.y + 0.8 - q.h, P.z - q.b) < 2.7) hurtP(q.d, q.a, q.b, q.src);
      } else if (q.t <= 0) {
        burst(q.a, 0.5, q.b, cor[0], 14, 6, 0.3);
        burst(q.a, 0.5, q.b, cor[1], 8, 4, 0.22);
        snd.play('boom');
        if (!tetoEm(q.a, q.b)) {
          if (Math.hypot(P.x - q.a, P.z - q.b) < 2.3 && P.y < 2.2) hurtP(q.d, q.a, q.b, q.src);
          rastro(q.a, q.b, q.el, q.d);
        }
      }
    } else if (q.k === 1) {
      // mostra o leque por um instante antes de queimar
      if (q.t < 1) {
        q.ms[0].material.opacity = 0.16;
        for (let i = 0; i < 3; i++) {
          const l = rnd(1, LEQUE),
            a = q.a + rnd(-ABRE, ABRE);
          if (RND() < dt * 60) burst(q.x - Math.sin(a) * l, 0.9, q.z - Math.cos(a) * l, cor[i % 2], 1, 2.2, 0.42);
        }
        if (time > q.ok) {
          const dx = P.x - q.x,
            dz = P.z - q.z,
            l = Math.hypot(dx, dz) || 1,
            a = Math.atan2(-dx, -dz) - q.a;
          if (
            l < LEQUE &&
            Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < ABRE &&
            P.y < 2.6 &&
            !ray(W, q.x, 1.3, q.z, dx / l, 0, dz / l, l - 0.3).hit
          ) {
            q.ok = time + 0.4;
            queimaP(q, 0.5);
          }
          if (!q.som) {
            q.som = 1;
            snd.noise(0.9, 700, 0.35);
          }
        }
      }
    } else if (q.t <= 0) {
      const m = new T3.Mesh(G.box, glow(cor[1]));
      m.scale.set(0.35, 26, 0.35);
      m.position.set(q.x, 13, q.z);
      scene.add(m);
      sopros.push({ k: 3, el: q.el, t: 0.16, ms: [m] });
      burst(q.x, 0.4, q.z, cor[0], 16, 7, 0.24);
      snd.play('boom');
      if (!tetoEm(q.x, q.z) && Math.hypot(P.x - q.x, P.z - q.z) < 2.1 && P.y < 3) queimaP(q);
    }
    if (q.t <= 0) for (const m of q.ms) scene.remove(m);
  }
  sopros = sopros.filter(q => q.t > 0);
}
function lancaSopro(q) {
  net.cast({ t: 'drg', ...q, x: R2(q.x), y: R2(q.y || 0), z: R2(q.z), a: R2(q.a || 0), b: R2(q.b || 0), d: R2(q.d) });
  soltaSopro(q);
}

// ---------- comportamento ----------
function entraDragao(e) {
  const d = DRAGOES[e.ty];
  e.y = 26;
  e.g.position.y = 26;
  e.ks = 'ronda';
  e.kt = d.tAr;
  e.hv = e.hp;
  toast(d.n);
  // o nome dele sai da tela antes da dica
  setTimeout(() => boss === e && tip('Ele vem do céu! No ar, atire. Quando pousar, bata de perto.'), 2400);
  rugido(1.25 - d.esc * 0.4);
  P.shake = 0.8;
}
const altura = (x, z) => (tetoEm(x, z) ? 7 : 2.3);
function updDragao(e, dt, T) {
  const D = DRAGOES[e.ty],
    ox = e.x,
    oz = e.z,
    dx = T.x - e.x,
    dz = T.z - e.z,
    d = Math.hypot(dx, dz) || 1,
    ang = (x, z) => Math.atan2(-x, -z),
    raiva = 1 + (e.hp < e.mh * 0.5 ? 0.25 : 0) + S.hab * 0.12,
    Lx = W.hx - 4,
    Lz = W.hz - 4,
    turn = (to, k) => {
      const a = to - e.yaw;
      e.yaw += clamp(Math.atan2(Math.sin(a), Math.cos(a)), -k * dt, k * dt);
    },
    vai = (k, t) => {
      e.ks = k;
      e.kt = t;
    },
    mira = (q, esp = 0) => [
      clamp(T.x + tvx * q + rnd(-esp, esp), -Lx, Lx),
      clamp(T.z + tvz * q + rnd(-esp, esp), -Lz, Lz),
    ],
    area = (r, k) => {
      for (const f of allFoes()) if (Math.hypot(f.x - e.x, f.z - e.z) < r && f.y < e.y + 2.4) hitT(f, e, e.dm * k);
    },
    desce = (t, tonto) => {
      const q = spot(W, clamp(T.x + (e.x - T.x) * 0.5, -Lx, Lx), clamp(T.z + (e.z - T.z) * 0.5, -Lz, Lz), 4);
      e.de = [e.x, e.y, e.z];
      e.alvo = q;
      e.cai = tonto;
      e.dT = t;
      lanca2('mk', marca, q[0], q[1], 3.4);
      vai('pousa', t);
    };
  // quem está montado não tem velocidade própria: vale a do bicho
  const bicho = W.worms?.find(w => w.ride && w.ride === (T === P ? net.me() || 'eu' : T.code)),
    voando = T.y > 4 && !!bicho,
    tvx = bicho ? -Math.sin(bicho.yaw) * (bicho.sp || bicho.mv || 0) : T.vx,
    tvz = bicho ? -Math.cos(bicho.yaw) * (bicho.sp || bicho.mv || 0) : T.vz;
  let giro = 0;
  if (bicho) {
    const k = bicho.yaw - (e.byaw ?? bicho.yaw);
    giro = e.giro = mix(e.giro || 0, Math.atan2(Math.sin(k), Math.cos(k)) / Math.max(dt, 0.001), Math.min(1, dt * 8));
    e.byaw = bicho.yaw;
  }
  let sp = 0,
    chao = false;
  e.see = true;
  e.T = T;
  e.kt -= dt;
  e.hcd = (e.hcd || 0) - dt;
  // apanhou demais num pouso só: levanta voo, para a luta ter mesmo os dois lados
  if (['anda', 'cansa', 'tonto'].includes(e.ks) && !noAr(e) && e.hc - e.hp > e.mh * 0.34) {
    e.hc = e.hp;
    rugido(1.2);
    vai('decola', 1.5);
  }
  switch (e.ks) {
    case 'ronda': {
      e.gira = (e.gira ?? rnd(6.28)) + dt * 0.55 * raiva;
      const tx = clamp(T.x + Math.cos(e.gira) * 13, -Lx, Lx) - e.x,
        tz = clamp(T.z + Math.sin(e.gira) * 13, -Lz, Lz) - e.z,
        l = Math.hypot(tx, tz) || 1,
        s = Math.min(l, 11 * dt);
      e.x += (tx / l) * s;
      e.z += (tz / l) * s;
      e.y = mix(e.y, 8 + Math.sin(time * 1.3) * 0.8, Math.min(1, dt * 1.7));
      turn(l > 2 ? ang(tx, tz) : ang(dx, dz), 2.8);
      if (e.y > 13) break;
      if ((e.bt = (e.bt ?? 1) - dt) < 0) {
        e.bt = D.cad / raiva;
        e.gi = ((e.gi ?? -1) + 1) % D.ar.length;
        let g = D.ar[e.gi];
        if (g === 'rasante' && e.kt < 2.5) g = 'bola';
        const ca = { src: e.ty, el: D.el, d: e.dm * 0.62 };
        // alvo voando: bolas miradas no ar, com mergulho de vez em quando
        if (voando && g !== 'rasante') {
          const el = D.el === 'raio' ? 'fogo' : D.el;
          for (let i = 0; i < Math.min(3, D.q + 1); i++) {
            const q = [T.x + tvx * 0.95, T.z + tvz * 0.95].map(v => v + (i ? rnd(-3.5, 3.5) : 0));
            // um ataque sim, outro não, ele prevê a curva: voar em círculo igual não basta para escapar
            if (!i && e.curva) {
              let x = T.x,
                z = T.z;
              const v = Math.hypot(tvx, tvz);
              for (let k = 0.5; k < 6; k++) {
                x -= Math.sin(bicho.yaw + giro * k * 0.158) * v * 0.158;
                z -= Math.cos(bicho.yaw + giro * k * 0.158) * v * 0.158;
              }
              q[0] = x + rnd(-1.3, 1.3);
              q[1] = z + rnd(-1.3, 1.3);
            }
            lancaSopro({
              ...ca,
              el,
              k: 0,
              h: R2(Math.max(1, T.y + 0.8 + (i ? rnd(-1.5, 1.5) : 0))),
              x: e.x - Math.sin(e.yaw) * 2,
              y: e.y + 2,
              z: e.z - Math.cos(e.yaw) * 2,
              a: clamp(q[0], -Lx, Lx),
              b: clamp(q[1], -Lz, Lz),
            });
          }
          e.curva = !e.curva;
          snd.play('enemy');
          break;
        }
        if (g === 'bola') {
          const el = D.el === 'raio' ? 'fogo' : D.el;
          for (let i = 0; i < D.q; i++) {
            const q = mira(0.55, i ? 5 : 0.6);
            lancaSopro({
              ...ca,
              el,
              k: 0,
              x: e.x - Math.sin(e.yaw) * 2,
              y: e.y + 2,
              z: e.z - Math.cos(e.yaw) * 2,
              a: q[0],
              b: q[1],
            });
          }
          // telhado não é abrigo para sempre: a terceira bola derruba a casa
          const h = tetoEm(T.x, T.z);
          if (h && (e.teto = (e.teto || 0) + 1) > 2) {
            e.teto = 0;
            derruba(W.casas.indexOf(h));
          }
          snd.play('enemy');
        } else if (g === 'raio')
          for (let i = 0; i < D.q; i++) {
            const q = mira(0.45, i ? 5.5 : 0.4);
            lancaSopro({ ...ca, el: 'raio', k: 2, x: q[0], z: q[1] });
          }
        else if (g === 'chuva') for (let i = 0; i < 4; i++) lanca2('pd', pedra, ...mira(0.6, i ? 7 : 0.5), e.dm * 0.55);
        else {
          e.alvo = mira(0.5);
          vai('mergulha', 0.9);
          e.volta = e.kt;
          const l2 = Math.hypot(e.alvo[0] - e.x, e.alvo[1] - e.z) || 1;
          e.rx = (e.alvo[0] - e.x) / l2;
          e.rz = (e.alvo[1] - e.z) / l2;
          for (const k of [-5, 0, 5])
            lanca2('mk', marca, clamp(e.alvo[0] + e.rx * k, -Lx, Lx), clamp(e.alvo[1] + e.rz * k, -Lz, Lz), 2.3);
          rugido(1.5);
        }
      } else if (e.hv - e.hp > e.mh * 0.2) desce(0.7, true);
      else if (e.kt < 0) desce(1.4, false);
      break;
    }
    case 'mergulha':
      turn(ang(e.rx, e.rz), 6);
      e.y = mix(e.y, 7, Math.min(1, dt * 3));
      if (e.kt < 0) {
        e.ko = [];
        vai('rasante', (Math.hypot(e.alvo[0] - e.x, e.alvo[1] - e.z) + 9) / 19);
      }
      break;
    case 'rasante':
      e.x = clamp(e.x + e.rx * 19 * dt, -Lx, Lx);
      e.z = clamp(e.z + e.rz * 19 * dt, -Lz, Lz);
      e.yaw = ang(e.rx, e.rz);
      e.y = mix(
        e.y,
        Math.hypot(e.alvo[0] - e.x, e.alvo[1] - e.z) < 9
          ? voando
            ? Math.max(altura(e.x, e.z), T.y)
            : altura(e.x, e.z)
          : Math.max(6, voando ? T.y : 0),
        Math.min(1, dt * 7),
      );
      if (e.y < 4 || voando)
        for (const f of allFoes())
          if (!e.ko.includes(f) && Math.hypot(f.x - e.x, f.z - e.z) < 2.3 && Math.abs(f.y - e.y) < 2.8) {
            e.ko.push(f);
            hitT(f, e, e.dm * 0.8);
          }
      if (e.kt < 0) vai('ronda', rnd(4, 7));
      break;
    case 'pousa': {
      const k = clamp(1 - e.kt / e.dT, 0, 1);
      e.x = mix(e.de[0], e.alvo[0], k);
      e.z = mix(e.de[2], e.alvo[1], k);
      e.y = mix(e.de[1], 0, e.cai ? k * k : k * (2 - k));
      turn(ang(dx, dz), 3);
      if (k >= 1) {
        e.y = e.vy = 0;
        area(3.4, 0.6);
        lanca2('ip', impacto, e.x, e.z);
        e.chT = D.tChao;
        e.hc = e.hp;
        e.gc = -1;
        if (e.cai) titaTonto(e, 'tonto', 4.5);
        else vai('cansa', 1.3);
      }
      break;
    }
    case 'decola':
      e.y = mix(e.y, 9, Math.min(1, dt * 2.2));
      if (RND() < dt * 30) burst(e.x + rnd(-2, 2), 0.2, e.z + rnd(-2, 2), W.bm.ground, 1, 4, 0.3);
      if (e.kt < 0) {
        e.hv = e.hp;
        vai('ronda', D.tAr / raiva);
      }
      break;
    case 'bafo':
      if (e.kt < 0) vai('cansa', 1.5);
      break;
    case 'soco':
      turn(ang(dx, dz), 2);
      if (e.kt < 0) {
        e.sw = 1;
        lanca2('an', anel, e.x, e.z, e.dm * 0.6, e.ty);
        vai('cansa', 1.5);
      }
      break;
    case 'agacha':
      turn(ang(e.alvo[0] - e.x, e.alvo[1] - e.z), 6);
      if (e.kt < 0) {
        e.de = [e.x, 0, e.z];
        vai('salto', 0.55);
      }
      break;
    case 'salto': {
      const k = clamp(1 - e.kt / 0.55, 0, 1);
      e.x = mix(e.de[0], e.alvo[0], k);
      e.z = mix(e.de[2], e.alvo[1], k);
      e.y = Math.sin(k * Math.PI) * 1.3;
      if (k >= 1) {
        e.y = 0;
        area(3.4, 0.9);
        lanca2('ip', impacto, e.x, e.z);
        vai('cansa', 1.9);
      }
      break;
    }
    case 'cansa':
    case 'tonto':
      chao = true;
      if (e.kt < 0) vai('anda', rnd(0.5, 1));
      break;
    default: {
      // andando no chão
      chao = true;
      e.ks = 'anda';
      if (T.nav) W.nav.d = T.nav;
      const f = d < 4 ? [dx / d, dz / d] : flowDir(W, e.x, e.z) || [dx / d, dz / d];
      turn(ang(f[0], f[1]), 3.2);
      if (d > 3) sp = D.vel * raiva;
      if (d < 3.4 * D.esc && e.hcd < 0) {
        e.hcd = 1.6;
        e.sw = 1;
        hitT(T, e, e.dm * 0.5);
      }
      if (e.chT < 0) {
        rugido(1.2);
        vai('decola', 1.5);
      } else if (e.kt < 0) {
        e.gc = (e.gc + 1) % D.chao.length;
        const g = D.chao[e.gc];
        if (g === 'bafo' && d < 13) {
          e.yaw = ang(dx, dz);
          const ca = {
            k: 1,
            src: e.ty,
            el: D.el,
            d: e.dm * 0.8,
            x: e.x - Math.sin(e.yaw) * 1.6,
            z: e.z - Math.cos(e.yaw) * 1.6,
          };
          if (D.cabecas) for (const s of [-0.62, 0.62]) lancaSopro({ ...ca, a: e.yaw + s });
          else lancaSopro({ ...ca, a: e.yaw });
          vai('bafo', 1.8);
        } else if (g === 'bote' && d < 15) {
          e.alvo = spot(W, ...mira(0.35), 1);
          lanca2('mk', marca, e.alvo[0], e.alvo[1], 3.4);
          vai('agacha', 0.85);
        } else if (d < 9) vai('soco', 0.9);
        else e.kt = 0.5;
      }
    }
  }
  if (!noAr(e)) e.chT = (e.chT ?? D.tChao) - dt;
  if (sp) move(e, -Math.sin(e.yaw) * sp * dt, -Math.cos(e.yaw) * sp * dt, 0.5, 1.7);
  if (chao) fall(e, dt, 0.5, 1.7);
  putSpec(e, dt, ox, oz);
}
