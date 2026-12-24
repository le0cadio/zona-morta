"""Gera 140 mapas e falha se algum chefe, objetivo, túnel, baú ou bot nascer sem caminho até o jogador."""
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
JS = """()=>{const o={};for(let n=1;n<=7;n++){for(let s=0;s<20;s++){phase(n,null,{seed:s*7919+n});const w=W.nav;flow(W,...W.start);const ok=(x,z)=>{const i=x+W.hx|0,j=z+W.hz|0;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(w.d[(j+b)*w.nx+i+a]>=0)return true;return false};const add=k=>{const q=W.kind+' '+k;(o[q]=o[q]||[]).push(s)};if(!ok(...W.boss))add('chefe');for(const q of W.objs)for(const p of q.pts)if(!ok(p.x+(q.k==='pintar'&&W.kind==='sub'?-Math.sign(p.x):0),p.z+(q.k==='pintar'&&W.kind!=='sub'?1:0)))add(q.k);for(const e of E)if(!ok(e.x,e.z))add('bot '+e.ty);for(const t of W.tuneis||[])for(const q of t)if(!ok(...q))add('tunel');for(const c of W.chests)if(c.y<1&&!c.bom&&!ok(c.x,c.z)&&!W.breaks.some(b=>b.kind==='rachada'&&Math.hypot(b.x-c.x,b.z-c.z)<4))add('bau');}}for(const k in o)o[k]=o[k].length+' em 60, mapas '+[...new Set(o[k])].slice(0,6);return o}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 640, "height": 360})
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate("hold = true; act('jogar')")
    ruins = page.evaluate(JS)
    browser.close()

assert not ruins, ruins
print("mapas: tudo certo")
