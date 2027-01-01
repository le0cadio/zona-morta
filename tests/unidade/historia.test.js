const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

test('conta marcada volta uma vez ao ponto da história e depois segue normal', () => {
  const { roda } = abre();
  const r = roda(() => {
    VOLTA[resumoConta('ABCDEF')] = 13;
    const d = {
        ...fresh(),
        code: 'ABCDEF',
        max: 19,
        mundo: 3,
        silver: 321,
        sess: { t: 1, f: { r: { n: 18 } }, g: null },
      },
      a = migrate(d);
    a.max = 17;
    const b = migrate(a),
      outra = migrate({ ...fresh(), code: 'QQQQQQ', max: 19, mundo: 3 }),
      antes = migrate({ ...fresh(), code: 'ABCDEF', max: 4 });
    S = b;
    const cod = saveCode();
    loadCode(cod);
    return [
      a.mundo,
      a.silver,
      a.sess.f,
      migrate(d).max,
      b.max,
      outra.max,
      antes.max,
      migrate(JSON.parse(JSON.stringify(S))).max,
    ];
  });
  assert.deepEqual(r, [2, 321, null, 13, 17, 19, 4, 17]);
});

test('portal dos mundos: um só na ilha, e mundo fechado não abre', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.viu = 1;
    const v = [];
    for (const [max, mundo] of [
      [3, 1],
      [13, 2],
      [17, 3],
    ]) {
      S.max = max;
      S.mundo = mundo;
      lobby();
      const n = W.uses.filter(u => String(u.go).startsWith('mundo')).length;
      for (const m of [1, 2, 3]) {
        S.mundo = mundo;
        act('mundo' + m);
        v.push(S.mundo === m);
      }
      v.push(n);
    }
    return v;
  });
  assert.deepEqual(r, [true, false, false, 1, true, true, false, 1, true, true, true, 1]);
});
