const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

test('colete absorve antes da vida', () => {
  const [colete, vida] = roda(() => {
    vazia(1);
    P.vest = 100;
    hurtP(20, 0, 0);
    return [P.vest, P.hp - maxHp()];
  });
  assert.ok(colete < 100);
  assert.equal(vida, 0);
});

test('quem joga melhor recebe mais dano', () => {
  const [f, d] = roda(() =>
    [0, 1].map(h => {
      vazia(2);
      S.hab = h;
      hurtP(20, 0, 0);
      return maxHp() - P.hp;
    }),
  );
  assert.ok(d > f * 2, `${f} ${d}`);
});

test('tiro na cabeça vale o dobro', () => {
  const [corpo, cabeca] = roda(() =>
    [1.0, 1.66].map(y => {
      vazia(1);
      const e = spawn('soldado', P.x, P.z - 6, 1, W.bm),
        l = Math.hypot(6, y - eye()),
        h = rayE(P.x, eye(), P.z, new T3.Vector3(0, (y - eye()) / l, -6 / l), 40);
      return h.e === e ? (h.head ? 2 : 1) : 0;
    }),
  );
  assert.deepEqual([corpo, cabeca], [1, 2]);
});

test('golpe pelas costas em inimigo distraído elimina na hora', () => {
  assert.equal(
    roda(() => {
      vazia(1);
      const e = spawn('pesado', P.x, P.z - 1.5, 1, W.bm);
      e.yaw = 0;
      e.st = 'idle';
      P.guns = [{ w: S.inv.find(w => w.k === 'faca'), am: 0, res: 0 }];
      P.gi = 0;
      P.yaw = 0;
      P.cd = 0;
      fire(true);
      return !!e.dead;
    }),
    true,
  );
});

test('escudo segura o tiro de frente e não o das costas', () => {
  const [frente, costas] = roda(() =>
    [Math.PI, 0].map(yaw => {
      vazia(1);
      const e = spawn('escudo', P.x, P.z - 5, 1, W.bm),
        h = e.hp;
      e.st = 'fight';
      e.yaw = yaw;
      hurtE(e, 30, false);
      return h - e.hp;
    }),
  );
  assert.ok(frente < 5 && costas >= 30, `${frente} ${costas}`);
});

test('três eliminações seguidas contam como sequência', () => {
  assert.equal(
    roda(() => {
      vazia(1);
      S.ct.combo = 0;
      P.sqT = 0;
      for (let i = 0; i < 3; i++) killE(spawn('soldado', P.x + 9 + i, P.z, 1, W.bm), false, true, false);
      return S.ct.combo;
    }),
    3,
  );
});

test('cair fora da arena custa metade da mochila', () => {
  const [antes, depois] = roda(() => {
    vazia(1);
    const p = S.silver;
    run.silver = 100;
    hurtP(9999, 0, 0);
    return [p, S.silver];
  });
  assert.equal(depois - antes, 50);
});

test('dança contagia inimigo distraído, mas não quem está atacando', () => {
  const r = roda(() => {
    vazia(1);
    const a = spawn('soldado', P.x + 3, P.z, 1, W.bm),
      b = spawn('soldado', P.x - 3, P.z, 1, W.bm);
    P.dance = 0;
    b.st = 'fight';
    b.see = true;
    return [contagia(a, 0.05), contagia(b, 0.05)];
  });
  assert.deepEqual(r, [true, false]);
});

test('gravidade da Lua faz o pulo ir mais alto', () => {
  const [n, l] = roda(() =>
    ['', 'lua'].map(m => {
      vazia(1);
      run.mut = m;
      P.inv = 99;
      inp.jump = true;
      let y = 0;
      for (let i = 0; i < 60; i++) {
        updP(0.03);
        y = Math.max(y, P.y);
      }
      return y;
    }),
  );
  assert.ok(l > n * 1.8, `${n} ${l}`);
});
