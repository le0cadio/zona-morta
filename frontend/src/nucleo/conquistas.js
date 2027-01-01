// Conquistas: k é o contador, g é a meta, s é a prata e h é o chapéu exclusivo que ela libera
const A_ = (id, c, n, d, k, g, s, h) => ({ id, c, n, d, k, g, s, h });
const ACH = [
  A_('p1', 'Combate', 'Primeiro sangue', 'Elimine 1 bot', 'bot', 1, 20),
  A_('p3', 'Combate', 'Aquecido', 'Elimine 50 bots', 'bot', 50, 60),
  A_('p2', 'Combate', 'Limpeza', 'Elimine 250 bots', 'bot', 250, 150),
  A_('p4', 'Combate', 'Exército de um', 'Elimine 1000 bots', 'bot', 1000, 500),
  A_('h1', 'Combate', 'Na mosca', '10 eliminações na cabeça', 'cabeca', 10, 60),
  A_('h2', 'Combate', 'Mira de aço', '100 eliminações na cabeça', 'cabeca', 100, 250),
  A_('m1', 'Combate', 'Corpo a corpo', '50 eliminações com arma branca', 'faca', 50, 100),
  A_('m2', 'Combate', 'Açougueiro', '200 eliminações com arma branca', 'faca', 200, 250),
  A_('q1', 'Combate', 'Tripla', 'Elimine 3 em sequência', 'combo', 3, 50),
  A_('q2', 'Combate', 'Imparável', 'Elimine 6 em sequência', 'combo', 6, 120, 'tv'),
  A_('x1', 'Combate', 'Bum', '15 eliminações com explosão', 'explosao', 15, 80),
  A_('x2', 'Combate', 'Cavalaria', '10 eliminações montado', 'montado', 10, 100),
  A_('f1', 'Furtividade', 'Sombra', '10 golpes furtivos', 'furtivo', 10, 50),
  A_('f3', 'Furtividade', 'Ninguém viu', '60 golpes furtivos', 'furtivo', 60, 200),
  A_('f2', 'Furtividade', 'Fantasma', 'Vença uma fase furtiva sem alarme', 'fantasma', 1, 200),
  A_('c1', 'Chefes', 'Caçador de chefes', 'Derrote 5 chefes', 'chefe', 5, 120),
  A_('c4', 'Chefes', 'Terror dos chefes', 'Derrote 25 chefes', 'chefe', 25, 400),
  A_('c2', 'Chefes', 'Apaga-fogo', 'Derrote o Cavaleiro de Fogo', 'cavaleiro', 1, 100),
  A_('c3', 'Chefes', 'Sobrevivente', 'Escape da Máquina', 'maquina', 1, 100),
  A_('c5', 'Chefes', 'Quebra-gelo', 'Derrote o Yeti', 'yeti', 1, 120, 'yeti'),
  A_('c7', 'Chefes', 'Isca de barril', 'Derrote o Verme Colossal', 'colosso', 1, 120, 'verme'),
  A_('c8', 'Chefes', 'Banho gelado', 'Derrote o Golem de Magma', 'golem', 1, 150, 'magma'),
  A_('g9', 'Amigos', 'Mão na mão', 'Faça 5 trocas com amigos', 'troca', 5, 150),
  A_('z0', 'Mundo 2', 'Do outro lado', 'Chegue ao mundo invertido', 'avesso', 1, 200),
  A_('z1', 'Mundo 2', 'Costureiro', 'Feche 12 fendas', 'fenda', 12, 200),
  A_('z2', 'Mundo 2', 'Sem cura', 'Elimine 150 infectados', 'infectado', 150, 400, 'cerebro'),
  A_('z3', 'Mundo 2', 'Entregador', 'Leve 9 núcleos ao farol', 'nucleo', 9, 200),
  A_('z4', 'Mundo 2', 'Caçador do avesso', 'Derrote 4 chefes diferentes do mundo 2', 'chefes2', 4, 400, 'chifres'),
  A_('z5', 'Mundo 2', 'Quem é você?', 'Derrote o seu Eco', 'eco', 1, 600),
  A_('x3', 'Aventura', 'Rolo compressor', 'Atropele 25 inimigos montado', 'atropelo', 25, 150),
  A_('c6', 'Chefes', 'Pula-corda', 'Pule 5 anéis do Yeti', 'desvio', 5, 80),
  A_('w1', 'Aventura', 'Domador', 'Dome um bicho e monte nele', 'minhoca', 1, 60),
  A_('b1', 'Aventura', 'Curioso', 'Abra 30 baús', 'bau', 30, 80),
  A_('b2', 'Aventura', 'Caça-tesouro', 'Abra 150 baús', 'bau', 150, 250),
  A_('b3', 'Aventura', 'Quebra tudo', 'Quebre 80 objetos', 'quebra', 80, 80, 'cone'),
  A_('e1', 'Aventura', 'Explorador', 'Vença uma fase de cada cenário', 'cenarios', 7, 100),
  A_('e3', 'Aventura', 'Novato não mais', 'Vença 3 fases', 'fase', 3, 60),
  A_('e2', 'Aventura', 'Veterano', 'Vença 11 fases', 'fase', 11, 400),
  A_('e4', 'Aventura', 'Lenda da Zona', 'Vença 40 fases', 'fase', 40, 1000),
  A_('s1', 'Aventura', 'Rato de túnel', 'Use 15 passagens secretas ou cofres', 'segredo', 15, 100),
  A_('v1', 'Aventura', 'Coisa estranha', 'Vença uma fase com evento', 'evento', 1, 80),
  A_('v2', 'Aventura', 'Já vi de tudo', 'Vença com os 5 eventos diferentes', 'evento', 5, 250, 'bolo'),
  A_('r1', 'Aventura', 'Uma em cem', 'Consiga a RPG', 'rpg', 1, 250),
  A_('i1', 'Façanhas', 'Intocável', 'Vença uma fase sem levar dano', 'intacto', 1, 300),
  A_('i2', 'Façanhas', 'Por um fio', 'Vença uma fase com 12 de vida ou menos', 'porumfio', 1, 100),
  A_('i3', 'Façanhas', 'Relâmpago', 'Vença uma fase em menos de 3min20', 'rapido', 1, 100),
  A_('i4', 'Façanhas', 'Teimoso', 'Caia 10 vezes e continue jogando', 'caiu', 10, 80, 'balde'),
  A_('a1', 'Façanhas', 'Gladiador', 'Chegue à onda 5 da arena', 'arena', 5, 50),
  A_('a2', 'Façanhas', 'Campeão da arena', 'Chegue à onda 15 da arena', 'arena', 15, 300),
  A_('d1', 'Ilha e gestos', 'Pé de valsa', 'Dance 5 vezes', 'danca', 5, 40),
  A_('d2', 'Ilha e gestos', 'Rei da pista', 'Dance 40 vezes', 'danca', 40, 100, 'galinha'),
  A_('d3', 'Ilha e gestos', 'Contagiante', 'Faça 15 inimigos dançarem com você', 'festa', 15, 120, 'disco'),
  A_('d4', 'Ilha e gestos', 'Expressivo', 'Use 20 emojis', 'emoji', 20, 50),
  A_('t1', 'Ilha e gestos', 'Pescador', 'Pesque 10 vezes', 'peixe', 10, 80),
  A_('t2', 'Ilha e gestos', 'Lobo do mar', 'Pesque 60 vezes', 'peixe', 60, 150, 'polvo'),
  A_('t3', 'Ilha e gestos', 'Alpinista', 'Termine a escalada', 'escalada', 1, 80),
  A_('t4', 'Ilha e gestos', 'Brilhante', 'Junte todos os cristais do dia', 'cristais', 1, 80),
  A_('g1', 'Amigos', 'Dupla', 'Vença uma fase com um amigo', 'junto', 1, 80),
  A_('g3', 'Amigos', 'Inseparáveis', 'Vença 15 fases com amigos', 'junto', 15, 300),
  A_('du1', 'Amigos', 'Primeiro sangue', 'Vença um duelo contra um amigo', 'duelo', 1, 80),
  A_('du2', 'Amigos', 'Duelista', 'Vença 10 duelos', 'duelo', 10, 250),
  A_('g2', 'Amigos', 'Anjo da guarda', 'Levante amigos 5 vezes', 'levantou', 5, 80),
];
function ct(k, n = 1, set) {
  S.ct[k] = set ? Math.max(S.ct[k] || 0, n) : (S.ct[k] || 0) + n;
  for (const a of ACH)
    if (a.k === k && S.ct[k] >= a.g && !S.ach.includes(a.id)) {
      S.ach.push(a.id);
      S.silver += a.s;
      // na luta com o chefe o aviso vai para o canto, sem tampar a tela
      if (mode === 'play' && boss) feed('Conquista: ' + a.n, '#ffd34a');
      else toast('Conquista: ' + a.n);
      feed('+' + a.s + ' prata', '#ffc72e');
      snd.play('win');
      const d = DANCES.find(d => d.need === S.ach.length);
      if (d) feed('Dança liberada: ' + d.n, '#c9b8ff');
      if (a.h && !S.own.includes(a.h)) {
        S.own.push(a.h);
        feed('Chapéu liberado: ' + HATS[a.h][0], '#9be36a');
      }
      store.save();
    }
}
// gestos: só emojis e danças, sem texto. As danças liberam com conquistas
const EMOJI = ['👋', '👍', '😂', '❤️', '😮', '🔥', '🆘', '👀', '🎉', '💀', '🐔', '😎'];
const DANCES = [
  { n: 'Balanço', k: 'balanco', need: 0 },
  { n: 'Robô', k: 'robo', need: 2, v: 2.6 },
  { n: 'Giro', k: 'giro', need: 4 },
  { n: 'Onda', k: 'onda', need: 6, v: 1.6 },
  { n: 'Vitória', k: 'vitoria', need: 8 },
  { n: 'Polichinelo', k: 'polichinelo', need: 1, v: 1.7 },
  { n: 'Zumbi', k: 'zumbi', need: 3, v: 1.5 },
  { n: 'Batidão', k: 'batidao', need: 10, v: 2.6 },
  { n: 'Deslize', k: 'deslize', need: 13, v: 1.8 },
  { n: 'Minhocão', k: 'minhocao', need: 16, v: 1.7 },
  { n: 'Bananeira', k: 'bananeira', need: 20, v: 1.8 },
  { n: 'Mortal', k: 'mortal', need: 25 },
  { n: 'Foguete', k: 'foguete', need: 30 },
];
