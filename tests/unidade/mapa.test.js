const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

test('mapa grande mostra tudo da fase, em todas as fases', () => {
  const r = roda(() => {
    const ruim = [];
    for (let n = 1; n <= 16; n++) {
      phase(n, false, { seed: 7 });
      const L = itensMapa(),
        q = t => L.filter(o => o.t === t).length;
      if (q('bau') !== W.chests.filter(c => !c.open).length) ruim.push(n + ' baús');
      if (q('inimigo') + q('forte') + q('chefe') !== E.filter(e => !e.dead).length) ruim.push(n + ' inimigos');
      if (q('bicho') !== (W.worms || []).length) ruim.push(n + ' bichos');
      for (const o of ativos()) if (o.pts.length && q('objetivo') + q('area') === 0) ruim.push(n + ' objetivo ' + o.k);
      if (L.some(o => !MARCA[o.t] || !isFinite(o.x) || !isFinite(o.z))) ruim.push(n + ' marca');
      mapaG();
      if (ui !== 'mapa') ruim.push(n + ' não abriu');
      pintaMapa();
      act('fechar');
      if (ui) ruim.push(n + ' não fechou');
    }
    return ruim;
  });
  assert.deepEqual(r, []);
});

test('bicho que sumiu sai do mapa grande', () => {
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    const q = () => itensMapa().filter(o => o.t === 'bicho').length,
      a = q();
    someBicho(W.worms[0]);
    return a - q();
  });
  assert.equal(r, 1);
});
