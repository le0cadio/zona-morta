// ---------- setas dos amigos ----------
// Cada amigo tem uma cor, a mesma na seta e no mapa. Na tela, a seta fica em cima dele, mesmo atrás de parede;
// fora da tela, ela vai para a borda e aponta para onde virar.
const COR_AMIGO = ['#5dff9a', '#5ac8ff', '#ffb0f0', '#ffd34a'];
const setas = new Map(),
  _sv = new T3.Vector3();
const corAmigo = c =>
  COR_AMIGO[
    Math.max(
      0,
      [...net.all().values()]
        .map(p => p.code)
        .sort()
        .indexOf(c),
    ) % COR_AMIGO.length
  ];
// onde está cada amigo, visto daqui; quem está na ilha do outro mundo aparece no portal que leva até lá
function ondeAmigos() {
  const v = [];
  if (mode !== 'play' && mode !== 'lobby') return v;
  for (const p of net.all().values()) {
    const cor = corAmigo(p.code);
    if (net.aqui(p)) {
      if (p.n)
        v.push({ c: p.code, nome: p.name, cor, x: p.x ?? p.n.x, y: p.y ?? p.n.y, z: p.z ?? p.n.z, caiu: !!p.down });
    } else if (mode === 'lobby' && S.max > FASES_M && p.loc === 'ilha' + (3 - S.mundo))
      v.push({ c: p.code, nome: p.name, cor, x: 8, y: 1.6, z: 38, longe: 'no mundo ' + (3 - S.mundo) });
  }
  return v;
}
// posição da seta em pixels e para onde ela aponta (0 é para baixo, em cima da cabeça)
function lugarSeta(a, w, h) {
  _sv.set(a.x, a.y + 3.1, a.z).project(cam);
  const x = (_sv.x * 0.5 + 0.5) * w,
    y = (0.5 - _sv.y * 0.5) * h;
  if (_sv.z < 1 && x > w * 0.1 && x < w * 0.8 && y > h * 0.17 && y < h * 0.76) return { x, y, g: 0, fora: false };
  let dx, dy;
  if (S.cam === 2) {
    dx = x - w / 2;
    dy = y - h / 2;
  } else {
    // dos lados: esquerda ou direita. Atrás: embaixo
    const q = Math.atan2(-(a.x - P.x), -(a.z - P.z)) - P.yaw;
    dx = -Math.sin(q);
    dy = Math.max(0, -Math.cos(q));
  }
  const l = Math.hypot(dx, dy) || 1;
  // elipse: fica longe dos botões dos cantos
  return {
    x: w / 2 + (dx / l) * w * 0.36,
    y: h / 2 + (dy / l) * h * 0.27,
    g: Math.atan2(-dx, dy),
    fora: true,
  };
}
function updSetas() {
  const L = ui || mode === 'cena' || scoped() ? [] : ondeAmigos(),
    vivos = new Set();
  if (L.length) cam.updateMatrixWorld();
  for (const a of L) {
    const d = Math.hypot(a.x - P.x, a.z - P.z);
    const s = lugarSeta(a, innerWidth, innerHeight);
    // do lado e à vista: a placa com o nome já basta
    if (d < 5 && !s.fora) continue;
    vivos.add(a.c);
    let e = setas.get(a.c);
    if (!e) {
      e = document.createElement('div');
      e.className = 'seta';
      e.innerHTML = '<i></i><span></span>';
      $('setas').append(e);
      setas.set(a.c, e);
    }
    const t = a.nome + (a.caiu ? ' caiu, ' : ' ') + (a.longe || Math.round(d) + ' m');
    if (e.dataset.t !== t) {
      e.dataset.t = t;
      e.lastChild.textContent = t;
    }
    e.style.color = a.caiu ? '#ff5a4a' : a.cor;
    e.classList.toggle('caiu', !!a.caiu);
    e.classList.toggle('fora', s.fora);
    e.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`;
    e.firstChild.style.transform = `translate(-50%,-50%) rotate(${s.g.toFixed(2)}rad)`;
  }
  for (const [c, e] of setas)
    if (!vivos.has(c)) {
      e.remove();
      setas.delete(c);
    }
}
