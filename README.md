# Zona Morta

Jogo de tiro 3D low poly que roda no navegador, no celular e no PC, sem instalar nada.

**[Jogar agora](https://zona-morta-teal.vercel.app)**

No iPhone, abra no Safari e use **Compartilhar > Adicionar à Tela de Início** para jogar em tela cheia.

Você entra em uma fase, limpa casas, abre baús, enfrenta o chefe e decide: sair com o que juntou ou arriscar a próxima. Se cair, perde metade da mochila.

## O que já tem

- Fases sem fim em quatro cenários: deserto, submarino, selva e neve
- Câmera em 1ª pessoa, 3ª pessoa e vista de cima, com mira automática nesta última
- 16 armas em cinco raridades, com melhorias
- Ilha com arena de ondas, escalada, pesca, cristais, treino e missões
- Personagem com roupas e chapéus
- Progresso salvo no aparelho

## Para onde vai

O jogo terá dois modos:

| Modo | Situação |
|---|---|
| **Aventura** | Jogável, solo contra bots |
| **Batalha online** | Planejado |

O que está em aberto fica nas [issues](../../issues).

## Rodar no seu computador

Não há build nem dependência para instalar. Só precisa de um servidor de arquivos:

```bash
git clone https://github.com/le0cadio/zona-morta.git
cd zona-morta
python3 -m http.server 8000
```

Abra http://localhost:8000.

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
| H, G | Poção, peixe |
| V | Trocar câmera |

No celular, os botões aparecem na tela.

## Como o código está dividido

| Arquivo | Responsabilidade |
|---|---|
| `core.js` | Armas, chances de drop, save, missões, som e música |
| `world.js` | Modelos, personagens e geração dos mapas |
| `game.js` | Jogador, bots, combate, loot, fases e câmera |
| `ui.js` | Menus, HUD e controles |
| `index.html` | Página e estilos |
| `tests/` | Teste automático no navegador |

A renderização usa [Three.js](https://threejs.org) 0.147 (licença MIT), incluído em `three.min.js`.

## Contribuir

Veja o [CONTRIBUTING.md](CONTRIBUTING.md).

## Segurança

Este repositório é público e não contém chaves, senhas nem variáveis de ambiente. Tudo que vai para o navegador pode ser lido por qualquer pessoa, então segredos ficam sempre no servidor. Achou um problema? Veja o [SECURITY.md](SECURITY.md).
