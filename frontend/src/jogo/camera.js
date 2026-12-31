const scoped = () => inp.aim && S.cam < 2 && !!WEAP[gun().w.k].scope && mode !== 'lobby' && P.rel <= 0;
// fração da tela, do centro para a direita, que o painel do vestiário ocupa
function ladoVest() {
  const r = $('panel').getBoundingClientRect?.();
  return r && r.width ? clamp((innerWidth - r.left) / innerWidth, 0, 0.7) : 0.4;
}
function updCam(dt) {
  const vest = ui === 'vest';
  if (mode === 'title') {
    const a = time * 0.05;
    cam.position.set(Math.sin(a + 2.6) * 1.5 + 8.5, 2.7, 21);
    cam.lookAt(0.5, 4.2, -8);
    cam.fov = 60;
    cam.updateProjectionMatrix();
    me.visible = true;
    vm.visible = false;
    me.position.set(cam.aspect < 0.8 ? 7.6 : cam.aspect < 1.2 ? 7.4 : 8.6, 0.05, cam.aspect < 0.8 ? 14 : 15.4);
    me.rotation.set(0, Math.PI + 0.15, 0);
    danceChar(me, time, [0, 3, 4, 5, 2][((time / 5) | 0) % 5]);
    sunAt();
    return;
  }
  if (vest) {
    // chega perto da parte escolhida; de costas quando é a mochila
    const wide = innerWidth > innerHeight,
      [fy, fd, fg] = PARTES[parte].foco,
      v = vdir(P.yaw, 0),
      sx = Math.cos(P.yaw),
      sz = -Math.sin(P.yaw),
      K = Math.min(1, dt * 6),
      F = (P.foco ||= [fy, fd, fg]);
    F[0] += (fy - F[0]) * K;
    F[1] += (fd - F[1]) * K;
    F[2] += (fg - F[2]) * K;
    cam.fov = 45;
    // o boneco fica no meio do espaço que a janela deixa livre
    const D = F[1] * (wide ? 1 : 1.55),
      o = wide ? -D * 0.414 * cam.aspect * ladoVest() : 0,
      b = wide ? 0 : -D * 0.2;
    cam.updateProjectionMatrix();
    cam.position.set(P.x + v.x * D + sx * o, P.y + F[0] + b + 0.12, P.z + v.z * D + sz * o);
    cam.lookAt(P.x + sx * o, P.y + F[0] + b, P.z + sz * o);
    me.visible = true;
    vm.visible = false;
    me.position.set(P.x, P.y, P.z);
    me.rotation.y = P.yaw + F[2] + Math.sin(time * 0.8) * 0.28;
    animChar(me, 0, dt, false);
    sunAt();
    return;
  }
  if (mode === 'end') {
    P.fimT = (P.fimT || 0) + dt;
    const a = P.yaw + Math.PI + Math.sin(P.fimT * 0.25) * 0.7,
      D = 3.6,
      s = ray(W, P.x, P.y + 1.2, P.z, -Math.sin(a), 0, -Math.cos(a), D + 0.3).t - 0.3,
      r = Math.max(1.2, Math.min(D, s));
    cam.fov += (48 - cam.fov) * Math.min(1, dt * 4);
    cam.updateProjectionMatrix();
    cam.position.set(P.x - Math.sin(a) * r, P.y + 1.7, P.z - Math.cos(a) * r);
    cam.lookAt(P.x, P.y + (P.venceu ? 1.05 : 0.5), P.z);
    me.visible = true;
    vm.visible = false;
    me.position.set(P.x, P.y, P.z);
    if (P.venceu) {
      me.rotation.set(0, P.yaw, 0);
      danceChar(me, P.fimT, 4);
    } else {
      const o = P.queda || (P.queda = { x: P.x, y: P.y, z: P.z });
      if (P.fimT < dt * 1.5) me.rotation.set(0, P.yaw, 0);
      cai(me, o, P.fimT);
      comemora(dt);
    }
    sunAt();
    return;
  }
  P.fimT = 0;
  P.queda = null;
  const g = gun(),
    d = WEAP[g.w.k],
    sc = scoped(),
    vc = sc ? 0 : S.cam,
    fov = sc
      ? 17
      : inp.aim && S.cam < 2
        ? 52
        : (S.cam === 2 ? 52 : P.dz > 0 ? 82 : P.run ? 78 : 72) + (cam.aspect < 0.8 ? 14 : 0);
  if (Math.abs(cam.fov - fov) > 0.1) {
    cam.fov += (fov - cam.fov) * Math.min(1, dt * 12);
    cam.updateProjectionMatrix();
  }
  const e = eye(),
    v = vdir(P.yaw, P.pitch),
    rx = Math.cos(P.yaw),
    rz = -Math.sin(P.yaw);
  if (vc === 0) {
    cam.position.set(P.x, e, P.z);
    cam.rotation.set(P.pitch, P.yaw, 0, 'YXZ');
  } else if (vc === 1) {
    const o = [rx * 0.65, 0.32, rz * 0.65],
      D = P.ride != null ? (W.worms?.[P.ride]?.tipo ? 5.5 : 8) : inp.aim ? 2 : cam.aspect < 0.8 ? 4.6 : 3.5;
    let q = [P.x, e + 0.15, P.z];
    const s = ray(W, q[0], q[1], q[2], rx, 0, rz, 0.95);
    const k = Math.min(1, Math.max(0.05, s.t - 0.3) / 0.65);
    q = [P.x + o[0] * k, e + o[1], P.z + o[2] * k];
    const t = Math.max(0.25, ray(W, q[0], q[1], q[2], -v.x, -v.y, -v.z, D + 0.3).t - 0.3);
    cam.position.set(q[0] - v.x * t, Math.max(0.2, q[1] - v.y * t), q[2] - v.z * t);
    cam.rotation.set(P.pitch, P.yaw, 0, 'YXZ');
    P.cd3 = t;
  } else {
    const f = vdir(P.yaw, 0);
    const tall = cam.aspect < 0.8,
      q = tall ? 0.3 : 4.6,
      b = tall ? 9 : 7;
    cam.position.set(P.x - f.x * b, P.y + 14.5, P.z - f.z * b);
    cam.lookAt(P.x + f.x * q, P.y + 0.6, P.z + f.z * q);
  }
  for (const h of W.houses)
    h.roof.visible = !(S.cam === 2 && P.x > h.x0 && P.x < h.x1 && P.z > h.z0 && P.z < h.z1 && P.y < 3);
  if (W.ceil) W.ceil.visible = S.cam !== 2;
  me.visible = vc !== 0 && !(vc === 1 && P.cd3 < 0.9);
  vm.visible = vc === 0 && mode !== 'lobby' && !sc;
  const kk = g.w.k + g.w.r + (g.w.id || '') + mode;
  if (vmKey !== kk) {
    vmKey = kk;
    free3(vm);
    vm.clear();
    const m = buildGun(g.w.k, g.w.r);
    if (d.scope) {
      m.scale.setScalar(0.82);
      m.position.set(0.03, -0.03, -0.06);
    }
    if (d.melee) {
      m.scale.setScalar(g.w.k === 'faca' || g.w.k === 'adaga' ? 1 : 0.72);
      m.position.y = 0.02;
      m.rotation.set(-0.35, 0, 0.12);
    }
    vm.add(m);
    const nu = S.look.top === 'regata' || (S.look.top === 'vestido' && S.look.body === 'f');
    part(
      vm,
      G.box,
      nu ? SKINS[S.look.skin] : FITS[S.look.fit][1],
      0.09,
      -0.23,
      0.3,
      0.16,
      0.16,
      0.42,
      [-0.32, 0.12, 0],
    );
    part(vm, G.box, SKINS[S.look.skin], 0.03, -0.12, 0.06, 0.145, 0.15, 0.16, [-0.32, 0.12, 0]);
    vm.traverse(o => (o.castShadow = false));
    setGun(me, mode === 'lobby' ? '' : g.w.k, g.w.r);
  }
  const sp = Math.hypot(P.vx, P.vz),
    q = P.vm || (P.vm = { x: 0, y: 0, yaw: P.yaw, pi: P.pitch, ph: 0, run: 0, aim: 0, dip: 0, rol: 0, air: 0 }),
    k = v => Math.min(1, dt * v);
  // a arma tem peso: atrasa quando você vira, balança em oito, abaixa correndo e afunda no pouso
  {
    let a = P.yaw - q.yaw;
    a = Math.atan2(Math.sin(a), Math.cos(a));
    q.x += (clamp(a * 1.6, -0.09, 0.09) - q.x) * k(10);
    q.y += (clamp((P.pitch - q.pi) * 1.4, -0.07, 0.07) - q.y) * k(10);
    q.yaw = P.yaw;
    q.pi = P.pitch;
    q.ph += dt * (3.6 + sp * 1.12) * (sp > 0.4 && P.gr ? 1 : 0);
    q.run += ((P.run && sp > 5 && !inp.fire && P.rel <= 0 ? 1 : 0) - q.run) * k(9);
    q.aim += ((inp.aim ? 1 : 0) - q.aim) * k(13);
    if (P.gr && q.air < -3) q.dip = Math.min(1, -q.air * 0.09);
    q.air = P.gr ? 0 : P.vy;
    q.dip = Math.max(0, q.dip - dt * 3.4);
    const st = sp > 0.4 ? (P.vx * rx + P.vz * rz) / 7.8 : 0;
    q.rol += (-st * 0.028 - q.rol) * k(7);
  }
  {
    const a = Math.min(1, sp / 4.9) * (1 - q.aim * 0.85),
      bx = Math.sin(q.ph) * 0.017 * a * (1 + q.run * 0.9),
      by = -Math.abs(Math.cos(q.ph)) * 0.017 * a * (1 + q.run),
      re = P.rel > 0 ? 1 - P.rel / P.relM : 0,
      rl = P.rel > 0 ? Math.min(1, re * 6, (1 - re) * 6) : 0,
      pu = P.rel > 0 ? Math.max(0, Math.sin(re * Math.PI * 4)) * rl : 0,
      ki = (P.kick || 0) ** 2,
      tr = P.trT || 0,
      resp = Math.sin(time * 1.9) * 0.004 * (1 - a),
      dp = Math.sin(q.dip * Math.PI) * 0.07,
      ml = d.melee;
    vm.position.set(
      mix(0.24, 0.02, q.aim) + bx - q.x * 0.7 - q.run * 0.07,
      mix(-0.24, -0.19, q.aim) + by + resp - dp - q.y * 0.5 - rl * 0.1 - pu * 0.035 - tr * 0.34 - q.run * 0.05,
      -0.42 + ki * 0.085 + q.run * 0.05 - pu * 0.03,
    );
    vm.rotation.set(
      ki * 0.09 - rl * 0.35 - tr * 0.9 - q.run * 0.22 + q.y * 0.9 + dp * 0.8,
      q.x * 1.5 + q.run * 0.62 + rl * 0.25,
      rl * 0.62 + pu * 0.16 - q.x * 1.2 + q.run * 0.2 + bx * 1.5,
    );
    if (ml && P.swing > 0) {
      const p = 1 - P.swing,
        s = GOLPES[g.w.k] || 'rlo',
        c = s[(P.gol || 0) % s.length],
        e = arco(p),
        w = Math.min(1, p * 8, (1 - p) * 3);
      const T = (x, y, z, a, b, c) => {
        vm.position.x = mix(vm.position.x, x, w);
        vm.position.y = mix(vm.position.y, y, w);
        vm.position.z = mix(vm.position.z, z, w);
        vm.rotation.x = mix(vm.rotation.x, a, w);
        vm.rotation.y = mix(vm.rotation.y, b, w);
        vm.rotation.z = mix(vm.rotation.z, c, w);
      };
      if (c === 'r') T(mix(0.44, -0.24, e), mix(-0.1, -0.4, e), -0.62, mix(0.1, -0.7, e), 0.1, mix(-0.7, 1.25, e));
      else if (c === 'l')
        T(mix(-0.26, 0.44, e), mix(-0.1, -0.38, e), -0.62, mix(0.1, -0.7, e), -0.1, mix(1.15, -0.85, e));
      else if (c === 'o') T(0.1, mix(0.12, -0.34, e), mix(-0.35, -0.62, e), mix(0.7, -1.75, e), 0, 0.05);
      else if (c === 't')
        T(0.1, -0.14, mix(-0.3, -0.98, Math.sin(Math.min(1, e * 1.1) * Math.PI * 0.6)), -1.25, 0.04, 0);
      else {
        const f = Math.sin(p * Math.PI),
          z = c === 'p' ? 1 : -1;
        T(0.12 * z + 0.02, -0.16, -0.4 - f * 0.5, -0.25, -z * 0.12, z * 0.2);
      }
    }
  }
  // câmera: tremor suave, inclinação de lado e pouso
  P.treme = Math.max(0, (P.treme || 0) - dt * 3.2);
  if (vc < 2 && !sc && S.gfx !== 2) {
    const t = P.treme * P.treme;
    cam.rotation.z += q.rol * (vc ? 0.45 : 1) + Math.sin(time * 47) * t * 0.016;
    cam.rotation.x += Math.sin(time * 39 + 1) * t * 0.012;
    cam.position.y -= Math.sin(q.dip * Math.PI) * (vc ? 0.1 : 0.13);
    if (!vc) {
      cam.position.y += Math.abs(Math.cos(q.ph)) * -0.028 * Math.min(1, sp / 6) * (1 - q.aim);
    }
  }
  me.position.set(P.x, P.y, P.z);
  me.rotation.set(P.down ? 1.4 : 0, S.cam === 2 ? P.face : P.yaw, 0);
  me.userData.vest.visible = P.vest > 0;
  if (P.dance != null && !P.down && P.gr && sp < 0.4 && !inp.fire) {
    P.dt = (P.dt || 0) + dt;
    danceChar(me, P.dt, P.dance);
  } else {
    if (P.dance != null && P.camV != null) {
      S.cam = P.camV;
      document.body.dataset.cam = S.cam;
    }
    P.dance = P.camV = null;
    me.userData.hand.visible = true;
    me.userData.kick = P.kick || 0;
    me.userData.rl = P.rel > 0 ? 1 - P.rel / P.relM : 0;
    me.userData.golpe = !!d.thr;
    me.userData.hot = inp.fire || inp.aim || P.kick > 0 || P.rel > 0;
    me.userData.dz = P.dz > 0;
    animChar(me, P.ride != null ? 0 : sp, dt, P.cr || P.ride != null, S.cam === 2 ? 0 : P.pitch, !P.gr, P.swing, P.vy);
    const po = P.down ? 'caido' : P.rev ? 'ajuda' : P.drag ? 'puxa' : P.ride != null ? 'monta' : '';
    if (po) poseChar(me, po, time);
  }
  emoTick(me, P);
  foraDoChefe();
  sunAt();
}
// chefe grande em cima do jogador: quando a câmera entra no corpo dele, o corpo some para não tapar a tela
const caixaC = new T3.Box3();
let furado = null;
function foraDoChefe() {
  // devolve o corpo antes de olhar de novo, mesmo que o chefe já tenha caído
  if (furado) furado.visible = true;
  furado = null;
  const g = boss?.g;
  if (!g) return;
  if (S.cam === 0 || !g.visible || cam.position.distanceTo(g.position) > 9) return;
  caixaC.setFromObject(g).expandByScalar(-0.35);
  if (!caixaC.isEmpty() && caixaC.containsPoint(cam.position)) {
    g.visible = false;
    furado = g;
  }
}
function sunAt() {
  if (P.shake > 0) {
    P.shake -= 0.016;
    cam.position.x += rnd(-1, 1) * P.shake * 0.4;
    cam.position.y += rnd(-1, 1) * P.shake * 0.4;
  }
  const mk = P.tgt && !P.tgt.dead && !ui && S.cam === 2 && mode !== 'title';
  mark.visible = !!mk;
  if (mk) {
    mark.position.set(P.tgt.x, P.tgt.y + 0.09, P.tgt.z);
    mark.scale.setScalar(P.tgt.s * (1 + Math.sin(time * 7) * 0.07));
  }
  const x = mode === 'title' ? 3 : P.x,
    z = mode === 'title' ? 8 : P.z;
  sun.position.set(x + 24, 34, z - 22);
  sun.target.position.set(x, 0, z);
  sky.position.copy(cam.position);
}
