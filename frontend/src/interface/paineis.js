const rows = a => '<dl>' + a.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('') + '</dl>';
let tipT, toT;
// a dica desce o que for preciso para não tampar a barra do chefe, a linha de estado nem os botões do topo
function poeDica(id = 'tip') {
  const e = $(id),
    topo = $('hud').getBoundingClientRect().top;
  e.style.top = '';
  for (let v = 0; v < 2; v++)
    for (const q of ['tc', 'tr']) {
      const a = e.getBoundingClientRect(),
        b = $(q).getBoundingClientRect();
      if (b.height && a.left < b.right && b.left < a.right && a.top < b.bottom + 4 && b.top < a.bottom)
        e.style.top = b.bottom - topo + 6 + 'px';
    }
}
function tip(t) {
  const e = $('tip');
  e.textContent = t;
  e.className = 'on';
  poeDica();
  clearTimeout(tipT);
  tipT = setTimeout(() => (e.className = ''), 3200);
}
function toast(t) {
  const e = $('toast');
  e.textContent = t;
  e.className = '';
  void e.offsetWidth;
  e.className = 'on';
  clearTimeout(toT);
  toT = setTimeout(() => (e.className = ''), 2400);
}
function feed(t, c) {
  const d = document.createElement('div');
  d.textContent = t;
  d.style.color = c;
  $('feed').prepend(d);
  while ($('feed').children.length > 5) $('feed').lastChild.remove();
  setTimeout(() => d.remove(), 3200);
  poeDica('feed');
}
// a pausa vale para o grupo inteiro; qualquer um pode continuar
function pausaDe(n) {
  if (mode !== 'play' || !run || run.duelo) return;
  if (ui && ui !== 'pausa') closeP();
  run.pz = 1;
  run.pzBy = n;
  if (!ui) pausa(n);
}
function voltaDe(n) {
  if (!run?.pz) return;
  run.pz = 0;
  run.pzBy = '';
  if (ui) closeP();
  P.inv = Math.max(P.inv, 1);
  tip(n + ' continuou o jogo');
  lock();
}
function retoma() {
  if (run?.pz) {
    run.pz = 0;
    run.pzBy = '';
    P.inv = Math.max(P.inv, 1);
    net.cast({ t: 'pz', v: 0 });
  }
}
function panel(t, html, small, k = 'panel') {
  ui = k;
  const p = $('panel');
  p.className = (small ? 'small ' : '') + k;
  p.innerHTML = `<header><h2>${t}</h2>${['inv', 'loja', 'vest'].includes(k) ? purse() : ''}${small && !['pausa', 'bau', 'quest', 'mundos'].includes(k) ? '' : '<button class="x" data-a="fechar" aria-label="Fechar">' + svg('x') + '</button>'}</header><div class="body">${html}</div>`;
  const mesma = !$('wrap').hidden && $('wrap').dataset.k === k;
  $('wrap').dataset.k = k;
  $('wrap').hidden = false;
  $('wrap').className = k + (mesma ? ' parado' : '');
  if (mesma) p.classList.add('parado');
  else {
    p.style.animation = 'none';
    void p.offsetWidth;
    p.style.animation = '';
  }
  document.body.classList.add('menu');
  inp.fire = false;
  for (const q in K) K[q] = false;
  J.x = J.y = 0;
  J.run = false;
  inp.runT = inp.runH = false;
  if (document.pointerLockElement) document.exitPointerLock();
}
function closeP() {
  ui = null;
  $('wrap').hidden = true;
  $('title').hidden = true;
  document.body.classList.remove('menu');
  document.body.dataset.mode = mode;
}
// 12345 vira 12,3 mil, para caber em janela estreita
const curto = v => (v < 1e4 ? v : (v / 1e3).toFixed(v < 1e5 ? 1 : 0).replace('.', ',') + ' mil');
const purse = () =>
  `<div class="purse"><span class="sv">${ehDono ? '∞' : curto(S.silver)}</span><span class="gd">${ehDono ? '∞' : curto(S.gold)}</span></div>`;

let tR, tS, tC;
const th = {};
function thumb(k, r) {
  const id = k + r;
  if (th[id]) return th[id];
  if (!tR) {
    tR = new T3.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    tR.setSize(240, 120);
    tR.outputEncoding = T3.sRGBEncoding;
    tS = new T3.Scene();
    tS.add(new T3.HemisphereLight('#fff', '#c9b48c', 1.1));
    const l = new T3.DirectionalLight('#fff', 1);
    l.position.set(3, 4, 2);
    tS.add(l);
    tC = new T3.PerspectiveCamera(24, 2, 0.1, 20);
  }
  const g = new T3.Group(),
    q = buildGun(k, r);
  if (WEAP[k].melee || k === 'dinamite') q.rotation.x = -1.25;
  g.add(q);
  tS.add(g);
  const b = new T3.Box3().setFromObject(g),
    c = b.getCenter(new T3.Vector3()),
    s = b.getSize(new T3.Vector3()),
    D = Math.max(s.z, s.y * 2, 0.42) * 1.45 + 0.25;
  tC.position.set(c.x + D, c.y + D * 0.28, c.z - D * 0.3);
  tC.lookAt(c);
  tR.render(tS, tC);
  tS.remove(g);
  free3(g);
  return (th[id] = tR.domElement.toDataURL());
}

const stats = w => {
  const d = WEAP[w.k];
  return [
    ['Dano', wDmg(w) * (d.pel || 1), 200, Math.round(wDmg(w)) + (d.pel ? ' x' + d.pel : '')],
    ['Cadência', 1 / d.rate, 14, (1 / d.rate).toFixed(1) + '/s'],
    ['Alcance', d.range, 120, (d.melee || d.range) + ' m'],
  ]
    .map(
      ([n, v, m, t]) =>
        `<div class="st"><span>${n}</span><i><b style="width:${clamp((v / m) * 100, 4, 100)}%"></b></i><em>${t}</em></div>`,
    )
    .join('');
};
const inUse = w => S.eq.includes(w.id) || S.mel === w.id;
const sorted = () => S.inv.slice().sort((a, b) => inUse(b) - inUse(a) || b.r - a.r || b.l - a.l);
const LMAX = 10,
  pips = w =>
    `<div class="lv" role="img" aria-label="Nível ${w.l} de ${LMAX}">${Array.from({ length: LMAX }, (_, i) => `<i class="${i < w.l ? 'on' : ''}"></i>`).join('')}</div>`;
const card = (w, acts) =>
  `<article style="--r:${RAR[w.r].c}" class="${inUse(w) ? 'eq' : ''}"><img alt="" src="${thumb(w.k, w.r)}"><h3>${WEAP[w.k].n}</h3><div class="rar">${RAR[w.r].n}</div>${acts}</article>`;
function inventario() {
  panel(
    'Inventário',
    `<div class="cards">${sorted()
      .map(w => {
        const u = inUse(w),
          m = isM(w.k);
        return card(
          w,
          stats(w) +
            `<div class="acts">${u ? (m || S.eq.length < 2 ? '<button disabled>Em uso</button>' : `<button data-a="uneq" data-id="${w.id}">Guardar</button>`) : `<button class="pri" data-a="eq" data-id="${w.id}">Equipar</button>${w.id > 2 ? `<button data-a="sell" data-id="${w.id}" aria-label="Vender por ${sellVal(w)} de prata"><span class="sv">${sellVal(w)}</span></button>` : ''}`}</div>`,
        );
      })
      .join('')}</div>`,
    false,
    'inv',
  );
}

const SHOP = [['pot', 'Poção de vida', 'Recupera 60 de vida', 40, () => ganhaPot(), 'pot']];
let aba = 'sup';
function loja() {
  const have = { pot: S.pots },
    t = (k, n) => `<button role="tab" data-a="aba" data-k="${k}" aria-selected="${aba === k}">${n}</button>`;
  const sup = () =>
    `<div class="cards mid">${SHOP.map(i => `<article>${svg(i[5])}<h3>${i[1]}</h3><p>${i[2]}</p><div class="rar">Você tem ${have[i[0]]} de ${POTS}</div><div class="acts"><button class="pri" data-a="buy" data-id="${i[0]}" ${S.silver >= i[3] && S.pots < POTS ? '' : 'disabled'}>${S.pots < POTS ? `Comprar <span class="sv">${i[3]}</span>` : 'Máximo'}</button></div></article>`).join('')}${S.cesta ? `<article>${svg('fish')}<h3>Peixe</h3><p>Cura 20 na fase</p><div class="rar">Você tem ${S.cesta}</div><div class="acts"><button data-a="vendepeixe">Vender 1 <span class="sv">8</span></button></div></article>` : ''}</div>`;
  const mel = () =>
    `${matRow()}<div class="cards">${sorted()
      .map(w => {
        const c = upCost(w),
          mx = w.l >= LMAX,
          pl = nivel(),
          need = [
            c.lv > 1 && pl < c.lv ? [`Abra a fase ${c.lv}`, false] : 0,
            ...Object.keys(MATS).map(k =>
              c.m[k] ? [`${MATS[k][0]} ${Math.min(S.mat[k], c.m[k])}/${c.m[k]}`, S.mat[k] >= c.m[k]] : 0,
            ),
          ].filter(Boolean);
        return card(
          w,
          `${pips(w)}<div class="st2">Dano ${Math.round(wDmg(w))}${mx ? '' : ` → <b>${Math.round(wDmg({ ...w, l: w.l + 1 }))}</b>`}</div>${mx || !need.length ? '' : `<div class="need">${need.map(([t, ok]) => `<span class="${ok ? 'ok' : ''}">${t}</span>`).join('')}</div>`}<div class="acts"><button class="pri" data-a="up" data-id="${w.id}" ${canUp(w) ? '' : 'disabled'}>${mx ? 'Nível máximo' : `Melhorar <span class="sv">${c.s}</span>${c.g ? `<span class="gd">${c.g}</span>` : ''}`}</button></div>`,
        );
      })
      .join('')}</div>`;
  panel(
    'Loja',
    `<div class="tabs" role="tablist">${t('sup', 'Suprimentos')}${t('mel', 'Melhorias')}</div>${aba === 'sup' ? sup() : mel()}`,
    false,
    'loja',
  );
}

const LOOT = {
  silver: ['Prata', 'coin sv'],
  gold: ['Ouro', 'coin gd'],
  pot: ['Poção de vida', 'pot'],
  vest: ['Colete', 'shirt'],
  mat: ['Material', 'rel'],
};
const matRow = () =>
  '<div class="mats">' +
  Object.entries(MATS)
    .map(([k, v]) => `<span style="--r:${v[1]}">${v[0]} <b>${ehDono ? '∞' : S.mat[k]}</b></span>`)
    .join('') +
  '</div>';
let chest = null;
function bau(c) {
  if (!c.items.length) return; // já esvaziado: apertar rápido não abre janela vazia
  chest = c;
  panel(
    'Baú',
    `<div class="tiles">${c.items
      .map((l, i) => {
        const w = l.k === 'weapon' ? l.v : null,
          q = l.k === 'mat' ? [MATS[l.v][0], 'gear'] : LOOT[l.k],
          own = w && [...S.inv, ...run.items].some(o => o.k === w.k);
        return `<button class="tile" data-a="${w && !own ? 'pegausa' : 'pega'}" data-i="${i}" style="--r:${w ? RAR[w.r].c : '#ffe2a8'}">${w ? `<img alt="" src="${thumb(w.k, w.r)}">` : q[1].startsWith('coin') ? `<i class="${q[1]}"></i>` : svg(q[1])}<b>${w ? WEAP[w.k].n : q[0]}</b><small>${w ? (own ? (isM(w.k) ? 'Vira prata' : 'Vira munição') : 'Tocar para usar') : '+' + (l.k === 'silver' || l.v > 1 ? l.v : l.n || 1)}</small></button>`;
      })
      .join('')}</div><button class="pri" data-a="pegatudo">${touch ? '' : '<kbd>E</kbd>'}Pegar tudo</button>`,
    true,
    'bau',
  );
}
function mochila() {
  if (mode !== 'play') return;
  const hand = P.guns.map(q => q.w.id),
    hk = P.guns.map(q => q.w.k),
    sk = {},
    all = [...S.inv, ...run.items]
      .filter(w => !hk.includes(w.k))
      .sort((a, b) => b.r - a.r || b.l - a.l)
      .filter(w => !sk[w.k] && (sk[w.k] = 1)),
    am = q => (isM(q.w.k) ? 'Corpo a corpo' : `${q.am} + ${q.res} balas`);
  const c = (w, q, b) =>
    `<article style="--r:${RAR[w.r].c}"><img alt="" src="${thumb(w.k, w.r)}"><h3>${WEAP[w.k].n}</h3><div class="rar">${RAR[w.r].n}</div><p>${am(q)}</p><div class="acts">${b}</div></article>`;
  panel(
    'Suas armas',
    `<h3 class="sec">Na mão, ${P.guns.length} de ${HANDS}</h3><div class="cards">${P.guns.map(q => c(q.w, q, P.guns.length > 1 ? `<button data-a="guarda" data-id="${q.w.id}">Guardar</button>` : '<button disabled>Em uso</button>')).join('')}</div>${all.length ? `<h3 class="sec">Guardadas</h3><div class="cards">${all.map(w => c(w, stored(w), `<button class="pri" data-a="usa" data-id="${w.id}">${P.guns.length < HANDS ? 'Usar' : 'Trocar'}</button>`)).join('')}</div>` : ''}`,
    false,
    'mochila',
  );
}

const qRow = (q, i) =>
  `<div class="qst"><b>${nomeNpc(i)}</b> ${qText(q)}<i><b style="width:${(q.p / q.n) * 100}%"></b></i><span>${q.p} de ${q.n}</span></div>`;
function talk(i) {
  const q = S.qs[i] || newQ(i),
    done = q.on && q.p >= q.n;
  store.save();
  const pr = `<div class="purse">Prêmio: <span class="sv">${q.s}</span>${q.g ? `<span class="gd">${q.g}</span>` : ''}</div>`;
  panel(
    nomeNpc(i),
    `<p>${done ? 'Você conseguiu. Está aqui o combinado.' : q.on ? 'Ainda falta um pouco. Eu espero.' : 'Tenho um serviço para você nas fases. Topa?'}</p>${q.on ? qRow(q, i) : `<div class="big2">${qText(q)}</div>`}${pr}<p>O progresso conta mesmo se você cair na fase.</p><div class="acts">${done ? `<button class="pri" data-a="qpega" data-i="${i}">Receber prêmio</button>` : q.on ? '<button class="pri" data-a="fechar">Voltar à cidade</button>' : `<button class="pri" data-a="qsim" data-i="${i}">Aceitar missão</button><button data-a="qtroca" data-i="${i}">Outra missão</button>`}</div>`,
    true,
    'quest',
  );
}
const fsOn = () => document.fullscreenElement || document.webkitFullscreenElement;
function full() {
  const d = document,
    e = d.documentElement;
  try {
    if (fsOn()) {
      (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      return;
    }
    const f = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!f) return noFs();
    const p = f.call(e, { navigationUI: 'hide' });
    if (p && p.then)
      p.then(() => {
        try {
          screen.orientation?.lock?.('landscape')?.catch?.(() => {});
        } catch (x) {}
      }).catch(noFs);
  } catch (x) {
    noFs();
  }
}
const iph = /iPhone|iPod/.test(navigator.userAgent),
  solo = () => navigator.standalone || matchMedia('(display-mode:standalone)').matches;
const GAME_URL = document.querySelector('meta[name=game-url]')?.content || location.href;
function noFs() {
  const back = mode === 'title';
  panel(
    'Tela cheia no iPhone',
    `<p>A Apple não deixa um botão abrir tela cheia no iPhone. O caminho é instalar o jogo na Tela de Início, que abre sem as barras do Safari.</p><ol><li>Copie o link e abra no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</li><li>Deixe <b>Abrir como App da Web</b> ligado e confirme.</li><li>Abra pelo ícone novo e vire o celular.</li></ol><div class="acts"><button class="pri" data-a="copia">Copiar link</button><button data-a="${back ? 'volta' : 'fechar'}">Voltar</button></div><input id="lnk" readonly value="${esc(GAME_URL)}">`,
    true,
    'telacheia',
  );
}
