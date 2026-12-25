// Um agente testador registra um problema. Não repete issue que já está aberta.
//   npm run issue -- --area online --prioridade media --titulo "..." --corpo "..."
const { spawnSync } = require('node:child_process');
const AREAS = require('./areas.json');
const REPO = 'repos/le0cadio/zona-morta';

const limpa = t =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9 ]/g, '')
    .split(' ')
    .filter(p => p.length > 3);
// duas issues falam do mesmo problema quando a maior parte das palavras do título bate
function parecida(a, b) {
  const x = new Set(limpa(a)),
    y = new Set(limpa(b)),
    comum = [...x].filter(p => y.has(p)).length;
  return comum >= 3 && comum / Math.max(x.size, y.size) >= 0.5;
}
module.exports = { parecida };

if (require.main === module) {
  const v = {},
    a = process.argv.slice(2);
  for (let i = 0; i < a.length; i += 2) v[a[i].replace(/^--/, '')] = a[i + 1];
  if (!v.titulo || !v.corpo || (v.area !== 'jogo' && !AREAS[v.area]))
    throw new Error('Use --area <área ou jogo> --titulo "..." --corpo "..." [--prioridade alta|media|baixa]');
  const gh = (args, dados) => {
    const r = spawnSync('gh', ['api', ...args], { input: dados ? JSON.stringify(dados) : undefined, encoding: 'utf8' });
    if (r.status) throw new Error(r.stderr);
    return JSON.parse(r.stdout);
  };
  const abertas = [];
  for (let p = 1; p < 6; p++) {
    const l = gh(['-X', 'GET', `${REPO}/issues?state=open&per_page=100&page=${p}`]);
    abertas.push(...l.filter(q => !q.pull_request));
    if (l.length < 100) break;
  }
  const igual = abertas.find(q => parecida(q.title, v.titulo));
  if (igual) {
    console.log(`Já existe: #${igual.number} ${igual.title}`);
  } else {
    const p = ['alta', 'media', 'baixa'].includes(v.prioridade) ? v.prioridade : 'media';
    const n = gh([`${REPO}/issues`, '--input', '-'], {
      title: v.titulo,
      body: `${v.corpo}\n\nÁrea: ${v.area}. Aberta pelo agente testador.`,
      labels: ['testador', 'prioridade-' + p],
    });
    console.log(`Aberta: #${n.number} ${n.title}`);
  }
}
