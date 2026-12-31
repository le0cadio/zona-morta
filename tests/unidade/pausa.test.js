const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const F = path.join(__dirname, '../../frontend');

// pausar: "redirects" em vercel.json manda a entrada para pausado.html. Religar: apagar "redirects".
test('a pausa é temporária, cobre as duas entradas e não carrega o jogo', () => {
  const r = JSON.parse(fs.readFileSync(path.join(F, 'vercel.json'), 'utf8')).redirects || [];
  if (r.length) assert.deepEqual(r.map(q => q.source).sort(), ['/', '/index.html']);
  for (const q of r) {
    assert.equal(q.destination, '/pausado.html');
    assert.equal(q.permanent, false);
  }
  assert.ok(!/<script/.test(fs.readFileSync(path.join(F, 'pausado.html'), 'utf8')));
});
