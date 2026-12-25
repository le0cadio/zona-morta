// Missões dos moradores
const QUEST = {
  bau: [n => `Abra ${n} baús`, [4, 7], 9],
  tranca: [n => `Arrombe ${n} baús trancados`, [1, 3], 32],
  bot: [n => `Elimine ${n} bots`, [12, 24], 3.2],
  faca: [n => `Elimine ${n} bots com arma branca`, [5, 12], 8],
  cabeca: [n => `Acerte ${n} eliminações na cabeça`, [4, 9], 9],
  fase: [n => `Vença ${n} ${n > 1 ? 'fases' : 'fase'}`, [1, 2], 75],
  chefe: [n => `Derrote ${n} ${n > 1 ? 'chefes' : 'chefe'}`, [1, 2], 70],
};
const NPCS = ['Nina', 'Davi', 'Rosa'];
// no mundo 2 os moradores têm o nome ao contrário e falam de infectados
const nomeNpc = i => {
  const n = NPCS[i];
  if (S.mundo !== 2) return n;
  const r = [...n.toLowerCase()].reverse().join('');
  return r[0].toUpperCase() + r.slice(1);
};
const qText = q => {
  const t = QUEST[q.k][0](q.n);
  return S.mundo === 2 ? t.replace('bots', 'infectados') : t;
};
function newQ(i) {
  const used = S.qs.map(q => q?.k);
  const k = i === 0 && !S.qd ? 'bau' : pick(Object.keys(QUEST).filter(k => !used.includes(k))),
    d = QUEST[k],
    n = k === 'bau' && !S.qd ? 5 : Math.round(rnd(d[1][0], d[1][1])),
    l = nivel();
  return (S.qs[i] = {
    k,
    n,
    p: 0,
    on: 0,
    s: Math.round((n * d[2] * (1 + l * 0.06)) / 5) * 5 + 20,
    g: ['fase', 'chefe', 'tranca'].includes(k) ? 2 * n : RND() < 0.35 ? 1 : 0,
  });
}
function quest(k) {
  let ch = 0;
  S.qs.forEach((q, i) => {
    if (!q || !q.on || q.k !== k || q.p >= q.n) return;
    q.p++;
    ch = 1;
    if (q.p >= q.n) {
      toast('Missão concluída');
      feed('Fale com ' + nomeNpc(i) + ' no lobby', '#ffe2a8');
      snd.play('win');
    } else feed(`Missão: ${q.p} de ${q.n}`, '#ffe2a8');
  });
  if (ch) store.save();
}

const today = () => {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
};
const daily = k => {
  if (!S[k] || S[k].d !== today()) S[k] = { d: today(), n: 0, ids: [] };
  return S[k];
};
const FISH_MAX = 15,
  CRYSTALS = 12;
