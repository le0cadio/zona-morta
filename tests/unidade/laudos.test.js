const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const PASTA = path.join(__dirname, '../../docs/laudos');

for (const f of fs.readdirSync(PASTA).filter(f => /^\d/.test(f)))
  test(`laudo ${f}: diz o que está bom, e todo problema tem issue ou correção`, () => {
    const t = fs.readFileSync(path.join(PASTA, f), 'utf8');
    assert.match(t, /\*\*(NÃO OK|OK), nota \d/);
    assert.match(t, /## O que está bom\n\n- /);
    const linhas = t
      .split('## O que não está')[1]
      .split('\n## ')[0]
      .split('\n')
      .filter(l => l.startsWith('| ') && !l.startsWith('| Problema'));
    for (const l of linhas)
      assert.match(l, /#\d+|corrigido na \d+\.\d+\.\d+\.\d+|não se confirmou/, 'sem destino: ' + l);
  });
