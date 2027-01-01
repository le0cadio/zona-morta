const nivel = () => S.max;
// no duelo todos têm a mesma vida
const maxHp = () => (run?.duelo ? 100 : 100 + Math.min(60, (S.max - 1) * 4) + 20 * vant('vida'));
const wDmg = w => WEAP[w.k].dmg * RAR[w.r].m * (1 + 0.12 * (w.l - 1));
// materiais de melhoria. A partir do nível 3, dinheiro sozinho não basta
const MATS = { suc: ['Sucata', '#b9c4c9'], mol: ['Mola', '#4db2ff'], nuc: ['Núcleo', '#ffc02e'] };
const upCost = w => ({
  s: Math.round(55 * Math.pow(w.l, 1.3) * RAR[w.r].p),
  g: w.l >= 5 ? (w.l - 4) * 2 : 0,
  lv: w.l >= 2 ? w.l + 1 : 1,
  m: { suc: w.l >= 2 ? w.l * 2 : 0, mol: w.l >= 4 ? w.l - 3 : 0, nuc: w.l >= 7 ? w.l - 6 : 0 },
});
const canUp = w => {
  const c = upCost(w);
  return (
    w.l < 10 && S.silver >= c.s && S.gold >= c.g && nivel() >= c.lv && Object.keys(MATS).every(k => S.mat[k] >= c.m[k])
  );
};
const sellVal = w => Math.round((12 + w.l * 12) * RAR[w.r].p * RAR[w.r].p);
// Armas fortes só começam a aparecer em fases mais altas, e repetida quase nunca cai
const podeCair = (k, n) => n >= (WEAP[k].min || 1);
function rollWeapon(sorte = 1) {
  const n = run?.n || 1,
    x = (RND() * 100) / sorte,
    tem = k => [...S.inv, ...(run?.items || [])].some(w => w.k === k),
    tira = l => {
      const c = l.filter(k => podeCair(k, n));
      let k = pick(c);
      if (tem(k) && RND() < 0.75) k = null;
      return k;
    },
    D = DROP,
    cap = 1 + Math.min(1, (n - 1) * 0.06);
  if (x < D.lendario * cap && n >= 6) {
    const k = tira(EPIC);
    return k && newItem(k, 3);
  }
  if (x < (D.lendario + D.epico) * cap && n >= 3) {
    const k = tira(EPIC);
    return k && newItem(k, 2);
  }
  if (x < D.raro + D.epico) {
    const k = tira(RARE);
    return k && newItem(k, 1);
  }
  return null;
}
function rollBoss() {
  if (RND() * 100 < DROP.mitico) return newItem('missil', 4);
  const n = run?.n || 1,
    l = RND() < 0.35 ? EPIC : RARE,
    k = pick(l.filter(k => podeCair(k, n)));
  return newItem(k, l === EPIC ? (n >= 6 && RND() < 0.12 ? 3 : 2) : 1);
}
const newItem = (k, r) => ({ id: S.nid++, k, r, l: 1 });
