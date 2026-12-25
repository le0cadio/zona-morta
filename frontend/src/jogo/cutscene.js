// ---------- a queda: fim do mundo 1 ----------
// Cena de 27 segundos feita com o próprio jogo. Cada aparelho mostra a sua, com todos os amigos do grupo.
// 0 congela, 2 sirene, 8 o chão abre, 12 a queda, 19 o céu do outro lado, 23 acorda no mundo invertido
let cena = null;
const CENA_T = 27;
function dum(f = 62) {
  snd.noise(1.3, 320, 0.9);
  snd.tone(f, f * 0.45, 1.4, 0.55, 'sine');
  snd.tone(f * 1.2, f, 1.1, 0.16, 'sawtooth');
  P.shake = 0.7;
}
// sirene de quarentena: sobe devagar, segura e desce
function sirene() {
  for (const [a, b, q] of [
    [290, 580, 0],
    [580, 560, 1500],
    [560, 270, 2100],
  ])
    setTimeout(() => {
      if (!cena) return;
      const d = q === 1500 ? 0.65 : 1.6;
      snd.tone(a, b, d, 0.13, 'sawtooth');
      snd.tone(a * 1.012, b * 1.012, d, 0.1, 'square');
    }, q);
}
const legenda = (a, b = '') => {
  $('cena-a').textContent = a;
  $('cena-b').textContent = b;
  $('cena-t').className = '';
  void $('cena-t').offsetWidth;
  $('cena-t').className = a ? 'on' : '';
};
// o chefe final do mundo 1 caiu: dá um respiro e começa
function fimMundo1() {
  run.cena = 4;
  // anota o grupo agora: daqui a pouco cada aparelho entra na própria cena
  run.gente = run.coop ? [...net.all().values()].filter(p => net.aqui(p)).map(p => p.look) : [];
  P.inv = 1e9;
  tip('Espere. Tem alguma coisa errada.');
}
function comecaQueda() {
  // guarda tudo antes: fechar o jogo no meio da cena não perde nada
  for (const l of loot.slice()) if (!l.gone && l.k !== 'vest') take(l);
  soltar();
  if (P.ride != null) rideOff();
  P.down = 0;
  vence();
  const gente = run.gente;
  bank(1);
  // quem veio de carona só vê; a queda dele de verdade vem quando chegar à fase 8
  if (S.max > FASES_M) {
    S.viu = 1;
    S.mundo = 2;
  }
  store.save();
  queda(gente);
}
// escolhe de que lado filmar: o que tiver menos coisa entre a câmera e o grupo durante todo o giro
function anguloLivre(x, z) {
  let m = 1e9,
    r = P.yaw;
  for (let i = 0; i < 16; i++) {
    const y = P.yaw + (i * Math.PI) / 8;
    let n = i * 0.01;
    for (let t = 0; t <= 12; t += 2)
      for (const h of [0.6, 1.6]) {
        const a = y + 0.5 + t * 0.09;
        for (const l of [-0.18, 0, 0.18]) {
          const q = ray(W, x, h, z, -Math.sin(a + l), 0, -Math.cos(a + l), 9);
          if (q.hit) n += 9 - q.t;
        }
      }
    if (n < m) {
      m = n;
      r = y;
    }
  }
  return r;
}
// um boneco para cada pessoa que estava na fase
function queda(outros = []) {
  if (ui) closeP();
  mode = 'cena';
  document.body.dataset.mode = 'cena';
  music.stop();
  run = null;
  boss = null;
  P.dance = null;
  const g = new T3.Group(),
    gente = [{ look: S.look, x: 0, z: 0 }];
  for (const look of outros) gente.push({ look, x: 0, z: 0 });
  // roda o círculo para ninguém ficar atrás de ninguém quando o buraco abre
  const lado = anguloLivre(P.x, P.z),
    n = gente.length;
  gente.forEach((q, i) => {
    const a = (i / n) * 6.283 + lado + 1.5 + (n === 2 ? 1.57 : n > 3 ? Math.PI / 2 / n : 0);
    q.x = gente.length > 1 ? Math.sin(a) * 1.35 : 0;
    q.z = gente.length > 1 ? Math.cos(a) * 1.35 : 0;
    q.g = buildChar(lookOpts(q.look));
    q.g.rotation.y = P.yaw + i * 0.8;
    g.add(q.g);
  });
  const buraco = new T3.Mesh(G.disc, new T3.MeshBasicMaterial({ color: '#05020a' })),
    borda = new T3.Mesh(G.torus, glow('#ff4fd8')),
    feixe = new T3.Mesh(
      new T3.CylinderGeometry(2.6, 2.6, 26, 24, 1, true),
      new T3.MeshBasicMaterial({
        color: '#c98bff',
        transparent: true,
        opacity: 0,
        side: T3.DoubleSide,
        depthWrite: false,
      }),
    );
  buraco.rotation.x = borda.rotation.x = -Math.PI / 2;
  buraco.position.y = 0.15;
  borda.position.y = 0.17;
  feixe.position.y = 13;
  buraco.scale.setScalar(0.001);
  borda.scale.setScalar(0.001);
  g.add(buraco, borda, feixe);
  // rachaduras que partem do centro
  const rach = [];
  for (let i = 0; i < 11; i++) {
    const q = new T3.Group();
    q.rotation.y = i * 0.571 + rnd(-0.15, 0.15);
    for (let k = 0; k < 4; k++)
      part(
        q,
        G.box,
        glow(k % 2 ? '#ff4fd8' : '#7a2a9a'),
        rnd(-0.18, 0.18),
        0.1,
        -1.3 - k * 1.5,
        0.22 - k * 0.04,
        0.03,
        1.6,
        [0, rnd(-0.3, 0.3), 0],
      ).castShadow = false;
    q.scale.setScalar(0.001);
    g.add(q);
    rach.push(q);
  }
  const pedras_ = [];
  for (let i = 0; i < 26; i++) {
    const m = part(
      g,
      G.rock,
      pick([W.bm.ground || '#8a7a6a', W.bm.rock || '#6a5a4a']),
      0,
      0,
      0,
      rnd(0.3, 0.9),
      rnd(0.3, 0.7),
      rnd(0.3, 0.9),
    );
    m.visible = false;
    pedras_.push({ m, a: rnd(6.28), r: rnd(1.5, 5), v: rnd(0.8, 2.2), h: rnd(0, 1) });
  }
  // túnel da queda, feito de anéis e de pedaços do mundo 1
  const T = new T3.Group();
  T.visible = false;
  for (let i = 0; i < 34; i++) {
    const m = new T3.Mesh(G.torus, glow(['#7a4ac0', '#ff4fd8', '#3a2c6a', '#7dffcf'][i % 4], 0.75));
    m.rotation.x = Math.PI / 2;
    m.position.y = -i * 5;
    m.scale.set(7, 7, 2.5);
    T.add(m);
  }
  const coisas = [];
  for (let i = 0; i < 22; i++) {
    const q = new T3.Group(),
      k = i % 5;
    if (k === 0) {
      part(q, G.box, '#c08a4b', 0, 0, 0, 1.1, 1.1, 1.1);
      part(q, G.box, '#8a5c2e', 0, 0, 0, 1.2, 0.2, 1.2);
    } else if (k === 1) part(q, G.cyl, '#d23c2c', 0, 0, 0, 0.8, 1.2, 0.8);
    else if (k === 2) {
      part(q, G.box, '#e8d2a6', 0, 0, 0, 2.6, 1.8, 2.2);
      part(q, G.box, '#b9683f', 0, 1, 0, 3, 0.3, 2.6);
    } else if (k === 3) {
      part(q, G.cyl, '#5fa84a', 0, 0, 0, 0.6, 2.4, 0.6);
      part(q, G.box, '#5fa84a', 0.5, 0.3, 0, 0.6, 0.3, 0.3);
    } else part(q, G.rock, '#c78a55', 0, 0, 0, 1.6, 1.3, 1.5);
    const a = i * 2.4;
    q.position.set(Math.cos(a) * rnd(3.2, 5.4), -i * 7 - 8, Math.sin(a) * rnd(3.2, 5.4));
    T.add(q);
    coisas.push({ g: q, a: rnd(-2, 2), b: rnd(-2, 2) });
  }
  const fundo = new T3.Mesh(G.ball, new T3.MeshBasicMaterial({ color: '#0a0414', side: T3.BackSide, fog: false }));
  fundo.scale.setScalar(240);
  T.add(fundo);
  scene.add(g, T);
  g.position.set(P.x, 0, P.z);
  cena = {
    t: 0,
    i: 0,
    g,
    T,
    gente,
    buraco,
    borda,
    feixe,
    rach,
    pedras: pedras_,
    coisas,
    fundo,
    x: P.x,
    z: P.z,
    y: lado,
    D: 1 + (gente.length - 1) * 0.12,
    cl: {
      f: scene.fog.clone(),
      h: hemi.intensity,
      a: skyMat.uniforms.a.value.clone(),
      b: skyMat.uniforms.b.value.clone(),
    },
    ev: [
      [0.1, () => legenda('')],
      [2.2, dum],
      [3.4, dum],
      [4.6, () => dum(52)],
      [5, sirene],
      [5.2, () => legenda('ALERTA DE QUARENTENA', 'Setor 1 comprometido. Ninguém entra, ninguém sai.')],
      [8.3, () => legenda('')],
      [8.4, () => snd.noise(2.6, 260, 0.9)],
      [8.5, sirene],
      [9.4, () => legenda('O chão está abrindo')],
      [11.3, () => (legenda(''), snd.tone(180, 1500, 1.3, 0.2, 'sine'))],
      [12.3, () => (snd.noise(2, 5000, 0.5), snd.tone(900, 60, 3.6, 0.22, 'triangle'))],
      [15.2, () => snd.tone(420, 50, 3, 0.18, 'triangle')],
      [15, () => legenda('Você está caindo para cima')],
      [18.6, () => (legenda(''), clarao2())],
      [19, trocaMundo],
      [22.4, () => (dum(48), clarao2(), burst(0, 0.3, 12, '#c9b8ff', 40, 7, 0.3))],
      [24.2, () => legenda('MUNDO 2', 'O Avesso')],
      [26.4, () => legenda('')],
    ],
  };
  me.visible = vm.visible = false;
  $('cena').hidden = false;
}
function clarao2() {
  const f = $('fade');
  f.className = '';
  void f.offsetWidth;
  f.className = 'branco';
}
// troca a ilha enquanto a tela está branca
function trocaMundo() {
  cena.troca = 1;
  const era = S.mundo;
  S.mundo = 2;
  setMap(seeded(20261224, genLobby));
  cena.troca = 0;
  S.mundo = era;
  dress();
  loadout();
  P.x = 0;
  P.z = 12;
  cena.T.visible = false;
  cena.g.position.set(0, 0, 12);
  for (const q of [cena.buraco, cena.borda, cena.feixe, ...cena.rach, ...cena.pedras.map(p => p.m)]) q.visible = false;
  cena.lado = 2;
}
function updCena(dt) {
  const c = cena;
  if (!c) return lobby();
  c.t += dt;
  while (c.i < c.ev.length && c.ev[c.i][0] <= c.t) c.ev[c.i++][1]();
  const t = c.t,
    u = skyMat.uniforms,
    k = (a, b) => clamp((t - a) / (b - a), 0, 1),
    sm = v => v * v * (3 - 2 * v),
    pulso = Math.max(0, Math.sin((t - 5) * 3.1));
  me.visible = vm.visible = false;
  mark.visible = false;
  $('cena-luz').style.opacity = t > 5 && t < 12 ? 0.12 + pulso * 0.3 : 0;
  if (t < 12.4) {
    // o céu fica vermelho e tudo escurece
    const q = sm(k(1.5, 6));
    u.a.value.copy(c.cl.a).lerp(_k1.set('#1a0408'), q);
    u.b.value.copy(c.cl.b).lerp(_k1.set('#8a1420'), q);
    scene.fog.color.copy(c.cl.f.color).lerp(_k1.set('#3a0e16'), q);
    hemi.intensity = mix(c.cl.h, 0.45 + pulso * 0.3, q);
    const abre = sm(k(8.4, 11.4));
    c.rach.forEach((r, i) => r.scale.setScalar(Math.max(0.001, sm(k(8 + i * 0.06, 9.6 + i * 0.06)))));
    c.buraco.scale.setScalar(Math.max(0.001, abre * 3.6));
    c.borda.scale.set(Math.max(0.001, abre * 3.65), Math.max(0.001, abre * 3.65), 1 + abre);
    c.feixe.material.opacity = sm(k(10, 11.3)) * (0.3 + Math.sin(t * 22) * 0.06);
    if (t > 8.4) P.shake = 0.12 + abre * 0.18;
    for (const p of c.pedras) {
      p.m.visible = t > 9 + p.h;
      p.a += dt * 0.7;
      p.m.position.set(Math.cos(p.a) * p.r, Math.max(0, t - 9 - p.h) * p.v, Math.sin(p.a) * p.r);
      p.m.rotation.x += dt * 2;
    }
    const sobe = sm(k(10.2, 11.6)) * 2.2,
      cai_ = k(11.6, 12.4) ** 2 * 16;
    c.gente.forEach((q, i) => {
      const f = sobe > 0.05;
      q.g.position.set(q.x, sobe - cai_, q.z);
      q.g.rotation.set(0, c.y + i * 0.8 + (t > 5 ? Math.sin(t * 1.6 + i) * 0.7 : 0), 0, 'YXZ');
      if (t > 1.2) animChar(q.g, 0, dt, false, f ? 0.4 : 0.1, false, 0, 0);
      if (f) debate(q.g, t + i);
    });
    const a = c.y + 0.5 + t * 0.09,
      D = mix(4.2, 6.6, sm(k(7, 11))) * c.D;
    cam.fov = 52;
    cam.position.set(c.x - Math.sin(a) * D, mix(1.7, 4.4, sm(k(8, 11.6))), c.z - Math.cos(a) * D);
    cam.lookAt(c.x, mix(1.3, 0.6, k(9, 12)) + sobe * 0.5 - cai_ * 0.35, c.z);
  } else if (t < 19) {
    // queda no túnel; no meio do caminho a câmera vira de cabeça para baixo
    if (!c.T.visible) {
      c.T.visible = true;
      c.T.position.set(0, -400, 0);
      W.g.visible = false;
      c.gente.forEach(q => q.g.scale.setScalar(1));
      c.g.position.set(0, 0, 0);
      for (const q of [c.buraco, c.borda, c.feixe, ...c.rach, ...c.pedras.map(p => p.m)]) q.visible = false;
      scene.fog.near = 20;
      scene.fog.far = 95;
      scene.fog.color.set('#0a0414');
      hemi.intensity = 0.95;
    }
    const y = -400 - (t - 12.4) * 23;
    c.fundo.position.y = y + 400;
    c.gente.forEach((q, i) => {
      q.g.position.set(q.x * 0.9 + Math.sin(t * 2 + i) * 0.25, y, q.z * 0.9);
      q.g.rotation.set(1.25 + Math.sin(t * 1.3 + i) * 0.3, t * 0.7 + i * 2, Math.sin(t + i) * 0.3, 'YXZ');
      animChar(q.g, 0, dt);
      debate(q.g, t * 1.3 + i);
    });
    for (const o of c.coisas) {
      o.g.rotation.x += dt * o.a;
      o.g.rotation.z += dt * o.b;
      o.g.position.y -= dt * 11;
    }
    cam.fov = 74;
    cam.position.set(Math.sin(t * 0.5) * 1.6, y + 6.4, Math.cos(t * 0.5) * 1.6);
    cam.up.set(0, 0, -1);
    cam.lookAt(0, y, 0);
    cam.up.set(0, 1, 0);
    cam.rotateZ(sm(k(14.6, 17.6)) * Math.PI + (t - 12) * 0.15);
    P.shake = 0;
  } else {
    if (c.lado !== 2) trocaMundo();
    W.g.visible = true;
    // cai do céu, bate no chão e levanta
    const q = k(19, 22.4),
      h = (1 - q * q) * 44,
      de = sm(k(24, 25.4));
    c.gente.forEach((p, i) => {
      p.g.position.set(p.x * 1.2, h + 0.2 * (1 - de) * (h < 0.1 ? 1 : 0), p.z * 1.2);
      p.g.rotation.set(h > 0.1 ? 1.4 + (1 - q) * 5 : 1.45 * (1 - de), Math.PI + i * 1.1, 0, 'YXZ');
      animChar(p.g, 0, dt, false, 0, false);
      if (h > 0.1) debate(p.g, t * 1.4 + i);
      else if (de < 1) poseChar(p.g, 'caido', t);
    });
    const r = sm(k(19, 23)),
      a = -1.6 + (t - 19) * 0.09;
    cam.fov = mix(70, 58, r);
    if (h > 0.1) {
      cam.position.set(Math.sin(a) * 6.5, h * 0.94 + mix(4.5, 1.4, r), 12 + Math.cos(a) * 6.5);
      cam.lookAt(0, h + 0.6, 12);
      cam.rotateZ((1 - r) * Math.PI);
    } else {
      cam.position.set(Math.sin(a) * mix(6, 7.5, de), mix(1.4, 2.6, de), 12 + Math.cos(a) * mix(6, 7.5, de));
      cam.lookAt(0, mix(0.6, 2.4, de), 12);
    }
  }
  cam.updateProjectionMatrix();
  sunAt();
  sky.position.copy(cam.position);
  sun.position.set(c.g.position.x + 24, 34, c.g.position.z - 22);
  sun.target.position.copy(c.g.position);
  $('cena-x').hidden = t < 2.5;
  if (t > CENA_T) fimCena();
}
// braços e pernas agitados no ar
function debate(ch, t) {
  const u = ch.userData;
  membro(u.leg[0], Math.sin(t * 7) * 0.7, 0, -0.2);
  membro(u.leg[1], -Math.sin(t * 7) * 0.7, 0, 0.2);
  membro(u.arm[0], 1.6 + Math.sin(t * 9) * 0.9, 0, -0.9);
  membro(u.arm[1], 1.6 + Math.cos(t * 9) * 0.9, 0, 0.9);
}
// desmonta a cena sem decidir para onde ir
function tiraCena() {
  const c = cena;
  cena = null;
  for (const g of [c.g, c.T]) {
    scene.remove(g);
    free3(g);
  }
  W.g.visible = true;
  $('cena').hidden = true;
  $('cena-luz').style.opacity = 0;
  legenda('');
  P.inv = 1;
  P.shake = 0;
}
function fimCena() {
  if (!cena) return;
  tiraCena();
  lobby();
  // quem veio de carona no grupo, sem ter chegado à fase 8, volta para o mundo 1
  if (S.max <= FASES_M) {
    tip('Você viu o que vem depois da fase 8. Chegue até lá para ficar.');
    return;
  }
  toast('Mundo 2');
  tip('Onde você está? Entre em um portal e descubra como voltar.');
}
