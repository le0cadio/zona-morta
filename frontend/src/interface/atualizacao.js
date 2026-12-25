// ---------- atualização dentro do jogo ----------
// A cada 10 minutos (e ao voltar para o app) compara os arquivos publicados com os que estão abertos.
// Se mudou, recarrega sozinho na ilha; nunca no meio de uma fase.
window.upd = (() => {
  const F = [
    'index.html',
    ...[...document.querySelectorAll('script[src^="src/"],link[href^="src/"]')].map(
      e => e.getAttribute('src') || e.getAttribute('href'),
    ),
  ];
  let base = null,
    novo = false,
    ult = 0,
    avisou = 0;
  const marca = async () =>
    (
      await Promise.all(
        F.map(async f => {
          const r = await fetch(f, { method: 'HEAD', cache: 'no-store' });
          const m = r.ok && (r.headers.get('etag') || r.headers.get('last-modified'));
          if (!m) throw 0;
          return m;
        }),
      )
    ).join('|');
  const aplicar = () => {
    net.recarrega();
    store.save();
    try {
      sessionStorage.setItem('zm-att', '1');
    } catch (x) {}
    location.reload();
  };
  async function checar() {
    ult = Date.now();
    try {
      const m = await marca();
      if (!base) base = m;
      else if (m !== base) {
        novo = true;
        tentar();
      }
    } catch (x) {
      /* sem rede: tenta na próxima */
    }
  }
  function tentar() {
    if (!novo || hold) return;
    if (mode === 'title') return aplicar();
    if (mode !== 'lobby') {
      if (!avisou) {
        avisou = 1;
        tip('Atualização pronta. Ela entra quando você voltar à ilha.');
      }
      return;
    }
    if (ui || askF) return void setTimeout(tentar, 4000);
    if (net.party()) {
      if (Date.now() - avisou > 6e5) {
        avisou = Date.now();
        ask('Atualização pronta. Atualizar agora? Você volta para o grupo.', aplicar, () => {}, 25);
      }
      return;
    }
    toast('Atualizando');
    setTimeout(aplicar, 900);
  }
  if (location.protocol.startsWith('http')) {
    checar();
    setInterval(checar, 6e5);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Date.now() - ult > 6e4) checar();
    });
  }
  return {
    checar,
    tentar,
    get novo() {
      return novo;
    },
  };
})();
try {
  if (sessionStorage.getItem('zm-att')) {
    sessionStorage.removeItem('zm-att');
    if (mode === 'title' && !$('go').disabled) {
      act('jogar');
      toast('Jogo atualizado');
    }
  }
} catch (x) {}
