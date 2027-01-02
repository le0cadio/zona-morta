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
    for larg, alt in ((640, 360), (667, 375), (844, 390), (852, 393), (932, 430), (1024, 768)):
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
        # todas as janelas: nenhum texto abaixo de 11 px
        janelas = {"inventário": "inventario()", "melhorias": "aba='mel';loja()", "conquistas": "conq()", "vestiário": "vest()",
                   "amigos": "act('amigos')", "troca": "T=null;abreTroca({code:'AAAAAA',name:'Ana'},'y1')"}
        ruins = []
        for j, js in janelas.items():
            page.evaluate("closeP();" + js)
            page.wait_for_timeout(120)
            assert page.evaluate("ui||''"), (nome, j, "não abriu")
            pq = page.evaluate(PEQUENOS.replace("#hud *", "#panel *"))
            if pq: ruins.append((j, pq[:5]))
        assert not ruins, (nome, ruins)
        # todo botão de toque tem 44 por 44 ou mais (a amostra de cor é menor, mas a área de toque passa dela)
        ALVOS = """()=>[...document.querySelectorAll(ui ? '#panel button,#panel input' : '#hud button,#map')].filter(e => {const r = e.getBoundingClientRect(); return r.width && r.height && !e.closest('[hidden]') && getComputedStyle(e).visibility !== 'hidden'})
          .map(e => {return [ui || mode, e.id || e.dataset.a || e.className, e.offsetWidth, e.offsetHeight, e.classList.contains('sw') ? 36 : 44]}).filter(v => v[2] < v[4] || v[3] < v[4])"""
        ruins = []
        janelas |= {"pausa": "pausa()", "mundos": "act('mundos')", "mapa": "act('mapa')", "gestos": "act('emo')", "jogo": "", "mochila": "act('mochila')", "pausa no jogo": "pausa()"}
        for j, js in janelas.items():
            page.evaluate("saiTroca();closeP();$('emo').hidden=true;" + ("act('lobby');" if j in ("inventário", "gestos") else "phase(3,false,{seed:5});P.inv=1e9;closeP();" if j == "jogo" else "") + js)
            page.wait_for_timeout(120)
            ruins += [(j, v) for v in page.evaluate(ALVOS)]
        assert not ruins, (nome, "botão pequeno demais para o dedo", ruins)
        page.evaluate("saiTroca();closeP()")
        # dica com chefe e linha de estado: nada em cima da barra de vida
        page.evaluate("phase(2,false,{seed:5});P.inv=1e9;run.b=1;bossIn(hspawn('chefe',P.x+8,P.z));P.rel=2;live();hud();tip('Uma dica bem comprida para ocupar duas linhas na tela do celular deitado, como as das missões')")
        page.wait_for_timeout(400)
        v = page.evaluate("(()=>{live();const a=$('tip').getBoundingClientRect(),b=$('bw').getBoundingClientRect();return [a.top,b.bottom,$('bw').hidden]})()")
        assert v[0] >= v[1] and not v[2], (nome, "dica em cima da barra do chefe", v)
        # tela de vitória com as três vantagens
        page.evaluate("boss=null;win(true)")
        page.wait_for_timeout(150)
        assert page.evaluate("document.querySelectorAll('.vants button').length") == 3, nome
        page.evaluate("document.querySelectorAll('.vants button')[1].click()")
        b = page.evaluate("(()=>{const b=document.querySelector('#panel [data-a=extrair]').getBoundingClientRect(),p=document.querySelector('#panel').getBoundingClientRect();return [b.top,b.bottom,p.bottom,innerHeight]})()")
        assert b[1] <= min(b[2], b[3]) + 1, (nome, "botões da vitória escondidos", b)
        assert page.evaluate("document.querySelectorAll('.vants button')[1].getAttribute('aria-pressed')") == "true", nome
        if FOTOS:
            page.screenshot(path=f"{FOTOS}/tela-vitoria-{nome}.jpg", type="jpeg", quality=80)
        page.evaluate("act('extrair')")
        # conta de dono: o que ela vê, e o que uma conta comum não vê
        for dono in (False, True):
            page.evaluate("d => {act('lobby'); S.code = DONO.c; ehDono = d; if (d) viraDono(); hud(); act('amigos')}", dono)
            page.wait_for_timeout(200)
            v = page.evaluate("[$('sv').textContent, $('gd').textContent, !!document.querySelector('#panel .mycode i')]")
            assert (v == ["∞", "∞", True]) if dono else ("∞" not in v[0] and v[2:] == [False]), (nome, dono, v)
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
    # no computador: a dica não cobre os botões da ilha nem a linha de estado
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate("hold=true;act('jogar');closeP();live();hud();tip('Ande até um portal e aperte E, ou use os atalhos que ficam no alto da tela')")
    LIVRE = "(()=>{const a=$('tip').getBoundingClientRect();return ['tc','tr'].filter(q=>{const b=$(q).getBoundingClientRect();return b.height&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom})})()"
    assert not page.evaluate(LIVRE), page.evaluate(LIVRE)
    page.evaluate("for(let i=0;i<4;i++)feed('Mensagem de teste '+i)")
    assert not page.evaluate(LIVRE.replace("$('tip')", "$('feed')")), "mensagens em cima dos botões da ilha"
    page.evaluate("phase(5,false,{seed:5});P.rel=2;live();hud();tip('Segure firme e empurre o controle para o lado contrário da inclinação até ele se acalmar')")
    assert not page.evaluate(LIVRE), page.evaluate(LIVRE)
    print("1280x720: dica livre")
    # botão de desligar, no meio da fase: grava, sai e volta igual
    page.evaluate("run.silver=77;P.hp=44;store.save()")
    page.route("**/estado.json", lambda r: r.fulfill(json={"pausado": True}))
    page.evaluate("confereEstado()")
    page.wait_for_url("**/pausado.html", timeout=10000)
    assert "Jogo pausado" in page.inner_text("h1")
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate("hold=true;act('jogar')")
    assert page.evaluate("[mode,run.n,run.silver,P.hp]") == ["play", 5, 77, 44]
    print("desligar no meio da fase: ok")
    browser.close()
server.shutdown()
