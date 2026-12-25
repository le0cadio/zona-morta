const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { AREAS, areasDe, testesDe } = require('../../ferramentas/area.js');
const { parecida } = require('../../ferramentas/issue.js');
const RAIZ = path.join(__dirname, '../..');

test('mexeu na roupa, só a área de aparência testa', () => {
  assert.deepEqual(areasDe(['frontend/src/interface/vestiario.js', 'CHANGELOG.md']), ['aparencia']);
  assert.deepEqual(areasDe(['frontend/src/jogo/jogador.js']), ['movimento']);
  assert.deepEqual(areasDe(['README.md', 'docs/arquitetura.md']), []);
  assert.deepEqual(testesDe(['movimento', 'telas']).navegador, ['toque.py', 'tela.py', 'mapa.py']);
});

test('cada área tem agente, e tudo que ela cita existe', () => {
  for (const [n, a] of Object.entries(AREAS)) {
    const t = fs.readFileSync(path.join(RAIZ, `.claude/agents/testador-${n}.md`), 'utf8');
    assert.match(t, new RegExp(`^---\\nname: testador-${n}\\n`));
    for (const f of a.arquivos) assert.ok(fs.existsSync(path.join(RAIZ, 'frontend/src', f)), f);
    for (const f of a.navegador) assert.ok(fs.existsSync(path.join(RAIZ, 'tests/navegador', f)), f);
    for (const f of a.unidade) assert.ok(fs.existsSync(path.join(RAIZ, `tests/unidade/${f}.test.js`)), f);
  }
});

test('todo arquivo do jogo tem uma área responsável, ou está na lista dos que ninguém testa à parte', () => {
  const lista = d =>
    fs
      .readdirSync(path.join(RAIZ, d), { withFileTypes: true })
      .flatMap(f => (f.isDirectory() ? lista(`${d}/${f.name}`) : [`${d}/${f.name}`]));
  const sem = lista('frontend/src').filter(f => !areasDe([f]).length);
  assert.deepEqual(sem.sort(), [
    'frontend/src/audio/efeitos.js',
    'frontend/src/audio/musica.js',
    'frontend/src/interface/atualizacao.js',
    'frontend/src/jogo/cena.js',
    'frontend/src/jogo/diversao.js',
    'frontend/src/jogo/efeitos.js',
  ]);
});

test('issue repetida é reconhecida pelo título', () => {
  assert.ok(parecida('Aviso do cofre encosta no texto da missão no celular', 'Aviso do cofre encosta no texto'));
  assert.ok(!parecida('Convidado que reabre a fase não volta ao grupo', 'Placar do grupo no fim da fase'));
  assert.ok(!parecida('Aviso do cofre encosta no texto da missão', 'Carrinho da escolta passa por dentro de casa'));
});
