// ---------- objetivos além de matar ----------
const OBJ = {
  pintar: ['Pinte 3 paredes marcadas', 'Pintar parede', 'Paredes'],
  sabotar: ['Sabote 3 antenas', 'Sabotar antena', 'Antenas'],
  segredo: ['Descubra 2 segredos', 'Pegar relíquia', 'Segredos'],
  baus: ['Abra 4 baús', '', 'Baús'],
  capitao: ['Derrote os capitães', '', 'Capitães'],
  fenda: ['Feche 3 fendas: fique dentro do círculo', '', 'Fendas'],
  guardiao: ['Derrote os guardiões', '', 'Guardiões'],
  nucleo: ['Leve 3 núcleos ao farol', 'Pegar núcleo', 'Núcleos'],
  radio: ['Ligue o rádio e defenda', 'Ligar o rádio', 'Rádio'],
};
const etapa = () => {
    const l = (W.objs || []).filter(o => o.got < o.need && !o.extra).map(o => o.e);
    return l.length ? Math.min(...l) : 3;
  },
  ativos = () => {
    const e = etapa();
    return (W.objs || []).filter(o => o.e === e && !o.extra);
  };
const objText = () =>
    ativos()
      .map(o => OBJ[o.k][0].replace(/^./, c => c.toLowerCase()))
      .join(' e '),
  objsDone = () => (W.objs || []).every(o => o.extra || o.got >= o.need);
function makeObjs(n, bm) {
  const K = ['baus', 'pintar', 'sabotar', 'segredo'],
    a = (n + ((n - 1) >> 2)) % 4,
    b = (a + 1 + (n % 3)) % 4;
  W.objs = [];
  const ordem = ORDEM1[(n - 1) % ORDEM1.length],
    cs = shuffle(W.spawns.slice()).filter(
      c => Math.hypot(c[0] - W.start[0], c[1] - W.start[1]) > 24 && Math.hypot(c[0] - W.boss[0], c[1] - W.boss[1]) > 10,
    ),
    lugar = m => i => {
      const c = cs[(m + i) % cs.length];
      return spot(W, c[0], c[1], W.kind === 'sub' ? 2 : 3);
    };
  let r = null;
  ordem.forEach((k, e) => {
    if (k === 'X')
      for (const q of [a, b]) {
        const o = makeObj(K[q]);
        o.e = e;
        W.objs.push(o);
      }
    else if (k === 'capitao') {
      const c = { k, need: n < 2 ? 1 : 2, got: 0, pts: [], e };
      W.objs.push(c);
      for (let i = 0; i < c.need; i++) spawn('capitao', ...lugar(i)(0), n, bm);
    } else if (k === 'radio') {
      r = makeObj('radio');
      r.e = e;
      W.objs.push(r);
    } else novaMissao(k, e, lugar(e * 4 + 2), n, bm);
  });
  poeCofre(n, bm);
  // proteção em volta do rádio: a defesa não pode ser num descampado
  if (r && W.kind !== 'sub') {
    const { x, z } = r.pts[0];
    const pontos = [W.boss, ...W.spawns, ...W.objs.flatMap(o => o.pts.map(p => [p.x, p.z])), ...(W.tuneis || []).flat()]
      .concat(E.map(e => [e.x, e.z]))
      .filter(p => chega(W, p[0], p[1]));
    for (const [a, b, w, d] of [
      [0, -4.2, 3.6, 0.7],
      [0, 4.2, 3.6, 0.7],
      [-4.4, 0, 0.7, 3.4],
      [4.4, 0, 0.7, 3.4],
    ]) {
      if (!free(W, x + a, z + b, 1) || pontos.some(p => Math.hypot(p[0] - x - a, p[1] - z - b) < 2.6)) continue;
      mureta(W, x + a, z + b, w, d, bm);
      navGrid(W);
      flow(W, ...W.start);
      const antes = W.alc;
      W.alc = Uint8Array.from(W.nav.d, v => (v >= 0 ? 1 : 0));
      if (pontos.every(p => chega(W, p[0], p[1]))) continue;
      // fechou o caminho de alguém: desfaz
      const m = W.breaks.pop();
      m.dead = true;
      W.g.remove(m.mesh);
      W.alc = antes;
    }
    navGrid(W);
  }
}
function makeObj(k) {
  const o = { k, need: k === 'radio' ? 1 : k === 'segredo' ? 2 : k === 'baus' ? 4 : 3, got: 0, pts: [] };
  if (k === 'baus') {
    o.need = Math.min(4, W.chests.filter(c => !c.lock && !c.bom).length);
    return o;
  }
  const sub = W.kind === 'sub',
    put = (x, y, z, g, ry = 0, hint) => {
      g.position.set(x, y, z);
      g.rotation.y = ry;
      W.g.add(g);
      o.pts.push({ x, z, y, g, hint, done: false });
    };
  if (k === 'pintar') {
    const at = sub
      ? [1, 4, 8].map(i => {
          const s = i % 2 ? 1 : -1;
          return [-s * 11.92, W.hz - 0.5 - 8.5 - i * 17 - 2.5, (s * Math.PI) / 2];
        })
      : shuffle(W.houses.slice())
          .slice(0, 3)
          .map(h => [h.x0 + 1.2, h.z1 + 0.17, 0]);
    for (const [x, z, ry] of at) {
      const g = new T3.Group();
      part(g, G.box, glow('#ffffff', 0.55), 0, 0, 0, 1.5, 1.5, 0.03).castShadow = false;
      for (const [a, b] of [
        [1.2, 0.22],
        [0.22, 1.2],
      ])
        part(g, G.box, glow('#ff6a3d'), 0, 0, 0.02, a, b, 0.03).castShadow = false;
      put(x, 1.45, z, g, ry);
    }
  } else {
    const c = shuffle(W.spawns.slice()).filter(
      c => Math.hypot(c[0] - W.start[0], c[1] - W.start[1]) > 22 && Math.hypot(c[0] - W.boss[0], c[1] - W.boss[1]) > 10,
    );
    for (let i = 0; i < o.need; i++) {
      const q = longeDasOutras(m => {
          const a = c[(i + m) % c.length];
          return spot(W, a[0], a[1], sub ? 2.5 : 3.2);
        }, 0),
        g = new T3.Group();
      if (k === 'radio') {
        part(g, G.box, '#39474d', 0, 0.5, 0, 1.5, 1, 0.8);
        part(g, G.box, glow('#7be35a'), -0.3, 0.75, 0.42, 0.5, 0.2, 0.03);
        for (let q = 0; q < 3; q++) part(g, G.cyl, '#ffc72e', 0.2 + q * 0.2, 0.72, 0.42, 0.1, 0.05, 0.1, [1.57, 0, 0]);
        for (let q = 0; q < 4; q++)
          part(
            g,
            G.box,
            q % 2 ? '#c5372c' : '#e9e1cf',
            0.4,
            1.6 + q * 1.1,
            -0.1,
            0.14 - 0.02 * q,
            1.1,
            0.14 - 0.02 * q,
          );
        part(g, G.cone, '#aab4b9', -0.35, 1.5, -0.1, 1, 0.4, 1, [2.4, 0, 0]);
        bake(g);
        put(q[0], 0, q[1], g);
      } else if (k === 'sabotar') {
        part(g, G.box, '#39474d', 0, 0.45, 0, 0.8, 0.9, 0.6);
        part(g, G.cyl, '#aab4b9', 0, 2, 0, 0.09, 2.4, 0.09);
        for (let j = 0; j < 3; j++) part(g, G.box, '#aab4b9', 0, 1.8 + j * 0.5, 0, 1.1 - j * 0.25, 0.05, 0.05);
        part(g, G.ball, glow('#ff3a3a'), 0, 3.25, 0, 0.2, 0.2, 0.2);
        bake(g);
        put(q[0], 0, q[1], g);
      } else {
        part(g, G.rock, '#ffc72e', 0, 0.45, 0, 0.32, 0.6, 0.32);
        part(g, G.cyl, '#5a6468', 0, 0.08, 0, 0.5, 0.16, 0.5);
        bake(g);
        put(q[0], 0, q[1], g, 0, [q[0] + rnd(-9, 9), q[1] + rnd(-9, 9)]);
      }
    }
  }
  return o;
}
function objHit(j, i, remote) {
  const o = W.objs?.[j];
  if (!o) return;
  const col = ['#ff6a3d', '#2f9aa0', '#ffc02e'][i % 3];
  if (o.pts.length) {
    const p = o.pts[i];
    if (!p || p.done) return;
    p.done = true;
    if (o.k === 'pintar') {
      free3(p.g);
      p.g.clear();
      part(p.g, G.box, glow(col), 0, 0, 0, 1.6, 1.6, 0.04).castShadow = false;
      for (let q = 0; q < 5; q++)
        part(p.g, G.ball, glow(col), -0.7 + q * 0.35, -0.85 - ((q * 7) % 3) * 0.12, 0, 0.2, 0.34, 0.05).castShadow =
          false;
      if (!remote) ct('parede');
    } else if (deLevar(o)) {
      W.g.remove(p.g);
      if (P.leva === i) P.leva = null;
      if (!remote) ct('nucleo');
    } else if (MISSAO[o.k]) fimMissao(o, p, i, remote);
    else if (o.k === 'fenda') {
      W.g.remove(p.g);
      burst(p.x, 0.8, p.z, '#ff4fd8', 24, 5, 0.15);
    } else if (o.k === 'radio') {
      if (!remote) snd.play('win');
    } else {
      W.g.remove(p.g);
      if (o.k === 'sabotar') {
        burst(p.x, 1.2, p.z, '#ffb14a', 18, 5, 0.18);
        snd.play('boom');
        noise(p.x, p.z, 30);
      } else burst(p.x, 0.8, p.z, '#ffc72e', 24, 5, 0.15);
    }
  }
  if (o.got >= o.need) return;
  o.got++;
  if (!remote) {
    net.cast({ t: 'o', j, i });
    snd.play('item');
    run.silver += 10 + run.n * 2;
    feed('+' + (10 + run.n * 2) + ' prata pelo objetivo', '#e8f0f2');
    hud();
  }
  if (o.got >= o.need) {
    feed(OBJ[o.k][2] + ': completo', '#9be36a');
    snd.play('win');
  } else feed(OBJ[o.k][2] + ': ' + o.got + ' de ' + o.need, '#ffe2a8');
  checkBoss();
}
