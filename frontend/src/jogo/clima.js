// ---------- cenário que se transforma ----------
// Cada etapa cumprida muda um pouco o céu e o ar. Quando o chefe chega, o lugar vira outro.
// a: alto do céu, b: horizonte, f: névoa, s: sol, h: luz ambiente, i: força dela, far: até onde se enxerga, p: poeira
const CLIMA = {
  selva: { a: '#1d0b0a', b: '#ff6a26', f: '#6e2a16', s: '#ff7a3a', h: '#ffb089', i: 0.42, far: 72, p: '#ff8a3a' },
  deserto: { a: '#5a2a14', b: '#d9803a', f: '#b06a34', s: '#ffb066', h: '#ffd0a0', i: 0.5, far: 74, p: '#f0b066' },
  neve: { a: '#44566c', b: '#c3d2e0', f: '#a9bccd', s: '#cfe2f5', h: '#dcebfa', i: 0.62, far: 58, p: '#ffffff' },
  vulcao: { a: '#0c0406', b: '#ff3a12', f: '#4a140c', s: '#ff5a2a', h: '#ff9a7a', i: 0.45, far: 74, p: '#ffb04a' },
  pantano: { a: '#0e2418', b: '#8fd04a', f: '#3f6a2c', s: '#b6ff7a', h: '#bfe89a', i: 0.5, far: 46, p: '#c8ff7a' },
  cidade: { a: '#120d1c', b: '#c2452a', f: '#4a2c30', s: '#ff9a6a', h: '#c9a8b0', i: 0.42, far: 78, p: '#d0b0a0' },
  sub: { a: '#1a0408', b: '#5a1018', f: '#3a0e16', s: '#ff8a7a', h: '#ff9a8a', i: 0.8, far: 52, p: '#ff6a5a' },
};
const _k1 = new T3.Color(),
  AVISO_CLIMA = {
    selva: 'A selva está pegando fogo',
    deserto: 'A tempestade fechou o céu',
    neve: 'A nevasca chegou',
    vulcao: 'O vulcão entrou em erupção',
    pantano: 'A água está subindo',
    cidade: 'A cidade está desabando',
    sub: 'O casco está cedendo',
  };
// quanto o cenário já mudou: um pouco por etapa, tudo com o chefe, e alivia quando ele cai
const climaAlvo = () => (extract ? 0.3 : boss ? 1 : W.objs ? Math.min(3, etapa()) * 0.16 : 0);
function updClima(dt) {
  const c = W.inv ? clima2(W.bm) : CLIMA[W.kind];
  if (!c || !run || run.arena) return;
  const u = skyMat.uniforms;
  if (!W.cl0)
    W.cl0 = {
      a: u.a.value.clone(),
      b: u.b.value.clone(),
      f: scene.fog.color.clone(),
      s: sun.color.clone(),
      h: hemi.color.clone(),
      i: hemi.intensity,
      far: scene.fog.far,
      d: dust.visible,
    };
  const z = W.cl0,
    al = climaAlvo();
  W.cl = (W.cl || 0) + clamp(al - (W.cl || 0), -dt / 9, dt / (boss ? 7 : 12));
  const k = W.cl;
  if (boss && k > 0.6 && !W.clAv) {
    W.clAv = 1;
    // no canto: no meio da tela o aviso tampava o chefe
    feed(W.inv ? 'O céu está desabando' : AVISO_CLIMA[W.kind], '#ffc9a0');
  }
  const cor = (o, a, b) => o.copy(a).lerp(_k1.set(b), k);
  cor(u.a.value, z.a, c.a);
  cor(u.b.value, z.b, c.b);
  cor(scene.fog.color, z.f, c.f);
  cor(sun.color, z.s, c.s);
  cor(hemi.color, z.h, c.h);
  hemi.intensity = mix(z.i, c.i, k);
  if (W.inv || !(W.kind === 'deserto' && k < 0.5)) {
    scene.fog.far = mix(z.far, Math.min(z.far, c.far), k);
    scene.fog.near = scene.fog.far * 0.22;
  }
  dust.visible = z.d || k > 0.12;
  if (k > 0.12) dust.material.color.set(c.p);
  W.vento = k > 0.5 && !W.inv ? { deserto: 16, neve: 13 }[W.kind] || 0 : 0;
  if (k > 0.5) (W.inv ? ceuCai : CENA[W.kind])?.(dt, k);
  agua(k);
}
// água do pântano e do submarino: sobe com o chefe e pesa nas pernas
function agua(k) {
  if (W.kind !== 'pantano' && W.kind !== 'sub') return;
  const y = Math.max(0, k - 0.45) * (W.kind === 'sub' ? 0.5 : 0.62);
  if (y > 0 && !W.mar) {
    W.mar = new T3.Mesh(
      new T3.PlaneGeometry(W.hx * 2, W.hz * 2),
      new T3.MeshLambertMaterial({
        color: W.kind === 'sub' ? '#2f8a9a' : '#6a9a3a',
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    );
    W.mar.rotation.x = -Math.PI / 2;
    W.g.add(W.mar);
  }
  if (W.mar) {
    W.mar.visible = y > 0;
    W.mar.position.y = y + Math.sin(time * 1.3) * 0.03;
  }
  W.fundo = y;
}
const longe = (r0, r1) => {
  const a = rnd(6.28),
    r = rnd(r0, r1);
  return [clamp(P.x + Math.cos(a) * r, -W.hx + 3, W.hx - 3), clamp(P.z + Math.sin(a) * r, -W.hz + 3, W.hz - 3)];
};
const CLIMA2 = { a: '#1c0208', b: '#d8285a', f: '#4a1230', s: '#ff9ac0', h: '#ffb0d0', i: 0.72, far: 74, p: '#ff8ab8' };
// pedaços da cidade pendurada despencam durante a luta
function ceuCai(dt) {
  if (RND() < dt * 0.25) {
    hemi.intensity *= 1.9;
    snd.noise(1.2, 180, 0.35);
  }
  if (W.kind === 'sub' || net.guest() || !boss || boss.dead || time < (W.me || 0)) return;
  W.me = time + 4.4 - S.hab;
  const f = pick(allFoes());
  if (f) lanca2('pd', pedra, f.x + f.vx * 0.5 + rnd(-6, 6), f.z + f.vz * 0.5 + rnd(-6, 6), boss.dm * 0.6);
}
// no mundo 2 o céu fica mais escuro e puxa para o vermelho, mas guarda a cor de cada lugar
const climas2 = {};
const clima2 = bm =>
  (climas2[bm.id] ||= {
    ...CLIMA2,
    a: '#' + new T3.Color(bm.sky).lerp(new T3.Color('#1c0208'), 0.6).getHexString(),
    b: '#' + new T3.Color(bm.hor).lerp(new T3.Color('#d8285a'), 0.35).getHexString(),
    f: '#' + new T3.Color(bm.fog).lerp(new T3.Color('#4a1230'), 0.3).getHexString(),
  });
const CENA = {
  selva() {
    if (time < (W.nf || 0) || (W.fires || []).length >= 60) return;
    W.nf = time + 0.45;
    const [x, z] = longe(9, 34);
    if (!hits(W, x, 0.1, z, 0.5, 1)) addFire(x, z, rnd(10, 22));
  },
  deserto(dt) {
    if (RND() < dt * 10) {
      const [x, z] = longe(4, 22);
      burst(x, rnd(0.3, 3), z, '#e9bd72', 1, 3.5, 0.2);
    }
  },
  neve() {},
  // pedras em chamas: o dono do mundo escolhe onde caem
  vulcao(dt) {
    if (RND() < dt * 7) {
      const [x, z] = longe(12, 40);
      flama(x, rnd(0.5, 6), z, rnd(1, 2), 1);
    }
    if (net.guest() || !boss || boss.dead || time < (W.me || 0)) return;
    W.me = time + 2.3 - S.hab * 0.6;
    const f = pick(allFoes());
    if (f)
      lanca2(
        'pd',
        pedra,
        f.x + f.vx * 0.5 + rnd(-5, 5),
        f.z + f.vz * 0.5 + rnd(-5, 5),
        boss.dm * (boss.ty === 'chefe' ? 1.6 : 0.5),
      );
  },
  pantano(dt) {
    if (RND() < dt * 12) {
      const [x, z] = longe(3, 18);
      burst(x, (W.fundo || 0) + 0.1, z, '#b6ff7a', 1, 1, 0.16);
    }
  },
  // terremotos: uma casa perto treme e depois cai
  cidade() {
    if (net.guest() || !boss || boss.dead) return;
    if (W.tq && time > W.tq[1]) {
      derruba(W.tq[0]);
      W.tq = null;
      W.tqN = (W.tqN || 0) + 1;
    }
    if (W.tq || (W.tqN || 0) >= 5 || time < (W.tqT || 0)) return;
    W.tqT = time + rnd(9, 13);
    const f = pick(allFoes()),
      h =
        f &&
        W.houses.slice().sort((a, b) => Math.hypot(a.cx - f.x, a.cz - f.z) - Math.hypot(b.cx - f.x, b.cz - f.z))[0];
    if (!h || Math.hypot(h.cx - f.x, h.cz - f.z) > 34) return;
    const i = W.casas.indexOf(h);
    W.tq = [i, time + 2.6];
    net.cast({ t: 'tq', i });
    tremor(i);
  },
  sub(dt) {
    hemi.intensity *= 1 + Math.sin(time * 5) * 0.22;
    if (RND() < dt * 14) {
      const [x, z] = longe(2, 14);
      burst(x, 3.2, z, '#9fe3f2', 2, 1, 0.12);
    }
  },
};
function tremor(i) {
  const h = W.casas?.[i];
  if (!h || h.fim) return;
  P.shake = Math.max(P.shake || 0, 0.7);
  snd.noise(1.6, 240, 0.6);
  const dentro = P.x > h.x0 - 1 && P.x < h.x1 + 1 && P.z > h.z0 - 1 && P.z < h.z1 + 1;
  tip(dentro ? 'Saia da casa, ela vai cair!' : 'Terremoto: uma casa perto vai cair');
  for (let q = 0; q < 26; q++) burst(rnd(h.x0, h.x1), rnd(2, 3.4), rnd(h.z0, h.z1), '#a5a09a', 1, 2, 0.26);
}
// antes do chefe, o lugar já dá sinais
function pressagio() {
  P.shake = Math.max(P.shake || 0, 0.55);
  snd.noise(1.4, 200, 0.5);
  const t = {
    deserto: 'Algo enorme passou debaixo da areia',
    neve: 'Um rugido veio das montanhas',
    vulcao: 'O chão está esquentando',
    selva: 'Cheiro de fumaça',
    pantano: 'A água começou a borbulhar',
    cidade: 'Os prédios estão rangendo',
    sub: 'O casco gemeu',
  }[W.kind];
  if (W.inv) return feed('Alguém riu com a sua voz', '#c9b8ff');
  if (t) feed(t, '#ffb98a');
}
