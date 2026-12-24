"""Abre o jogo, percorre os sete cenários e falha se houver erro de JavaScript."""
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

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 900, "height": 500})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate("hold = true; act('jogar')")
    for n in range(1, 8):
        bots = page.evaluate(
            """n => {
              phase(n); P.inv = 1e9;
              for (let i = 0; i < 60; i++) step(.03);
              const e = E.length;
              boss = spawn('chefe', W.boss[0], W.boss[1], n, biomeOf(n));
              hurtE(boss, 1e6);
              if (!extract) throw Error('portal de extração não abriu');
              return e;
            }""", n)
        assert bots > 10, f"fase {n}: só {bots} bots"
        print(f"fase {n}: ok, {bots} bots")
    page.evaluate("arena(); for (let i = 0; i < 200; i++) step(.03); if (!E.length) throw Error('arena vazia')")
    print("arena: ok")
    browser.close()

assert not errors, errors
print("tudo certo")
