function vest() {
  const L = S.look,
    sw = (k, a) =>
      a
        .map(
          (c, i) =>
            `<button class="sw" aria-label="Cor ${i + 1}" aria-pressed="${L[k] === i}" style="background:${c}" data-a="look" data-k="${k}" data-v="${i}"></button>`,
        )
        .join('');
  const own = (id, v, k) => {
    const h = S.own.includes(id),
      s = k === 'hat' ? v[1] : v[4],
      g = k === 'hat' ? v[2] : v[5],
      on = L[k] === id,
      c = k === 'hat' && v[3] && !h && ACH.find(a => a.id === v[3]);
    if (c) return `<button class="opt" disabled>${v[0]} <small>Conquista: ${c.n}</small></button>`;
    return `<button class="opt" aria-pressed="${on}" data-a="wear" data-k="${k}" data-v="${id}" data-s="${s}" data-g="${g}" ${h || (S.silver >= s && S.gold >= g) ? '' : 'disabled'}>${k === 'fit' ? `<i style="background:linear-gradient(${v[1]} 55%,${v[2]} 55%)"></i>` : ''}${v[0]}${h ? '' : s ? ` <span class="sv">${s}</span>` : ` <span class="gd">${g}</span>`}</button>`;
  };
  const y = document.querySelector('#panel .body')?.scrollTop || 0,
    same = ui === 'vest';
  panel(
    'Vestiário',
    `<label for="nick">Nome</label><input id="nick" maxlength="16" autocomplete="off" value="${esc(S.name)}"><h3>Pele</h3><div class="sws">${sw('skin', SKINS)}</div><h3>Cabelo</h3><div class="opts">${Object.entries(
      HAIRS,
    )
      .map(
        ([k, n]) =>
          `<button class="opt" aria-pressed="${L.hair === k}" data-a="look" data-k="hair" data-v="${k}">${n}</button>`,
      )
      .join('')}</div><div class="sws">${sw('hc', HCOL)}</div><h3>Chapéu</h3><div class="opts">${Object.entries(HATS)
      .map(([k, v]) => own(k, v, 'hat'))
      .join('')}</div><h3>Roupa</h3><div class="opts">${Object.entries(FITS)
      .map(([k, v]) => own(k, v, 'fit'))
      .join(
        '',
      )}</div><h3>Mochila</h3><div class="opts"><button class="opt" aria-pressed="${!!L.bag}" data-a="look" data-k="bag" data-v="1">Com</button><button class="opt" aria-pressed="${!L.bag}" data-a="look" data-k="bag" data-v="0">Sem</button></div>`,
    false,
    'vest',
  );
  if (same) document.querySelector('#panel .body').scrollTop = y;
}
function reset() {
  ui = null;
  panel(
    'Apagar progresso?',
    `<p>Você volta para a fase 1, sem armas, prata, roupas nem conquistas. Seu nome, código de amigo, amigos e ajustes ficam.</p><p>Se se arrepender, dá para desfazer neste mesmo menu.</p><div class="acts"><button class="pri" data-a="fechar">Não apagar</button><button class="perigo" data-a="resetsim">Apagar tudo</button>${temAntes() ? '<button data-a="resetvolta">Recuperar o progresso apagado</button>' : ''}</div>`,
    true,
    'telacheia',
  );
}
function prog() {
  panel(
    'Levar progresso',
    `<p>Copie o código aqui e cole no jogo aberto em outro endereço ou aparelho. Colar substitui o progresso de lá e leva junto seu código de amigo. Não mande esse código para ninguém: ele é a sua conta.</p><input id="cod" autocomplete="off" placeholder="Cole o código aqui"><p id="progm" role="status"></p><div class="acts"><button data-a="progcopia">Copiar meu código</button><button class="pri" data-a="progcola">Usar código colado</button></div>`,
    true,
    'telacheia',
  );
}
function pausa(quem) {
  if (ui) return;
  const avisa = mode === 'play' && run && !run.pz;
  if (mode === 'play' && run) {
    run.pz = run.pz || 1;
    if (quem) run.pzBy = quem;
    if (avisa && !quem) net.cast({ t: 'pz', v: 1 });
  }
  panel(
    'Pausa',
    `${run?.pzBy && mode === 'play' ? `<p>${esc(run.pzBy)} pausou o jogo</p>` : ''}<div class="acts duo"><button class="pri" data-a="fechar">Continuar</button><button data-a="cam">Câmera: ${CAMS[S.cam]}</button><button data-a="fs">Tela cheia</button><button data-a="som">Som: ${S.snd ? 'ligado' : 'desligado'}</button><button data-a="mus">Música: ${S.mus ? 'ligada' : 'desligada'}</button><button data-a="conq">Conquistas: ${S.ach.length} de ${ACH.length}</button><button data-a="gfx">Gráfico: ${['automático', 'alto', 'leve'][S.gfx]}</button>${mode === 'lobby' ? '<button data-a="prog">Levar progresso para outro aparelho</button><button class="perigo" data-a="reset">Apagar progresso</button>' : ''}<div class="sens"><label for="sens">Sensibilidade</label><input type="range" id="sens" min="0.3" max="2.5" step="0.1" value="${S.sens}"></div>${mode === 'play' ? '<button data-a="desistir">' + (run.arena ? 'Sair da arena' : 'Abandonar fase (perde metade)') + '</button>' : mode === 'treino' ? '<button data-a="lobby">Voltar ao lobby</button>' : ''}</div>${S.qs.some(q => q?.on) ? '<h3>Missões</h3>' + S.qs.map((q, i) => (q?.on ? qRow(q, i) : '')).join('') : ''}${
      touch
        ? ''
        : `<div class="keys">${[
            ['WASD', 'andar'],
            ['Mouse', 'mirar e atirar'],
            ['Botão direito', 'mira fina'],
            ['Shift', 'correr'],
            ['C', 'agachar'],
            ['Espaço', 'pular'],
            ['R', 'recarregar'],
            ['E', 'usar'],
            ['1 a 4 ou roda', 'trocar arma'],
            ['V', 'câmera'],
            ['H', 'poção de vida'],
            ['G', 'comer peixe'],
            ['I', 'suas armas'],
            ['B', 'gestos'],
          ]
            .map(([a, b]) => `<div><kbd>${a}</kbd>${b}</div>`)
            .join('')}</div>`
    }<p class="fine">Versão ${VERSAO}</p>`,
    true,
    'pausa',
  );
}
