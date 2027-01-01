// ---------- controles ----------
const gl = $('gl'); // O navegador só prende o mouse depois de um clique, e recusa por cerca de 1 s depois do Esc.
// Uma recusa não é definitiva: o aviso "Clique na tela" fica até dar certo.
let lkN = 0,
  lkT;
const preso = () => document.pointerLockElement === gl;
function lock(clique) {
  if (touch || noLock || ui || preso()) return;
  if (!gl.requestPointerLock) {
    noLock = true;
    return;
  }
  const nao = () => {
    if (clique && ++lkN >= 4 && !preso()) noLock = true;
    clearTimeout(lkT);
    lkT = setTimeout(() => {
      if (!ui && !preso() && navigator.userActivation?.isActive)
        try {
          gl.requestPointerLock()?.catch?.(() => {});
        } catch (x) {}
    }, 1300);
  };
  try {
    const p = gl.requestPointerLock();
    if (p && p.catch) p.catch(nao);
  } catch (e) {
    nao();
  }
}
document.addEventListener('pointerlockchange', () => {
  if (preso()) {
    lkN = 0;
    noLock = false;
  } else {
    inp.fire = inp.aim = false;
    if (!ui && mode === 'play' && $('emo').hidden) pausa();
  }
  live();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'play' && !ui && !hold) pausa();
});
const look = (dx, dy, k) => {
  const f = (k * S.sens * cam.fov) / 72;
  P.yaw -= dx * f;
  if (S.cam !== 2) P.pitch = clamp(P.pitch - dy * f, -1.4, 1.4);
};
if (!touch) {
  gl.addEventListener('mousedown', e => {
    if (ui) return;
    snd.on();
    const lk = document.pointerLockElement === gl;
    if (!lk && !noLock) {
      lock(true);
      return;
    }
    if (e.button === 0) {
      inp.fire = true;
      inp.fresh = true;
    }
    if (e.button === 2 && S.cam !== 2 && !isM(gun().w.k) && !WEAP[gun().w.k].thr) inp.aim = true;
  });
  addEventListener('mouseup', e => {
    if (e.button === 0) inp.fire = false;
    if (e.button === 2) inp.aim = false;
  });
  addEventListener('mousemove', e => {
    if (!ui && (document.pointerLockElement === gl || (noLock && mode !== 'title')))
      look(clamp(e.movementX, -200, 200), clamp(e.movementY, -200, 200), 0.0023);
  });
  addEventListener(
    'wheel',
    e => {
      if (!ui && mode !== 'title') swap(P.gi + (e.deltaY > 0 ? 1 : -1));
    },
    { passive: true },
  );
}
addEventListener('contextmenu', e => {
  if (e.target === gl || touch) e.preventDefault();
});
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey) return;
  const c = e.code;
  if (askF && (c === 'KeyY' || c === 'KeyN')) {
    act(c === 'KeyY' ? 'asksim' : 'asknao');
    return;
  }
  if (ui) {
    if (ui === 'bau' && (c === 'KeyE' || c === 'Enter')) {
      e.preventDefault();
      if (!e.repeat) act('pegatudo');
      return;
    }
    if ((ui === 'mochila' && c === 'KeyI') || (ui === 'mapa' && c === 'KeyM')) {
      act('fechar');
      return;
    }
    if (
      (c === 'Escape' || c === 'KeyP') &&
      ['inv', 'loja', 'vest', 'pausa', 'bau', 'mochila', 'mapa', 'quest', 'amigos', 'conq'].includes(ui)
    )
      act('fechar');
    return;
  }
  if (mode === 'title') return;
  if (/^(Arrow|Space)/.test(c)) e.preventDefault();
  if (e.repeat) return;
  K[c] = true;
  if (c === 'KeyR') reload();
  if (c === 'KeyE' && use) use.f();
  if (c === 'KeyV') camera();
  if (c === 'KeyI') act('mochila');
  if (c === 'KeyM') act('mapa');
  if (c === 'KeyB') act('emo');
  if (c === 'KeyH') usePot();
  if (c === 'KeyG') eat();
  if (c === 'KeyP' || c === 'Escape') pausa();
  if (/^Digit[1-8]$/.test(c) && +c[5] <= P.guns.length) swap(+c[5] - 1);
  if (c === 'KeyF') {
    inp.fire = true;
    inp.fresh = true;
  }
});
addEventListener('keyup', e => {
  K[e.code] = false;
  if (e.code === 'KeyF') inp.fire = false;
});
addEventListener('blur', () => {
  for (const q in K) K[q] = false;
  inp.fire = inp.jumpH = false;
});
if (!touch) $('use').addEventListener('click', () => use && use.f());
function pad() {
  document.body.classList.add('touch');
  $('pad').innerHTML = [
    ['fire', 'Atirar'],
    ['aim', 'Mirar'],
    ['jump', 'Pular'],
    ['crouch', 'Agachar'],
    ['rel', 'Recarregar'],
  ]
    .map(([k, n]) => `<button id="b-${k}" aria-label="${n}">${svg(k)}</button>`)
    .join('');
  const T = new Map();
  const JR = 58,
    dn = (e, o) => {
      e.preventDefault();
      snd.on();
      if (ui) return;
      T.set(e.pointerId, Object.assign({ x: e.clientX, y: e.clientY }, o));
    };
  gl.addEventListener('pointerdown', e => {
    if (ui) return;
    if (e.clientX < innerWidth * 0.4 && e.clientY > innerHeight * 0.45 && ![...T.values()].some(t => t.j)) {
      dn(e, { j: 1, ox: e.clientX, oy: e.clientY });
      $('stick').classList.add('on');
    } else dn(e, {});
  });
  $('b-fire').addEventListener('pointerdown', e => {
    dn(e, { f: 1 });
    if (!ui) {
      inp.fire = true;
      inp.fresh = true;
    }
  });
  const tapB = (k, f) =>
    $('b-' + k).addEventListener('pointerdown', e => {
      e.preventDefault();
      snd.on();
      if (!ui) f();
    });
  tapB('jump', () => (inp.jump = inp.jumpH = true));
  for (const k of ['pointerup', 'pointercancel', 'pointerleave'])
    $('b-jump').addEventListener(k, () => (inp.jumpH = false));
  tapB('crouch', () => {
    inp.crT = !inp.crT;
    if (inp.crT) inp.runT = false;
  });
  tapB('rel', reload);
  tapB('aim', () => {
    if (S.cam !== 2) inp.aim = !inp.aim;
  });
  addEventListener('pointermove', e => {
    const t = T.get(e.pointerId);
    if (!t || ui) return;
    if (t.j) {
      let x = (e.clientX - t.ox) / JR,
        y = (e.clientY - t.oy) / JR;
      const l = Math.hypot(x, y);
      J.run = l > 0.98;
      $('stick').classList.toggle('run', J.run);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      J.x = x;
      J.y = y;
      $('stick').firstElementChild.style.transform = `translate(${x * 34}px,${y * 34}px)`;
    } else {
      look(e.clientX - t.x, e.clientY - t.y, 0.0058);
      t.x = e.clientX;
      t.y = e.clientY;
    }
  });
  const up = e => {
    const t = T.get(e.pointerId);
    if (!t) return;
    T.delete(e.pointerId);
    if (t.j) {
      J.x = J.y = 0;
      J.run = false;
      $('stick').classList.remove('on', 'run');
      $('stick').firstElementChild.style.transform = '';
    }
    if (t.f) inp.fire = false;
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
}

// o recorte da câmera fica de um lado só: o outro lado pode usar a tela até o canto
function notch() {
  const a = screen.orientation?.angle ?? window.orientation ?? 0;
  document.body.dataset.notch = a === 90 ? 'l' : a === 270 || a === -90 ? 'r' : '';
}
addEventListener('orientationchange', () => setTimeout(notch, 200));
screen.orientation?.addEventListener?.('change', notch);
