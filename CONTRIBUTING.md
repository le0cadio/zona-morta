# Como contribuir

Só o dono do projeto envia direto para a `main`. Toda contribuição entra por pull request, com aprovação e testes passando.

1. Escolha uma [issue](../../issues). As marcadas com `boa-primeira-issue` são um bom começo. Para algo grande, combine na issue antes.
2. Faça um fork e crie um branch: `git checkout -b chefe-do-submarino`.
3. Mude o código. Leia [a arquitetura](docs/arquitetura.md) para achar o arquivo certo.
4. Jogue ao menos uma fase inteira com a mudança.
5. Rode os testes e a formatação.
6. Abra o pull request preenchendo o modelo. Para mudança visual, inclua print ou vídeo.

A revisão pode pedir ajustes. Um envio novo no branch exige nova aprovação.

## Testes

```bash
pip install playwright && playwright install chromium
npm install --prefix backend

python3 tests/smoke.py      # os sete cenários e a arena
python3 tests/mapas.py      # nada nasce sem caminho
python3 tests/coop.py       # dois jogadores na mesma fase
python3 tests/jogador.py 3  # três partidas automáticas, para medir equilíbrio

npx prettier@3 --write "frontend/src/**/*.{js,css}"
```

## Regras do projeto

- **Sem segredos.** Nada de chave, senha ou `.env` no commit, nem em exemplo ou print.
- **Celular primeiro.** Todo botão precisa funcionar com o dedo, com a tela deitada.
- **Sem build.** JavaScript puro, que abre direto no navegador.
- **Mapas iguais para todos.** Na geração, use `rnd`, `pick` e `shuffle`, nunca `Math.random`.
- **Rede não é confiável.** Valide tudo que chega em `rede/cooperativo.js`.
- **Save compatível.** Mudou o formato, trate o antigo em `migrate()`.
- **Arte original.** Não use personagens, marcas nem modelos de outros jogos.
