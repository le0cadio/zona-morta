// ---------- Verme Colossal, o chefe do deserto ----------
// Vive debaixo da areia e só pode ser ferido quando aparece. A cabeça é o ponto fraco.
// Ele salta, engole casas, cospe pedras com barris e abre um redemoinho.
// No redemoinho a boca fica aberta: um barril engolido ou uma dinamite lá dentro o deixa tonto.
const COL_N = 15,
  COL_PASSO = 1.75,
  colRaio = j => (j === 0 ? 2.5 : 2.6 - j * 0.115);
function buildColosso() {
  const g = new T3.Group(),
    segs = [],
    petalas = [],
    tubo = flat(new T3.CylinderGeometry(0.5, 0.46, 1, 14)),
    bola = flat(new T3.IcosahedronGeometry(0.5, 2)),
    deita = [Math.PI / 2, 0, 0];
  for (let i = 0; i < COL_N; i++) {
    const s = new T3.Group(),
      r = colRaio(i) * 2;
    // gomos arredondados que se encaixam, com placa nas costas e barriga clara
    part(s, bola, i % 2 ? '#a5683a' : '#b3743f', 0, 0, 0, r, r, 2.9);
    part(s, bola, '#d9b07a', 0, -r * 0.12, 0, r * 0.86, r * 0.86, 2.95);
    part(s, tubo, '#6f4426', 0, 0, 0.95, r * 0.93, 0.35, r * 0.93, deita);
    if (i > 0 && i < COL_N - 1) {
      part(s, bola, '#5a3620', 0, r * 0.42, 0, r * 0.5, r * 0.26, 2.2);
      for (const q of [-1, 1])
        part(s, G.cone, '#4a2c1a', q * r * 0.44, r * 0.22, 0.2, 0.5, 1.5, 0.5, [0.5, 0, -q * 1.1]);
    }
    if (i === 0) {
      part(s, tubo, '#4a1410', 0, 0, -1.15, r * 0.74, 0.5, r * 0.74, deita);
      for (let k = 0; k < 14; k++) {
        const a = k * 0.449;
        part(s, G.cone, '#f4ead2', Math.cos(a) * 1.35, Math.sin(a) * 1.35, -1.5, 0.34, 1, 0.34, [
          -1.57 + Math.sin(a) * 0.6,
          0,
          -Math.cos(a) * 0.6,
        ]);
      }
      bake(s);
      const goela = part(s, G.ball, glow('#ff8a2a'), 0, 0, -1.05, 1.5, 1.5, 0.7);
      goela.castShadow = false;
      s.userData.goela = goela;
      // quatro mandíbulas que abrem como uma flor
      for (let k = 0; k < 4; k++) {
        const e = new T3.Group(),
          m = new T3.Group();
        e.rotation.z = k * Math.PI * 0.5 + Math.PI / 4;
        m.position.set(0, 1.75, -0.9);
        part(m, bola, '#8a5230', 0, 0, -0.9, 2.3, 0.8, 2.6);
        part(m, G.cone, '#5a3620', 0, 0.1, -2.1, 1.1, 1.7, 0.5, [-1.57, 0, 0]);
        for (const q of [-0.6, 0, 0.6])
          part(m, G.cone, '#f4ead2', q, -0.4, -1.2 - Math.abs(q) * -0.4, 0.26, 0.8, 0.26, [Math.PI, 0, 0]);
        bake(m);
        e.add(m);
        s.add(e);
        petalas.push(m);
      }
    } else bake(s);
    g.add(s);
    segs.push(s);
  }
  g.userData = { segs, petalas, arm: [], ph: 0, spec: 5, hist: [], boca: 0 };
  return g;
}
// gomo mais perto de um ponto; vale para tiro, faca e explosão
function gomoPerto(e, x, y, z) {
  let b = null,
    d = 1e9;
  const S_ = e.g.userData.segs;
  for (let i = 0; i < S_.length; i++) {
    const p = S_[i].position;
    if (p.y < -1.2) continue;
    const q = Math.hypot(p.x - x, p.y - y, p.z - z) - colRaio(i);
    if (q < d) {
      d = q;
      b = { d: Math.max(0, q), p, i };
    }
  }
  return b;
}
// distância até o inimigo contando o corpo inteiro do Verme
const distE = (e, x, y, z) =>
  e.g.userData.spec === 5
    ? (gomoPerto(e, x, y, z)?.d ?? 99)
    : e.hb
      ? distEsferas(e, x, y, z)
      : Math.hypot(e.x - x, e.y + 1 - y, e.z - z);
function raioColosso(e, ox, oy, oz, v, max) {
  let b = max,
    i = -1;
  e.g.userData.segs.forEach((s, j) => {
    const p = s.position,
      r = colRaio(j);
    if (p.y < -r * 0.7) return;
    const x = p.x - ox,
      y = p.y - oy,
      z = p.z - oz,
      t = x * v.x + y * v.y + z * v.z,
      q = x * x + y * y + z * z - t * t;
    if (t <= 0 || q > r * r) return;
    const k = t - Math.sqrt(r * r - q);
    if (k < b) {
      b = Math.max(0, k);
      i = j;
    }
  });
  return { t: b, i };
}
const danoColosso = (e, d, cabeca) => d * (e.ks === 'tonto' ? 2 : cabeca ? 1.5 : 0.65);

// corpo segue o caminho da cabeça, como uma cobra
function corpoColosso(e, dt) {
  const u = e.g.userData,
    h = u.hist;
  if (!h.length) for (let i = 0; i < 90; i++) h.push([e.x, e.y - i * 0.35, e.z]);
  for (let D, n = 0; n < 60 && (D = Math.hypot(h[0][0] - e.x, h[0][1] - e.y, h[0][2] - e.z)) > 0.35; n++) {
    const o = h[0];
    if (D > 14) {
      for (let i = 0; i < h.length; i++) h[i] = [e.x, e.y - i * 0.35, e.z];
      break;
    }
    const k = 0.35 / D;
    h.unshift([o[0] + (e.x - o[0]) * k, o[1] + (e.y - o[1]) * k, o[2] + (e.z - o[2]) * k]);
  }
  h.length = Math.min(h.length, 90);
  const P5 = COL_PASSO / 0.35;
  u.segs.forEach((s, j) => {
    const q = h[Math.min(h.length - 1, Math.round(j * P5))],
      f = h[Math.max(0, Math.min(h.length - 1, Math.round(j * P5) - 4))];
    if (!j) s.position.set(e.x, e.y, e.z);
    else {
      // ondulação leve: tira a rigidez do corpo parado
      const o = Math.sin(time * 2.6 - j * 0.55) * 0.16;
      s.position.set(q[0] + Math.cos(e.yaw) * o, q[1] + o * 0.5, q[2] - Math.sin(e.yaw) * o);
    }
    const a = j ? s.position : { x: h[0][0], y: h[0][1], z: h[0][2] },
      b = j ? { x: f[0], y: f[1], z: f[2] } : null;
    if (b) {
      const dx = b.x - a.x,
        dy = b.y - a.y,
        dz = b.z - a.z,
        l = Math.hypot(dx, dz);
      if (l + Math.abs(dy) > 0.05) s.rotation.set(Math.atan2(dy, l), l > 0.05 ? Math.atan2(-dx, -dz) : e.yaw, 0, 'YXZ');
    } else {
      u.inc = mix(u.inc || 0, e.inc || 0, Math.min(1, dt * 7));
      s.rotation.set(u.inc, e.yaw, Math.sin(time * 1.7) * 0.08, 'YXZ');
    }
    const p = 1 + Math.sin(time * 5 - j * 0.8) * 0.035;
    s.scale.set(p, p, 1);
    s.visible = s.position.y > -colRaio(j) - 1;
  });
  const abre = { cospe: 0.75, suga: 1, salto: 0.6, tonto: 0.45 }[e.ks] || 0.08;
  u.boca = mix(u.boca, abre, Math.min(1, dt * 6));
  u.petalas.forEach((m, i) => (m.rotation.x = -0.72 + u.boca * 1.55 + Math.sin(time * 9 + i) * 0.05 * u.boca));
}
let avisoC = null;
function efeitosColosso(e, dt) {
  const u = e.g.userData,
    fora = e.y > -2,
    perto = Math.hypot(e.x - P.x, e.z - P.z);
  // rastro na areia quando está embaixo
  if (!fora && time > (u.fx || 0)) {
    u.fx = time + 0.05;
    for (let i = 0; i < 3; i++) burst(e.x + rnd(-1.6, 1.6), 0.2, e.z + rnd(-1.6, 1.6), '#e9bd72', 1, 2.6, 0.34);
    if (perto < 26) P.shake = Math.max(P.shake || 0, 0.13 * (1 - perto / 26));
  }
  // círculo onde ele vai sair
  const av = e.ks === 'aviso' || e.ks === 'engole';
  if (av && !avisoC) {
    avisoC = new T3.Mesh(G.disc, glow('#ff5a3c', 0.42));
    avisoC.rotation.x = -Math.PI / 2;
    scene.add(avisoC);
  }
  if (avisoC) {
    avisoC.visible = av;
    avisoC.position.set(e.x, 0.09, e.z);
    avisoC.scale.setScalar((e.ks === 'engole' ? 6.5 : 4.6) * (0.85 + Math.sin(time * 16) * 0.08));
    if (av && RND() < dt * 45) burst(e.x + rnd(-3, 3), 0.2, e.z + rnd(-3, 3), '#d9a457', 2, 4, 0.36);
  }
  if (e.ks === 'suga') {
    for (let i = 0; i < 2; i++) {
      const a = rnd(6.28),
        r = rnd(4, 15);
      burst(e.x + Math.cos(a) * r, rnd(0.2, 1.6), e.z + Math.sin(a) * r, '#e9bd72', 1, 1.2, 0.3);
    }
    // puxa quem está neste aparelho; correndo dá para escapar
    if (mode === 'play' && !P.down && P.ride == null && perto < 21 && perto > 1) {
      const f = 5.4 * (1 - perto / 34) * dt;
      move(P, ((e.x - P.x) / perto) * f, ((e.z - P.z) / perto) * f, 0.32, P.cr ? 1.02 : 1.72);
    }
  }
  // o chão estoura quando ele entra e quando sai
  if (fora !== !!u.fora) {
    u.fora = fora;
    estouraAreia(e.x, e.z);
  }
}
function estouraAreia(x, z) {
  for (let i = 0; i < 5; i++) burst(x + rnd(-2, 2), 0.4, z + rnd(-2, 2), i % 2 ? '#e9bd72' : '#c78a55', 12, 9, 0.42);
  snd.play('boom');
  snd.noise(0.9, 300, 0.5);
  P.shake = Math.max(P.shake || 0, 0.85 - Math.hypot(P.x - x, P.z - z) * 0.022);
}
function some5() {
  if (avisoC) {
    scene.remove(avisoC);
    avisoC = null;
  }
}
// buraco de areia movediça: atrasa quem pisa e muda o terreno para sempre
function cratera(x, z, r) {
  const L = W.poca || (W.poca = []);
  if (L.length > 14) return;
  L.push([x, z, r]);
  const m = new T3.Group();
  for (const [k, c, y] of [
    [1, '#c08c48', 0.045],
    [0.72, '#a87436', 0.05],
    [0.42, '#8a5a28', 0.055],
  ]) {
    const d = new T3.Mesh(G.disc, mat(c));
    d.rotation.x = -Math.PI / 2;
    d.position.y = y;
    d.scale.setScalar(r * k);
    d.receiveShadow = true;
    m.add(d);
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + x;
    part(m, G.rock, i % 2 ? '#d9a457' : '#c78a55', Math.cos(a) * r, 0.1, Math.sin(a) * r, 1.1, 0.5, 0.9, [0, a, 0]);
  }
  bake(m);
  m.position.set(x, 0, z);
  W.g.add(m);
}
function barrilNovo(x, z) {
  addBarrel(W, x, z);
  navGrid(W);
  burst(x, 1, z, '#e9bd72', 10, 4, 0.2);
}
// barril puxado para dentro da boca
let voando = [];
function engoleBarril(i) {
  const b = W.breaks[i];
  if (!b || b.dead || b.kind !== 'barrel') return;
  b.dead = true;
  voando.push({ m: b.mesh, t: 0, x: b.x, z: b.z });
}
function updVoando(dt) {
  const e = boss?.ty === 'colosso' ? boss : null;
  for (const v of voando) {
    v.t += dt / 0.7;
    const k = Math.min(1, v.t),
      a = e || v;
    v.m.position.set(mix(v.x, a.x, k), Math.sin(k * Math.PI) * 3 + k * (e ? e.y : 0), mix(v.z, a.z, k));
    v.m.rotation.x += dt * 9;
    if (k >= 1) {
      v.m.removeFromParent();
      if (e) {
        boom(e.x, e.y, e.z, 4, 0, true, 'amigo');
        if (!net.guest() && !e.dead) {
          hitE(e, e.mh * 0.06, true, false, false, '');
          colossoTonto(e);
        }
      }
    }
  }
  voando = voando.filter(v => v.t < 1);
}
function colossoTonto(e) {
  if (e.dead || e.ks === 'tonto' || e.y < -1) return;
  e.ks = 'tonto';
  e.kt = 5.5;
  net.cast({ t: 'ct' });
  avisoTonto();
}
function avisoTonto() {
  toast('Tonto!');
  tip('A cabeça está no chão. Ataque!');
  snd.play('win');
}
function updColosso(e, dt, T) {
  const L = W.hx - 8,
    dx = T.x - e.x,
    dz = T.z - e.z,
    d = Math.hypot(dx, dz) || 1,
    fur = e.hp < e.mh * 0.6,
    raiva = 1 + (fur ? 0.25 : 0) + (e.fz > 1 ? 0.08 : 0) + S.hab * 0.15,
    vira = k => {
      let a = Math.atan2(-dx, -dz) - e.yaw;
      e.yaw += clamp(Math.atan2(Math.sin(a), Math.cos(a)), -k * dt, k * dt);
    },
    vai = (k, t) => {
      e.ks = k;
      e.kt = t;
      e.k0 = t;
    },
    casa = h => h && !h.fim,
    prox = (x, z) => W.houses.find(h => x > h.x0 - 1 && x < h.x1 + 1 && z > h.z0 - 1 && z < h.z1 + 1);
  e.see = true;
  e.kt -= dt;
  let ty = -7,
    sp = 0,
    inc = 0;
  if (e.ks === 'fundo') {
    vira(2.4);
    sp = d > 4 ? 10.5 * raiva : 3;
    if (e.kt < 0) {
      // a ordem se repete, mas ele reage ao lugar em que o jogador está
      const alvo = prox(T.x, T.z);
      e.passo = (e.passo ?? -1) + 1;
      if (casa(alvo) && (e.comeu || 0) < 6) {
        e.casa = W.casas.indexOf(alvo);
        e.x = alvo.cx;
        e.z = alvo.cz;
        vai('engole', 1.9);
      } else if (e.passo % 3 === 0) {
        const a = Math.atan2(-dx, -dz) + rnd(-0.5, 0.5),
          q = [T.x + Math.sin(a) * 13, T.z + Math.cos(a) * 13].map(v => clamp(v, -L, L));
        e.x = q[0];
        e.z = q[1];
        vai('cospe', 4.6);
        e.tiros = 0;
      } else if (e.passo % 3 === 2) {
        const a = Math.atan2(-dx, -dz);
        e.x = clamp(T.x + Math.sin(a) * 11, -L, L);
        e.z = clamp(T.z + Math.cos(a) * 11, -L, L);
        vai('suga', 5);
        e.suT = 1.6;
        toast('Redemoinho');
        net.cast({ t: 'rd' });
      } else {
        e.x = clamp(T.x + T.vx * 0.7, -L, L);
        e.z = clamp(T.z + T.vz * 0.7, -L, L);
        vai('aviso', 1.25 / raiva);
      }
      e.g.userData.hist.length = 0;
      e.y = -8;
      snd.tone(70, 130, 0.9, 0.24, 'sawtooth');
    }
  } else if (e.ks === 'aviso' || e.ks === 'engole') {
    ty = -4.5;
    vira(4);
    if (e.kt < 0) {
      if (e.ks === 'engole') {
        derruba(e.casa);
        e.comeu = (e.comeu || 0) + 1;
      }
      lanca2('cr', (x, z) => cratera(x, z, 3.4), e.x, e.z);
      e.vy = 15.5;
      e.y = -3;
      vai('salto', 3.1);
    }
  } else if (e.ks === 'salto') {
    // arco de verdade: sobe, passa por cima e mergulha
    e.vy -= 13.5 * dt;
    e.y += e.vy * dt;
    sp = 8.5;
    inc = clamp(Math.atan2(e.vy, 9), -1.2, 1.2);
    if (e.y < -7) {
      if (fur && !e.dobro) {
        e.dobro = 1;
        e.x = clamp(T.x + T.vx * 0.5, -L, L);
        e.z = clamp(T.z + T.vz * 0.5, -L, L);
        e.g.userData.hist.length = 0;
        vai('aviso', 1);
      } else {
        e.dobro = 0;
        vai('fundo', rnd(1.4, 2.4) / raiva);
      }
    }
  } else if (e.ks === 'cospe') {
    ty = 5.2 + Math.sin(time * 1.6) * 0.5;
    vira(2.2);
    inc = -0.25;
    if (e.y > 4 && e.tiros < 4 && e.kt < 3.4 - e.tiros * 0.7) {
      e.tiros++;
      e.inc = 0.5;
      if (e.tiros === 2) {
        for (const s of [-1, 1]) {
          const q = spot(W, T.x + s * 5, T.z + rnd(-3, 3), 2);
          if (Math.hypot(q[0] - T.x, q[1] - T.z) > 2.2) lanca2('ba', barrilNovo, q[0], q[1]);
        }
      }
      for (let i = 0; i < 2 + (fur ? 1 : 0); i++)
        lanca2(
          'pd',
          pedra,
          clamp(T.x + (i ? rnd(-6, 6) : T.vx * 0.9), -L, L),
          clamp(T.z + (i ? rnd(-6, 6) : T.vz * 0.9), -L, L),
          e.dm * 0.6,
        );
      snd.tone(260, 90, 0.35, 0.2, 'sawtooth');
      burst(e.x - Math.sin(e.yaw) * 3, e.y, e.z - Math.cos(e.yaw) * 3, '#c78a55', 14, 6, 0.3);
    }
    if (e.kt < 0) vai('fundo', rnd(1.6, 2.6) / raiva);
  } else if (e.ks === 'suga') {
    ty = 2.3;
    inc = 0.75;
    vira(1.6);
    e.suT -= dt;
    if (e.y > 0 && e.suT < 0) {
      e.suT = 0.9;
      const i = W.breaks.findIndex(b => !b.dead && b.kind === 'barrel' && Math.hypot(b.x - e.x, b.z - e.z) < 17);
      if (i >= 0) {
        net.cast({ t: 'en', i });
        engoleBarril(i);
        e.kt = Math.max(e.kt, 1);
      }
    }
    if (e.kt < 0) vai('fundo', rnd(1.6, 2.6) / raiva);
  } else if (e.ks === 'tonto') {
    ty = 0.9;
    inc = -0.1 + Math.sin(time * 5) * 0.12;
    if (e.kt < 0) vai('fundo', 1.6);
  } else vai('fundo', 1.5);
  if (e.ks !== 'salto') e.y += (ty - e.y) * Math.min(1, dt * (e.ks === 'tonto' ? 5 : 2.8));
  e.inc = mix(e.inc || 0, inc, Math.min(1, dt * 5));
  e.x = clamp(e.x - Math.sin(e.yaw) * sp * dt, -L, L);
  e.z = clamp(e.z - Math.cos(e.yaw) * sp * dt, -L, L);
  // encostar no corpo machuca
  if (e.ks !== 'tonto')
    for (const f of allFoes()) {
      if (f.clT > time) continue;
      const q = gomoPerto(e, f.x, f.y + 0.9, f.z);
      if (q && q.d < 0.75) {
        f.clT = time + 1.3;
        hitT(f, { x: q.p.x, z: q.p.z, ty: 'colosso' }, e.dm * (e.ks === 'suga' && !q.i ? 1.3 : q.i ? 0.6 : 1));
        if (f === P && P.ride == null) {
          P.vy = 8;
          P.gr = false;
        }
      }
    }
  // atropela os próprios soldados
  if (e.y > -2 && e.ks === 'salto')
    for (const o of E)
      if (o !== e && !o.dead && o.t && !isBoss(o) && Math.hypot(o.x - e.x, o.z - e.z) < 3)
        hitE(o, 1e5, false, false, false, '');
  pinta5(e, dt);
}
function pinta5(e, dt) {
  e.g.visible = true;
  e.g.position.set(0, 0, 0);
  e.g.rotation.set(0, 0, 0);
  e.sw = 0;
  corpoColosso(e, dt);
  e.oculto = e.y < -2.6 && !e.g.userData.segs.some(s => s.position.y > -0.5);
  efeitosColosso(e, dt);
}
// no aparelho do convidado a cabeça vem pela rede e o corpo é refeito aqui
function colossoRemoto(e, dt) {
  const v = (e.y - (e.y1 ?? e.y)) / Math.max(dt, 0.004);
  e.y1 = e.y;
  e.inc = e.ks === 'salto' ? clamp(Math.atan2(v, 9), -1.2, 1.2) : e.ks === 'suga' ? 0.75 : 0;
  pinta5(e, dt);
}
function morreColosso(e, dt) {
  some5();
  const u = e.g.userData,
    t = e.dead;
  u.boca = mix(u.boca, 1, dt * 3);
  u.segs.forEach((s, j) => {
    s.position.y += (colRaio(j) * 0.55 - s.position.y) * Math.min(1, dt * 3.5);
    s.rotation.z += dt * (j % 2 ? 0.5 : -0.5);
    if (t > 2.1) s.position.y -= (t - 2.1) * 2.6;
  });
  if (RND() < dt * 14) {
    const p = pick(u.segs).position;
    burst(p.x, Math.max(0.3, p.y), p.z, pick(['#e9bd72', '#ff8a2a', '#c78a55']), 14, 6, 0.4);
    P.shake = Math.max(P.shake || 0, 0.25);
    snd.noise(0.25, 400, 0.25);
  }
  if (t > 3.6) e.gone = true;
}
