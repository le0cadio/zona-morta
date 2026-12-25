"""Três aparelhos: quem não é amigo direto também vê a roupa, o nome e a seta do outro, pelo dono do mundo."""
import functools
import http.server
import pathlib
import subprocess
import threading
import time

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


web = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT / "frontend"))
threading.Thread(target=web.serve_forever, daemon=True).start()
signal = subprocess.Popen(["node", "-e", "require('peer').PeerServer({port:9101,host:'127.0.0.1',path:'/'})"], cwd=ROOT / "backend")
time.sleep(2)


def player(pw, name):
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
                                       "--disable-features=WebRtcHideLocalIpsWithMdns"])
    page = browser.new_page(viewport={"width": 640, "height": 360})
    page.errors = []
    page.on("pageerror", lambda e: page.errors.append(str(e)))
    page.add_init_script("window.ZM_PEER={host:'127.0.0.1',port:9101,path:'/',secure:false,config:{iceServers:[]}}")
    page.goto(f"http://127.0.0.1:{web.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate(f"hold=true;act('jogar');S.name='{name}';net.start()")
    return page


def until(page, check, seconds=40):
    end = time.time() + seconds
    while time.time() < end:
        for p in todos:
            p.evaluate("for(let i=0;i<2;i++)step(.05)")
        page.wait_for_timeout(25)
        if page.evaluate(check):
            return
    raise AssertionError(check)


try:
    with sync_playwright() as pw:
        todos = dono, a, b = player(pw, "Leo"), player(pw, "Ana"), player(pw, "Bruno")
        for p in todos:
            until(p, "net.info().state==='on'")
        cod = [p.evaluate("net.me()") for p in todos]
        for i, p in ((1, a), (2, b)):
            dono.evaluate(f"net.request('{cod[i]}')")
            until(p, "net.info().pending.length===1")
            p.evaluate(f"net.reply('{cod[0]}',true);hideAsk()")
            until(dono, f"net.info().online('{cod[i]}')")
            dono.evaluate(f"hideAsk();net.invite('{cod[i]}')")
            until(p, "askF")
            p.evaluate("act('asksim')")
            until(p, "net.party()")
        for p in todos:
            until(p, "net.all().size===2")
        assert not a.evaluate(f"S.friends.some(f=>f.c==='{cod[2]}')"), "Ana e Bruno não deviam ser amigos diretos"
        b.evaluate("S.name='Brunao';S.look.hair='careca'")
        for p in (dono, a):
            until(p, f"(p=>p.name==='Brunao'&&p.look.hair==='careca'&&!!p.ch)(net.all().get('{cod[2]}'))")
        dono.evaluate("S.name='Leozin'")
        for p in (a, b):
            until(p, f"net.all().get('{cod[0]}').name==='Leozin'")
        dono.evaluate("P.x=0;P.z=12")
        a.evaluate("P.x=22;P.z=0")
        b.evaluate("P.x=-22;P.z=0")
        for p in todos:
            until(p, "setas.size===2&&new Set([...setas.values()].map(e=>e.style.color)).size===2")
        assert not sum((p.errors for p in todos), []), [p.errors for p in todos]
        print("grupo de três: tudo certo")
finally:
    signal.terminate()
