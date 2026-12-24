// Servidor de encontro: apresenta o aparelho de um jogador ao de outro.
// Os dados da partida NÃO passam por aqui; eles vão direto de um aparelho para o outro.
//
//   PORT          porta (padrão 9000)
//   ORIGENS       sites que podem usar o servidor, separados por vírgula. Vazio libera qualquer um
//   SERVIR_JOGO   "1" também entrega a pasta frontend, útil para desenvolver
const path = require('node:path');
const http = require('node:http');
const express = require('express');
const { ExpressPeerServer } = require('peer');

const PORT = Number(process.env.PORT) || 9000;
const ORIGENS = (process.env.ORIGENS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);
const PREFIXO = 'zona-morta-v1-';

const app = express();
const server = http.createServer(app);
app.disable('x-powered-by');
app.get('/saude', (_, res) => res.json({ ok: true }));

// só páginas autorizadas abrem conexão
const permitida = origem => !ORIGENS.length || ORIGENS.includes(origem);
app.use('/encontro', (req, res, next) => (permitida(req.headers.origin || '') ? next() : res.sendStatus(403)));

const encontro = ExpressPeerServer(server, {
  path: '/',
  allow_discovery: false, // ninguém lista quem está online
  concurrent_limit: 2000,
  alive_timeout: 60000,
});
encontro.on('connection', cliente => {
  // só códigos do jogo; o resto é desligado
  if (!cliente.getId().startsWith(PREFIXO)) cliente.getSocket()?.close();
});
app.use('/encontro', encontro);

if (process.env.SERVIR_JOGO === '1') app.use(express.static(path.join(__dirname, '..', 'frontend')));

server.listen(PORT, () => console.log(`Zona Morta: http://localhost:${PORT}`));
