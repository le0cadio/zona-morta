const START = () => [
  { id: 1, k: 'pistola', r: 0, l: 1 },
  { id: 2, k: 'faca', r: 0, l: 1 },
];
const fresh = () => ({
  v: 2,
  t: 0,
  name: 'Recruta',
  silver: 60,
  gold: 0,
  xp: 0,
  inv: START(),
  eq: [1],
  mel: 2,
  nid: 3,
  look: { skin: 2, hair: 'curto', hc: 0, hat: 'bone', fit: 'recruta', bag: 1 },
  own: ['nenhum', 'bone', 'recruta'],
  vest: 0,
  pots: 1,
  xpots: 0,
  cesta: 0,
  am: {},
  mat: { suc: 0, mol: 0, nuc: 0 },
  ct: {},
  ach: [],
  bio: [],
  evs: [],
  ch2: [],
  // mundo em que a ilha abre e se a queda já foi vista
  mundo: 1,
  viu: 0,
  code: '',
  friends: [],
  travas: {}, // trocas que confirmei e ainda não sei se fecharam
  feitas: {}, // trocas que fechei e o outro ainda não confirmou que recebeu
  pedidos: {}, // amizades que pedi e ainda não foram respondidas
  gfx: 0,
  max: 1,
  volta: 0, // já voltou ao ponto da história marcado em VOLTA
  rec: 0,
  hab: 0.35,
  cam: 1,
  sens: 1,
  snd: 1,
  mus: 1,
  qs: [null, null, null],
  qd: 0,
  arena: 0,
  park: 0,
  fish: null,
  cr: null,
  cheio: '', // última fase em que a conta de dono encheu as poções
  sess: null, // fase e grupo em andamento, para voltar se o celular encerrar o jogo
});
// saves da versão 1: armas antigas viram prata, o resto fica
function migrate(d) {
  if (!d || !d.v) return null;
  d = JSON.parse(JSON.stringify(d));
  if (d.v === 1) {
    const m = [1, 1.2, 1.45, 1.8, 2.3];
    let q = 0;
    for (const w of d.inv || []) if (w.id !== 1) q += Math.round((25 + (w.l || 1) * 18) * m[w.r || 0] * m[w.r || 0]);
    d.silver = (d.silver || 0) + q;
    d.note = q;
    d.inv = START();
    d.eq = [1];
    d.mel = 2;
    d.v = 2;
  }
  return norm(conserta(d));
}
// Contas que precisam refazer a história a partir de uma fase, uma vez só: antes do mundo 3 existir, as fases depois da 16
// eram repetição e deixavam o mundo novo aberto. A chave é o resumo do código da conta, não o código.
const VOLTA = { 1375187551: 13 };
const resumoConta = t => {
  let h = 2166136261;
  for (const c of 'zm:' + t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
};
function voltaHistoria(d) {
  const n = VOLTA[resumoConta(d.code)];
  if (!n || d.volta) return;
  d.volta = 1;
  if (d.max <= n) return;
  d.max = n;
  d.mundo = mundoDe(n);
  // partida guardada mais adiante não serve de atalho
  if (d.sess?.f?.r?.n > n) d.sess.f = null;
}
// Campo danificado volta ao valor inicial; o resto do progresso fica.
function conserta(d) {
  const b = fresh(),
    o = v => v !== null && typeof v === 'object' && !Array.isArray(v),
    num = (v, p) => (Number.isFinite(v) ? v : p);
  for (const k in b) {
    const v = d[k],
      p = b[k];
    if (typeof p === 'number') d[k] = num(v, p);
    else if (typeof p === 'string') d[k] = typeof v === 'string' ? v : p;
    else if (Array.isArray(p)) d[k] = Array.isArray(v) ? v : p;
    else if (o(p)) d[k] = o(v) ? Object.assign(p, v) : p;
  }
  for (const k in d.mat) d.mat[k] = num(d.mat[k], 0);
  for (const k in d.ct) d.ct[k] = num(d.ct[k], 0);
  d.silver = Math.max(0, d.silver);
  d.gold = Math.max(0, d.gold);
  d.max = Math.max(1, Math.floor(d.max));
  voltaHistoria(d);
  if (!(d.mundo > 1 && d.mundo <= mundoDe(d.max))) d.mundo = 1;
  d.mundo |= 0;
  d.inv = d.inv.filter(w => o(w) && WEAP[w.k]);
  d.inv.forEach((w, i) => {
    w.r = clamp0(num(w.r, 0), 0, RAR.length - 1);
    w.l = clamp0(num(w.l, 1), 1, 10);
    if (!Number.isFinite(w.id)) w.id = 9000 + i;
  });
  for (const w of START()) if (!d.inv.some(q => q.k === w.k)) d.inv.push({ ...w, id: 9900 + w.id });
  d.nid = Math.max(d.nid, ...d.inv.map(w => w.id + 1));
  d.friends = d.friends.filter(f => o(f) && typeof f.c === 'string');
  d.qs = [0, 1, 2].map(i => (o(d.qs[i]) && QUEST[d.qs[i].k] ? d.qs[i] : null));
  d.own = [...new Set([...b.own, ...d.own])];
  d.look = limpaLook(d.look);
  return d;
}
const clamp0 = (v, a, b) => Math.min(b, Math.max(a, Math.floor(v)));
// uma entrada por arma: repetida vira prata
function norm(d) {
  const by = {},
    id = {};
  let sv = 0;
  for (const w of d.inv) {
    const o = by[w.k],
      m = !!WEAP[w.k]?.melee;
    if (!WEAP[w.k]) continue;
    if (m && w.q > 1) sv += sellVal(w) * (w.q - 1);
    delete w.q;
    if (!o) {
      by[w.k] = w;
      id[w.id] = w.id;
      continue;
    }
    if (w.r <= o.r) sv += sellVal(w);
    o.r = Math.max(o.r, w.r);
    o.l = Math.max(o.l, w.l);
    id[w.id] = o.id;
  }
  d.inv = Object.values(by);
  if (d.vest) {
    sv += d.vest * 30;
    d.vest = 0;
  }
  if (by.dinamite) {
    sv += 60;
    delete by.dinamite;
    d.inv = Object.values(by);
  }
  d.eq = [...new Set(d.eq.map(i => id[i]).filter(i => d.inv.some(w => w.id === i)))];
  d.mel = id[d.mel] || by.faca?.id || 2;
  d.silver += sv;
  // limite de poções: o que passar vira prata pelo preço da loja
  if (d.pots > POTS) {
    d.silver += (d.pots - POTS) * 40;
    d.pots = POTS;
  }
  if (d.xpots) {
    d.silver += d.xpots * 25;
    d.xpots = 0;
  }
  if (!d.eq.length && by.pistola) d.eq = [by.pistola.id];
  return d;
}
let S = fresh();
const store = {
  key: 'zona-morta-save',
  ref: null,
  ready: false,
  cloud: null,
  tm: 0,
  local() {
    const le = k => {
      try {
        return migrate(JSON.parse(localStorage.getItem(k)));
      } catch (e) {
        return null;
      }
    };
    const d = le(this.key),
      c = le(this.key + '-copia');
    if (d || c) S = d || c;
    this.vazio = !d && !c;
    try {
      // leitura boa vira a cópia de segurança; a ruim fica guardada para análise
      const cru = localStorage.getItem(this.key);
      if (d) localStorage.setItem(this.key + '-copia', cru);
      else if (cru) localStorage.setItem(this.key + '-ruim', cru);
    } catch (e) {}
  },
  save() {
    S.t = Date.now();
    encheDono();
    guardaSessao();
    try {
      localStorage.setItem(this.key, JSON.stringify(S));
    } catch (e) {}
    cofreS.grava(S);
    clearTimeout(this.tm);
    this.tm = setTimeout(() => this.push(), 1500);
  },
  busy: false,
  again: false,
  async push() {
    if (!this.ready || this.cloud) return;
    if (this.busy) {
      this.again = true;
      return;
    }
    this.busy = true;
    try {
      await this.ref.set(JSON.parse(JSON.stringify(S)));
    } catch (e) {}
    this.busy = false;
    if (this.again) {
      this.again = false;
      this.push();
    }
  },
  // progresso na conta: PC e celular compartilham o mesmo save
  async connect(onCloud) {
    try {
      if (!window.claude?.use) return;
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      this.ref = db.doc('data/users/' + id + '/save');
      const s = await this.ref.get();
      if (s.metadata && s.metadata.fromCache) return;
      if (s.exists) {
        const d = migrate(s.data());
        if (d && (d.max > S.max || (d.max === S.max && d.t > S.t))) this.cloud = d;
      }
      this.ready = true;
      if (this.cloud) onCloud();
      else if (S.t) this.push();
    } catch (e) {}
  },
  adopt() {
    if (!this.cloud) return false;
    S = Object.assign(fresh(), this.cloud);
    this.cloud = null;
    try {
      localStorage.setItem(this.key, JSON.stringify(S));
    } catch (e) {}
    return true;
  },
};

// Segunda cópia no banco do navegador. Se o armazenamento comum for limpo, o progresso volta daqui.
const cofreS = {
  db: null,
  abre() {
    return (this.db ||= new Promise((ok, no) => {
      const r = indexedDB.open('zona-morta', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('save');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    }));
  },
  async grava(s) {
    try {
      const db = await this.abre();
      db.transaction('save', 'readwrite').objectStore('save').put(JSON.stringify(s), 'atual');
    } catch (e) {}
  },
  async le() {
    try {
      const db = await this.abre();
      return await new Promise(ok => {
        const r = db.transaction('save').objectStore('save').get('atual');
        r.onsuccess = () => ok(r.result ? migrate(JSON.parse(r.result)) : null);
        r.onerror = () => ok(null);
      });
    } catch (e) {
      return null;
    }
  },
};
// chamado ao abrir: recupera o save perdido e pede ao navegador para não apagar os dados
async function protegeSave(feito) {
  try {
    navigator.storage?.persist?.();
  } catch (e) {}
  if (!store.vazio) return cofreS.grava(S);
  const d = await cofreS.le();
  if (d && !S.t && mode === 'title') {
    S = d;
    store.save();
    feito();
  }
}
// recomeça do zero, mas mantém quem você é: nome, código, amigos e ajustes
function resetaSave() {
  guardaAntes(S);
  const a = S;
  S = fresh();
  for (const k of ['name', 'code', 'friends', 'pedidos', 'gfx', 'cam', 'sens', 'snd', 'mus']) S[k] = a[k];
  store.cloud = null;
  store.save();
  try {
    localStorage.setItem(store.key + '-copia', JSON.stringify(S));
  } catch (e) {}
}
// guarda o que foi apagado, mas nunca troca um progresso maior por um menor
function guardaAntes(s) {
  try {
    const v = JSON.parse(localStorage.getItem(store.key + '-antes') || 'null');
    if (!v || s.max > v.max || (s.max === v.max && s.silver >= v.silver))
      localStorage.setItem(store.key + '-antes', JSON.stringify(s));
  } catch (e) {}
}
const temAntes = () => {
  try {
    return !!localStorage.getItem(store.key + '-antes');
  } catch (e) {
    return false;
  }
};
function desfazReset() {
  const d = migrate(JSON.parse(localStorage.getItem(store.key + '-antes')));
  if (!d) return false;
  const agora = S;
  S = d;
  store.save();
  // o que estava valendo vai para o lugar do recuperado: dá para voltar atrás
  localStorage.removeItem(store.key + '-antes');
  if (agora.max > 1 || agora.t > 0) guardaAntes(agora);
  return true;
}
addEventListener('pagehide', () => S.t && store.save());
