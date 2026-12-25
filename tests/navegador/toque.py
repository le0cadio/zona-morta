"""Toques rápidos e arrastos não podem tirar a tela do lugar, e as janelas continuam rolando e clicando."""
import functools
import http.server
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT / "frontend"))
threading.Thread(target=server.serve_forever, daemon=True).start()
PRESA = "[scrollX,scrollY,visualViewport.scale,visualViewport.offsetTop,visualViewport.pageTop,document.body.getBoundingClientRect().top]"

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_context(viewport={"width": 852, "height": 393}, has_touch=True, is_mobile=True).new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate("hold = true; act('jogar')")
    cdp = page.context.new_cdp_session(page)

    def toque(tipo, *pontos):
        cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pontos)]})

    def bate(x, y, vezes):
        for _ in range(vezes):
            toque("touchStart", (x, y))
            toque("touchEnd")
            page.wait_for_timeout(40)

    def arrasta(x, y, dx, dy):
        toque("touchStart", (x, y))
        for i in range(1, 9):
            toque("touchMove", (x + dx * i / 8, y + dy * i / 8))
            page.wait_for_timeout(12)
        toque("touchEnd")

    def confere(nome):
        page.wait_for_timeout(350)
        v = page.evaluate(PRESA)
        assert v == [0, 0, 1, 0, 0, 0], (nome, v)
        print(nome + ": tela no lugar")

    for x, y in ((426, 200), (780, 120), (120, 320), (426, 385)):
        bate(x, y, 4)
        arrasta(x, y, 0, -150 if y > 200 else 150)
    confere("toques e arrastos no jogo")
    toque("touchStart", (380, 200), (460, 200))
    for i in range(8):
        toque("touchMove", (380 - i * 14, 200), (460 + i * 14, 200))
    toque("touchEnd")
    confere("dois dedos abrindo")
    # janela: a lista rola, dois toques rápidos não ampliam, e cada toque vale um clique
    page.evaluate("act('vest');vest('cabeca')")
    page.wait_for_timeout(300)
    b = page.evaluate("(()=>{const r=document.querySelector('#panel .miolo').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()")
    arrasta(b[0], b[1] + 60, 0, -130)
    page.wait_for_timeout(300)
    assert page.evaluate("document.querySelector('#panel .miolo').scrollTop") > 40, "a janela parou de rolar"
    arrasta(b[0], b[1], 0, 170)
    arrasta(b[0], b[1], 0, 170)
    confere("arrasto no fim da janela")
    # trocar de parte e de peça com o dedo
    centro = "s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}"
    for aba, peca, campo, valor in (("cima", "vestido", "top", "vestido"), ("cabelo", "longo", "hair", "longo"), ("pes", "tenis", "shoe", "tenis")):
        page.touchscreen.tap(*page.evaluate(centro, f"[data-a=parte][data-k={aba}]"))
        page.wait_for_timeout(450)
        page.touchscreen.tap(*page.evaluate(centro, f"[data-a=wear][data-v={peca}]"))
        page.wait_for_timeout(450)
        assert page.evaluate(f"S.look.{campo}") == valor, (aba, page.evaluate(f"S.look.{campo}"))
    print("vestiário com o dedo: ok")
    page.evaluate("closeP();S.silver=1000;S.pots=1;aba='sup';loja()")
    page.wait_for_timeout(400)
    b = page.evaluate("(()=>{const r=document.querySelector('[data-a=buy]').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()")
    bate(*b, 3)
    page.wait_for_timeout(500)
    assert page.evaluate("S.pots") == 4, page.evaluate("S.pots")
    confere("três toques rápidos em Comprar")
    # três dedos: anda, solta o tiro e toca na poção logo em seguida
    page.evaluate("closeP();phase(1,false,{seed:3});P.inv=1e9;S.pots=9;for(let i=0;i<5;i++)step(.05);hud()")
    meio = "s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}"
    fogo, pocao, anda = page.evaluate(meio, "#b-fire"), page.evaluate(meio, "#b-pot"), (120, 300)

    def dedo(tipo, *pontos):
        cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [{"x": p[0], "y": p[1], "id": i} for i, p in pontos]})

    dedo("touchStart", (0, (120, 330)))
    dedo("touchMove", (0, anda))
    for i in range(5):
        page.evaluate("P.hp=30")
        dedo("touchStart", (0, anda), (1, fogo))
        dedo("touchEnd", (1, fogo))
        dedo("touchStart", (0, anda), (2, pocao))
        dedo("touchEnd", (2, pocao))
        page.wait_for_timeout(30)
    assert page.evaluate("S.pots") == 4, ("poção depois do tiro", page.evaluate("S.pots"))
    assert page.evaluate("Math.hypot(J.x,J.y)") > 0.3, "o analógico soltou"
    print("poção logo depois do tiro, andando: ok")
    dedo("touchEnd")
    # botões: atirar é o maior, há vão entre todos, e o toque que cai no vão vale como tiro
    for w, h in ((852, 393), (844, 390), (667, 375), (932, 430)):
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_timeout(200)
        page.evaluate("S.inv.push({id:S.nid++,k:'akm',r:2,l:3},{id:S.nid++,k:'uzi',r:1,l:1});S.eq=S.inv.filter(w=>['akm','uzi'].includes(w.k)).slice(0,2).map(w=>w.id);S.cesta=2;loadout();hud()")
        v = page.evaluate("""() => {
          const B = [...document.querySelectorAll('#pad button,#row button,#stick')].filter(e => e.offsetWidth).map(e => {
            const r = e.getBoundingClientRect(); return {n: e.id || 'arma', x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2, d: r.right, b: r.bottom, e: r.left, t: r.top}; });
          const fogo = B.find(q => q.n === 'b-fire'), perto = [];
          for (const q of B) for (const p of B) if (q.n < p.n && (q.n + p.n).includes('b-')) {
            const redondo = !/arma|pot|fish/.test(q.n + p.n);
            const vao = redondo ? Math.hypot(q.x - p.x, q.y - p.y) - q.r - p.r : Math.max(p.e - q.d, q.e - p.d, p.t - q.b, q.t - p.b);
            const linha = /arma|pot|fish/.test(q.n) && /arma|pot|fish/.test(p.n);
            if (vao < (linha ? 9 : 16)) perto.push([q.n, p.n, Math.round(vao)]);
          }
          const pega = (dx, dy) => document.elementFromPoint(fogo.x + dx, fogo.y + dy)?.closest('button')?.id;
          return {perto, fogo: fogo.r * 2, maior: Math.max(...B.filter(q => /^b-(jump|crouch|rel|aim)/.test(q.n)).map(q => q.r * 2)),
            fora: B.filter(q => q.d > innerWidth || q.b > innerHeight).map(q => q.n),
            vao: [[56, 0], [-56, 0], [0, -56], [38, 38], [-38, 38]].map(d => pega(...d)), trocar: !!document.getElementById('b-swap')};
        }""")
        assert not v["perto"] and not v["fora"], (w, v)
        assert v["fogo"] >= 1.8 * v["maior"], (w, v)
        assert v["vao"] == ["b-fire"] * 5 and not v["trocar"], (w, v)
    print("botões separados e tiro maior: ok")
    # correr com o analógico, pular e agachar com o dedo: desliza
    page.set_viewport_size({"width": 852, "height": 393})
    page.evaluate("phase(1,false,{seed:3});P.inv=1e9;for(let i=0;i<5;i++)step(.05)")
    dedo("touchStart", (0, (120, 320)))
    dedo("touchMove", (0, (120, 240)))
    page.evaluate("for(let i=0;i<14;i++)step(.05)")
    assert page.evaluate("P.run"), "não correu"
    pulo, agacha = page.evaluate(meio, "#b-jump"), page.evaluate(meio, "#b-crouch")
    dedo("touchStart", (0, (120, 240)), (1, pulo))
    dedo("touchEnd", (1, pulo))
    page.evaluate("for(let i=0;i<4;i++)step(.05)")
    dedo("touchStart", (0, (120, 240)), (2, agacha))
    dedo("touchEnd", (2, agacha))
    assert page.evaluate("(()=>{for(let i=0;i<40;i++){step(.03);if(P.dz>0)return true}return false})()"), "não deslizou"
    print("deslize com o dedo: ok")
    browser.close()

assert not errors, errors
print("toque: tudo certo")
