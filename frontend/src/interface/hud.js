// ---------- HUD ----------
function hud() {
  document.body.dataset.mode = mode;
  const g = gun();
  if (!g) return;
  const w = g.w,
    d = WEAP[w.k];
  $('am').textContent = d.melee ? '' : g.am;
  $('rs').textContent = d.melee ? '' : '/' + (g.res === Infinity ? 'livre' : g.res);
  document.body.classList.toggle('melee', !!d.melee);
  document.body.classList.toggle('noaim', !!d.melee || !!d.thr);
  $('am').classList.toggle('low', !d.melee && g.am + g.res < 6);
  if ($('b-fire') && P.fk !== !!d.melee) {
    P.fk = !!d.melee;
    $('b-fire').innerHTML = svg(d.melee ? 'knife' : 'fire');
  }
  const sh = P.guns
    .map(
      (q, i) =>
        `<button data-a="slot" data-i="${i}" aria-label="${WEAP[q.w.k].n}" class="${i === P.gi ? 'on' : ''}" style="--r:${RAR[q.w.r].c}"><img alt="" src="${thumb(q.w.k, q.w.r)}"><small>${isM(q.w.k) ? '' : q.res === Infinity ? '' : q.am + q.res}</small></button>`,
    )
    .join('');
  if (sh !== P.sh) $('slots').innerHTML = P.sh = sh;
  $('sv').textContent = ehDono ? '∞' : mode === 'play' ? run.silver : S.silver;
  $('gd').textContent = ehDono ? '∞' : mode === 'play' ? run.gold : S.gold;
  for (const [i, v] of [
    ['np', S.pots],
    ['nf', S.cesta],
  ])
    if ($(i)) $(i).textContent = v;
  $('b-fish').hidden = !S.cesta;
  $('nb').textContent = ehDono
    ? ''
    : run && mode === 'play'
      ? [...S.inv, ...run.items].filter(w => !P.guns.some(q => q.w.k === w.k)).length || ''
      : '';
}
function live() {
  if (mode === 'title') return;
  const m = maxHp();
  $('hpb').style.width = (P.hp / m) * 100 + '%';
  $('hpb').parentElement.style.setProperty('--w', (P.hp / m) * 100 + '%');
  document.body.classList.toggle('baixa', mode === 'play' && P.hp < m * 0.28);
  $('hpt').textContent = Math.ceil(P.hp);
  $('vsb').style.width = P.vest + '%';
  $('vsb').parentElement.style.setProperty('--w', P.vest + '%');
  $('vsw').hidden = P.vest <= 0;
  $('vst').textContent = 'Colete ' + Math.ceil(P.vest);
  let g = '';
  if (mode === 'play') {
    g = extract
      ? innerWidth < 900
        ? 'Vá ao portal'
        : 'Vá ao portal de extração'
      : boss
        ? boss.ty === 'maquina'
          ? 'Fuja: ' + Math.ceil(run.fuga || 0) + 's'
          : boss.ty === 'cavaleiro'
            ? boss.arm > 0
              ? 'Armadura: ' + boss.arm
              : 'Cavaleiro ferido'
            : ehDragao(boss)
              ? boss.ks === 'tonto'
                ? 'Caiu! Bata de perto'
                : noAr(boss)
                  ? DRAGOES[boss.ty].n + ' no ar: atire'
                  : 'Pousou: bata de perto'
              : ehTita(boss)
                ? TITAS[boss.ty].n +
                  (boss.ks === 'tonto' || boss.ks === 'frio' ? ': ataque!' : boss.ks === 'cansa' ? ' cansou' : '')
                : boss.ty === 'colosso'
                  ? {
                      tonto: 'Verme tonto: ataque!',
                      suga: 'Redemoinho: jogue um barril',
                      fundo: 'O Verme está embaixo',
                    }[boss.ks] || 'Verme Colossal'
                  : boss.ty === 'yeti'
                    ? boss.ks === 'tonto'
                      ? 'Yeti tonto: ataque!'
                      : 'Yeti'
                    : 'Chefe'
        : [
            run.bt != null && !run.b
              ? (run.modo === 'colapso' ? 'Colapso em ' : 'Chefe em ') +
                ((run.bt / 60) | 0) +
                ':' +
                String(Math.floor(run.bt % 60)).padStart(2, '0')
              : '',
            run.got < run.need ? (W.inv ? 'Zumbis ' : 'Bots ') + run.got + '/' + run.need : '',
            ...ativos()
              .filter(o => o.got < o.need)
              .map(o =>
                o.co
                  ? OBJ[o.k][2] +
                    ' ' +
                    Math.round((o.s / o.co[o.co.length - 1]) * 100) +
                    '%' +
                    (o.anda ? '' : ', parado')
                  : OBJ[o.k][2] + ' ' + o.got + '/' + o.need + (o.jt > 0 ? ' em ' + Math.ceil(o.jt) + 's' : ''),
              ),
          ]
            .filter(Boolean)
            .join('  ');
    if (run.def) g = run.def.fa ? 'Sinal caído: gire a antena' : 'Defenda o rádio: ' + Math.ceil(run.def.t) + 's';
    if (!boss) g = (run.def || etapa() > 2 ? nomeFase(run.n) : 'Etapa ' + (etapa() + 1) + '/3') + '  ' + g;
  }
  if (emDuelo()) g = hudDuelo();
  else if (run?.arena && mode === 'play')
    g = boss
      ? 'Chefe'
      : run.wt !== null
        ? run.wave
          ? 'Próxima onda em ' + Math.ceil(run.wt)
          : 'Prepare-se: ' + Math.ceil(run.wt)
        : 'Onda ' + run.wave + '. Restam ' + E.filter(e => !e.dead).length;
  if (mode === 'lobby')
    g =
      climb && climb.t > 0
        ? 'Escalada: ' + climb.t.toFixed(1) + 's'
        : 'Cristais ' + daily('cr').ids.length + ' de ' + CRYSTALS;
  if (mode === 'treino')
    g = tr.t > 45 ? 'Prepare-se: ' + Math.ceil(tr.t - 45) : Math.ceil(tr.t) + 's, ' + tr.score + ' pontos';
  {
    const e = $('goal'),
      n = g.replace(/\d+:\d+|\d+s/g, '');
    if (e.dataset.n !== n) {
      e.dataset.n = n;
      if (mode === 'play') {
        e.classList.remove('muda');
        void e.offsetWidth;
        e.classList.add('muda');
      }
    }
    e.textContent = g;
  }
  const st = [];
  if (mode === 'play') {
    if (P.down && !run.duelo)
      st.push(
        P.rvT > 0
          ? P.rvBy + ' está te levantando: ' + Math.ceil(P.rvN) + 's'
          : 'Caído. Restam ' + Math.ceil(P.down) + 's',
      );
    for (const m of run.duelo ? [] : net.all().values())
      if (m.loc !== '' && !m.down && run.coop && net.mates().includes(m)) continue;
      else
        st.push(
          m.name +
            (m.loc === '' ? '' : m.down ? ': caído' : run.coop && net.mates().includes(m) ? '' : ': fora da fase'),
        );
    if (run.mut && !boss) st.push('Evento: ' + EVENTOS[run.mut][0]);
    if (run.modo === 'furtivo') st.push('Alertas: ' + (run.al || 0));
    if (P.leva != null) st.push(levando()?.k === 'sobrev' ? 'Carregando um sobrevivente' : 'Carregando um núcleo');
    if (abertos().some(o => o.extra)) st.push('Opcional: cofre no mapa');
    if (W.fechaT > time - 0.4) st.push((W.fechaN || 'Fechando') + ': ' + Math.round(W.fecha * 100) + '%');
    if (P.rodeo > 0) st.push('Segure firme: ' + Math.ceil(P.rodeo) + 's');
    else if (P.ride != null)
      st.push(
        voador(W.worms[P.ride])
          ? W.worms[P.ride].y > 0.5
            ? 'Voando: pule para subir, agache para mergulhar'
            : 'Pule para voar'
          : 'Montado. Pule para descer',
      );
    for (const w of W.worms || [])
      if (!w.ride && Math.hypot(w.x - P.x, w.z - P.z) < 30) {
        // quantas vezes ainda dá para derrubar antes de ele sumir
        const v = VIDAS_BICHO - (w.quedas || 0),
          vd = w.quedas ? ', ' + v + (v > 1 ? ' vidas' : ' vida') : '';
        if (w.stun > 0) st.push(nomeW(w) + ' no chão: monte agora' + vd);
        else if (w.hp < 1) st.push(nomeW(w) + ' ' + Math.ceil(w.hp * 100) + '%' + vd);
      }
    if (P.rev) st.push('Levantando: ' + Math.ceil(P.rev.t) + 's');
    if (P.hid) st.push('Escondido');
    if (W.kind === 'sub' && !extract) st.push('Oxigênio ' + Math.ceil(W.o2) + '%');
  }
  if (P.rel > 0) st.push('Recarregando');
  $('stat').textContent = st.join('. ');
  $('clk').hidden = touch || noLock || !!ui || preso() || hold;
  $('bal').hidden = !(P.rodeo > 0);
  if (P.rodeo > 0) {
    $('bal').firstElementChild.style.left = 50 + P.bal * 46 + '%';
    $('bal').classList.toggle('low', Math.abs(P.bal) > 0.6);
  }
  $('blur').classList.toggle('on', !!P.run && Math.hypot(P.vx, P.vz) > 6.4 && P.ride == null && S.gfx !== 2 && !ui);
  $('bw').hidden = !boss;
  $('bw').className = boss?.fz ? 'f' + boss.fz : '';
  if ($('tip').className === 'on') poeDica();
  if (boss)
    $('bb').style.width =
      Math.max(0, boss.ty === 'maquina' ? ((run.fuga || 0) / 80) * 100 : (boss.hp / boss.mh) * 100) + '%';
  $('vig').style.opacity = P.hp < m * 0.25 && mode === 'play' ? 0.55 : Math.max(0, $('vig').style.opacity - 0.12);
  $('dir').style.opacity = Math.max(0, $('dir').style.opacity - 0.12);
  $('x').hidden = S.cam === 2 || mode === 'lobby' || scoped() || isM(gun().w.k);
  document.body.classList.toggle('scoped', scoped() && !ui);
  $('b-crouch')?.classList.toggle('on', inp.crT);
  $('b-aim')?.classList.toggle('on', inp.aim);
}
function map() {
  if (mode !== 'play' || ui) return;
  const c = $('map'),
    x = c.getContext('2d'),
    s = c.width / 2,
    k = s / 36;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, s * 2, s * 2);
  x.save();
  x.beginPath();
  x.arc(s, s, s - 2, 0, 7);
  x.fillStyle = 'rgba(13,48,56,.78)';
  x.fill();
  x.clip();
  x.translate(s, s);
  x.rotate(P.yaw);
  x.scale(k, k);
  x.translate(-P.x, -P.z);
  x.fillStyle = 'rgba(255,255,255,.28)';
  if (W.kind === 'sub') {
    for (const b of W.boxes) if (b.y0 < 1 && b.y1 > 2) x.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0);
  } else for (const h of W.houses) x.fillRect(h.x0, h.z0, h.x1 - h.x0, h.z1 - h.z0);
  const D = (a, b, r, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.fill();
  };
  for (const h of W.chests) if (!h.open && Math.hypot(h.x - P.x, h.z - P.z) < 16) D(h.x, h.z, 0.9, '#ffc72e');
  for (const o of W.o2s) if (!o.used) D(o.x, o.z, 0.9, '#48d6ea');
  for (const e of E)
    if (!e.dead && e.ty !== 'rival' && (e.st !== 'idle' || Math.hypot(e.x - P.x, e.z - P.z) < 18) && e.ty !== 'chefe')
      D(e.x, e.z, 0.9, '#ff5a3c');
  const pin = (a, b, c, r) => {
    const dx = a - P.x,
      dz = b - P.z,
      d = Math.hypot(dx, dz),
      q = Math.min(1, 33 / d);
    D(P.x + dx * q, P.z + dz * q, r, c);
  };
  if (ativos().some(o => o.k === 'capitao' || o.k === 'guardiao'))
    for (const e of E) if ((e.ty === 'capitao' || e.ty === 'guardiao') && !e.dead) pin(e.x, e.z, '#ffc72e', 1.8);
  for (const t of W.tuneis || [])
    for (const p of t) if (Math.hypot(p[0] - P.x, p[1] - P.z) < 14) D(p[0], p[1], 1, '#c9b8ff');
  if (P.leva != null && W.farol) pin(W.farol.x, W.farol.z, '#7dffcf', 2.2);
  for (const o of abertos())
    if (o.got < o.need && !(deLevar(o) && P.leva != null))
      for (const p of o.pts)
        if (!p.done) {
          if (p.hint) {
            x.strokeStyle = '#ffc72e';
            x.lineWidth = 0.7;
            x.beginPath();
            x.arc(p.hint[0], p.hint[1], 13, 0, 7);
            x.stroke();
          } else pin(p.x, p.z, o.extra ? '#ffc72e' : '#c9b8ff', 1.4);
        }
  for (const w of W.worms || []) if (!w.fim) D(w.x, w.z, 1.8, w.ride ? '#5dff9a' : '#ff9a4a');
  if (!boss && !extract && !run?.duelo) {
    const n = E.filter(e => !e.dead)
      .map(e => [Math.hypot(e.x - P.x, e.z - P.z), e])
      .sort((a, b) => a[0] - b[0])[0];
    if (n) pin(n[1].x, n[1].z, '#ff5a3c', 1.2);
  }
  if (boss) pin(boss.x, boss.z, '#ff2f4e', 2);
  if (extract) pin(extract.x, extract.z, '#ff9a4a', 2.2);
  // amigos por cima de tudo: bolinha com borda quando estão no mapa, seta na borda quando estão longe
  for (const m of net.mates()) {
    const dx = m.x - P.x,
      dz = m.z - P.z,
      d = Math.hypot(dx, dz),
      c = m.down ? '#ff5a4a' : corAmigo(m.code);
    if (d < 31) {
      D(m.x, m.z, 2.3, '#0d3038');
      D(m.x, m.z, 1.7, c);
    } else {
      x.save();
      x.translate(P.x + (dx / d) * 30, P.z + (dz / d) * 30);
      x.rotate(Math.atan2(dz, dx));
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(5.5, 0);
      x.lineTo(-3.5, 5);
      x.lineTo(-3.5, -5);
      x.fill();
      x.restore();
    }
  }
  x.restore();
  x.fillStyle = '#fff';
  x.beginPath();
  x.moveTo(s, s - 7);
  x.lineTo(s + 5, s + 5);
  x.lineTo(s - 5, s + 5);
  x.fill();
  // cantinho com as setas de ampliar, para mostrar que dá para tocar
  const q = s * 1.66;
  x.beginPath();
  x.arc(q, q, 25, 0, 7);
  x.fillStyle = '#0d3038';
  x.fill();
  x.strokeStyle = '#fff';
  x.lineWidth = 5;
  x.beginPath();
  for (const d of [-1, 1]) {
    x.moveTo(q + d * 3, q - d * 3);
    x.lineTo(q + d * 12, q - d * 12);
    x.moveTo(q + d * 1, q - d * 12);
    x.lineTo(q + d * 12, q - d * 12);
    x.lineTo(q + d * 12, q - d * 1);
  }
  x.stroke();
}
