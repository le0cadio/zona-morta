// ---------- por que você caiu ----------
// Todo dano chega com a origem. A tela de queda diz quem foi e o que fazer diferente da próxima vez.
const CULPA = {
  soldado: ['Soldado', 'Lute atrás de uma parede e recarregue escondido.'],
  corredor: ['Corredor', 'Ele só machuca de perto. Ande para trás atirando.'],
  atirador: ['Atirador', 'O feixe vermelho avisa o tiro. Saia da linha ou se esconda.'],
  pesado: ['Pesado', 'A escopeta dele é fraca de longe. Mantenha distância.'],
  granadeiro: ['Granadeiro', 'A granada demora a estourar. Corra para longe dela.'],
  escudo: ['Escudeiro', 'O escudo só protege a frente. Dê a volta.'],
  capitao: ['Capitão', 'Elimine a escolta antes e use as casas como proteção.'],
  espreitador: ['Espreitador', 'Ele chega por trás. Vire quando ouvir passos.'],
  cachorro: ['Cachorro', 'Atire antes que ele chegue perto.'],
  fera: ['Fera', 'Ela corre direto para você. Atire antes de chegar perto.'],
  chefe: ['Chefe', 'Ele atira em rajadas. Saia do esconderijo só na pausa.'],
  cavaleiro: ['Cavaleiro de Fogo', 'Espere a faixa ficar vermelha e saia de lado. No círculo, pule.'],
  maquina: ['Máquina', 'Não dá para vencer na força. Fuja até o tempo dela acabar.'],
  yeti: ['Yeti', 'Pule quando a onda de gelo chegar e saia da sombra das pedras.'],
  colosso: ['Verme Colossal', 'O círculo no chão mostra onde ele vai sair. Saia de cima.'],
  golem: ['Golem', 'Atraia o golem para perto de um hidrante e estoure o hidrante.'],
  escorpia: ['Escórpia', 'O ferrão avisa antes. Saia de lado e ataque depois do golpe.'],
  afogado: ['Afogado', 'Saia da frente quando ele se preparar e ataque depois do golpe.'],
  viuva: ['Viúva', 'Destrua os ovos primeiro.'],
  wendigo: ['Wendigo', 'Quando ele sumir, saia do círculo no chão: é ali que ele volta.'],
  dragao: ['Dragão', 'Ele solta pedras do alto e depois investe. Saia das sombras no chão.'],
  reicroc: ['Rei Crocodilo', 'Ele descansa depois do salto ou de bater na parede. Ataque nessa hora.'],
  abominacao: ['Abominação', 'Ela é lenta. Ande em volta e atire.'],
  dragonete: ['Dragonete', 'É pequeno e corre no chão. Derrube e monte.'],
  brasinha: ['Brasinha', 'Saia do círculo antes da bola cair. Quando ele pousar, bata e recue.'],
  serpe: ['Serpe das Dunas', 'Os três círculos mostram o caminho do mergulho. Saia de lado.'],
  bafo: ['Bafo Verde', 'O gás fica no chão. Não pare de andar e saia da frente da boca dele.'],
  geada: ['Geada', 'Pule o anel e fuja do gelo no chão, que deixa você lento.'],
  trovoada: ['Trovoada', 'O círculo amarelo mostra onde o raio cai. Você tem um segundo.'],
  magmar: ['Dente de Magma', 'Ele deixa lava onde a bola cai. Lute em outro lugar do mapa.'],
  gemeos: ['Duas-Cabeças', 'As duas cabeças sopram para os lados. O meio fica livre.'],
  rei: ['Rei das Chamas', 'Ele usa tudo. Olhe para o chão: todo ataque avisa antes.'],
  eco: ['Eco', 'Ele atira, some e salta. Quando sumir, saia do círculo.'],
  zumbi: ['Zumbi', 'Um sozinho é lento. Não deixe que cerquem você.'],
  veloz: ['Zumbi veloz', 'Atire nele antes dos outros.'],
  cuspidor: ['Cuspidor', 'O ácido fica no chão. Não pare de andar.'],
  inchado: ['Inchado', 'Ele explode ao morrer. Atire de longe.'],
  gritador: ['Gritador', 'Elimine primeiro: o grito chama os outros.'],
  vulto: ['Vulto', 'Quando ele some, volta atrás de você. Vire e atire.'],
  casco: ['Zumbi de casco', 'O casco protege as costas. Ataque de frente.'],
  guardiao: ['Guardião', 'Pule quando o anel chegar perto e ataque depois.'],
  reflexo: ['Reflexo', 'Quebre os reflexos antes de atacar o Eco.'],
  minhoca: ['Minhoca', 'Saia do círculo antes de ela pular, ou monte nela.'],
  pantera: ['Pantera', 'Ela se ergue antes de morder. Derrube e monte.'],
  urso: ['Urso', 'Ele se ergue antes de bater. Derrube e monte.'],
  lacraia: ['Lacraia gigante', 'Ela se ergue antes de morder. Derrube e monte.'],
  aranha: ['Aranha gigante', 'Ela se ergue antes de morder. Derrube e monte.'],
  cervo: ['Cervo morto', 'Ele se ergue antes de bater. Derrube e monte.'],
  rodeio: ['Queda do rodeio', 'Empurre o controle para o lado contrário da inclinação.'],
  fogo: ['Fogo', 'Fogo no chão queima enquanto você estiver em cima. Dê a volta.'],
  lava: ['Lava', 'Dê a volta na lava. Ela queima enquanto você estiver em cima.'],
  acido: ['Ácido', 'A poça some sozinha. Espere ou dê a volta.'],
  desabou: ['Casa caindo', 'Fique longe das casas quando o chefe investir ou o chão tremer.'],
  pedra: ['Pedra caindo', 'A sombra no chão mostra onde ela cai.'],
  ar: ['Falta de ar', 'Procure um cilindro azul antes de o ar chegar a 25.'],
  propria: ['Sua própria explosão', 'Dê uns passos para trás antes de usar explosivo.'],
  explosao: ['Explosão', 'Fique longe de barris e granadas.'],
};
const culpaDe = s => (Object.hasOwn(CULPA, s) ? s : '');
// guarda o dano dos últimos segundos, para apontar quem mais pesou na queda e não só o último arranhão
function anotaDor(s, d) {
  s = culpaDe(s);
  const D = (P.dores ||= []);
  D.push({ s, d, t: time });
  while (D.length && (D.length > 60 || time - D[0].t > 12)) D.shift();
}
function causaDaQueda() {
  const D = P.dores || [],
    m = {};
  for (const q of D) if (q.s) m[q.s] = (m[q.s] || 0) + q.d;
  const L = Object.entries(m).sort((a, b) => b[1] - a[1]);
  if (!L.length) return null;
  const tot = L.reduce((a, q) => a + q[1], 0),
    [s, d] = L[0];
  return { s, n: CULPA[s][0], dica: CULPA[s][1], pc: Math.round((d / tot) * 100) };
}
function textoQueda() {
  const c = causaDaQueda();
  if (!c) return '';
  return `<p class="causa"><strong>Quem te derrubou: ${c.n}</strong>${c.pc < 95 ? `<small>${c.pc}% do dano no fim da luta</small>` : ''}<span>${c.dica}</span></p>`;
}
