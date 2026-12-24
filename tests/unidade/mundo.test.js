const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

test('parede segura o tiro e o vão livre deixa passar', () => {
  const r = roda(() => {
    const w = newWorld('x', 20, 20);
    solid(w, 0, 0, -5, 4, 3, 1);
    return [ray(w, 0, 1, 0, 0, 0, -1, 30).t, ray(w, 6, 1, 0, 0, 0, -1, 30).hit];
  });
  assert.ok(Math.abs(r[0] - 4.5) < 0.01);
  assert.equal(r[1], null);
});

test('colisão ignora o que já foi destruído', () => {
  assert.deepEqual(
    roda(() => {
      const w = newWorld('x', 20, 20),
        b = solid(w, 0, 0, 0, 2, 2, 2),
        a = !!hits(w, 0, 0, 0, 0.3, 1);
      b.dead = true;
      return [a, !!hits(w, 0, 0, 0, 0.3, 1)];
    }),
    [true, false],
  );
});

test('o caminho contorna a parede', () => {
  const r = roda(() => {
    const w = newWorld('x', 20, 20);
    solid(w, 0, 0, 0, 20, 3, 1);
    navGrid(w);
    flow(w, 0, -8);
    let x = 0,
      z = 8;
    for (let i = 0; i < 400 && Math.hypot(x, z + 8) > 1.2; i++) {
      const f = flowDir(w, x, z);
      if (!f) break;
      x += f[0] * 0.2;
      z += f[1] * 0.2;
      if (hits(w, x, 0, z, 0.2, 1)) return 'atravessou';
    }
    return Math.hypot(x, z + 8) < 1.5 ? 'chegou' : 'parou';
  });
  assert.equal(r, 'chegou');
});

for (let n = 1; n <= 7; n++)
  test(`fase ${n}: a mesma semente gera o mesmo mapa e os mesmos inimigos`, () => {
    const [a, b] = roda(
      n =>
        [0, 1].map(() => {
          phase(n, false, { seed: 991 + n });
          return [W.boxes.length, W.chests.length, run.mut, JSON.stringify(E.map(e => [e.ty, e.x, e.z]))];
        }),
      n,
    );
    assert.deepEqual(a, b);
  });

test('objetivos e chefe ficam em lugar alcançável em 35 mapas', () => {
  const ruins = roda(() => {
    const v = [];
    for (let n = 1; n <= 7; n++)
      for (let s = 0; s < 5; s++) {
        phase(n, false, { seed: s * 7919 + n });
        flow(W, ...W.start);
        const ok = (x, z) => {
          for (let a = -2; a < 3; a++)
            for (let b = -2; b < 3; b++)
              if (W.nav.d[(((z + W.hz) | 0) + b) * W.nav.nx + ((x + W.hx) | 0) + a] >= 0) return true;
          return false;
        };
        if (!ok(...W.boss)) v.push(['chefe', n, s]);
        for (const e of E) if (!ok(e.x, e.z)) v.push([e.ty, n, s]);
      }
    return v;
  });
  assert.deepEqual(ruins, []);
});

test('casa derrubada deixa de existir para a colisão', () => {
  const r = roda(() => {
    vazia(1);
    const h = W.houses[0],
      n = W.houses.length;
    derruba(W.casas.indexOf(h));
    derruba(W.casas.indexOf(h));
    return [n - W.houses.length, h.bx.every(b => b.dead)];
  });
  assert.deepEqual(r, [1, true]);
});
