// ---------- conta de dono ----------
// Só uma conta tem tudo o tempo todo e o nome dourado. O código dela é público, então ele sozinho não prova nada:
// quem prova é uma chave que fica só no aparelho do dono. Aqui no repositório está apenas a metade pública,
// que serve para conferir a assinatura e não para criar uma.
const DONO = {
  c: '7CHSE7',
  x: '8ybwhV49HSnmJLPpFmL6RYgIZjQw2sDkaYixWF4N0Sc',
  y: 'JeVXWYrzOhKmo9GdM0M6JfdFt7u-uTgAd-rVEJkxvNU',
  onde: 'zona-morta-dono',
};
const CURVA = { name: 'ECDSA', namedCurve: 'P-256' },
  ASSINA = { name: 'ECDSA', hash: 'SHA-256' };
let ehDono = false,
  chaveDono = null;
const jwkDono = d => ({ kty: 'EC', crv: 'P-256', x: DONO.x, y: DONO.y, ...(d ? { d } : {}) }),
  emB64 = b => btoa(String.fromCharCode(...new Uint8Array(b))),
  deB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)),
  // quem pergunta entra no texto: a resposta dada a um amigo não serve para enganar outro
  fraseDono = (nonce, para, sala = '') => new TextEncoder().encode(`zona-morta|${DONO.c}|${para}|${sala}|${nonce}`);
async function assinaDono(nonce, para, sala) {
  return emB64(await crypto.subtle.sign(ASSINA, chaveDono, fraseDono(nonce, para, sala)));
}
async function confereDono(s, nonce, para, sala) {
  try {
    const k = await crypto.subtle.importKey('jwk', jwkDono(), CURVA, false, ['verify']);
    return await crypto.subtle.verify(ASSINA, k, deB64(String(s).slice(0, 200)), fraseDono(nonce, para, sala));
  } catch (e) {
    return false;
  }
}
// a chave só vale se assinar de um jeito que a metade pública reconhece
async function abreChave(d) {
  const antes = chaveDono;
  try {
    chaveDono = await crypto.subtle.importKey('jwk', jwkDono(d), CURVA, false, ['sign']);
    if (await confereDono(await assinaDono('teste', DONO.c), 'teste', DONO.c)) return true;
  } catch (e) {}
  chaveDono = antes;
  return false;
}
// ao abrir o jogo: a chave guardada neste aparelho é conferida de novo
async function ligaDono() {
  let d = null;
  try {
    d = localStorage.getItem(DONO.onde);
  } catch (e) {}
  ehDono = !!d && S.code === DONO.c && (await abreChave(d));
  if (ehDono) viraDono();
  else document.body.classList.remove('dono');
  return ehDono;
}
const pareceChave = t => /^\s*DONO-[\w-]{40,50}\s*$/.test(t);
async function ativaDono(t) {
  const d = t.trim().slice(5);
  if (S.code !== DONO.c) return tip('Esta chave não é desta conta');
  if (!(await abreChave(d))) return tip('Chave errada');
  try {
    localStorage.setItem(DONO.onde, d);
  } catch (e) {}
  ehDono = true;
  viraDono();
  store.save();
  toast('Conta de dono ativada');
  if (mode === 'lobby') loadout();
  hud();
}
function viraDono() {
  document.body.classList.add('dono');
  encheDono();
  if (mode === 'lobby') recargaDono();
  if (me) dress();
}
// Poções cheias na ilha e em cada fase nova; no meio da luta elas acabam, como para todos.
// Fechar o jogo ou cair e voltar para a mesma fase não enche de novo.
function recargaDono(fase = '') {
  if (!ehDono || (!fase && restaurando)) return;
  if (!fase || S.cheio !== fase) S.pots = POTS;
  S.cheio = fase;
}
// o que é infinito fica fora do save que se copia: no outro aparelho, a chave devolve tudo
const semFartura = s => ({
  ...s,
  silver: 0,
  gold: 0,
  mat: {},
  am: {},
  inv: START(),
  eq: [1],
  mel: 2,
  own: [],
  pots: 0,
});
// Só o que se guarda e se gasta fora da luta. Vida, colete, dano, pente e o limite de 10 poções são os de todo mundo.
const FARTURA = 999999;
function encheDono() {
  if (!ehDono) return;
  // o save de outra conta foi aberto neste aparelho: ela não herda nada
  if (S.code !== DONO.c) {
    ehDono = false;
    document.body.classList.remove('dono');
    return;
  }
  S.silver = Math.max(S.silver, FARTURA);
  S.gold = Math.max(S.gold, FARTURA);
  for (const k in MATS) S.mat[k] = Math.max(S.mat[k], 9999);
  // cada arma vem na raridade em que ela costuma cair para todos, no nível 1
  for (const k in WEAP)
    if (LEVA(k) && !S.inv.some(w => w.k === k) && !run?.items.some(w => w.k === k)) S.inv.push(newItem(k, raroDe(k)));
  for (const k in WEAP) if (!WEAP[k].melee && LEVA(k)) S.am[k] = Math.max(S.am[k] || 0, WEAP[k].mag * 3); // o máximo que se leva para a fase
  const tem = new Set(S.own);
  for (const k of [...Object.keys(HATS), ...Object.keys(FITS), ...Object.keys(COSTAS).map(ownC)])
    if (!tem.has(k)) S.own.push(k);
}
const raroDe = k => (k === 'missil' ? 4 : EPIC.includes(k) ? 3 : RARE.includes(k) ? 1 : 0);
