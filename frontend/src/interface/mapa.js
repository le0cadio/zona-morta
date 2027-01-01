// ---------- mapa grande ----------
// Toque no mapa pequeno (ou M no teclado). Mostra a fase inteira, com o norte sempre para cima.
// Cor, forma e nome de cada coisa ficam só aqui: a legenda e o desenho usam a mesma tabela.
const MARCA = {
  saida: ['Saída', '#5dff9a', 'anel'],
  chefe: ['Chefe', '#ff2f4e', 'estrela'],
  forte: ['Capitão ou guardião', '#ffc72e', 'estrela'],
  objetivo: ['Objetivo', '#d9b3ff', 'losango'],
  area: ['Procure por aqui', '#d9b3ff', 'area'],
  cofre: ['Cofre, opcional', '#ffe08a', 'losango'],
  farol: ['Farol', '#7dffcf', 'anel'],
  bau: ['Baú', '#ffc72e', 'quadrado'],
  o2: ['Oxigênio', '#48d6ea', 'bola'],
  bicho: ['Bicho de montar', '#ff9a4a', 'triangulo'],
  tunel: ['Túnel', '#8fb4ff', 'quadrado'],
  inimigo: ['Inimigo', '#ff5a3c', 'bola'],
};
// tudo que aparece no mapa grande, em coordenadas da fase
function itensMapa() {
  const L = [],
    p = (t, x, z, r) => L.push({ t, x, z, r });
  for (const e of E) {
    if (e.dead || e.ty === 'rival') continue;
    if (e === boss) p('chefe', e.x, e.z);
    else if (e.ty === 'capitao' || e.ty === 'guardiao') p('forte', e.x, e.z);
    else p('inimigo', e.x, e.z);
  }
  for (const t of W.tuneis || []) for (const q of t) p('tunel', q[0], q[1]);
  for (const c of W.chests || []) if (!c.open) p('bau', c.x, c.z);
  for (const o of W.o2s || []) if (!o.used) p('o2', o.x, o.z);
  for (const w of W.worms || []) if (!w.fim) p('bicho', w.x, w.z);
  if (W.farol) p('farol', W.farol.x, W.farol.z);
  for (const o of abertos())
    if (o.got < o.need && !(deLevar(o) && P.leva != null))
      for (const q of o.pts)
        if (!q.done) q.hint ? p('area', q.hint[0], q.hint[1], 13) : p(o.extra ? 'cofre' : 'objetivo', q.x, q.z);
  if (extract) p('saida', extract.x, extract.z);
  return L;
}
function forma(x, f, a, b, r, c) {
  x.beginPath();
  if (f === 'bola' || f === 'anel' || f === 'area') x.arc(a, b, r, 0, 7);
  else if (f === 'quadrado') x.rect(a - r * 0.85, b - r * 0.85, r * 1.7, r * 1.7);
  else {
    const n = f === 'triangulo' ? 3 : f === 'losango' ? 4 : 10;
    for (let i = 0; i < n; i++) {
      const g = -Math.PI / 2 + (i * 2 * Math.PI) / n,
        k = r * (f === 'estrela' ? (i % 2 ? 0.55 : 1.3) : 1.2);
      x.lineTo(a + Math.cos(g) * k, b + Math.sin(g) * k);
    }
    x.closePath();
  }
  if (f === 'area') {
    x.fillStyle = c + '33';
    x.fill();
    x.strokeStyle = c;
    x.setLineDash([r * 0.3, r * 0.2]);
    x.lineWidth = 3;
    x.stroke();
    x.setLineDash([]);
    return;
  }
  x.lineWidth = Math.max(2, r * 0.35);
  if (f === 'anel') {
    x.strokeStyle = '#0a2a31';
    x.lineWidth *= 2.6;
    x.stroke();
    x.strokeStyle = c;
    x.lineWidth /= 2;
    x.stroke();
    return;
  }
  x.strokeStyle = '#0a2a31';
  x.stroke();
  x.fillStyle = c;
  x.fill();
}
let mapaL = '';
function mapaG() {
  if (mode !== 'play' || !W) return;
  for (const q in K) K[q] = false;
  inp.fire = false;
  mapaL = '';
  panel(
    'Mapa',
    '<div class="mpg"><canvas id="mapg" aria-label="Mapa da fase"></canvas></div><div id="mpl"></div>',
    false,
    'mapa',
  );
  pintaMapa();
}
function pintaMapa() {
  const c = $('mapg');
  if (!c) return;
  const cx = c.parentNode.getBoundingClientRect(),
    dpr = Math.min(3, devicePixelRatio || 1),
    // fase comprida em tela deitada: o mapa deita junto para usar a largura toda
    deita = W.hz > W.hx * 1.5 && cx.width > cx.height,
    mw = 2 * (deita ? W.hz : W.hx),
    mh = 2 * (deita ? W.hx : W.hz),
    k = Math.max(0.5, Math.min(cx.width / mw, cx.height / mh)) * dpr,
    x = c.getContext('2d'),
    T = (a, b) => (deita ? [(W.hz - b) * k, (a + W.hx) * k] : [(a + W.hx) * k, (b + W.hz) * k]),
    cw = Math.round(mw * k),
    ch = Math.round(mh * k);
  if (c.width !== cw || c.height !== ch) {
    c.width = cw;
    c.height = ch;
    c.style.width = cw / dpr + 'px';
    c.style.height = ch / dpr + 'px';
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#123f49';
  x.fillRect(0, 0, cw, ch);
  const cx0 = (b, cor) => {
    const [a0, b0] = T(b.x0, b.z0),
      [a1, b1] = T(b.x1, b.z1);
    x.fillStyle = cor;
    x.fillRect(Math.min(a0, a1), Math.min(b0, b1), Math.abs(a1 - a0), Math.abs(b1 - b0));
  };
  if (W.kind === 'sub') for (const b of W.boxes) b.y0 < 1 && b.y1 > 2 && cx0(b, '#4f7f89');
  else {
    if (!W.houses?.length) for (const b of W.boxes) b.y0 < 1 && b.y1 > 0.7 && cx0(b, '#4f7f89');
    for (const h of W.houses || []) cx0(h, '#4f7f89');
  }
  const r = clamp(Math.min(cw, ch) / dpr / 60, 4.5, 8) * dpr,
    L = itensMapa(),
    ct = {};
  for (const o of L) {
    ct[o.t] = (ct[o.t] || 0) + 1;
    const [a, b] = T(clamp(o.x, -W.hx, W.hx), clamp(o.z, -W.hz, W.hz)),
      m = MARCA[o.t];
    forma(x, m[2], a, b, o.t === 'inimigo' ? r * 0.7 : o.r ? o.r * k : o.t === 'saida' ? r * 1.5 : r, m[1]);
  }
  x.font = `700 ${12 * dpr}px system-ui, sans-serif`;
  x.textAlign = 'center';
  const nomes = [], // caixas já escritas, para um nome não cair em cima do outro
    seta = (o, cor, nome, R) => {
      const [a, b] = T(o.x, o.z);
      x.save();
      x.translate(a, b);
      x.rotate(-(o.yaw || 0) + (deita ? Math.PI / 2 : 0));
      x.beginPath();
      x.moveTo(0, -R * 1.5);
      x.lineTo(R, R);
      x.lineTo(0, R * 0.45);
      x.lineTo(-R, R);
      x.closePath();
      x.lineWidth = 3 * dpr;
      x.strokeStyle = '#0a2a31';
      x.stroke();
      x.fillStyle = cor;
      x.fill();
      x.restore();
      const w = x.measureText(nome).width / 2 + 3 * dpr,
        q = clamp(a, w, cw - w),
        cima = b - R * 2,
        baixo = b + R * 1.6 + 11 * dpr,
        livre = y =>
          y > 12 * dpr &&
          y < ch - 3 * dpr &&
          !nomes.some(n => Math.abs(n[0] - q) < n[2] + w && Math.abs(n[1] - y) < 14 * dpr),
        y = [baixo, cima, baixo + 14 * dpr, cima - 14 * dpr, baixo + 28 * dpr, cima - 28 * dpr].find(livre) ?? cima;
      nomes.push([q, y, w]);
      x.strokeText(nome, q, y);
      x.fillText(nome, q, y);
    };
  x.lineJoin = 'round';
  for (const m of net.mates()) {
    x.fillStyle = m.down ? '#ff5a4a' : corAmigo(m.code);
    x.strokeStyle = '#0a2a31';
    x.lineWidth = 3 * dpr;
    seta(m, x.fillStyle, m.name + (m.down ? ', caído' : ''), r * 1.2);
  }
  x.fillStyle = '#fff';
  x.strokeStyle = '#0a2a31';
  x.lineWidth = 3 * dpr;
  seta(P, '#fff', 'Você', r * 1.4);
  const h =
    ativos()
      .map(o => `<b class="ob">${OBJ[o.k][2]} <span>${Math.min(o.got, o.need)} de ${o.need}</span></b>`)
      .join('') +
    Object.keys(MARCA)
      .filter(t => ct[t])
      .map(
        t =>
          `<span class="lg"><i class="f-${MARCA[t][2]}" style="--c:${MARCA[t][1]}"></i>${MARCA[t][0]}<b>${ct[t]}</b></span>`,
      )
      .join('');
  if (h !== mapaL) $('mpl').innerHTML = mapaL = h;
}
// o mapa pequeno é um botão, mas continua sendo um canvas para não mudar o lugar dele em cada tela
$('map').addEventListener('keydown', e => e.code === 'Enter' && act('mapa'));
