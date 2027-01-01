// ---------- transições ----------
function lobby(pronto) {
  setTimeout(() => window.upd?.tentar(), 1500);
  music.stop();
  climb = fish = null;
  guardaVitoria();
  store.adopt();
  run = null;
  tr = null;
  P.drag = P.rev = null;
  P.ride = null;
  P.rodeo = 0;
  P.down = P.dz = P.dzT = P.dzq = 0;
  mode = 'lobby';
  if (!pronto) setMap(seeded(20261224, genLobby));
  recargaDono();
  dress();
  loadout();
  P.hp = maxHp();
  P.vest = 0;
  goal = '';
  hud();
  closeP();
  tip(touch ? 'Ande até um portal ou use os atalhos no topo' : 'Ande até um portal e aperte E');
  if (S.note) {
    tip('As armas antigas saíram do jogo e viraram ' + S.note + ' de prata');
    delete S.note;
    store.save();
  }
}
function phase(n, keep, o = {}) {
  if (mundoDe(n) <= mundoDe(S.max)) S.mundo = mundoDe(n);
  P.leva = null;
  P.dz = P.dzT = P.dzq = 0;
  P.dores = [];
  const bm = biomeOf(n),
    inv = !!bm.inv,
    seed = o.seed ?? newSeed(),
    pc = o.pc || 1;
  keep = keep && !!run;
  recargaDono(n + '-' + seed);
  if (!keep) {
    guardaVitoria();
    run = { n, silver: 0, gold: 0, items: [], kills: 0, st: {} };
    loadout();
    P.hp = maxHp();
    P.vest = 0;
    store.save();
  } else {
    run.n = n;
    aplicaV();
    P.vest = Math.max(P.vest, 35 * vant('colete'));
    P.hp = Math.min(maxHp(), P.hp + maxHp() * 0.4);
    for (const g of P.guns) {
      const d = WEAP[g.w.k],
        n = Math.min(d.mag - g.am, g.res);
      g.am += n;
      g.res -= n;
    }
  }
  Object.assign(run, {
    n,
    seed,
    pc,
    coop: !!o.coop,
    modo: modoDe(n),
    al: 0,
    alT: 0,
    bt: modoDe(n) === 'tempo' ? 480 : modoDe(n) === 'colapso' ? 200 : null,
    mut: sorteiaEvento(n, seed),
    dur: 0,
    dano: 0,
  });
  P.ride = null;
  P.rodeo = 0;
  P.drag = P.rev = null;
  P.down = 0;
  eid = 0;
  setMap(
    seeded(seed, () => {
      if (bm.d3) return genDragoes(n, bm);
      if (!inv) return bm.id === 'sub' ? genSub(n, bm) : genOutdoor(n, bm);
      const w = comTinta(() => (bm.id === 'sub' ? genSub(n, bm.raw) : genOutdoor(n, bm.raw)));
      if (bm.id !== 'sub') ceuInvertido(w, 110);
      w.inv = 1;
      return w;
    }),
    run.modo === 'furtivo'
      ? { ...bm, sky: '#0a1730', hor: '#2b4470', fog: '#15253f', far: bm.far * 0.85, sun: '#a9c4ff', night: 1 }
      : bm,
  );
  if (run.modo === 'cego') {
    scene.fog.far = Math.min(scene.fog.far, 46);
    scene.fog.near = 6;
  }
  dress();
  mode = 'play';
  if (run.mut === 'cabecao') me.userData.head.scale.setScalar(1.7);
  P.inv = 2.5;
  music.start();
  seeded(seed ^ 0x5bd1e995, () => {
    alcance(W);
    const cnt = (bm.d3 ? 26 : Math.min(40, 15 + n * 2)) + (pc - 1) * 5,
      sp = shuffle(W.spawns.slice()),
      papel = () => {
        if (inv) return papel2();
        const r = RND();
        return n >= 2 && r < 0.1
          ? 'espreitador'
          : n >= 3 && r < 0.18
            ? 'granadeiro'
            : n >= 2 && r < 0.27
              ? 'escudo'
              : r < 0.55
                ? 'soldado'
                : r < 0.74
                  ? 'corredor'
                  : r < 0.88
                    ? 'atirador'
                    : 'pesado';
      };
    for (let i = 0; i < cnt; i++) {
      const c = sp[i % sp.length];
      let q = spot(W, c[0], c[1], i < sp.length ? 2.5 : 6);
      if (Math.hypot(q[0] - P.x, q[1] - P.z) < 15) q = spot(W, sp[0][0], sp[0][1], 6);
      if (Math.hypot(q[0] - P.x, q[1] - P.z) < (bm.id === 'sub' ? 17 : 20)) q = spot(W, W.boss[0], W.boss[1] + 9, 5);
      spawn(papel(), q[0], q[1], n, bm);
    }
    run.need = Math.ceil(E.length * 0.5);
    inv ? makeObjs2(n, bm) : makeObjs(n, bm);
    if (inv) {
      const m = { deserto: 'lacraia', selva: 'aranha', neve: 'cervo' }[W.kind];
      if (m) makeMonta(m, 1);
    } else if (bm.d3) makeMonta('dragonete', 1);
    else if (W.kind === 'deserto') makeWorms(n > 4 ? 2 : 1);
    else if (W.kind === 'selva') makeMonta('pantera', 2);
    else if (W.kind === 'neve') makeMonta('urso', 1);
    // matilhas espalhadas longe do começo
    for (let m = 0; m < (n < 3 ? 1 : inv ? 3 : 2); m++) {
      const c = pick(sp.filter(c => Math.hypot(c[0] - W.start[0], c[1] - W.start[1]) > 26));
      for (let i = 0; i < (inv && W.kind === 'pantano' && m < 2 ? 1 : 2 + Math.min(2, n >> 2)); i++) {
        const q = spot(W, c[0], c[1], 5);
        spawn(inv && m === 2 && W.kind !== 'sub' ? 'cachorro' : 'fera', q[0], q[1], n, bm);
      }
    }
  });
  for (const p of W.pick0 || []) drop('gold', (2 + n / 3) | 0, p[0], p[2], p[1]);
  run.got = 0;
  run.et = 0;
  run.def = null;
  run.b = 0;
  hud();
  closeP();
  $('tip').className = '';
  toast(nomeFase(n) + ': ' + bm.n);
  {
    const r = run;
    setTimeout(
      () =>
        run === r &&
        mode === 'play' &&
        tip(
          (run.mut ? 'Evento: ' + EVENTOS[run.mut][0] + '. ' + EVENTOS[run.mut][1] + ' ' : '') +
            {
              ...DICA_MODO2,
              tempo: 'O chefe chega em 8 minutos, pronto ou não. ',
              furtivo: 'Fase furtiva: agache e ataque pelas costas. ',
              cacada: 'Prepare a fuga: a Máquina vem no fim. ',
            }[run.modo] +
            'Elimine ' +
            run.need +
            ', ' +
            objText() +
            '.',
        ),
      2600, // o nome da fase sai da tela antes
    );
  }
}
// correção fina de fases que as partidas de teste mostraram fora da curva
const AJUSTE = {
  2: 1.2,
  3: 0.8,
  5: 0.86,
  8: 0.82,
  10: 0.86,
  14: 0.76,
  15: 0.86,
  16: 0.86,
  17: 0.66,
  18: 0.68,
  19: 0.7,
  20: 0.7,
  21: 0.72,
  22: 0.72,
  23: 0.74,
  24: 0.76,
};
const ETY = {
  // mundo 2
  zumbi: { hp: 88, sp: 4.1, r: 30, want: 1.2, k: '', rate: 1.2, dmg: 19, sv: 9 },
  veloz: { hp: 56, sp: 6.3, r: 34, want: 1.2, k: '', rate: 0.9, dmg: 15, sv: 10, bote: 1 },
  cuspidor: { hp: 70, sp: 3, r: 36, want: 15, k: '', rate: 3, dmg: 16, sv: 12 },
  inchado: { hp: 150, sp: 3, r: 28, want: 1.2, k: '', rate: 1.6, dmg: 24, sv: 14 },
  gritador: { hp: 62, sp: 3.6, r: 40, want: 17, k: '', rate: 9, dmg: 10, sv: 16 },
  vulto: { hp: 64, sp: 5, r: 32, want: 1.2, k: '', rate: 1.1, dmg: 24, sv: 16 },
  casco: { hp: 130, sp: 3.9, r: 28, want: 1.2, k: '', rate: 1.4, dmg: 21, sv: 16 },
  reflexo: { hp: 60, sp: 4.4, r: 60, want: 9, k: 'akm', rate: 2, burst: 3, dmg: 6, sv: 4 },
  guardiao: { hp: 330, sp: 4, r: 44, want: 1.6, k: '', rate: 1.5, dmg: 26, sv: 45 },
  cachorro: { hp: 58, sp: 6.8, r: 24, want: 1.2, k: '', rate: 1.2, dmg: 15, sv: 6 },
  golem: { hp: 720, sp: 4, r: 200, want: 0, k: '', rate: 1, dmg: 30, sv: 120 },
  escorpia: { hp: 860, sp: 5, r: 200, want: 0, k: '', rate: 1, dmg: 46, sv: 150 },
  afogado: { hp: 840, sp: 4, r: 200, want: 0, k: '', rate: 1, dmg: 46, sv: 150 },
  viuva: { hp: 820, sp: 6, r: 200, want: 0, k: '', rate: 1, dmg: 44, sv: 150 },
  wendigo: { hp: 780, sp: 6, r: 200, want: 0, k: '', rate: 1, dmg: 48, sv: 150 },
  dragao: { hp: 900, sp: 5, r: 200, want: 0, k: '', rate: 1, dmg: 46, sv: 160 },
  reicroc: { hp: 960, sp: 5, r: 200, want: 0, k: '', rate: 1, dmg: 50, sv: 160 },
  abominacao: { hp: 980, sp: 4, r: 200, want: 0, k: '', rate: 1, dmg: 48, sv: 160 },
  eco: { hp: 900, sp: 6, r: 200, want: 0, k: '', rate: 1, dmg: 46, sv: 220 },
  espreitador: { hp: 60, sp: 5.3, r: 28, want: 1.2, k: 'adaga', rate: 1.1, dmg: 25, sv: 14 },
  granadeiro: { hp: 80, sp: 2.9, r: 36, want: 15, k: 'dinamite', rate: 4.2, dmg: 13, sv: 14 },
  escudo: { hp: 130, sp: 2.7, r: 28, want: 6, k: 'uzi', rate: 2.3, burst: 4, dmg: 6, sv: 16 },
  capitao: { hp: 270, sp: 3.5, r: 44, want: 12, k: 'an94', rate: 1.9, burst: 4, dmg: 11, sv: 40 },
  fera: { hp: 58, sp: 6.4, r: 19, want: 1.2, k: '', rate: 1.4, dmg: 15, sv: 5 },
  soldado: { hp: 65, sp: 3.5, r: 32, want: 11, k: 'akm', rate: 2.2, burst: 3, dmg: 9, sv: 8, xp: 20 },
  corredor: { hp: 55, sp: 5.4, r: 28, want: 1.2, k: 'machado', rate: 1, dmg: 15, sv: 8, xp: 18 },
  atirador: { hp: 45, sp: 2.6, r: 50, want: 30, k: 'winchester', rate: 4.6, dmg: 34, sv: 12, xp: 30 },
  pesado: { hp: 170, sp: 2.3, r: 26, want: 7, k: 'doze', rate: 2.6, pel: 5, dmg: 8, sv: 17, xp: 45 },
  cavaleiro: { hp: 820, sp: 15, r: 90, want: 0, k: '', rate: 1, dmg: 50, sv: 120, xp: 320 },
  yeti: { hp: 900, sp: 4.3, r: 90, want: 0, k: '', rate: 1, dmg: 52, sv: 120 },
  colosso: { hp: 760, sp: 10, r: 200, want: 0, k: '', rate: 1, dmg: 52, sv: 120 },
  maquina: { hp: 1e7, sp: 5.5, r: 90, want: 0, k: '', rate: 1, dmg: 75, sv: 120, xp: 320 },
  chefe: { hp: 620, sp: 3.1, r: 70, want: 10, k: 'an94', rate: 2, burst: 6, dmg: 11, sv: 90, xp: 220 },
};
// só alguns bots atiram ao mesmo tempo; os outros se posicionam
const canShoot = e =>
  e.ty === 'chefe' ||
  E.filter(o => o.tok > 0 && o !== e && !o.dead).length <
    Math.min(
      6,
      1 +
        (run?.pc || 1) +
        (((run?.n || 1) - 1) >> 2) +
        (S.hab > 0.55 ? 1 : S.hab < 0.2 ? -1 : 0) +
        (run?.n === 2 ? 1 : 0),
    );
function spawn(ty, x, z, n, bm) {
  const t = ETY[ty],
    m =
      (1 + 0.09 * (n - 1)) *
      (AJUSTE[n] || 1) *
      (evento('mini') && !isBoss({ ty }) ? 0.6 : 1) *
      (1 + 0.5 * ((run?.pc || 1) - 1)) *
      (bm.d3 && !isBoss({ ty }) ? 0.8 : 1) *
      (isBoss({ ty }) ? 0.8 + S.hab * 0.5 : 0.82 + S.hab * 0.4),
    big =
      ty === 'chefe'
        ? 1.65
        : ty === 'capitao'
          ? 1.28
          : ty === 'guardiao'
            ? 1.42
            : ty === 'pesado' || ty === 'inchado'
              ? 1.2
              : 1,
    mini = evento('mini') && !isBoss({ ty }) && !BICHO.has(ty) ? 0.62 : 1;
  const fk =
      ty === 'cachorro'
        ? 'cachorro'
        : (bm.d3 ? { [bm.id]: 'dragonete' } : bm.inv ? FERA2_DE : FERA_DE)[bm.id] || 'lobo',
    fd = BICHO.has(ty) ? FERAS[fk] : null,
    mor = MORTOS.has(ty);
  const sp =
      ty === 'cavaleiro'
        ? buildKnight()
        : ty === 'maquina'
          ? buildMachine()
          : BICHO.has(ty)
            ? buildFera(fk)
            : ty === 'yeti'
              ? buildYeti()
              : ty === 'colosso'
                ? buildColosso()
                : CORPOS[ty]
                  ? CORPOS[ty]()
                  : null,
    g =
      sp ||
      (mor && (ty === 'reflexo' ? buildReflexo() : buildInfectado(ty))) ||
      buildChar({
        corpo: E.length % 2 ? 'f' : 'm',
        skin: pick(SKINS),
        hair: E.length % 2 ? ['rabo', 'coque', 'chanel'][E.length % 3] : 'curto',
        hcol: pick(HCOL),
        hat:
          { chefe: 'coroa', espreitador: 'capuz', capitao: 'viking', granadeiro: 'capacete' }[ty] ||
          (bm.id === 'sub' && ty !== 'corredor' ? 'respirador' : bm.hat),
        shirt:
          { pesado: '#3a3f45', espreitador: '#1b1d24', granadeiro: '#6a5a2a', escudo: '#2f4a5a' }[ty] ||
          (bm.id === 'sub' ? (ty === 'atirador' ? '#c9a24a' : '#1a4a5a') : bm.shirt),
        pants: ty === 'espreitador' ? '#14161b' : bm.pants,
        det: ty === 'chefe' || ty === 'capitao' ? '#ffc72e' : bm.c,
        bag: ty === 'granadeiro' || (bm.id === 'sub' && ty !== 'espreitador') ? 1 : 0,
      });
  if (!sp) {
    setGun(g, t.k, ty === 'chefe' ? 3 : 0);
    g.scale.setScalar(big * mini);
    if (evento('cabecao')) g.userData.head.scale.setScalar(1.75);
  }
  if (ty === 'pesado' || ty === 'capitao') g.userData.vest.visible = true;
  if (ty === 'escudo') {
    const q = new T3.Group();
    part(q, G.bev, '#4a6472', 0, 0, 0, 0.95, 1.35, 0.1);
    part(q, G.bev, '#2b3d46', 0, 0.38, -0.04, 0.5, 0.16, 0.08);
    part(q, G.bev, bm.c || '#ffc72e', 0, -0.1, -0.05, 0.7, 0.12, 0.06);
    bake(q);
    q.position.set(-0.1, 1, -0.72);
    g.add(q);
  }
  const bar = new T3.Group(),
    b1 = new T3.Mesh(new T3.PlaneGeometry(1, 0.12), new T3.MeshBasicMaterial({ color: '#2a1512', depthTest: true })),
    b2 = new T3.Mesh(new T3.PlaneGeometry(1, 0.12), new T3.MeshBasicMaterial({ color: '#ff5a3c' }));
  b2.position.z = 0.01;
  bar.add(b1, b2);
  bar.visible = false;
  scene.add(g);
  scene.add(bar);
  const e = {
    id: eid++,
    ty,
    t,
    g,
    bar,
    b2,
    x,
    y: 0,
    z,
    vy: 0,
    s: big * mini,
    // cada um tem o seu passo
    vel: (mini < 1 ? 1.2 : 1) * (sp ? 1 : rnd(0.9, 1.1)),
    cab: !sp && evento('cabecao') ? 1.7 : 0,
    r: ty === 'chefe' ? 0.42 : 0.38,
    hp: t.hp * m,
    mh: t.hp * m,
    // no mundo 3 o perigo é o dragão: os caçadores batem mais fraco
    dm: t.dmg * (0.45 + 0.055 * (n - 1)) * (AJUSTE[n] || 1) * (bm.d3 && !isBoss({ ty }) ? 0.62 : 1),
    yaw: rnd(6.28),
    st: 'idle',
    aw: 0,
    see: false,
    sT: rnd(0.2),
    cd: rnd(0.5, 1.5),
    bu: 0,
    bT: 0,
    lost: 0,
    alT: 0,
    home: [x, z],
    to: null,
    wT: rnd(3),
    str: pick([-1, 1]),
    stT: 1,
    mv: 0,
    sw: 0,
    dead: 0,
    rk: 5,
  };
  if (fd) {
    e.s = 0.62;
    e.fera = 1;
    if (fd.esc) {
      const k = fd.esc,
        y = (fd.h + 0.18) * k;
      g.scale.setScalar(k);
      e.hp = e.mh *= fd.hp || 1;
      e.vel *= fd.vel || 1;
      e.dm *= fd.dm || 1;
      e.s = 0.62 * k;
      e.hb = [
        [0, y, Math.max(0.42, fd.w * 0.75) * k],
        [(fd.l / 2 + fd.cab * 0.35) * k, y + (fd.h > 0.5 ? 0.24 : 0.04) * k, Math.max(0.3, fd.cab * 0.75) * k, 1],
        [-fd.l * 0.4 * k, y, Math.max(0.35, fd.w * 0.6) * k],
      ];
    }
  } else if (CORPOS[ty]) {
    e.s = 2;
    e.r = 0.9;
    e.hb = TITAS[ty].hb;
    e.ks = 'anda';
    e.kt = 2;
  } else if (sp) {
    e.s = ty === 'cavaleiro' ? 2.1 : ty === 'yeti' ? 1.85 : ty === 'colosso' ? 2.4 : 1.75;
    e.r = 0.6;
    e.arm = ty === 'cavaleiro' ? 3 : 0;
    e.ks = 'anda';
    e.kt = 1.5;
    e.life = 80;
  }
  if (ty === 'colosso') {
    e.y = -8;
    e.ks = 'fundo';
    e.kt = 2.4;
    e.oculto = true;
  }
  if (bm.inv && CLARO_LONGE.has(bm.id) && !isBoss({ ty })) {
    g.userData.inv = 1;
    g.traverse(m => m.isMesh && m.material === VC && (m.material = VCE));
  }
  E.push(e);
  return e;
}

const BICHO = new Set(['fera', 'cachorro']),
  MORTOS = new Set(['zumbi', 'veloz', 'cuspidor', 'inchado', 'gritador', 'vulto', 'casco', 'guardiao', 'reflexo']);
// reflexo do jogador, usado pelo Eco
function buildReflexo() {
  const g = CORPOS.eco();
  g.userData.spec = 0;
  g.userData.eco = 0;
  return g;
}
const nomeFase = n =>
  n > FASES_M ? 'Mundo ' + mundoDe(n) + ', fase ' + baseDe(n) + (n > MUNDOS * FASES_M ? '+' : '') : 'Fase ' + n;
