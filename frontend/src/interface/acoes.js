function act(a, d = {}) {
  const id = +d.id,
    w = S.inv.find(i => i.id === id);
  switch (a) {
    case 'largar':
      snd.on();
      largaSessao();
      break;
    case 'jogar':
      snd.on();
      if (temSessao() && voltaSessao()) break;
      lobby();
      {
        const m = /^#amigo-([A-HJ-NP-Z2-9]{6})$/.exec(location.hash);
        if (m) {
          history.replaceState(null, '', location.pathname);
          net.request(m[1]);
          amigos();
        }
        // pergunta o corpo uma única vez; os testes entram com `hold`
        else if (!S.look.body && !hold) escolheCorpo();
      }
      break;
    case 'inv':
      inventario();
      break;
    case 'loja':
      loja();
      break;
    case 'vest':
      vest();
      break;
    case 'mapa':
      mapaG();
      break;
    case 'treino':
      train();
      break;
    case 'lobby':
      lobby();
      break;
    case 'trw':
      armaT(id);
      break;
    case 'trok':
      confirmaT();
      break;
    case 'trm':
      mudaT();
      break;
    case 'fechar':
      if (ui === 'troca') {
        saiTroca();
        break;
      }
      closeP();
      if (mode === 'play') retoma();
      lock();
      if (mode === 'lobby') loadout();
      hud();
      break;
    case 'extrair': {
      const b = bank(1);
      lobby();
      toast(b.up ? 'Nível ' + b.up : 'Mochila segura');
      feed('+' + b.keep.length + ' no inventário', '#fff');
      if (b.sold) feed('Armas vendidas: +' + b.sold + ' prata', '#e8f0f2');
      break;
    }
    case 'seguir':
      net.propose(run.n + 1, true);
      if (!net.party()) lock();
      break;
    case 'tentar':
      if (!net.party()) store.adopt();
      net.propose(+d.n);
      if (!net.party()) lock();
      break;
    case 'vant':
      escolheV(d.k);
      break;
    case 'esc': {
      const k = run.keep;
      if (k.has(id)) k.delete(id);
      else if (k.size < KEEP) k.add(id);
      else {
        tip('Você só pode levar ' + KEEP);
        break;
      }
      winPanel();
      break;
    }
    case 'pegausa': {
      const l = chest.items.splice(+d.i, 1)[0];
      take(l);
      useW(l.v.id);
      chest.items.length ? bau(chest) : act('fechar');
      break;
    }
    case 'amigos':
      net.start();
      amigos();
      break;
    case 'addamigo':
      if (pareceChave($('fcod').value)) {
        const v = $('fcod').value;
        $('fcod').value = '';
        ativaDono(v);
      } else
        net.request(
          $('fcod')
            .value.replace(/[^A-Z0-9]/g, '')
            .slice(0, 6),
        );
      break;
    case 'fsim':
      net.reply(d.c, true);
      break;
    case 'fnao':
      net.reply(d.c, false);
      break;
    case 'sozinho':
      net.sozinho();
      break;
    case 'desiste':
      net.desiste(d.c);
      break;
    case 'refaz':
      net.request(d.c);
      break;
    case 'chama':
      net.invite(d.c);
      break;
    case 'visita':
      net.visit(d.c);
      break;
    case 'sairg':
      net.leave();
      amigos();
      break;
    case 'tira':
      if (d.ok) net.remove(d.c);
      else {
        tirar = d.c;
        amigos();
      }
      break;
    case 'coplink': {
      const u = location.origin + location.pathname + '#amigo-' + net.me();
      try {
        navigator.clipboard.writeText(u).then(
          () => tip('Convite copiado. Cole em uma conversa.'),
          () => tip(u),
        );
      } catch (x) {
        tip(u);
      }
      break;
    }
    case 'copcod': {
      const ok = () => tip('Código copiado');
      try {
        navigator.clipboard.writeText(net.me()).then(ok, () => {});
      } catch (x) {}
      break;
    }
    case 'asksim':
    case 'asknao': {
      const f = askF?.[a === 'asksim' ? 0 : 1];
      hideAsk();
      f?.();
      break;
    }
    case 'desistir':
      closeP();
      if (run.duelo) {
        saiDuelo();
        break;
      }
      retoma();
      P.vest = 0;
      P.down = 1e-3;
      die();
      break;
    case 'up': {
      const c = upCost(w);
      if (canUp(w)) {
        S.silver -= c.s;
        S.gold -= c.g;
        for (const k in MATS) S.mat[k] -= c.m[k];
        w.l++;
        snd.play('item');
        store.save();
        keep(loja);
      }
      break;
    }
    case 'eq':
      if (isM(w.k)) S.mel = id;
      else {
        if (S.eq.length > 1) S.eq.pop();
        S.eq.unshift(id);
      }
      store.save();
      snd.play('reload');
      keep(inventario);
      break;
    case 'uneq':
      S.eq = S.eq.filter(i => i !== id);
      store.save();
      keep(inventario);
      break;
    case 'sell':
      if (w && !inUse(w) && id > 2) {
        S.silver += sellVal(w);
        S.inv = S.inv.filter(i => i.id !== id);
        snd.play('coin');
        store.save();
        keep(inventario);
      }
      break;
    case 'buy': {
      const i = SHOP.find(q => q[0] === d.id);
      if (S.silver >= i[3] && S.pots < POTS) {
        S.silver -= i[3];
        i[4]();
        snd.play('coin');
        store.save();
        keep(loja);
      }
      break;
    }
    case 'pega':
      take(chest.items.splice(+d.i, 1)[0]);
      chest.items.length ? bau(chest) : act('fechar');
      break;
    case 'pegatudo':
      for (const l of chest.items.splice(0)) take(l);
      act('fechar');
      break;
    case 'mochila':
      mochila();
      break;
    case 'usa':
      useW(id);
      keep(mochila);
      break;
    case 'guarda':
      storeW(id);
      keep(mochila);
      break;
    case 'quest0':
    case 'quest1':
    case 'quest2':
      talk(+a[5]);
      break;
    case 'qsim':
      S.qs[d.i].on = 1;
      store.save();
      snd.play('item');
      act('fechar');
      toast('Missão aceita');
      break;
    case 'qtroca': {
      const o = S.qs[d.i];
      newQ(+d.i);
      if (S.qs[d.i].k === o.k) newQ(+d.i);
      talk(+d.i);
      break;
    }
    case 'qpega': {
      const q = S.qs[d.i];
      if (q.p >= q.n) {
        S.silver += q.s;
        S.gold += q.g;
        S.qd++;
        S.qs[d.i] = null;
        snd.play('win');
        store.save();
        act('fechar');
        toast('+' + q.s + ' prata' + (q.g ? ', +' + q.g + ' ouro' : ''));
      }
      break;
    }
    case 'fs':
      full();
      break;
    case 'vendepeixe':
      if (S.cesta) {
        S.cesta--;
        S.silver += 8;
        snd.play('coin');
        store.save();
        keep(loja);
      }
      break;
    case 'gfx':
      S.gfx = (S.gfx + 1) % 3;
      setQ(S.gfx === 2 ? 2 : 0);
      resize();
      store.save();
      ui = null;
      pausa();
      break;
    case 'reset':
      reset();
      break;
    case 'resetsim':
      resetaSave();
      lobby();
      toast('Progresso apagado');
      break;
    case 'resetvolta':
      if (desfazReset()) {
        ligaDono().then(hud);
        lobby();
        toast('Progresso recuperado');
      }
      break;
    case 'mundos':
      portalMundos();
      break;
    case 'mundo1':
    case 'mundo2':
    case 'mundo3':
      if (!abriuMundo(+a[5]) || mode !== 'lobby') break;
      closeP();
      if (a === 'mundo2' && !S.viu) {
        S.viu = 1;
        S.mundo = 2;
        ct('avesso', 1, 1);
        store.save();
        queda();
        break;
      }
      S.mundo = +a[5];
      store.save();
      lobby();
      clarao2();
      if (S.mundo === 3) rugido(0.8);
      toast('Mundo ' + S.mundo);
      break;
    case 'pulacena':
      if (cena && mode === 'cena') {
        if (cena.lado !== 2) trocaMundo();
        fimCena();
      }
      break;
    case 'prog':
      prog();
      break;
    case 'progcopia': {
      const i = $('cod');
      i.value = saveCode();
      i.select();
      const ok = () => ($('progm').textContent = 'Copiado. Abra o jogo no outro endereço e cole lá.');
      try {
        navigator.clipboard.writeText(i.value).then(ok, () => {
          document.execCommand('copy');
          ok();
        });
      } catch (x) {
        document.execCommand('copy');
        ok();
      }
      break;
    }
    case 'progcola':
      try {
        loadCode($('cod').value);
        store.cloud = null;
        ligaDono().then(hud);
        store.save();
        lobby();
        toast('Progresso carregado');
      } catch (x) {
        $('progm').textContent = 'Código inválido. Copie de novo, inteiro.';
      }
      break;
    case 'copia': {
      const i = $('lnk');
      i.select();
      const ok = () => {
        $('panel').querySelector('.pri').textContent = 'Link copiado';
      };
      try {
        navigator.clipboard.writeText(i.value).then(ok, () => {
          document.execCommand('copy');
          ok();
        });
      } catch (x) {
        document.execCommand('copy');
        ok();
      }
      break;
    }
    case 'volta':
      ui = 'title';
      $('wrap').hidden = true;
      document.body.classList.remove('menu');
      break;
    case 'duelo':
      if (!net.party()) {
        net.start();
        amigos();
        tip('Toque em Duelo ao lado de um amigo online.');
        break;
      }
      net.propose(DUELO);
      break;
    case 'chamaduelo':
      net.duelar(d.c);
      break;
    case 'ban':
      bane(d.k);
      break;
    case 'banok':
      prontoBan();
      break;
    case 'arena':
      net.propose(0);
      if (!net.party()) lock();
      break;
    case 'mus':
      S.mus = S.mus ? 0 : 1;
      store.save();
      ui = null;
      pausa();
      break;
    case 'aba':
      aba = d.k;
      loja();
      break;
    case 'conq':
      conq();
      break;
    case 'emo':
      emoMenu();
      if (!touch && document.pointerLockElement) document.exitPointerLock();
      break;
    case 'emoji':
      emote(+d.i);
      $('emo').hidden = true;
      if (!touch) lock();
      break;
    case 'danca':
      dance(+d.i);
      $('emo').hidden = true;
      if (!touch) lock();
      break;
    case 'slot':
      swap(+d.i);
      break;
    case 'look':
      corPeca(d.k, d.v);
      break;
    case 'wear':
      veste(d.k, d.v);
      break;
    case 'parte':
      vest(d.k);
      break;
    case 'corpo1':
      veste('body', d.v);
      closeP();
      toast('Pronto, ' + S.name);
      break;
    case 'cam':
      camera();
      if (ui === 'pausa') {
        ui = null;
        pausa();
      }
      break;
    case 'som':
      S.snd = S.snd ? 0 : 1;
      snd.on();
      store.save();
      ui = null;
      pausa();
      break;
    case 'pausa':
      pausa();
      break;
  }
}
function keep(f) {
  const y = document.querySelector('#panel .body').scrollTop;
  f();
  document.querySelector('#panel .body').scrollTop = y;
}
function camera() {
  S.cam = (S.cam + 1) % 3;
  store.save();
  tip('Câmera: ' + CAMS[S.cam]);
  if (S.cam === 2) {
    P.pitch = 0;
    inp.aim = false;
    P.face = P.yaw;
  }
  document.body.dataset.cam = S.cam;
  hud();
}
let tapT = 0;
const hudTap = b => {
  if (b.id === 'use') return use && use.f();
  if (b.id === 'b-pot') return usePot();
  if (b.id === 'b-fish') return eat();
  if (b.dataset.a) act(b.dataset.a, b.dataset);
};
if (touch) {
  $('hud').addEventListener('pointerdown', e => {
    const b = e.target.closest('button,#map');
    if (!b || b.closest('#pad') || ui || b.dataset.a === 'fs') return;
    e.preventDefault();
    snd.on();
    tapT = performance.now();
    hudTap(b);
  });
  addEventListener(
    'click',
    e => {
      if (performance.now() - tapT < 450) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
}
addEventListener('click', e => {
  if (touch && e.target.closest('#hud') && !e.target.closest('[data-a=fs]')) return;
  const b = e.target.closest('[data-a]');
  if (b && !b.disabled && !b.closest('#pad')) act(b.dataset.a, b.dataset);
});
addEventListener('input', e => {
  // código vira maiúsculo; a chave de dono, que também se cola aqui, fica como veio
  if (e.target.id === 'fcod' && !/^\s*DONO-/.test(e.target.value))
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (e.target.id === 'nick') {
    S.name = e.target.value.trim() || 'Recruta';
    store.save();
  }
  if (e.target.id === 'sens') {
    S.sens = +e.target.value;
    store.save();
  }
});
