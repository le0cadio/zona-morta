# Como contribuir

1. Escolha uma [issue](../../issues) ou abra uma nova antes de começar algo grande.
2. Crie um branch a partir de `main`: `git checkout -b chefe-do-submarino`.
3. Faça a mudança e jogue ao menos uma fase inteira com ela.
4. Rode o teste.
5. Abra um pull request dizendo o que mudou e como testar. Para mudança visual, inclua um print.

## Teste

```bash
pip install playwright
playwright install chromium
python3 tests/smoke.py

# cooperativo: abre dois navegadores e joga uma fase em dupla
npm install --no-save peer@1.0.2
python3 tests/coop.py
```

## Regras do projeto

- **Sem segredos.** Nada de chave, senha ou `.env` no commit, nem em exemplo ou print.
- **Celular primeiro.** Todo botão precisa funcionar com o dedo, com a tela deitada e em pé.
- **Sem build.** JavaScript puro, que abre direto no navegador.
- **Save compatível.** Se mudar o formato em `core.js`, ajuste `migrate()` para ninguém perder progresso.
- **Arte original.** Não use personagens, marcas nem modelos de outros jogos.
