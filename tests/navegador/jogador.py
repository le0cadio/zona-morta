"""Jogador automático: joga várias partidas do começo ao fim com os mesmos controles de uma pessoa.

Serve para medir equilíbrio (tempo por fase, vitórias, origem do dano) e achar travamentos.
Ele não usa cobertura nem furtividade, então perde mais do que um jogador experiente.

    python3 tests/navegador/jogador.py [partidas] [última fase] [primeira semente] [fase inicial] [estilo]
"""
import functools
import http.server
import json
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT / "frontend"))
threading.Thread(target=server.serve_forever, daemon=True).start()

BOT=r'''
window.dano={};window.__h=hurtP;hurtP=(d,x,z,s)=>{if(P.inv<=0&&!P.down&&mode==='play'){const k=culpaDe(s)||'outro';dano[k]=(dano[k]||0)+Math.round(d*(.72+.6*S.hab))}__h(d,x,z,s)};
window.jogador=()=>{dano={};const m={t:0,vazio:0,tedio:0,sufocos:0,sf:0,tipos:new Set(),preso:0,presos:[],alvo:'',usos:{},tiros:0,semBala:0,fuga:0,log:[]};let ux=0,uz=0,ut=0,des=0,dl=1,nav=null,alT=0,al=null,ultE='';
const d2=(x,z)=>Math.hypot(x-P.x,z-P.z);
return{m,passo(dt){m.t+=dt;for(const k of['KeyW','KeyA','KeyS','KeyD','ShiftLeft','Space','KeyC'])K[k]=false;inp.fire=false;
 if(ui==='bau'){act('pegatudo');return}if(ui)return;
 if(P.hp<(ESTILO==='cauteloso'?75:45)&&S.pots>0){usePot();m.usos.pocao=(m.usos.pocao||0)+1}
 // melhor arma com bala
 if(m.t%(boss?.3:1)<dt){const g=P.guns.map((q,i)=>[isM(q.w.k)?(ESTILO==='faca'||(boss&&ehDragao(boss)&&!noAr(boss))?99:-1):(q.am+q.res>0?wDmg(q.w)*(WEAP[q.w.k].pel||1)/WEAP[q.w.k].rate:-2),i]).sort((a,b)=>b[0]-a[0])[0];if(g[1]!==P.gi)swap(g[1]);for(const w of run.items)if(!P.guns.some(q=>q.w.id===w.id)&&P.guns.length<4)useW(w.id)}
 // inimigo visível mais perto
 let e=null,b=1e9;for(const o of E){if(o.dead||o.oculto)continue;const d=d2(o.x,o.z);if(d>42||d>b)continue;const y=o.y+(o.ty==='colosso'?0:1.2*o.s)-eye(),l=Math.hypot(o.x-P.x,y,o.z-P.z)||1;if(ray(W,P.x,eye(),P.z,(o.x-P.x)/l,y/l,(o.z-P.z)/l,l-.5).hit)continue;b=d;e=o}
 if(boss?.ty==='golem'&&boss.ks!=='frio'){const h=W.breaks.find(q=>q.kind==='hidrante'&&!q.dead&&Math.hypot(q.x-boss.x,q.z-boss.z)<6&&d2(q.x,q.z)>3);if(h){e={x:h.x,z:h.z,y:0,s:.45,ty:'hidrante'};b=d2(h.x,h.z)}}
 if(boss?.ty==='viuva'){const h=W.breaks.find(q=>q.kind==='ovo'&&!q.dead);if(h&&d2(h.x,h.z)<20){e={x:h.x,z:h.z,y:0,s:.5,ty:'ovo'};b=d2(h.x,h.z)}}
 if(al?.[0]==='tiro'&&!(e&&b<9)){const h=W.breaks.find(q=>q.kind==='missao'&&!q.dead&&d2(q.x,q.z)<16&&q.x===al[1]&&q.z===al[2]);if(h){const l=d2(h.x,h.z)||1,r=ray(W,P.x,eye(),P.z,(h.x-P.x)/l,(1.2-eye())/l,(h.z-P.z)/l,l+1);if(r.hit===h){m.tiroT=0;e={x:h.x,z:h.z,y:0,s:1,ty:'missao'}}else m.tiroT=(m.tiroT||0)+dt;b=d2(h.x,h.z)}}
 // corredor: só briga com quem está perto
 if(ESTILO==='corredor'&&e&&b>11&&!boss)e=null;
 // medidas de diversão: tempo sem nada acontecendo, sufocos e variedade
 if(e){m.vazio=0;m.tipos.add(e.ty)}else if(!boss&&!run.def){m.vazio+=dt;if(m.vazio>22)m.tedio+=dt}
 if(P.hp<35){if(!m.sf){m.sf=1;m.sufocos++}}else if(P.hp>55)m.sf=0;
 // destino
 if((alT-=dt)<0){alT=.6;al=null;const et=etapa();const L=[];if(extract)L.push(['portal',extract.x,extract.z,0]);else if(boss){if(boss.ty==='cavaleiro'&&boss.arm>0){const h=W.houses.slice().sort((a,c)=>Math.hypot(a.cx-P.x,a.cz-P.z)-Math.hypot(c.cx-P.x,c.cz-P.z))[0];if(h){const a=Math.atan2(boss.x-h.cx,boss.z-h.cz);L.push(['casa',h.cx+Math.sin(a)*(h.w/2+3),h.cz+Math.cos(a)*(h.d/2+3),0])}}else if(boss.ty==='maquina'){const a=Math.atan2(P.x-boss.x,P.z-boss.z);L.push(['fugir',clamp(P.x+Math.sin(a+.5)*14,-W.hx+5,W.hx-5),clamp(P.z+Math.cos(a+.5)*14,-W.hz+5,W.hz-5),0])}else L.push(['chefe',boss.x,boss.z,0])}
  else if(gun().am+gun().res<9&&loot.some(l=>l.k==='ammo'&&d2(l.x,l.z)<28)){for(const l of loot)if(l.k==='ammo')L.push(['municao',l.x,l.z,0])}else{for(const o of[...ativos(),...(ESTILO==='corredor'?[]:abertos().filter(o=>o.extra))]){if(o.got>=o.need)continue;if(o.k==='baus'){for(const c of W.chests)if(!c.open&&!c.lock&&!c.bom&&c.y<1)L.push(['bau',c.x,c.z,0])}else if(deLevar(o)&&P.leva!=null)L.push(['farol',W.farol.x,W.farol.z,0]);else if(o.k==='capitao'||o.k==='guardiao'){for(const q of E)if(q.ty===o.k&&!q.dead)L.push(['capitao',q.x,q.z,0])}else for(const p of o.pts)if(!p.done&&!p.lig)L.push([verbo(o)||o.k,p.x,p.z,0])}
   if(run.def)L.splice(0,9,['defender',run.def.x+(run.def.fa?.9:2),run.def.z,0]);if(W.kind==='sub'&&W.o2<35)L.splice(0,99,...W.o2s.filter(o=>!o.used).map(o=>['oxigenio',o.x,o.z,0]));if(!L.length||(run.got<run.need&&etapa()>2))for(const q of E)if(!q.dead&&!q.fera)L.push(['cacar',q.x,q.z,0])}
  L.sort((a,c)=>d2(a[1],a[2])-d2(c[1],c[2]));al=L.find(l=>!m.presos.some(p=>p.k===l[0]&&Math.hypot(p.x-l[1],p.z-l[2])<1&&m.t-p.t<40))||L[0];
  if(al){m.alvo=al[0];m.al=[+al[1].toFixed(1),+al[2].toFixed(1)];if(!nav)nav=new Int16Array(W.nav.bl.length);if(nav.length!==W.nav.bl.length)nav=new Int16Array(W.nav.bl.length);const s=W.nav.d;W.nav.d=nav;flow(W,al[1],al[2]);W.nav.d=s}}
 let mx=0,mz=0,run_=false;const g=gun(),me_=isM(g.w.k);
 if(al){const d=d2(al[1],al[2]),s=W.nav.d;W.nav.d=nav;let f=d<(me_&&al[0]==='tiro'?1.3:2.2)?[(al[1]-P.x)/(d||1),(al[2]-P.z)/(d||1)]:flowDir(W,P.x,P.z);W.nav.d=s;const pert=al[0]==='defender'?(run.def?.fa?1.2:6):al[0]==='chefe'||al[0]==='capitao'?(me_||!e?1.2:ESTILO==='agressivo'?5:ESTILO==='cauteloso'?20:13):al[0]==='tiro'?(me_||e?.ty!=='missao'?1.2:9):al[0]==='carrinho'?3:al[0]==='casa'||al[0]==='fenda'||al[0]==='circulo'||al[0]==='farol'?2.2:.9;if(f&&d>pert){mx=f[0];mz=f[1];run_=!e||al[0]==='fugir'||d>18}else if(!f){m.semRota=(m.semRota||0)+dt;mx=Math.sin(m.t*.9);mz=Math.cos(m.t*.9)}}
 if(e&&al?.[0]!=='fugir'){const d=b;let yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z)),y=e.y+(e.ty==='colosso'?0:1.2*e.s)-eye();const er=Math.sin(m.t*2.3)*.016;P.yaw+=Math.atan2(Math.sin(yaw+er-P.yaw),Math.cos(yaw+er-P.yaw))*Math.min(1,dt*13);P.pitch+=(Math.atan2(y,d)-P.pitch)*Math.min(1,dt*13);const im=e.arm>0||e.ty==='maquina';if(!im&&(me_?d<3.2:d<WEAP[g.w.k].range*.9)&&Math.abs(Math.atan2(Math.sin(yaw-P.yaw),Math.cos(yaw-P.yaw)))<(me_?.7:.12)){inp.fire=true;inp.fresh=true;m.tiros+=dt}
  // anda de lado enquanto luta
  const st=Math.sin(m.t*1.3)>0?1:-1;if(!me_){if(ESTILO==='agressivo'&&d>7){mx=(e.x-P.x)/d;mz=(e.z-P.z)/d}else if(d<16){mx=mx*.15+(e.z-P.z)/d*st*.9;mz=mz*.15-(e.x-P.x)/d*st*.9}else if(d<34){mx=(e.z-P.z)/d*st*.9;mz=-(e.x-P.x)/d*st*.9}if(ESTILO!=='agressivo'&&P.hp<(ESTILO==='cauteloso'?85:55)&&d<30){if(!m.cb||m.t>m.cbT){m.cb=cobertura({x:P.x,z:P.z},e);m.cbT=m.t+4}if(m.cb){const cx=m.cb[0]-P.x,cz=m.cb[1]-P.z,cl=Math.hypot(cx,cz);if(cl>.6){mx=cx/cl;mz=cz/cl}}}if(d<5){mx-=(e.x-P.x)/d;mz-=(e.z-P.z)/d}run_=false}else if(d<12){mx=(e.x-P.x)/d;mz=(e.z-P.z)/d;run_=true}}
 else if(mx||mz){const yaw=Math.atan2(-mx,-mz);P.yaw+=Math.atan2(Math.sin(yaw-P.yaw),Math.cos(yaw-P.yaw))*Math.min(1,dt*7);P.pitch*=1-dt*4}
 if(boss?.ty==='cavaleiro'&&(boss.ks==='carga'||(boss.ks==='trava'&&boss.kt<TRAVA-.25))&&d2(boss.x,boss.z)<26){const a=boss.yaw+Math.PI/2*(((P.x-boss.x)*Math.cos(boss.yaw)-(P.z-boss.z)*Math.sin(boss.yaw))<0?-1:1);mx=Math.sin(a);mz=Math.cos(a);run_=true}
 if(g.am+g.res<=0&&!me_)m.semBala+=dt;
 // preso?
 ut+=dt;if(ut>2.5){const an=Math.hypot(P.x-ux,P.z-uz);if(an<.7&&(mx||mz)&&!e&&al&&!['defender','fenda','circulo','carrinho',...(me_?[]:['tiro'])].includes(al[0])){m.preso++;des=1.1;dl=-dl;m.presos.push({k:al[0],x:al[1],z:al[2],px:+P.x.toFixed(1),pz:+P.z.toFixed(1),t:m.t})}ux=P.x;uz=P.z;ut=0}
 if(des>0){des-=dt;const a=mx;mx=mz*dl;mz=-a*dl;K.Space=des>.6}
 if(boss?.ty==='colosso'&&/aviso|engole|suga/.test(boss.ks)&&d2(boss.x,boss.z)<(boss.ks==='suga'?15:8)){const k=d2(boss.x,boss.z)||1;mx=(P.x-boss.x)/k;mz=(P.z-boss.z)/k;run_=true}
 for(const w of W.worms||[])if(w.m==='aviso'&&d2(w.x,w.z)<4){const k=d2(w.x,w.z)||1;mx=(P.x-w.x)/k+.1;mz=(P.z-w.z)/k;run_=true}
 for(const q of pedras)if(!q.teto&&d2(q.x,q.z)<2.8){const k=d2(q.x,q.z)||1;mx=(P.x-q.x)/k+.1;mz=(P.z-q.z)/k;run_=true}
 for(const q of[...marcas,...acidos])if(d2(q.x,q.z)<q.r+.8){const k=d2(q.x,q.z)||1;mx=(P.x-q.x)/k+.1;mz=(P.z-q.z)/k;run_=true}
 for(const s of sopros)if(s.k===0||s.k===2){const q={x:s.k?s.x:s.a,z:s.k?s.z:s.b};if(d2(q.x,q.z)<3){const k=d2(q.x,q.z)||1;mx=(P.x-q.x)/k+.1;mz=(P.z-q.z)/k;run_=true}}else if(s.k===1&&d2(s.x,s.z)<10){const k=d2(s.x,s.z)||1;mx=(P.z-s.z)/k;mz=-(P.x-s.x)/k;run_=true}
 for(const q of aneis){const l=Math.hypot(P.x-q.x,P.z-q.z)-q.r;if(l>0&&l<2.2&&P.gr)K.Space=true}
 const l=Math.hypot(mx,mz);if(l>.05){const c=Math.cos(P.yaw),s=Math.sin(P.yaw);J.x=clamp((mx*c-mz*s)/l,-1,1);J.y=clamp((mx*s+mz*c)/l,-1,1)}else J.x=J.y=0;J.run=run_&&l>.1;
 if(use&&!/baú trancado|Largar o|Arrombar|passagem|duto|Descer|Montar|Soltar/i.test(use.t)&&!(use.t==='Extrair'&&false)){const u=use.t;if(ultE!==u||m.t%1<dt){ultE=u;m.usos[u]=(m.usos[u]||0)+1;use.f()}}
}}}'''

# quando fica sem caminho, guarda o desenho do chão em volta ('#' é bloqueado) para achar o defeito
BOT += r'''
window.emVolta=(x,z)=>{const r=[];for(let a=-3;a<4;a++){let s='';for(let b=-3;b<4;b++)s+=W.nav.bl[((z+W.hz|0)+a)*W.nav.nx+(x+W.hx|0)+b]?'#':'.';r.push(s)}return r.join(' ')};void 0'''

PARTIDA = r"""([k,fases,de,tent])=>{S.code='';S.cam=0;S.viu=1;const R=[];let n=de,vidas=0,pul=0;const loja=()=>{store.save();while(S.pots<3&&S.silver>=40){S.silver-=40;S.pots++}const f=S.inv.filter(w=>!isM(w.k)).sort((a,b)=>wDmg(b)*(WEAP[b.k].pel||1)/WEAP[b.k].rate-wDmg(a)*(WEAP[a.k].pel||1)/WEAP[a.k].rate),m=S.inv.filter(w=>isM(w.k)).sort((a,b)=>wDmg(b)/WEAP[b.k].rate-wDmg(a)/WEAP[a.k].rate);S.eq=f.slice(0,2).map(w=>w.id);S.mel=m[0].id;for(const w of[...f.slice(0,2),m[0]])while(canUp(w)){const c=upCost(w);S.silver-=c.s;S.gold-=c.g;for(const k in MATS)S.mat[k]-=c.m[k];w.l++}};if(de>1){S.max=de;S.silver=2500;S.gold=70;S.pots=3;for(const[a,q,l]of[['pistola',0,8],['akm',1,2],['katana',1,6]])if(a==='pistola')S.inv.find(w=>w.k===a).l=l;else S.inv.push({id:S.nid++,k:a,r:q,l});for(const q in MATS)S.mat[q]=12;loja()}phase(de,false,{seed:k*31+7});let j=jogador(),mor=0,hpMin=100,cap=0;const t0=performance.now();
       while(n<=fases&&performance.now()-t0<520000){let it=0;const max=15*60/.04;const eta=[];let ul=-1;while(mode==='play'&&it++<max){j.passo(.04);step(.04);if((j.m.semRota||0)>25&&!j.m.mapa){const a=j.m.al||[0,0];j.m.mapa=[j.m.alvo,'jogador',+P.x.toFixed(1),+P.y.toFixed(1),+P.z.toFixed(1),emVolta(P.x,P.z),'alvo',a,emVolta(a[0],a[1])]}if(etapa()!==ul){ul=etapa();eta.push([ul,Math.round(j.m.t)])}hpMin=Math.min(hpMin,P.hp)}
        const x={n,k:W.kind,modo:run.modo,fim:mode==='end'?(P.hp>0?'venceu':'morreu'):'tempo esgotado',min:+(j.m.t/60).toFixed(1),mortos:run.kills,got:run.got+'/'+run.need,etapas:eta.map(e=>e.join('@')).join(' '),preso:j.m.preso,onde:j.m.presos.slice(0,4).map(p=>p.k+' '+p.px+','+p.pz),semBala:Math.round(j.m.semBala),semRota:Math.round(j.m.semRota||0),mapa:j.m.mapa||null,pocoes:j.m.usos.pocao||0,potes:S.pots,tedio:Math.round(j.m.tedio),sufocos:j.m.sufocos,tipos:j.m.tipos.size,prata:S.silver+run.silver,armas:[...S.inv,...run.items].map(w=>w.k+w.r+(w.l>1?'n'+w.l:'')).join(' '),hab:+S.hab.toFixed(2),alvo:j.m.alvo,chefe:boss?.ty||'',ui:ui||'',use:use?.t||'',dano:dano,bossHp:boss?Math.round(boss.hp/boss.mh*100):null};R.push(x);
        if(x.fim==='venceu'){const nx=n+1;run.keep=null;S.max=Math.max(S.max,nx);if(k%2){bank(1);loja()}phase(nx,!(k%2),{seed:k*31+7+nx});n=nx;vidas=0}else{vidas++;bank(.5);loja();ui=null;if(vidas>=tent){n++;vidas=0;S.max=Math.max(S.max,n);x.pulou=1}phase(n,false,{seed:k*31+7+n+vidas*1000})}j=jogador()}
       return R}"""

ESTILOS = ("equilibrado", "agressivo", "cauteloso", "corredor", "faca")


def joga(pw, k, de, ate, estilo="equilibrado", tentativas=4, foto=None):
    """Uma partida, da fase `de` até a `ate`. Devolve uma linha por tentativa de fase e os erros da página."""
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_context(viewport={"width": 640, "height": 360}, has_touch=True, is_mobile=True).new_page()
    erros = []
    page.on("pageerror", lambda e: erros.append(str(e)))
    # sorteio fixo: a mesma partida pode ser repetida para investigar um defeito
    page.add_init_script(f"let s={k * 7919 + 17};Math.random=()=>((s=(s*16807)%2147483647)-1)/2147483646")
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function("!document.getElementById('go').disabled", timeout=60000)
    page.evaluate("hold = true; act('jogar')")
    page.evaluate(f"window.ESTILO = '{estilo}'")
    page.evaluate(BOT)
    linhas = page.evaluate(PARTIDA, [k, ate, de, tentativas])
    if foto:
        page.evaluate("R.render(scene, cam)")
        page.screenshot(path=foto, type="jpeg", quality=80)
    browser.close()
    return linhas, erros


if __name__ == "__main__":
    a = sys.argv[1:]
    partidas, ate, inicio, de = (int(a[i]) if len(a) > i else v for i, v in enumerate((1, 5, 1, 1)))
    estilo = a[4] if len(a) > 4 else "equilibrado"
    with sync_playwright() as pw:
        for k in range(inicio, inicio + partidas):
            linhas, erros = joga(pw, k, de, ate, estilo)
            for linha in linhas:
                print(k, json.dumps(linha, ensure_ascii=False), flush=True)
            if erros:
                print("ERROS", erros)
