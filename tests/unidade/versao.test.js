const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { sobe } = require('../../ferramentas/versao.js');

test('versão: cada tipo sobe o seu número e zera os seguintes', () => {
  assert.equal(sobe('0.2.3.4', 'fix'), '0.2.3.5');
  assert.equal(sobe('0.2.3.4', 'feature'), '0.2.4.0');
  assert.equal(sobe('0.2.3.4', 'mundo'), '0.3.0.0');
  assert.equal(sobe('0.2.3.4', 'lancamento'), '1.0.0.0');
  assert.throws(() => sobe('0.2.3.4', 'outro'));
});

test('a versão do jogo é a mais nova do CHANGELOG', () => {
  const le = p => fs.readFileSync(path.join(__dirname, '../..', p), 'utf8');
  const jogo = /VERSAO = '(\d+\.\d+\.\d+\.\d+)'/.exec(le('frontend/src/nucleo/sorteio.js'))?.[1];
  const log = /\n## (\d+\.\d+\.\d+\.\d+)/.exec(le('CHANGELOG.md'))?.[1];
  assert.ok(jogo);
  assert.equal(jogo, log);
});
