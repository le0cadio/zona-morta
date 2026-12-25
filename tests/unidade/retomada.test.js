const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

test('a partida guardada volta igual em todas as fases', () => {
  const { roda } = abre();
  const r = roda(() => {
    const ruim = [];
    for (let n = 1; n <= 16; n++) {
      phase(n, false, { seed: 11 });
      run.silver = 250;
      run.gold = 9;
      run.kills = 5;
      const w = { id: S.nid++, k: 'akm', r: 3, l: 4 };
      run.items.push(w);
      run.st[w.id] = { w, am: 11, res: 60 };
      E[0].dead = E[1].dead = true;
      W.chests[0].open = true;
      if (W.worms?.length) someBicho(W.worms[0]);
      const p = W.objs.find(o => o.pts.length);
      if (p) objHit(W.objs.indexOf(p), 0, true);
      P.x += 1;
      P.hp = 63;
      const ve = () => [
        run.n,
        run.seed,
        run.silver,
        run.gold,
        run.kills,
        run.items.map(w => [w.id, w.k, w.r, w.l]),
        run.st[w.id].am + run.st[w.id].res,
        E.filter(e => !e.dead && !e.gone).map(e => e.id),
        W.chests.filter(c => c.open).length,
        (W.worms || []).filter(w => w.fim).length,
        W.objs.map(o => [o.k, o.got]),
        P.guns.map(g => g.w.k),
        P.x,
        P.hp,
        mode,
      ];
      const antes = JSON.stringify(ve());
      store.save();
      const disco = JSON.stringify(S);
      // o celular encerrou o jogo: outro mundo, memória limpa
      lobby();
      S = migrate(JSON.parse(disco));
      voltaSessao();
      const depois = JSON.stringify(ve());
      if (antes !== depois) ruim.push([n, antes, depois]);
      lobby();
      S.sess = null;
    }
    return ruim;
  });
  assert.deepEqual(r, []);
});

test('fase vencida e não guardada volta na tela de vitória; terminou a fase, não há o que voltar', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    run.silver = 100;
    win();
    store.save();
    const d = JSON.stringify(S);
    S = migrate(JSON.parse(d));
    voltaSessao();
    const a = [mode, run.silver >= 100];
    const antes = S.silver;
    act('extrair');
    store.save();
    return [...a, S.silver - antes >= 100, S.sess];
  });
  assert.deepEqual(r, ['end', true, true, null]);
});

test('sair na tela de início vale como abandonar: metade fica, e só uma vez', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.silver = 0;
    phase(1, false, { seed: 3 });
    run.silver = 100;
    store.save();
    S = migrate(JSON.parse(JSON.stringify(S)));
    largaSessao();
    const a = S.silver;
    voltaSessao();
    return [a, S.silver, mode, S.sess];
  });
  assert.deepEqual(r, [50, 50, 'lobby', null]);
});

test('partida guardada estragada não trava o jogo nem perde a mochila', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    run.silver = 70;
    run.items.push({ id: S.nid++, k: 'akm', r: 2, l: 2 });
    store.save();
    const s = S.silver;
    console.error = () => {};
    S.sess.f.p = null;
    voltaSessao();
    return [mode, S.silver - s, S.inv.some(w => w.k === 'akm')];
  });
  assert.deepEqual(r, ['lobby', 70, true]);
});

test('arena guardada volta com a onda, a mochila e os inimigos; sair dela não perde nada', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.silver = 0;
    arena({ seed: 4 });
    for (let i = 0; i < 80; i++) step(0.05);
    run.silver = 500;
    run.wave = 7;
    const ve = () => [run.arena, run.wave, run.silver, E.filter(e => !e.dead).length, mode];
    const a = ve();
    store.save();
    const d = JSON.stringify(S);
    lobby();
    S = migrate(JSON.parse(d));
    voltaSessao();
    const b = ve();
    S = migrate(JSON.parse(d));
    mode = 'title';
    largaSessao();
    return [a, b, S.silver, S.arena];
  });
  assert.deepEqual(r[1], r[0]);
  assert.equal(r[2], 550, '500 da mochila e 50 da conquista da arena');
  assert.equal(r[3], 7, 'o recorde também conta');
});

test('chefe ferido volta com a mesma vida', () => {
  const { roda } = abre();
  const r = roda(() => {
    const L = [];
    for (let n = 1; n <= 16; n++) {
      if (bossTipo.call(null, phase(n, false, { seed: 5 })) === 'maquina') continue;
      const e = spawn(bossTipo(), 0, -10, run.n, biomeOf(run.n));
      run.b = 1;
      bossIn(e);
      e.hp = Math.round(e.mh * 0.3);
      const hp = e.hp;
      store.save();
      const d = JSON.stringify(S);
      lobby();
      S = migrate(JSON.parse(d));
      voltaSessao();
      if (!boss || Math.abs(boss.hp - hp) > 1) L.push([n, hp, boss?.hp]);
      lobby();
      S.sess = null;
    }
    return L;
  });
  assert.deepEqual(r, []);
});

test('fase vencida e não guardada nunca se perde ao entrar em outra', () => {
  const { roda } = abre();
  const r = roda(() =>
    [() => phase(2, false, { seed: 3 }), () => arena({ seed: 3 }), () => lobby()].map(vai => {
      S.silver = 0;
      S.inv = START();
      phase(1, false, { seed: 3 });
      run.silver = 321;
      run.items.push({ id: S.nid++, k: 'akm', r: 2, l: 3 });
      win(true);
      vai();
      return [S.silver >= 321, S.inv.some(w => w.k === 'akm')];
    }),
  );
  assert.deepEqual(r, [
    [true, true],
    [true, true],
    [true, true],
  ]);
});
