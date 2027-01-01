// ---------- resgate: chegar perto e levantar o amigo em 3 segundos, com ou sem inimigo em volta ----------
const REV = 3,
  REV_D = 3; // distância para começar; dá para se mexer um pouco durante
// resgate interrompido não volta ao zero: o que já foi feito vale por 12 segundos
const jaLevantou = c => (P.rvG?.c === c && time < P.rvG.ate ? P.rvG.t : REV);
const soltar = () => {
  P.rev = null;
};
function updRev(dt) {
  if (P.down) return;
  const r = P.rev;
  if (r) {
    const q = net.mates().find(o => o.code === r.c);
    if (!q || !q.down) P.rev = null;
    else if (Math.hypot(q.x - P.x, q.z - P.z) > REV_D + 0.8) {
      P.rev = null;
      tip('Você se afastou');
    } else if (inp.fire) {
      P.rev = null;
      tip('Resgate interrompido');
    } else {
      r.t -= dt;
      P.rvG = { c: r.c, t: r.t, ate: time + 12 };
      if (time > (r.s || 0)) {
        r.s = time + 0.25;
        net.to(r.c, { t: 'rg', v: R2(r.t) });
      }
      if (r.t <= 0) {
        P.rev = P.rvG = null;
        net.to(r.c, { t: 'rv' });
        ct('levantou');
        snd.play('heal');
        feed('Você levantou ' + q.name, '#9be36a');
      }
    }
  }
}
function die() {
  if (mode !== 'play') return;
  if (!P.down && (net.mates().some(m => !m.down) || net.espera())) return goDown();
  soltar();
  if (run.arena) {
    P.venceu = false;
    P.down = 0;
    net.cast({ t: 'lv' });
    return endArena();
  }
  P.venceu = false;
  ct('caiu');
  ajusta(-0.17);
  P.down = 0;
  net.cast({ t: 'lv' });
  const r = run,
    b = bank(0.5);
  mode = 'end';
  music.stop();
  snd.play('boom');
  panel(
    'Você caiu',
    `<p>${nomeFase(r.n)}, ${r.kills} ${r.kills === 1 ? 'inimigo eliminado' : 'inimigos eliminados'}. Metade da mochila ficou para trás.</p>${textoQueda()}${rows(
      [
        ['Prata perdida', '-' + b.l.silver],
        ['Ouro perdido', '-' + b.l.gold],
        ['Armas perdidas', '-' + b.lost],
      ],
    )}${b.keep.length ? '<p>Você salvou:</p>' + chips(b.keep) : ''}<div class="acts"><button class="pri" data-a="tentar" data-n="${r.n}">Tentar de novo</button><button data-a="lobby">Voltar ao lobby</button></div>`,
    true,
  );
}
