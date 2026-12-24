// Sorteio com semente: dois aparelhos geram a mesma fase
let RND=Math.random;
function seeded(seed,f){let a=seed>>>0;RND=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{RND=Math.random}}
const newSeed=()=>Math.floor(Math.random()*4294967296);
function shuffle(l){for(let i=l.length-1;i>0;i--){const j=Math.floor(RND()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
// Dados do jogo, save e som
// m: dano, p: preço de melhoria e venda
const RAR=[{n:'Comum',c:'#cfd9dc',m:1,p:1},{n:'Raro',c:'#4db2ff',m:1,p:1.2},{n:'Épico',c:'#c47bff',m:1,p:1.6},{n:'Lendário',c:'#ffc02e',m:1.35,p:2.2},{n:'Mítico',c:'#ff5c6a',m:1,p:3}];
// chances (%) por baú. O que sobra vira suprimento. Mítico só sai do chefe.
const DROP={raro:45,epico:5,lendario:2,mitico:1,municao:30,armaBot:6};
const F=(n,d,dmg,rate,o)=>Object.assign({n,d,dmg,rate,mag:10,res:20,rel:1.8,spread:.015,range:80,kick:.016,noise:40,r:2},o);
const M=(n,d,dmg,rate,melee,r,o)=>Object.assign({n,d,dmg,rate,melee,r,mag:0,res:0,rel:0,spread:0,range:melee,kick:0,noise:3},o);
const WEAP={
 faca:M('Faca','Infinita e silenciosa',36,.36,2.3,0),
 pistola:F('Pistola','Arma inicial',20,.24,{r:0,rel:1.2,range:60,kick:.012,noise:28}),
 adaga:M('Adaga','A mais rápida',42,.25,2.2,1),
 espada:M('Espada','Alcance longo',66,.48,3,1),
 katana:M('Katana','Corte rápido e longo',56,.36,2.8,1),
 machado:M('Machado','Arromba baú trancado',88,.68,2.6,1,{lock:1}),
 martelo:M('Martelo','Empurra e arromba baú',112,.92,2.7,1,{lock:1,push:1.6}),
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
const EPIC=['m16','qbz','akm','an94','doze','winchester','deagle','r38','dinamite'],RARE=['espada','katana','machado','martelo','adaga'];
const BIOMES=[
 {id:'deserto',n:'Deserto',clan:'Escorpiões',sky:'#3f9fd0',hor:'#ffe0a6',fog:'#f6d79c',far:125,ground:'#e9bd72',ground2:'#d9a457',wall:'#e8d2a6',roof:'#b9683f',rock:'#c78a55',sun:'#fff0cf',shirt:'#a8432b',pants:'#5b3a29',hat:'cowboy',c:'#ee9b36'},
 {id:'sub',n:'Submarino',clan:'Leviatã',sky:'#04222f',hor:'#0b4a5c',fog:'#0a3a4a',far:62,ground:'#3c5d66',ground2:'#35545d',wall:'#5f8b91',roof:'#48707a',rock:'#c7a13b',sun:'#d6f5ff',shirt:'#126b80',pants:'#10313c',hat:'mergulho',c:'#1fa3b8'},
 {id:'selva',n:'Selva',clan:'Serpentes',sky:'#5fb7b0',hor:'#e2f0b5',fog:'#c4dfa2',far:95,ground:'#6f9e4a',ground2:'#5b8a3f',wall:'#a97c50',roof:'#7c8f3a',rock:'#7d8574',sun:'#fff6cf',shirt:'#4b2f63',pants:'#2f2a3d',hat:'bone',c:'#5fa84a'},
 {id:'neve',n:'Neve',clan:'Lobos Brancos',sky:'#5b8fd0',hor:'#f3f8ff',fog:'#dde9f5',far:100,ground:'#f0f5fa',ground2:'#dbe6f1',wall:'#8a5a44',roof:'#f8fbff',rock:'#8fa3b8',sun:'#ffffff',shirt:'#33445e',pants:'#1f2a3b',hat:'capacete',c:'#8db7e6'}
];
const biomeOf=n=>BIOMES[(n-1)%4];
const HATS={nenhum:['Sem chapéu',0,0],bone:['Boné',0,0],gorro:['Gorro de Natal',60,0],cowboy:['Chapéu de vaqueiro',180,0],capacete:['Capacete',240,0],mergulho:['Máscara de mergulho',0,10],coroa:['Coroa',0,40]};
const FITS={recruta:['Recruta','#2f7f86','#3a4a55','#f1c550',0,0],areia:['Batedor do deserto','#d9a95a','#7a5a3a','#fff1d0',120,0],mar:['Mergulhador','#13333f','#0c222b','#35d0e0',220,0],lava:['Vulcão','#c5372c','#2c1c1c','#ffa02e',0,12],gelo:['Ártico','#eef5fb','#7e98b5','#ff6a4d',0,18],ouro:['Lenda dourada','#f3bd2f','#4a2f18','#fff6c9',0,60]};
const HAIRS={curto:'Curto',moicano:'Moicano',longo:'Longo',careca:'Careca'};
const SKINS=['#ffdcc2','#f0bd95','#d3946a','#a96b43','#7a4a2e','#4f2f20'];
const HCOL=['#241a18','#6b3f22','#c98a3a','#f0d27a','#d0432f','#3f7fd6'];

const START=()=>[{id:1,k:'pistola',r:0,l:1},{id:2,k:'faca',r:0,l:1}];
const fresh=()=>({v:2,t:0,name:'Recruta',silver:60,gold:0,xp:0,inv:START(),eq:[1],mel:2,nid:3,look:{skin:2,hair:'curto',hc:0,hat:'bone',fit:'recruta',bag:1},own:['nenhum','bone','recruta'],vest:1,pots:2,xpots:0,cesta:0,am:{},mat:{suc:0,mol:0,nuc:0},rpg:{c:[],b:0},code:'',friends:[],gfx:0,max:1,rec:0,cam:1,sens:1,snd:1,mus:1,qs:[null,null,null],qd:0,arena:0,park:0,fish:null,cr:null});
// saves da versão 1: armas antigas viram prata, o resto fica
function migrate(d){if(!d||!d.v)return null;d=JSON.parse(JSON.stringify(d));if(d.v===1){const m=[1,1.2,1.45,1.8,2.3];let q=0;for(const w of d.inv||[])if(w.id!==1)q+=Math.round((25+(w.l||1)*18)*m[w.r||0]*m[w.r||0]);d.silver=(d.silver||0)+q;d.note=q;d.inv=START();d.eq=[1];d.mel=2;d.v=2}return norm(Object.assign(fresh(),d))}
// uma entrada por arma: repetida vira prata
function norm(d){const by={},id={};let sv=0;for(const w of d.inv){const o=by[w.k],m=!!WEAP[w.k]?.melee;if(!WEAP[w.k])continue;if(m&&w.q>1)sv+=sellVal(w)*(w.q-1);delete w.q;if(!o){by[w.k]=w;id[w.id]=w.id;continue}if(w.r<=o.r)sv+=sellVal(w);o.r=Math.max(o.r,w.r);o.l=Math.max(o.l,w.l);id[w.id]=o.id}
 d.inv=Object.values(by);d.eq=[...new Set(d.eq.map(i=>id[i]).filter(Boolean))];d.mel=id[d.mel]||by.faca?.id||2;d.silver+=sv;if(d.xpots){d.silver+=d.xpots*25;d.xpots=0}if(!d.eq.length&&by.pistola)d.eq=[by.pistola.id];return d}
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
  if(s.exists){const d=migrate(s.data());if(d&&(d.xp>S.xp||(d.xp===S.xp&&d.t>S.t)))this.cloud=d}
  this.ready=true;if(this.cloud)onCloud();else if(S.t)this.push()}catch(e){}},
 adopt(){if(!this.cloud)return false;S=Object.assign(fresh(),this.cloud);this.cloud=null;try{localStorage.setItem(this.key,JSON.stringify(S))}catch(e){}return true}
};
const xpNeed=l=>Math.round(100*Math.pow(l,1.3));
function levelInfo(xp){let l=1;while(xp>=xpNeed(l)){xp-=xpNeed(l);l++}return{l,cur:xp,need:xpNeed(l)}}
const maxHp=()=>100+(levelInfo(S.xp).l-1)*4;
const wDmg=w=>WEAP[w.k].dmg*RAR[w.r].m*(1+.12*(w.l-1));
// materiais de melhoria. A partir do nível 3, dinheiro sozinho não basta
const MATS={suc:['Sucata','#b9c4c9'],mol:['Mola','#4db2ff'],nuc:['Núcleo','#ffc02e']};
const upCost=w=>({s:Math.round(45*w.l*RAR[w.r].p),g:w.l>=5?(w.l-4)*2:0,lv:w.l>=2?w.l+1:1,m:{suc:w.l>=2?w.l*2:0,mol:w.l>=4?w.l-3:0,nuc:w.l>=7?w.l-6:0}});
const canUp=w=>{const c=upCost(w);return w.l<10&&S.silver>=c.s&&S.gold>=c.g&&levelInfo(S.xp).l>=c.lv&&Object.keys(MATS).every(k=>S.mat[k]>=c.m[k])};
const sellVal=w=>Math.round((12+w.l*12)*RAR[w.r].p*RAR[w.r].p);
function rollWeapon(){const x=RND()*100;if(x<DROP.raro)return newItem(pick(RARE),1);if(x<DROP.raro+DROP.epico)return newItem(pick(EPIC),2);if(x<DROP.raro+DROP.epico+DROP.lendario)return newItem(pick(EPIC),3);return null}
function rollBoss(){if(run&&run.n===12&&!S.rpg.b){S.rpg.b=1;return newItem('missil',4)}if(RND()*100<DROP.mitico)return newItem('missil',4);let w;while(!(w=rollWeapon()));return w}
const newItem=(k,r)=>({id:S.nid++,k,r,l:1});

const snd={ctx:null,buf:null,
 on(){if(!S.snd)return;try{this.ctx=this.ctx||new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume();
  if(!this.buf){const b=this.ctx.createBuffer(1,this.ctx.sampleRate*.6,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=RND()*2-1;this.buf=b}}catch(e){this.ctx=null}},
 quiet:1,
 noise(dur,f,v){if(!this.ctx||!S.snd)return;v*=this.quiet;const c=this.ctx,s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=this.buf;q.type='lowpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(Math.max(60,f*.15),t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(q).connect(g).connect(c.destination);s.start(t);s.stop(t+dur)},
 tone(a,b,dur,v,type='square'){if(!this.ctx||!S.snd)return;v*=this.quiet;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur)},
 play(k){switch(k){
  case'pistola':case'r38':this.noise(.14,3200,.3);this.tone(300,80,.08,.12);break;case'deagle':this.noise(.24,2600,.45);this.tone(200,50,.14,.2);break;case'dinamite':this.noise(.1,1500,.12);break;
  case'm16':case'qbz':case'akm':case'an94':this.noise(.16,2400,.34);this.tone(190,60,.1,.14);break;case'doze':this.noise(.32,2000,.5);this.tone(130,45,.2,.2);break;
  case'winchester':this.noise(.45,4200,.45);this.tone(220,40,.25,.2);break;case'missil':this.noise(.5,900,.5);break;
  case'faca':case'adaga':case'espada':case'katana':case'machado':case'martelo':this.noise(.12,1200,.14);break;case'fall':this.noise(.22,520,.55);this.tone(105,38,.2,.34,'sine');setTimeout(()=>this.noise(.12,900,.16),110);break;case'grunt':this.tone(rnd(190,250),rnd(80,105),.26,.13,'sawtooth');this.noise(.2,1100,.1);break;case'heal':[520,780,1170].forEach((f,i)=>setTimeout(()=>this.tone(f,f*1.05,.16,.1,'sine'),i*55));break;case'boom':this.noise(.6,700,.8);this.tone(90,30,.5,.35,'sine');break;
  case'hit':this.tone(900,700,.05,.07,'sine');break;case'head':this.tone(1500,1100,.09,.12,'sine');break;case'hurt':this.tone(170,70,.18,.2,'sawtooth');break;
  case'coin':this.tone(1100,1700,.09,.06,'sine');break;case'item':this.tone(520,1040,.22,.1,'triangle');break;case'reload':this.noise(.06,2600,.14);break;
  case'chest':this.tone(300,900,.3,.1,'triangle');break;case'jump':this.tone(240,420,.1,.05,'sine');break;case'enemy':this.noise(.1,1700,.1);break;case'empty':this.tone(200,180,.04,.06);break;case'win':[520,660,780,1040].forEach((f,i)=>setTimeout(()=>this.tone(f,f,.22,.09,'triangle'),i*110))}}
};

// Trilha das fases, gerada na hora: explorar, combate e chefe têm camadas diferentes
const music={i:0,next:0,lv:0,tm:null,out:null,on:false,
 start(){this.on=true;if(!this.tm)this.tm=setInterval(()=>this.tick(),50)},
 stop(){this.on=false;if(this.out&&snd.ctx)this.out.gain.setTargetAtTime(0,snd.ctx.currentTime,.15)},
 v(type,f,t,d,v,cut){const c=snd.ctx,o=c.createOscillator(),q=c.createBiquadFilter(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);q.type='lowpass';q.frequency.setValueAtTime(cut,t);q.frequency.exponentialRampToValueAtTime(Math.max(90,cut*.3),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(g).connect(this.out);o.start(t);o.stop(t+d);return o},
 n(t,d,v,hp){const c=snd.ctx,s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=snd.buf;q.type='highpass';q.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(this.out);s.start(t);s.stop(t+d)},
 tick(){const c=snd.ctx;if(!c||c.state!=='running'||!snd.buf)return;if(!this.out){const k=c.createDynamicsCompressor();this.out=c.createGain();this.out.gain.value=0;this.out.connect(k).connect(c.destination)}
  const play=this.on&&S.mus&&!document.hidden;this.out.gain.setTargetAtTime(play?(ui?.12:.34):0,c.currentTime,.2);if(!play){this.next=0;return}if(this.next<c.currentTime)this.next=c.currentTime+.06;
  const L=boss?2:P.seen||P.hurtT<4?1:0,bpm=L===2?164:L?152:138,s16=60/bpm/4;while(this.next<c.currentTime+.18){this.step(this.i++,this.next,L,s16);this.next+=s16}},
 step(i,t,L,d){const s=i%16,bar=(i/16|0)%4,root=[82.4,82.4,98,73.4][bar],semi=k=>root*Math.pow(2,k/12);
  if(s%4===0||(L===2&&s===14)){const o=this.v('sine',150,t,.2,L?.95:.75,900);o.frequency.exponentialRampToValueAtTime(42,t+.13)}
  if(s%8===4)this.n(t,.15,L?.42:.22,1400);if(L||s%4===2)this.n(t,s%4===2?.07:.03,s%4===2?.2:.1,7500);
  const b=[0,0,12,0,0,12,0,3,0,0,12,0,7,5,3,-2][s];this.v('sawtooth',semi(b)/2*(1),t,d*1.6,.42,L?1500:620);
  if(L){const a=[0,7,12,15,12,7,19,15][(i+(bar>1?2:0))%8];this.v('square',semi(a)*4,t,d*1.3,L===2?.1:.07,L===2?4200:2600)}
  if(s===0)for(const k of[0,3,7])this.v('sawtooth',semi(k)*2,t,d*14,.055,L?1700:900);
  if(L===2&&(s===0||s===6||s===10))this.v('sawtooth',semi(s===10?1:0),t,d*3,.3,2600)}};

// Missões dos moradores
const QUEST={bau:[n=>`Abra ${n} baús`,[4,7],9],tranca:[n=>`Arrombe ${n} baús trancados com machado ou martelo`,[1,3],32],bot:[n=>`Elimine ${n} bots`,[12,24],3.2],faca:[n=>`Elimine ${n} bots com arma branca`,[5,12],8],cabeca:[n=>`Acerte ${n} eliminações na cabeça`,[4,9],9],fase:[n=>`Vença ${n} ${n>1?'fases':'fase'}`,[1,2],75],chefe:[n=>`Derrote ${n} ${n>1?'chefes':'chefe'}`,[1,2],70]};
const NPCS=['Nina','Davi','Rosa'];
const qText=q=>QUEST[q.k][0](q.n);
function newQ(i){const used=S.qs.map(q=>q?.k);const k=i===0&&!S.qd?'bau':pick(Object.keys(QUEST).filter(k=>!used.includes(k))),d=QUEST[k],n=k==='bau'&&!S.qd?5:Math.round(rnd(d[1][0],d[1][1])),l=levelInfo(S.xp).l;return S.qs[i]={k,n,p:0,on:0,s:Math.round(n*d[2]*(1+l*.06)/5)*5+20,g:['fase','chefe','tranca'].includes(k)?2*n:RND()<.35?1:0}}
function quest(k){let ch=0;S.qs.forEach((q,i)=>{if(!q||!q.on||q.k!==k||q.p>=q.n)return;q.p++;ch=1;if(q.p>=q.n){toast('Missão concluída');feed('Fale com '+NPCS[i]+' no lobby','#ffe2a8');snd.play('win')}else feed(`Missão: ${q.p} de ${q.n}`,'#ffe2a8')});if(ch)store.save()}

const today=()=>{const d=new Date;return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const daily=k=>{if(!S[k]||S[k].d!==today())S[k]={d:today(),n:0,ids:[]};return S[k]};
const FISH_MAX=15,CRYSTALS=12;

// leva o progresso de um endereço para outro (Claude, Vercel, outro aparelho)
const saveCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function loadCode(t){const d=migrate(JSON.parse(decodeURIComponent(escape(atob(t.trim())))));if(!d)throw 0;const f=fresh(),N=(v,a,b,z=0)=>Number.isFinite(+v)?Math.min(b,Math.max(a,Math.floor(+v))):z;
 for(const k of['silver','gold','xp','pots','vest','cesta','rec','arena','qd'])f[k]=N(d[k],0,1e7);f.max=N(d.max,1,9999,1);f.park=Math.max(0,+d.park||0);f.name=String(d.name||'Recruta').slice(0,16);
 f.inv=(Array.isArray(d.inv)?d.inv:[]).filter(w=>w&&Object.hasOwn(WEAP,w.k)).map(w=>({id:N(w.id,1,1e6,1),k:w.k,r:N(w.r,0,4),l:N(w.l,1,10,1),q:N(w.q,1,999,1)}));if(!f.inv.length)f.inv=START();f.nid=Math.max(...f.inv.map(w=>w.id))+1;f.eq=(d.eq||[]).map(Number).slice(0,2);f.mel=N(d.mel,1,1e6,2);
 for(const k in MATS)f.mat[k]=N(d.mat?.[k],0,1e6);for(const k in d.am||{})if(Object.hasOwn(WEAP,k))f.am[k]=N(d.am[k],0,1e6);const L=d.look||{},O=(o,k,z)=>Object.hasOwn(o,k)?k:z;f.look={skin:N(L.skin,0,SKINS.length-1),hair:O(HAIRS,L.hair,'curto'),hc:N(L.hc,0,HCOL.length-1),hat:O(HATS,L.hat,'bone'),fit:O(FITS,L.fit,'recruta'),bag:L.bag?1:0};f.own=[...new Set([...f.own,...(d.own||[]).filter(k=>Object.hasOwn(HATS,k)||Object.hasOwn(FITS,k))])];S=norm(f)}
