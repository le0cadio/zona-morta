// ---------- vantagens ----------
// Vencer uma fase e arriscar a próxima dá direito a uma vantagem, escolhida entre três. Ela vale até sair ou cair.
// Ficam guardadas em texto dentro da partida, para sobreviver a fechar o jogo.
const VANTAGEM = {
  vida: ['Coração forte', '+20 de vida máxima'],
  dano: ['Mão firme', '+12% de dano'],
  pele: ['Pele grossa', '-12% de dano recebido'],
  recarga: ['Dedos rápidos', 'Recarrega 20% mais rápido'],
  veloz: ['Pé leve', 'Anda e corre 7% mais rápido'],
  sede: ['Fôlego', '+4 de vida por inimigo eliminado'],
  prata: ['Olho de lince', '+30% de prata do chão'],
  colete: ['Prevenido', 'Começa cada fase com 35 de colete'],
};
const VEZES = 2; // a mesma vantagem soma no máximo duas vezes
const listaV = t => (t || '').split(',').filter(k => VANTAGEM[k]);
const vant = k => (run?.vant ? listaV(run.vant).filter(q => q === k).length : 0);
// as três opções são sorteadas uma vez por vitória: abrir a tela de novo não troca
function ofertaV() {
  if (!run.vof) {
    const L = Object.keys(VANTAGEM).filter(k => vant(k) < VEZES);
    for (let i = L.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [L[i], L[j]] = [L[j], L[i]];
    }
    run.vof = L.slice(0, 3).join(',');
    run.vsel = '';
  }
  return listaV(run.vof);
}
function escolheV(k) {
  if (!ofertaV().includes(k)) return;
  run.vsel = k;
  winPanel();
}
// ao começar a fase seguinte com a mesma mochila; quem não escolheu leva a primeira
function aplicaV() {
  if (!run.vof) return;
  const k = run.vsel || listaV(run.vof)[0];
  run.vof = run.vsel = '';
  if (!k) return;
  run.vant = [...listaV(run.vant), k].join(',');
  feed('Vantagem: ' + VANTAGEM[k][0], '#9be36a');
}
const nomesV = () => {
  const L = listaV(run?.vant);
  return [...new Set(L)].map(k => VANTAGEM[k][0] + (vant(k) > 1 ? ' x' + vant(k) : '')).join(', ');
};
const telaV = () => {
  const L = ofertaV();
  if (!L.length) return '';
  return `<p>Se seguir, escolha uma vantagem. Ela vale até você sair ou cair.${run.vant ? ' Você já tem: ' + nomesV() + '.' : ''}</p><div class="vants">${L.map(
    k =>
      `<button data-a="vant" data-k="${k}" aria-pressed="${run.vsel === k}"><b>${VANTAGEM[k][0]}</b><small>${VANTAGEM[k][1]}</small></button>`,
  ).join('')}</div>`;
};
