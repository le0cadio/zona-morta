// ---------- loot ----------
function drop(k, v, x, z, y = 0) {
  if (hits(W, x, y + 0.35, z, 0.3, 0.5) || Math.abs(x) > W.hx - 1 || Math.abs(z) > W.hz - 1) {
    let b = null;
    for (const r of [1.2, 2.5, 4.5]) {
      const q = spot(W, clamp(x, -W.hx + 2, W.hx - 2), clamp(z, -W.hz + 2, W.hz - 2), r);
      if (free(W, q[0], q[1], 0.35)) {
        b = q;
        break;
      }
    }
    if (b) {
      x = b[0];
      z = b[1];
      y = 0;
    }
  }
  const g = new T3.Group();
  if (k === 'silver' || k === 'gold')
    for (let i = 0; i < 3; i++)
      part(g, G.cyl, k === 'gold' ? '#ffc72e' : '#dfe8ec', i * 0.13 - 0.13, i * 0.07, (i % 2) * 0.1, 0.3, 0.07, 0.3);
  if (k === 'ammo') {
    part(g, G.box, '#5f8a3c', 0, 0.1, 0, 0.5, 0.32, 0.34);
    part(g, G.box, '#ffe08a', 0, 0.14, 0, 0.52, 0.08, 0.36);
  }
  if (k === 'pot' || k === 'xpot') {
    const c = k === 'pot' ? '#ff4a5e' : '#a75bff';
    part(g, G.ball, c, 0, 0.1, 0, 0.4, 0.4, 0.4);
    part(g, G.cyl, '#f4eee0', 0, 0.36, 0, 0.14, 0.2, 0.14);
  }
  if (k === 'mat') {
    if (v === 'suc')
      for (let i = 0; i < 3; i++)
        part(g, G.bev, '#8f9ba1', i * 0.14 - 0.14, 0.08 + i * 0.05, i * 0.06, 0.24, 0.08, 0.18, [0, i, 0.3]);
    else if (v === 'mol')
      for (let i = 0; i < 4; i++) part(g, G.torus, '#4db2ff', 0, i * 0.1, 0, 0.15, 0.15, 0.15, [Math.PI / 2, 0, 0]);
    else part(g, G.rock, '#ffc02e', 0, 0.15, 0, 0.38, 0.5, 0.38);
  }
  if (k === 'vest') part(g, G.box, '#3f6f8a', 0, 0.15, 0, 0.5, 0.5, 0.24);
  if (k === 'weapon') {
    g.add(buildGun(v.k, v.r));
    const b = part(g, G.cyl, glow(RAR[v.r].c, 0.28), 0, 2, 0, 0.5, 4, 0.5);
    b.castShadow = false;
    b.visible = false;
    g.userData.beam = b;
  }
  scene.add(g);
  loot.push({
    vy: rnd(3.4, 4.6),
    k,
    v,
    x: x + (k === 'weapon' ? 0 : rnd(-0.25, 0.25)),
    y,
    z: z + (k === 'weapon' ? 0 : rnd(-0.25, 0.25)),
    g,
    t: 0,
    py: 1,
  });
}
const R2 = v => Math.round(v * 100) / 100;
const HANDS = 4;
function useW(id) {
  const w = [...S.inv, ...run.items].find(w => w.id === id);
  if (!w || P.guns.some(q => q.w.id === id)) return;
  const s = stored(w);
  delete run.st[id];
  if (P.guns.length < HANDS) {
    P.guns.push(s);
    P.gi = P.guns.length - 1;
  } else {
    let i = P.gi;
    if (isM(P.guns[i].w.k) !== isM(w.k)) {
      const j = P.guns.findIndex(q => isM(q.w.k) === isM(w.k));
      if (j >= 0) i = j;
    }
    const o = P.guns[i];
    run.st[o.w.id] = o;
    P.guns[i] = s;
    P.gi = i;
  }
  P.rel = 0;
  vmKey = '';
  snd.play('reload');
  hud();
  if (s.am <= 0 && s.res > 0) reload();
}
function empty(g) {
  const i = P.guns.indexOf(g);
  if (!run || i < 0 || g.am + g.res > 0 || isM(g.w.k)) return;
  run.st[g.w.id] = g;
  P.guns.splice(i, 1);
  const f = P.guns.findIndex(q => !isM(q.w.k) && !WEAP[q.w.k].aoe && q.am + q.res > 0);
  P.gi =
    f >= 0
      ? f
      : Math.max(
          0,
          P.guns.findIndex(q => isM(q.w.k)),
        );
  P.rel = 0;
  vmKey = '';
  snd.play('reload');
  tip(WEAP[g.w.k].n + (run.duelo ? ' sem bala' : ' sem bala: foi para a mochila'));
  hud();
}
function storeW(id) {
  const i = P.guns.findIndex(q => q.w.id === id);
  if (i < 0 || P.guns.length < 2) return;
  run.st[id] = P.guns[i];
  P.guns.splice(i, 1);
  if (P.gi >= i) P.gi = Math.max(0, P.gi - 1);
  P.rel = 0;
  vmKey = '';
  hud();
}
function take(l) {
  const r = run;
  if (l.k === 'mat') {
    r.mat = r.mat || { suc: 0, mol: 0, nuc: 0 };
    r.mat[l.v] += l.n || 1;
    feed('+' + (l.n || 1) + ' ' + MATS[l.v][0].toLowerCase(), MATS[l.v][1]);
    snd.play('coin');
    return;
  }
  if (l.k === 'silver') {
    l.v = l.v || (7 + rnd(5) * (1 + run.n * 0.1)) | 0;
    l.v = Math.round(l.v * (1 + 0.3 * vant('prata')));
    r.silver += l.v;
    feed('+' + l.v + ' prata', '#e8f0f2');
  }
  if (l.k === 'gold') {
    r.gold += l.v;
    feed('+' + l.v + ' ouro', '#ffc72e');
  }
  if (l.k === 'ammo') {
    const ok = q => {
        const d = WEAP[q.w.k];
        return !d.melee && !d.aoe;
      },
      low = a => a.sort((a, b) => a.am + a.res - b.am - b.res)[0],
      hd = ok(gun()) ? gun() : low(P.guns.filter(ok)),
      n = (4 + rnd(3)) | 0;
    let q = hd;
    if (!q) {
      const o = low([...S.inv, ...run.items].filter(w => ok({ w })).map(stored));
      if (o) {
        run.st[o.w.id] = o;
        q = o;
      }
    }
    if (q) {
      q.res += n;
      feed('+' + n + ' balas' + (hd ? ': ' : ' na mochila: ') + WEAP[q.w.k].n, '#bfe08a');
    }
  }
  if (l.k === 'pot') {
    if (ganhaPot()) feed('+1 poção de vida', '#ff8a98');
    else {
      drop('pot', 0, P.x, P.z);
      tip('Você já carrega ' + POTS + ' poções: ficou no chão');
    }
  }
  if (l.k === 'vest') {
    if (P.vest < 100) {
      P.vest = Math.min(100, P.vest + 50);
      feed('+50 de colete', '#8fd0ee');
    } else {
      drop('vest', 0, P.x, P.z);
      tip('Colete cheio: ficou no chão');
    }
  }
  if (l.k === 'weapon') {
    const w = l.v,
      d = WEAP[w.k],
      q = P.guns.find(q => q.w.k === w.k),
      own = q?.w || [...r.items, ...S.inv].find(o => o.k === w.k);
    snd.play('item');
    if (own && d.melee) {
      const v = sellVal(w);
      r.silver += v;
      feed(d.n + ' repetido: +' + v + ' prata', '#e8f0f2');
    } else if (own) {
      const n = d.aoe ? 1 : d.mag,
        s = q || (r.st[own.id] = stored(own));
      s.res += n;
      if (w.r > own.r) {
        w.l = own.l;
        r.items = r.items.filter(o => o !== own);
        r.items.push(w);
        if (q) q.w = w;
        else {
          delete r.st[own.id];
          s.w = w;
          r.st[w.id] = s;
        }
        feed(d.n + ' virou ' + RAR[w.r].n.toLowerCase(), RAR[w.r].c);
      }
      feed('+' + n + (d.aoe ? ' unidade: ' : ' balas: ') + d.n, '#bfe08a');
    } else {
      r.items.push(w);
      if (w.k === 'missil') ct('rpg');
      r.st[w.id] = slot(w);
      feed(d.n + ' na mochila', RAR[w.r].c);
      if (!r.tipM) {
        r.tipM = 1;
        tip('Arma nova na mochila. Abra para usar.');
      }
    }
    vmKey = '';
    if (w.r === 4) toast('Mítico!');
  } else snd.play('coin');
  hud();
}
function openChest(c) {
  if (c.open) {
    if (c.items.length) bau(c);
    return;
  }
  if (c.lock) {
    if (![...S.inv, ...run.items].some(w => WEAP[w.k].lock)) {
      tip('Baú trancado: precisa de pé de cabra, machado ou martelo');
      return;
    }
    P.swing = 1;
  }
  c.open = true;
  snd.play('chest');
  quest('bau');
  if (c.lock) quest('tranca');
  {
    const j = (W.objs || []).findIndex(o => o.k === 'baus');
    if (j >= 0) objHit(j, 0);
  }
  ct('bau');
  burst(c.x, c.y + 0.8, c.z, '#ffd76a', 14, 3);
  const n = run.n;
  c.items = [
    { k: 'silver', v: Math.round((evento('tesouro') ? 2 : 1) * rnd(11, 21) * (1 + n * 0.12) * (c.lock ? 2 : 1)) },
  ];
  if (RND() < (c.lock ? 1 : 0.3)) c.items.push({ k: 'gold', v: c.lock ? (3 + n * 0.5) | 0 : 2 });
  {
    let w = rollWeapon();
    if (!w && c.lock) w = rollWeapon(2);
    if (c.bom) for (let i = 0; i < 12 && !w; i++) w = rollWeapon(3);
    if (!w && RND() < 0.1) w = newItem('dinamite', 2);
    if (w) c.items.push({ k: 'weapon', v: w });
  }
  if (RND() < (c.items.length > 1 ? 0.3 : 0.75)) c.items.push({ k: pick(['pot', 'vest', 'vest']), v: 1 });
  if (RND() < 0.5) c.items.push({ k: 'mat', v: 'suc', n: 1 + ((RND() * 3) | 0) });
  if (RND() < (c.lock ? 0.5 : 0.15)) c.items.push({ k: 'mat', v: 'mol', n: 1 });
  const r = run;
  setTimeout(() => {
    if (run === r && mode === 'play' && !ui) bau(c);
  }, 380);
}

// item sob a mira: nome e raridade; o raio só aparece mirando com arma de fogo
const LN = {
  silver: 'Prata',
  gold: 'Ouro',
  ammo: 'Munição',
  pot: 'Poção de vida',
  xpot: 'Poção de XP',
  vest: 'Colete',
  mat: 'Material',
};
let aimL = null;
function aimLoot() {
  const has = S.cam < 2 && !isM(gun().w.k),
    v = vdir(P.yaw, P.pitch),
    c = cam.position;
  let best = null,
    bs = 1e9;
  for (const l of loot) {
    if (l.g.userData.beam) l.g.userData.beam.visible = false;
    const x = l.x - c.x,
      y = l.y + 0.4 - c.y,
      z = l.z - c.z,
      L = Math.hypot(x, y, z),
      dp = Math.hypot(l.x - P.x, l.z - P.z);
    let s;
    if (has) {
      const k = x * v.x + y * v.y + z * v.z;
      if (k <= 0 || dp > 45) continue;
      const off = Math.sqrt(Math.max(0, L * L - k * k));
      if (off > 0.38 + L * 0.022) continue;
      s = off / L;
    } else {
      if (l.k !== 'weapon' || dp > 3.5) continue;
      s = dp;
    }
    if (s < bs) {
      bs = s;
      best = [l, x / L, y / L, z / L, L];
    }
  }
  if (best && has && ray(W, c.x, c.y, c.z, best[1], best[2], best[3], best[4] - 0.5).hit) best = null;
  aimL = best && best[0];
  if (aimL && has && aimL.g.userData.beam) aimL.g.userData.beam.visible = true;
  const e = $('item');
  e.hidden = !aimL || !!ui || scoped();
  if (aimL) {
    const w = aimL.k === 'weapon' ? aimL.v : null,
      t = w ? WEAP[w.k].n + '|' + RAR[w.r].n : (aimL.k === 'mat' ? MATS[aimL.v][0] : LN[aimL.k]) + '|';
    if (e.dataset.t !== t) {
      e.dataset.t = t;
      e.style.setProperty('--r', w ? RAR[w.r].c : '#ffe2a8');
      e.innerHTML = `<b>${esc(t.split('|')[0])}</b>${w ? `<span>${RAR[w.r].n}</span>` : ''}`;
    }
  }
}
