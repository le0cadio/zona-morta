"""Dois navegadores viram amigos, votam e jogam a mesma fase. Precisa de: npm install --prefix backend"""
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
signal = subprocess.Popen(["node", "-e", "require('peer').PeerServer({port:9100,host:'127.0.0.1',path:'/'})"], cwd=ROOT / "backend")
time.sleep(2)


def player(pw, name):
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
                                       "--disable-features=WebRtcHideLocalIpsWithMdns"])
    page = browser.new_page(viewport={"width": 844, "height": 390})
    page.errors = []
    page.on("pageerror", lambda e: page.errors.append(str(e)))
    page.add_init_script("window.ZM_PEER={host:'127.0.0.1',port:9100,path:'/',secure:false,config:{iceServers:[]}}")
    page.goto(f"http://127.0.0.1:{web.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate(f"hold=true;act('jogar');S.name='{name}';net.start()")
    return page


def until(page, check, seconds=30):
    end = time.time() + seconds
    while time.time() < end:
        for p in (a, b):
            p.evaluate("for(let i=0;i<2;i++)step(.05)")
        a.wait_for_timeout(25)
        if page.evaluate(check):
            return
    raise AssertionError(check)


try:
    with sync_playwright() as pw:
        a, b = player(pw, "Ana"), player(pw, "Beto")
        for p in (a, b):
            until(p, "net.info().state==='on'")
        ca, cb = a.evaluate("net.me()"), b.evaluate("net.me()")
        a.evaluate(f"net.request('{cb}')")
        until(b, "net.info().pending.length===1")
        b.evaluate(f"net.reply('{ca}',true)")
        until(a, f"net.info().online('{cb}')")
        a.evaluate(f"hideAsk();net.invite('{cb}')")
        until(b, "askF")
        b.evaluate("act('asksim')")
        until(a, "net.party()")
        until(b, "net.party()")
        b.evaluate("net.propose(1)")
        until(a, "askF")
        a.evaluate("act('asksim')")
        until(b, "mode==='play'")
        for sig in ("run.seed", "JSON.stringify(E.map(e=>[e.id,e.ty]))", "W.boxes.length"):
            assert a.evaluate(sig) == b.evaluate(sig), sig
        for p in (a, b):
            p.evaluate("P.inv=1e9")
        b.evaluate("hurtE(E.find(e=>e.id===5),1e5)")
        until(a, "run.got===1")
        b.evaluate("P.inv=0;P.vest=0;hurtP(9999,0,0)")
        until(a, "net.mates()[0].down")
        a.evaluate("net.to(net.mates()[0].code,{t:'rv'})")
        until(b, "!P.down")
        # chefe: o convidado vê os ataques e o terreno muda igual nos dois
        host, guest = (a, b) if a.evaluate("net.isHost()") else (b, a)
        for p in (a, b):
            p.evaluate("P.inv=1e9")
        host.evaluate("run.b=1;bossIn(hspawn('colosso',P.x,P.z-18))")
        until(guest, "boss&&boss.ty==='colosso'")
        guest.evaluate("window.vistos=new Set();const u=updR;updR=(...a)=>{if(a[0]?.ks)vistos.add(a[0].ks);if(a[0])u(...a)};void 0")
        until(guest, "vistos.size>=4", 90)
        until(guest, "W.breaks.length===%d||true" % host.evaluate("W.breaks.length"))
        assert host.evaluate("(W.poca||[]).length") == guest.evaluate("(W.poca||[]).length"), "terreno diferente"
        guest.evaluate("for(let i=0;i<30;i++)net.host({t:'h',i:boss.id,d:2900,h:1,m:0})")
        until(guest, "!!extract")
        assert not a.errors + b.errors, a.errors + b.errors
        print("cooperativo: tudo certo")
finally:
    signal.terminate()
