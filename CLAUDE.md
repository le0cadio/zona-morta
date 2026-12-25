# Zona Morta: regras para quem mexe no código

Jogo de tiro no navegador, JavaScript puro, sem etapa de build. Como tudo se encaixa: `docs/arquitetura.md`.

## Toda mudança segue este caminho

1. **Teste junto.** Feature, ajuste ou correção entra com teste em `tests/unidade`. Se aparece na tela ou na rede, também em `tests/navegador`. Correção de defeito começa por um teste que falha.
2. **Rodar tudo.** `npm test` e os testes de `tests/navegador` que tocam a mudança.
3. **Agente testador.** Chame o agente `testador` (`.claude/agents/testador.md`) com o que mudou. Ele joga, tenta de jeitos diferentes e devolve OK ou NÃO OK com nota.
4. **NÃO OK volta para o passo 1.** Defeito é corrigido antes de publicar. O que ele achou chato vira ajuste ou issue.
5. **Contar para o Leo.** O parecer vai na resposta: nota, defeitos e o que ficou para depois.

O mesmo vale antes de fechar uma issue.

## Commit e versão

- **Toda alteração de código vira commit no GitHub**, por menor que seja, sempre como `le0cadio`, sem coautor. Um assunto por commit.
- **Toda alteração do jogo sobe a versão**: `npm run versao <tipo> "o que mudou"`. O formato é `lançamento.mundo.feature.fix`; o comando atualiza o jogo e o `CHANGELOG.md`.
  - `fix`: correção ou ajuste. `feature`: novidade. `mundo`: mundo novo ou pacote grande. `lancamento`: versão pública.
- Push na `main` publica o jogo. Só vai depois do OK do testador.

## Regras fixas

- Nenhuma chave, senha ou variável de ambiente no repositório: ele é público.
- Texto do jogo em português simples.
- Os arquivos dividem o mesmo escopo global. Antes de criar uma `const`, confira se o nome já existe.
- O que é sorteado no mapa usa `rnd`, `pick` e `RND`, na mesma ordem para todos: é isso que mantém o cooperativo igual nos dois aparelhos.
