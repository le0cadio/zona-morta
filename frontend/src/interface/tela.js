// ---------- tela presa ----------
// O Safari amplia e arrasta a página com dois toques rápidos, mesmo com o zoom desligado.
// Aqui a página não sai do lugar: só o miolo das janelas rola, e só na vertical.
const presa = (() => {
  const rola = e => {
      const b = e?.closest?.('#panel .miolo, #panel .partes, #panel .body');
      return b && b.scrollHeight > b.clientHeight + 1 ? b : null;
    },
    campo = e => !!e?.closest?.('input,textarea,select');
  let y0 = 0,
    x0 = 0,
    andou = false,
    ult = 0;
  const volta = () => {
    // com o teclado aberto o Safari precisa mover a página; ela volta quando ele fecha
    if (campo(document.activeElement) && document.activeElement.type !== 'range') return;
    if (scrollX || scrollY || document.documentElement.scrollTop || document.body.scrollTop) {
      scrollTo(0, 0);
      document.documentElement.scrollTop = document.body.scrollTop = 0;
    }
  };
  const o = { passive: false, capture: true };
  addEventListener(
    'touchstart',
    e => {
      y0 = e.touches[0].clientY;
      x0 = e.touches[0].clientX;
      andou = false;
    },
    { passive: true, capture: true },
  );
  addEventListener(
    'touchmove',
    e => {
      if (Math.hypot(e.touches[0].clientX - x0, e.touches[0].clientY - y0) > 10) andou = true;
      if (campo(e.target)) return;
      const b = e.touches.length === 1 && rola(e.target),
        dy = b ? e.touches[0].clientY - y0 : 0;
      // no fim da rolagem o arrasto passaria para a página
      const ponta =
        b && ((dy > 0 && b.scrollTop <= 0) || (dy < 0 && b.scrollTop + b.clientHeight >= b.scrollHeight - 1));
      if ((!b || ponta) && e.cancelable) e.preventDefault();
    },
    o,
  );
  addEventListener(
    'touchend',
    e => {
      // com outro dedo na tela não existe zoom por dois toques
      if (e.touches.length) return;
      const t = Date.now(),
        rapido = t - ult < 350;
      ult = t;
      if (!rapido || campo(e.target) || !e.cancelable) return;
      // segundo toque rápido: impede o zoom e refaz o clique que o navegador deixaria de mandar
      e.preventDefault();
      if (!andou) e.target.closest?.('button,[data-a],a')?.click();
    },
    o,
  );
  for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick'])
    addEventListener(k, e => e.preventDefault(), o);
  addEventListener('scroll', volta, true);
  addEventListener('focusout', () => setTimeout(volta, 60));
  addEventListener('orientationchange', () => setTimeout(volta, 250));
  window.visualViewport?.addEventListener('resize', volta);
  window.visualViewport?.addEventListener('scroll', volta);
  return { volta };
})();
