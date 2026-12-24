// emoji em cima da cabeça por alguns segundos
function setEmo(ch, o, i) {
  if (o.emo) {
    ch.remove(o.emo);
    o.emo.material.map.dispose();
    o.emo.material.dispose();
  }
  o.emo = emojiSprite(EMOJI[i]);
  o.emo.position.y = 2.9;
  ch.add(o.emo);
  o.emoT = time + 3;
  snd.play('coin');
}
function emoTick(ch, o) {
  if (!o.emo) return;
  const k = o.emoT - time;
  if (k <= 0 || o.emo.parent !== ch) {
    o.emo.removeFromParent();
    o.emo.material.map.dispose();
    o.emo.material.dispose();
    o.emo = null;
    return;
  }
  o.emo.position.y = 2.75 + Math.sin(time * 4) * 0.05;
  const s = 0.85 * Math.min(1, k * 3);
  o.emo.scale.set(s, s, 1);
}
function emote(i) {
  if (!me || time < (P.emoNext || 0)) return;
  P.emoNext = time + 1;
  ct('emoji');
  setEmo(me, P, i);
  net.cast({ t: 'em', i });
}
function dance(i) {
  if (!me || S.ach.length < DANCES[i].need || P.down) return;
  P.dance = i;
  ct('danca');
  P.dt = 0;
  P.vx = P.vz = 0;
  if (S.cam === 0) {
    P.camV = 0;
    S.cam = 1;
    document.body.dataset.cam = 1;
  }
  net.cast({ t: 'dn', i });
}
