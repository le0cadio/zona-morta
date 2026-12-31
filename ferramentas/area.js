// Descobre quais áreas do jogo uma mudança tocou e roda só os testes delas.
//   npm run area                      compara com origin/main e mostra as áreas e os agentes
//   npm run area -- --roda            também roda os testes
//   npm run area -- movimento --roda  escolhe a área na mão
//   npm run area -- online --roda --tudo  inclui a suíte de rede inteira, que leva 9 minutos
//   npm run area -- --desde <commit>  compara com outro ponto
const { execFileSync, spawn } = require('node:child_process');
const path = require('node:path');
const AREAS = require('./areas.json');
const RAIZ = path.join(__dirname, '..');

// de quem é cada arquivo alterado: do jogo, de um teste ou de ninguém
function areasDe(arquivos) {
  const achou = new Set();
  for (const f of arquivos)
    for (const [nome, a] of Object.entries(AREAS)) {
      const src = f.startsWith('frontend/src/') ? f.slice(13) : '';
      if (
        (src && a.arquivos.some(p => (p.endsWith('/') ? src.startsWith(p) : src === p))) ||
        a.navegador.some(t => f === 'tests/navegador/' + t) ||
        a.unidade.some(t => f === `tests/unidade/${t}.test.js`)
      )
        achou.add(nome);
    }
  return Object.keys(AREAS).filter(n => achou.has(n));
}
const testesDe = nomes => ({
  unidade: [...new Set(nomes.flatMap(n => AREAS[n].unidade))],
  navegador: [...new Set(nomes.flatMap(n => AREAS[n].navegador))],
});
function mudados(desde) {
  const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8' }).split('\n').filter(Boolean);
  return [...new Set([...git('diff', '--name-only', desde), ...git('ls-files', '--others', '--exclude-standard')])];
}
module.exports = { AREAS, areasDe, testesDe };

if (require.main === module) {
  const a = process.argv.slice(2),
    i = a.indexOf('--desde'),
    desde = i >= 0 ? a.splice(i, 2)[1] : 'origin/main',
    pedidas = a.filter(x => !x.startsWith('--')),
    ruim = pedidas.find(x => !AREAS[x]);
  if (ruim) throw new Error(`Área desconhecida: ${ruim}. Use: ${Object.keys(AREAS).join(', ')}`);
  const nomes = pedidas.length ? pedidas : areasDe(mudados(desde)),
    t = testesDe(nomes);
  // para o CI
  if (a.includes('--json')) {
    console.log(JSON.stringify({ areas: nomes, ...t }));
    process.exit(0);
  }
  if (!nomes.length) console.log('Nenhuma área do jogo mudou.');
  for (const n of nomes) console.log(`${n}: ${AREAS[n].cuida}\n  agente: testador-${n}`);
  if (a.includes('--roda') && nomes.length) roda(t, a.includes('--tudo'));
}

// dois testes por vez, e nenhum passa de 2 minutos: quem espera demais não entrega
async function roda(t, tudo) {
  const t0 = Date.now(),
    fila = [
      ...[...t.navegador].map(n => [n, 'python3', ['tests/navegador/' + n]]),
      ['smoke.py', 'python3', ['tests/navegador/smoke.py']],
      ...t.unidade.map(u => ['unidade ' + u, 'node', ['--test', `tests/unidade/${u}.test.js`]]),
    ].filter(([n]) => n !== 'rede.py' || tudo),
    falhou = [];
  if (!tudo && t.navegador.includes('rede.py'))
    console.log('rede.py inteiro fica para o GitHub. Aqui, só o caso da mudança: rede.py 1 <parte do nome>');
  const um = ([nome, cmd, args]) =>
    new Promise(ok => {
      const ini = Date.now(),
        p = spawn(cmd, args, { cwd: RAIZ, timeout: tudo ? 9e5 : 12e4 });
      let s = '';
      p.stdout.on('data', d => (s += d));
      p.stderr.on('data', d => (s += d));
      p.on('close', c => {
        console.log(`${c === 0 ? 'ok   ' : 'FALHA'} ${nome} (${Math.round((Date.now() - ini) / 1000)} s)`);
        if (c !== 0) {
          falhou.push(nome);
          console.log(s.split('\n').slice(-30).join('\n'));
        }
        ok();
      });
    });
  const linha = async () => {
    while (fila.length) await um(fila.shift());
  };
  await Promise.all([linha(), linha()]);
  console.log(
    `${falhou.length ? 'FALHOU: ' + falhou.join(', ') : 'tudo certo'} em ${Math.round((Date.now() - t0) / 1000)} s`,
  );
  if (falhou.length) process.exitCode = 1;
}
