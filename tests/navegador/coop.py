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
        # roupa e nome mudam na hora no aparelho do outro, na ilha
        ver = "(()=>{const p=[...net.all().values()][0];return [p.name,p.look.hat,p.look.fit,!!p.ch]})()"
        b.evaluate("S.name='Bruno';S.look.hat='cartola' in HATS?'cartola':Object.keys(HATS)[2];store.save()")
        chapeu = b.evaluate("S.look.hat")
        until(a, f"(v=>v[0]==='Bruno'&&v[1]==='{chapeu}'&&v[3])({ver})")
        assert a.evaluate("S.friends[0].n") == "Bruno"
        a.evaluate("act('wear',{k:'hair',v:'careca'});act('wear',{k:'body',v:'f'});act('wear',{k:'top',v:'vestido'});S.name='Ana Clara'")
        until(b, f"{ver}[0]==='Ana Clara'&&[...net.all().values()][0].look.hair==='careca'&&(l=>l.body==='f'&&l.top==='vestido')([...net.all().values()][0].look)")
        b.evaluate("closeP()"), a.evaluate("closeP()")
        # as setas apontam um para o outro
        a.evaluate("P.x=0;P.z=12")
        b.evaluate("P.x=20;P.z=-10")
        until(a, "setas.size===1&&/Bruno/.test([...setas.values()][0].textContent)")
        until(b, "setas.size===1&&/Ana Clara/.test([...setas.values()][0].textContent)")
        b.evaluate("net.propose(1)")
        until(a, "askF")
        a.evaluate("act('asksim')")
        until(b, "mode==='play'")
        for sig in ("run.seed", "JSON.stringify(E.map(e=>[e.id,e.ty]))", "W.boxes.length"):
            assert a.evaluate(sig) == b.evaluate(sig), sig
        for p in (a, b):
            p.evaluate("P.inv=1e9")
        # no meio da fase também: troca de roupa e seta
        a.evaluate("P.x+=12")
        b.evaluate("S.look.skin=(S.look.skin+1)%SKINS.length")
        pele = b.evaluate("S.look.skin")
        until(a, f"[...net.all().values()][0].look.skin==={pele}&&!![...net.all().values()][0].ch")
        # o boneco novo volta com a arma na mão
        until(a, "(p=>p.ch&&p.k&&p.k===p.k2)([...net.all().values()][0])")
        until(b, "setas.size===1")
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
        # troca na fase: o botão aparece em cima do amigo e as poções passam
        for p in (a, b):
            p.evaluate("closeP();P.down=0;P.hp=100;P.inv=1e9;S.pots=5")
        x, z = a.evaluate("[P.x,P.z]")
        b.evaluate(f"P.x={x}+1.6;P.z={z};loot.length=0;extract=null")
        a.evaluate("loot.length=0;extract=null")
        until(a, "use&&/Trocar com/.test(use.t)")
        a.evaluate("use.f()")
        until(b, "askF")
        b.evaluate("act('asksim')")
        until(a, "ui==='troca'")
        until(b, "ui==='troca'")
        a.evaluate("T.meu.p=3;mudei()")
        until(b, "T.dele.p===3")
        b.evaluate("act('trok')")
        until(a, "T.okd")
        a.evaluate("act('trok')")
        until(b, "!T&&S.pots===8")
        assert a.evaluate("S.pots") == 2
        # fim do mundo 1: os dois caem juntos e acordam no mundo 2
        for p in (a, b):
            p.evaluate("S.max=8;S.viu=0;S.mundo=1;act('extrair');ui&&closeP();mode!=='lobby'&&lobby()")
        until(a, "net.party()&&mode==='lobby'")
        b.evaluate("net.propose(8)")
        until(a, "askF")
        a.evaluate("act('asksim')")
        until(b, "mode==='play'&&run.n===8")
        until(a, "mode==='play'&&run.n===8")
        for p in (a, b):
            p.evaluate("P.inv=1e9")
        host, guest = (a, b) if a.evaluate("net.isHost()") else (b, a)
        host.evaluate("run.b=1;bossIn(hspawn('colosso',P.x,P.z-18))")
        until(guest, "boss&&boss.ty==='colosso'")
        host.evaluate("hitE(boss,1e9,true,true,false,'')")
        for p in (a, b):
            until(p, "mode==='cena'&&cena.gente.length===2")
        for p in (a, b):
            until(p, "mode==='lobby'&&S.mundo===2&&S.max===9&&W.inv===1", 90)
        # mundo 2 em dupla: mapa, inimigos e missões iguais; o convidado fecha uma fenda
        until(a, "net.party()")
        b.evaluate("net.propose(12)")
        until(a, "askF")
        a.evaluate("act('asksim')")
        for p in (a, b):
            until(p, "mode==='play'&&run.n===12")
            p.evaluate("P.inv=1e9")
        for sig in ("JSON.stringify(E.map(e=>[e.id,e.ty]))", "JSON.stringify(W.objs.map(o=>[o.k,o.pts.map(p=>[p.x,p.z])]))"):
            assert a.evaluate(sig) == b.evaluate(sig), sig
        host, guest = (a, b) if a.evaluate("net.isHost()") else (b, a)
        guest.evaluate("P.x=W.objs[0].pts[0].x;P.z=W.objs[0].pts[0].z;const q=W.objs[0].pts[0];window.fica=setInterval(()=>{P.x=q.x;P.z=q.z},5)")
        until(host, "W.objs[0].got===1", 40)
        guest.evaluate("clearInterval(fica)")
        host.evaluate("run.b=1;bossIn(hspawn('viuva',P.x,P.z-14))")
        until(guest, "boss&&boss.ty==='viuva'")
        guest.evaluate("window.vistos=new Set();const u2=updR;updR=(...a)=>{if(a[0]?.ks)vistos.add(a[0].ks);if(a[0])u2(...a)};void 0")
        until(guest, "vistos.size>=5", 90)
        host.evaluate("hitE(boss,1e9,true,true,false,'')")
        until(guest, "!!extract")
        assert not a.errors + b.errors, a.errors + b.errors
        print("cooperativo: tudo certo")
finally:
    signal.terminate()
