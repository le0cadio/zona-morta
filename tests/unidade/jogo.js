// Sobe o jogo inteiro dentro do Node, sem navegador e sem placa de vídeo.
// Os arquivos são os mesmos do index.html, na mesma ordem; só a tela é de mentira.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.join(__dirname, '../../frontend');

// elemento que aceita qualquer coisa: serve para HUD, painéis e canvas
function elemento() {
  const guarda = {
    style: { setProperty() {} },
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    children: [],
    hidden: false,
    textContent: '',
    innerHTML: '',
    value: '',
    width: 64,
    height: 64,
  };
  const p = new Proxy(function () {}, {
    get(_, k) {
      if (k in guarda) return guarda[k];
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'getContext') return () => elemento();
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getBoundingClientRect')
        return () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 });
      if (k === 'closest' || k === 'querySelector') return () => elemento();
      if (k === 'querySelectorAll') return () => [];
      if (['parentElement', 'parentNode', 'firstElementChild', 'lastChild', 'firstChild'].includes(k))
        return elemento();
      if (typeof k === 'string' && k.startsWith('on')) return null;
      return () => undefined;
    },
    set(_, k, v) {
      guarda[k] = v;
      return true;
    },
  });
  return p;
}

function abre({ save = null } = {}) {
  const ids = new Map(),
    mem = new Map(save ? [['zona-morta-save', typeof save === 'string' ? save : JSON.stringify(save)]] : []);
  const document = {
    getElementById: id => ids.get(id) || (ids.set(id, elemento()), ids.get(id)),
    createElement: () => elemento(),
    createElementNS: () => elemento(),
    querySelector: () => elemento(),
    querySelectorAll: () => [],
    addEventListener() {},
    body: elemento(),
    documentElement: elemento(),
    fonts: { ready: Promise.resolve(), load: async () => [] },
    hidden: false,
  };
  const g = {
    console,
    document,
    navigator: { userAgent: 'node', maxTouchPoints: 0, clipboard: {} },
    location: { protocol: 'file:', href: 'file:///', search: '', hash: '', origin: 'null', reload() {} },
    history: { replaceState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: {
      getItem: k => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: k => mem.delete(k),
      clear: () => mem.clear(),
    },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    // o jogo usa timers para efeitos; aqui eles não rodam sozinhos
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    requestAnimationFrame() {},
    addEventListener() {},
    fetch: async () => ({ ok: false }),
    performance,
    innerWidth: 900,
    innerHeight: 500,
    devicePixelRatio: 1,
    URL,
    URLSearchParams,
    btoa,
    atob,
    escape,
    unescape,
    crypto: require('node:crypto').webcrypto,
    TextEncoder,
    TextDecoder,
    structuredClone,
    screen: {},
    CustomEvent,
  };
  g.window = g.self = g.globalThis = g;
  const ctx = vm.createContext(g);
  // sorteio fixo: o teste que passa hoje passa amanhã
  vm.runInContext('let __s = 12345; Math.random = () => ((__s = (__s * 16807) % 2147483647) - 1) / 2147483646;', ctx);
  const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) {
    if (src.includes('peerjs')) continue;
    vm.runInContext(fs.readFileSync(path.join(RAIZ, src), 'utf8'), ctx, { filename: src });
    if (src.includes('three'))
      vm.runInContext(
        `THREE.WebGLRenderer = class { constructor() { this.shadowMap = {}; this.domElement = { toDataURL: () => '' }; }
          setPixelRatio() {} getPixelRatio() { return 1; } setSize() {} render() {} };`,
        ctx,
      );
  }
  // roda um trecho com acesso a tudo do jogo; o segundo argumento chega como `arg`
  const roda = (f, arg) => {
    g.__arg = arg;
    const r = vm.runInContext(`(${f})(__arg)`, ctx);
    return r === undefined ? r : JSON.parse(JSON.stringify(r));
  };
  if (roda(() => mode) === 'title') roda(() => (scene ? 0 : start()));
  roda(() => {
    hold = true;
    S.cam = 1;
    // atalhos dos testes
    globalThis.passa = (s, dt = 0.05) => {
      for (let t = 0; t < s; t += dt) step(dt);
    };
    act('jogar');
    passa(0.2);
    // fase sem inimigos, com o jogador em campo aberto e sem as montarias
    globalThis.vazia = (n, seed = 7, montaria = false) => {
      phase(n, false, { seed });
      run.mut = '';
      run.modo = 'normal';
      run.bt = null;
      for (const e of E) scene.remove(e.g);
      E = [];
      if (!montaria && W.worms) {
        for (const w of W.worms) w.g.removeFromParent();
        W.worms = [];
      }
      P.inv = 0;
      P.vest = 0;
      P.hp = maxHp();
    };
  });
  return { roda, mem };
}
module.exports = { abre };
