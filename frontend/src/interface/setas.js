// ---------- setas dos amigos ----------
// Cada amigo tem uma cor, a mesma na seta e no mapa. Na tela, a seta fica em cima dele, mesmo atrás de parede;
// fora da tela, ela vai para a borda e aponta para onde virar.
const COR_AMIGO = ['#5dff9a', '#5ac8ff', '#ffb0f0', '#ffd34a'];
const setas = new Map(),
  _sv = new T3.Vector3();
const corAmigo = c => {
  // a ordem inclui você, então cada pessoa tem a mesma cor em todos os aparelhos
  const l = [net.me(), ...[...net.all().values()].map(p => p.code)].sort();
  return COR_AMIGO[Math.max(0, l.indexOf(c)) % COR_AMIGO.length];
};
// onde está cada amigo, visto daqui; quem está na ilha do outro mundo aparece no portal que leva até lá
function ondeAmigos() {
  const v = [];
  if ((mode !== 'play' && mode !== 'lobby') || run?.duelo) return v;
  for (const p of net.all().values()) {
    const cor = corAmigo(p.code);
    if (net.aqui(p)) {
      if (p.n)
        v.push({ c: p.code, nome: p.name, cor, x: p.x ?? p.n.x, y: p.y ?? p.n.y, z: p.z ?? p.n.z, caiu: !!p.down });
    } else if (mode === 'lobby') {
      const i = outrosMundos().findIndex(m => p.loc === 'ilha' + m);
      if (i >= 0)
        v.push({ c: p.code, nome: p.name, cor, x: PASSAGEM[i], y: 1.6, z: 38, longe: 'no mundo ' + outrosMundos()[i] });
    }
  }
  return v;
}
// posição da seta em pixels e para onde ela aponta (0 é para baixo, em cima da cabeça)
function lugarSeta(a, w, h) {
  _sv.set(a.x, a.y + 3.1, a.z).project(cam);
  const x = (_sv.x * 0.5 + 0.5) * w,
    y = (0.5 - _sv.y * 0.5) * h,
    Y0 = h * 0.2,
    Y1 = h * 0.74;
  if (_sv.z < 1 && x > w * 0.1 && x < w * 0.8 && y > h * 0.17 && y < h * 0.76) return { x, y, g: 0, fora: false };
  // elipse: fica longe dos botões dos cantos
  const rx = Math.min(w * 0.36, w / 2 - (touch ? 178 : 90)),
    borda = (dx, dy) => {
      const l = Math.hypot(dx, dy) || 1;
      return {
        x: w / 2 + (dx / l) * rx,
        y: h / 2 + (dy / l) * h * (dy > 0 ? 0.22 : 0.27),
        g: Math.atan2(-dx, dy),
        fora: true,
      };
    };
  if (S.cam === 2) return borda(x - w / 2, y - h / 2);
  const d = Math.atan2(-(a.x - P.x), -(a.z - P.z)) - P.yaw,
    q = Math.atan2(Math.sin(d), Math.cos(d)),
    tv = Math.tan(cam.fov * 0.00873);
  if (Math.abs(q) < Math.atan(tv * (w / h)) * 0.8) {
    // está à frente, mas a câmera olha para cima ou para baixo: a seta segue na direção dele e para no topo ou embaixo
    const v = Math.atan2(a.y + 2.4 - eye(), Math.hypot(a.x - P.x, a.z - P.z)) - P.pitch;
    return {
      x: clamp(w / 2 - (Math.tan(q) / (tv * (w / h))) * (w / 2), w / 2 - rx, w / 2 + rx),
      y: v > 0 ? Y0 : Y1,
      g: v > 0 ? Math.PI : 0,
      fora: true,
      frente: true,
    };
  }
  // dos lados: esquerda ou direita. Atrás: embaixo
  return borda(-Math.sin(q), Math.max(0, -Math.cos(q)));
}
// tira a seta de cima da mira, do botão de ação e das outras setas
function ajeita(s, postas, w, h) {
  const cx = Math.abs(s.x - w / 2);
  if (!s.fora && cx < 62 && s.y > h / 2 - 46 && s.y < h / 2 + 52) s.y = h / 2 - 46;
  if (use && !use.em && cx < 140 && s.y > h * 0.55) s.y = h * 0.55;
  const sobe = s.y > h * 0.4 ? -1 : 1;
  for (let i = 0; i < postas.length; i++)
    if (postas.some(o => Math.abs(o.x - s.x) < 104 && Math.abs(o.y - s.y) < 33)) s.y += sobe * 34;
  postas.push(s);
  return s;
}
function updSetas() {
  const postas = [],
    L = ui || mode === 'cena' || scoped() ? [] : ondeAmigos(),
    vivos = new Set();
  if (L.length) cam.updateMatrixWorld();
  for (const a of L) {
    const d = Math.hypot(a.x - P.x, a.z - P.z);
    let s = lugarSeta(a, innerWidth, innerHeight);
    // do lado e à vista: a placa com o nome já basta
    if (d < 5 && (!s.fora || s.frente)) continue;
    s = ajeita(s, postas, innerWidth, innerHeight);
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
