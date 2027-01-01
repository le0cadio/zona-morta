# Arquitetura

O jogo é JavaScript puro, sem etapa de build. Os arquivos são scripts clássicos carregados em ordem pelo `frontend/index.html` e compartilham o mesmo escopo: uma função de um arquivo pode ser usada em outro sem `import`.

A ordem importa só para o que roda durante a carga (constantes e classes). Arquivo novo precisa entrar no `index.html`.

## Pastas

| Pasta | O que tem |
|---|---|
| `frontend/src/nucleo` | Dados das armas e cenários, save, conquistas, missões |
| `frontend/src/audio` | Efeitos e trilha, gerados na hora |
| `frontend/src/modelos` | Armas, personagem, criaturas e animações |
| `frontend/src/mundo` | Geração dos mapas, colisão e caminhos |
| `frontend/src/jogo` | Regras: combate, inimigos, chefes, fases, câmera |
| `frontend/src/rede` | Cooperativo |
| `frontend/src/interface` | HUD, janelas e controles |
| `frontend/src/estilos` | CSS |
| `frontend/vendor` | Three.js e PeerJS, sem alteração |
| `backend` | Servidor de encontro do cooperativo |
| `tests` | Unitários em `unidade`, automáticos em `navegador` |

## Ideias centrais

**Laço.** `step(dt)` em `jogo/laco.js` atualiza tudo. Os testes chamam `step` direto, sem esperar o relógio.

**Mapas com semente.** Dois aparelhos geram o mesmo mapa a partir do mesmo número. Na geração use sempre `rnd`, `pick`, `shuffle` e `RND`, nunca `Math.random` nem `sort` aleatório.

**Cooperativo.** Quem abre o mundo manda nos inimigos. Os convidados enviam acertos e recebem posições. Cada jogador calcula o próprio dano e tem o próprio loot. Tudo que chega pela rede é validado em `rede/cooperativo.js`.

**Caminhos.** `navGrid` marca as células bloqueadas e `flow` espalha a distância até o alvo. `spot` só devolve lugares alcançáveis a pé.

**Dificuldade.** `S.hab` vai de 0 a 1 e muda dano recebido, pontaria, reação e vida dos inimigos conforme o desempenho.

**Save.** Fica no `localStorage`. Ao mudar o formato, trate o antigo em `migrate()`.

**Animação.** O boneco tem um giro por membro e o tronco leva cabeça, braços e arma. As poses ficam em `modelos/animacao.js`; dança nova entra em `PASSOS` e em `DANCES`.

**Eventos.** `sorteiaEvento` escolhe pela semente, então o grupo recebe o mesmo. Cada evento é consultado com `evento('nome')`.

**Cenário mutável.** `jogo/clima.js` guarda as cores finais de cada lugar em `CLIMA` e o que acontece nele em `CENA`. O quanto mudou vai de 0 a 1 em `W.cl`.

**Mundos.** Fases 1 a 8 são o mundo 1; da 9 à 16, o mundo 2; da 17 à 24, o mundo 3 (`mundo/dragonico.js` e `jogo/dragoes.js`), e daí em diante o mundo 3 repete. `mundoDe(n)` e `baseDe(n)` dizem qual é qual. O mundo 2 usa os mesmos geradores com `comTinta`, que inverte toda cor criada enquanto está ligada. Regras, missões e pistas ficam em `mundo/invertido.js`.

**Chefes por golpes.** `jogo/titas.js` descreve cada chefe em `TITAS`: golpes, fraqueza e esferas de acerto. O corpo entra em `CORPOS`. Estado novo de chefe precisa entrar também na lista `KS` de `rede/cooperativo.js`, sempre no fim.

**Troca.** Em `interface/troca.js`, um dos lados é o líder e só ele fecha a troca. Quem confirma fica travado até a resposta, para nenhum item sumir nem duplicar.

**Missões.** `jogo/missoes.js` descreve cada missão em `MISSAO` pelo jeito de jogar: usar, círculo, tiro, levar, janela de tempo ou carrinho. O modelo entra em `MODELO`, o texto em `OBJ` e a ordem das etapas em `ORDEM1` e `ORDEM2`. Missão com `extra` é opcional e não trava a fase.

**Origem do dano.** `hurtP` e `hitT` sempre recebem quem causou. A tela de queda usa `CULPA`, em `jogo/culpa.js`, para dizer quem derrubou e o que fazer diferente.

**Troca de dono.** Se o dono do mundo some, `vigiaDono` elege quem ficou com o menor código e `assume` refaz os inimigos como locais. Cada troca soma 1 em `ep`. Quando dois lados se reencontram com donos diferentes, `confereGrupo` compara `valor`: quem ficou congelado perde, e o outro entra como convidado. Quem não é amigo direto se liga pela chave do grupo (`gk`), distribuída pelo dono.

## Pausar e religar

- `npm run pausa -- liga` e depois commit e push. A entrada do site passa a mostrar `pausado.html`, e quem está jogando sai em até 30 segundos, mesmo no meio da fase. A partida fica guardada pelo tempo que for. O grupo se desfaz.
- `npm run pausa -- desliga` e depois commit e push. O jogo volta, e quem está na página de pausa entra sozinho.
- `estado.json` é o aviso que o jogo aberto lê a cada 30 segundos (`interface/desligar.js`). Sem internet ele continua: só sai quando o site confirma a pausa.
