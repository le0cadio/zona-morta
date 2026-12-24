"""Carrega saves danificados e confere que o progresso não se perde."""
import functools
import http.server
import json
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT / "frontend"))
threading.Thread(target=server.serve_forever, daemon=True).start()

CARREGA = """([texto, copia]) => {
  localStorage.clear();
  if (copia) localStorage.setItem(store.key + '-copia', copia);
  localStorage.setItem(store.key, texto);
  S = fresh();
  store.local();
  return { prata: S.silver, max: S.max, armas: S.inv.map(w => w.k), mao: S.eq.length };
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 640, "height": 360})
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate("hold = true")
    bom = page.evaluate("({ ...fresh(), t: 5, silver: 777, max: 6 })")
    casos = {
        "bom": (bom, None),
        "sem armas": ({**bom, "inv": None}, None),
        "vários campos ruins": (
            {**bom, "inv": [None, {"k": "x"}, {"k": "akm", "id": 7, "l": "a"}], "ct": None, "mat": None, "look": None,
             "friends": None, "qs": None, "own": None, "eq": None}, None),
        "texto cortado, com cópia": (json.dumps(bom)[:60], json.dumps(bom)),
    }
    for nome, (dado, copia) in casos.items():
        texto = dado if isinstance(dado, str) else json.dumps(dado)
        r = page.evaluate(CARREGA, [texto, copia])
        assert r["prata"] == 777 and r["max"] == 6 and r["mao"] >= 1, (nome, r)
        assert {"pistola", "faca"} <= set(r["armas"]), (nome, r)
        print(f"{nome}: ok")
    browser.close()
print("save: tudo certo")
