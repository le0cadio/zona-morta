"""Amizade e grupo com a rede falhando de todo jeito: aparelho fechado, mensagem perdida, página recarregada,
serviço fora do ar, conexão cortada no meio da fase. Nada pode depender de uma tentativa só.

    python3 tests/navegador/rede.py [repetições dos casos sorteados]
"""
import functools
import http.server
import pathlib
import random
import re
import subprocess
import sys
import threading
import time

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
REPETE = int(sys.argv[1]) if len(sys.argv) > 1 else 4


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


web = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT / "frontend"))
threading.Thread(target=web.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{web.server_port}/"


class Servico:
    """O serviço de encontro, que pode cair e voltar."""

    def liga(self):
        self.p = subprocess.Popen(["node", "-e", "require('peer').PeerServer({port:9102,host:'127.0.0.1',path:'/'})"], cwd=ROOT / "backend")
        time.sleep(1.2)

    def cai(self):
        self.p.kill()
        self.p.wait()


servico = Servico()
servico.liga()


class Aparelho:
    """Um celular: o save fica no contexto, então dá para fechar e abrir o jogo de novo."""

    def __init__(self, browser, nome):
        self.nome = nome
        self.ctx = browser.new_context(viewport={"width": 640, "height": 360})
        self.ctx.add_init_script(
            "window.ZM_PEER={host:'127.0.0.1',port:9102,path:'/',secure:false,config:{iceServers:[]}};"
            # guarda as conexões para o teste poder cortar
            "window.cabos=[];const R=RTCPeerConnection;window.RTCPeerConnection=function(...a){const p=new R(...a);cabos.push(p);if(window.SEMREDE)setTimeout(()=>p.close());return p};"
            "window.RTCPeerConnection.prototype=R.prototype;"
        )
        self.page = None
        self.erros = []

    def abre(self, online=True):
        self.page = self.ctx.new_page()
        self.page.on("pageerror", lambda e: self.erros.append(str(e)))
        self.page.goto(URL)
        self.page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
        self.page.evaluate(f"hold=true;act('jogar');S.name='{self.nome}';S.t=1;store.save();{'net.start()' if online else ''}")
        return self

    def fecha(self):
        self.page.close(run_before_unload=False)
        self.page = None

    def mata(self):
        """Some sem se despedir, como quando a bateria acaba."""
        self.page.evaluate("dispatchEvent=()=>{};for(const c of cabos)c.close()")
        self.page.close()
        self.page = None

    def ev(self, js):
        return self.page.evaluate(js)

    @property
    def cod(self):
        return self.ev("net.me()")


def ate(quem, js, s=30, nome=""):
    fim = time.time() + s
    while time.time() < fim:
        for x in abertos():
            x.ev("for(let i=0;i<2;i++)step(.05)")
        if quem.ev(js):
            return round(s - (fim - time.time()), 1)
        time.sleep(0.03)
    raise AssertionError(f"{nome or quem.nome}: {js} | {[(x.nome, x.ev('JSON.stringify([net.info().state,S.friends.map(f=>[f.c,net.info().est(f.c)]),S.pedidos,net.info().pending,net.info().host,mode])')) for x in abertos()]}")


todos = []


def abertos():
    return [x for x in todos if x.page]


def novo(browser, *nomes):
    for x in abertos():
        x.fecha()
    todos.clear()
    for n in nomes:
        todos.append(Aparelho(browser, n))
    return todos if len(nomes) > 1 else todos[0]


def amigos(a, b, s=30):
    return ate(a, f"net.info().est('{b.cod}')==='online'", s), ate(b, f"net.info().est('{a.cod}')==='online'", s)


def vira_amigo(a, b):
    a.ev(f"net.request('{b.cod}')")
    ate(b, "net.info().pending.length===1")
    b.ev(f"net.reply('{a.cod}',true)")
    amigos(a, b)


def grupo(dono, *outros):
    for x in outros:
        dono.ev(f"net.invite('{x.cod}')")
        ate(x, "askF&&/chamou/.test(askF.q.text)")
        x.ev("act('asksim')")
        ate(x, "net.party()")
    ate(dono, f"net.all().size==={len(outros)}")


def fase(n, *gente):
    gente[0].ev(f"S.max=16;S.viu=1;net.propose({n})")
    for x in gente[1:]:
        ate(x, "askF&&askF.q.tipo==='voto'")
        x.ev("act('asksim')")
    for x in gente:
        ate(x, f"mode==='play'&&run.n==={n}")
        x.ev("P.inv=1e9")


CASOS = []


def caso(f):
    CASOS.append(f)
    return f


@caso
def pedido_para_quem_esta_com_o_jogo_fechado(br):
    a, b = novo(br, "Ana", "Bruno")
    b.abre()
    ate(b, "net.info().state==='on'")
    cod = b.cod
    b.fecha()
    a.abre()
    a.ev(f"net.request('{cod}')")
    ate(a, "net.info().state==='on'")
    time.sleep(3)
    b.abre(online=False)  # abre o jogo e não toca em nada
    ate(b, "net.info().pending.length===1&&askF")
    b.ev("act('asksim')")
    amigos(a, b)


@caso
def pedido_sobrevive_a_quem_pediu_fechar(br):
    a, b = novo(br, "Ana", "Bruno")
    b.abre()
    ate(b, "net.info().state==='on'")
    cod = b.cod
    b.fecha()
    a.abre()
    a.ev(f"net.request('{cod}')")
    a.fecha()
    b.abre()
    a.abre(online=False)
    ate(b, "net.info().pending.length===1")
    b.ev(f"net.reply('{a.cod}',true)")
    amigos(a, b)


@caso
def pergunta_ignorada_nao_vira_recusa(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    ate(b, "net.info().state==='on'")
    a.ev(f"net.request('{b.cod}')")
    ate(b, "askF")
    b.ev("(q=>{hideAsk();q.fim()})(askF.q)")  # passaram os 30 segundos
    ate(b, "document.querySelector('#tr [data-a=amigos]').dataset.n==='1'")
    time.sleep(2)
    assert a.ev("net.info().waiting.length") == 1, "o pedido sumiu de quem mandou"
    b.ev(f"net.reply('{a.cod}',true)")
    amigos(a, b)


@caso
def aceite_perdido_no_caminho(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    ate(b, "net.info().state==='on'")
    a.ev(f"net.request('{b.cod}')")
    ate(b, "net.info().pending.length===1")
    a.ev("for(const c of cabos)c.close();void 0")
    b.ev(f"net.reply('{a.cod}',true)")
    amigos(a, b, 60)
    # o sim saiu do Bruno e nunca chegou: ele já tem a Ana na lista, ela ainda está pedindo
    a.ev(f"S.friends=[];S.pedidos={{'{b.cod}':Date.now()}};store.save()")
    b.ev("S.friends[0].novo=Date.now();for(const c of cabos)c.close();void 0")
    a.ev("for(const c of cabos)c.close();void 0")
    ate(a, "S.friends.length===1", 60)
    amigos(a, b, 60)
    assert not b.ev("net.info().pending.length"), "não precisava perguntar de novo"
    assert not b.ev("S.friends[0].novo") and a.ev("S.friends[0].k") == b.ev("S.friends[0].k")


@caso
def aceita_depois_que_a_pessoa_saiu(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    ate(b, "net.info().state==='on'")
    a.ev(f"net.request('{b.cod}')")
    ate(b, "net.info().pending.length===1")
    ca = a.cod
    a.fecha()
    time.sleep(1.5)
    b.ev(f"net.reply('{ca}',true)")
    a.abre(online=False)
    amigos(a, b, 45)


@caso
def os_dois_pedem_ao_mesmo_tempo(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    ate(a, "net.info().state==='on'"), ate(b, "net.info().state==='on'")
    ca, cb = a.cod, b.cod
    a.ev(f"net.request('{cb}')"), b.ev(f"net.request('{ca}')")
    amigos(a, b)
    assert a.ev("S.friends[0].k") == b.ev("S.friends[0].k")


@caso
def recarregar_nao_da_codigo_em_uso(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    for _ in range(4):
        a.page.reload()
        a.page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
        a.ev("hold=true;act('jogar')")
        t = amigos(a, b, 12)
        print("      voltou em", max(t), "s")


@caso
def aparelho_some_sem_avisar_e_volta(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    a.mata()
    a.abre(online=False)
    amigos(a, b, 40)


@caso
def servico_cai_e_volta(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    grupo(a, b)
    servico.cai()
    time.sleep(4)
    for x in (a, b):
        x.ev("for(let i=0;i<40;i++)step(.05)")
    assert a.ev("net.party()") and b.ev("net.party()"), "o grupo não depende mais do serviço"
    servico.liga()
    ate(a, "net.info().state==='on'", 40), ate(b, "net.info().state==='on'", 40)


@caso
def abre_o_jogo_com_o_servico_fora(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    a.fecha()
    servico.cai()
    a.abre(online=False)
    time.sleep(6)
    servico.liga()
    amigos(a, b, 45)


@caso
def desfaz_a_amizade_e_adiciona_de_novo(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    a.ev(f"net.remove('{b.cod}')")
    ate(b, "S.friends.length===0")
    vira_amigo(a, b)
    # agora um deles apaga a lista com o outro fechado
    cb = b.cod
    b.fecha()
    a.ev("S.friends=[];store.save()")
    b.abre(online=False)
    ate(b, f"net.info().est('{a.cod}')==='refazer'")
    b.ev(f"net.request('{a.cod}')")
    ate(a, "net.info().pending.length===1")
    a.ev(f"net.reply('{cb}',true)")
    amigos(a, b)


@caso
def amigo_abre_enquanto_o_outro_ja_esta_em_fase(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    for fica, sai in ((a, b), (b, a)):  # nos dois sentidos: não pode depender de quem tem o código menor
        sai.fecha()
        fica.ev("phase(1,false,{seed:3});P.inv=1e9")
        sai.abre(online=False)
        amigos(a, b)
        fica.ev("lobby()")


@caso
def convite_dos_dois_ao_mesmo_tempo(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    a.ev(f"net.invite('{b.cod}')"), b.ev(f"net.invite('{a.cod}')")
    ate(a, "askF"), ate(b, "askF")
    a.ev("act('asksim')"), b.ev("act('asksim')")
    ate(a, "net.party()"), ate(b, "net.party()")
    time.sleep(1)
    ate(a, "true"), ate(b, "true")
    assert a.ev("net.info().host") == b.ev("net.info().host"), "dois donos"
    assert a.ev("net.all().size") == b.ev("net.all().size") == 1


@caso
def quem_ja_esta_em_grupo_responde_ao_convite(br):
    a, b, c = novo(br, "Ana", "Bruno", "Caio")
    a.abre(), b.abre(), c.abre()
    vira_amigo(a, b), vira_amigo(c, b)
    grupo(a, b)
    c.ev(f"net.invite('{b.cod}')")
    ate(c, "/outro grupo/.test(document.getElementById('tip').textContent)")


@caso
def conexao_cai_no_meio_da_fase_e_volta(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    grupo(a, b)
    fase(1, a, b)
    sem = b.ev("run.seed")
    b.ev("run.silver=321")
    for x in (a, b):  # corta nos dois sentidos, uma vez de cada lado
        x.ev("for(const c of cabos)c.close();cabos.length=0;void 0")
        ate(b, "!net.mates().length", 20)
        # enquanto o Bruno está fora, a Ana elimina dois e fecha um objetivo
        a.ev("for(const e of E.filter(e=>!e.dead).slice(0,2))hitE(e,1e6,false,false,false,'')")
        ate(a, "net.mates().length===1", 40), ate(b, "net.mates().length===1", 40)
        ate(b, f"E.filter(e=>!e.dead).length==={a.ev('E.filter(e=>!e.dead).length')}", 15)
        assert b.ev("run.seed") == sem and b.ev("run.silver") == 321 and b.ev("mode") == "play", "perdeu a fase"
    antes = a.ev("run.got")
    b.ev("hurtE(E.find(e=>!e.dead),1e5)")
    ate(a, f"run.got==={antes}+1")


@caso
def dono_recarrega_e_ninguem_fica_preso(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    grupo(a, b)
    fase(1, a, b)
    a.page.reload()
    a.page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    a.ev("hold=true;act('jogar')")
    # recarregar não é sair: os dois voltam para a mesma fase e o mesmo grupo
    for x in (a, b):
        ate(x, JUNTOS, 60)


@caso
def convidado_voa_de_dragonete(br):
    a, b = dupla(br, 0)
    a.ev("S.max=17;S.viu=1"), b.ev("S.max=17;S.viu=1")
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    ate(dono, "[...net.all().values()][0].mu===3", 15)
    dono.ev("net.propose(17)")
    ate(conv, "askF")
    conv.ev("act('asksim')")
    for x in (a, b):
        ate(x, "mode==='play'&&run.n===17", 30)
        x.ev("P.inv=1e9")
    dono.ev("E.forEach(e=>e.dead||(e.gone=true));W.worms[0].stun=60")
    ate(conv, "W.worms[0].stun>0")
    conv.ev("P.x=W.worms[0].x;P.z=W.worms[0].z;rideOn(0);domou()")
    ate(dono, "W.worms[0].ride===[...net.all().keys()][0]&&!W.worms[0].rod")
    conv.ev("K.Space=true")
    for x in (a, b):
        ate(x, "W.worms[0].y>7", 20)
    assert conv.ev("P.y>5&&P.ride===0")
    ate(dono, "[...net.all().values()][0].y>5")
    conv.ev("K.Space=false;K.KeyC=true")
    for x in (a, b):
        ate(x, "W.worms[0].y<1.5", 20)
    conv.ev("K.KeyC=false;rideOff()")
    ate(dono, "!W.worms[0].ride")


@caso
def ninguem_entra_no_mundo_3_de_carona(br):
    a, b = dupla(br, 0)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    visto = lambda n: ate(dono, f"[...net.all().values()][0].mu==={n}", 15)
    dono.ev("S.max=17;S.viu=1"), conv.ev("S.max=13;S.viu=1"), visto(2)
    dono.ev("net.propose(17)")
    time.sleep(1)
    assert not conv.ev("!!askF") and dono.ev("mode") == "lobby"
    dono.ev("S.max=13"), conv.ev("S.max=17"), visto(3)
    conv.ev("net.propose(17)")
    time.sleep(1)
    assert not dono.ev("!!askF") and conv.ev("mode") == "lobby"
    dono.ev("S.max=17;net.propose(17)")
    ate(conv, "askF")
    conv.ev("act('asksim')")
    for x in (a, b):
        ate(x, "mode==='play'&&run.n===17", 30)


@caso
def levantar_amigo_em_3_segundos_com_inimigo_perto(br):
    a, b = dupla(br)
    for quem, cai in ((a, b), (b, a)):
        cai.ev("P.inv=0;P.vest=0;hurtP(1e5,P.x,P.z,'soldado')")
        ate(quem, "net.mates().some(m=>m.down)")
        quem.ev("P.inv=1e9;P.x=net.mates()[0].x+1;P.z=net.mates()[0].z;P.y=0;P.ride=null")
        dono = a if a.ev("net.isHost()") else b
        dono.ev("hspawn('soldado',P.x+2,P.z).st='fight'")
        ate(quem, "use&&/Levantar/.test(use.t)")
        quem.ev("use.f()")
        t = time.time()
        ate(cai, "!P.down&&P.hp>0", 8)
        assert time.time() - t < 6, time.time() - t


@caso
def duelo_com_banimento_do_inicio_ao_fim(br):
    """Desafio pela lista de amigos, banimento, tiro que só vale na luta, ponto, fim e revanche nos dois aparelhos."""
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    a.ev(f"net.duelar('{b.cod}')")
    ate(b, "askF&&/duelo/.test(askF.q.text)")
    b.ev("act('asksim')")
    for x in (a, b):
        ate(x, "emDuelo()&&run.du.f==='ban'&&ui==='ban'", 30)
    assert a.ev("run.seed") == b.ev("run.seed")
    a.ev("['uzi','akm','missil','m16'].forEach(bane)"), b.ev("['p90','qbz'].forEach(bane)")
    for x in (a, b):
        ate(x, "Object.values(run.du.b).flat().length===5")
    a.ev("prontoBan()"), b.ev("prontoBan()")
    for x in (a, b):
        ate(x, "run.du.f==='conta'", 8)
    armas = a.ev("P.guns.map(g=>g.w.k).join()")
    assert armas == b.ev("P.guns.map(g=>g.w.k).join()")
    assert not set(armas.split(",")) & {"uzi", "akm", "missil", "p90", "qbz"}, armas
    TIRO = "(()=>{const e=E.find(e=>e.ty==='rival'&&!e.dead);if(e){byM=true;hurtE(e,50);byM=false}})()"
    b.ev(TIRO)
    time.sleep(0.5)
    assert a.ev("P.hp") == 100, "tiro valeu antes da hora"
    for x in (a, b):
        ate(x, "run.du.f==='luta'", 10)
    # o convidado acerta o dono e o dono acerta o convidado
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    # golpe: o dano não depende da arma sorteada
    conv.ev(TIRO)
    ate(dono, "P.hp<80&&P.hp>70")
    dono.ev("for(let i=0;i<2;i++)hurtE(E.find(e=>e.ty==='rival'),1e5)")
    for x in (a, b):
        ate(x, "run.du.f==='ponto'")
    assert dono.ev("run.du.v[net.me()]") == 1 and conv.ev("run.du.v[net.me()]") == 0
    dono.ev("Object.assign(DU_T,{ban:.5,conta:.3,ponto:.5});run.du.v[net.me()]=2")
    for x in (a, b):
        ate(x, "run.du.f==='luta'&&run.du.r===2", 20)
    conv.ev("P.hp=1;run.du.por='';tiraVida(5,0,0)")
    for x in (a, b):
        ate(x, "mode==='end'&&run.du.w", 15)
    assert dono.ev("S.ct.duelo") == 1 and not conv.ev("S.ct.duelo")
    conv.ev("act('duelo')")
    ate(dono, "askF&&/duelo/.test(askF.q.text)")
    dono.ev("act('asksim')")
    for x in (a, b):
        ate(x, "emDuelo()&&run.du.f==='ban'&&run.du.r===1", 30)
    conv.ev("act('desistir')")
    ate(dono, "mode==='end'", 15)
    assert conv.ev("mode") == "lobby" and dono.ev("S.ct.duelo") == 1


@caso
def duelo_de_quatro_e_dono_que_some(br):
    p = novo(br, "Leo", "Ana", "Bruno", "Caio")
    for x in p:
        x.abre()
    for x in p[1:]:
        vira_amigo(p[0], x)
    grupo(p[0], *p[1:])
    p[1].ev("net.propose(DUELO)")
    for x in (p[0], p[2], p[3]):
        ate(x, "askF&&askF.q.tipo==='voto'")
        x.ev("act('asksim')")
    for x in p:
        ate(x, "emDuelo()&&run.du.q.length===4&&ui==='ban'", 40)
    assert len({x.ev("P.x+','+P.z") for x in p}) == 4, "dois no mesmo lugar"
    p[0].fecha()
    for x in p[1:]:
        ate(x, "emDuelo()&&run.du.q.length===3&&!run.pz", 90)
    for x in p[1:]:
        ate(x, "run.du.f==='luta'", 60)


@caso
def grupo_de_quatro(br):
    p = novo(br, "Leo", "Ana", "Bruno", "Caio")
    for x in p:
        x.abre()
    for x in p[1:]:
        vira_amigo(p[0], x)
    grupo(p[0], *p[1:])
    for x in p:
        ate(x, "net.all().size===3&&[...net.all().values()].every(q=>q.ch)")
    fase(1, *p)
    for x in p:
        ate(x, "net.mates().length===3&&setas.size>=0")
    sig = {x.ev("JSON.stringify(E.map(e=>[e.id,e.ty]))") for x in p}
    assert len(sig) == 1, "mapas diferentes"
    p[2].ev("hurtE(E.find(e=>!e.dead),1e5)")
    for x in p:
        ate(x, "run.got>=1")
    p[3].fecha()
    for x in p[:3]:
        ate(x, "net.all().size===2", 70)  # o lugar espera 40 s: podia ser só recarga


@caso
def duas_abas_do_mesmo_jogo(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    velha = a.page
    a.page = None
    a.abre(online=False)
    amigos(a, b, 20)
    assert velha.evaluate("net.info().state") == "outra", velha.evaluate("net.info().state")
    velha.close()


@caso
def segundo_plano_no_celular(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    grupo(a, b)
    # o iPhone congela a página: nada roda e a conexão morre
    b.ev("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));for(const c of cabos)c.close();void 0")
    time.sleep(3)
    b.ev("Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    ate(a, "[...net.all().values()].some(p=>!p.queda&&p.ch?.visible)", 30)
    ate(b, "[...net.all().values()].some(p=>!p.queda&&p.ch?.visible)", 30)


@caso
def recusar_encerra_o_pedido(br):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    ate(b, "net.info().state==='on'")
    a.ev(f"net.request('{b.cod}')")
    ate(b, "net.info().pending.length===1")
    b.ev(f"net.reply('{a.cod}',false)")
    ate(a, "net.info().waiting.length===0")
    assert a.ev("S.friends.length") == b.ev("S.friends.length") == 0


CORTA = "for(const c of cabos)c.close();cabos.length=0;void 0"


def dupla(br, n=1):
    a, b = novo(br, "Ana", "Bruno")
    a.abre(), b.abre()
    vira_amigo(a, b)
    grupo(a, b)
    if n:
        fase(n, a, b)
    return a, b


@caso
def caido_com_a_rede_piscando_nao_morre(br):
    for quem in (0, 1):  # convidado e dono do mundo
        par = dupla(br)
        cai, outro = par[1 - quem], par[quem]
        cai.ev("P.inv=0;P.vest=0;run.silver=200;hurtP(9999,0,0)")
        ate(outro, "net.mates()[0]?.down")
        cai.ev(CORTA)
        ate(cai, "net.mates().length===0", 20)
        ate(cai, "net.mates().length===1", 30)
        assert cai.ev("mode") == "play" and cai.ev("P.down") > 20 and cai.ev("run.silver") == 200
        outro.ev("net.to(net.mates()[0].code,{t:'rv'})")
        ate(cai, "!P.down")


@caso
def ferido_ate_cair_enquanto_a_rede_pisca(br):
    a, b = dupla(br)
    b.ev(CORTA)
    a.ev("P.inv=0;P.vest=0;run.silver=200;" + CORTA)
    ate(a, "[...net.all().values()][0].queda", 15) if a.ev("![...net.all().values()][0].queda") else None
    a.ev("hurtP(9999,0,0)")
    assert a.ev("mode") == "play" and a.ev("P.down") > 0
    ate(a, "net.mates().length===1", 30)
    assert a.ev("run.silver") == 200


def troca_aberta(a, b):
    a.ev("lobby();S.pots=5;S.silver=100;P.x=0;P.z=12"), b.ev("lobby();S.pots=5;S.silver=100;P.x=1.4;P.z=12")
    ate(a, "use&&/Trocar com/.test(use.t)")
    a.ev("use.f()")
    ate(b, "askF")
    b.ev("act('asksim')")
    ate(a, "ui==='troca'"), ate(b, "ui==='troca'")
    a.ev("T.meu.s=40;mudei()"), b.ev("T.meu.s=10;mudei()")
    ate(a, "T.dele.s===10"), ate(b, "T.dele.s===40")


@caso
def troca_cortada_em_cada_momento(br):
    a, b = dupla(br, 0)
    lider, outro = (a, b) if a.ev("net.me()") < b.ev("net.me()") else (b, a)
    da_l, da_o = (40, 10) if lider is a else (10, 40)
    for momento in ("fecha", "sim", "recibo", "fecha e reabre"):
        troca_aberta(a, b)
        if momento == "sim":  # o sim do outro se perde: não pode fechar
            lider.ev("confirmaT()")
            lider.ev(CORTA)
            outro.ev("confirmaT()")
        else:
            outro.ev("confirmaT()")
            ate(lider, "T.okd")
            if momento == "recibo":
                lider.ev("confirmaT()")
                ate(outro, "!T")
                outro.ev(CORTA)
            else:  # o líder fecha e a conexão morre antes de o outro saber
                lider.ev("for(const c of cabos)c.close();confirmaT();cabos.length=0;void 0")
        if momento == "fecha e reabre":
            outro.fecha()
            time.sleep(0.5)
            outro.abre(online=False)
        pend = "!Object.keys(S.travas).length&&!Object.keys(S.feitas).length&&!T"
        amigos(a, b, 40)
        ate(lider, pend, 40, momento), ate(outro, pend, 40, momento)
        s = (lider.ev("S.silver"), outro.ev("S.silver"))
        certo = {(100 - da_l + da_o, 100 - da_o + da_l)}
        if momento == "sim":
            certo.add((100, 100))
        assert s in certo, (momento, s, certo)
        print("     ", momento, s)
        if not a.ev("net.party()"):
            grupo(a, b)
        ate(a, "net.party()&&[...net.all().values()].every(p=>!p.queda)", 40), ate(b, "net.party()", 40)
        time.sleep(4.2)  # o pedido de troca tem intervalo mínimo


@caso
def queda_na_arena(br):
    a, b = dupla(br, 0)
    a.ev("net.propose(0)")
    ate(b, "askF")
    b.ev("act('asksim')")
    ate(b, "mode==='play'&&run.arena")
    for x in (a, b):
        x.ev("P.inv=1e9")
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    ate(dono, "run.wave===1&&E.length>0", 30)
    conv.ev(CORTA)
    ate(conv, "!net.mates().length", 20)
    dono.ev("for(const e of E)hitE(e,1e6,false,false,false,'')")
    ate(conv, "net.mates().length===1", 30)
    ate(dono, "run.wave===2&&E.some(e=>!e.dead)", 30)
    viv = "JSON.stringify(E.filter(e=>!e.dead).map(e=>e.id).sort((a,b)=>a-b))"
    ate(conv, f"{viv}==='{dono.ev(viv)}'", 15)


@caso
def bicho_no_grupo_monta_sem_tempo_e_some_na_terceira(br):
    a, b = dupla(br)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    for x in (a, b):
        x.ev("P.inv=1e9")
    dono.ev("for(const e of E)hitE(e,1e6,false,false,false,'');W.worms[0].dorme=0")
    derruba = "wormShot(0,W.worms[0].mh*3)"
    for vez in (1, 2):
        ate(conv, "!W.worms[0].stun&&!W.worms[0].ride", 20)
        conv.ev(derruba)
        ate(conv, f"podeMontar(W.worms[0])&&W.worms[0].quedas==={vez}", 15)
        conv.ev("P.x=W.worms[0].x;P.z=W.worms[0].z;rideOn(0);domou()")
        ate(dono, f"W.worms[0].ride==='{conv.cod}'&&!W.worms[0].rod", 15)
        if vez == 1:
            for _ in range(70):  # 35 segundos de jogo: antes acabava em 30
                for x in (a, b):
                    x.ev("P.hp=100;for(let i=0;i<10;i++)step(.05)")
                conv.page.wait_for_timeout(30)
            assert conv.ev("P.ride") == 0 and dono.ev("W.worms[0].ride") == conv.cod
        conv.ev("rideOff()")
        ate(dono, "!W.worms[0].ride", 15)
    ate(conv, "!W.worms[0].ride", 15)
    dono.ev(derruba)
    for x in (a, b):
        ate(x, "W.worms[0].fim&&!W.worms[0].g.visible", 15)
    # quem cai e volta depois também não vê o bicho
    conv.ev(CORTA)
    ate(conv, "net.mates().length===0", 20)
    ate(conv, "net.mates().length===1", 30)
    ate(conv, "W.worms[0].fim===1", 10)
    assert conv.ev("W.worms[0].fim===1&&!W.worms[0].g.visible&&!itensMapa().some(o=>o.t==='bicho')")


@caso
def missoes_novas_em_grupo(br):
    pula = "(k=>{for(const q of W.objs){const o=W.objs.find(o=>o.k===k);if(q.e<o.e&&q!==o)q.got=q.need}})"
    a, b = novo(br, "Ana", "Bruno")
    for x in (a, b):
        x.abre()
    vira_amigo(a, b)
    grupo(a, b)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)

    def fase(n, k):
        for x in (a, b):
            x.ev("act('lobby')")
        ate(dono, "mode==='lobby'"), ate(conv, "mode==='lobby'")
        ate(dono, "net.party()")
        dono.ev(f"net.propose({n})")
        ate(conv, "askF", 20)
        conv.ev("act('asksim')")
        for x in (a, b):
            ate(x, f"mode==='play'&&run.n==={n}", 30)
            x.ev(f"P.inv=1e9;for(const e of E)e.dead=e.dead||0;{pula}('{k}')")
        assert dono.ev("JSON.stringify(W.objs.map(o=>[o.k,o.pts.map(p=>[p.x,p.z])]))") == conv.ev("JSON.stringify(W.objs.map(o=>[o.k,o.pts.map(p=>[p.x,p.z])]))")

    # escolta: só o convidado fica perto, e os dois veem o carrinho andar
    fase(6, "escolta")
    conv.ev("window.siga=setInterval(()=>{const c=carrinho();if(c){P.x=c.pts[0].x;P.z=c.pts[0].z}},5)")
    ate(dono, "carrinho().s>6", 40)
    ate(conv, "carrinho().s>5", 10)
    assert abs(dono.ev("carrinho().s") - conv.ev("carrinho().s")) < 2
    ate(dono, "carrinho().got===1", 90)
    ate(conv, "carrinho().got===1", 10)
    conv.ev("clearInterval(siga)")
    # válvulas: um abre duas, o outro abre a última
    fase(13, "valvula")
    j = "W.objs.findIndex(o=>o.k==='valvula')"
    dono.ev(f"ligaValvula({j},0);ligaValvula({j},1)")
    ate(conv, f"W.objs[{j}].pts.filter(p=>p.lig).length===2", 10)
    conv.ev(f"ligaValvula({j},2)")
    for x in (a, b):
        ate(x, f"W.objs[{j}].got===3", 10)
    # holofote: o tiro de um conta para os dois
    fase(15, "luz")
    j = "W.objs.findIndex(o=>o.k==='luz')"
    conv.ev(f"hurtB(W.objs[{j}].pts[1].b,1e6)")
    for x in (a, b):
        ate(x, f"W.objs[{j}].got===1&&W.objs[{j}].pts[1].done", 10)


@caso
def votacao_com_a_conexao_caindo(br):
    a, b = dupla(br, 0)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    dono.ev("net.propose(1)")
    ate(conv, "askF")
    conv.ev(CORTA)
    conv.ev("act('asksim')")  # respondeu com a conexão caída
    ate(conv, "mode==='play'&&run.n===1", 30)
    ate(dono, "mode==='play'&&run.n===1", 30)


ESCONDE = "Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));"
MOSTRA = "Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));"


def congela(x):
    """Tela apagada no iPhone: o aviso sai, a conexão morre e nenhum código da página roda mais."""
    x.ev(ESCONDE + "void 0")
    time.sleep(0.4)
    x.ev(CORTA)
    x.cdp = x.ctx.new_cdp_session(x.page)
    x.cdp.send("Debugger.enable")
    x.cdp.send("Debugger.pause")
    todos.remove(x)


def descongela(x):
    x.cdp.send("Debugger.resume")
    x.cdp.send("Debugger.disable")
    todos.append(x)
    x.ev(MOSTRA + "void 0")


JUNTOS = "net.mates().length===1&&!net.mates()[0].queda"


def preparado(br, n=1):
    a, b = dupla(br, n)
    for x in (a, b):
        x.ev("P.inv=1e9;run.silver=321;run.items.push({id:S.nid++,k:'akm',r:2,l:3});run.kills=7;void 0")
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    dono.ev("E.slice(0,4).forEach(e=>hitE(e,1e6,false,false,false,''))")
    ate(conv, f"E.filter(e=>!e.dead).length==={dono.ev('E.filter(e=>!e.dead).length')}", 15)
    return dono, conv, dono.ev("run.seed")


def intacto(x, semente):
    r = x.ev("[mode,run&&run.seed,run&&run.silver,run&&run.items.some(w=>w.k==='akm'),run&&run.kills>=7]")
    # inimigo que morre aos pés de quem está parado deixa moeda: um pouco a mais é normal, perder ou dobrar não é
    assert 321 <= r[2] < 400 and r[:2] + r[3:] == ["play", semente, True, True], (x.nome, r)


@caso
def tela_desligada_meia_hora_nao_perde_nada(br):
    for quem in (1, 0):  # convidado e dono do mundo
        dono, conv, semente = preparado(br)
        dorme, fica = (conv, dono) if quem else (dono, conv)
        dorme.ev("pausa()")
        congela(dorme)
        ate(fica, "[...net.all().values()][0].longe", 10)
        ate(fica, "[...net.all().values()][0].queda>0", 20)
        fica.ev("for(const p of net.all().values())p.queda-=18e5")
        time.sleep(2.5)
        assert fica.ev("net.party()"), "perdeu o lugar"
        if not quem:
            assert "tela desligada" in fica.ev("$('panel').textContent"), fica.ev("[ui,mode,$('panel').textContent]")
        descongela(dorme)
        for x in (fica, dorme):
            ate(x, JUNTOS, 40)
            ate(x, "ui!=='reconecta'", 10)
            intacto(x, semente)


@caso
def celular_encerra_o_jogo_com_a_tela_desligada(br):
    for quem in (1, 0):
        dono, conv, semente = preparado(br)
        dorme, fica = (conv, dono) if quem else (dono, conv)
        dorme.ev("P.x+=1;P.hp=55;" + ESCONDE + "void 0")
        x0 = dorme.ev("P.x")
        dorme.mata()
        ate(fica, "[...net.all().values()][0].queda>0", 30)
        dorme.abre(online=False)  # abre de novo e toca em Voltar para a fase
        for x in (fica, dorme):
            ate(x, JUNTOS, 40)
            intacto(x, semente)
        assert abs(dorme.ev("P.x") - x0) < 1.5 and dorme.ev("P.hp") == 55, dorme.ev("[P.x,P.hp]")
        viv = "E.filter(e=>!e.dead&&!e.gone).length"
        ate(conv, f"{viv}==={dono.ev(viv)}", 15)


@caso
def grupo_segue_enquanto_a_pessoa_esta_na_tela_de_vitoria(br):
    for morre in (False, True):
        dono, conv, _ = preparado(br)
        for x in (dono, conv):
            x.ev("win(true)")
        antes = conv.ev("S.silver")
        if morre:
            conv.ev(ESCONDE + "void 0"), conv.mata()
        else:
            congela(conv)
        ate(dono, "[...net.all().values()][0].queda>0", 30)
        dono.ev("act('seguir')")
        ate(dono, "mode==='play'&&run.n===2", 30)
        conv.abre(online=False) if morre else descongela(conv)
        ate(conv, "mode==='play'&&run.n===2&&net.mates().length===1", 40)
        assert conv.ev("S.silver+run.silver") >= antes + 321 and conv.ev("[...S.inv,...run.items].some(w=>w.k==='akm')")


@caso
def arena_em_grupo_volta_com_o_celular_encerrando(br):
    for quem in (1, 0):
        a, b = dupla(br, 0)
        dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
        dono.ev("net.propose(0)")
        ate(conv, "askF")
        conv.ev("act('asksim')")
        for x in (a, b):
            ate(x, "mode==='play'&&run.arena")
            x.ev("P.inv=1e9;run.silver=200")
        ate(conv, "E.length>0", 20)
        cai, fica = (conv, dono) if quem else (dono, conv)
        cai.ev(ESCONDE + "void 0"), cai.mata()
        ate(fica, "[...net.all().values()][0].queda>0", 30)
        cai.abre(online=False)
        for x in (fica, cai):
            ate(x, JUNTOS, 40)
            assert x.ev("run.arena&&run.silver>=200"), x.ev("[mode,run?.silver]")


@caso
def aceitar_convite_no_meio_de_qualquer_partida_guarda_a_mochila(br):
    for onde in ("arena()", "phase(1,false,{seed:3})", "phase(1,false,{seed:3});CHEIA;win(true)"):
        a, b = novo(br, "Ana", "Bruno")
        a.abre(), b.abre()
        vira_amigo(a, b)
        cheia = "run.silver=200;run.items.push({id:S.nid++,k:'akm',r:2,l:3})"
        b.ev("S.silver=0;" + (onde.replace("CHEIA", cheia) if "CHEIA" in onde else onde + ";" + cheia) + ";void 0")
        a.ev(f"net.invite('{b.cod}')")
        ate(b, "askF", 15)
        b.ev("act('asksim')")
        ate(b, "net.party()", 15)
        assert b.ev("S.silver>=200&&S.inv.some(w=>w.k==='akm')"), (onde, b.ev("[S.silver,S.inv.map(w=>w.k)]"))


@caso
def bicho_de_quem_saiu_fica_livre(br):
    for jeito in ("sai", "encerra"):
        dono, conv, _ = preparado(br)
        dono.ev("W.worms[0].dorme=0;wormHurt(0,1e5)")
        ate(conv, "podeMontar(W.worms[0])", 10)
        conv.ev("P.x=W.worms[0].x;P.z=W.worms[0].z;rideOn(0);domou()")
        ate(dono, f"W.worms[0].ride==='{conv.cod}'", 10)
        if jeito == "sai":
            conv.ev("net.leave()")
        else:
            conv.ev(ESCONDE + "void 0"), conv.mata(), conv.abre(online=False)
            ate(conv, JUNTOS, 40)
        ate(dono, "!W.worms[0].ride", 20, jeito)


@caso
def propor_fase_com_o_dono_ausente_oferece_seguir(br):
    a, b = dupla(br, 0)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    congela(dono)
    ate(conv, "[...net.all().values()][0].longe", 10)
    conv.ev("net.propose(1)")
    ate(conv, "askF&&/tela desligada/.test(askF.q.text)", 5)
    conv.ev("act('asksim')")
    ate(conv, "mode==='play'&&!net.party()", 10)
    descongela(dono)
    ate(dono, "!net.party()", 30)


@caso
def sair_de_verdade_sai(br):
    for jeito in ("botao", "fechar", "sair ao reabrir"):
        dono, conv, _ = preparado(br)
        if jeito == "botao":
            conv.ev("net.leave()")
        elif jeito == "fechar":
            conv.page.goto("about:blank")
        else:
            conv.ev(ESCONDE + "void 0")
            conv.mata()
            conv.page = conv.ctx.new_page()
            conv.page.goto(URL)
            conv.page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
            assert conv.ev("[$('go').textContent,$('go3').hidden]") == ["Voltar para a fase", False]
            conv.ev("hold=true;act('largar')")
            assert conv.ev("mode") == "lobby" and not conv.ev("S.sess")
        if jeito == "fechar":
            conv.page = None
        ate(dono, "!net.party()", 70 if jeito == "fechar" else 30, jeito)
        assert dono.ev("mode") == "play" and 321 <= dono.ev("run.silver") < 400, jeito


@caso
def votacao_nao_trava_com_alguem_de_tela_desligada(br):
    a, b = dupla(br, 0)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    congela(conv)
    ate(dono, "[...net.all().values()][0].queda>0", 20)
    dono.ev("net.propose(1)")
    ate(dono, "mode==='play'", 20)
    descongela(conv)
    ate(conv, "mode==='play'&&run.coop", 30)
    assert conv.ev("run.seed") == dono.ev("run.seed")


@caso
def votacao_da_arena_com_a_conexao_caindo(br):
    a, b, c = novo(br, "Ana", "Bruno", "Caio")
    for x in (a, b, c):
        x.abre()
    vira_amigo(a, b), vira_amigo(a, c)
    grupo(a, b, c)
    a.ev("net.propose(0)")
    ate(b, "askF"), ate(c, "askF")
    b.ev("act('asksim')")
    time.sleep(0.5)
    b.ev(CORTA)
    c.ev("act('asksim')")
    ate(a, "mode==='play'&&run.arena", 30)
    ate(b, "mode==='play'&&!!run.arena", 40)
    assert b.ev("run.seed") == a.ev("run.seed")


@caso
def pergunta_da_votacao_nao_repete_depois_da_queda(br):
    a, b = dupla(br, 0)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    dono.ev("net.propose(1)")
    ate(conv, "askF")
    conv.ev(CORTA)
    ate(conv, "[...net.all().values()][0].queda>0", 10)
    ate(conv, "[...net.all().values()].every(p=>!p.queda)", 30)
    time.sleep(1)
    n = conv.ev("(askF?1:0)+perguntas.length")
    assert n <= 1, n


@caso
def item_da_troca_fica_guardado_enquanto_espera(br):
    a, b = dupla(br, 0)
    lider, outro = (a, b) if a.ev("net.me()") < b.ev("net.me()") else (b, a)
    troca_aberta(a, b)
    da = outro.ev("T.meu.s")
    outro.ev("confirmaT()")
    assert outro.ev("S.silver") == 100 - da, "a prata prometida continua disponível"
    ate(lider, "T.okd")
    lider.ev(CORTA + ";confirmaT();void 0")
    outro.ev("act('buy',{id:'pot'})")
    pend = "!Object.keys(S.travas).length&&!Object.keys(S.feitas).length&&!T"
    amigos(a, b, 40)
    ate(lider, pend, 40), ate(outro, pend, 40)
    pots = outro.ev("S.pots") - 5
    assert lider.ev("S.silver") + outro.ev("S.silver") + pots * 40 == 200, [x.ev("[S.silver,S.pots]") for x in (lider, outro)]


@caso
def remover_amigo_que_esta_no_grupo(br):
    a, b = dupla(br, 0)
    a.ev(f"net.remove('{b.cod}')")
    ate(b, "!net.info().host&&!S.friends.length", 8)
    b.ev("net.propose(1)")
    assert b.ev("mode") == "play", "ficou preso"


@caso
def quem_ja_saiu_da_fase_nao_e_puxado_de_volta(br):
    a, b = dupla(br)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    conv.ev("lobby()")
    ate(dono, "net.mates().length===0")
    conv.ev(CORTA)
    ate(conv, "[...net.all().values()].some(p=>p.queda)", 20)
    ate(conv, "[...net.all().values()].every(p=>!p.queda)", 30)
    time.sleep(1)
    assert conv.ev("mode") == "lobby"


@caso
def dono_some_e_da_para_seguir_sozinho(br):
    a, b = dupla(br)
    dono, conv = (a, b) if a.ev("net.isHost()") else (b, a)
    dono.mata()
    ate(conv, "ui==='reconecta'&&run.pz===1", 25)
    conv.ev("act('sozinho')")
    ate(conv, "!ui&&!run.pz&&!run.coop&&mode==='play'")
    n = conv.ev("run.got")
    conv.ev("hurtE(E.find(e=>!e.dead),1e5)")
    assert conv.ev("run.got") == n + 1, "o tiro não contou"


INIMIGOS = "JSON.stringify(E.filter(e=>!e.dead&&!e.gone).map(e=>[e.id,e.ty]).sort((a,b)=>a[0]-b[0]))"


def iguais(a, b):
    """Os dois veem os mesmos inimigos. Compara várias vezes, porque a luta continua enquanto se olha."""
    for _ in range(200):
        ate(a, "true")
        x, y = a.ev(INIMIGOS), b.ev(INIMIGOS)
        if x == y:
            return
    raise AssertionError(f"inimigos diferentes: {x} | {y}")


@caso
def dono_dorme_e_o_convidado_assume_o_mundo(br):
    dono, conv, semente = preparado(br)
    dono.ev("run.b=1;bossIn(hspawn('cavaleiro',W.boss[0],W.boss[1]));boss.hp=boss.mh*.4")
    ate(conv, "boss&&boss.hp<boss.mh*.5", 15)
    hp = conv.ev("Math.round(boss.hp)")
    congela(dono)
    ate(conv, "ui==='reconecta'||net.isHost()", 20)
    ate(conv, "net.isHost()&&!ui&&!run.pz", 25)
    assert abs(conv.ev("Math.round(boss.hp)") - hp) <= 2, "chefe mudou de vida"
    x0 = conv.ev("[boss.x,boss.z]")
    for _ in range(12):
        conv.ev("P.hp=100;for(let i=0;i<10;i++)step(.05)")
    x1 = conv.ev("[boss.x,boss.z]")
    assert abs(x1[0] - x0[0]) + abs(x1[1] - x0[1]) > 1, "o chefe ficou parado"
    conv.ev("hurtE(E.find(e=>!e.dead&&!isBoss(e)),1e5)")
    descongela(dono)
    ate(dono, "!net.isHost()&&net.party()", 40)
    for x in (dono, conv):
        ate(x, JUNTOS, 40)
        intacto(x, semente)
    iguais(dono, conv)
    # e o novo dono pode dormir também: o mundo volta para o primeiro
    congela(conv)
    ate(dono, "net.isHost()&&!ui", 40)
    descongela(conv)
    ate(conv, "!net.isHost()&&" + JUNTOS, 40)
    intacto(conv, semente)


@caso
def grito_e_danca_nao_mexem_no_grupo(br):
    dono, conv, semente = preparado(br, 9)
    for tipo in ("infectado", "tita"):
        dono.ev("P.inv=1e9;net.cast({t:'gri',x:P.x,z:P.z})")
        for _ in range(20):
            ate(conv, "true")
        assert conv.ev("net.party()&&run.coop") and dono.ev("net.party()"), "o grito desfez o grupo"
    # um Gritador de verdade, perto dos dois
    dono.ev("(()=>{const e=hspawn('gritador',P.x+6,P.z);e.st='fight';e.alT=999;window.gri=0;const c=net.cast;net.cast=m=>{if(m.t==='gri')gri++;return c(m)}})()")
    ate(dono, "gri>0", 40)
    for _ in range(20):
        ate(conv, "true")
    for x in (dono, conv):
        ate(x, JUNTOS, 10)
        intacto(x, semente)
    for x, o in ((dono, conv), (conv, dono)):
        x.ev("net.cast({t:'dn',i:1})")
        ate(o, "[...net.all().values()][0].dance===1", 10)


@caso
def valvulas_com_o_tempo_acabando_e_trocando_de_dono(br):
    dono, conv, semente = preparado(br, 13)
    j = "W.objs.findIndex(o=>o.k==='valvula')"
    antes = "for(const o of W.objs)if(o.k!=='valvula'&&o.e<=W.objs.find(q=>q.k==='valvula').e)o.got=o.need"
    for x in (dono, conv):
        x.ev("P.inv=1e9;" + antes)
    dono.ev(f"ligaValvula({j},0)")
    ate(conv, f"W.objs[{j}].pts[0].lig", 10)
    dono.ev(f"W.objs[{j}].jt=.5")
    for x in (dono, conv):
        ate(x, f"!W.objs[{j}].pts[0].lig", 15)
    # duas abertas, o dono dorme, e a terceira abre antes de alguém assumir
    dono.ev(f"ligaValvula({j},0);ligaValvula({j},1)")
    ate(conv, f"W.objs[{j}].pts.filter(p=>p.lig).length===2", 10)
    congela(dono)
    conv.ev(f"ligaValvula({j},2)")
    ate(conv, "net.isHost()&&!ui", 40)
    ate(conv, f"W.objs[{j}].got===3", 10)
    descongela(dono)
    ate(dono, f"!net.isHost()&&net.party()&&W.objs[{j}].got===3", 60)


@caso
def maquina_e_ultima_missao_na_troca_de_dono(br):
    dono, conv, semente = preparado(br)
    for x in (dono, conv):
        x.ev("P.inv=1e9")
    # tudo feito, mas o dono sumiu antes de chamar o chefe
    congela(dono)
    conv.ev("run.got=run.need;for(const o of W.objs){o.got=o.need;for(const p of o.pts)p.done=true}")
    ate(conv, "net.isHost()&&!ui", 40)
    ate(conv, "run.b===1&&!!boss", 5)
    descongela(dono)
    ate(dono, "!net.isHost()&&!!boss&&" + JUNTOS, 60)
    # a perseguição continua do segundo em que estava
    conv.ev("boss.dead=true;boss.gone=true;boss=null;run.b=1;bossIn(hspawn('maquina',W.boss[0],W.boss[1]));boss.life=28")
    ate(dono, "boss&&boss.ty==='maquina'&&run.fuga>0&&run.fuga<=28", 15)
    congela(conv)
    ate(dono, "net.isHost()&&!ui", 40)
    v = dono.ev("boss.life")
    assert 0 < v <= 28, f"a perseguição voltou para {v}"


@caso
def grupo_de_tres_continua_sem_o_dono(br):
    for jeito in ("dorme", "sai"):
        a, b, c = novo(br, "Ana", "Bruno", "Caio")  # Bruno e Caio não são amigos
        for x in (a, b, c):
            x.abre()
        vira_amigo(a, b), vira_amigo(a, c)
        grupo(a, b, c)
        fase(1, a, b, c)
        semente = a.ev("run.seed")
        for x in (b, c):
            x.ev("run.silver=99")
        congela(a) if jeito == "dorme" else a.ev("net.leave()")
        fim = time.time() + 60
        while time.time() < fim and sorted([b.ev("net.isHost()"), c.ev("net.isHost()")]) != [False, True]:
            ate(b, "true"), time.sleep(0.05)
        for x, o in ((b, c), (c, b)):
            ate(x, f"net.mates().some(m=>m.code==='{o.cod}'&&!m.queda)&&!ui", 40, jeito)
            assert x.ev("run.seed") == semente and x.ev("run.silver") == 99
        assert b.ev("net.info().host") == c.ev("net.info().host"), "dois mundos"
        novo_dono, outro = (b, c) if b.ev("net.isHost()") else (c, b)
        n = novo_dono.ev("run.got")
        outro.ev("hurtE(E.find(e=>!e.dead&&!e.fera),1e4)")
        ate(novo_dono, f"run.got>={n + 1}", 15)
        if jeito == "dorme":
            descongela(a)
            ate(a, "net.party()&&!net.isHost()&&net.mates().filter(m=>!m.queda).length===2", 60)
            assert len({x.ev("net.info().host") for x in (a, b, c)}) == 1


@caso
def convidado_sem_rede_nao_rouba_o_mundo(br):
    a, b, c = novo(br, "Ana", "Bruno", "Caio")
    for x in (a, b, c):
        x.abre()
    vira_amigo(a, b), vira_amigo(a, c)
    grupo(a, b, c)
    fase(1, a, b, c)
    b.ev("window.SEMREDE=1;" + CORTA)
    fim = time.time() + 32
    while time.time() < fim:
        ate(a, "true"), time.sleep(0.05)
    assert a.ev("net.isHost()") and c.ev("net.info().host") == a.cod
    b.ev("window.SEMREDE=0")
    ate(b, f"net.info().host==='{a.cod}'&&net.mates().filter(m=>!m.queda).length===2", 60)
    assert a.ev("net.isHost()"), "o convidado roubou o mundo"
    iguais(a, b)


@caso
def rede_dos_dois_cai_e_volta_com_um_dono_so(br):
    dono, conv, semente = preparado(br)
    for x in (dono, conv):
        x.ev("window.SEMREDE=1;" + CORTA)
    fim = time.time() + 24
    while time.time() < fim:
        ate(dono, "true"), time.sleep(0.05)
    for x in (dono, conv):
        x.ev("window.SEMREDE=0")
    for x in (dono, conv):
        ate(x, JUNTOS + "&&!ui", 60)
        intacto(x, semente)
    assert dono.ev("net.isHost()") and not conv.ev("net.isHost()")


@caso
def convite_na_fila_atras_de_outras_perguntas(br):
    a, b = dupla(br, 0)
    a.ev("net.leave()")
    ate(b, "!net.party()")
    b.ev("ask('uma',()=>{},()=>{},30);ask('duas',()=>{},()=>{},30)")
    a.ev(f"net.invite('{b.cod}')")
    time.sleep(1)
    b.ev("act('asknao');act('asknao')")
    ate(b, "askF&&/chamou/.test(askF.q.text)")
    b.ev("act('asksim')")
    ate(b, "net.party()"), ate(a, "net.party()")


@caso
def sorteado(br):
    """Pede, aceita, fecha, abre e corta em ordem aleatória. No fim, os dois têm que se achar."""
    for rodada in range(REPETE):
        semente = random.randrange(10**6)
        r = random.Random(semente)
        a, b = novo(br, "Ana", "Bruno")
        a.abre(), b.abre()
        ate(a, "net.info().state==='on'"), ate(b, "net.info().state==='on'")
        ca, cb = a.cod, b.cod
        try:
            for _ in range(r.randint(5, 9)):
                x, cod = r.choice(((a, cb), (b, ca)))
                acao = r.choice(("pede", "aceita", "reabre", "mata", "corta", "espera", "servico"))
                if acao == "pede":
                    x.ev(f"net.info().est('{cod}')==='online'||net.request('{cod}')")
                elif acao == "aceita":
                    x.ev("net.info().pending.forEach(p=>net.reply(p.c,true))")
                elif acao == "reabre":
                    x.fecha(), x.abre(online=False)
                elif acao == "mata":
                    x.mata(), x.abre(online=False)
                elif acao == "corta":
                    x.ev("for(const c of cabos)c.close();void 0")
                elif acao == "servico":
                    servico.cai(), time.sleep(r.random() * 2), servico.liga()
                time.sleep(r.random() * 1.5)
            if a.ev(f"net.info().est('{cb}')!=='online'"):
                a.ev(f"net.request('{cb}')")
            fim = time.time() + 70
            while time.time() < fim:
                for x in (a, b):
                    x.ev("net.info().pending.forEach(p=>net.reply(p.c,true));for(let i=0;i<2;i++)step(.05)")
                if a.ev(f"net.info().est('{cb}')==='online'") and b.ev(f"net.info().est('{ca}')==='online'"):
                    break
                time.sleep(0.05)
            amigos(a, b, 5)
            time.sleep(2)
            amigos(a, b, 5)  # e continuam conectados
            grupo(a, b)
        except AssertionError as e:
            raise AssertionError(f"semente {semente}: {e}") from None


so = sys.argv[2] if len(sys.argv) > 2 else ""
# "2/3" roda a segunda de três partes, para o CI dividir a espera
if re.fullmatch(r"\d/\d", so):
    k, n = map(int, so.split("/"))
    CASOS, so = CASOS[k - 1::n], ""
falhas = []
try:
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
                                      "--disable-features=WebRtcHideLocalIpsWithMdns"])
        for f in CASOS:
            if so not in f.__name__:
                continue
            t = time.time()
            try:
                f(br)
                erros = sum((x.erros for x in todos), [])
                assert not erros, erros
                print(f"  ok    {f.__name__.replace('_', ' ')} ({time.time() - t:.0f} s)", flush=True)
            except Exception as e:
                falhas.append(f.__name__)
                print(f"  FALHA {f.__name__.replace('_', ' ')}: {str(e)[:900]}", flush=True)
                if servico.p.poll() is not None:
                    servico.liga()
        for x in abertos():
            x.fecha()
        br.close()
finally:
    servico.cai()
assert not falhas, falhas
print("rede: tudo certo")
