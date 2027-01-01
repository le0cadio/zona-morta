// ---------- faixa de festa no céu ----------
// Aparece e some pela data, sozinha. Para outra festa, troque o texto e o horário.
const FESTA = { txt: 'FELIZ ANO NOVO 2027', ate: Date.parse('2027-01-02T00:00:00-03:00') };
let faixa = null;
function fazFaixa() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = '#d9412b';
  x.beginPath();
  x.moveTo(0, 14);
  x.lineTo(1024, 14);
  x.lineTo(984, 80);
  x.lineTo(1024, 146);
  x.lineTo(0, 146);
  x.lineTo(40, 80);
  x.fill();
  x.strokeStyle = '#ffffffcc';
  x.lineWidth = 4;
  for (const y of [28, 132]) {
    x.beginPath();
    x.moveTo(44, y);
    x.lineTo(980, y);
    x.stroke();
  }
  x.fillStyle = '#fff';
  x.font = '86px "Lilita One",Impact,sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(FESTA.txt, 512, 84, 850);
  const t = new T3.CanvasTexture(c);
  t.encoding = T3.sRGBEncoding;
  const m = new T3.MeshBasicMaterial({ map: t, transparent: true, fog: false }),
    g = new T3.Group();
  // três iguais em volta: para qualquer lado que se olhe, uma está por perto
  for (let i = 0; i < 3; i++) {
    const q = new T3.Mesh(new T3.PlaneGeometry(118, 18.5), m);
    q.rotation.order = 'YXZ';
    q.rotation.y = (i * Math.PI * 2) / 3;
    q.rotation.x = 0.25;
    q.position.set(Math.sin(q.rotation.y) * -165, 52, Math.cos(q.rotation.y) * -165);
    g.add(q);
  }
  return g;
}
function updFesta() {
  const on = Date.now() < FESTA.ate && mode !== 'cena' && !emDuelo();
  if (!on) {
    if (faixa) faixa.visible = false;
    return;
  }
  if (!faixa) scene.add((faixa = fazFaixa()));
  faixa.visible = true;
  // no mundo 2 há uma cidade pendurada no céu: a faixa passa por baixo dela
  const baixo = mode === 'play' && mundoDe(run.n) === 2 ? 24 : 0;
  faixa.position.set(cam.position.x, Math.sin(time * 0.6) * 1.2 - baixo, cam.position.z);
}
