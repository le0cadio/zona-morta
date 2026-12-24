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
  code: '',
  friends: [],
  gfx: 0,
  max: 1,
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
  for (const [k, l] of [
    ['hat', HATS],
    ['fit', FITS],
    ['hair', HAIRS],
  ])
    if (!l[d.look[k]]) d.look[k] = b.look[k];
  d.look.skin = clamp0(num(d.look.skin, 2), 0, SKINS.length - 1);
  d.look.hc = clamp0(num(d.look.hc, 0), 0, HCOL.length - 1);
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
    try {
      // leitura boa vira a cópia de segurança; a ruim fica guardada para análise
      const cru = localStorage.getItem(this.key);
      if (d) localStorage.setItem(this.key + '-copia', cru);
      else if (cru) localStorage.setItem(this.key + '-ruim', cru);
    } catch (e) {}
  },
  save() {
    S.t = Date.now();
    try {
      localStorage.setItem(this.key, JSON.stringify(S));
    } catch (e) {}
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
