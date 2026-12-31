# Zona Morta: regras para quem mexe no código

Jogo de tiro no navegador, JavaScript puro, sem etapa de build. Como tudo se encaixa: `docs/arquitetura.md`.

## Toda mudança segue este caminho

1. **Teste junto.** Feature, ajuste ou correção entra com teste em `tests/unidade`. Se aparece na tela ou na rede, também em `tests/navegador`. Correção de defeito começa por um teste que falha.
2. **Rodar só o que mudou.** `npm run area -- --roda` descobre as áreas pelos arquivos alterados e roda os testes delas.
3. **Agentes da área.** `npm run area` diz quais chamar (`.claude/agents/testador-<área>.md`). Para gastar poucos tokens, um agente só faz o papel de todas as áreas afetadas. Vários ao mesmo tempo, cada um na sua cópia da pasta, só em mudança grande. Cada um testa só a área dele, em até 8 minutos, e abre issue do que não impede publicar. As regras estão em `docs/testadores.md`.
4. **NÃO OK volta para o passo 1.** Corrija e chame de novo só o agente que reprovou. O jogo inteiro não é testado a cada mudança: isso é do agente `testador`, aos domingos.
5. **Guardar o laudo.** Vai para `docs/laudos/<versão>.md`, com o que está bom e o que não está.
6. **Nada fica solto.** Cada linha de "O que não está" termina com o número da issue ou com a versão que corrigiu. O que não foi corrigido na hora vira issue com o rótulo `testador`, mesmo que o laudo seja OK.
7. **Contar para o Leo.** A resposta traz a nota, o que está bom, o que não está e o número de cada issue aberta.

O mesmo vale antes de fechar uma issue.

## Commit e versão

- **Toda alteração de código vira commit no GitHub**, por menor que seja, sempre como `le0cadio`, sem coautor. Um assunto por commit.
- **Toda alteração do jogo sobe a versão**: `npm run versao <tipo> "o que mudou"`. O formato é `lançamento.mundo.feature.fix`; o comando atualiza o jogo e o `CHANGELOG.md`.
  - `fix`: correção ou ajuste. `feature`: novidade. `mundo`: mundo novo ou pacote grande. `lancamento`: versão pública.
- Push na `main` publica o jogo. Só vai depois do OK dos agentes das áreas que mudaram.

## Regras fixas

- A conta de dono é só do Leo, para sempre. A chave dela nunca entra no repositório, e nenhuma outra conta pode ganhar o mesmo poder.
- Nenhuma chave, senha ou variável de ambiente no repositório: ele é público.
- Texto do jogo em português simples.
- Os arquivos dividem o mesmo escopo global. Antes de criar uma `const`, confira se o nome já existe.
- O que é sorteado no mapa usa `rnd`, `pick` e `RND`, na mesma ordem para todos: é isso que mantém o cooperativo igual nos dois aparelhos.
