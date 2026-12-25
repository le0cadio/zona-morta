"""Nada pequeno demais, nada tampado: HUD, pergunta sobre janela aberta e troca com muitas armas."""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
FOTOS = sys.argv[1] if len(sys.argv) > 1 else None


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT / "frontend"))
threading.Thread(target=server.serve_forever, daemon=True).start()
PEQUENOS = """() => [...document.querySelectorAll('#hud *')].filter(e => {
  const r = e.getBoundingClientRect();
  return r.width && r.height && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && getComputedStyle(e).visibility !== 'hidden';
}).map(e => [e.id || e.className || e.parentElement.id, e.textContent.trim().slice(0, 20), parseFloat(getComputedStyle(e).fontSize)]).filter(q => q[2] < 11)"""
CRUZA = """() => {
  const b = q => document.querySelector(q)?.getBoundingClientRect(), L = ['#map', '#tr', '#tc', '.coins', '#slots', '#pad'].map(q => [q, b(q)]).filter(q => q[1] && q[1].width);
  const R = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const [p, a] = L[i], [q, c] = L[j];
    if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) R.push(p + ' com ' + q);
  }
  return R;
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for larg, alt in ((667, 375), (844, 390), (852, 393), (932, 430), (1024, 768)):
        nome = f"{larg}x{alt}"
        page = browser.new_context(viewport={"width": larg, "height": alt}, has_touch=True, is_mobile=True).new_page()
        erros = []
        page.on("pageerror", lambda e: erros.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
        page.evaluate("hold = true; act('jogar')")
        page.evaluate("phase(3, false, {seed: 5}); P.inv = 1e9; P.vest = 60; for (let i = 0; i < 60; i++) step(.05); live(); hud(); feed('Baú aberto', '#fff')")
        page.wait_for_timeout(300)
        assert not page.evaluate(PEQUENOS), (nome, page.evaluate(PEQUENOS))
        assert not page.evaluate(CRUZA), (nome, page.evaluate(CRUZA))
        if FOTOS:
            page.evaluate("R.render(scene, cam)")
            page.screenshot(path=f"{FOTOS}/tela-hud-{nome}.jpg", type="jpeg", quality=80)
        # pergunta com a janela de vitória aberta: o título continua à vista
        page.evaluate("win(true)")
        page.evaluate("ask('Ana está com a tela desligada, mas o lugar está guardado. Esperar ou seguir sozinho?', () => {}, () => {}, 25, {sim: 'Seguir sozinho', nao: 'Esperar'})")
        page.wait_for_timeout(500)
        v = page.evaluate("(() => { const b = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.top, r.bottom, r.height]; }; return {a: b('#ask'), h: b('#panel h2'), p: b('#panel'), y: b('#asky'), H: innerHeight}; })()")
        assert v["h"][0] >= v["a"][1] - 1, (nome, "pergunta tampa o título", v)
        assert v["p"][1] <= v["H"] + 1 and v["y"][2] >= 40, (nome, v)
        if FOTOS:
            page.screenshot(path=f"{FOTOS}/tela-pergunta-{nome}.jpg", type="jpeg", quality=80)
        page.evaluate("hideAsk(); act('extrair')")
        # tela de queda com a causa
        page.evaluate("phase(3, false, {seed: 5}); P.dores = []; anotaDor('cavaleiro', 80); anotaDor('fogo', 20); P.inv = 0; die()")
        page.wait_for_timeout(300)
        assert "Cavaleiro de Fogo" in page.evaluate("document.querySelector('.causa').textContent"), nome
        if FOTOS:
            page.screenshot(path=f"{FOTOS}/tela-queda-{nome}.jpg", type="jpeg", quality=80)
        page.evaluate("act('lobby')")
        for armas in (5, 12):
            page.evaluate(
                """n => {S.inv = START(); const L = Object.keys(WEAP).filter(k => !S.inv.some(w => w.k === k)).slice(0, n - 2);
                for (const k of L) S.inv.push({id: S.nid++, k, r: 2, l: 3}), S.am[k] = 40; S.pots = 5; S.silver = 300; norm(S);
                T = null; abreTroca({code: 'AAAAAA', name: 'Ana'}, 'x' + n)}""",
                armas,
            )
            page.wait_for_timeout(300)
            v = page.evaluate("""() => { const p = document.querySelector('[data-tr=p]').getBoundingClientRect(), f = $('tr-f').getBoundingClientRect(), b = document.querySelector('#panel .body');
              return {p: [p.top, p.bottom], f: f.top, vaza: b.getBoundingClientRect().bottom - f.bottom, rola: b.scrollHeight > b.clientHeight + 14, tem: $('tr-f').classList.contains('tem')}; }""")
            assert v["p"][1] <= v["f"], (nome, armas, "poções atrás do rodapé", v)
            assert not v["rola"] or v["vaza"] < 2, (nome, armas, "lista aparece embaixo do rodapé", v)
            assert v["rola"] == v["tem"], (nome, armas, "aviso de rolagem errado", v)
            if FOTOS:
                page.screenshot(path=f"{FOTOS}/tela-troca-{nome}-{armas}.jpg", type="jpeg", quality=80)
            if v["rola"]:
                page.evaluate("document.querySelector('#panel .body').scrollTop = 1e5")
                page.wait_for_timeout(200)
                assert not page.evaluate("$('tr-f').classList.contains('tem')"), (nome, armas, "aviso ficou no fim da lista")
            page.evaluate("saiTroca(); closeP()")
        # conta de dono: o que ela vê, e o que uma conta comum não vê
        for dono in (False, True):
            page.evaluate("d => {act('lobby'); S.code = DONO.c; ehDono = d; if (d) viraDono(); else document.body.classList.remove('dono'); hud(); act('amigos')}", dono)
            page.wait_for_timeout(200)
            v = page.evaluate("[$('sv').textContent, $('gd').textContent, !!document.querySelector('#panel i.divino'), !!me.userData.placa]")
            assert (v == ["∞", "∞", True, True]) if dono else ("∞" not in v[0] and v[2:] == [False, False]), (nome, dono, v)
            page.evaluate("closeP(); aba = 'mel'; loja()")
            assert ("∞" in page.evaluate("document.querySelector('#panel .purse').textContent + document.querySelector('#panel .mats').textContent")) == dono, (nome, dono)
            page.evaluate("closeP(); T = null; abreTroca({code: 'AAAAAA', name: 'Ana'}, 'dono')")
            n = page.evaluate("document.querySelectorAll('#tr-m input, #tr-m button').length")
            assert (n == 0) == dono, (nome, dono, "itens na troca", n)
            page.evaluate("saiTroca(); closeP()")
        # a chave passa inteira pelo campo do código de amigo, e um código comum continua virando maiúsculo
        page.evaluate("ehDono = false; window.veio = ''; ativaDono = t => (veio = t); act('amigos')")
        page.fill("#fcod", "DONO-" + "aB-_9" * 8 + "xYz")
        page.evaluate("act('addamigo')")
        assert page.evaluate("veio") == "DONO-" + "aB-_9" * 8 + "xYz", nome
        page.fill("#fcod", "ab2-cd3")
        assert page.input_value("#fcod") == "AB2-CD3", nome
        page.evaluate("closeP()")
        assert not erros, erros
        print(nome + ": textos legíveis, nada tampado")
        page.close()
    browser.close()
server.shutdown()
