// Geometria low poly, personagens e geração de mapas
const T3=THREE,rnd=(a=1,b)=>b===undefined?RND()*a:a+RND()*(b-a),pick=a=>a[RND()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v;
// luz de borda: separa as silhuetas do fundo
const rim=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>','float rimF=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=rimF*.16*vec3(.85,.94,1.)*(.4+diffuseColor.rgb);\n#include <output_fragment>')};return m};
const mats={};const mat=(c,o)=>{const k=c+(o?JSON.stringify(o):'');return mats[k]||(mats[k]=rim(new T3.MeshLambertMaterial(Object.assign({color:c,flatShading:true},o))))};
const glow=(c,op=1)=>{const k='g'+c+op;return mats[k]||(mats[k]=new T3.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,depthWrite:op>=1,side:T3.DoubleSide}))};
const VC=rim(new T3.MeshLambertMaterial({vertexColors:true})),CLOUD=new T3.MeshLambertMaterial({vertexColors:true,fog:false,emissive:'#8fa6b5',emissiveIntensity:.45});
const flat=g=>{const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();return q};
function bevel(b=.09){const p=[],h=.5,q=.5-b,V=(s,a)=>s.map((v,i)=>v*(i===a?h:q)),T=(...t)=>{const[a,b,c]=t,u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],o=n[0]*(a[0]+b[0]+c[0])+n[1]*(a[1]+b[1]+c[1])+n[2]*(a[2]+b[2]+c[2]);p.push(...a,...(o>0?b:c),...(o>0?c:b))},Q=(a,b,c,d)=>{T(a,b,c);T(a,c,d)};
 for(let a=0;a<3;a++){const u=(a+1)%3,v=(a+2)%3;for(const s of[-1,1]){const k=(x,y)=>{const r=[0,0,0];r[a]=s;r[u]=x;r[v]=y;return V(r,a)};Q(k(-1,-1),k(1,-1),k(1,1),k(-1,1));for(const t of[-1,1]){const e=(z,ax)=>{const r=[0,0,0];r[a]=s;r[u]=t;r[v]=z;return V(r,ax)};Q(e(-1,a),e(1,a),e(1,u),e(-1,u))}}}
 for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])T(V([x,y,z],0),V([x,y,z],1),V([x,y,z],2));
 const g=new T3.BufferGeometry;g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
const G={bev:bevel(),tuft:flat(new T3.ConeGeometry(.5,1,3,1,true)),box:flat(new T3.BoxGeometry(1,1,1)),cyl:flat(new T3.CylinderGeometry(.5,.5,1,8)),cone:flat(new T3.ConeGeometry(.5,1,7)),rock:flat(new T3.IcosahedronGeometry(.5,0)),ball:flat(new T3.IcosahedronGeometry(.5,1)),torus:flat(new T3.TorusGeometry(1,.14,6,16)),disc:new T3.CircleGeometry(1,20)};
const shared=new Set(Object.values(G));
const _m=new T3.Matrix4,_q=new T3.Quaternion,_e=new T3.Euler,_p=new T3.Vector3,_s=new T3.Vector3,_a=new T3.Vector3,_b=new T3.Vector3,_c=new T3.Vector3,_col=new T3.Color;
class Bld{ // junta tudo que é estático numa malha só
 constructor(ao=true){this.ao=ao;this.p=[];this.n=[];this.c=[]}
 add(g,x,y,z,sx,sy,sz,col,rx=0,ry=0,rz=0,jit=.05){_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));const a=g.attributes.position;_col.set(col);
  for(let i=0;i<a.count;i+=3){_a.fromBufferAttribute(a,i).applyMatrix4(_m);_b.fromBufferAttribute(a,i+1).applyMatrix4(_m);_c.fromBufferAttribute(a,i+2).applyMatrix4(_m);
   this.p.push(_a.x,_a.y,_a.z,_b.x,_b.y,_b.z,_c.x,_c.y,_c.z);_b.sub(_a);_c.sub(_a);_b.cross(_c).normalize();const j=1+(((i/6|0)*7919+this.p.length)%11/11-.5)*jit;const L=this.p.length;for(let k=0;k<3;k++){const y=this.p[L-8+k*3],f=j*(this.ao&&Math.abs(_b.y)<.75&&y>-.2?.66+.34*Math.min(1,Math.max(0,y)/1.7):1);this.n.push(_b.x,_b.y,_b.z);this.c.push(_col.r*f,_col.g*f,_col.b*f)}}}
 box(x,y,z,w,h,d,col,ry=0){this.add(G.box,x,y+h/2,z,w,h,d,col,0,ry,0)}
 mesh(cast=true,mt=VC){const g=new T3.BufferGeometry;for(const[k,v]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T3.Float32BufferAttribute(v,3));const m=new T3.Mesh(g,mt);m.castShadow=cast;m.receiveShadow=true;return m}
}
const part=(p,g,c,x,y,z,sx,sy,sz,o)=>{const m=new T3.Mesh(g,typeof c==='string'?mat(c):c);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;p.add(m);if(o)m.rotation.set(...o);return m};

// junta as peças soltas de um grupo numa malha: menos chamadas de desenho
function bake(g,ao=false){const b=new Bld(ao);for(const m of g.children.slice()){if(!m.isMesh||m.userData.keep||m.material.type!=='MeshLambertMaterial'||m.material.vertexColors)continue;const e=m.rotation,p=m.position,s=m.scale;b.add(m.geometry,p.x,p.y,p.z,s.x,s.y,s.z,m.material.color,e.x,e.y,e.z,0);g.remove(m)}if(b.p.length)g.add(b.mesh());return g}
const free3=o=>o.traverse(m=>{if(m.geometry&&!shared.has(m.geometry))m.geometry.dispose()});
function buildGun(k,r=0){const g=new T3.Group,d='#2c3338',st='#68737a',li='#aab4b9',c=RAR[r].c,w='#96592f',w2='#6f3f20',b=G.bev,B=(c,x,y,z,sx,sy,sz,o)=>part(g,b,c,x,y,z,sx,sy,sz,o),Y=(c,x,y,z,sx,sy,sz,o)=>part(g,G.cyl,c,x,y,z,sx,sy,sz,o),X=[Math.PI/2,0,0];
 switch(k){
 case'faca':B('#2c3338',0,0,0,.055,.2,.07);B(st,0,.11,0,.07,.03,.13);B('#dfe7ea',0,.28,-.01,.022,.32,.075);part(g,G.cone,'#dfe7ea',0,.47,-.01,.03,.1,.085);B(c,0,-.1,0,.06,.03,.075);break;
 case'adaga':for(const s of[-1,1]){B(w2,0,s*.02,0,.05,.16,.06)}B(c,0,.1,0,.07,.04,.2);B('#eef3f5',0,.25,-.03,.02,.26,.07,[-.18,0,0]);part(g,G.cone,'#eef3f5',0,.41,-.075,.025,.13,.075,[-.35,0,0]);Y(c,0,-.09,0,.08,.05,.08);break;
 case'espada':B(w2,0,0,0,.055,.24,.06);B(c,0,.15,0,.08,.06,.36);B('#e8eef1',0,.62,0,.03,.9,.1);B('#b9c5cb',0,.6,0,.036,.82,.03);part(g,G.cone,'#e8eef1',0,1.13,0,.035,.14,.11);Y(c,0,-.14,0,.1,.06,.1);break;
 case'katana':B('#2b2430',0,0,0,.05,.28,.055);for(let i=0;i<4;i++)B('#b8a06a',0,-.1+i*.065,0,.054,.02,.058);Y(c,0,.16,0,.17,.03,.17);B('#eef4f7',0,.5,-.01,.02,.66,.06,[.05,0,0]);B('#eef4f7',0,1.0,-.05,.018,.4,.055,[.14,0,0]);break;
 case'machado':B(w,0,.2,0,.06,.95,.075);B(st,0,.56,-.06,.08,.2,.2);B('#dfe7ea',0,.56,-.22,.04,.36,.14);B(c,0,.56,.09,.07,.14,.1);B(w2,0,-.16,0,.07,.2,.085);break;
 case'martelo':B(w,0,.2,0,.065,.95,.075);B(st,0,.7,0,.24,.26,.5);B(c,0,.7,-.24,.26,.28,.06);B(c,0,.7,.24,.26,.28,.06);B(w2,0,-.16,0,.075,.22,.085);break;
 case'pistola':case'deagle':{const e=k==='deagle',q=e?1.25:1;B(e?li:d,0,.09*q,-.12,.075*q,.1*q,.38*q);B(d,0,.03,-.08,.07*q,.06,.3*q);B(c,0,.15*q,-.05,.03,.02,.2);B(e?'#3a2d25':'#20262a',0,-.07,.03,.065*q,.2,.1,[.22,0,0]);B(d,0,-.02,-.1,.02,.06,.09);break}
 case'r38':Y(st,0,.1,-.24,.05,.32,.05,X);B(st,0,.09,-.05,.05,.1,.22);Y(li,0,.08,-.06,.12,.13,.12,X);B(w,0,-.07,.07,.06,.2,.09,[.4,0,0]);B(c,0,.15,-.2,.02,.02,.24);break;
 case'm16':B(d,0,.05,-.12,.075,.13,.42);B('#3a4247',0,.06,-.46,.09,.11,.32);Y(st,0,.07,-.76,.04,.32,.04,X);B(d,0,.17,-.12,.03,.04,.26);B(d,0,.2,-.12,.05,.03,.3);B(d,0,.02,.22,.07,.14,.26);B(d,0,-.14,-.2,.06,.24,.09,[-.12,0,0]);B(d,0,-.08,.04,.06,.17,.07,[.3,0,0]);B(c,0,.05,-.12,.08,.03,.36);B(d,0,.15,-.62,.02,.1,.03);break;
 case'qbz':B('#3f5148',0,.05,.02,.085,.17,.62);B(d,0,.06,-.38,.07,.1,.24);Y(st,0,.07,-.6,.04,.26,.04,X);B(d,0,.19,-.1,.035,.05,.34);B(d,0,-.12,.13,.06,.22,.09,[-.15,0,0]);B('#3f5148',0,-.08,-.14,.06,.17,.07,[.3,0,0]);B(c,0,.05,.02,.09,.03,.5);break;
 case'akm':B(d,0,.05,-.12,.08,.12,.44);B(w,0,.05,-.46,.09,.1,.26);Y(st,0,.06,-.72,.04,.34,.04,X);Y(st,0,.12,-.5,.03,.3,.03,X);B(w,0,.0,.24,.07,.14,.34,[-.08,0,0]);B(d,0,-.14,-.24,.06,.16,.1,[-.2,0,0]);B(d,0,-.25,-.3,.06,.14,.1,[-.55,0,0]);B(w,0,-.08,.02,.055,.17,.07,[.3,0,0]);B(c,0,.12,-.12,.06,.03,.38);B(d,0,.14,-.82,.02,.09,.03);break;
 case'an94':B('#23292d',0,.05,-.12,.08,.13,.48);B('#23292d',0,.04,-.48,.085,.12,.3);Y(st,0,.07,-.78,.045,.36,.045,X);Y(d,0,.07,-.93,.07,.1,.07,X);B('#23292d',0,.0,.25,.07,.15,.32);B(d,.02,-.15,-.22,.06,.25,.09,[-.25,0,0]);B(d,0,-.08,.04,.06,.17,.07,[.3,0,0]);B(c,0,.13,-.1,.07,.03,.4);break;
 case'doze':B(d,0,.05,-.06,.085,.12,.34);Y(st,0,.09,-.52,.055,.7,.055,X);Y(d,0,.03,-.48,.05,.6,.05,X);B(w,0,.03,-.45,.1,.09,.26);B(w,0,-.02,.26,.075,.15,.36,[-.12,0,0]);B(c,0,.12,-.05,.06,.03,.28);break;
 case'winchester':{const wd='#8a4f28';B('#1f2529',0,.05,-.08,.085,.12,.5);B(st,0,.06,-.36,.06,.07,.14);Y('#1f2529',0,.07,-.86,.05,1.0,.05,X);Y('#11161a',0,.07,-1.36,.085,.17,.085,X);for(const z of[-1.31,-1.36,-1.41])B('#4a555b',0,.07,z,.09,.05,.018);
  B(wd,0,.0,-.42,.1,.09,.46);B(shade(wd,.75),0,-.035,-.42,.07,.05,.4);B(wd,0,-.02,.24,.08,.15,.34,[-.1,0,0]);B(wd,0,.045,.27,.075,.06,.22);B('#1b1f22',0,-.03,.43,.085,.19,.05,[-.1,0,0]);B(wd,0,-.09,.05,.065,.18,.085,[.38,0,0]);B('#1f2529',0,-.06,-.14,.06,.13,.14);part(g,G.torus,'#1f2529',0,-.045,-.01,.05,.05,.12,[0,Math.PI/2,0]);
  Y('#14191c',0,.225,-.1,.075,.42,.075,X);Y('#14191c',0,.225,-.36,.125,.15,.125,X);Y('#14191c',0,.225,.14,.11,.12,.11,X);Y('#4fd0ff',0,.225,-.44,.105,.015,.105,X);Y('#9fe6ff',0,.225,.205,.085,.015,.085,X);Y('#14191c',0,.285,-.1,.05,.07,.05);Y('#14191c',.055,.225,-.1,.05,.06,.05,[0,0,Math.PI/2]);for(const z of[-.24,.03])B('#2b3338',0,.15,z,.05,.1,.05);
  Y(li,.085,.06,.07,.025,.12,.025,[0,0,Math.PI/2]);part(g,G.ball,li,.15,.055,.07,.05,.05,.05);for(const s of[-1,1])Y(st,s*.055,-.1,-.66,.022,.3,.022,[.25,0,s*.35]);B(c,0,.115,-.08,.088,.018,.4);break}
 case'dinamite':for(const[x,z]of[[-.05,0],[.05,0],[0,-.08]]){Y('#d8382c',x,.08,z,.09,.36,.09);Y('#f1dcb0',x,.27,z,.092,.03,.092)}B(d,0,.08,-.03,.2,.06,.17);B(c,0,.03,-.03,.2,.03,.17);Y('#f1dcb0',0,.34,-.03,.02,.14,.02,[.3,0,0]);part(g,G.rock,'#ffb12e',0,.42,-.01,.06,.06,.06);break;
 case'missil':Y('#59704a',0,.1,-.15,.24,1.2,.24,X);Y(c,0,.1,-.7,.3,.12,.3,X);Y(c,0,.1,.42,.29,.08,.29,X);B(d,0,-.08,-.1,.07,.22,.08);B(d,.15,.2,-.2,.06,.14,.2);part(g,G.cone,'#e9eef0',0,.1,-.9,.2,.34,.2,[-Math.PI/2,0,0]);part(g,G.cone,'#c5372c',0,.1,-1.0,.13,.18,.13,[-Math.PI/2,0,0]);break;
 }return bake(g)}

function buildHat(g,h){const H=(geo,c,x,y,z,a,b,d,o)=>part(g,geo===G.box?G.bev:geo,c,x,y,z,a,b,d,o);
 if(h==='bone'){H(G.box,'#e2553d',0,.27,.0,.52,.16,.52);H(G.box,'#c4432e',0,.21,-.36,.42,.05,.26)}
 if(h==='cowboy'){H(G.cyl,'#9a6334',0,.23,0,.95,.05,.95);H(G.cyl,'#a96f3c',0,.38,0,.5,.28,.5);H(G.cyl,'#4a2c18',0,.28,0,.53,.06,.53)}
 if(h==='capacete'){H(G.ball,'#5f7053',0,.16,0,.72,.6,.72);H(G.box,'#46543d',0,.12,-.3,.56,.07,.14)}
 if(h==='gorro'){H(G.cyl,'#ffffff',0,.24,0,.6,.13,.6);H(G.cone,'#d8302f',0,.5,.04,.54,.5,.54,[.25,0,0]);H(G.ball,'#ffffff',0,.74,.13,.17,.17,.17)}
 if(h==='mergulho'){H(G.box,'#ffcc33',0,.04,-.26,.46,.22,.08);H(G.box,'#7fe3f2',0,.04,-.3,.38,.15,.04);H(G.cyl,'#ffcc33',.29,.18,-.05,.06,.5,.06)}
 if(h==='coroa'){H(G.cyl,'#ffc72e',0,.29,0,.5,.12,.5);for(let i=0;i<5;i++){const a=i*1.257;H(G.cone,'#ffc72e',Math.sin(a)*.21,.42,Math.cos(a)*.21,.13,.2,.13)}}}
const shade=(c,f)=>'#'+new T3.Color(c).multiplyScalar(f).getHexString();
function buildChar(o){ // o: skin, hair, hcol, hat, shirt, pants, det, bag
 const g=new T3.Group,b=G.bev,leg=[],arm=[],sh=shade(o.shirt,.7),pt=shade(o.pants,.65),sk=shade(o.skin,.8);
 for(const s of[-1,1]){const l=new T3.Group;l.position.set(s*.15,.72,0);part(l,b,o.pants,0,-.17,0,.25,.4,.27);bake(l);const k=new T3.Group;k.position.y=-.36;part(k,b,pt,0,.02,-.02,.235,.14,.26);part(k,b,o.pants,0,-.1,0,.22,.24,.24);part(k,b,'#2b2523',0,-.24,-.04,.25,.18,.36);part(k,b,'#151212',0,-.33,-.05,.27,.06,.4);l.add(bake(k));l.userData.k=k;g.add(l);leg.push(l);
  const a=new T3.Group;a.position.set(s*.39,1.28,0);part(a,b,o.shirt,0,-.08,0,.22,.28,.25);part(a,b,sh,0,-.21,0,.2,.08,.23);bake(a);const f=new T3.Group;f.position.y=-.24;part(f,b,o.skin,0,-.08,0,.15,.22,.16);part(f,b,'#33302e',0,-.23,0,.17,.15,.18);a.add(bake(f));a.userData.k=f;g.add(a);arm.push(a)}
 const body=new T3.Group;g.add(body);part(body,b,o.shirt,0,1.12,0,.6,.5,.36);part(body,b,sh,0,.88,0,.54,.2,.33);part(body,b,'#2b2523',0,.77,0,.57,.09,.36);part(body,b,o.det,0,.77,-.18,.13,.1,.04);part(body,b,o.det,0,1.18,-.18,.26,.16,.03);part(body,b,sh,0,1.37,0,.3,.08,.3);
 for(const s of[-1,1])part(body,b,o.det,s*.2,1.12,-.17,.07,.5,.05);
 if(o.bag){part(body,b,shade(o.det,.85),0,1.1,.28,.44,.5,.22);part(body,b,o.det,0,1.26,.29,.46,.2,.25);part(body,b,'#5b4632',0,1.0,.4,.26,.18,.06);part(body,G.cyl,'#7b6a4a',0,1.42,.28,.13,.46,.13,[0,0,Math.PI/2])}
 const vest=new T3.Group;part(vest,b,'#39474d',0,1.1,0,.66,.46,.44);for(const s of[-1,0,1])part(vest,b,'#28343a',s*.19,.98,-.22,.15,.18,.08);bake(vest);body.add(vest);bake(body);vest.visible=false;
 const head=new T3.Group;head.position.set(0,1.64,0);g.add(head);part(head,b,o.skin,0,0,0,.5,.48,.47);part(head,b,sk,0,-.04,-.245,.08,.1,.05);
 for(const s of[-1,1]){part(head,b,'#ffffff',s*.12,.03,-.235,.12,.11,.03);part(head,b,'#1d1a1a',s*.11,.025,-.248,.06,.09,.03);part(head,b,o.hair==='careca'?sk:o.hcol,s*.12,.115,-.24,.14,.035,.04);part(head,b,sk,s*.26,0,.02,.05,.13,.1)}part(head,b,'#8a3f35',0,-.14,-.238,.15,.035,.03);
 if(o.hair&&o.hair!=='careca'){const h=o.hcol;if(o.hair==='moicano')for(let i=0;i<4;i++)part(head,b,h,0,.3+(i%2)*.03,-.17+i*.13,.11,.24,.14);else{part(head,b,h,0,.23,.03,.54,.13,.52);part(head,b,h,0,.07,.23,.54,.36,.11);for(const s of[-1,1])part(head,b,h,s*.26,.12,.1,.05,.2,.26);if(o.hair==='longo')part(head,b,h,0,-.18,.25,.5,.42,.13)}}
 buildHat(head,o.hat);bake(head);const hand=new T3.Group;hand.position.set(.24,1.12,-.42);g.add(hand);
 g.userData={leg,arm,head,body,hand,vest,ph:0};return g}
const lookOpts=L=>{const f=FITS[L.fit]||FITS.recruta;return{skin:SKINS[L.skin],hair:L.hair,hcol:HCOL[L.hc],hat:L.hat,shirt:f[1],pants:f[2],det:f[3],bag:L.bag}};
function setGun(ch,k,r){const h=ch.userData.hand;free3(h);h.clear();if(k){const q=buildGun(k,r);q.scale.setScalar(1.12);h.add(q)};ch.userData.k=k}
const mix=(a,b,k)=>a+(b-a)*k;
// O passo segue a direção real do movimento (de lado e de costas também), o quadril desce até o pé tocar o chão
// e, no ar, a passada para e a perna que estava na frente vira a do salto.
function animChar(ch,sp0,dt,cr,pitch=0,air=false,swing=0,vy=0){const u=ch.userData,K=v=>Math.min(1,dt*v);u.sp=mix(u.sp||0,sp0,K(11));const sp=u.sp,px=ch.position.x,pz=ch.position.z,ry=ch.rotation.y,dx=px-(u.px??px),dz=pz-(u.pz??pz);u.px=px;u.pz=pz;
 // direção do movimento em relação ao corpo; de costas, o passo roda ao contrário
 let rel=u.rel||0;const st=Math.hypot(dx,dz);if(sp>.5&&st>.002&&st<2){let r=Math.atan2(-dx,-dz)-ry;r=Math.atan2(Math.sin(r),Math.cos(r));const back=Math.abs(r)>(u.back>0?1.5:1.95);u.back=back?1:-1;if(back)r-=Math.sign(r)*Math.PI;rel=mix(rel,clamp(r,-1.1,1.1),K(10))}else rel=mix(rel,0,K(8));u.rel=rel;
 let ty=ry-(u.ry??ry);u.ry=ry;ty=Math.atan2(Math.sin(ty),Math.cos(ty));u.roll=mix(u.roll||0,clamp(ty/Math.max(dt,.004)*.03,-.16,.16)*Math.min(1,sp/5),K(6));
 if(air&&!u.wasAir){u.lead=Math.sin(u.ph)>=0?0:1;u.jr=Math.min(1,sp/5);u.vy=vy}if(u.wasAir&&!air){u.land=1;u.ph=u.lead?Math.PI:0}u.wasAir=air;if(!air&&sp>.25)u.ph+=dt*(3.6+sp*1.12)*(u.back>0?-1:1);
 u.air=mix(u.air||0,air?1:0,K(air?16:12));u.land=Math.max(0,(u.land||0)-dt*4.2);u.vy=mix(u.vy||0,vy,K(12));
 const A=u.air,G1=1-A,a=Math.min(1,sp/3.2),run=clamp((sp-4.2)/3,0,1),t=clamp((6-u.vy)/12,0,1),e=t*t*(3-2*t),up=1-2*e,J=u.jr||0,L=Math.sin(Math.min(1,u.land)*Math.PI)*.17;
 const fold=Math.acos(clamp(1-(cr?.3:0)/.72-L/.72,.25,1)),amp=a*mix(.5,.88,run),th=[],kn=[];let reach=0;
 for(const i of[0,1]){const f=u.ph+i*Math.PI,sw=Math.max(0,Math.cos(f)),q=Math.sin(f),front=u.lead===i;
  const g0=q*amp+a*mix(.06,.2,run)+fold,k0=-(a*(.12+mix(.75,1.55,run)*sw*sw+.16*Math.max(0,q))+fold*2);reach=Math.max(reach,.36*Math.cos(g0)+.36*Math.cos(g0+k0));
  const g1=front?mix(mix(.75,1.3,J),mix(.3,.55,J),e):mix(mix(.5,-.45,J),mix(.12,-.2,J),e),k1=front?mix(-1.35,-.3,e):mix(mix(-1.25,-1.15,J),-.35,e);th[i]=mix(g0,g1,A);kn[i]=mix(k0,k1,A)}
 const s=Math.sin(u.ph)*a,hop=run*.07*Math.abs(Math.cos(u.ph)),d=(reach-.72+hop)*G1;
 u.leg.forEach((q,i)=>{q.rotation.set(th[i],rel*.9*G1,(i?1:-1)*A*.07,'YXZ');q.userData.k.rotation.x=kn[i];q.position.set((i?.15:-.15),.72+d,0)});
 // correndo sem atirar, a arma desce para a frente do corpo
 const ml=WEAP[u.k]?.melee||u.k==='dinamite',gun=u.k&&!ml,cy=u.carry=mix(u.carry||0,gun&&sp>6.1&&!u.hot?1:0,K(9)),tw=s*mix(.1,.2,run)*(gun?mix(.45,1,cy):1)*G1;
 const lean=-(run*.2+a*.05)*G1*(u.back>0?-.4:1)*Math.cos(rel)-(cr?.16:0)-A*J*mix(.3,.06,e)-L*.9,side=(u.roll-rel*.07*a)*G1;
 const aR=1.35+pitch*.8,aL=1.25+pitch*.8,set=(q,x,z,k)=>{q.rotation.x=x;q.rotation.z=z;q.userData.k.rotation.x=k};
 if(gun){set(u.arm[1],mix(aR,.62-s*.2,cy),0,mix(0,.75,cy));set(u.arm[0],mix(aL,.8+s*.2,cy),mix(.45,.5,cy),mix(0,.7,cy))}
 else{const b=mix(.25,1.45,Math.max(run,a*.35)),sw=mix(.65,1,run);set(u.arm[1],mix(u.k?.75-swing*1.8+swing*3-s*.25:-s*sw,u.k?1.3:-.6+up*.7,A),mix(0,u.k?0:.5+e*.5,A),u.k?.35*(1-swing):mix(b,.4,A));set(u.arm[0],mix(s*sw,.7+up*.7,A),mix(0,-.5-e*.5,A),mix(b,.4,A))}
 const y=d-L*.1*A;u.body.position.y=y;u.body.rotation.set(lean,-tw+rel*.28*G1,side);u.body.scale.y=1+A*Math.abs(up)*.05-L*.2;const sL=Math.sin(lean),sS=Math.sin(side);
 u.head.position.set(-sS*.9,1.64+y-L*.16-Math.abs(sL)*.1,sL*.95);u.head.rotation.set(pitch*.6+A*up*.1-lean*.35,0,side*.4);
 u.arm.forEach((q,i)=>{const c=i?.39:-.39;q.position.set(c*Math.cos(tw)-sS*.7,1.28+y+c*sS,sL*.7+c*Math.sin(tw))});
 u.hand.position.set(mix(.24,.1,cy)-sS*.6,mix(1.12+pitch*.3,.95+Math.abs(s)*.03,cy)+y,mix(-.42,-.4,cy)+sL*.65);u.hand.rotation.set(mix(pitch+(ml?-swing*2+.2:0),-.42,cy),mix(0,.95+s*.08,cy),mix(0,.25,cy),'YXZ')}
function danceChar(ch,t,id){const u=ch.userData,b=t*7.2,S1=Math.sin(b),C=Math.cos(b),h=Math.abs(S1);const set=(l0,l1,a0,a1,z0,z1,y,ry,rz)=>{u.leg[0].rotation.set(l0,0,0);u.leg[1].rotation.set(l1,0,0);u.arm[0].rotation.set(a0,0,z0);u.arm[1].rotation.set(a1,0,z1);u.body.scale.y=1;for(const q of u.leg){q.position.y=.72;q.userData.k.rotation.x=0;if(y<0){const f=Math.acos(1+Math.max(-.5,y)/.72);q.rotation.x+=f;q.userData.k.rotation.x=-f*2;q.position.y=.72+y}}for(const q of u.arm){q.position.y=1.28+y;q.position.z=0}u.body.position.y=y;u.body.rotation.set(0,ry,rz);u.head.position.set(-rz*.6,1.64+y,0);u.head.rotation.set(0,ry*.6,rz)};
 u.hand.visible=false;for(const q of u.arm)q.userData.k.rotation.x=.25;for(const q of u.leg)q.position.x=q===u.leg[0]?-.15:.15;
 if(id===0)set(S1*.25,-S1*.25,.9+S1*.4,.9-S1*.4,-.3,.3,-h*.08,S1*.35,S1*.12);
 else if(id===1){const q=Math.round(S1*1.4)/1.4,w=Math.round(C*1.4)/1.4;set(0,0,q>0?1.57:0,q>0?0:1.57,w>0?-1.2:0,w>0?0:1.2,0,q*.5,0)}
 else if(id===2){set(S1*.5,-S1*.5,.2,.2,-1.5,1.5,h*.12,0,0);ch.rotation.y+=.11}
 else if(id===3)set(-.15,-.15,2.6+Math.sin(b*.7)*.4,2.6+Math.sin(b*.7+1)*.4,-.4+S1*.35,.4+S1*.35,-.08-h*.05,0,Math.sin(b*.7)*.22);
 else set(S1>0?.9:0,S1>0?0:.9,2.9,2.9,-.35,.35,h*.22,0,0)}
function emojiSprite(e){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#ffffffee';x.beginPath();x.arc(64,58,54,0,7);x.fill();x.beginPath();x.moveTo(50,106);x.lineTo(64,126);x.lineTo(78,106);x.fill();x.font='72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,64,62);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;const s=new T3.Sprite(new T3.SpriteMaterial({map:t,fog:false,depthTest:false}));s.scale.set(.85,.85,1);return s}

function label(txt,bg='#0d3038',sub=''){const c=document.createElement('canvas');c.width=512;c.height=sub?168:112;const x=c.getContext('2d');x.fillStyle=bg;x.beginPath();x.moveTo(24,0);x.lineTo(512,0);x.lineTo(488,c.height);x.lineTo(0,c.height);x.fill();x.fillStyle='#fff';x.textAlign='center';x.font='64px "Lilita One",Impact,sans-serif';x.fillText(txt,256,78,440);if(sub){x.font='600 36px Rubik,sans-serif';x.fillText(sub,256,136,430)}
 const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;const s=new T3.Sprite(new T3.SpriteMaterial({map:t,fog:false}));s.scale.set(5,5*c.height/512,1);t.anisotropy=4;let b=null;s.onBeforeRender=(q,z,cm)=>{if(s.userData.fix)return;b=b||s.scale.clone();s.getWorldPosition(_p);const k=clamp(_p.distanceTo(cm.position)/15,.55,2.3);s.scale.set(b.x*k,b.y*k,1)};return s}

// ---------- mundo ----------
function newWorld(kind,hx,hz){const W={kind,hx,hz,boxes:[],bk:new Map,g:new T3.Group,houses:[],bushes:[],chests:[],o2s:[],uses:[],breaks:[],water:[],spawns:[],slip:false,tick:[],B:new Bld};return W}
const BK=4,key=(a,b)=>a*1000+b;
function solid(W,x,y,z,w,h,d,o={}){const b={x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2,...o};W.boxes.push(b);for(let i=Math.floor(b.x0/BK);i<=Math.floor(b.x1/BK);i++)for(let j=Math.floor(b.z0/BK);j<=Math.floor(b.z1/BK);j++){const k=key(i,j);let a=W.bk.get(k);if(!a)W.bk.set(k,a=[]);a.push(b)}return b}
function hits(W,x,y,z,r,h){for(let i=Math.floor((x-r)/BK);i<=Math.floor((x+r)/BK);i++)for(let j=Math.floor((z-r)/BK);j<=Math.floor((z+r)/BK);j++){const a=W.bk.get(key(i,j));if(a)for(const b of a)if(!b.dead&&x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&y<b.y1-.001&&y+h>b.y0+.001)return b}return null}
function ray(W,ox,oy,oz,dx,dy,dz,max){let best=max,hit=null;if(dy<0){const t=-oy/dy;if(t<best&&t>0){best=t;hit={ground:1}}}
 for(const b of W.boxes){if(b.dead)continue;let a=0,z=best;const t=(o,d,lo,hi)=>{if(Math.abs(d)<1e-7)return o>=lo&&o<=hi;let p=(lo-o)/d,q=(hi-o)/d;if(p>q){const s=p;p=q;q=s}if(p>a)a=p;if(q<z)z=q;return a<=z};
  if(t(ox,dx,b.x0,b.x1)&&t(oy,dy,b.y0,b.y1)&&t(oz,dz,b.z0,b.z1)&&a<best){best=a;hit=b}}return{t:best,hit}}
function navGrid(W){const nx=W.hx*2|0,nz=W.hz*2|0,bl=new Uint8Array(nx*nz);for(const b of W.boxes)if(!b.dead&&b.y0<1.6&&b.y1>.5)for(let i=Math.max(0,Math.floor(b.x0-.35+W.hx));i<=Math.min(nx-1,Math.floor(b.x1+.35+W.hx));i++)for(let j=Math.max(0,Math.floor(b.z0-.35+W.hz));j<=Math.min(nz-1,Math.floor(b.z1+.35+W.hz));j++){const cx=i+.5-W.hx,cz=j+.5-W.hz;if(cx>b.x0-.42&&cx<b.x1+.42&&cz>b.z0-.42&&cz<b.z1+.42)bl[j*nx+i]=1}W.nav={nx,nz,bl,d:new Int16Array(nx*nz)}}
// célula livre mais próxima sem parede no meio: vale para quem está colado em uma parede
function freeCell(W,x,z,ok){const{nx,nz}=W.nav,ci=x+W.hx|0,cj=z+W.hz|0,l=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const i=ci+a,j=cj+b;if(i<0||j<0||i>=nx||j>=nz||!ok(j*nx+i))continue;const dx=i+.5-W.hx-x,dz=j+.5-W.hz-z,D=Math.hypot(dx,dz)||.01;l.push([D,i,j,dx/D,dz/D])}l.sort((a,b)=>a[0]-b[0]);for(const c of l)if(!ray(W,x,.95,z,c[3],0,c[4],c[0]).hit)return c;return null}
function flow(W,x,z){const{nx,nz,bl,d}=W.nav;d.fill(-1);let i=clamp(x+W.hx|0,0,nx-1),j=clamp(z+W.hz|0,0,nz-1);if(bl[j*nx+i]){const c=freeCell(W,x,z,k=>!bl[k]);if(c){i=c[1];j=c[2]}}const q=[j*nx+i];d[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h],a=c%nx,v=d[c]+1;if(a>0&&d[c-1]<0&&!bl[c-1]){d[c-1]=v;q.push(c-1)}if(a<nx-1&&d[c+1]<0&&!bl[c+1]){d[c+1]=v;q.push(c+1)}if(c>=nx&&d[c-nx]<0&&!bl[c-nx]){d[c-nx]=v;q.push(c-nx)}if(c<nx*(nz-1)&&d[c+nx]<0&&!bl[c+nx]){d[c+nx]=v;q.push(c+nx)}}}
function flowDir(W,x,z){const{nx,nz,d,bl}=W.nav,i=clamp(x+W.hx|0,0,nx-1),j=clamp(z+W.hz|0,0,nz-1);let bd=d[j*nx+i],bi=-1,bj;if(bd<0){const c=freeCell(W,x,z,k=>d[k]>=0);return c?[c[3],c[4]]:null}for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=i+a,v=j+b;if((!a&&!b)||u<0||v<0||u>=nx||v>=nz)continue;const c=d[v*nx+u];if(c<0||c>=bd)continue;if(a&&b&&(bl[j*nx+u]||bl[v*nx+i]))continue;bd=c;bi=u;bj=v}
 if(bi<0)return null;const dx=bi+.5-W.hx-x,dz=bj+.5-W.hz-z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]}
const free=(W,x,z,r=.6)=>Math.abs(x)<W.hx-1&&Math.abs(z)<W.hz-1&&!hits(W,x,.1,z,r,1.6);
function spot(W,x,z,s){for(let i=0;i<40;i++){const a=x+rnd(-s,s),b=z+rnd(-s,s);if(free(W,a,b))return[a,b]}return[x,z]}

function wall(W,B,ax,f,a0,a1,y0,y1,t,col){if(a1-a0<.05||y1-y0<.05)return;const c=(a0+a1)/2,l=a1-a0;if(ax==='x'){B.box(c,y0,f,l,y1-y0,t,col);solid(W,c,y0,f,l,y1-y0,t)}else{B.box(f,y0,c,t,y1-y0,l,col);solid(W,f,y0,c,t,y1-y0,l)}}
function wallHole(W,B,ax,f,a0,a1,h,t,col,oc,ow,o0,o1){wall(W,B,ax,f,a0,oc-ow/2,0,h,t,col);wall(W,B,ax,f,oc+ow/2,a1,0,h,t,col);wall(W,B,ax,f,oc-ow/2,oc+ow/2,0,o0,t,col);wall(W,B,ax,f,oc-ow/2,oc+ow/2,o1,h,t,col)}
function addCrate(W,x,z,y=0,s=1.1){const m=new T3.Group;part(m,G.box,'#c08a4b',0,s/2,0,s*.94,s*.96,s*.94);for(const a of[-1,1]){for(const b of[-1,1])part(m,G.bev,'#8a5c2e',a*s*.45,s/2,b*s*.45,s*.13,s,s*.13);for(const y of[.06,.94]){part(m,G.bev,'#9b6a37',0,s*y,a*s*.46,s,s*.13,s*.1);part(m,G.bev,'#9b6a37',a*s*.46,s*y,0,s*.1,s*.13,s)}part(m,G.box,'#9b6a37',0,s/2,a*s*.47,s*1.05,s*.1,s*.04,[0,0,.72])}bake(m,true);m.position.set(x,y,z);W.g.add(m);const b=solid(W,x,y,z,s,s,s,{hp:45,kind:'crate'});b.mesh=m;b.x=x;b.z=z;W.breaks.push(b)}
function addBarrel(W,x,z){const m=new T3.Group;part(m,G.cyl,'#d23c2c',0,.55,0,.75,1.1,.75);part(m,G.cyl,'#ffd34a',0,.6,0,.78,.22,.78);for(const y of[.06,.32,.88,1.07])part(m,G.cyl,'#8f2419',0,y,0,.8,.06,.8);bake(m,true);m.position.set(x,0,z);W.g.add(m);const b=solid(W,x,0,z,.7,1.1,.7,{hp:20,kind:'barrel'});b.mesh=m;b.x=x;b.z=z;W.breaks.push(b)}
function addChest(W,x,z,lock=false,y=0,ry=0){const m=new T3.Group,c=lock?'#e0a51f':'#9a5b2c',d=lock?'#fff0a8':'#e0b24a';part(m,G.bev,c,0,.28,0,1,.56,.66);for(const s of[-1,1])part(m,G.bev,d,s*.42,.28,0,.1,.6,.7);part(m,G.box,d,0,.3,0,.12,.6,.7);const lid=new T3.Group;bake(m,true);lid.position.set(0,.56,.33);for(const s of[-1,1])part(lid,G.bev,d,s*.42,.13,-.33,.1,.3,.74);part(lid,G.bev,c,0,.13,-.33,1.04,.26,.7);part(lid,G.box,d,0,.13,-.33,.14,.28,.74);part(lid,G.box,'#3a2a1a',0,0,-.7,.18,.2,.06);bake(lid);m.add(lid);m.position.set(x,y,z);m.rotation.y=ry;W.g.add(m);solid(W,x,y,z,.9,.6,.8);W.chests.push({x,y,z,lock,lid,open:false})}

function frame(B,ax,f,c,ow,y0,y1,col){const b=(a,y,l,h)=>ax==='x'?B.box(a,y,f,l,h,.42,col):B.box(f,y,a,.42,h,l,col);for(const s of[-1,1])b(c+s*(ow/2+.06),y0,.14,y1-y0+.1);b(c,y1,ow+.3,.15);if(y0>0)b(c,y0-.12,ow+.4,.13)}
function house(W,cx,cz,bm,o={}){const B=W.B,big=o.big,w=big?rnd(14.5,16):rnd(9,10.4),d=big?rnd(10,11.2):rnd(8.8,10),h=4,t=.3,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,door=o.door??(big?RND()*2|0:RND()*4|0),col=bm.wall,fr=shade(bm.roof,.75);
 const seg=(isD,ax,f,a0,a1)=>{let c=(a0+a1)/2;if(isD){c+=rnd(-.5,.5);wallHole(W,B,ax,f,a0,a1,h,t,col,c,2.7,0,3.2);frame(B,ax,f,c,2.7,0,3.2,fr);const s=ax==='x'?Math.sign(f-cz):Math.sign(f-cx);if(ax==='x')B.add(G.box,c,3.6,f+s*.6,3.2,.08,1.3,bm.c||fr,s*.25);else B.add(G.box,f+s*.6,3.6,c,1.3,.08,3.2,bm.c||fr,0,0,-s*.25)}else{wallHole(W,B,ax,f,a0,a1,h,t,col,c,2.2,1.1,2.5);frame(B,ax,f,c,2.2,1.1,2.5,fr)}};
 const side=(i,ax,f,a0,a1)=>{if(big&&ax==='x'){const c=(a0+a1)/2;seg(i===door,ax,f,a0,c);seg(i!==door,ax,f,c,a1)}else seg(i===door&&!big,ax,f,a0,a1)};
 side(0,'x',z1,x0,x1);side(1,'x',z0,x0,x1);side(2,'z',x0,z0,z1);side(3,'z',x1,z0,z1);
 if(big)wallHole(W,B,'z',cx,z0,z1,h,.25,col,cz,2.7,0,3.2);
 for(let i=0;i<w-.4;i++)B.box(x0+.5+i,0,cz,.94,.07,d-.3,i%2?'#8d6a48':'#81603f');B.box(big?cx-w/4:cx,.07,cz,big?3.6:3,.03,2.4,pick(['#b8483a','#2f7f86','#d8a23c','#6a5a9a']));
 for(const a of[x0,x1])for(const b of[z0,z1])B.box(a,0,b,.46,h+.02,.46,fr);B.box(cx,-.09,cz,w+.7,.12,d+.7,shade(bm.rock,.9));
 const R=new Bld;if(bm.id==='deserto'){R.box(cx,h,cz,w+.3,.22,d+.3,bm.roof);for(const s of[-1,1]){R.box(cx,h+.2,cz+s*d/2,w+.4,.32,.26,bm.wall);R.box(cx+s*w/2,h+.2,cz,.26,.32,d,bm.wall);for(let i=0;i<4;i++)R.add(G.cyl,cx-w/2+w*(i+.5)/4,h-.12,cz+s*(d/2+.2),.16,.5,.16,'#7a5230',Math.PI/2)}R.add(G.cyl,cx-w*.28,h+.8,cz+d*.25,1.1,1.1,1.1,bm.roof)}
 else{R.box(cx,h,cz,w+1,.24,d+1,bm.roof);if(bm.id==='neve')for(let i=0;i<7;i++)R.add(G.cone,cx+rnd(-w/2,w/2),h-.12,cz+pick([-1,1])*(d/2+.45),.14,.5,.14,'#cfe6f7',Math.PI);R.box(cx+w*.25,h+.2,cz-d*.25,.7,1,.7,bm.rock);R.box(cx+w*.25,h+1.2,cz-d*.25,.9,.16,.9,shade(bm.rock,.7));R.box(cx,h+.24,cz,w*.7,.18,d*.7,shade(bm.roof,.92))}
 const roof=R.mesh();W.g.add(roof);solid(W,cx,h,cz,w+.3,.22,d+.3,{roof:1});W.houses.push({x0,x1,z0,z1,roof});
 const cs=[[x0+1.1,z0+1.1],[x1-1.1,z0+1.1],[x0+1.1,z1-1.1],[x1-1.1,z1-1.1]];shuffle(cs);
 const table=([tx,tz])=>{B.box(tx,.75,tz,1.5,.1,.9,'#a87442');for(const s of[-1,1])B.box(tx+s*.6,0,tz,.12,.75,.7,'#7a5230');B.add(G.cyl,tx+.3,.95,tz,.16,.26,.16,'#d8e6e8');B.box(tx-.35,.85,tz,.4,.08,.3,'#c5372c');solid(W,tx,0,tz,1.5,.85,.9)},shelf=([tx,tz])=>{B.box(tx,0,tz,1.3,.1,.5,'#6f4a2c');for(const s of[-1,1])B.box(tx+s*.62,0,tz,.08,2,.5,'#6f4a2c');for(const y of[.6,1.2,1.8]){B.box(tx,y,tz,1.3,.07,.5,'#8d6238');for(let i=0;i<4;i++)if(RND()<.75)B.box(tx-.42+i*.28,y+.07,tz,.17,rnd(.18,.36),.28,pick(['#c5372c','#2f7f86','#e2b23a','#e9e1cf','#5f8a3c']))}solid(W,tx,0,tz,1.3,2,.5)},bed=([tx,tz])=>{B.box(tx,0,tz,1.1,.35,1.7,'#7a5230');B.box(tx,.35,tz,1.05,.18,1.6,'#e9e1cf');B.box(tx,.4,tz+.3,1.08,.16,1,pick(['#2f7f86','#b8483a']));B.box(tx,.52,tz-.6,.7,.12,.35,'#ffffff');solid(W,tx,0,tz,1.1,.55,1.7)};
 if(o.chest!==false){addChest(W,cs[0][0],cs[0][1],RND()<.25);if(big)addChest(W,cs[3][0],cs[3][1],true)}else table(cs[0]);
 pick([table,shelf])(cs[1]);(RND()<.5?bed:shelf)(cs[2]);if(!big&&RND()<.4)addCrate(W,cs[3][0],cs[3][1]);
 if(o.deco)return;W.spawns.push([cx-(big?w/4:0),cz]);if(big)W.spawns.push([cx+w/4,cz]);
 if(!big&&RND()<.45){const px=x1+1.3;if(free(W,px,cz,.5)&&door!==3){addCrate(W,px,cz-1.2,0);addCrate(W,px,cz,0);addCrate(W,px,cz,1.1);(W.pick0=W.pick0||[]).push([cx,h+.25,cz])}}}
function clouds(W,R){const b=new Bld(false);for(let i=0;i<16;i++){const a=rnd(6.28),r=rnd(50,R),x=Math.cos(a)*r,z=Math.sin(a)*r,y=rnd(46,70),s=rnd(5,10);for(let k=0;k<4;k++)b.add(G.ball,x+(k-1.5)*s*.75,y+rnd(-.6,.6),z+rnd(-2,2),s*rnd(1,1.6),s*rnd(.45,.7),s*rnd(.9,1.3),'#ffffff')}const m=b.mesh(false,CLOUD);m.receiveShadow=false;W.g.add(m);W.tick.push(t=>m.rotation.y=t*.004)}

function ground(W,bm,H){const g=flat(new T3.PlaneGeometry(H*2+110,H*2+110,64,64)).clone(),p=g.attributes.position,c=[];const a=new T3.Color(bm.ground),b=new T3.Color(bm.ground2),n=(x,y)=>Math.sin(x*.21)*Math.cos(y*.17)+Math.sin(x*.07+y*.09);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),o=Math.max(0,Math.max(Math.abs(x),Math.abs(y))-H-1);p.setZ(i,o>0?Math.min(o*.3,7)*(.7+.4*n(x,y)):0)}
 for(let i=0;i<p.count;i+=3){const k=clamp(.5+n(p.getX(i),p.getY(i))*.3+rnd(-.15,.15),0,1);_col.copy(a).lerp(b,k);for(let j=0;j<3;j++)c.push(_col.r,_col.g,_col.b)}
 g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T3.Mesh(g,VC);m.rotation.x=-Math.PI/2;m.receiveShadow=true;W.g.add(m)}
function deco(W,bm,x,z,out){const B=W.B,s=out?rnd(1.6,3.4):rnd(.9,1.4);
 if(bm.id==='deserto'){if(RND()<.5){B.add(G.cyl,x,1.3*s,z,.55*s,2.6*s,.55*s,'#5f9152');B.add(G.cyl,x+.55*s,1.5*s,z,.3*s,1.1*s,.3*s,'#6ba05c');B.add(G.cyl,x+.35*s,1.05*s,z,.3*s,.6*s,.3*s,'#6ba05c',0,0,1.57);B.add(G.cyl,x-.5*s,1.9*s,z,.28*s,.9*s,.28*s,'#6ba05c');if(!out)solid(W,x,0,z,.6*s,2.6*s,.6*s);return}}
 if(bm.id==='selva'){if(RND()<.75){B.add(G.cyl,x,1.6*s,z,.35*s,3.2*s,.35*s,'#7b5534');for(let i=0;i<4;i++)B.add(G.rock,x+rnd(-.8,.8)*s,(3.2+rnd(.9))*s,z+rnd(-.8,.8)*s,2*s,1.4*s,2*s,pick(['#3f7d3a','#4f9343','#2f6b38']),0,rnd(3));if(!out)solid(W,x,0,z,.4*s,3*s,.4*s);return}}
 if(bm.id==='neve'){if(RND()<.75){B.add(G.cyl,x,.5*s,z,.35*s,1*s,.35*s,'#6b4a33');for(let i=0;i<3;i++){B.add(G.cone,x,(1.4+i*.85)*s,z,(2.3-i*.6)*s,1.4*s,(2.3-i*.6)*s,'#2f6a60',0,i);B.add(G.cone,x,(1.72+i*.85)*s,z,(1.5-i*.4)*s,.8*s,(1.5-i*.4)*s,'#f7fbff',0,i+.3)}if(!out)solid(W,x,0,z,.45*s,3*s,.45*s);return}}
 const h=rnd(1.2,2)*s,w=rnd(1.6,2.6)*s;B.add(G.rock,x,h*.35,z,w,h*1.3,w,bm.rock,rnd(.3),rnd(6),rnd(.3),.12);if(!out)solid(W,x,0,z,w*.68,h*.85,w*.68)}

function genOutdoor(n,bm){const N=6,H=67,W=newWorld(bm.id,H,H),B=W.B;ground(W,bm,H);clouds(W,170);const cs=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)cs.push([i,j]);const C=k=>-55+k*22;
 const sc=1+(RND()*4|0),bc=1+(RND()*4|0);W.start=[C(sc),C(5)+5];W.boss=[C(bc),C(0)];
 // estrada do começo até o chefe
 const rd=shade(bm.ground2,.86),mid=C(2+(RND()*2|0))+11;const R=(x,z,w,d)=>B.box(x,-.06,z,w,.1,d,rd);R(C(sc),(C(5)+5+mid)/2,3.6,C(5)+5-mid+3.6);R(C(bc),(C(0)+mid)/2,3.6,mid-C(0)+3.6);if(sc!==bc)R((C(sc)+C(bc))/2,mid,Math.abs(C(sc)-C(bc))+3.6,3.55);
 const rest=cs.filter(c=>!(c[0]===sc&&c[1]===5)&&!(c[0]===bc&&c[1]===0));shuffle(rest);
 for(const[a,b]of[[-7,-6],[7,-6],[-7,6],[7,6]]){B.box(W.boss[0]+a,0,W.boss[1]+b,1.6,3.4,1.6,bm.wall);B.box(W.boss[0]+a,3.4,W.boss[1]+b,2,.35,2,bm.roof);solid(W,W.boss[0]+a,0,W.boss[1]+b,1.6,3.7,1.6)}
 rest.forEach(([i,j],q)=>{const x=C(i)+rnd(-1.5,1.5),z=C(j)+rnd(-1.5,1.5);if(q<3)house(W,x,z,bm,{big:1});else if(q<13)house(W,x,z,bm,{chest:q<8});else{W.spawns.push([x,z]);
  const a=RND()<.5;for(const s of[-1,1]){const px=x+(a?s*3.4:s*2.2),pz=z+(a?s*2.2:s*3.4);B.box(px,0,pz,a?3.4:.7,1.05,a?.7:3.4,bm.wall);B.box(px,1.05,pz,a?3.6:.9,.12,a?.9:3.6,shade(bm.wall,.8));solid(W,px,0,pz,a?3.4:.7,1.15,a?.7:3.4)}
  for(let k=0;k<4;k++){const a=x+rnd(-8,8),b=z+rnd(-8,8);if(free(W,a,b,1.6))deco(W,bm,a,b)}
  if(q===14||q===20||q===26)addChest(W,x,z,q===26)}});
 for(let i=0;i<80;i++){const x=rnd(-H+3,H-3),z=rnd(-H+3,H-3);if(free(W,x,z,1.8)&&Math.hypot(x-W.start[0],z-W.start[1])>6&&Math.hypot(x-W.boss[0],z-W.boss[1])>9){const r=RND();r<.17?addBarrel(W,x,z):r<.36?addCrate(W,x,z):deco(W,bm,x,z)}}
 if(bm.id==='selva')for(let i=0;i<55;i++){const x=rnd(-H+4,H-4),z=rnd(-H+4,H-4);if(!free(W,x,z,1.3))continue;for(let k=0;k<7;k++)B.add(G.tuft,x+rnd(-1.1,1.1),.75,z+rnd(-1.1,1.1),.9,rnd(1.4,2),.9,pick(['#7fb04a','#8fbf52','#6a9c40']),rnd(-.25,.25),rnd(3),rnd(-.25,.25));W.bushes.push([x,z,1.7])}
 // vegetação rasteira e pedrinhas
 const tc={deserto:['#c9a24f','#b98d44'],selva:['#83b34c','#97c455','#5f9440'],neve:['#ffffff','#cddcea']}[bm.id];for(let i=0;i<1300;i++){const x=rnd(-H-8,H+8),z=rnd(-H-8,H+8);if(Math.max(Math.abs(x),Math.abs(z))<H&&(hits(W,x,.05,z,.3,.4)||W.houses.some(h=>x>h.x0-.5&&x<h.x1+.5&&z>h.z0-.5&&z<h.z1+.5)))continue;const r=RND();if(r<.12)B.add(G.rock,x,.06,z,rnd(.2,.5),rnd(.15,.35),rnd(.2,.5),bm.rock,0,i);else if(bm.id!=='deserto'||r<.55)for(let k=0;k<(bm.id==='selva'?3:1);k++)B.add(G.tuft,x+rnd(-.2,.2),.14,z+rnd(-.2,.2),rnd(.1,.2),rnd(.25,.5),rnd(.1,.2),pick(tc),rnd(-.3,.3),rnd(3),rnd(-.3,.3))}
 for(let i=0;i<120;i++){const s=pick([0,1,2,3]),a=rnd(-H-18,H+18),r=H+rnd(3,22),x=s<2?a:(s===2?r:-r),z=s<2?(s?r:-r):a;deco(W,bm,x,z,true)}
 for(let i=0;i<18;i++){const a=i/18*6.28,q=H*1.42+34;B.add(G.cone,Math.cos(a)*q,8,Math.sin(a)*q,rnd(40,66),rnd(26,52),rnd(40,66),bm.id==='selva'?'#5d8f63':bm.rock,0,rnd(3))}
 W.slip=bm.id==='neve';return W}

function stairs(W,x,z,dx,dz,n,w,col){for(let i=0;i<n;i++){const h=.42*(i+1),a=x+dx*i*.62,b=z+dz*i*.62;W.B.box(a,0,b,dx?.62:w,h,dz?.62:w,i%2?col:shade(col,.85));solid(W,a,0,b,dx?.62:w,h,dz?.62:w)}}
function genSub(n,bm){const rooms=11,L=17,hx=12,hz=rooms*L/2,W=newWorld('sub',hx+.5,hz+.5),B=W.B,h=6,Y='#c7a13b';
 for(let i=0;i<hx*2;i+=2)for(let j=0;j<rooms*L/2;j++)B.box(-hx+1+i,-.1,-hz+j*2+1,1.95,.1,1.95,(i/2+j)%5?bm.ground:bm.ground2);
 for(const s of[-1,1]){B.box(s*(hx+.2),0,0,.4,h,hz*2,bm.wall);solid(W,s*(hx+.2),0,0,.4,h,hz*2+1);B.box(0,0,s*(hz+.2),hx*2+1,h,.4,bm.wall);solid(W,0,0,s*(hz+.2),hx*2+1,h,.4);B.box(s*(hx-.1),5.1,0,.25,.25,hz*2,Y);B.box(s*(hx-.15),.1,0,.3,.5,hz*2,'#48707a')}
 const C=new Bld;C.box(0,h,0,hx*2+1,.2,hz*2,'#3f646d');for(let i=0;i<=rooms*2;i++)C.box(0,h-.25,-hz+i*L/2,hx*2,.28,.45,Y);W.ceil=C.mesh(false);W.g.add(W.ceil);solid(W,0,h,0,hx*2+1,.3,hz*2,{roof:1});
 W.start=[0,hz-4];W.boss=[0,-hz+8];
 for(let k=0;k<rooms;k++){const zc=hz-L/2-k*L;
  for(const s of[-1,1])for(const q of[-5,5]){B.add(G.torus,s*(hx-.05),2.3,zc+q,.9,.9,.9,Y,0,Math.PI/2);for(let u=0;u<8;u++)B.add(G.ball,s*(hx-.16),2.3+Math.sin(u*.785)*.9,zc+q+Math.cos(u*.785)*.9,.1,.1,.1,'#f1dc96');const d=new T3.Mesh(G.disc,glow('#5fe0f0'));d.position.set(s*(hx-.07),2.3,zc+q);d.rotation.y=-s*Math.PI/2;d.scale.set(.86,.86,1);W.g.add(d)}
  for(const q of[-4,4])part(W.g,G.box,glow('#eafcff'),q,h-.32,zc,3,.06,.4).castShadow=false;for(const s of[-1,1]){for(let u=0;u<3;u++)B.add(G.cyl,s*(hx-.4-u*.24),5.5-u*.12,zc,.15,L,.15,['#b5533c',Y,'#7f9aa0'][u],Math.PI/2);B.box(s*(hx-.14),.9,zc,.12,.8,1.3,'#2b464e');B.box(s*(hx-.2),1.25,zc-.3,.06,.14,.14,pick(['#ff6a55','#54e0c0','#ffcc4a']));B.add(G.torus,s*(hx-.25),1.1,zc+2,.35,.35,.5,'#c5372c',0,Math.PI/2)}
  if(k<rooms-1){const zb=zc-L/2,ox=rnd(-7,7);wallHole(W,B,'x',zb,-hx,hx,h,.4,bm.wall,ox,3.2,0,3.4);for(const s of[-1,1])B.box(ox+s*1.68,0,zb,.2,3.4,.6,Y);B.box(ox,3.4,zb,3.6,.2,.6,Y)}
  if(k>0&&k<rooms-1){const s=k%2?1:-1,duct=k%3===2,x0=s>0?5.5:-hx,x1=s>0?hx:-5.5;
   // cabine lateral
   wallHole(W,B,'z',s*5.5,zc-3.4,zc+3.4,3.6,.25,bm.roof,zc,duct?1.6:2.7,0,duct?1.25:3.2);wall(W,B,'x',zc-3.4,x0,x1,0,3.6,.25,bm.roof);wall(W,B,'x',zc+3.4,x0,x1,0,3.6,.25,bm.roof);
   // o teto da cabine é uma passarela: sobe pela escada, tem baú em cima de algumas
   B.box((x0+x1)/2,3.6,zc,Math.abs(x1-x0)+.3,.2,7,'#48707a');solid(W,(x0+x1)/2,3.6,zc,Math.abs(x1-x0)+.3,.2,7);const sx=s*4.6;stairs(W,sx,zc+7.2,0,-.92,9,1.7,'#5f8b91');B.box(s*5.4,3.8,zc-1.6,.08,.9,3.6,Y);
   if(k%2===0)addChest(W,s*10.6,zc-1.5,false,3.8);else for(let q=0;q<2;q++)addCrate(W,s*(8+q*2),zc-1.6,3.8);
   addChest(W,s*10.8,zc-2.2,duct);B.box(s*11,.5,zc+1.9,1.3,.2,2.3,'#d8dfe0');solid(W,s*11,0,zc+1.9,1.3,.7,2.3);
   for(let q=0;q<4;q++){const x=-s*rnd(1,10),z=zc+rnd(-6,6);if(free(W,x,z,1.2))q%2?addCrate(W,x,z):(B.add(G.cyl,x,1.2,z,1.5,2.4,1.5,'#d0862f'),B.add(G.cyl,x,1.5,z,1.56,.24,1.56,'#f3e2b0'),solid(W,x,0,z,1.35,2.4,1.35))}
   if(k%3===1){B.box(-s*8.5,0,zc,4,1.1,.9,'#48707a');solid(W,-s*8.5,0,zc,4,1.1,.9)}if(k%4===3)addBarrel(W,-s*4,zc+3);
   W.spawns.push([-s*6,zc-2],[-s*4,zc+5],[0,zc-6]);if(!duct)W.spawns.push([s*8.5,zc]);
   if(k%2===0){const w=new T3.Mesh(new T3.PlaneGeometry(hx*2,L-.5),new T3.MeshLambertMaterial({color:'#35c3d8',transparent:true,opacity:.5}));w.rotation.x=-Math.PI/2;w.position.set(0,.4,zc);W.g.add(w);W.water.push([zc-L/2,zc+L/2,w])}
   else{const m=new T3.Group;part(m,G.cyl,'#48d6ea',0,.7,0,.5,1.3,.5);part(m,G.cyl,'#ffffff',0,1.42,0,.2,.2,.2);bake(m);m.position.set(-s*11.3,0,zc+5);W.g.add(m);solid(W,-s*11.3,0,zc+5,.5,1.4,.5);W.o2s.push({x:-s*11.3,z:zc+5,m})}}
  else if(k===0){addCrate(W,-8,zc-4);addCrate(W,-8,zc-4,1.1);addBarrel(W,8.5,zc-5)}
  else{for(const s of[-1,1]){B.box(s*7,0,zc+2,3,1.1,.9,'#48707a');solid(W,s*7,0,zc+2,3,1.1,.9)}B.box(0,0,-hz+1,8,1.3,1.2,'#2b464e');for(let i=0;i<7;i++)part(W.g,G.box,glow(pick(['#ffcc4a','#54e0c0','#ff6a55'])),-3+i,1.34,-hz+1,.4,.06,.4)}}
 W.o2=100;return W}

function portal(W,x,z,col,txt,sub,ry=0){const g=new T3.Group;g.position.set(x,0,z);g.rotation.y=ry;for(const s of[-1,1]){part(g,G.box,'#e9e1cf',s*1.5,1.5,0,.6,3,.7);part(g,G.box,col,s*1.5,.25,0,.8,.5,.9)}part(g,G.box,'#e9e1cf',0,3.2,0,4,.6,.8);part(g,G.box,col,0,3.6,0,3.2,.25,.7);const p=new T3.Mesh(new T3.PlaneGeometry(2.5,2.9),glow(col,.75));p.position.y=1.5;g.add(p);W.tick.push(t=>{p.scale.x=1+Math.sin(t*3)*.03});if(txt){const l=label(txt,'#0d3038',sub);l.position.y=5;g.add(l)}W.g.add(g);return g}

function genLobby(){const RZ=74,W=newWorld('lobby',RZ,RZ+20),B=W.B,bm={id:'lobby',wall:'#f1e2c0',roof:'#d8613c',rock:'#b8a88d',c:'#2f9aa0'};W.rad=RZ-3;clouds(W,220);
 B.add(G.cyl,0,-2.52,0,2,5,2,'#8fbf5c');const isl=new T3.Mesh(flat(new T3.CylinderGeometry(RZ+1,RZ-7,5,48)),mat('#86b957'));isl.position.y=-2.5;isl.receiveShadow=true;W.g.add(isl);const bch=new T3.Mesh(flat(new T3.CylinderGeometry(RZ+7,RZ+12,1.6,48)),mat('#efd9a3'));bch.position.y=-2.6;bch.receiveShadow=true;W.g.add(bch);
 const disc=(r,y,c)=>{const m=new T3.Mesh(flat(new T3.CylinderGeometry(r,r,.06,40)),mat(c));m.position.y=y;m.receiveShadow=true;W.g.add(m)};disc(17,.01,'#dcc387');disc(15.6,.035,'#efd9a3');disc(8,.06,'#e0c281');
 const seaM=new T3.MeshPhongMaterial({color:'#25a0b4',specular:'#cfefff',shininess:70,flatShading:true}),sT={value:0};seaM.onBeforeCompile=s=>{s.uniforms.uT=sT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.z+=sin(position.x*.13+uT)*.5+cos(position.y*.17+uT*.8)*.5+sin((position.x+position.y)*.3+uT*1.6)*.16;')};const sea=new T3.Mesh(new T3.PlaneGeometry(620,620,90,90),seaM);sea.rotation.x=-Math.PI/2;sea.position.y=-3.1;W.g.add(sea);W.tick.push(t=>sT.value=t);
 for(let i=0;i<14;i++){const a=i/14*6.28+.3;B.add(G.cone,Math.cos(a)*190,2,Math.sin(a)*190,rnd(32,60),rnd(22,46),rnd(32,60),pick(['#7fae8a','#d9b06a','#a8c4d8']),0,i)}
 // fonte com cristal
 B.add(G.cyl,0,.35,0,6,.7,6,'#e9e1cf');B.add(G.cyl,0,.74,0,5.1,.06,5.1,'#46c2d3');B.add(G.cyl,0,.8,0,2.2,1.2,2.2,'#d9ceb4');B.add(G.cyl,0,1.42,0,2.9,.2,2.9,'#e9e1cf');B.box(0,1.5,0,1,1.8,1,'#d9ceb4');solid(W,0,0,0,4.4,.7,5.8);solid(W,0,0,0,5.8,.7,4.4);solid(W,0,0,0,2,3.3,2);const cr=part(W.g,G.rock,'#ff6a3d',0,4.6,0,1.9,2.8,1.9);W.tick.push(t=>{cr.rotation.y=t*.6;cr.position.y=4.6+Math.sin(t*1.3)*.18});
 const path=(x,z,s=16)=>{const l=Math.hypot(x,z),m=(l+s)/2;B.box(x/l*m,-.05,z/l*m,3.4,.1,l-s,'#e3cb92',Math.atan2(x,z))};
 BIOMES.forEach((b,i)=>{const a=-1.02+i*.68,x=Math.sin(a)*36,z=-Math.cos(a)*36;let n=0;for(let p=1;p<=S.max;p++)if((p-1)%4===i)n=p;path(x,z);portal(W,x,z,n?b.c:'#8b979a',b.n,n?'Fase '+n:'Bloqueado',-a);B.add(G.cyl,x,.04,z,7,.1,7,'#d9ceb4');W.uses.push({x:x-Math.sin(a)*.8,z:z+Math.cos(a)*.8,r:3,t:n?'Entrar: '+b.n+', fase '+n:'Vença a fase '+i+' para abrir',go:n?'fase':'',n})});
 const stall=(x,z,ry,col,t,npc,go)=>{path(x,z);const g=new T3.Group;g.position.set(x,0,z);g.rotation.y=ry;part(g,G.bev,'#a87442',0,.55,0,5,1.1,1);for(let i=0;i<5;i++)part(g,G.box,i%2?'#96653a':'#b67f4c',-2+i,.55,-.51,.94,.96,.04);part(g,G.bev,'#c98f55',0,1.14,0,5.3,.14,1.3);for(const s of[-1,1])for(const q of[0,2.2])part(g,G.bev,'#7a5230',s*2.5,1.7,q-.2,.2,3.4,.2);for(let i=0;i<8;i++)part(g,G.box,i%2?'#fff6e4':col,-2.45+i*.7,3.5,.7,.7,.12,3.3,[.16,0,0]);part(g,G.bev,'#8a5c2e',0,1.2,2.2,5,2.4,.12);bake(g,true);const c=buildChar(npc);c.position.set(0,0,1.2);g.add(c);W.tick.push(t=>animChar(c,0,.016,false,Math.sin(t*1.5)*.08));
  const l=label(t);l.position.y=4.9;g.add(l);W.g.add(g);const h=Math.abs(Math.cos(ry))>.7;solid(W,x+Math.sin(ry)*.8,0,z+Math.cos(ry)*.8,h?5.2:3,1.3,h?3:5.2);W.uses.push({x:x-Math.sin(ry)*1.7,z:z-Math.cos(ry)*1.7,r:3,t:'Abrir '+t.toLowerCase(),go});return g};
 const N=(s,h,sh,d,hat)=>({skin:SKINS[s],hair:h,hcol:HCOL[1],hat,shirt:sh,pants:'#3b3430',det:d,bag:0});
 const ar=stall(-28,4,-Math.PI/2,'#d8482f','Inventário',N(3,'careca','#d8482f','#f1c550','nenhum'),'inv');['akm','doze','winchester'].forEach((k,i)=>{const q=buildGun(k,2);q.position.set(-1.5+i*1.5,1.28,0);q.rotation.set(0,.5,Math.PI/2);ar.add(q)});['espada','machado','martelo'].forEach((k,i)=>{const q=buildGun(k,1);q.position.set(-1.5+i*1.5,1.7,2.08);ar.add(q)});
 stall(28,4,Math.PI/2,'#1a8a94','Loja',N(1,'longo','#1a8a94','#ffffff','bone'),'loja');
 stall(-16,29,0,'#e8a02c','Vestiário',N(4,'moicano','#e8a02c','#3b3430','nenhum'),'vest');
 stall(16,29,0,'#5f8f3e','Treinamento',N(2,'curto','#5f8f3e','#f1c550','capacete'),'treino');
 for(const[x,z,d]of[[-34,19,3],[34,19,2],[-39,-6,3],[39,-6,2],[-30,46,3],[30,46,2],[-52,-22,3],[52,-22,2],[-14,52,3],[14,52,2]])house(W,x,z,bm,{chest:false,deco:1,door:d});
 // píer, barcos, postes, bancos
 for(let i=0;i<17;i++)B.box(0,-.16,RZ-2+i*1.05,3.4,.18,.95,i%2?'#a87442':'#96653a');for(let i=0;i<5;i++)for(const s of[-1,1])B.add(G.cyl,s*1.7,-1.6,RZ+i*3.6,.3,4.4,.3,'#7a5230');path(0,RZ-2,16);
 // pesca no fim do píer
 W.pier=RZ+14;const bob=new T3.Group;part(bob,G.ball,'#ff4a3a',0,.12,0,.34,.34,.34);part(bob,G.ball,'#ffffff',0,-.04,0,.35,.26,.35);bob.position.set(0,-2.4,RZ+18);bob.visible=false;W.g.add(bob);W.bob=bob;const fl=label('Pesca','#1a8a94');fl.position.set(0,3.4,RZ+13);W.g.add(fl);B.box(1.3,.02,RZ+13.2,.7,.5,.5,'#8a5c2e');W.uses.push({x:0,z:RZ+13,r:2.6,t:'Pescar',go:'fish'});
 // torre de escalada
 const TX=57,TZ=13;path(TX-6,TZ-1);B.box(TX,0,TZ,3.4,14.6,3.4,'#d9ceb4');for(let y=2;y<14;y+=3)B.box(TX,y,TZ,3.7,.4,3.7,'#d8613c');solid(W,TX,0,TZ,3.4,14.6,3.4);W.park=[];
 for(let i=0;i<17;i++){const a=Math.PI+.25+i*.6,x=TX+Math.cos(a)*7,z=TZ+Math.sin(a)*7,y=.35+i*.8,s=i%5===4?2.6:1.9;B.box(x,y,z,s,.35,s,['#ff6a3d','#2f9aa0','#ffc02e'][i%3]);B.add(G.cyl,x,y/2,z,.18,y,.18,'#7a5230');solid(W,x,y,z,s,.35,s);W.park.push([x,y+.35,z])}
 {const a=Math.PI+.25+16*.6,x=TX+Math.cos(a)*3.6,z=TZ+Math.sin(a)*3.6;B.box(x,13.75,z,2.8,.35,2.8,'#e9e1cf');solid(W,x,13.75,z,2.8,.35,2.8);B.box(TX,14.6,TZ,4.4,.3,4.4,'#e9e1cf');solid(W,TX,14.6,TZ,4.4,.3,4.4);W.park.push([x,14.1,z],[TX,14.9,TZ]);part(W.g,G.cyl,'#7a5230',TX,16.5,TZ,.12,3.4,.12);part(W.g,G.box,'#ff6a3d',TX+.75,17.6,TZ,1.4,.9,.06)}
 const pl=label('Escalada','#2f9aa0',S.park?'Recorde: '+S.park.toFixed(1)+'s':'Suba até a bandeira');pl.position.set(TX-9,4.2,TZ-1);W.g.add(pl);B.add(G.cyl,W.park[0][0]-2.6,.05,W.park[0][2],3,.1,3,'#ffc02e');W.pad=[W.park[0][0]-2.6,W.park[0][2]];
 // arena
 const AX=-57,AZ=13;path(AX+4,AZ-1);for(let i=0;i<20;i++){const a=i/20*6.283;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.38)continue;const x=AX+Math.cos(a)*9.5,z=AZ+Math.sin(a)*9.5;B.box(x,0,z,1,5.2,3.05,i%2?'#e3cfa2':'#d6bf8e',-a);B.box(x,5.2,z,1.3,.5,3.1,'#c5492e',-a);solid(W,x,0,z,2,5.6,2)}portal(W,AX,AZ,'#e0413a','Arena',S.arena?'Recorde: onda '+S.arena:'Ondas sem fim',Math.PI/2);W.uses.push({x:AX+1.2,z:AZ,r:3,t:'Entrar na arena',go:'arena'});
 // cristais escondidos: os mesmos lugares, renovam todo dia
 W.crys=[[-39,-6,4.6],[39,-6,4.6],[0,-52,.9],[-60,-14,.9],[62,-8,.9],[-46,44,.9],[46,46,.9],[TX,TZ,16],[0,RZ+9,.9],[-22,-34,.9],[23,-34,.9],[-34,19,4.6]].map(([x,z,y],i)=>({x,z,y,i,m:null}));const got=daily('cr').ids;for(const c of W.crys){if(got.includes(c.i))continue;const m=new T3.Group;part(m,G.rock,'#7a5cff',0,0,0,.55,.95,.55);part(m,G.rock,glow('#c9b8ff',.35),0,0,0,.95,1.4,.95).castShadow=false;m.position.set(c.x,c.y,c.z);W.g.add(m);c.m=m;W.tick.push(t=>{m.rotation.y=t*1.5;m.position.y=c.y+Math.sin(t*2+c.i)*.12})}
 for(const x of[-37.4,37.4]){const s=Math.sign(x);for(let i=0;i<3;i++){const cx=x+s*(-4.6),cz=-6+1.3-i*1.2;for(let k=0;k<=i;k++)addCrate(W,cx-s*1.4,cz,k*1.1)}}for(let i=0;i<3;i++)for(let k=0;k<=i;k++)addCrate(W,-27.4,20.3-i*1.2,k*1.1);
 for(const[x,z,c]of[[6,RZ+12,'#d8482f'],[-7,RZ+9,'#1a8a94']]){const b=new T3.Group;part(b,G.bev,c,0,.4,0,2.4,1,5);part(b,G.bev,'#fff6e4',0,.95,0,2.6,.16,5.2);part(b,G.bev,'#fff6e4',0,1.7,.6,1.5,1.4,1.6);part(b,G.box,'#7fe3f2',0,1.9,-.22,1.2,.6,.06);part(b,G.cyl,'#7a5230',0,3,-1,.12,3.4,.12);bake(b);b.position.set(x,-2.9,z);W.g.add(b);W.tick.push(t=>{b.position.y=-2.8+Math.sin(t+x)*.2;b.rotation.z=Math.sin(t*.8+x)*.05})}
 for(let i=0;i<12;i++){const a=i/12*6.28+.26,x=Math.cos(a)*18.4,z=Math.sin(a)*18.4;B.box(x,0,z,.4,.3,.4,'#5a6468');B.add(G.cyl,x,1.7,z,.14,3.2,.14,'#3a4549');const m=part(W.g,G.ball,glow('#ffe9a8'),x,3.45,z,.46,.46,.46);m.castShadow=false;solid(W,x,0,z,.35,3,.35);if(i%2){const q=a+.26,u=Math.cos(q)*15,v=Math.sin(q)*15;B.box(u,.4,v,2,.12,.6,'#a87442',-q+Math.PI/2);B.box(u,0,v,1.6,.4,.3,'#5a6468',-q+Math.PI/2)}}
 const clear=(x,z,r)=>!hits(W,x,.1,z,r,2)&&!W.uses.some(u=>Math.hypot(u.x-x,u.z-z)<6);
 for(let i=0;i<190;i++){const a=rnd(6.28),r=rnd(22,RZ-3),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!clear(x,z,1.2)||(Math.abs(x)<3&&z>0)||Math.hypot(x-57,z-13)<14||Math.hypot(x+57,z-13)<12||W.crys.some(c=>Math.hypot(c.x-x,c.z-z)<2.5))continue;const s=rnd(.9,1.5);if(i%4<2&&r>30){B.add(G.cyl,x,1.6*s,z,.42*s,3.4*s,.42*s,'#9a6b42',.08,0,.06);for(let k=0;k<7;k++)B.add(G.bev,x+Math.cos(k*.9)*1.15*s,3.35*s,z+Math.sin(k*.9)*1.15*s,2.3*s,.12,.6*s,k%2?'#4f9a48':'#62b054',0,-k*.9,-.38);solid(W,x,0,z,.5,3,.5)}else if(i%4===2){B.add(G.rock,x,.4,z,1.8,1.3,1.6,'#b8a88d',0,i);solid(W,x,0,z,1.2,.8,1.1)}else for(let k=0;k<5;k++)B.add(G.ball,x+rnd(-.9,.9),.35,z+rnd(-.9,.9),rnd(.7,1.2),rnd(.7,1),rnd(.7,1.2),pick(['#5f9a45','#6faa4d','#4f8a3f']),0,k)}
 for(let i=0;i<1700;i++){const a=rnd(6.28),r=Math.sqrt(rnd(300,(RZ-1)*(RZ-1))),x=Math.cos(a)*r,z=Math.sin(a)*r;if(hits(W,x,.02,z,.2,.3)||W.houses.some(h=>x>h.x0-.5&&x<h.x1+.5&&z>h.z0-.5&&z<h.z1+.5))continue;const f=i%9===0;B.add(G.tuft,x,.16,z,.16,rnd(.3,.5),.16,pick(['#a2cf68','#79ab4a','#94c25c']),rnd(-.3,.3),i,0);if(f)B.add(G.rock,x+.1,.4,z,.2,.16,.2,pick(['#ff7a5a','#ffd34a','#ffffff','#b98cff']))}
 // moradores que dão missão
 const sign=(t,c)=>{const l=label(t,c);l.scale.multiplyScalar(.42);l.userData.fix=1;return l};
 for(let i=0;i<3;i++){const c=buildChar(N(i+1,['longo','curto','moicano'][i],['#c98a3a','#7a5aa8','#3f8a5a'][i],'#fff6e4','nenhum'));W.g.add(c);const nm=sign(NPCS[i],'#0d3038'),a1=sign('Missão','#ff6a3d'),a2=sign('Prêmio','#3f8a3a');nm.position.y=2.25;a1.position.y=a2.position.y=2.75;c.add(nm,a1,a2);const u={x:0,z:0,r:2.8,t:'Falar com '+NPCS[i],go:'quest'+i};W.uses.push(u);let a=i*2.1+.9,lt=0,sp=0;
  W.tick.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt));lt=t;const near=mode==='lobby'&&Math.hypot(P.x-u.x,P.z-u.z)<3.6,R=11.5+i*1.1;sp+=((near?0:1.5)-sp)*Math.min(1,dt*6);a+=sp/R*dt;u.x=Math.cos(a)*R;u.z=Math.sin(a)*R;c.position.set(u.x,0,u.z);const f=near?Math.atan2(-(P.x-u.x),-(P.z-u.z)):Math.PI-a;let q=f-c.rotation.y;c.rotation.y+=Math.atan2(Math.sin(q),Math.cos(q))*Math.min(1,dt*7);animChar(c,sp*1.3,dt);const Q=S.qs[i];a1.visible=!Q||!Q.on;a2.visible=!!Q&&!!Q.on&&Q.p>=Q.n})}
 W.start=[0,12];return W}

function genArena(){const H=30,bm=BIOMES[0],W=newWorld('arena',H,H),B=W.B;ground(W,bm,H);clouds(W,150);for(let i=0;i<44;i++){const a=i/44*6.283,x=Math.cos(a)*29,z=Math.sin(a)*29;B.box(x,0,z,1.4,5,4.3,i%2?'#e3cfa2':'#d6bf8e',-a);B.box(x,5,z,1.8,.6,4.4,'#c5492e',-a);for(let k=1;k<4;k++)B.box(Math.cos(a)*(30+k*1.6),0,Math.sin(a)*(30+k*1.6),1.7,5+k*.9,4.9,k%2?'#cdb383':'#d9c293',-a);if(i%4===0){B.add(G.cyl,x*.97,3.2,z*.97,.18,6,.18,'#7a5230');B.box(x*.95,3.4,z*.95,.1,2.4,1.5,i%8?'#c5372c':'#2f7f86',-a)}}
 W.rad=27.4;for(const[x,z]of[[-11,0],[11,0],[0,-11],[0,11]]){B.box(x,0,z,1.8,4,1.8,bm.wall);B.box(x,4,z,2.3,.4,2.3,bm.roof);solid(W,x,0,z,1.8,4.4,1.8)}for(const[x,z,h]of[[-15,-13,1],[15,-13,0],[-15,13,0],[15,13,1],[-5,-18,1],[5,18,1],[-19,2,0],[19,-3,0]]){B.box(x,0,z,h?4:.8,1.15,h?.8:4,'#cdb383');solid(W,x,0,z,h?4:.8,1.15,h?.8:4)}for(const[x,z]of[[-7,-7],[7,7],[8,-19],[-9,19]])addCrate(W,x,z);for(const[x,z]of[[7,-7],[-7,7],[20,9],[-20,-9]])addBarrel(W,x,z);W.start=[0,4];W.boss=[0,-20];return W}

function genTrain(){const W=newWorld('treino',14,26),bm=BIOMES[2];ground(W,bm,28);const B=W.B;for(const s of[-1,1]){B.box(s*14,0,0,.6,2.6,54,'#a97c50');solid(W,s*14,0,0,.6,2.6,54)}B.box(0,0,-26,28,4,.6,'#8a6038');solid(W,0,0,-26,28,4,.6);
 B.box(0,0,17,12,1.05,.6,'#c98f55');solid(W,0,0,17,12,1.05,.6);[[-6,4],[6,2],[0,-6],[-8,-12],[8,-14]].forEach(([x,z])=>{B.box(x,0,z,3,1,.6,'#c98f55');solid(W,x,0,z,3,1,.6)});for(let i=0;i<30;i++)deco(W,bm,(i%2?1:-1)*rnd(18,34),rnd(-40,30),true);
 W.start=[0,20];return W}
function finish(W){const m=W.B.mesh();W.g.add(m);W.B=null;navGrid(W);return W}
function dispose(W){W.g.traverse(o=>{if(o.geometry&&!shared.has(o.geometry))o.geometry.dispose();if(o.isSprite){o.material.map.dispose();o.material.dispose()}})}

// ---------- chefes e criaturas ----------
function buildKnight(){const g=new T3.Group,b=G.bev,H=new T3.Group,leg=[];g.add(H);const D='#2a1a16',E='#ff7a1e',M='#4a2a22';
 part(H,b,M,0,1.75,.1,1,1,2.5);part(H,b,M,0,2.35,-1.25,.6,1.3,.8,[.5,0,0]);part(H,b,M,0,3.05,-1.75,.5,.55,1.1,[.25,0,0]);part(H,b,D,0,1.9,.1,1.12,.7,1.5);part(H,b,D,0,2.75,-1.35,.66,.7,.5,[.5,0,0]);for(const s of[-1,1]){part(H,G.ball,glow('#ffe066'),s*.26,3.15,-2,.12,.12,.12);part(H,G.cone,E,s*.16,3.45,-1.4,.14,.4,.14)}
 for(let i=0;i<5;i++)part(H,G.cone,glow(i%2?'#ffb12e':'#ff5a1e',.9),0,3.25-i*.2,-1.1+i*.28,.34,.9,.34,[.5+i*.1,0,0]);for(let i=0;i<4;i++)part(H,G.cone,glow(i%2?'#ffb12e':'#ff5a1e',.9),0,2-i*.22,1.5+i*.2,.4-i*.05,.9,.4-i*.05,[1.9,0,0]);
 for(const[x,z]of[[-.36,-.8],[.36,-.8],[-.36,1],[.36,1]]){const l=new T3.Group;l.position.set(x,1.35,z);part(l,b,M,0,-.45,0,.3,.95,.32);part(l,b,D,0,-1.1,0,.26,.5,.28);part(l,b,E,0,-1.32,-.03,.32,.12,.38);H.add(bake(l));leg.push(l)}
 const R=new T3.Group;R.position.set(0,2.2,.15);H.add(R);part(R,b,'#1d1512',0,.65,0,.8,.95,.5);part(R,b,E,0,.75,-.27,.4,.4,.04);part(R,b,'#1d1512',0,1.45,0,.56,.56,.54);part(R,b,glow('#ffd34a'),0,1.45,-.28,.36,.08,.03);for(const s of[-1,1]){part(R,G.cone,'#c9b8a0',s*.32,1.85,0,.14,.6,.14,[0,0,-s*.5]);part(R,b,'#1d1512',s*.52,.75,-.05,.24,.8,.26);part(R,b,'#1d1512',s*.46,.05,-.1,.28,.8,.34)}part(R,G.cone,glow('#ff5a1e',.85),0,1.95,.1,.4,.9,.4);
 const W1=new T3.Group;W1.position.set(.65,.6,-.2);part(W1,G.cyl,'#6b4630',0,.3,-1,.1,4,.1,[-1.35,0,0]);part(W1,G.cone,'#d8dfe2',0,.78,-3.05,.26,.9,.26,[-1.35,0,0]);R.add(bake(W1));bake(R);bake(H);
 const arm=[];for(const[x,y,z,sx,sy,sz]of[[0,.72,-.3,.9,1,.16],[0,.72,.3,.9,1,.16],[0,1.5,0,.68,.68,.66]]){const a=part(R,b,'#d9a441',x,y,z,sx,sy,sz);a.userData.keep=1;arm.push(a)}for(const s of[-1,1]){const a=part(H,b,'#c08a2e',s*.56,1.95,.1,.12,.85,1.9);a.userData.keep=1;arm.push(a)}
 g.userData={leg,H,R,arm,ph:0,spec:1};return g}
function buildMachine(){const g=new T3.Group,b=G.bev,H=new T3.Group,leg=[];g.add(H);part(H,b,'#39464c',0,2.1,0,1.5,1.4,1.1);part(H,b,'#20292d',0,1.3,0,1,.5,.8);part(H,b,'#c5372c',0,2.35,-.57,.9,.35,.06);part(H,b,'#20292d',0,3.05,0,.75,.55,.7);part(H,b,glow('#ff2a2a'),0,3.08,-.36,.55,.14,.04);for(const s of[-1,1]){part(H,G.cyl,'#7a868c',s*.5,3.1,.45,.2,1,.2);const l=new T3.Group;l.position.set(s*.42,1.25,0);part(l,b,'#39464c',0,-.4,0,.42,.8,.5);part(l,b,'#20292d',0,-1.05,-.1,.55,.4,.9);H.add(bake(l));leg.push(l);const a=new T3.Group;a.position.set(s*1,2.5,0);part(a,b,'#5a676e',0,-.4,0,.42,1,.46);part(a,G.cyl,'#aab4b9',0,-1.15,-.15,.8,.16,.8,[Math.PI/2,0,0]);for(let i=0;i<8;i++)part(a,G.cone,'#e8eef1',Math.cos(i*.785)*.46,-1.15+Math.sin(i*.785)*.46,-.15,.14,.22,.14,[0,0,i*.785-1.57]);H.add(bake(a));leg.push(a)}bake(H);g.userData={leg,H,ph:0,spec:2,arm:[]};return g}
function buildWorm(){const g=new T3.Group,segs=[],b=['#b8834a','#a3713c'];for(let i=0;i<12;i++){const s=new T3.Group,r=i===0?2.1:2.3-i*.13;part(s,G.cyl,b[i%2],0,0,0,r,1.5,r,[Math.PI/2,0,0]);part(s,G.cyl,'#7d5429',0,0,.6,r*1.06,.22,r*1.06,[Math.PI/2,0,0]);if(i===0){part(s,G.cyl,'#4a1f16',0,0,-.78,1.7,.1,1.7,[Math.PI/2,0,0]);for(let k=0;k<10;k++){const a=k*.628;part(s,G.cone,'#f4ead2',Math.cos(a)*.8,Math.sin(a)*.8,-1,.26,.75,.26,[-1.57+Math.sin(a)*.5,0,-Math.cos(a)*.5])}}if(i>0&&i<9)part(s,G.cone,'#8a5c30',0,r*.5,0,.35,.6,.5);bake(s);g.add(s);segs.push(s)}g.userData={segs};return g}
