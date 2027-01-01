// ---------- ritmo da fase ----------
// normal: cumpra tudo e o chefe vem. tempo: ele vem na hora marcada. furtivo: noite, sem alarme. caçada: a Máquina persegue
const modoDe = n =>
  mundoDe(n) === 3
    ? MODOS3[baseDe(n) - 1]
    : mundoDe(n) === 2
      ? MODOS2[baseDe(n) - 1]
      : ['furtivo', 'normal', 'tempo', 'normal', 'furtivo', 'tempo', 'cacada', 'normal'][n % 8];
const CHEFES = new Set(['chefe', 'cavaleiro', 'maquina', 'yeti', 'colosso']);
const isBoss = e => !!e && (CHEFES.has(e.ty) || ehTita(e));
const CHEFE_DE = { selva: 'cavaleiro', neve: 'yeti', deserto: 'colosso', vulcao: 'golem' };
const bossTipo = () =>
  W.d3
    ? BOSS3[baseDe(run.n) - 1]
    : W.inv
      ? BOSS2[baseDe(run.n) - 1]
      : run.modo === 'cacada'
        ? 'maquina'
        : CHEFE_DE[W.kind] || 'chefe';
function checkBoss(force) {
  if (!run || run.arena || run.b || mode !== 'play' || net.guest()) return;
  if (!force && (run.got < run.need || !objsDone())) return;
  run.b = 1;
  run.bt = null;
  bossIn(hspawn(bossTipo(), W.boss[0], W.boss[1]));
}
function bossIn(e) {
  boss = e;
  e.st = 'alert';
  e.alT = 999;
  if (ehDragao(e)) entraDragao(e);
  else if (ehTita(e)) entraTita(e);
  else if (e.ty === 'cavaleiro') {
    toast('Cavaleiro de Fogo');
    tip('A armadura bloqueia tudo. Atraia a investida dele para uma casa, 3 vezes.');
    W.burn = true;
  } else if (e.ty === 'colosso') {
    toast('Verme Colossal');
    tip('Saia dos círculos e atire na cabeça. No redemoinho, ele engole barris.');
    estouraAreia(P.x, P.z);
  } else if (e.ty === 'maquina') {
    toast('A Máquina');
    tip('Ela não pode ser ferida. Fuja até ela superaquecer.');
  } else if (e.ty === 'yeti') {
    toast('Yeti');
    tip('Fique atrás de uma coluna de gelo quando ele rolar. Pule os anéis.');
  } else toast('O chefe chegou');
}
// Todo chefe com vida muda em 60% e em 30%. O sinal aparece igual para o grupo inteiro.
const etapaChefe = e => (e.ty === 'maquina' ? 0 : e.hp < e.mh * 0.3 ? 2 : e.hp < e.mh * 0.6 ? 1 : 0);
function vigiaChefe(dt) {
  const e = boss;
  if (!e || e.dead) return;
  const f = etapaChefe(e);
  if (e.fz === undefined) e.fz = f; // entrou agora no meio da luta: sem alarde
  if (f > e.fz) {
    e.fz = f;
    toast(f > 1 ? 'Última resistência' : 'O chefe se enfureceu');
    snd.tone(f > 1 ? 150 : 190, 70, 0.9, 0.2, 'sawtooth');
    burst(e.x, e.y + 1.4 * (e.s || 1), e.z, f > 1 ? '#ff3b1f' : '#ffa02e', 40, 7);
  }
  // brasas em volta: laranja depois de 60%, vermelho depois de 30%
  if (e.fz && S.gfx !== 2 && (e.brT = (e.brT || 0) - dt) < 0) {
    e.brT = e.fz > 1 ? 0.12 : 0.22;
    const a = Math.random() * 6.28;
    burst(e.x + Math.cos(a) * 1.3, e.y + 0.4, e.z + Math.sin(a) * 1.3, e.fz > 1 ? '#ff3b1f' : '#ffa02e', 2, 2.2, 0.14);
  }
}
function director(dt) {
  passosAmigos(dt);
  const D = run.def;
  if (D) {
    const perto = allFoes().some(f => Math.hypot(f.x - D.x, f.z - D.z) < 17);
    // o sinal cai duas vezes e só volta girando a antena
    if (perto && !D.fa) D.t -= dt;
    if (D.q < 2 && D.t < D.T * (D.q ? 0.3 : 0.65)) {
      D.q++;
      D.fa = 1;
      avisoAntena();
    }
    D.w -= dt;
    if (D.w <= 0 && D.t > 6) {
      D.w = 15;
      const q = E.filter(e => !e.dead).length;
      if (q < 46) {
        const lado = rnd(6.28);
        net.cast({ t: 'ld', x: R2(D.x + Math.cos(lado) * 30), z: R2(D.z + Math.sin(lado) * 30) });
        avisoLado(D.x + Math.cos(lado) * 30, D.z + Math.sin(lado) * 30);
        for (let i = 0; i < run.pc + Math.min(4, 1 + (run.n >> 1)); i++) {
          const a = lado + rnd(-0.5, 0.5),
            c = spot(
              W,
              clamp(D.x + Math.cos(a) * 30, -W.hx + 4, W.hx - 4),
              clamp(D.z + Math.sin(a) * 30, -W.hz + 4, W.hz - 4),
              4,
            ),
            e = hspawn(pick(refTipos()), c[0], c[1]);
          e.ref = 1;
          e.st = 'alert';
          e.alT = 999;
        }
      }
    }
    if (D.t <= 0) {
      {
        const D = run.def;
        run.def = null;
        drop('pot', 1, D.x + 1.5, D.z + 1.5);
        drop('ammo', 0, D.x - 1.5, D.z + 1.5);
        drop('ammo', 0, D.x - 1.5, D.z);
      }
      const j = W.objs.findIndex(o => o.k === 'radio');
      objHit(j, 0);
    }
  }
  if (run.bt != null && !run.b) {
    run.bt -= dt;
    if (run.bt <= 0) {
      tip('Tempo esgotado');
      checkBoss(true);
    }
  }
  if (run.alT > 0) run.alT -= dt;
  if (run.leva && !run.b && (run.levaT -= dt) <= 0) {
    const f = pick(allFoes().filter(f => !f.down));
    if (f) chamaLeva(f.x, f.z, run.leva + (run.pc - 1) * 2, 26);
    run.leva = 0;
  }
}
const refTipos = () =>
  W?.inv
    ? ['zumbi', 'zumbi', 'veloz', 'casco', 'cuspidor', 'vulto', 'inchado']
    : [
        'soldado',
        'soldado',
        'corredor',
        ...(run.n > 1 ? ['espreitador', 'escudo'] : []),
        ...(run.n > 2 ? ['granadeiro', 'atirador'] : []),
      ];
function ligaRadio() {
  if (net.guest()) return net.host({ t: 'ra' });
  if (run.def) return;
  const o = W.objs.find(o => o.k === 'radio');
  if (!o || etapa() !== o.e) return;
  const p = o.pts[0];
  const T = Math.min(85, 45 + run.n * 5);
  run.def = { t: T, T, x: p.x, z: p.z, w: 3, q: 0, fa: 0 };
  toast('Defenda o rádio');
  tip('Fique perto do rádio até o sinal completar');
}
function avisoAntena() {
  toast('O sinal caiu');
  tip('Volte ao rádio e gire a antena');
  snd.tone(900, 300, 0.5, 0.12);
}
function giraAntena() {
  if (net.guest()) return net.host({ t: 'gi' });
  const D = run.def;
  if (!D?.fa) return;
  D.fa = 0;
  D.t = Math.max(2, D.t - 4);
  drop('ammo', 0, D.x + rnd(-2, 2), D.z + 1.8);
  drop(P.vest < 40 ? 'vest' : 'pot', P.vest < 40 ? 0 : 1, D.x - 1.8, D.z + rnd(-2, 2));
  feed('Sinal de volta', '#9be36a');
  snd.play('win');
}
// diz de que lado vem a leva, do ponto de vista de quem joga
function avisoLado(x, z) {
  let a = Math.atan2(-(x - P.x), -(z - P.z)) - P.yaw;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const l =
    Math.abs(a) < 0.8 ? 'pela frente' : Math.abs(a) > 2.35 ? 'por trás' : a > 0 ? 'pela esquerda' : 'pela direita';
  tip('Eles vêm ' + l);
  snd.tone(520, 520, 0.12, 0.08, 'triangle');
}
// Nas primeiras fases ninguém passava aperto: uma leva procura o jogador uns segundos depois da etapa.
// Na fase 1 elas são menores, e a caixa de suprimentos da etapa chega antes.
const PRESSAO = { 1: [4, 5], 2: [6, 8], 4: [5, 6] };
// cada etapa cumprida traz reforços
function etapas() {
  if (run.b || run.arena) return;
  const e = etapa();
  if (e === run.et) return;
  run.et = e;
  if (e > 0) {
    const q = spot(W, P.x, P.z, 2.5);
    drop('pot', 1, q[0], q[1]);
    drop('vest', 0, q[0] + 0.9, q[1]);
    drop('ammo', 0, q[0], q[1] + 0.9);
    drop('ammo', 0, q[0] - 0.9, q[1]);
    feed('Suprimentos da etapa', '#9be36a');
  }
  if (e >= 3) return;
  snd.play('win');
  pressagio();
  toast('Etapa ' + (e + 1) + ' de 3');
  {
    // uma missão só na etapa: explica como se faz
    const L = W.objs.filter(o => o.e === e && !o.extra);
    tip(L.length === 1 ? OBJ[L[0].k][0] : nomeEtapa(L[0]) + '. Reforços na área.');
  }
  if (e === 1 && W.objs.some(o => o.extra)) feed('Um cofre apareceu num lugar por onde você já passou', '#ffc72e');
  if (net.guest()) return;
  run.leva = PRESSAO[run.n]?.[e - 1] || 0;
  run.levaT = 9;
  const L = allFoes(),
    c = W.spawns.filter(c => L.every(f => Math.hypot(c[0] - f.x, c[1] - f.z) > 32));
  for (let i = 0; i < 2 + Math.min(5, run.n) && c.length; i++) {
    const a = pick(c),
      q = spot(W, a[0], a[1], 4);
    hspawn(pick(refTipos()), q[0], q[1]);
  }
}
function passosAmigos(dt) {
  run.pt = (run.pt || 0) - dt;
  if (run.pt > 0) return;
  run.pt = 0.5;
  for (const m of net.mates()) {
    const v = Math.hypot(m.vx, m.vz);
    if (v > 1 && !m.cr && !m.down) noise(m.x, m.z, v > 6 ? 14 : 6);
  }
}
function alarme(e) {
  if (run?.modo !== 'furtivo' || run.alT > 0 || isBoss(e)) return;
  run.alT = 12;
  run.al++;
  soouAlarme(run.al);
  net.cast({ t: 'al', n: run.al });
  if (run.al <= 4)
    for (let i = 0; i < 2; i++) {
      const c = pick(W.spawns),
        q = spot(W, c[0], c[1], 3);
      const s = hspawn('corredor', q[0], q[1]);
      s.st = 'alert';
      s.alT = 20;
    }
}
function soouAlarme(n) {
  run.al = n;
  toast('Alarme');
  tip('Reforços a caminho. Alertas: ' + n);
  snd.tone(700, 1000, 0.35, 0.12);
  setTimeout(() => snd.tone(700, 1000, 0.35, 0.12), 420);
}
function hspawn(ty, x, z) {
  const e = spawn(ty, x, z, run.n, biomeOf(run.n));
  net.cast({ t: 'sp', n: run.n, i: e.id, ty, x: +x.toFixed(2), z: +z.toFixed(2) });
  return e;
}

function train() {
  mode = 'treino';
  setMap(genTrain());
  dress();
  loadout();
  for (const g of P.guns) g.res = Infinity;
  P.hp = maxHp();
  tr = { t: 48, hit: 0, shot: 0, score: 0, next: 0, on: false };
  hud();
  closeP();
  toast('Treinamento');
  tip('45 segundos. Alvo pequeno e distante vale mais.');
}
function target() {
  const small = RND() < 0.35,
    x = rnd(-11, 11),
    z = pick([8, 3, -3, -9, -15, -21]) + rnd(-1, 1),
    g = new T3.Group();
  part(g, G.box, '#7a5230', 0, 0.6, 0.05, 0.1, 1.2, 0.1);
  for (const [i, c] of [
    [0, '#ffffff'],
    [1, '#ff5a3c'],
    [2, '#ffffff'],
    [3, '#ff5a3c'],
  ]) {
    const r = 1.15 - i * 0.3;
    part(g, G.cyl, c, 0, 1.45, -0.0 + i * 0.012 + 0.06, r, 0.05, r, [Math.PI / 2, 0, 0]);
  }
  const s = small ? 0.6 : 1;
  g.scale.setScalar(s);
  scene.add(g);
  E.push({
    ty: 'alvo',
    g,
    x,
    y: 0,
    z,
    s,
    r: 0.45,
    hp: 1,
    mh: 1,
    vx: RND() < 0.5 ? rnd(1.5, 3.5) * pick([-1, 1]) : 0,
    life: 4.5,
    dead: 0,
    pts: Math.round((small ? 2 : 1) * (10 + (20 - z) * 0.6)),
  });
}
function endTrain() {
  const acc = tr.shot ? Math.min(100, (tr.hit / tr.shot) * 100) : 0,
    sc = Math.round(tr.score * (1 + acc / 200)),
    rec = sc > S.rec,
    sv = Math.min(120, (sc / 8) | 0);
  if (rec) S.rec = sc;
  S.silver += sv;
  store.save();
  mode = 'end';
  snd.play('win');
  panel(
    'Treino concluído',
    `<div class="big">${sc} pontos</div><p>${rec ? 'Novo recorde pessoal.' : 'Seu recorde: ' + S.rec + '.'}</p>${rows([
      ['Alvos', tr.hit],
      ['Precisão', acc.toFixed(0) + '%'],
      ['Prata', '+' + sv],
    ])}<div class="acts"><button class="pri" data-a="treino">Treinar de novo</button><button data-a="lobby">Voltar ao lobby</button></div>`,
    true,
  );
}

const KEEP = 3; // armas novas que ficam com você por incursão
const bestItems = a =>
  a
    .slice()
    .sort((x, y) => y.r - x.r || WEAP[y.k].dmg - WEAP[x.k].dmg)
    .slice(0, KEEP);
// fase vencida que ainda não foi guardada: nada que está na mochila pode se perder ao começar outra coisa
function guardaVitoria() {
  if (mode !== 'end' || !P.venceu || !run || run.guardada) return;
  bank(1);
  feed('Mochila da fase guardada no inventário', '#bfe08a');
}
function bank(f) {
  // duelo não tem mochila, e as armas dele não são suas
  if (run.duelo) return { l: { silver: 0, gold: 0 }, keep: [], sold: 0, lost: 0, up: 0 };
  const lose = v => (f === 1 ? 0 : Math.ceil(v / 2)),
    r = run,
    l = { silver: lose(r.silver), gold: lose(r.gold) };
  r.guardada = 1; // daqui para a frente a mochila já é do inventário
  r.items = r.items.filter(w => LEVA(w.k) || ((r.silver += 20), false));
  let keep,
    sold = 0;
  if (f === 1) {
    const c = r.keep || new Set(bestItems(r.items.filter(w => LEVA(w.k))).map(w => w.id));
    keep = r.items.filter(w => c.has(w.id));
    for (const w of r.items) if (!c.has(w.id)) sold += sellVal(w);
  } else keep = bestItems(shuffle(r.items.slice()).slice(0, Math.floor(r.items.length / 2)));
  S.silver += r.silver - l.silver + sold;
  S.gold += r.gold - l.gold;
  for (const k in r.mat || {}) S.mat[k] += f === 1 ? r.mat[k] : r.mat[k] >> 1;
  const own = new Set([...S.inv, ...keep].map(w => w.k));
  for (const q of [...P.guns, ...Object.values(r.st)])
    if (!isM(q.w.k) && own.has(q.w.k)) S.am[q.w.k] = f === 1 ? q.am + q.res : (q.am + q.res) >> 1;
  S.inv.push(...keep);
  norm(S);
  store.save();
  return { l, keep, sold, lost: r.items.length - keep.length, up: 0 };
}
const bagRows = r => [
  ['Prata', r.silver],
  ['Ouro', r.gold],
  ['Armas', r.items.length],
];
const chips = a =>
  a.length
    ? '<div class="chips">' +
      a.map(w => `<span style="--r:${RAR[w.r].c}">${WEAP[w.k].n} ${RAR[w.r].n.toLowerCase()}</span>`).join('') +
      '</div>'
    : '';
function winPanel() {
  const r = run,
    nx = biomeOf(r.n + 1);
  r.keep = r.keep || new Set(bestItems(r.items.filter(w => LEVA(w.k))).map(w => w.id));
  const mt = Object.keys(MATS)
    .filter(k => r.mat?.[k])
    .map(k => r.mat[k] + ' ' + MATS[k][0].toLowerCase())
    .join(', ');
  panel(
    nomeFase(r.n) + ' vencida',
    `${mundoDe(r.n) === 2 ? '<p class="pista">' + PISTAS[baseDe(r.n) - 1] + '</p>' : ''}<p>Se seguir e morrer, você perde metade de tudo o que está na mochila.</p>${rows([...bagRows(r), ...(mt ? [['Materiais', mt]] : [])])}${
      r.items.length
        ? `<p>Escolha até ${KEEP} armas para levar. O resto vira prata.</p><div class="chips">${r.items
            .filter(w => LEVA(w.k))
            .map(
              w =>
                `<button data-a="esc" data-id="${w.id}" aria-pressed="${r.keep.has(w.id)}" style="--r:${RAR[w.r].c}">${WEAP[w.k].n}, ${RAR[w.r].n.toLowerCase()}</button>`,
            )
            .join('')}</div>`
        : ''
    }${telaV()}<div class="acts"><button class="pri" data-a="extrair">Sair com tudo</button><button data-a="seguir">${r.coop ? 'Propor' : 'Arriscar'} ${nomeFase(r.n + 1).toLowerCase()}: ${nx.n}</button></div>`,
    true,
  );
}
function win(remote) {
  if (mode !== 'play') return;
  if (!remote) net.cast({ t: 'w' });
  if (ehPortal3(run.n)) return passaPortal();
  vence();
  mode = 'end';
  winPanel();
}
// tudo que conta ao vencer uma fase, sem a tela de vitória
function vence() {
  P.venceu = true;
  ajusta(P.hp > maxHp() * 0.6 ? 0.07 : 0.03);
  P.down = 0;
  music.stop();
  if (run.n <= S.max) S.max = Math.max(S.max, run.n + 1);
  store.save();
  quest('fase');
  ct('fase');
  if (run.mut) {
    S.evs = [...new Set([...(S.evs || []), run.mut])];
    ct('evento', S.evs.length, 1);
  }
  if (!run.dano) ct('intacto');
  if (P.hp <= 12) ct('porumfio');
  if ((run.dur || 0) < 200) ct('rapido');
  S.bio = [...new Set([...(S.bio || []), W.kind])];
  ct('cenarios', S.bio.length, 1);
  if (run.coop && net.party()) ct('junto');
  if (run.modo === 'furtivo' && !run.al) {
    ct('fantasma');
    run.gold += 8;
    feed('Sem alertas: +8 ouro', '#ffc72e');
  }
  if (run.n === FASES_M) ct('avesso', 1, 1);
  snd.play('win');
}
// com amigos na fase, cair não é o fim: alguém pode te levantar
function goDown() {
  if (ui === 'mapa') closeP(); // caído precisa ver a contagem e quem vem ajudar
  ajusta(-0.05);
  soltar();
  if (P.ride != null) rideOff();
  P.down = 30;
  P.hp = 0;
  P.dg = null;
  P.rvT = 0;
  inp.fire = inp.aim = false;
  P.vx = P.vz = 0;
  toast('Você caiu');
  tip('Um amigo tem 30 segundos para te tirar daqui');
}
