// Sorteio com semente: dois aparelhos geram a mesma fase
let RND = Math.random;
function seeded(seed, f) {
  let a = seed >>> 0;
  RND = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return f();
  } finally {
    RND = Math.random;
  }
}
const newSeed = () => Math.floor(Math.random() * 4294967296);
function shuffle(l) {
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(RND() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}
const VERSAO = '24/12, 20h';
