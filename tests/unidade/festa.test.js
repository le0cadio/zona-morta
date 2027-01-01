const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

test('a faixa do céu aparece até a data marcada e some sozinha com o jogo aberto', () => {
  const { roda } = abre();
  const r = roda(() => {
    act('lobby');
    FESTA.ate = Date.now() + 1e6;
    step(0.05);
    const a = faixa.visible;
    FESTA.ate = Date.now() - 1;
    step(0.05);
    return [a, faixa.visible];
  });
  assert.deepEqual(r, [true, false]);
});
