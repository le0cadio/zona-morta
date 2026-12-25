// ---------- início ----------
function resumo() {
  $('go').textContent = S.t ? 'Continuar' : 'Jogar';
  $('ld').textContent = S.t
    ? `${S.name}, ${nomeFase(S.max).toLowerCase()}${S.code ? '. Código ' + S.code : ''}`
    : 'Solo contra bots. Celular e PC.';
  const s = temSessao();
  $('go3').hidden = !s;
  if (!s) return;
  const gente = (s.g?.r || []).map(p => p.n).join(' e ');
  $('go').textContent = s.f?.r.arena ? 'Voltar para a arena' : s.f ? 'Voltar para a fase' : 'Voltar para o grupo';
  $('go3').textContent = !s.f
    ? 'Sair do grupo'
    : s.f.fim || s.f.r.arena
      ? 'Sair e guardar tudo'
      : 'Sair (perde metade da mochila)';
  $('ld').textContent =
    (s.f?.r.arena
      ? 'Você parou na arena, onda ' + s.f.r.wave
      : s.f
        ? 'Você parou na ' + nomeFase(s.f.r.n).toLowerCase()
        : 'Você estava na ilha') + (gente ? ' com ' + gente : '');
}
function start(d) {
  try {
    store.local();
    if (d && d.t >= S.t) S = migrate(d) || S;
    boot3d();
    setMap(seeded(20261224, genLobby));
    dress();
    loadout();
    P.x = 0;
    P.z = 4;
    document.body.dataset.cam = S.cam;
    for (const b of document.querySelectorAll('[data-ic]')) b.insertAdjacentHTML('afterbegin', svg(b.dataset.ic));
    $('b-cam').innerHTML = svg('cam');
    $('b-pause').innerHTML = svg('pause');
    $('b-fs').innerHTML = svg('full');
    if (solo() || iph) $('b-fs').hidden = true;
    if (solo()) {
      $('go2').hidden = true;
    }
    $('b-pot').insertAdjacentHTML('afterbegin', svg('pot'));
    $('b-fish').insertAdjacentHTML('afterbegin', svg('fish'));
    if (!touch) {
      $('b-pot').onclick = usePot;
      $('b-fish').onclick = eat;
    }
    if (touch) pad();
    $('go').disabled = false;
    $('go').textContent = 'Jogar';
    resumo();
    protegeSave(() => {
      setMap(seeded(20261224, genLobby));
      dress();
      loadout();
      resumo();
    });
    requestAnimationFrame(loop);
    notch();
    // quem já tem código fica alcançável, mesmo sem amigos: o primeiro pedido precisa de alguém para receber
    // com uma partida guardada, espera a escolha: conectar antes faria o grupo achar que a pessoa saiu
    if (S.code && !temSessao()) net.start();
    ligaDono().then(ok => {
      if (!ok) return;
      if (mode === 'title') loadout();
      resumo();
      hud();
    });
    store.connect(() => {
      if (mode === 'title' || (mode === 'lobby' && !ui)) {
        store.adopt();
        if (mode === 'lobby') lobby();
        else dress();
        resumo();
      }
    });
    document.fonts
      ?.load('40px "Lilita One"')
      .then(() => {
        if (ehDono) dress();
        if (mode === 'title') {
          setMap(seeded(20261224, genLobby));
        }
      })
      .catch(() => {});
  } catch (e) {
    console.error(e);
    $('go').textContent = 'Não abriu';
    $('ld').textContent = /WebGL/i.test(e.message)
      ? 'O 3D (WebGL) está desligado aqui. Abra este link no Brave ou no Chrome, com a aceleração gráfica ligada.'
      : 'Erro ao iniciar: ' + e.message;
  }
}
window.claude?.hot?.snapshot?.(() => JSON.parse(JSON.stringify(S)));
if (window.claude?.hot?.ready) window.claude.hot.ready(start);
else start(window.claude?.hot?.data);
