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

// nome em cima do jogador, igual para todos
function placaNome(nome) {
  const s = label(nome, '#2f7d3a');
  s.scale.multiplyScalar(0.42);
  s.userData.fix = 1;
  s.position.y = 2.35;
  return s;
}
function label(txt, bg = '#0d3038', sub = '') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = sub ? 168 : 112;
  const x = c.getContext('2d');
  x.fillStyle = bg;
  x.beginPath();
  x.moveTo(24, 0);
  x.lineTo(512, 0);
  x.lineTo(488, c.height);
  x.lineTo(0, c.height);
  x.fill();
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.font = '64px "Lilita One",Impact,sans-serif';
  x.fillText(txt, 256, 78, 440);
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
