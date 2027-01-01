# Zona Morta

Jogo de tiro 3D low poly que roda no navegador, no celular e no PC, sem instalar nada.

**[Jogar agora](https://zona-morta-teal.vercel.app)**

No iPhone, abra no Safari e use **Compartilhar > Adicionar à Tela de Início** para jogar em tela cheia.

Você entra em uma fase, limpa casas, abre baús, enfrenta o chefe e decide: sair com o que juntou ou arriscar a próxima. Se cair, perde metade da mochila.

## O que já tem

- Três mundos. O primeiro tem oito fases em sete cenários: deserto, submarino, selva, neve, vulcão, pântano e cidade morta
- No fim dele o chão se abre e o grupo cai no **mundo 2**, o avesso: cores invertidas, uma cidade pendurada no céu, infectados, oito chefes e missões próprias
- No mundo 3 dá para domar um dragonete e voar: pular bate as asas, soltar plana, agachar mergulha
- Na ilha, um portal único escolhe o mundo; cada mundo abre ao vencer o anterior
- Depois do mundo 2, um portal leva ao **mundo 3**, a terra dos dragões: oito dragões que atacam do céu e pousam de tempos em tempos. No ar, só arma de fogo machuca; no chão, só golpe de perto
- Cada fase tem três etapas (explorar, caçar capitães, defender o rádio) antes do chefe
- Passagens secretas, cofres escondidos e casas que desmoronam
- A dificuldade se ajusta ao jogador
- Câmera em 1ª pessoa, 3ª pessoa e vista de cima, com mira automática nesta última
- 30 armas em cinco raridades; as fortes só aparecem em fases altas
- Dois objetivos por fase, além de matar: pintar paredes, sabotar antenas, descobrir segredos, abrir baús
- Fases com ritmos diferentes: normal, contra o tempo, furtiva e caçada
- Chefes próprios: o Cavaleiro de Fogo incendeia a selva, a Máquina só se vence fugindo, o Yeti rola na sua direção até bater numa coluna de gelo, o Verme Colossal engole casas no deserto e o Golem de Magma precisa ser esfriado com hidrantes
- O cenário se transforma durante a fase: tempestade, erupção, enchente, terremoto, nevasca e incêndio
- Bichos para domar e montar: minhoca, pantera e urso; no mundo 2, lacraia, aranha e cervo morto. Domado, é seu até você descer. Cada um aguenta três derrotas e some
- Inimigos com papéis: espreitador, granadeiro, escudo, capitão e feras de cada cenário
- 60 conquistas, que liberam 13 danças e 12 chapéus exclusivos
- Dançar perto de um inimigo distraído faz ele dançar também
- Metade das fases a partir da segunda tem um evento: cabeções, gravidade da Lua, dia de festa, ouro em dobro ou miniaturas
- Cooperativo: adicione amigos por código, entre no mundo deles e joguem a mesma fase
- Seta para cada amigo, na tela e no mapa, com nome e distância
- Troca entre amigos, na ilha e no meio da fase: armas, balas, poções e prata
- Duelo 1v1 (ou todos contra todos, até 4): antes de cada round cada um bane até 3 armas, e o jogo sorteia 2 das que sobram, iguais para todos. Ganha quem fizer 3 pontos
- Arena em grupo, pausa que vale para todos e resgate de amigos caídos
- Atualiza sozinho: o jogo procura versão nova a cada 10 minutos e recarrega quando você está na ilha
- Ilha com arena de ondas, escalada, pesca, cristais, treino e missões
- Personagem masculino ou feminino, com 12 cabelos, rostos, roupas de cima e de baixo, calçados, chapéus e peças de costas, escolhidos por parte do corpo
- Progresso salvo no aparelho, com cópia de segurança e código para levar a outro

## Para onde vai

O jogo terá dois modos:

| Modo | Situação |
|---|---|
| **Aventura** | Jogável, sozinho ou com até 3 amigos |
| **Batalha online** | Planejado |

O que está em aberto fica nas [issues](../../issues).

## Rodar no seu computador

Só o jogo, sem instalar nada:

```bash
git clone https://github.com/le0cadio/zona-morta.git
cd zona-morta
python3 -m http.server 8000 --directory frontend
```

Abra http://localhost:8000. Para testar o cooperativo com servidor próprio, veja [backend](backend/README.md).

## Organização

| Pasta | O que tem |
|---|---|
| [`frontend`](frontend) | O jogo inteiro. É o que vai para o ar |
| [`backend`](backend) | Servidor que apresenta um jogador ao outro |
| [`tests`](tests) | Testes unitários (Node) e automáticos (navegador) |
| [`docs`](docs/arquitetura.md) | Como o código se divide e as ideias centrais |

Quer ajudar? Leia [como contribuir](CONTRIBUTING.md).

## Controles no PC

| Tecla | Ação |
|---|---|
| WASD | Andar |
| Mouse | Mirar e atirar |
| Botão direito | Mira fina |
| Shift, C, Espaço | Correr, agachar, pular |
| R, E | Recarregar, usar |
| 1 a 4 ou roda | Trocar arma |
| I | Abrir a mochila |
| M | Abrir o mapa grande |
| H, G | Poção, peixe |
| V | Trocar câmera |
| B | Gestos e danças |

No celular, os botões aparecem na tela.

## Testes

Toda mudança entra com teste e passa pelo agente da área que mudou, que testa só aquilo e dá uma nota. O jogo inteiro é testado aos domingos. As regras estão em [CLAUDE.md](CLAUDE.md) e os agentes em [docs/testadores.md](docs/testadores.md). Os pareceres ficam em [docs/laudos](docs/laudos), e cada problema apontado vira [issue com o rótulo testador](../../issues?q=label%3Atestador).

```bash
npm test                                               # unitários
python3 tests/navegador/smoke.py                       # navegador
python3 tests/navegador/avalia.py --fases 1,5,9-12     # robô joga e dá nota
```

Bibliotecas incluídas, ambas com licença MIT: [Three.js](https://threejs.org) 0.147 e [PeerJS](https://peerjs.com) 1.5.4.

## Como o cooperativo funciona

Os aparelhos se conectam direto um ao outro (WebRTC). O serviço público do PeerJS só apresenta um ao outro; os dados da partida não passam por ele. O dono do mundo controla os bots e cada jogador tem o próprio loot.

Limites conhecidos: algumas redes, como certos 4G e redes de empresa, bloqueiam conexão direta. E, como a conexão é direta, amigos conseguem ver o endereço de rede um do outro.

## Contribuir

Veja o [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

[MIT](LICENSE).

## Segurança

Este repositório é público e não contém chaves, senhas nem variáveis de ambiente. Tudo que vai para o navegador pode ser lido por qualquer pessoa, então segredos ficam sempre no servidor. Achou um problema? Veja o [SECURITY.md](SECURITY.md).
