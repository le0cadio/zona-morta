// ---------- botão de desligar ----------
// O jogo roda no aparelho de cada um, então desligar o site não tira ninguém. Por isso, a cada 30 segundos, ele pergunta
// ao site se está pausado. Se estiver, grava tudo e sai na hora, até no meio da fase. Quem liga e desliga: npm run pausa
let desligando = false;
function desliga() {
  if (desligando) return;
  desligando = true;
  if (S.t) store.save();
  location.replace('pausado.html');
}
async function confereEstado() {
  try {
    const r = await fetch('estado.json', { cache: 'no-store' });
    if (r.ok && (await r.json()).pausado === true) desliga();
  } catch (e) {
    // sem internet o jogo continua: só sai quando o site confirma a pausa
  }
}
// no computador de quem desenvolve o jogo e nos testes, só confere quando pedem
if (location.protocol.startsWith('http') && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
  confereEstado();
  setInterval(confereEstado, 30000);
  document.addEventListener('visibilitychange', () => document.hidden || confereEstado());
}
