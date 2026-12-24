// Conquistas: k é o contador, g é a meta
const ACH = [
  { id: 'p1', n: 'Primeiro sangue', d: 'Elimine 1 bot', k: 'bot', g: 1, s: 20 },
  { id: 'p2', n: 'Limpeza', d: 'Elimine 250 bots', k: 'bot', g: 250, s: 300 },
  { id: 'h1', n: 'Na mosca', d: '10 eliminações na cabeça', k: 'cabeca', g: 10, s: 60 },
  { id: 'h2', n: 'Mira de aço', d: '100 eliminações na cabeça', k: 'cabeca', g: 100, s: 500 },
  { id: 'm1', n: 'Corpo a corpo', d: '50 eliminações com arma branca', k: 'faca', g: 50, s: 200 },
  { id: 'f1', n: 'Sombra', d: '10 golpes furtivos', k: 'furtivo', g: 10, s: 100 },
  { id: 'f2', n: 'Fantasma', d: 'Vença uma fase furtiva sem ser visto', k: 'fantasma', g: 1, s: 400 },
  { id: 'c1', n: 'Caçador de chefes', d: 'Derrote 5 chefes', k: 'chefe', g: 5, s: 250 },
  { id: 'c2', n: 'Apaga-fogo', d: 'Derrote o Cavaleiro de Fogo', k: 'cavaleiro', g: 1, s: 200 },
  { id: 'c3', n: 'Sobrevivente', d: 'Escape da Máquina', k: 'maquina', g: 1, s: 200 },
  { id: 'w1', n: 'Domador', d: 'Dome um bicho e monte nele', k: 'minhoca', g: 1, s: 120 },
  { id: 'b1', n: 'Curioso', d: 'Abra 30 baús', k: 'bau', g: 30, s: 150 },
  { id: 'e1', n: 'Explorador', d: 'Vença uma fase de cada cenário', k: 'cenarios', g: 7, s: 200 },
  { id: 'e2', n: 'Fundo do poço', d: 'Chegue à fase 12', k: 'fase', g: 11, s: 800 },
  { id: 's1', n: 'Rato de túnel', d: 'Use 15 passagens secretas ou cofres', k: 'segredo', g: 15, s: 200 },
  { id: 'g1', n: 'Dupla', d: 'Vença uma fase com um amigo', k: 'junto', g: 1, s: 150 },
  { id: 'g2', n: 'Anjo da guarda', d: 'Levante amigos 5 vezes', k: 'levantou', g: 5, s: 150 },
  { id: 'r1', n: 'Uma em cem', d: 'Consiga a RPG', k: 'rpg', g: 1, s: 500 },
];
function ct(k, n = 1, set) {
  S.ct[k] = set ? Math.max(S.ct[k] || 0, n) : (S.ct[k] || 0) + n;
  for (const a of ACH)
    if (a.k === k && S.ct[k] >= a.g && !S.ach.includes(a.id)) {
      S.ach.push(a.id);
      S.silver += a.s;
      toast('Conquista: ' + a.n);
      feed('+' + a.s + ' prata', '#ffc72e');
      snd.play('win');
      const d = DANCES.find(d => d.need === S.ach.length);
      if (d) feed('Dança liberada: ' + d.n, '#c9b8ff');
      store.save();
    }
}
// gestos: só emojis e danças, sem texto. As danças liberam com conquistas
const EMOJI = ['👋', '👍', '😂', '❤️', '😮', '🔥', '🆘', '👀'];
const DANCES = [
  { n: 'Balanço', need: 0 },
  { n: 'Robô', need: 2 },
  { n: 'Giro', need: 5 },
  { n: 'Onda', need: 8 },
  { n: 'Vitória', need: 12 },
];
