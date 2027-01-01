// ---------- vestiário ----------
// Uma parte do corpo por vez: a aba escolhe a parte, a câmera chega perto dela e só aparecem as peças dela.
// foco: altura, distância e giro do boneco
const PARTES = {
  corpo: { n: 'Corpo', foco: [0.95, 4.3, 0] },
  rosto: { n: 'Rosto', foco: [1.62, 2, 0] },
  cabelo: { n: 'Cabelo', foco: [1.5, 2.5, 0.7] },
  cabeca: { n: 'Cabeça', foco: [1.72, 2.5, 0.25] },
  cima: { n: 'Cima', foco: [1.12, 2.7, 0.2] },
  costas: { n: 'Costas', foco: [1.1, 3, 2.6] },
  baixo: { n: 'Baixo', foco: [0.6, 2.8, 0.25] },
  pes: { n: 'Pés', foco: [0.25, 2.1, 0.5] },
};
let parte = 'corpo';
const ownC = k => 'c-' + k;
// o que cada peça custa e se já é sua; a conta é feita aqui, nunca lida do botão
function peca(k, v) {
  if (k === 'hat') {
    const h = HATS[v];
    return { n: h[0], s: h[1], g: h[2], id: v, ach: h[3] && !S.own.includes(v) ? ACH.find(a => a.id === h[3]) : null };
  }
  if (k === 'fit' || k === 'fitb') {
    const f = FITS[v];
    return { n: f[0], s: f[4], g: f[5], id: v };
  }
  if (k === 'cost') return { n: COSTAS[v][0], s: COSTAS[v][1], g: COSTAS[v][2], id: ownC(v) };
  const n = { body: CORPO, hair: HAIRS, face: ROSTO, top: CIMA, low: BAIXO, shoe: PES }[k];
  return n && Object.hasOwn(n, v) ? { n: n[v], s: 0, g: 0, id: '' } : null;
}
const temPeca = q => !q.ach && ((!q.s && !q.g) || S.own.includes(q.id));
// Quem nunca mexeu na aparência ganha um visual próprio de cada corpo. Quem já escolheu mantém tudo.
const INICIO = {
  m: { hair: 'curto', hat: 'bone', top: 'camiseta', low: 'calca', shoe: 'bota', sc: 0, cost: 'mochila' },
  f: { hair: 'longo', hat: 'nenhum', top: 'regata', low: 'short', shoe: 'tenis', sc: 4, cost: 'mochila', hc: 1 },
};
function noCorpo(l, v) {
  const L = limpaLook({ ...l, body: v }),
    outro = INICIO[v === 'f' ? 'm' : 'f'],
    novo =
      L.fit === 'recruta' && L.fitb === 'recruta' && Object.keys(outro).every(k => k === 'hc' || L[k] === outro[k]);
  if (novo) return limpaLook({ ...L, hc: v === 'm' && L.hc === 1 ? 0 : L.hc, ...INICIO[v] });
  if (v === 'f' && L.hair === 'curto') L.hair = 'longo';
  if (v === 'm' && L.hair === 'longo') L.hair = 'curto';
  return L;
}
function veste(k, v) {
  const q = peca(k, v);
  if (!q || q.ach) return;
  if (!temPeca(q)) {
    if (S.silver < q.s || S.gold < q.g) return tip('Falta ' + (q.g ? 'ouro' : 'prata') + ' para ' + q.n);
    S.silver -= q.s;
    S.gold -= q.g;
    S.own.push(q.id);
    snd.play('item');
  }
  S.look[k] = v;
  if (k === 'body') S.look = noCorpo(S.look, v);
  S.look = limpaLook(S.look);
  store.save();
  dress();
  vest();
}
function corPeca(k, i) {
  S.look[k] = +i;
  S.look = limpaLook(S.look);
  store.save();
  dress();
  vest();
}

// ---------- miniaturas: o próprio boneco com a peça, desenhadas aos poucos ----------
const minis = new Map(),
  filaMini = [];
const RECORTE = {
  body: [1.02, 4.9, 0.3],
  hair: [1.5, 2.2, 0.55],
  face: [1.6, 1.6, 0],
  hat: [1.78, 2.6, 0.45],
  top: [1.12, 2.7, 0.35],
  fit: [1.12, 2.7, 0.35],
  cost: [1.08, 3.1, 2.55],
  low: [0.62, 2.7, 0.35],
  fitb: [0.62, 2.7, 0.35],
  shoe: [0.2, 1.9, 0.6],
};
function chaveMini(k, v) {
  const L = { ...S.look, [k]: v };
  // só entra na chave o que aparece no recorte
  const usa = {
    body: ['body', 'skin', 'hair', 'hc', 'top', 'fit', 'low', 'fitb'],
    hair: ['body', 'skin', 'hair', 'hc'],
    face: ['body', 'skin', 'face', 'hc', 'eye'],
    hat: ['hat', 'body', 'hair', 'hc', 'skin'],
    top: ['body', 'skin', 'top', 'fit'],
    fit: ['body', 'top', 'fit'],
    cost: ['body', 'cost', 'fit'],
    low: ['body', 'skin', 'low', 'fitb'],
    fitb: ['body', 'low', 'fitb'],
    shoe: ['body', 'skin', 'shoe', 'sc'],
  }[k];
  return k + ':' + usa.map(q => L[q]).join(',');
}
function mini(k, v) {
  const id = chaveMini(k, v);
  if (minis.has(id)) return `<img alt="" src="${minis.get(id)}">`;
  if (!filaMini.some(q => q.id === id)) filaMini.push({ id, k, v });
  return `<img alt="" data-mini="${id}">`;
}
function fazMini() {
  if (ui !== 'vest' && ui !== 'escolhe') {
    filaMini.length = 0;
    return;
  }
  const q = filaMini.shift();
  if (!q || minis.has(q.id)) return;
  const L = q.k === 'body' ? noCorpo(S.look, q.v) : limpaLook({ ...S.look, body: S.look.body || 'm', [q.k]: q.v });
  if (q.k !== 'hat' && q.k !== 'body') L.hat = 'nenhum';
  if (q.k === 'fitb' || q.k === 'low') L.top = L.top === 'vestido' ? 'camiseta' : L.top;
  if (q.k !== 'cost' && q.k !== 'body') L.cost = 'nada';
  if (minis.size > 400) minis.clear();
  thumb('pistola', 0); // garante o desenhista
  const g = buildChar(lookOpts(L)),
    [y, D, giro] = RECORTE[q.k];
  g.rotation.y = Math.PI + giro;
  tS.add(g);
  tR.setSize(112, 112);
  tC.aspect = 1;
  tC.position.set(0, y, D);
  tC.lookAt(0, y, 0);
  tC.updateProjectionMatrix();
  tR.render(tS, tC);
  const u = tR.domElement.toDataURL();
  tS.remove(g);
  free3(g);
  tR.setSize(240, 120);
  tC.aspect = 2;
  tC.updateProjectionMatrix();
  minis.set(q.id, u);
  for (const e of document.querySelectorAll('[data-mini]'))
    if (e.dataset.mini === q.id) {
      e.src = u;
      e.removeAttribute('data-mini');
    }
}

// ---------- tela ----------
const gradeV = (k, l) =>
  `<div class="pecas">${Object.keys(l)
    .map(v => {
      const q = peca(k, v),
        on = S.look[k] === v,
        tem = temPeca(q),
        preco = q.ach
          ? `<small>${q.ach.n}</small>`
          : tem
            ? ''
            : q.s
              ? `<small class="${S.silver < q.s ? 'falta' : ''}"><span class="sv">${q.s}</span></small>`
              : `<small class="${S.gold < q.g ? 'falta' : ''}"><span class="gd">${q.g}</span></small>`;
      return `<button class="peca${q.ach ? ' tranca' : ''}" aria-pressed="${on}" data-a="wear" data-k="${k}" data-v="${v}" ${q.ach ? 'disabled' : ''}>${mini(k, v)}<b>${q.n}</b>${preco}</button>`;
    })
    .join('')}</div>`;
const cores = (k, a, nome) =>
  `<div class="sws${a.length > 8 ? ' dupla' : ''}" role="group" aria-label="${nome}">${a
    .map(
      (c, i) =>
        `<button class="sw" aria-label="${nome} ${i + 1}" aria-pressed="${S.look[k] === i}" style="background:${c}" data-a="look" data-k="${k}" data-v="${i}"></button>`,
    )
    .join('')}</div>`;
const sec = t => `<h3 class="sec">${t}</h3>`;
const TELA = {
  corpo: () =>
    `<div class="nome"><label for="nick">Nome</label><input id="nick" maxlength="16" autocomplete="off" value="${esc(S.name)}"></div>${gradeV('body', CORPO)}${sec('Pele')}${cores('skin', SKINS, 'Pele')}`,
  rosto: () => `${sec('Olhos')}${cores('eye', EYES, 'Olhos')}${gradeV('face', ROSTO)}`,
  cabelo: () => `${cores('hc', HCOL, 'Cor do cabelo')}${gradeV('hair', HAIRS)}`,
  cabeca: () => gradeV('hat', HATS),
  cima: () => `${sec('Modelo')}${gradeV('top', CIMA)}${sec('Cor')}${gradeV('fit', FITS)}`,
  costas: () => gradeV('cost', COSTAS),
  baixo: () =>
    S.look.top === 'vestido'
      ? '<p>O vestido já cobre a parte de baixo. Troque a peça de cima para usar calça, short ou saia.</p>'
      : `${sec('Modelo')}${gradeV('low', BAIXO)}${sec('Cor')}${gradeV('fitb', FITS)}`,
  pes: () => `${cores('sc', SAPC, 'Cor do calçado')}${gradeV('shoe', PES)}`,
};
let parteAnt = '';
function vest(p) {
  if (p && PARTES[p]) parte = p;
  const y = document.querySelector('#panel .miolo')?.scrollTop || 0,
    same = ui === 'vest' && parteAnt === parte;
  parteAnt = parte;
  panel(
    'Vestiário',
    `<nav class="partes" role="tablist" aria-label="Parte do corpo">${Object.entries(PARTES)
      .map(
        ([k, v]) =>
          `<button role="tab" aria-selected="${k === parte}" data-a="parte" data-k="${k}">${svg('p_' + k)}<span>${v.n}</span></button>`,
      )
      .join('')}</nav><div class="miolo">${TELA[parte]()}</div>`,
    false,
    'vest',
  );
  if (same) document.querySelector('#panel .miolo').scrollTop = y;
}
// primeira vez com escolha de corpo: pergunta uma vez, para quem já jogava também
function escolheCorpo() {
  panel(
    'Quem é você?',
    `<div class="nome"><label for="nick">Nome</label><input id="nick" maxlength="16" autocomplete="off" value="${esc(S.name)}"></div><div class="pecas dois">${Object.keys(
      CORPO,
    )
      .map(v => `<button class="peca" data-a="corpo1" data-v="${v}">${mini('body', v)}<b>${CORPO[v]}</b></button>`)
      .join('')}</div><p class="fine">Dá para mudar tudo depois no Vestiário.</p>`,
    true,
    'escolhe',
  );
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
  // no duelo ninguém para o jogo do outro
  if (mode === 'play' && run && !run.duelo) {
    run.pz = run.pz || 1;
    if (quem) run.pzBy = quem;
    if (avisa && !quem) net.cast({ t: 'pz', v: 1 });
  }
  panel(
    'Pausa',
    `${run?.pzBy && mode === 'play' ? `<p>${esc(run.pzBy)} pausou o jogo</p>` : ''}<div class="acts duo"><button class="pri" data-a="fechar">Continuar</button><button data-a="cam">Câmera: ${CAMS[S.cam]}</button><button data-a="fs">Tela cheia</button><button data-a="som">Som: ${S.snd ? 'ligado' : 'desligado'}</button><button data-a="mus">Música: ${S.mus ? 'ligada' : 'desligada'}</button><button data-a="conq">Conquistas: ${S.ach.length} de ${ACH.length}</button><button data-a="gfx">Gráfico: ${['automático', 'alto', 'leve'][S.gfx]}</button>${mode === 'lobby' ? '<button data-a="prog">Levar progresso</button><button class="perigo" data-a="reset">Apagar progresso</button>' : ''}<div class="sens"><label for="sens">Sensibilidade</label><input type="range" id="sens" min="0.3" max="2.5" step="0.1" value="${S.sens}"></div>${mode === 'play' ? '<button data-a="desistir">' + (run.duelo ? 'Sair do duelo' : run.arena ? 'Sair da arena' : 'Abandonar fase (perde metade)') + '</button>' : mode === 'treino' ? '<button data-a="lobby">Voltar ao lobby</button>' : ''}</div>${S.qs.some(q => q?.on) ? '<h3>Missões</h3>' + S.qs.map((q, i) => (q?.on ? qRow(q, i) : '')).join('') : ''}${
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
