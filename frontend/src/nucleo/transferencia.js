// leva o progresso de um endereço para outro (Claude, Vercel, outro aparelho)
const saveCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function loadCode(t) {
  const d = migrate(JSON.parse(decodeURIComponent(escape(atob(t.trim())))));
  if (!d) throw 0;
  const f = fresh(),
    N = (v, a, b, z = 0) => (Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : z);
  for (const k of ['silver', 'gold', 'pots', 'vest', 'cesta', 'rec', 'arena', 'qd']) f[k] = N(d[k], 0, 1e7);
  f.max = N(d.max, 1, 9999, 1);
  f.hab = Math.min(1, Math.max(0, +d.hab || 0.35));
  f.park = Math.max(0, +d.park || 0);
  f.name = String(d.name || 'Recruta').slice(0, 16);
  f.inv = (Array.isArray(d.inv) ? d.inv : [])
    .filter(w => w && Object.hasOwn(WEAP, w.k))
    .map(w => ({ id: N(w.id, 1, 1e6, 1), k: w.k, r: N(w.r, 0, 4), l: N(w.l, 1, 10, 1), q: N(w.q, 1, 999, 1) }));
  if (!f.inv.length) f.inv = START();
  f.nid = Math.max(...f.inv.map(w => w.id)) + 1;
  f.eq = (d.eq || []).map(Number).slice(0, 2);
  f.mel = N(d.mel, 1, 1e6, 2);
  for (const k in MATS) f.mat[k] = N(d.mat?.[k], 0, 1e6);
  for (const a of ACH) f.ct[a.k] = N(d.ct?.[a.k], 0, 1e7);
  f.ach = ACH.filter(a => (d.ach || []).includes(a.id)).map(a => a.id);
  for (const k in d.am || {}) if (Object.hasOwn(WEAP, k)) f.am[k] = N(d.am[k], 0, 1e6);
  f.bio = (Array.isArray(d.bio) ? d.bio : []).filter(k => BIOMES.some(b => b.id === k));
  f.evs = (Array.isArray(d.evs) ? d.evs : []).filter(k => Object.hasOwn(EVENTOS, k));
  const L = d.look || {},
    O = (o, k, z) => (Object.hasOwn(o, k) ? k : z);
  f.look = {
    skin: N(L.skin, 0, SKINS.length - 1),
    hair: O(HAIRS, L.hair, 'curto'),
    hc: N(L.hc, 0, HCOL.length - 1),
    hat: O(HATS, L.hat, 'bone'),
    fit: O(FITS, L.fit, 'recruta'),
    bag: L.bag ? 1 : 0,
  };
  f.own = [...new Set([...f.own, ...(d.own || []).filter(k => Object.hasOwn(HATS, k) || Object.hasOwn(FITS, k))])];
  f.mundo = d.mundo === 2 && f.max > FASES_M ? 2 : 1;
  f.viu = d.viu ? 1 : 0;
  f.ch2 = (Array.isArray(d.ch2) ? d.ch2 : []).filter(k => BOSS2.includes(k));
  // o código de amigo e os amigos vão junto: é a mesma conta em outro aparelho
  if (/^[A-HJ-NP-Z2-9]{6}$/.test(d.code)) f.code = d.code;
  f.friends = (Array.isArray(d.friends) ? d.friends : [])
    .filter(q => q && /^[A-HJ-NP-Z2-9]{6}$/.test(q.c) && /^[A-Z2-9]{32}$/.test(q.k))
    .slice(0, 40)
    .map(q => ({ c: q.c, k: q.k, n: String(q.n || 'Amigo').slice(0, 16) }));
  S = norm(f);
}
