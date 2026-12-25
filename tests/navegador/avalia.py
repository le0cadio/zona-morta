"""Joga as fases pedidas em vários estilos, tenta de novo quando perde e dá uma nota.

A nota mede sinais de diversão, não a diversão em si: quem fecha o parecer é o agente testador
(.claude/agents/testador.md), que lê este relatório, olha as fotos e joga o que ficou em dúvida.

    python3 tests/navegador/avalia.py --fases 1-3,9 --estilos equilibrado,corredor --saida relatorio.md

Sai com código 1 se achar defeito ou se a nota ficar abaixo de --minimo.
"""
import argparse
import collections
import concurrent.futures
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

from jogador import ESTILOS, joga


def faixa(texto):
    fases = []
    for p in texto.split(","):
        a, _, b = p.partition("-")
        fases += range(int(a), int(b or a) + 1)
    return fases


def uma(tarefa):
    n, estilo, semente, tentativas, foto = tarefa
    with sync_playwright() as pw:
        linhas, erros = joga(pw, semente, n, n, estilo, tentativas, foto)
    return n, estilo, linhas, erros


def limita(v):
    return max(0.0, min(10.0, v))


def nota(linhas, erros):
    """Quatro notas de 0 a 10 para uma fase, mais a lista do que chamou atenção."""
    avisos, defeitos = [], [f"erro na página: {e[:160]}" for e in erros]
    vit = [x for x in linhas if x["fim"] == "venceu"]
    for x in linhas:
        if x["fim"].startswith("tempo"):
            defeitos.append(f"não terminou em 15 min, parado em '{x['alvo']}' ({x['estilo']}, {x['onde'][:2]})")
        if x["semRota"] > 60:
            defeitos.append(f"{x['semRota']} s sem caminho até '{x['alvo']}' ({x['estilo']}, {x['mapa']})")
    # justiça: metade a três quartos de vitórias é bom para um robô, que joga pior do que gente
    taxa = len(vit) / len(linhas)
    justa = limita(10 - (abs(taxa - 0.6) - 0.25) * 16) if abs(taxa - 0.6) > 0.25 else 10.0
    if taxa < 0.2:
        avisos.append(f"difícil demais: {len(vit)} vitórias em {len(linhas)}")
    if taxa == 1 and len(linhas) > 2 and not sum(x["sufocos"] for x in linhas):
        avisos.append("fácil demais: venceu sempre e nunca passou aperto")
        justa = min(justa, 5)
    dano = collections.Counter()
    for x in linhas:
        dano.update(x["dano"])
    total = sum(dano.values())
    if total and dano.most_common(1)[0][1] / total > 0.6:
        k, v = dano.most_common(1)[0]
        avisos.append(f"{v * 100 // total}% do dano vem de '{k}'")
        justa -= 1.5
    # ritmo: de 3 a 10 minutos, sem trechos longos em que nada acontece
    ritmo = 10.0
    if vit:
        m = sum(x["min"] for x in vit) / len(vit)
        if m < 3:
            ritmo -= (3 - m) * 3
            avisos.append(f"curta: {m:.1f} min")
        if m > 10:
            ritmo -= (m - 10) * 1.5
            avisos.append(f"longa: {m:.1f} min")
    tedio = sum(x["tedio"] for x in linhas) / max(1, sum(x["min"] * 60 for x in linhas))
    ritmo -= tedio * 25
    if tedio > 0.12:
        avisos.append(f"{tedio * 100:.0f}% do tempo sem nada acontecendo")
    # variedade: tipos de inimigo diferentes e mais de um estilo conseguindo vencer
    tipos = max(x["tipos"] for x in linhas)
    estilos, vencem = {x["estilo"] for x in linhas}, {x["estilo"] for x in vit}
    variedade = limita(tipos * 1.1) * 0.6 + 10 * 0.4 * (len(vencem) / len(estilos))
    if len(estilos) > 2 and len(vencem) == 1:
        avisos.append(f"só vence jogando de um jeito: {next(iter(vencem))}")
    # emoção: passar aperto e sair vivo
    aperto = sum(x["sufocos"] for x in linhas) / len(linhas)
    emocao = limita(3 + aperto * 4 + (2 if any(x["sufocos"] for x in vit) else 0))
    notas = {"justiça": limita(justa), "ritmo": limita(ritmo), "variedade": variedade, "emoção": emocao}
    return notas, avisos, defeitos


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--fases", default="1-3")
    a.add_argument("--estilos", default=",".join(ESTILOS[:4]))
    a.add_argument("--tentativas", type=int, default=2, help="quantas vezes tenta de novo quando perde")
    a.add_argument("--semente", type=int, default=1)
    a.add_argument("--minimo", type=float, default=6)
    a.add_argument("--paralelo", type=int, default=2)
    a.add_argument("--saida", default="")
    o = a.parse_args()
    pasta = pathlib.Path(o.saida).resolve().parent if o.saida else None
    tarefas = [
        (n, e, o.semente + i * 7 + n * 101, o.tentativas, str(pasta / f"fase{n}-{e}.jpg") if pasta else None)
        for n in faixa(o.fases)
        for i, e in enumerate(o.estilos.split(","))
    ]
    fases, erros = collections.defaultdict(list), collections.defaultdict(list)
    with concurrent.futures.ProcessPoolExecutor(o.paralelo) as ex:
        for n, estilo, linhas, er in ex.map(uma, tarefas):
            for x in linhas:
                x["estilo"] = estilo
                print(n, estilo, x["fim"], f"{x['min']} min", json.dumps(x["dano"], ensure_ascii=False), flush=True)
            fases[n] += linhas
            erros[n] += er
    texto = ["| Fase | Vitórias | Justiça | Ritmo | Variedade | Emoção | Nota |", "|---|---|---|---|---|---|---|"]
    notas, obs, ruim = [], [], []
    for n, linhas in sorted(fases.items()):
        q, avisos, defeitos = nota(linhas, erros[n])
        media = sum(q.values()) / 4
        if defeitos:
            media = min(media, 4)
        notas.append(media)
        v = sum(x["fim"] == "venceu" for x in linhas)
        texto.append(f"| {n} | {v} de {len(linhas)} | " + " | ".join(f"{x:.1f}" for x in q.values()) + f" | **{media:.1f}** |")
        obs += [f"- Fase {n}: {x}" for x in dict.fromkeys(avisos)]
        ruim += [f"- Fase {n}: {x}" for x in dict.fromkeys(defeitos)]
    geral = sum(notas) / len(notas)
    ok = geral >= o.minimo and not ruim
    texto = [f"# Robô: {'OK' if ok else 'NÃO OK'}, nota {geral:.1f}", ""] + texto
    if ruim:
        texto += ["", "## Defeitos", *ruim]
    if obs:
        texto += ["", "## Pontos de atenção", *obs]
    final = "\n".join(texto) + "\n"
    print("\n" + final)
    if o.saida:
        pathlib.Path(o.saida).write_text(final, encoding="utf-8")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
