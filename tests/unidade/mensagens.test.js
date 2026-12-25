// Dois tipos de mensagem com o mesmo nome já expulsaram gente do grupo: o grito usava o código da conferência.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '../../frontend/src');
const rede = fs.readFileSync(path.join(SRC, 'rede/cooperativo.js'), 'utf8');
const corpo = nome => {
  const i = rede.indexOf(`\n  function ${nome}(`);
  assert.ok(i > 0, 'não achei ' + nome);
  return rede.slice(i, rede.indexOf('\n  }\n', i));
};
const casos = t => [...t.matchAll(/case '(\w+)'/g)].map(m => m[1]);
const arquivos = d =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap(f =>
      f.isDirectory() ? arquivos(path.join(d, f.name)) : f.name.endsWith('.js') ? [path.join(d, f.name)] : [],
    );

test('mensagem do jogo nunca tem o mesmo nome de mensagem do grupo', () => {
  const jogo = new Set(casos(corpo('player')));
  for (const f of arquivos(SRC))
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/net\.cast\(\{\s*t: '(\w+)'/g)) jogo.add(m[1]);
  assert.ok(jogo.size > 30);
  const repetidas = [...new Set(casos(corpo('game')))].filter(t => jogo.has(t));
  assert.deepEqual(repetidas, []);
});

test('cada tipo aparece uma vez só em cada lista', () => {
  for (const f of ['player', 'game']) {
    const l = casos(corpo(f));
    assert.deepEqual(
      l.filter((t, i) => l.indexOf(t) !== i),
      [],
      f,
    );
  }
});
