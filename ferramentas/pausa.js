// Tira o jogo do ar e desconecta quem está jogando, ou coloca de volta.
//   npm run pausa -- liga      depois é só commitar e enviar: em até 30 segundos todos saem, com o progresso salvo
//   npm run pausa -- desliga   o jogo volta, e quem está na página de pausa entra sozinho
const fs = require('node:fs');
const path = require('node:path');
const F = path.join(__dirname, '../frontend');

function comPausa(vercel, liga) {
  const { $schema, redirects, ...resto } = vercel;
  const novo = liga
    ? ['/', '/index.html'].map(source => ({ source, destination: '/pausado.html', permanent: false }))
    : null;
  return { $schema, ...(novo ? { redirects: novo } : {}), ...resto };
}
module.exports = { comPausa };

if (require.main === module) {
  const q = process.argv[2];
  if (q !== 'liga' && q !== 'desliga') throw new Error('Use: npm run pausa -- liga, ou npm run pausa -- desliga');
  const v = path.join(F, 'vercel.json');
  fs.writeFileSync(v, JSON.stringify(comPausa(JSON.parse(fs.readFileSync(v, 'utf8')), q === 'liga'), null, 2) + '\n');
  fs.writeFileSync(path.join(F, 'estado.json'), JSON.stringify({ pausado: q === 'liga' }) + '\n');
  console.log(q === 'liga' ? 'Pausa pronta para enviar' : 'Volta pronta para enviar');
}
