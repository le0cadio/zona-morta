// ---------- diversão: eventos da fase, sequência de eliminações e dança contagiosa ----------
// Evento muda uma regra da fase inteira. Sai da semente, então o grupo todo recebe o mesmo.
const EVENTOS = {
  cabecao: ['Cabeções', 'Todo mundo com a cabeça enorme. Mire nela!'],
  lua: ['Gravidade da Lua', 'Todo mundo pula muito mais alto.'],
  festa: ['Dia de festa', 'Os inimigos estão dançando e demoram a notar você.'],
  tesouro: ['Corrida do ouro', 'Toda a prata vem em dobro.'],
  mini: ['Miniaturas', 'Inimigos pequenos, rápidos e fracos.'],
};
const sorteiaEvento = (n, seed) =>
  n < 2 ? '' : seeded(seed ^ 0x2c1b3a77, () => (RND() < 0.5 ? pick(Object.keys(EVENTOS)) : ''));
const evento = k => mode === 'play' && run?.mut === k;

// eliminar vários em seguida rende prata e uma nota cada vez mais aguda
const SEQ = ['', '', 'Dupla', 'Tripla', 'Quádrupla', 'Quíntupla', 'Imparável', 'Lendário'];
function sequencia() {
  P.sq = time < (P.sqT || 0) ? (P.sq || 1) + 1 : 1;
  P.sqT = time + 4.5;
  if (P.sq < 2) return;
  const v = Math.min(12, P.sq);
  run.silver += v;
  feed(SEQ[Math.min(P.sq, SEQ.length - 1)] + ': +' + v + ' prata', '#ffd34a');
  if (P.sq > 2 && !boss) toast(SEQ[Math.min(P.sq, SEQ.length - 1)] + '!');
  const f = 440 * Math.pow(1.122, Math.min(P.sq, 10));
  snd.tone(f, f * 1.5, 0.16, 0.1, 'triangle');
  ct('combo', P.sq, 1);
}

// quem está dançando a até 9 m: a dança pega em quem ainda não está atacando
function dancarino(e) {
  if (P.dance != null && !P.down && Math.hypot(P.x - e.x, P.z - e.z) < 9) return { f: P, i: P.dance };
  for (const m of net.mates())
    if (m.dance != null && !m.down && Math.hypot(m.x - e.x, m.z - e.z) < 9) return { f: m, i: m.dance };
  return null;
}
const dancavel = e => !!e.t && !e.fera && !isBoss(e) && !e.g.userData.spec;
function botDanca(e, i, dt) {
  e.dnT = (e.dnT ?? e.id * 0.37) + dt;
  e.g.position.set(e.x, e.y, e.z);
  e.g.rotation.set(0, e.yaw, 0);
  pisca(e.g, false);
  if (e.g.visible) danceChar(e.g, e.dnT, i);
}
function contagia(e, dt) {
  if (!dancavel(e)) return false;
  const d = e.st === 'fight' && e.see ? null : dancarino(e);
  if (d && time > (e.fdC || 0)) {
    if (!(e.fd > 0)) {
      e.fdT = 0;
      e.dnT = 0;
      if (d.f === P) ct('festa');
      setEmo(e.g, e, EMOJI.indexOf('🎉'));
    }
    e.fdI = d.i;
    e.fd = 2.2;
    let a = Math.atan2(-(d.f.x - e.x), -(d.f.z - e.z)) - e.yaw;
    e.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 8);
    // ninguém dança para sempre: depois de um tempo ele cansa e desconfia
    if ((e.fdT += dt) > 9) acorda(e, 25);
  }
  if (!(e.fd > 0)) return false;
  e.fd -= dt;
  e.st = 'idle';
  e.see = false;
  e.aw = 0;
  e.bar.visible = false;
  e.g.visible = Math.hypot(e.x - P.x, e.z - P.z) < 70;
  botDanca(e, e.fdI, dt);
  emoTick(e.g, e);
  return true;
}
function acorda(e, t = 8) {
  e.fd = 0;
  e.fdC = time + t;
}
// você caiu: os inimigos por perto comemoram em cima
function comemora(dt) {
  for (const e of E)
    if (!e.dead && dancavel(e) && Math.hypot(e.x - P.x, e.z - P.z) < 24) {
      let a = Math.atan2(-(P.x - e.x), -(P.z - e.z)) - e.yaw;
      e.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 6);
      e.bar.visible = false;
      botDanca(e, [4, 0, 5, 7, 2][e.id % 5], dt);
    }
}
