const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

test('cada cenário tem o chefe certo', () => {
  assert.deepEqual(
    roda(() =>
      [1, 3, 4, 6].map(n => {
        phase(n, false, { seed: 5 });
        return bossTipo();
      }),
    ),
    ['colosso', 'cavaleiro', 'yeti', 'maquina'],
  );
});

test('minhoca machuca quem fica parado', () => {
  const golpes = roda(() => {
    vazia(1, 3, true);
    const w = W.worms[0];
    w.dorme = 0;
    let n = 0;
    for (let i = 0; i < 1200; i++) {
      P.hp = 100;
      P.inv = 0;
      step(0.05);
      if (P.hp < 100) n++;
    }
    return n;
  });
  assert.ok(golpes >= 4, `${golpes} golpes em um minuto`);
});

test('minhoca avisa antes de saltar', () => {
  const s = roda(() => {
    vazia(1, 3, true);
    const w = W.worms[0];
    w.dorme = 0;
    let t = 0;
    for (let i = 0; i < 2000; i++) {
      P.inv = 9;
      P.hp = 100;
      step(0.05);
      if (w.m === 'aviso') t += 0.05;
      if (w.m === 'salto') return t;
    }
    return -1;
  });
  assert.ok(s > 0.6, `aviso de ${s} s`);
});

test('minhoca montada machuca soldado, fera, outra minhoca e objeto', () => {
  const r = roda(() => {
    vazia(1, 3, true);
    makeWorms(2);
    const [w, o] = W.worms;
    P.inv = 99;
    w.dorme = o.dorme = 0;
    w.ride = 'eu';
    P.ride = 0;
    P.rodeo = 0;
    P.rideT = 99;
    w.x = o.x = P.x;
    w.z = o.z = P.z;
    w.y = o.y = 0.4;
    o.stun = 0;
    const s = spawn('soldado', w.x, w.z - 1, 1, W.bm),
      f = spawn('fera', w.x + 1, w.z, 1, W.bm),
      hs = s.hp,
      hf = f.hp,
      ho = o.hp;
    addCrate(W, w.x, w.z - 2);
    const c = W.breaks.at(-1);
    w.go = [0, 1];
    updWorms(0.05);
    updWorms(0.05);
    return [s.hp < hs, f.hp < hf, o.hp < ho, !!c.dead];
  });
  assert.deepEqual(r, [true, true, true, true]);
});

test('minhoca montada derruba casa se insistir', () => {
  assert.equal(
    roda(() => {
      vazia(1, 3, true);
      const w = W.worms[0],
        h = W.houses[0];
      P.inv = 999;
      w.dorme = 0;
      w.ride = 'eu';
      P.ride = 0;
      P.rodeo = 0;
      w.x = h.cx;
      w.z = h.z1 + 3;
      w.y = 0.4;
      w.yaw = 0;
      w.go = [0, 1];
      for (let i = 0; i < 60 && !h.fim; i++) {
        P.rideT = 30;
        P.x = w.x;
        P.z = w.z;
        w.x = h.cx;
        w.yaw = 0;
        updWorms(0.05);
      }
      return !!h.fim;
    }),
    true,
  );
});

const luta = `
  vazia(1, 11);
  P.inv = 1e9;
  run.b = 1;
  bossIn(hspawn('colosso', P.x, P.z - 20));
  const e = boss;`;

test('Verme embaixo da areia não leva dano', () => {
  assert.deepEqual(
    roda(eval(`() => {${luta} pinta5(e, 0.05); const h = e.hp; hurtE(e, 100, true); return [e.oculto, h - e.hp]; }`)),
    [true, 0],
  );
});

test('Verme passa por todos os ataques e fica visível entre eles', () => {
  const v = roda(
    eval(`() => {${luta} const v = new Set(); let fora = 0;
      for (let i = 0; i < 3600; i++) { step(0.05); v.add(e.ks); if (!e.oculto) fora++; }
      return [[...v].sort(), fora / 3600]; }`),
  );
  for (const k of ['aviso', 'cospe', 'fundo', 'salto', 'suga']) assert.ok(v[0].includes(k), k + ' não apareceu');
  assert.ok(v[1] > 0.3, 'exposto só ' + v[1]);
});

test('barril engolido no redemoinho deixa o Verme tonto', () => {
  assert.deepEqual(
    roda(
      eval(`() => {${luta} e.ks = 'suga'; e.kt = 9; e.suT = 0; e.y = 2; pinta5(e, 0.05);
        addBarrel(W, e.x + 6, e.z); const b = W.breaks.at(-1), h = e.hp;
        for (let i = 0; i < 40 && e.ks !== 'tonto'; i++) step(0.05);
        return [e.ks, !!b.dead, e.hp < h]; }`),
    ),
    ['tonto', true, true],
  );
});

test('cabeça do Verme sente mais, e tonto sente mais ainda', () => {
  const [c, k, t] = roda(() => [
    danoColosso({ ks: 'cospe' }, 10, false),
    danoColosso({ ks: 'cospe' }, 10, true),
    danoColosso({ ks: 'tonto' }, 10, false),
  ]);
  assert.ok(c < k && k < t);
});

test('Verme derrotado abre a saída', () => {
  assert.equal(
    roda(eval(`() => {${luta} hitE(e, 1e7, true, true, false, ''); passa(5); return !!extract && !E.includes(e); }`)),
    true,
  );
});

test('Yeti fica tonto ao rolar contra uma coluna', () => {
  assert.equal(
    roda(() => {
      vazia(4, 11);
      P.inv = 1e9;
      run.b = 1;
      bossIn(hspawn('yeti', P.x, P.z - 14));
      const e = boss;
      coluna(e.x, e.z + 5);
      e.yaw = Math.PI;
      e.ks = 'rola';
      e.kt = 3;
      for (let i = 0; i < 40 && e.ks !== 'tonto'; i++) step(0.05);
      return e.ks;
    }),
    'tonto',
  );
});

test('anel do Yeti pega quem está no chão e perdoa quem pula', () => {
  const [chao, ar] = roda(() =>
    [0, 1.2].map(y => {
      vazia(4, 11);
      P.y = y;
      anel(P.x + 3, P.z, 30);
      for (let i = 0; i < 12; i++) updGelo(0.05);
      return maxHp() - P.hp;
    }),
  );
  assert.ok(chao > 0);
  assert.equal(ar, 0);
});

test('telhado protege da pedra que cai', () => {
  const [dentro, fora] = roda(() =>
    [1, 0].map(d => {
      vazia(1, 11);
      if (d) {
        P.x = W.houses[0].cx;
        P.z = W.houses[0].cz;
      }
      pedra(P.x, P.z, 40);
      for (let i = 0; i < 40; i++) updGelo(0.05);
      return maxHp() - P.hp;
    }),
  );
  assert.equal(dentro, 0);
  assert.ok(fora > 0);
});

test('cenário muda com o chefe e alivia depois', () => {
  const r = roda(() => {
    const o = {};
    for (const n of [1, 2, 3, 4, 5, 6, 7]) {
      vazia(n, 11);
      P.inv = 1e9;
      updClima(0.05);
      const a = W.cl;
      boss = { ty: 'x', dead: 1, x: 0, z: 0 };
      for (let i = 0; i < 200; i++) updClima(0.05);
      const b = W.cl;
      boss = null;
      extract = { x: 0, z: 0 };
      for (let i = 0; i < 200; i++) updClima(0.05);
      o[W.kind] = [a < 0.1, b === 1, W.cl < 0.5];
    }
    return o;
  });
  assert.equal(Object.keys(r).length, 7);
  for (const k in r) assert.deepEqual(r[k], [true, true, true], k);
});

test('rádio: a defesa termina e o sinal cai duas vezes', () => {
  const [quedas, feito] = roda(() => {
    vazia(3, 5);
    P.inv = 1e9;
    const o = W.objs.find(o => o.k === 'radio'),
      p = o.pts[0];
    for (const q of W.objs) if (q !== o) q.got = q.need;
    P.x = p.x + 1;
    P.z = p.z + 1;
    ligaRadio();
    let n = 0;
    for (let i = 0; i < 3000 && run.def; i++) {
      director(0.05);
      if (run.def?.fa) {
        n++;
        giraAntena();
      }
    }
    return [n, o.got];
  });
  assert.deepEqual([quedas, feito], [2, 1]);
});
