function emojiSprite(e) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffffee';
  x.beginPath();
  x.arc(64, 58, 54, 0, 7);
  x.fill();
  x.beginPath();
  x.moveTo(50, 106);
  x.lineTo(64, 126);
  x.lineTo(78, 106);
  x.fill();
  x.font = '72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(e, 64, 62);
  const t = new T3.CanvasTexture(c);
  t.encoding = T3.sRGBEncoding;
  const s = new T3.Sprite(new T3.SpriteMaterial({ map: t, fog: false, depthTest: false }));
  s.scale.set(0.85, 0.85, 1);
  return s;
}

// nome em cima do jogador; o do dono da conta especial é de ouro
function placaNome(nome, ouro) {
  const s = label(nome, ouro ? 'ouro' : '#2f7d3a');
  s.scale.multiplyScalar(ouro ? 0.62 : 0.42);
  s.userData.fix = 1;
  s.position.y = ouro ? 2.75 : 2.35;
  return s;
}
function letraDeOuro(x, txt, y) {
  const ouro = (a, b) => {
    const g = x.createLinearGradient(0, a, 0, b);
    for (const [k, c] of [
      [0, '#ffe98a'],
      [0.45, '#ffc928'],
      [0.6, '#e08c00'],
      [1, '#ffdf6b'],
    ])
      g?.addColorStop?.(k, c);
    return g;
  };
  x.shadowColor = '#ffcf3a';
  x.shadowBlur = 26;
  x.lineJoin = 'round';
  x.lineWidth = 14;
  x.strokeStyle = '#4a2a00';
  x.strokeText(txt, 256, y, 430);
  x.fillStyle = ouro(y - 60, y + 10);
  x.fillText(txt, 256, y, 430);
  // coroa em cima do nome
  x.lineWidth = 8;
  x.fillStyle = ouro(4, 68);
  x.beginPath();
  for (const [a, b] of [
    [-52, 66],
    [-62, 18],
    [-28, 42],
    [0, 6],
    [28, 42],
    [62, 18],
    [52, 66],
  ])
    x.lineTo(256 + a, b);
  x.closePath();
  x.stroke();
  x.fill();
  x.shadowBlur = 0;
  x.fillStyle = '#e8432e';
  for (const a of [-30, 0, 30]) {
    x.beginPath();
    x.arc(256 + a, 54, 6, 0, 7);
    x.fill();
  }
}
function label(txt, bg = '#0d3038', sub = '') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = sub || bg === 'ouro' ? 168 : 112;
  const x = c.getContext('2d');
  const ouro = bg === 'ouro';
  x.fillStyle = bg;
  x.beginPath();
  x.moveTo(24, 0);
  x.lineTo(512, 0);
  x.lineTo(488, c.height);
  x.lineTo(0, c.height);
  if (!ouro) x.fill();
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.font = (ouro ? 84 : 64) + 'px "Lilita One",Impact,sans-serif';
  if (ouro) letraDeOuro(x, txt, 142);
  else x.fillText(txt, 256, 78, 440);
  if (sub) {
    x.font = '600 36px Rubik,sans-serif';
    x.fillText(sub, 256, 136, 430);
  }
  const t = new T3.CanvasTexture(c);
  t.encoding = T3.sRGBEncoding;
  const s = new T3.Sprite(new T3.SpriteMaterial({ map: t, fog: false }));
  s.scale.set(5, (5 * c.height) / 512, 1);
  t.anisotropy = 4;
  let b = null;
  s.onBeforeRender = (q, z, cm) => {
    if (s.userData.fix) return;
    b = b || s.scale.clone();
    s.getWorldPosition(_p);
    const k = clamp(_p.distanceTo(cm.position) / 15, 0.55, 2.3);
    s.scale.set(b.x * k, b.y * k, 1);
  };
  return s;
}
