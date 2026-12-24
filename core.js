// Sorteio com semente: dois aparelhos geram a mesma fase
let RND=Math.random;
function seeded(seed,f){let a=seed>>>0;RND=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{RND=Math.random}}
const newSeed=()=>Math.floor(Math.random()*4294967296);
function shuffle(l){for(let i=l.length-1;i>0;i--){const j=Math.floor(RND()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
const VERSAO='24/12, 17h25';
// Dados do jogo, save e som
// m: dano, p: preço de melhoria e venda
const RAR=[{n:'Comum',c:'#cfd9dc',m:1,p:1},{n:'Raro',c:'#4db2ff',m:1,p:1.2},{n:'Épico',c:'#c47bff',m:1,p:1.6},{n:'Lendário',c:'#ffc02e',m:1.35,p:2.2},{n:'Mítico',c:'#ff5c6a',m:1,p:3}];
// chances (%) por baú. O que sobra vira suprimento. Mítico só sai do chefe.
const DROP={raro:20,epico:2.5,lendario:.6,mitico:1,municao:22,armaBot:2.5};
const F=(n,d,dmg,rate,o)=>Object.assign({n,d,dmg,rate,mag:10,res:20,rel:1.8,spread:.015,range:80,kick:.016,noise:40,r:2},o);
const M=(n,d,dmg,rate,melee,r,o)=>Object.assign({n,d,dmg,rate,melee,r,mag:0,res:0,rel:0,spread:0,range:melee,kick:0,noise:3},o);
const WEAP={
 faca:M('Faca','Infinita e silenciosa',36,.36,2.3,0),
 pistola:F('Pistola','Arma inicial',20,.24,{r:0,rel:1.2,range:60,kick:.012,noise:28}),
 adaga:M('Adaga','A mais rápida',42,.25,2.2,1),
 espada:M('Espada','Alcance longo',66,.48,3,1),
 katana:M('Katana','Corte rápido e longo',56,.36,2.8,1,{min:3}),
 machado:M('Machado','Arromba baú trancado',88,.68,2.6,1,{lock:1,min:4}),
 martelo:M('Martelo','Empurra e arromba baú',112,.92,2.7,1,{lock:1,push:1.6,min:6}),
 pe:M('Pé de cabra','Arromba baú trancado',60,.5,2.5,1,{lock:1,min:2}),
 taco:M('Taco com pregos','Empurra quem está perto',58,.46,2.7,1,{push:1.1}),
 facao:M('Facão','Corte largo',62,.42,2.6,1),
 lanca:M('Lança','O maior alcance',70,.62,4,1,{min:2}),
 foice:M('Foice','Acerta todos em volta',80,.78,3.2,2,{min:4,arco:1}),
 soco:M('Soco inglês','Golpes sem parar',30,.17,1.9,1),
 corrente:M('Corrente','Longa, acerta vários',46,.5,3.6,2,{min:3,arco:1}),
 uzi:F('Uzi','Metralha de perto',16,.062,{auto:1,mag:25,res:25,spread:.045,range:45,kick:.009,noise:30,min:2}),
 p90:F('P90','Pente grande, pouco recuo',18,.07,{auto:1,mag:40,res:20,spread:.024,range:60,kick:.007,min:4}),
 m249:F('M249','Metralhadora pesada',30,.1,{auto:1,mag:60,res:0,spread:.035,range:90,kick:.014,rel:4,noise:55,min:6}),
 cano2:F('Cano duplo','Dois tiros devastadores',17,.3,{pel:10,mag:2,res:10,spread:.11,range:18,kick:.06,rel:2,min:3}),
 besta:F('Besta','Silenciosa: não alerta ninguém',85,1.1,{mag:1,res:9,rel:1.3,spread:.003,range:70,kick:.01,noise:2,min:2}),
 mk14:F('MK14','Fuzil de precisão semiautomático',46,.3,{mag:12,res:12,spread:.004,range:140,kick:.026,scope:1,min:5}),
 m16:F('M16','Fuzil estável',25,.095,{auto:1,spread:.012,kick:.011}),
 qbz:F('QBZ','Fuzil de cadência alta',21,.075,{auto:1,spread:.02,kick:.01}),
 akm:F('AKM','Fuzil pesado, com recuo',32,.125,{auto:1,spread:.02,kick:.02}),
 an94:F('AN-94','Fuzil de longo alcance',28,.1,{auto:1,spread:.01,kick:.015,range:100}),
 doze:F('Calibre 12','Espingarda de perto',14,.85,{pel:8,spread:.08,range:24,kick:.045,rel:2.4}),
 winchester:F('Sniper Winchester','Luneta, 50 de dano fixo por tiro',50,.95,{scope:1,flat:1,spread:.0015,range:170,kick:.035,rel:2.4}),
 deagle:F('Desert Eagle','Pistola pesada',56,.4,{range:70,kick:.045,rel:1.5}),
 r38:F('Calibre 38','Revólver preciso',40,.32,{spread:.008,range:65,kick:.028,rel:1.7}),
 dinamite:F('Dinamite','Arremesso explosivo',170,.8,{aoe:5.5,thr:1,mag:1,res:2,rel:.8,range:30,kick:0,noise:8}),
 missil:F('RPG','Um foguete só. Raríssima',280,1,{r:4,aoe:7.5,mag:1,res:0,rel:2.6,range:140,kick:.06,noise:60,spread:.002})
};
const EPIC=['uzi','r38','besta','m16','qbz','akm','doze','cano2','deagle','an94','p90','winchester','mk14','m249','foice','corrente'],RARE=['soco','facao','taco','adaga','espada','pe','lanca','katana','machado','martelo'];
const EXPL='dinamite',LEVA=k=>!!WEAP[k]&&k!==EXPL; // explosivo se usa na fase, não vai para o inventário
const BIOMES=[
 {id:'deserto',n:'Deserto',clan:'Escorpiões',sky:'#3f9fd0',hor:'#ffe0a6',fog:'#f6d79c',far:125,ground:'#e9bd72',ground2:'#d9a457',wall:'#e8d2a6',roof:'#b9683f',rock:'#c78a55',sun:'#fff0cf',shirt:'#a8432b',pants:'#5b3a29',hat:'cowboy',c:'#ee9b36'},
 {id:'sub',n:'Submarino',clan:'Leviatã',sky:'#04222f',hor:'#0b4a5c',fog:'#0a3a4a',far:62,ground:'#3c5d66',ground2:'#35545d',wall:'#5f8b91',roof:'#48707a',rock:'#c7a13b',sun:'#d6f5ff',shirt:'#126b80',pants:'#10313c',hat:'mergulho',c:'#1fa3b8'},
 {id:'selva',n:'Selva',clan:'Serpentes',sky:'#5fb7b0',hor:'#e2f0b5',fog:'#c4dfa2',far:95,ground:'#6f9e4a',ground2:'#5b8a3f',wall:'#a97c50',roof:'#7c8f3a',rock:'#7d8574',sun:'#fff6cf',shirt:'#4b2f63',pants:'#2f2a3d',hat:'bone',c:'#5fa84a'},
 {id:'neve',n:'Neve',clan:'Lobos Brancos',sky:'#5b8fd0',hor:'#f3f8ff',fog:'#dde9f5',far:100,ground:'#f0f5fa',ground2:'#dbe6f1',wall:'#8a5a44',roof:'#f8fbff',rock:'#8fa3b8',sun:'#ffffff',shirt:'#33445e',pants:'#1f2a3b',hat:'capacete',c:'#8db7e6'},
 {id:'vulcao',n:'Vulcão',clan:'Cinzas',sky:'#2a1016',hor:'#ff7a3a',fog:'#7a3222',far:88,ground:'#4c3c3a',ground2:'#3b2e2d',wall:'#7a625a',roof:'#8a2f1f',rock:'#3d3233',sun:'#ffc09a',shirt:'#5a1f16',pants:'#241a1a',hat:'capacete',c:'#ff6a2e'},
 {id:'pantano',n:'Pântano',clan:'Lodo',sky:'#37564a',hor:'#a9bd8a',fog:'#6f8a6a',far:62,ground:'#4d5f3c',ground2:'#3f4f34',wall:'#6f6248',roof:'#4a5a3a',rock:'#5a6350',sun:'#e2f0c4',shirt:'#3e4a2c',pants:'#2b2a20',hat:'palha',c:'#9acb4a'},
 {id:'cidade',n:'Cidade morta',clan:'Sucateiros',sky:'#4a5670',hor:'#f0b48a',fog:'#a08a86',far:105,ground:'#77787a',ground2:'#66676b',wall:'#a5a09a',roof:'#585d66',rock:'#6a6d72',sun:'#ffd9b0',shirt:'#4a4f58',pants:'#2a2d33',hat:'gorro2',c:'#e8b23a'}
];
const biomeOf=n=>BIOMES[(n-1)%BIOMES.length];
const HATS={nenhum:['Sem chapéu',0,0],bone:['Boné',0,0],gorro:['Gorro de Natal',60,0],cowboy:['Chapéu de vaqueiro',180,0],capacete:['Capacete',240,0],mergulho:['Máscara de mergulho',0,10],coroa:['Coroa',0,40],palha:['Chapéu de palha',150,0],gorro2:['Touca',90,0],viking:['Capacete viking',900,0],cartola:['Cartola',1200,0],ninja:['Faixa ninja',700,0],fone:['Fone de ouvido',500,0],tubarao:['Tubarão',0,25],chama:['Cabeça em chamas',0,70]};
const FITS={recruta:['Recruta','#2f7f86','#3a4a55','#f1c550',0,0],areia:['Batedor do deserto','#d9a95a','#7a5a3a','#fff1d0',120,0],mar:['Mergulhador','#13333f','#0c222b','#35d0e0',220,0],lava:['Vulcão','#c5372c','#2c1c1c','#ffa02e',0,12],gelo:['Ártico','#eef5fb','#7e98b5','#ff6a4d',0,18],tatico:['Tático','#2f3a34','#20262a','#8a9a5a',450,0],ninja:['Ninja','#1c1f26','#15171c','#c5372c',800,0],medico:['Médico','#f2f5f5','#5a7a8a','#e0413a',600,0],prisao:['Fugitivo','#ff8a2e','#e07018','#2a2a2a',700,0],explorador:['Explorador','#8a7a4a','#5a4a30','#e9e1cf',500,0],real:['Realeza','#5a2f8a','#2a1a44','#ffc72e',1800,0],neon:['Neon','#16203a','#0c1222','#35f0c0',0,30],ouro:['Lenda dourada','#f3bd2f','#4a2f18','#fff6c9',0,60]};
const HAIRS={curto:'Curto',moicano:'Moicano',longo:'Longo',careca:'Careca'};
const SKINS=['#ffdcc2','#f0bd95','#d3946a','#a96b43','#7a4a2e','#4f2f20'];
const HCOL=['#241a18','#6b3f22','#c98a3a','#f0d27a','#d0432f','#3f7fd6'];

const START=()=>[{id:1,k:'pistola',r:0,l:1},{id:2,k:'faca',r:0,l:1}];
const fresh=()=>({v:2,t:0,name:'Recruta',silver:60,gold:0,xp:0,inv:START(),eq:[1],mel:2,nid:3,look:{skin:2,hair:'curto',hc:0,hat:'bone',fit:'recruta',bag:1},own:['nenhum','bone','recruta'],vest:0,pots:1,xpots:0,cesta:0,am:{},mat:{suc:0,mol:0,nuc:0},ct:{},ach:[],code:'',friends:[],gfx:0,max:1,rec:0,hab:.35,cam:1,sens:1,snd:1,mus:1,qs:[null,null,null],qd:0,arena:0,park:0,fish:null,cr:null});
// saves da versão 1: armas antigas viram prata, o resto fica
function migrate(d){if(!d||!d.v)return null;d=JSON.parse(JSON.stringify(d));if(d.v===1){const m=[1,1.2,1.45,1.8,2.3];let q=0;for(const w of d.inv||[])if(w.id!==1)q+=Math.round((25+(w.l||1)*18)*m[w.r||0]*m[w.r||0]);d.silver=(d.silver||0)+q;d.note=q;d.inv=START();d.eq=[1];d.mel=2;d.v=2}return norm(Object.assign(fresh(),d))}
// uma entrada por arma: repetida vira prata
function norm(d){const by={},id={};let sv=0;for(const w of d.inv){const o=by[w.k],m=!!WEAP[w.k]?.melee;if(!WEAP[w.k])continue;if(m&&w.q>1)sv+=sellVal(w)*(w.q-1);delete w.q;if(!o){by[w.k]=w;id[w.id]=w.id;continue}if(w.r<=o.r)sv+=sellVal(w);o.r=Math.max(o.r,w.r);o.l=Math.max(o.l,w.l);id[w.id]=o.id}
 d.inv=Object.values(by);if(d.vest){sv+=d.vest*30;d.vest=0}if(by.dinamite){sv+=60;delete by.dinamite;d.inv=Object.values(by)}d.eq=[...new Set(d.eq.map(i=>id[i]).filter(i=>d.inv.some(w=>w.id===i)))];d.mel=id[d.mel]||by.faca?.id||2;d.silver+=sv;if(d.xpots){d.silver+=d.xpots*25;d.xpots=0}if(!d.eq.length&&by.pistola)d.eq=[by.pistola.id];return d}
let S=fresh();
const store={
 key:'zona-morta-save',ref:null,ready:false,cloud:null,tm:0,
 local(){try{const d=migrate(JSON.parse(localStorage.getItem(this.key)));if(d)S=d}catch(e){}},
 save(){S.t=Date.now();try{localStorage.setItem(this.key,JSON.stringify(S))}catch(e){}
  clearTimeout(this.tm);this.tm=setTimeout(()=>this.push(),1500)},
 busy:false,again:false,
 async push(){if(!this.ready||this.cloud)return;if(this.busy){this.again=true;return}this.busy=true;
  try{await this.ref.set(JSON.parse(JSON.stringify(S)))}catch(e){}this.busy=false;if(this.again){this.again=false;this.push()}},
 // progresso na conta: PC e celular compartilham o mesmo save
 async connect(onCloud){try{if(!window.claude?.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;this.ref=db.doc('data/users/'+id+'/save');const s=await this.ref.get();
  if(s.metadata&&s.metadata.fromCache)return;
  if(s.exists){const d=migrate(s.data());if(d&&(d.max>S.max||(d.max===S.max&&d.t>S.t)))this.cloud=d}
  this.ready=true;if(this.cloud)onCloud();else if(S.t)this.push()}catch(e){}},
 adopt(){if(!this.cloud)return false;S=Object.assign(fresh(),this.cloud);this.cloud=null;try{localStorage.setItem(this.key,JSON.stringify(S))}catch(e){}return true}
};
const nivel=()=>S.max;
const maxHp=()=>100+Math.min(60,(S.max-1)*4);
const wDmg=w=>WEAP[w.k].dmg*RAR[w.r].m*(1+.12*(w.l-1));
// materiais de melhoria. A partir do nível 3, dinheiro sozinho não basta
const MATS={suc:['Sucata','#b9c4c9'],mol:['Mola','#4db2ff'],nuc:['Núcleo','#ffc02e']};
const upCost=w=>({s:Math.round(55*Math.pow(w.l,1.3)*RAR[w.r].p),g:w.l>=5?(w.l-4)*2:0,lv:w.l>=2?w.l+1:1,m:{suc:w.l>=2?w.l*2:0,mol:w.l>=4?w.l-3:0,nuc:w.l>=7?w.l-6:0}});
const canUp=w=>{const c=upCost(w);return w.l<10&&S.silver>=c.s&&S.gold>=c.g&&nivel()>=c.lv&&Object.keys(MATS).every(k=>S.mat[k]>=c.m[k])};
const sellVal=w=>Math.round((12+w.l*12)*RAR[w.r].p*RAR[w.r].p);
// Armas fortes só começam a aparecer em fases mais altas, e repetida quase nunca cai
const podeCair=(k,n)=>n>=(WEAP[k].min||1);
function rollWeapon(sorte=1){const n=run?.n||1,x=RND()*100/sorte,tem=k=>[...S.inv,...(run?.items||[])].some(w=>w.k===k),tira=l=>{const c=l.filter(k=>podeCair(k,n));let k=pick(c);if(tem(k)&&RND()<.75)k=null;return k},D=DROP,cap=1+Math.min(1,(n-1)*.06);
 if(x<D.lendario*cap&&n>=6){const k=tira(EPIC);return k&&newItem(k,3)}if(x<(D.lendario+D.epico)*cap&&n>=3){const k=tira(EPIC);return k&&newItem(k,2)}if(x<D.raro+D.epico){const k=tira(RARE);return k&&newItem(k,1)}return null}
function rollBoss(){if(RND()*100<DROP.mitico)return newItem('missil',4);const n=run?.n||1,l=RND()<.35?EPIC:RARE,k=pick(l.filter(k=>podeCair(k,n)));return newItem(k,l===EPIC?(n>=6&&RND()<.12?3:2):1)}
const newItem=(k,r)=>({id:S.nid++,k,r,l:1});

const snd={ctx:null,buf:null,
 on(){if(!S.snd)return;try{this.ctx=this.ctx||new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume();
  if(!this.buf){const b=this.ctx.createBuffer(1,this.ctx.sampleRate*.6,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=RND()*2-1;this.buf=b}}catch(e){this.ctx=null}},
 quiet:1,
 noise(dur,f,v){if(!this.ctx||!S.snd)return;v*=this.quiet;const c=this.ctx,s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=this.buf;q.type='lowpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(Math.max(60,f*.15),t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(q).connect(g).connect(c.destination);s.start(t);s.stop(t+dur)},
 tone(a,b,dur,v,type='square'){if(!this.ctx||!S.snd)return;v*=this.quiet;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur)},
 play(k){switch(k){
  case'pistola':case'r38':this.noise(.14,3200,.3);this.tone(300,80,.08,.12);break;case'deagle':this.noise(.24,2600,.45);this.tone(200,50,.14,.2);break;case'dinamite':this.noise(.1,1500,.12);break;
  case'besta':this.noise(.07,1900,.12);this.tone(420,150,.09,.06,'triangle');break;case'm16':case'qbz':case'akm':case'an94':case'uzi':case'p90':case'm249':case'mk14':this.noise(.16,2400,.34);this.tone(190,60,.1,.14);break;case'doze':case'cano2':this.noise(.32,2000,.5);this.tone(130,45,.2,.2);break;
  case'winchester':this.noise(.45,4200,.45);this.tone(220,40,.25,.2);break;case'missil':this.noise(.5,900,.5);break;
  case'faca':case'adaga':case'espada':case'katana':case'machado':case'martelo':case'pe':case'taco':case'facao':case'lanca':case'foice':case'soco':case'corrente':this.noise(.12,1200,.14);break;case'fall':this.noise(.22,520,.55);this.tone(105,38,.2,.34,'sine');setTimeout(()=>this.noise(.12,900,.16),110);break;case'grunt':this.tone(rnd(190,250),rnd(80,105),.26,.13,'sawtooth');this.noise(.2,1100,.1);break;case'heal':[520,780,1170].forEach((f,i)=>setTimeout(()=>this.tone(f,f*1.05,.16,.1,'sine'),i*55));break;case'boom':this.noise(.6,700,.8);this.tone(90,30,.5,.35,'sine');break;
  case'hit':this.tone(900,700,.05,.07,'sine');break;case'head':this.tone(1500,1100,.09,.12,'sine');break;case'hurt':this.tone(170,70,.18,.2,'sawtooth');break;
  case'coin':this.tone(1100,1700,.09,.06,'sine');break;case'item':this.tone(520,1040,.22,.1,'triangle');break;case'reload':this.noise(.06,2600,.14);break;
  case'chest':this.tone(300,900,.3,.1,'triangle');break;case'jump':this.tone(240,420,.1,.05,'sine');break;case'enemy':this.noise(.1,1700,.1);break;case'empty':this.tone(200,180,.04,.06);break;case'win':[520,660,780,1040].forEach((f,i)=>setTimeout(()=>this.tone(f,f,.22,.09,'triangle'),i*110))}}
};

// Trilha original das fases, gerada na hora: cordas, coro e tambores. Três camadas: explorar, combate e chefe
const music={i:0,next:0,tm:null,out:null,on:false,
 start(){this.on=true;this.i=0;if(!this.tm)this.tm=setInterval(()=>this.tick(),60)},
 stop(){this.on=false;if(this.out&&snd.ctx)this.out.gain.setTargetAtTime(0,snd.ctx.currentTime,.4)},
 // nota sustentada, com entrada e saída suaves
 str(f,t,d,v,cut,type='sawtooth',at=.25){const c=snd.ctx,q=c.createBiquadFilter(),g=c.createGain();q.type='lowpass';q.frequency.value=cut;q.Q.value=.4;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(at,d*.4));g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(.0001,t+d);q.connect(g).connect(this.out);for(const dt of[-5,5]){const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=dt;o.connect(q);o.start(t);o.stop(t+d+.05)}},
 drum(t,v,f=78){const c=snd.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.22);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g).connect(this.out);o.start(t);o.stop(t+.75);this.n(t,.12,v*.22,400)},
 n(t,d,v,hp){const c=snd.ctx,s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=snd.buf;q.type='highpass';q.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(this.out);s.start(t);s.stop(t+d)},
 tick(){const c=snd.ctx;if(!c||c.state!=='running'||!snd.buf)return;if(!this.out){const k=c.createDynamicsCompressor();this.out=c.createGain();this.out.gain.value=0;const w=c.createDelay(1),f=c.createGain(),m=c.createGain();w.delayTime.value=.33;f.gain.value=.38;m.gain.value=.3;this.out.connect(k);this.out.connect(w);w.connect(f).connect(w);w.connect(m).connect(k);k.connect(c.destination)}
  const play=this.on&&S.mus&&!document.hidden;this.out.gain.setTargetAtTime(play?(ui?.16:.4):0,c.currentTime,.35);if(!play){this.next=0;return}if(this.next<c.currentTime)this.next=c.currentTime+.08;
  const L=boss?2:P.seen||P.hurtT<5?1:0,d=60/(L===2?96:L?84:72)/2;while(this.next<c.currentTime+.25){this.step(this.i++,this.next,L,d);this.next+=d}},
 step(i,t,L,d){const s=i%8,b=(i/8|0)%8,N=k=>146.83*Math.pow(2,k/12),
  root=[0,0,-4,-4,3,3,-2,-5][b],third=[3,3,4,4,4,4,4,4][b],mel=[[0,,,3,,2,,0],[-2,,,0,,,,],[-4,,,0,,3,,5],[7,,,5,,3,,],[7,,,10,,8,,7],[3,,,5,,7,,],[5,,,2,,-2,,2],[2,,,-1,,2,,]][b][s];
  if(s===0){const len=d*8.4,v=L?.075:.06;this.str(N(root)/2,t,len,v*1.3,L?700:460);for(const k of[0,third,7])this.str(N(root+k),t,len,v,L?1500:950,'sawtooth',.6);if(L||b%2===0)this.str(N(root+12),t,len,.035,1800,'triangle',.9);this.str(N(root)/4,t,len,.16,240,'triangle',.1)}
  if(mel!==undefined&&(L||b>=4||i>=64)){const len=d*(s===0?3:2.2);this.str(N(mel+12),t,len,L===2?.085:.06,L===2?2600:1700,'sawtooth',.09);if(L===2)this.str(N(mel),t,len,.05,1300,'sawtooth',.09)}
  if(L===0){if(s===0&&b%2===0)this.drum(t,.35,58)}
  else if(L===1){if(s===0||s===3||s===6)this.drum(t,s?.38:.62,s?82:62);if(s%2===1)this.n(t,.06,.03,5200);this.str(N(root)/2,t,d*.8,.09,900,'sawtooth',.02)}
  else{if([0,2,3,5,6].includes(s))this.drum(t,s===0?.85:.5,s===0?55:s%2?96:74);if(s===4)this.n(t,.5,.11,1500);if(s===0&&b%4===0)this.n(t,1.8,.16,2600);this.str(N(root)/2,t,d*.7,.12,1200,'sawtooth',.015);if(s%2)this.str(N(root+7)/2,t,d*.6,.07,1200,'sawtooth',.015)}}};

// Missões dos moradores
const QUEST={bau:[n=>`Abra ${n} baús`,[4,7],9],tranca:[n=>`Arrombe ${n} baús trancados`,[1,3],32],bot:[n=>`Elimine ${n} bots`,[12,24],3.2],faca:[n=>`Elimine ${n} bots com arma branca`,[5,12],8],cabeca:[n=>`Acerte ${n} eliminações na cabeça`,[4,9],9],fase:[n=>`Vença ${n} ${n>1?'fases':'fase'}`,[1,2],75],chefe:[n=>`Derrote ${n} ${n>1?'chefes':'chefe'}`,[1,2],70]};
const NPCS=['Nina','Davi','Rosa'];
const qText=q=>QUEST[q.k][0](q.n);
function newQ(i){const used=S.qs.map(q=>q?.k);const k=i===0&&!S.qd?'bau':pick(Object.keys(QUEST).filter(k=>!used.includes(k))),d=QUEST[k],n=k==='bau'&&!S.qd?5:Math.round(rnd(d[1][0],d[1][1])),l=nivel();return S.qs[i]={k,n,p:0,on:0,s:Math.round(n*d[2]*(1+l*.06)/5)*5+20,g:['fase','chefe','tranca'].includes(k)?2*n:RND()<.35?1:0}}
function quest(k){let ch=0;S.qs.forEach((q,i)=>{if(!q||!q.on||q.k!==k||q.p>=q.n)return;q.p++;ch=1;if(q.p>=q.n){toast('Missão concluída');feed('Fale com '+NPCS[i]+' no lobby','#ffe2a8');snd.play('win')}else feed(`Missão: ${q.p} de ${q.n}`,'#ffe2a8')});if(ch)store.save()}

const today=()=>{const d=new Date;return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const daily=k=>{if(!S[k]||S[k].d!==today())S[k]={d:today(),n:0,ids:[]};return S[k]};
const FISH_MAX=15,CRYSTALS=12;

// leva o progresso de um endereço para outro (Claude, Vercel, outro aparelho)
const saveCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function loadCode(t){const d=migrate(JSON.parse(decodeURIComponent(escape(atob(t.trim())))));if(!d)throw 0;const f=fresh(),N=(v,a,b,z=0)=>Number.isFinite(+v)?Math.min(b,Math.max(a,Math.floor(+v))):z;
 for(const k of['silver','gold','pots','vest','cesta','rec','arena','qd'])f[k]=N(d[k],0,1e7);f.max=N(d.max,1,9999,1);f.hab=Math.min(1,Math.max(0,+d.hab||.35));f.park=Math.max(0,+d.park||0);f.name=String(d.name||'Recruta').slice(0,16);
 f.inv=(Array.isArray(d.inv)?d.inv:[]).filter(w=>w&&Object.hasOwn(WEAP,w.k)).map(w=>({id:N(w.id,1,1e6,1),k:w.k,r:N(w.r,0,4),l:N(w.l,1,10,1),q:N(w.q,1,999,1)}));if(!f.inv.length)f.inv=START();f.nid=Math.max(...f.inv.map(w=>w.id))+1;f.eq=(d.eq||[]).map(Number).slice(0,2);f.mel=N(d.mel,1,1e6,2);
 for(const k in MATS)f.mat[k]=N(d.mat?.[k],0,1e6);for(const a of ACH)f.ct[a.k]=N(d.ct?.[a.k],0,1e7);f.ach=ACH.filter(a=>(d.ach||[]).includes(a.id)).map(a=>a.id);for(const k in d.am||{})if(Object.hasOwn(WEAP,k))f.am[k]=N(d.am[k],0,1e6);const L=d.look||{},O=(o,k,z)=>Object.hasOwn(o,k)?k:z;f.look={skin:N(L.skin,0,SKINS.length-1),hair:O(HAIRS,L.hair,'curto'),hc:N(L.hc,0,HCOL.length-1),hat:O(HATS,L.hat,'bone'),fit:O(FITS,L.fit,'recruta'),bag:L.bag?1:0};f.own=[...new Set([...f.own,...(d.own||[]).filter(k=>Object.hasOwn(HATS,k)||Object.hasOwn(FITS,k))])];S=norm(f)}

// Conquistas: k é o contador, g é a meta
const ACH=[
 {id:'p1',n:'Primeiro sangue',d:'Elimine 1 bot',k:'bot',g:1,s:20},{id:'p2',n:'Limpeza',d:'Elimine 250 bots',k:'bot',g:250,s:300},
 {id:'h1',n:'Na mosca',d:'10 eliminações na cabeça',k:'cabeca',g:10,s:60},{id:'h2',n:'Mira de aço',d:'100 eliminações na cabeça',k:'cabeca',g:100,s:500},
 {id:'m1',n:'Corpo a corpo',d:'50 eliminações com arma branca',k:'faca',g:50,s:200},
 {id:'f1',n:'Sombra',d:'10 golpes furtivos',k:'furtivo',g:10,s:100},{id:'f2',n:'Fantasma',d:'Vença uma fase furtiva sem ser visto',k:'fantasma',g:1,s:400},
 {id:'c1',n:'Caçador de chefes',d:'Derrote 5 chefes',k:'chefe',g:5,s:250},{id:'c2',n:'Apaga-fogo',d:'Derrote o Cavaleiro de Fogo',k:'cavaleiro',g:1,s:200},{id:'c3',n:'Sobrevivente',d:'Escape da Máquina',k:'maquina',g:1,s:200},
 {id:'w1',n:'Domador',d:'Dome um bicho e monte nele',k:'minhoca',g:1,s:120},
 {id:'b1',n:'Curioso',d:'Abra 30 baús',k:'bau',g:30,s:150},{id:'e1',n:'Explorador',d:'Vença uma fase de cada cenário',k:'cenarios',g:7,s:200},{id:'e2',n:'Fundo do poço',d:'Chegue à fase 12',k:'fase',g:11,s:800},
 {id:'s1',n:'Rato de túnel',d:'Use 15 passagens secretas ou cofres',k:'segredo',g:15,s:200},{id:'g1',n:'Dupla',d:'Vença uma fase com um amigo',k:'junto',g:1,s:150},{id:'g2',n:'Anjo da guarda',d:'Levante amigos 5 vezes',k:'levantou',g:5,s:150},
 {id:'r1',n:'Uma em cem',d:'Consiga a RPG',k:'rpg',g:1,s:500}];
function ct(k,n=1,set){S.ct[k]=set?Math.max(S.ct[k]||0,n):(S.ct[k]||0)+n;for(const a of ACH)if(a.k===k&&S.ct[k]>=a.g&&!S.ach.includes(a.id)){S.ach.push(a.id);S.silver+=a.s;toast('Conquista: '+a.n);feed('+'+a.s+' prata','#ffc72e');snd.play('win');const d=DANCES.find(d=>d.need===S.ach.length);if(d)feed('Dança liberada: '+d.n,'#c9b8ff');store.save()}}
// gestos: só emojis e danças, sem texto. As danças liberam com conquistas
const EMOJI=['👋','👍','😂','❤️','😮','🔥','🆘','👀'];
const DANCES=[{n:'Balanço',need:0},{n:'Robô',need:2},{n:'Giro',need:5},{n:'Onda',need:8},{n:'Vitória',need:12}];
