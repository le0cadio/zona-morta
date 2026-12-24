# Backend

Servidor de encontro do cooperativo. Ele só apresenta um aparelho ao outro: a partida vai direto entre os jogadores.

O jogo publicado ainda usa o serviço gratuito do PeerJS. Este servidor existe para desenvolver sem depender dele e para o dia em que o projeto tiver hospedagem própria ([#17](https://github.com/le0cadio/zona-morta/issues/17)).

```bash
cd backend
npm install
npm run dev     # jogo e servidor em http://localhost:9000
```

Para o jogo usar este servidor, edite `frontend/src/config.js`:

```js
window.ZM_PEER = { host: 'localhost', port: 9000, path: '/encontro', secure: false };
```

| Variável | Para que serve |
|---|---|
| `PORT` | Porta. Padrão 9000 |
| `ORIGENS` | Sites autorizados, separados por vírgula |
| `SERVIR_JOGO` | `1` entrega também a pasta `frontend` |
