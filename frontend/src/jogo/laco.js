let hT = 0,
  mT = 0,
  slow = 0,
  nf = 0,
  fr = 0;
function step(dt) {
  if (P.para > 0 && !net.on()) {
    P.para -= dt;
    dt *= 0.12;
  }
  time += dt;
  const go = (mode === 'play' || mode === 'lobby' || mode === 'treino') && (!ui || net.on() || run?.duelo) && !run?.pz;
  net.tick(dt);
  if (go) {
    flowT -= dt;
    if (mode === 'play' && flowT < 0 && !net.guest()) {
      flowT = 0.4;
      for (const f of [P, ...(run.coop ? net.mates() : [])]) {
        if (!f.nav || f.nav.length !== W.nav.bl.length) f.nav = new Int16Array(W.nav.bl.length);
        W.nav.d = f.nav;
        flow(W, f.x, f.z);
      }
    }
    updP(dt);
    if (tr && mode === 'treino') {
      tr.t -= dt;
      if (tr.t < 45) {
        tr.next -= dt;
        if (tr.next < 0 && E.filter(e => !e.dead).length < 5) {
          tr.next = 0.55;
          target();
        }
      }
      if (tr.t <= 0) endTrain();
    }
    for (const e of E) updE(e, dt);
    for (const e of E)
      if (e.gone) {
        rm(e.g);
        if (e.bar) rm(e.bar);
      }
    E = E.filter(e => !e.gone);
    updShots(dt);
    if (mode === 'play' && run.arena && !run.duelo) updRev(dt);
    if (mode === 'play' && !run.arena) {
      if (!net.guest()) director(dt);
      mede(dt);
      etapas();
      updWorms(dt);
      updClima(dt);
      updInv(dt);
      vigiaChefe(dt);
      updMissoes(dt);
      if (run?.cena > 0 && (run.cena -= dt) <= 0) comecaQueda();
      updRev(dt);
    }
    if (emDuelo()) updDuelo(dt);
    else if (mode === 'play' && run.arena) updArena(dt);
    if (mode === 'lobby') updLobby(dt);
    findUse();
  }
  updFx(dt);
  if (mode === 'cena') {
    updCena(dt);
    updSetas();
    return;
  }
  updCam(dt);
  updFesta();
  updSetas();
  if (ui === 'vest' || ui === 'escolhe') fazMini();
  if (mode === 'play') aimLoot();
  else $('item').hidden = true;
  hT -= dt;
  if (hT < 0) {
    hT = 0.1;
    live();
  }
  mT -= dt;
  if (mT < 0) {
    mT = 0.2;
    map();
    if (ui === 'mapa') pintaMapa();
  }
}
let last = 0,
  hold = false;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  const raw = t - last;
  last = t;
  if (hold) return;
  if (touch && innerHeight > innerWidth && !net.on()) return;
  step(dt);
  if (touch && fr++ & 1) R.shadowMap.needsUpdate = true;
  R.render(scene, cam);
  if (raw < 2000) {
    slow += Math.min(raw, 300);
    nf++;
  }
  if (nf >= 120) {
    const a = slow / nf;
    slow = nf = 0;
    if (a > 45 && !S.gfx && ql < 2) {
      setQ(ql + 1);
      resize();
    }
  }
}
