// ---------- arena: ondas sem fim ----------
function arena(o = {}) {
  const seed = o.seed ?? newSeed();
  guardaVitoria();
  recargaDono('arena-' + seed);
  P.dz = P.dzT = P.dzq = 0;
  run = {
    n: 1,
    arena: 1,
    modo: 'normal',
    seed,
    pc: o.pc || 1,
    coop: !!o.coop,
    wave: 0,
    wt: 3,
    silver: 0,
    gold: 0,
    items: [],
    kills: 0,
    st: {},
    need: 1e9,
    got: 0,
    b: 1,
  };
  loadout();
  P.hp = maxHp();
  P.vest = 0;
  P.ride = null;
  P.down = 0;
  eid = 0;
  store.save();
  setMap(seeded(seed, genArena), BIOMES[0]);
  dress();
  mode = 'play';
  P.inv = 3;
  if (run.coop) {
    P.x += (net.isHost() ? -1 : 1) * 1.2;
  }
  music.start();
  hud();
  closeP();
  toast('Arena');
  tip('Sobreviva às ondas. Aqui você não perde nada ao cair.');
}
function ondaVencida(w) {
  if (!w) return;
  const s = 20 + w * 8;
  run.silver += s;
  feed('Onda vencida: +' + s + ' prata', '#e8f0f2');
  if (w % 5 === 0) {
    run.gold += 2 + w / 5;
    feed('+' + (2 + w / 5) + ' ouro', '#ffc72e');
  }
  for (let i = 0; i < 2; i++) drop('ammo', 0, rnd(-4, 4), rnd(-4, 4));
  if (w % 2 === 0) drop('pot', 1, 0, 0);
  if (w % 3 === 0) {
    const q = rollWeapon();
    if (q) drop('weapon', q, 2, 2);
  }
  hud();
}
function updArena(dt) {
  if (net.guest()) {
    if (run.wt != null) run.wt = Math.max(0, run.wt - dt);
    return;
  }
  if (E.some(e => !e.dead)) return;
  if (run.wt === null) {
    run.wt = 5;
    ondaVencida(run.wave);
  }
  run.wt -= dt;
  if (run.wt > 0) return;
  run.wt = null;
  run.wave++;
  run.n = run.wave;
  const w = run.wave,
    n = Math.min(16, 3 + w) + (run.pc - 1) * 2;
  for (let i = 0; i < n; i++) {
    const a = rnd(6.283),
      q = spot(W, Math.cos(a) * 23, Math.sin(a) * 23, 3),
      x = RND();
    const e = hspawn(
      x < 0.45 ? 'soldado' : x < 0.75 ? 'corredor' : x < 0.88 && w > 2 ? 'atirador' : w > 3 ? 'pesado' : 'soldado',
      q[0],
      q[1],
    );
    e.st = 'alert';
    e.alT = 999;
  }
  if (w % 5 === 0) {
    run.n = Math.max(1, (w / 2) | 0);
    boss = hspawn('chefe', 0, -20);
    run.n = w;
    boss.st = 'alert';
    boss.alT = 999;
  }
  toast(w % 5 === 0 ? 'Onda ' + w + ': chefe' : 'Onda ' + w);
}
// devolve true se foi recorde
function recordeArena(r) {
  const rec = r.wave > S.arena;
  if (rec) S.arena = r.wave;
  ct('arena', r.wave, 1);
  return rec;
}
function endArena() {
  P.ride = null;
  const w = run.wave,
    k = run.kills,
    r = run,
    rec = recordeArena(r);
  const b = bank(1);
  mode = 'end';
  music.stop();
  boss = null;
  panel(
    'Fim da arena',
    `<div class="big">Onda ${w}</div><p>${rec ? 'Novo recorde.' : 'Seu recorde: onda ' + S.arena + '.'} Você fica com tudo o que juntou.</p>${textoQueda()}${rows([['Inimigos', k], ...bagRows(r)])}${chips(r.items)}<div class="acts"><button class="pri" data-a="arena">Jogar de novo</button><button data-a="lobby">Voltar ao lobby</button></div>`,
    true,
  );
}
