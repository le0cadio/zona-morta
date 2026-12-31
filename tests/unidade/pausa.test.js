const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abre } = require('./jogo.js');
const { comPausa } = require('../../ferramentas/pausa.js');
const F = path.join(__dirname, '../../frontend');
const le = f => JSON.parse(fs.readFileSync(path.join(F, f), 'utf8'));

test('a entrada do site e o aviso para quem está jogando dizem a mesma coisa', () => {
  const v = le('vercel.json');
  assert.equal(!!v.redirects, le('estado.json').pausado);
  assert.deepEqual(comPausa(v, !!v.redirects), v);
});

test('pausar é temporário e religar deixa a configuração como era', () => {
  const v = comPausa(le('vercel.json'), false),
    p = comPausa(v, true);
  assert.equal(v.redirects, undefined);
  assert.deepEqual(
    p.redirects.map(r => [r.source, r.destination, r.permanent]),
    [
      ['/', '/pausado.html', false],
      ['/index.html', '/pausado.html', false],
    ],
  );
  assert.deepEqual(comPausa(p, false), v);
});

test('desligado no meio da fase, a partida volta igual mesmo dias depois', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(2, false, { seed: 4 });
    run.silver = 222;
    P.hp = 61;
    location.replace = () => {};
    desliga();
    // uma semana depois, abrindo de novo
    desligando = false;
    S.sess.t -= 7 * 24 * 36e5;
    mode = 'title';
    return [!!temSessao(), voltaSessao(), mode, run.n, run.silver, P.hp, S.sess.pausa];
  });
  assert.deepEqual(r, [true, true, 'play', 2, 222, 61, null]);
});
