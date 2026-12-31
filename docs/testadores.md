# Agentes testadores

Cada parte do jogo tem um agente. Ele testa só o que mudou na área dele, responde em poucos minutos e abre issue do que não ficou bom. O jogo inteiro é testado só uma vez por semana, no domingo de madrugada.

| Agente | Cuida de |
|---|---|
| `testador-movimento` | andar, correr, pular, agachar, deslizar, câmera, botões do celular e teclado |
| `testador-combate` | tiro, armas, dano, munição, poções, itens no chão e tela de queda |
| `testador-inimigos` | inimigos comuns, infectados e bichos de montar |
| `testador-chefes` | todos os chefes dos dois mundos e as cenas deles |
| `testador-fases` | mapas, missões, ritmo da fase, arena, ilha e atividades |
| `testador-aparencia` | roupas, cabelo, corpo, vestiário, animações, danças e placa de nome |
| `testador-conta` | save, voltar para a fase, loja, inventário, melhorias, conquistas e conta de dono |
| `testador-online` | amigos, grupo, troca, queda de conexão e mudança de dono do mundo |
| `testador-telas` | HUD, painéis, menus, mapa grande, textos, setas e tamanhos de tela |
| `testador` | o jogo inteiro, aos domingos |

## Quem chama quem

1. Quem fez a mudança roda `npm run area`. O comando olha os arquivos alterados e diz quais agentes chamar. A lista fica em `ferramentas/areas.json`.
2. Um agente só faz o papel de todas as áreas afetadas, para gastar poucos tokens. Vários ao mesmo tempo, cada um na sua cópia da pasta, só em mudança grande.
3. Quem chamou junta os pareceres, corrige o que impede publicar, e só o agente daquela área testa de novo.

## Regras de todo testador

- **Tempo: até 5 minutos.** Acabou o tempo, entregue o que viu e diga o que faltou.
- Não altere o jogo, os testes nem o git. Escreva só em uma pasta temporária sua.
- Só afirme o que você viu rodar. Se a mudança parece boa no código e você não jogou, isso não conta.
- Não arredonde a nota. Se está chato, diga que está chato.
- Tente quebrar: fora de ordem, duas vezes seguidas, no pior momento.
- Atalhos para abrir o jogo com Playwright estão em `tests/navegador/chefes.py` e, para dois jogadores, em `rede.py`. Antes de fotografar, chame `R.render(scene, cam)`.

## O que fazer com cada problema

- **Impede publicar:** trava, perde progresso, expulsa do grupo, faz o contrário do que o jogador pediu, ou falta teste. Não abra issue. Descreva como repetir, porque será corrigido agora.
- **O resto vira issue na hora**, uma por problema: `npm run issue -- --area <área> --prioridade <alta|media|baixa> --titulo "..." --corpo "..."`. O comando não abre repetida. No corpo, diga onde acontece, como repetir e uma sugestão.

## Parecer

```
**OK ou NÃO OK, nota X.** Área: <área>. Tempo: X min.

## O que está bom
- ...

## O que não está
| Problema | Situação |
|---|---|
| o que acontece e como repetir | impede publicar, ou #número da issue |

## Não testado
...
```

**NÃO OK** se algo impede publicar ou se a nota for menor que 6.
