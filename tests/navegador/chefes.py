"""Enfrenta cada chefe no navegador de verdade, com desenho na tela, e confere luta, cenário e saída."""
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

LUTA = """n => {
  S.max = n; S.viu = 1; S.mundo = 1;
  phase(n, false, { seed: n * 131 });
  P.inv = 1e9;
  run.b = 1;
  bossIn(hspawn(bossTipo(), W.boss[0], W.boss[1]));
  const e = boss, estados = new Set();
  for (let i = 0; i < 1200 && boss; i++) {
    if (W.o2) W.o2 = 100;
    step(.05);
    if (e.ks) estados.add(e.ks);
    if (i % 200 === 0) R.render(scene, cam);
  }
  const cl = W.cl, d = R.info.render.calls;
  if (boss) {
    if (e.ty === 'maquina') e.life = 0;
    else { e.arm = 0; hitE(e, 1e9, true, true, false, ''); }
  }
  for (let i = 0; i < 100; i++) step(.05);
  R.render(scene, cam);
  return { chefe: e.ty, estados: estados.size, clima: cl, saida: !!extract, desenhos: d };
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 640, "height": 360})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate("hold = true; act('jogar')")
    minimo = {"colosso": 4, "cavaleiro": 3, "yeti": 4, "golem": 4}
    for n in range(1, 17):
        r = page.evaluate(LUTA, n)
        assert r["saida"], (n, r)
        assert r["clima"] == 1, (n, r)
        assert r["estados"] >= minimo.get(r["chefe"], 5 if n > 8 else 0), (n, r)
        assert r["desenhos"] < 700, (n, r)
        print(f"fase {n}: {r['chefe']} ok, {r['desenhos']} desenhos")
    browser.close()

assert not errors, errors
print("chefes: tudo certo")
