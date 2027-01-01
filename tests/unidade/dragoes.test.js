const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();
const BOSS = ['brasinha', 'serpe', 'bafo', 'geada', 'trovoada', 'magmar', 'gemeos', 'rei'];

test('fases 17 a 24 são o mundo 3, com oito terras diferentes, e depois repetem', () => {
  const r = roda(() => [
    [16, 17, 24, 25].map(n => [mundoDe(n), baseDe(n)]),
    new Set([17, 18, 19, 20, 21, 22, 23, 24].map(n => biomeOf(n).n)).size,
    nomeFase(17),
    nomeFase(25),
  ]);
  assert.deepEqual(r, [
    [
      [2, 8],
      [3, 1],
      [3, 8],
      [3, 1],
    ],
    8,
    'Mundo 3, fase 1',
    'Mundo 3, fase 1+',
  ]);
});

for (let n = 17; n <= 24; n++)
  test(`fase ${n}: mesma semente dá o mesmo mapa e tudo fica alcançável`, () => {
    const r = roda(n => {
      const f = s => {
        phase(n, false, { seed: s });
        return JSON.stringify([
          W.boxes.length,
          E.map(e => [e.ty, e.x, e.z]),
          W.objs.map(o => o.pts.map(p => [p.x, p.z])),
        ]);
      };
      const igual = f(77) === f(77),
        ruins = [];
      for (let s = 1; s < 5; s++) {
        f(s * 991);
        flow(W, ...W.start);
        const ok = (x, z) => {
          for (let a = -2; a < 3; a++)
            for (let b = -2; b < 3; b++)
              if (W.nav.d[(((z + W.hz) | 0) + b) * W.nav.nx + ((x + W.hx) | 0) + a] >= 0) return true;
          return false;
        };
        for (const o of W.objs) for (const p of o.pts) if (!ok(p.x, p.z)) ruins.push([o.k, s]);
        if (!ok(...W.boss)) ruins.push(['chefe', s]);
      }
      return [igual, ruins, !!W.worms?.some(w => w.tipo === 'dragonete'), TINT];
    }, n);
    assert.deepEqual(r, [true, [], true, false]);
  });

for (const [i, k] of BOSS.entries())
  test(`${k}: vem do céu, pousa e decola, acerta quem fica parado e pode ser vencido`, () => {
    const r = roda(
      ([n]) => {
        vazia(n, 5);
        run.b = 1;
        bossIn(hspawn(bossTipo(), W.boss[0], W.boss[1]));
        const e = boss,
          est = new Set(),
          y0 = e.y;
        P.x = W.boss[0] + 6;
        P.z = W.boss[1];
        P.inv = 0;
        const h = hurtP;
        let golpes = 0,
          pousos = 0,
          ar = true;
        const origem = new Set();
        hurtP = (d, x, z, s) => {
          golpes++;
          origem.add(s);
        };
        for (let i = 0; i < 1400; i++) {
          step(0.05);
          est.add(e.ks);
          if (ar && e.y < 0.2) pousos++;
          ar = e.y > 1.5 ? true : e.y < 0.2 ? false : ar;
          if (!isFinite(e.x + e.y + e.z)) return 'posição inválida';
          if (Math.abs(e.x) > W.hx || Math.abs(e.z) > W.hz) return 'saiu do mapa';
        }
        hurtP = h;
        e.y = 8;
        hitE(e, 1e9, true, true, false, '');
        passa(1);
        return [
          e.ty,
          y0 > 20,
          est.has('decola') && est.has('ronda'),
          pousos >= 2,
          golpes > 3,
          origem.has(e.ty),
          e.y < 1,
          !!extract,
        ];
      },
      [17 + i],
    );
    assert.deepEqual(r, [k, true, true, true, true, true, true, true]);
  });

test('no ar só tiro machuca; pousado, só golpe de perto', () => {
  const r = roda(() => {
    vazia(17, 5);
    P.inv = 1e9;
    bossIn(hspawn('brasinha', P.x, P.z - 6));
    const e = boss,
      f = (y, perto) => {
        e.y = y;
        const a = e.hp;
        byM = perto;
        hurtE(e, 20, false);
        byM = false;
        return e.hp < a;
      };
    return [f(8, false), f(8, true), f(0, false), f(0, true)];
  });
  assert.deepEqual(r, [true, false, false, true]);
});

test('muito tiro no ar derruba o dragão', () => {
  const r = roda(() => {
    vazia(17, 5);
    P.inv = 1e9;
    bossIn(hspawn('brasinha', P.x, P.z - 6));
    const e = boss;
    for (let i = 0; i < 80; i++) step(0.05);
    e.kt = 9;
    e.bt = 9;
    e.hp -= e.mh * 0.25;
    for (let i = 0; i < 24; i++) step(0.05);
    return [e.y < 0.3, e.ks];
  });
  assert.deepEqual(r, [true, 'tonto']);
});

test('cada dragão é mais forte que o anterior, e o primeiro é o mais fraco', () => {
  const v = roda(() => BOSS3.map(k => DRAGOES[k].hp));
  assert.deepEqual(
    v,
    v.slice().sort((a, b) => a - b),
  );
});

test('vencer a fase 16 abre o portal, guarda o saque e chega à ilha do mundo 3', () => {
  const r = roda(() => {
    S.max = 16;
    S.viu = 1;
    vazia(16);
    run.silver = 120;
    const antes = S.silver;
    openExit();
    win();
    return [
      mode,
      S.mundo,
      S.max,
      S.silver >= antes + 120,
      !!W.d3,
      [1, 2, 3].filter(abriuMundo),
      W.uses.filter(u => u.go === 'fase').length,
    ];
  });
  assert.deepEqual(r, ['lobby', 3, 17, true, true, [1, 2, 3], 1]);
});

test('quem veio de carona não pula de mundo', () => {
  const r = roda(() => {
    S.max = 4;
    S.mundo = 1;
    vazia(16);
    openExit();
    win(true);
    return [mode, S.mundo, S.max];
  });
  assert.deepEqual(r, ['lobby', 1, 4]);
});

test('culpa: todo dragão tem nome e dica', () => {
  assert.deepEqual(
    roda(() => BOSS3.filter(k => !CULPA[k])),
    [],
  );
});

test('caçadores do mundo 3 batem mais fraco que os infectados do fim do mundo 2', () => {
  const [a, b] = roda(() => {
    vazia(17);
    const a = spawn('soldado', 0, 0, 17, biomeOf(17)).dm / ETY.soldado.dmg;
    vazia(16);
    return [a, spawn('zumbi', 0, 0, 16, biomeOf(16)).dm / ETY.zumbi.dmg];
  });
  assert.ok(a < b, `${a} x ${b}`);
});

test('apanhar demais num pouso só faz o dragão voar de novo', () => {
  const r = roda(() => {
    vazia(17, 5);
    P.inv = 1e9;
    bossIn(hspawn('brasinha', P.x, P.z - 6));
    const e = boss;
    for (let i = 0; i < 600 && e.ks !== 'cansa'; i++) step(0.05);
    const a = e.ks;
    e.hp -= e.mh * 0.4;
    for (let i = 0; i < 25; i++) step(0.05);
    return [a, e.y > 1.5];
  });
  assert.deepEqual(r, ['cansa', true]);
});
