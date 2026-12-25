// Sobe a versão do jogo e abre a entrada no CHANGELOG.
//   npm run versao fix "Portal não abria na selva"
// Formato: lançamento.mundo.feature.fix
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const POS = { lancamento: 0, mundo: 1, feature: 2, fix: 3 };

function sobe(versao, tipo) {
  if (!(tipo in POS)) throw new Error('Use: ' + Object.keys(POS).join(', '));
  const n = versao.split('.').map(Number);
  n[POS[tipo]]++;
  return n.map((v, i) => (i > POS[tipo] ? 0 : v)).join('.');
}
module.exports = { sobe };

if (require.main === module) {
  const [tipo, ...texto] = process.argv.slice(2);
  if (!texto.length) throw new Error('Diga o que mudou: npm run versao fix "texto"');
  const js = path.join(RAIZ, 'frontend/src/nucleo/sorteio.js'),
    log = path.join(RAIZ, 'CHANGELOG.md'),
    src = fs.readFileSync(js, 'utf8'),
    atual = /VERSAO = '([\d.]+)'/.exec(src)[1],
    nova = sobe(atual, tipo),
    dia = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  fs.writeFileSync(js, src.replace(`VERSAO = '${atual}'`, `VERSAO = '${nova}'`));
  const antes = fs.readFileSync(log, 'utf8'),
    i = antes.indexOf('\n## ');
  fs.writeFileSync(log, antes.slice(0, i) + `\n## ${nova} (${dia})\n\n- ${texto.join(' ')}\n` + antes.slice(i));
  console.log(atual + ' -> ' + nova);
}
