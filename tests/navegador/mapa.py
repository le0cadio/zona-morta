"""O mapa pequeno abre o mapa grande com um toque ou com a tecla M, cabe na tela e fecha voltando ao jogo."""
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
MEDE = """() => {
  const b = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, r.width, r.height]; };
  return {m: b('#mapg'), l: b('#mpl'), p: b('#panel'), W: innerWidth, H: innerHeight, n: document.querySelectorAll('#mpl .lg').length};
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for nome, larg, alt, toque in (("iphone", 852, 393, True), ("iphone-se", 667, 375, True), ("ipad", 1024, 768, True), ("pc", 1440, 900, False)):
        page = browser.new_context(viewport={"width": larg, "height": alt}, has_touch=toque, is_mobile=toque).new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
        page.evaluate("hold = true; act('jogar')")
        for fase in (1, 2, 5, 11):
            page.evaluate(f"phase({fase}, false, {{seed: 5}}); P.inv = 1e9; for (let i = 0; i < 6; i++) step(.05); closeP()")
            if toque:
                r = page.locator("#map").bounding_box()
                page.touchscreen.tap(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
            else:
                page.keyboard.press("m")
            page.wait_for_timeout(500)
            assert page.evaluate("ui") == "mapa", (nome, fase, "não abriu")
            v = page.evaluate(MEDE)
            m = v["m"]
            assert m[0] >= -1 and m[1] >= -1 and m[2] <= v["W"] + 1 and m[3] <= v["H"] + 1, (nome, fase, "mapa fora da tela", v)
            assert m[2] <= v["l"][0] + 1, (nome, fase, "mapa por cima da legenda", v)
            assert max(m[4], m[5]) > 0.62 * alt and v["n"] >= 2, (nome, fase, "mapa pequeno ou sem legenda", v)
            if FOTOS:
                page.evaluate("R.render(scene, cam)")
                page.screenshot(path=f"{FOTOS}/mapa-{nome}-{fase}.jpg", type="jpeg", quality=80)
            if toque:
                page.locator("#panel .x").tap()
            else:
                page.keyboard.press("m")
            page.wait_for_timeout(500)
            assert page.evaluate("ui === null && mode === 'play'"), (nome, fase, "não fechou")
        assert not errors, errors
        print(nome + ": mapa abre, cabe e fecha")
        page.close()
    browser.close()
server.shutdown()
