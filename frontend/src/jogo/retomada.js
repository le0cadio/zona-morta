// ---------- voltar de onde parou ----------
// O celular pode encerrar o jogo com a tela apagada, sem avisar. Por isso a partida e o grupo ficam guardados dentro
// do save, sempre na mesma gravação do inventário: assim nenhum item some nem aparece duas vezes.
// Só saem dali quando a fase termina, quando a pessoa aperta em sair ou quando fecha o jogo de verdade (o grupo).
const VALE = 24 * 36e5;
let restaurando = false;
const simples = o =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => v === null || ['number', 'string', 'boolean'].includes(typeof v)),
  );
function fotoFase() {
  if (!run || run.duelo || run.guardada || (mode !== 'play' && mode !== 'end') || (mode === 'end' && !P.venceu))
    return null;
  const g = q => [q.w.id, q.am, q.res],
    st = new Map(Object.values(run.st).map(q => [q.w.id, g(q)]));
  for (const q of P.guns) st.set(q.w.id, g(q));
  return {
    fim: mode === 'end' ? 1 : 0,
    r: simples(run),
    items: run.items,
    mat: run.mat || null,
    st: [...st.values()],
    mao: P.guns.map(q => q.w.id),
    gi: P.gi,
    p: [P.x, P.y, P.z, P.yaw, P.hp, P.vest, P.down || 0],
    w: mode === 'play' ? net.foto() : null,
    ch: W.chests.map((c, i) => (c.open ? i : -1)).filter(i => i >= 0),
    bi: (W.worms || []).map(w => [w.quedas || 0, w.fim ? 1 : 0]),
  };
}
// chamado em toda gravação do save
function guardaSessao() {
  // na tela de início a partida guardada ainda espera a escolha da pessoa
  if (restaurando) return;
  if (mode === 'title') {
    if (desligando && S.sess) S.sess = { ...S.sess, g: null, pausa: 1 };
    return;
  }
  // jogo pausado pelo dono: a partida espera o tempo que for, mas o grupo se desfaz
  const f = fotoFase(),
    g = desligando ? null : net.fotoGrupo();
  S.sess = f || g ? { t: Date.now(), f, g, ...(desligando ? { pausa: 1 } : {}) } : null;
}
// fechou o jogo de verdade: saiu do grupo. Se a mesma aba só recarregou, o grupo continua
function conferePartida() {
  let rec = false;
  try {
    rec = !!sessionStorage.getItem('zm-rec');
    sessionStorage.removeItem('zm-rec');
  } catch (e) {}
  const s = S.sess;
  if (!s?.g?.s) return;
  if (rec) delete s.g.s;
  else s.g = null;
}
const temSessao = () => {
  const s = S.sess;
  return s && (s.pausa || Date.now() - s.t < VALE) && (s.f || s.g) ? s : null;
};
function refazFase(f) {
  const o = { seed: f.r.seed, pc: f.r.pc };
  f.r.arena ? arena(o) : phase(f.r.n, false, o);
  Object.assign(run, { items: f.items, mat: f.mat || undefined });
  if (f.w) net.aplicaFoto(f.w);
  Object.assign(run, f.r, { pz: 0, pzBy: '' });
  const L = [...run.items, ...S.inv];
  run.st = {};
  for (const [id, am, res] of f.st) {
    const w = L.find(w => w.id === id);
    if (w) run.st[id] = { w, am, res };
  }
  const mao = f.mao.map(id => run.st[id]).filter(Boolean);
  if (mao.length) P.guns = mao;
  P.gi = clamp(f.gi | 0, 0, P.guns.length - 1);
  vmKey = '';
  [P.x, P.y, P.z, P.yaw, P.hp, P.vest, P.down] = f.p;
  P.vx = P.vy = P.vz = 0;
  P.inv = 4;
  for (const i of f.ch)
    if (W.chests[i]) {
      W.chests[i].open = true;
      W.chests[i].items = [];
    }
  f.bi.forEach(([q, fim], i) => {
    const w = W.worms?.[i];
    if (!w) return;
    w.quedas = q;
    if (fim) someBicho(w);
  });
}
// devolve true se conseguiu voltar
function voltaSessao() {
  const s = temSessao();
  if (!s) return false;
  restaurando = true;
  let ok = true;
  try {
    lobby();
    if (s.f) refazFase(s.f);
    if (s.g) net.refazGrupo(s.g, !!s.f && !s.f.fim && !!s.f.r.coop);
    if (run && !net.party()) run.coop = false;
    if (s.f?.fim) {
      P.venceu = true;
      mode = 'end';
      winPanel();
    }
  } catch (e) {
    console.error(e);
    // não deu para remontar a fase: o que estava na mochila vai inteiro para o inventário
    ok = false;
    lobby();
    if (s.f) {
      S.inv.push(...s.f.items);
      S.silver += s.f.r.silver || 0;
      S.gold += s.f.r.gold || 0;
      norm(S);
    }
  }
  restaurando = false;
  net.start();
  store.save();
  toast(
    ok
      ? s.f?.r.arena
        ? 'De volta à arena'
        : s.f
          ? 'De volta à fase'
          : 'De volta à ilha'
      : 'Mochila guardada no inventário',
  );
  hud();
  lock();
  return true;
}
// "Sair" na tela de início: vale como sair da fase e do grupo
function largaSessao() {
  const s = temSessao();
  let resumo = '';
  if (s?.f) {
    restaurando = true;
    try {
      refazFase(s.f);
      // na arena e depois da vitória não se perde nada; no meio da fase vale como abandonar
      const tudo = s.f.fim || s.f.r.arena,
        b = (s.f.r.arena && recordeArena(run), bank(tudo ? 1 : 0.5)),
        perdeu = [
          b.l.silver && b.l.silver + ' de prata',
          b.l.gold && b.l.gold + ' de ouro',
          b.lost > 0 && b.lost + (b.lost > 1 ? ' armas' : ' arma'),
        ].filter(Boolean);
      resumo = tudo
        ? 'Tudo o que você juntou está no inventário'
        : 'Você saiu da fase' + (perdeu.length ? ' e deixou para trás ' + perdeu.join(', ') : '');
    } catch (e) {
      console.error(e);
    }
    restaurando = false;
  }
  S.sess = null;
  mode = 'lobby';
  lobby();
  net.start();
  store.save();
  $('toast').className = '';
  if (resumo) tip(resumo);
}
// ---------- tela acesa ----------
// Jogando ou em grupo, o celular não apaga a tela sozinho. O botão de bloquear continua funcionando.
let acesa = null;
async function seguraTela() {
  const quer = !document.hidden && ((mode === 'play' && ui !== 'pausa') || net.party());
  if (!quer) {
    acesa?.release?.().catch(() => {});
    acesa = null;
    return;
  }
  if (acesa || !navigator.wakeLock) return;
  try {
    acesa = 1;
    acesa = await navigator.wakeLock.request('screen');
    acesa.addEventListener('release', () => (acesa = null));
  } catch (e) {
    acesa = null; // pouca bateria ou navegador antigo: segue sem
  }
}
setInterval(seguraTela, 3000);
// a tela apagou ou trocou de app: grava na hora, porque o celular pode encerrar o jogo sem outro aviso
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (mode !== 'title' && S.t) store.save();
  } else seguraTela();
});
setInterval(() => (mode === 'play' || net.party()) && !document.hidden && store.save(), 10000);
