// Motor: jogador, bots, tiro, loot, fases
const $ = id => document.getElementById(id),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const touch = matchMedia('(pointer:coarse)').matches;
let R,
  scene,
  cam,
  hemi,
  sun,
  sky,
  skyMat,
  W,
  mode = 'title',
  run = null,
  time = 0,
  tr = null,
  shadows = true;
const CAMS = ['1ª pessoa', '3ª pessoa', 'Vista 3D'];
const P = {
  x: 0,
  y: 0,
  z: 0,
  vy: 0,
  vx: 0,
  vz: 0,
  yaw: 0,
  pitch: 0,
  hp: 100,
  vest: 0,
  cr: false,
  run: false,
  gr: true,
  cd: 0,
  rel: 0,
  swing: 0,
  hurtT: 9,
  xpT: 0,
  inv: 0,
  guns: [],
  gi: 0,
  rec: 0,
  ey: 1.6,
  storm: 0,
};
const K = {},
  J = { x: 0, y: 0 },
  inp = { fire: false, aim: false, runT: false, crT: false };
let luz,
  E = [],
  shots = [],
  loot = [],
  parts,
  tracers = [],
  booms = [],
  nums = [],
  me,
  vm,
  vmKey = '',
  flowT = 0,
  noLock = false,
  dust,
  extract = null,
  boss = null,
  goal = '',
  mark,
  eid = 0;

function boot3d() {
  R = new T3.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true;
  R.shadowMap.type = T3.PCFSoftShadowMap;
  R.outputEncoding = T3.sRGBEncoding;
  R.toneMapping = T3.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.12;
  T3.ColorManagement.legacyMode = false;
  scene = new T3.Scene();
  cam = new T3.PerspectiveCamera(70, 1, 0.05, 420);
  scene.add(cam);
  hemi = new T3.HemisphereLight('#ffffff', '#a08a6a', 0.75);
  scene.add(hemi);
  sun = new T3.DirectionalLight('#fff', 0.95);
  sun.castShadow = true;
  sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
  const s = sun.shadow.camera;
  s.left = s.bottom = -28;
  s.right = s.top = 28;
  s.near = 1;
  s.far = 110;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  skyMat = new T3.ShaderMaterial({
    side: T3.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { a: { value: new T3.Color() }, b: { value: new T3.Color() }, s: { value: 1 } },
    vertexShader:
      'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform vec3 a,b;uniform float s;varying vec3 d;void main(){vec3 n=normalize(d);float q=max(dot(n,normalize(vec3(.5,.42,-.62))),0.);vec3 c=mix(b,a,smoothstep(0.,.5,n.y));c+=s*(vec3(1.,.9,.65)*pow(q,7.)*.28+vec3(1.,.96,.85)*smoothstep(.9983,.9988,q));gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}',
  });
  sky = new T3.Mesh(new T3.SphereGeometry(300, 20, 12), skyMat);
  scene.add(sky);
  parts = new T3.InstancedMesh(G.box, new T3.MeshLambertMaterial({ color: '#fff' }), 160);
  parts.frustumCulled = false;
  parts.L = [];
  parts.i = 0;
  for (let i = 0; i < 160; i++) {
    parts.L.push({ t: 0 });
    parts.setMatrixAt(i, _m.makeScale(0, 0, 0));
    parts.setColorAt(i, _col.set('#fff'));
  }
  scene.add(parts);
  for (let i = 0; i < 30; i++) {
    const m = new T3.Mesh(G.box, glow('#ffe9a0', 0.85));
    m.visible = false;
    m.t = 0;
    scene.add(m);
    tracers.push(m);
  }
  const dg = new T3.BufferGeometry(),
    a = [];
  for (let i = 0; i < 500; i++) a.push(rnd(-16, 16), rnd(0, 12), rnd(-16, 16));
  dg.setAttribute('position', new T3.Float32BufferAttribute(a, 3));
  dust = new T3.Points(dg, new T3.PointsMaterial({ color: '#fff', size: 0.09 }));
  dust.frustumCulled = false;
  scene.add(dust);
  luz = new T3.PointLight('#ff8a3a', 0, 24, 1.6);
  scene.add(luz);
  mark = new T3.Mesh(
    new T3.RingGeometry(0.62, 0.8, 28),
    new T3.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, opacity: 0.95, depthTest: false }),
  );
  mark.rotation.x = -Math.PI / 2;
  mark.visible = false;
  scene.add(mark);
  vm = new T3.Group();
  cam.add(vm);
  setQ(S.gfx === 2 ? 2 : 0);
  resize();
  addEventListener('resize', resize);
}
// qualidade: nunca baixa de 1,5x, que é onde a imagem começa a serrilhar
let ql = 0;
function setQ(l) {
  ql = l;
  R.setPixelRatio(Math.min(devicePixelRatio, [2, 1.75, 1.5][l]));
  shadows = l < 2;
  sun.castShadow = shadows;
  if (l < 2 && touch) R.shadowMap.autoUpdate = false;
}
function resize() {
  const w = innerWidth,
    h = innerHeight;
  R.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}

const rm = o => {
  scene.remove(o);
  free3(o);
};
function setMap(w, bm) {
  // qualquer troca de lugar encerra a cena, menos a que ela mesma faz
  if (cena && !cena.troca) tiraCena();
  if (W) {
    scene.remove(W.g);
    dispose(W);
  }
  for (const e of E) {
    rm(e.g);
    if (e.bar) rm(e.bar);
  }
  for (const l of loot) rm(l.g);
  for (const s of shots) rm(s.m);
  E = [];
  loot = [];
  shots = [];
  limpaGelo();
  some5();
  limpaTitas();
  limpaAcido();
  P.leva = null;
  voando = [];
  if (P.camV != null) {
    S.cam = P.camV;
    document.body.dataset.cam = S.cam;
  }
  P.dance = P.camV = null;
  extract = null;
  boss = null;
  use = null;
  W = finish(w);
  scene.add(W.g);
  const lob = w.kind === 'lobby' || w.kind === 'treino';
  const s =
    lob && w.inv
      ? {
          sky: '#150a24',
          hor: '#8a4ac0',
          fog: '#2c1c46',
          far: 170,
          sun: '#d8c0ff',
          ground2: '#2c2440',
          ground: '#3a2c50',
          inv: 1,
        }
      : lob && w.d3
        ? {
            sky: '#a8402e',
            hor: '#ffc86a',
            fog: '#e8a870',
            far: 240,
            sun: '#ffe0b0',
            ground: '#b98a54',
            ground2: '#9a6a40',
          }
        : lob
          ? { sky: '#3fa0cc', hor: '#ffe9c2', fog: '#cfe6df', far: 260, sun: '#fff0d2' }
          : bm;
  W.bm = s;
  skyMat.uniforms.a.value.set(s.sky);
  skyMat.uniforms.b.value.set(s.hor);
  scene.fog = new T3.Fog(s.fog, s.far * 0.25, s.far);
  sun.color.set(s.sun);
  const sub = w.kind === 'sub';
  skyMat.uniforms.s.value = sub ? 0 : 1;
  sun.intensity = s.night ? 0.5 : sub ? 0.8 : 1.15;
  hemi.intensity = s.night ? (sub ? 0.75 : 0.55) : sub ? 1.15 : 0.62;
  hemi.color.set(sub ? '#bfeaf2' : '#eaf6ff');
  hemi.groundColor.set(sub ? '#2a5560' : lob ? '#b99f6a' : bm.ground2);
  CLOUD.color.set(w.inv ? '#3c2f58' : '#ffffff');
  CLOUD.emissiveIntensity = w.inv ? 0.06 : 0.45;
  if (w.inv) {
    // cor fria, sem sol no céu e luz suficiente para enxergar
    skyMat.uniforms.s.value = 0;
    sun.intensity = 0.85;
    hemi.intensity = sub ? 1.05 : 0.85;
    hemi.color.set('#d8ccff');
    hemi.groundColor.set('#4a3a66');
  }
  dust.visible = !!w.inv || w.kind === 'neve' || w.kind === 'deserto';
  dust.material.color.set(w.inv ? '#d8b8ff' : w.kind === 'neve' ? '#ffffff' : '#f3cf8a');
  Object.assign(P, {
    x: W.start[0],
    y: 0,
    z: W.start[1],
    vx: 0,
    vz: 0,
    vy: 0,
    yaw: 0,
    pitch: w.kind === 'lobby' ? -0.02 : 0,
    cr: false,
    run: false,
    storm: 0,
    rel: 0,
    cd: 0,
    rec: 0,
  });
  inp.runT = inp.crT = false;
  inp.fire = inp.aim = false;
  P.ey = 1.6;
  flowT = 0;
}
function dress() {
  if (me) rm(me);
  me = buildChar(lookOpts(S.look));
  scene.add(me);
  vmKey = '';
}
const isM = k => !!WEAP[k].melee,
  mk = (w, t) => {
    const d = WEAP[w.k],
      a = Math.min(d.mag, t);
    return { w, am: a, res: t - a };
  },
  slot = w => {
    const d = WEAP[w.k];
    return d.melee
      ? { w, am: 0, res: 0 }
      : mk(w, Math.max(w.k === 'pistola' ? d.mag + d.res : d.mag, Math.min(d.mag * 3, S.am[w.k] || 0)));
  },
  stored = w => {
    const d = WEAP[w.k];
    return run.st[w.id] || (d.melee ? { w, am: 0, res: 0 } : mk(w, Math.max(d.mag, S.am[w.k] || 0)));
  };
function loadout() {
  const f = id => S.inv.find(w => w.id === id);
  P.guns = S.eq.map(f).filter(Boolean).map(slot);
  P.guns.push(slot(f(S.mel) || S.inv.find(w => w.k === 'faca')));
  P.gi = 0;
  vmKey = '';
}
const gun = () => P.guns[P.gi] || P.guns[0];
