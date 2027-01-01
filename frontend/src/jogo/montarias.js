// ---------- minhocas do deserto ----------
function makeWorms(n) {
  W.worms = [];
  for (let i = 0; i < n; i++) {
    const a = RND() * 6.28,
      g = buildWorm();
    W.g.add(g);
    W.worms.push({
      dorme: run.n < 3 ? 45 : 15,
      x: -W.start[0] * 0.5 + Math.cos(a) * 30,
      z: -30 + Math.sin(a) * 20,
      y: -3,
      yaw: RND() * 6.28,
      ph: RND() * 5 + i * 4,
      g,
      hist: [],
      ride: '',
      go: null,
      sp: 0,
      rod: 0,
      hp: 1,
      mh: 190 * (1 + 0.14 * (run.n - 1)) * (1 + 0.5 * (run.pc - 1)),
      stun: 0,
      cd: 0,
      n: null,
    });
  }
}
// Regra única para todos os bichos de montar:
// 1) derrube  2) suba  3) segure firme. Domado, é seu até você descer, sem tempo.
// Cada bicho aguenta ser derrubado 3 vezes. Na terceira ele morre e não volta mais naquela fase.
const VIDAS_BICHO = 3;
function solta3(w, calma = 14) {
  // desceu ou foi solto: ele fica na dele por um tempo em vez de perseguir
  w.ride = '';
  w.rod = 0;
  w.hp = 0.6;
  w.ph = 0;
  w.brava = 0;
  w.m = '';
  w.calma = calma;
  w.desce = w.ar = w.vv = 0;
  w.arma = 0;
  if (!w.tipo) w.dorme = calma;
}
function someBicho(w) {
  if (w.fim) return;
  w.fim = 1;
  for (let i = 0; i < 4; i++)
    burst(w.x + rnd(-1, 1), 0.8, w.z + rnd(-1, 1), i % 2 ? '#f4f7f8' : '#ffd9a0', 14, 5, 0.26);
  if (Math.hypot(w.x - P.x, w.z - P.z) < 45) {
    snd.play('some');
    feed(nomeW(w) + ' não volta mais nesta fase', '#ffc9a0');
  }
  w.anel?.removeFromParent();
  w.anel = null;
  w.g.visible = false;
  w.ride = '';
  w.stun = w.rod = w.brava = 0;
  // fora do mapa: nada mais encosta nele, mas a posição na lista continua igual em todos os aparelhos
  w.x = w.z = 390;
  w.y = -6;
  for (const s of w.g.userData.segs) s.position.set(390, -6, 390);
}
function wormHurt(i, d) {
  const w = W.worms?.[i];
  if (!w || w.fim || w.ride || w.stun > 0 || d <= 0) return;
  if (w.tipo) w.brava = 14;
  w.calma = 0;
  w.hp -= d / w.mh;
  if (w.hp <= 0) {
    w.hp = 0;
    w.quedas = (w.quedas || 0) + 1;
    if (w.quedas >= VIDAS_BICHO) return someBicho(w);
    w.stun = 15;
  }
}
function wormShot(i, d) {
  const w = W.worms[i];
  if (w.fim || w.ride || w.stun > 0) return;
  num({ ty: '', x: w.x, y: Math.max(0.4, w.y + 1), z: w.z, s: 0.6 }, d, false);
  marker(false);
  snd.play('hit');
  net.guest() ? net.host({ t: 'wh', i, d: R2(d) }) : wormHurt(i, d);
}
function rayWorm(ox, oy, oz, v, max) {
  let b = max,
    hit = -1;
  (W.worms || []).forEach((w, i) => {
    if (w.ride || w.fim) return;
    for (const s of w.g.userData.segs.slice(0, 9)) {
      const p = s.position;
      if (p.y < -1) continue;
      const x = p.x - ox,
        y = p.y - oy,
        z = p.z - oz,
        t = x * v.x + y * v.y + z * v.z;
      if (t <= 0 || t > b + 1.1) continue;
      const q = x * x + y * y + z * z - t * t;
      if (q < 1.32) {
        const k = t - Math.sqrt(1.32 - q);
        if (k < b) {
          b = Math.max(0, k);
          hit = i;
        }
      }
    }
  });
  return { t: b, i: hit };
}
// t: tamanho, v: vida, a: altura de quem monta, d: dano, f: nome feminino
const MONTA = {
    pantera: { n: 'Pantera', t: 1.75, v: 300, a: 0.75, d: 18, f: 1 },
    urso: { n: 'Urso', t: 1.7, v: 420, a: 1.05, d: 24 },
    lacraia: { n: 'Lacraia gigante', t: 2, v: 460, a: 0.85, d: 9, f: 1 },
    aranha: { n: 'Aranha gigante', t: 2.3, v: 440, a: 1.35, d: 9, f: 1 },
    dragonete: { n: 'Dragonete', t: 1.9, v: 420, a: 0.95, d: 18, voa: 1 },
    cervo: { n: 'Cervo morto', t: 1.6, v: 480, a: 1.45, d: 10 },
  },
  nomeW = w => (w.tipo ? MONTA[w.tipo].n : 'Minhoca'),
  // no chão dá para subir em qualquer um; manso e sem ter visto você, dá para subir chegando agachado
  podeMontar = w => !w.fim && (w.stun > 0 || (!!w.tipo && !w.brava));
function makeMonta(tipo, n) {
  W.worms = W.worms || [];
  for (let i = 0; i < n; i++) {
    const c = pick(W.spawns.filter(c => Math.hypot(c[0] - W.start[0], c[1] - W.start[1]) > 24)),
      q = spot(W, c[0], c[1], 6),
      g = buildFera(tipo);
    g.scale.setScalar(MONTA[tipo].t);
    W.g.add(g);
    const s = [0, 1].map(() => ({ position: new T3.Vector3() }));
    g.userData.segs = s;
    W.worms.push({
      tipo,
      x: q[0],
      z: q[1],
      y: 0,
      yaw: RND() * 6.28,
      home: q,
      ph: 0,
      g,
      hist: [],
      ride: '',
      go: null,
      sp: 0,
      rod: 0,
      hp: 1,
      mh: MONTA[tipo].v * 0.7 * (1 + 0.14 * (run.n - 1)) * (1 + 0.5 * (run.pc - 1)),
      stun: 0,
      cd: 0,
      n: null,
      mv: 0,
      at: 0,
    });
  }
}
// ---------- voo do dragonete ----------
// Pular bate as asas e sobe; sem bater, ele plana e desce devagar; agachar mergulha.
const VOO_TETO = 15;
const voador = w => !!w.ride && !w.rod && !!MONTA[w.tipo]?.voa;
function bateVoo(w) {
  if (!voador(w)) return;
  w.vv = Math.min(8, Math.max(w.vv || 0, 0) + 6.5);
  w.ar = 1;
}
function updVoo(w, dt) {
  const cai = w.desce ? -11 : w.ar && w.sp > 2 ? -1.7 : -3.2;
  // no ar a queda é freada pelas asas abertas
  w.vv = Math.max((w.vv || 0) - 13 * dt, cai);
  if (w.desce) w.vv = Math.min(w.vv, mix(w.vv, cai, Math.min(1, dt * 6)));
  let y = w.y + w.vv * dt;
  if (y > VOO_TETO) {
    y = VOO_TETO;
    w.vv = Math.min(0, w.vv);
  }
  w.ar = 1;
  for (let k = 0; k < 3; k++) {
    const o = hits(W, w.x, y, w.z, 0.5, 1.9);
    if (!o) break;
    if (w.vv <= 0 && o.y1 <= w.y + 1.4) {
      y = o.y1 + 0.001;
      w.vv = w.ar = 0;
    } else {
      y = Math.min(w.y, y);
      w.vv = Math.min(0, w.vv);
      break;
    }
  }
  if (y <= 0) y = w.vv = w.ar = 0;
  w.y = y;
}
function animVoo(w, dt) {
  const u = w.g.userData;
  if (!u.asas?.length) return;
  // a altura que muda diz o que ele está fazendo: vale também para quem só recebe a posição pela rede
  const vy = (w.y - (w.yA ?? w.y)) / Math.max(dt, 0.001);
  w.yA = w.y;
  w.vyS = mix(w.vyS || 0, vy, Math.min(1, dt * 9));
  const no = !!w.ride && !w.rod && (w.y > 0.35 || Math.abs(w.vyS) > 0.8),
    bate = no && w.vyS > 0.6;
  w.asaF = (w.asaF || 0) + dt * (bate ? 15 : 2.2);
  const alvo = !no ? 0.6 : bate ? Math.sin(w.asaF) * 0.75 : w.vyS < -5 ? 0.8 : 0.1 + Math.sin(w.asaF) * 0.07;
  w.asaA = mix(w.asaA ?? 0.6, alvo, Math.min(1, dt * 16));
  u.asas[0].rotation.z = -w.asaA;
  u.asas[1].rotation.z = w.asaA;
  w.incl = mix(w.incl || 0, no ? clamp(w.vyS * 0.06, -0.55, 0.35) : 0, Math.min(1, dt * 7));
  if (no) for (const l of u.leg) l.rotation.x = 0.8;
  if (bate && Math.cos(w.asaF) < -0.97 && Math.hypot(w.x - P.x, w.z - P.z) < 25) snd.noise(0.14, 420, 0.1);
}
// montaria: se há parede à frente, contorna pelo lado mais próximo da direção pedida
function desvia(w, ang, livre) {
  const L = W.hx - 3.5,
    ok = a => {
      for (const k of [2, 4, 6]) {
        const x = w.x - Math.sin(a) * k,
          z = w.z - Math.cos(a) * k;
        if (Math.abs(x) > L || Math.abs(z) > L || !livre(x, z)) return false;
      }
      return true;
    };
  const s = w.lado || 1;
  for (const o of [0, 0.35, 0.7, 1.05, 1.4, 1.8, 2.3])
    for (const q of o ? [s, -s] : [1])
      if (ok(ang + o * q)) {
        if (o) w.lado = q;
        return ang + o * q;
      }
  return ang + Math.PI;
}
function updMonta(w, i, dt, guest) {
  const ox = w.x,
    oz = w.z,
    voa = voador(w),
    chao0 = voa ? w.y : 0;
  if (!guest) {
    let sp = 0;
    if (w.stun > 0) {
      w.stun -= dt;
      if (w.stun <= 0) {
        w.hp = 0.6;
        w.brava = 9;
      }
    } else if (w.rod) {
      sp = 6;
      w.yaw += Math.sin(time * 2.1 + i) * 3.2 * dt;
    } else if (w.ride) {
      w.sp += ((w.go ? 4 + w.go[1] * (w.ar ? 11 : 9) : 0) - w.sp) * Math.min(1, dt * 4);
      sp = w.sp;
      if (w.go) {
        let a = desvia(w, w.go[0], (x, z) => !hits(W, x, chao0 + 1.35, z, 0.55, 0.6)) - w.yaw;
        a = Math.atan2(Math.sin(a), Math.cos(a));
        w.yaw += clamp(a * 5, -3.6, 3.6) * dt;
      }
    } else {
      const F = allFoes().sort((a, b) => Math.hypot(a.x - w.x, a.z - w.z) - Math.hypot(b.x - w.x, b.z - w.z))[0],
        dx = F ? F.x - w.x : 0,
        dz = F ? F.z - w.z : 0,
        d = F ? Math.hypot(dx, dz) : 99,
        to = Math.atan2(-dx, -dz);
      let a = to - w.yaw;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      const mv = F ? Math.hypot(F.vx, F.vz) : 0;
      // agachado, só nota quem passa colado na frente dele
      w.calma = Math.max(0, (w.calma || 0) - dt);
      if (
        F &&
        !F.hid &&
        !w.calma &&
        ((d < 13 && Math.abs(a) < 0.9 && (!F.cr || d < 1.8)) || (d < 6 && !F.cr && mv > 3))
      )
        w.brava = 7;
      w.brava = Math.max(0, (w.brava || 0) - dt);
      if (w.brava > 0 && F) {
        // o golpe avisa: ela para, se ergue e só então morde. Quem sai da frente nessa hora não leva nada
        if (w.arma > 0) {
          w.arma -= dt;
          if (w.arma <= 0) {
            w.at = 1;
            w.cd = 2.2;
            const r = Math.hypot(F.x - w.x, F.z - w.z);
            if (r < 3 && Math.abs(a) < 0.5) hitT(F, w, MONTA[w.tipo].d + run.n);
          }
        } else {
          w.yaw += clamp(a * 4, -3, 3) * dt;
          sp = d > 2.3 && w.cd < 1.1 ? 6.6 : 0;
          if (d < 2.7 && w.cd < 0) w.arma = 0.6;
        }
      } else {
        w.arma = 0;
        w.ph -= dt;
        if (w.ph < 0) {
          w.ph = rnd(2, 5);
          w.to = RND() < 0.6 ? spot(W, w.home[0], w.home[1], 10) : null;
        }
        if (w.to) {
          const p = w.to[0] - w.x,
            q = w.to[1] - w.z;
          if (Math.hypot(p, q) > 0.8) {
            let b = Math.atan2(-p, -q) - w.yaw;
            b = Math.atan2(Math.sin(b), Math.cos(b));
            w.yaw += clamp(b * 3, -1.8, 1.8) * dt;
            sp = 1.5;
          } else w.to = null;
        }
      }
    }
    const vx = -Math.sin(w.yaw) * sp * dt,
      vz = -Math.cos(w.yaw) * sp * dt,
      L = W.hx - 2;
    if (w.ride && chao0 < 1.2)
      for (const b of W.breaks)
        if (
          !b.dead &&
          b.kind !== 'rachada' &&
          b.kind !== 'mureta' &&
          Math.hypot(b.x - w.x - vx * 6, b.z - w.z - vz * 6) < 1.5
        )
          hurtB(b, 4e3);
    let blk = 0;
    for (const [a, b] of [
      [vx, 0],
      [0, vz],
    ]) {
      const x = clamp(w.x + a, -L, L),
        z = clamp(w.z + b, -L, L);
      const Y = chao0 + (w.ride ? 1.35 : 0.7),
        H = w.ride ? 0.6 : 1.2;
      if (!hits(W, x, Y, z, 0.5, H) || hits(W, w.x, Y, w.z, 0.5, H)) {
        w.x = x;
        w.z = z;
      } else blk = 1;
    }
    w.pr = blk && w.ride && w.go && !w.rod && chao0 < 0.5 ? (w.pr || 0) + dt : 0;
    if (w.pr > 0.7) {
      w.pr = 0;
      const q = spot(W, w.x - Math.sin(w.go[0]) * 3.5, w.z - Math.cos(w.go[0]) * 3.5, 2.5);
      w.x = q[0];
      w.z = q[1];
    }
    if (blk && !w.ride) {
      w.yaw += dt * 2.5;
      w.to = null;
    }
    if ((w.ride && !w.rod && sp > 5) || w.brava > 0) {
      if (atropela(w, [{ position: w }], 1.9, w.ride ? 150 : 50)) w.at = 1;
      if (w.ride && !w.rod && chao0 < 1.5) ariete(w, w.x + vx, w.z + vz, sp, dt);
    }
  }
  w.cd -= dt;
  w.at = Math.max(0, (w.at || 0) - dt * 3);
  w.mv += (Math.hypot(w.x - ox, w.z - oz) / Math.max(dt, 0.001) - w.mv) * 0.3;
  // no convidado a altura do voo já vem do dono
  if (voa) {
    if (!guest) updVoo(w, dt);
  } else {
    w.vv = w.ar = 0;
    const o = w.ride ? hits(W, w.x, 0.05, w.z, 0.5, 1.2) : null,
      t = o && o.y1 < 1.4 ? o.y1 : 0;
    w.y += (t - w.y) * Math.min(1, dt * (t > w.y ? 12 : 7));
  }
  w.g.position.set(w.x, w.y, w.z);
  const erg = w.arma > 0 && !w.ride && !(w.stun > 0);
  if (erg && !w.avisou) alerta(w);
  w.avisou = erg;
  w.erg = (w.erg || 0) + ((erg ? 0.38 : 0) - (w.erg || 0)) * Math.min(1, dt * 12);
  w.g.rotation.set(w.erg + (w.incl || 0), w.yaw, w.stun > 0 ? 1.2 : w.rod ? Math.sin(time * 13) * 0.18 : 0);
  animFera(w.g, w.stun > 0 ? 0 : w.rod ? 9 : voa && w.y > 0.35 ? 0 : w.mv, dt, w.at);
  animVoo(w, dt);
  const s = Math.sin(w.yaw) * 0.6,
    c = Math.cos(w.yaw) * 0.6;
  w.g.userData.segs[0].position.set(w.x - s, w.y + 1.1, w.z - c);
  w.g.userData.segs[1].position.set(w.x + s, w.y + 1.1, w.z + c);
}
// tudo que a montaria toca se machuca: soldados, feras, chefes e outros bichos grandes
function atropela(w, partes, r, d) {
  let n = 0;
  const meu = w.ride && w.ride === (net.me() || 'eu');
  for (const e of E) {
    if (e.dead || !e.t || e.wc > time || e.oculto) continue;
    const alvo = e.ty === 'colosso',
      bateu = partes.some(s =>
        alvo
          ? (gomoPerto(e, s.position.x, 1, s.position.z)?.d ?? 9) < 1.4
          : Math.hypot(e.x - s.position.x, e.z - s.position.z) < r + e.r &&
            Math.abs(e.y - Math.max(0, s.position.y)) < 2.6,
      );
    // dragão no ar só cai com tiro, mesmo para quem está voando
    if (!bateu || (isBoss(e) && !w.ride) || (ehDragao(e) && noAr(e))) continue;
    e.wc = time + 0.8;
    n++;
    empurra(e, w.x, w.z, 2.2, 4);
    if (meu) {
      num(e, d, false);
      marker(false);
      P.treme = 0.6;
    }
    hitE(e, d, false, !!meu, false, w.ride);
    if (meu && e.dead) ct('atropelo');
    burst(e.x, 1, e.z, '#ffd9a0', 8, 5, 0.16);
  }
  if (w.ride)
    W.worms.forEach((o, j) => {
      if (o === w || o.fim || o.ride || o.stun > 0 || o.wc > time || o.y < -0.9) return;
      if (Math.hypot(o.x - w.x, o.z - w.z) > 3.4) return;
      o.wc = time + 0.8;
      n++;
      wormHurt(j, d);
      if (meu) num({ ty: '', x: o.x, y: 1.2, z: o.z, s: 0.6 }, d, false);
    });
  return n;
}
// empurrar uma casa em velocidade derruba a casa
function ariete(w, x, z, sp, dt) {
  const h = W.houses.find(h => x > h.x0 - 1.7 && x < h.x1 + 1.7 && z > h.z0 - 1.7 && z < h.z1 + 1.7);
  if (!h || !w.go || w.go[1] < 0.6 || w.arT > time) {
    w.emp = 0;
    return;
  }
  w.emp = (w.emp || 0) + dt;
  if (w.emp < 0.55) return;
  w.emp = 0;
  w.arT = time + 4;
  derruba(W.casas.indexOf(h));
}
function rideOn(i) {
  const w = W.worms[i];
  if (!w || w.ride || P.ride != null || !podeMontar(w)) return;
  soltar();
  if (P.leva != null) largaNucleo();
  P.ride = i;
  P.rodeo = RODEIO;
  P.escorrega = 0;
  P.bal = rnd(-0.1, 0.1);
  P.balS = rnd(6);
  w.ride = net.me() || 'eu';
  w.rod = 1;
  w.stun = 0;
  if (net.guest()) net.host({ t: 'wr', i, o: 1 });
  toast('Segure firme');
  tip(touch ? 'Mova o controle para o lado contrário da queda' : 'Use A e D para não cair');
  snd.play('boom');
}
function domou() {
  const w = W.worms[P.ride];
  P.rodeo = 0;
  w.rod = 0;
  if (net.guest()) net.host({ t: 'wr', i: P.ride, o: 2 });
  ct('minhoca');
  toast(nomeW(w) + (!w.tipo || MONTA[w.tipo].f ? ' domada' : ' domado'));
  tip(
    MONTA[w.tipo]?.voa
      ? touch
        ? 'Pular: voar mais alto. Solte para planar. Agachar: mergulhar. Toque em Descer para sair.'
        : 'Espaço: voar mais alto. Solte para planar. C: mergulhar. E: descer dele.'
      : 'É seu até você descer. Ande para guiar e pule para descer.',
  );
  snd.play('win');
}
function rideOff(caiu) {
  if (P.ride == null) return;
  const i = P.ride,
    w = W.worms[i];
  P.ride = null;
  P.rodeo = 0;
  P.vy = 8;
  P.inv = caiu === true ? 0 : 1;
  P.y += 0.3;
  if (w) {
    solta3(w);
    // caiu do rodeio: o bicho ainda está tonto, dá para tentar de novo já
    if (caiu === true) w.stun = 6;
  }
  if (net.guest()) net.host({ t: 'wr', i, o: caiu === true ? 3 : 0 });
  if (caiu === true) {
    hurtP(10 + run.n, P.x, P.z, 'rodeio');
    tip('Você caiu. Ele ainda está tonto: suba de novo.');
  }
}
// quem montava saiu do jogo ou voltou a pé: o bicho fica livre de novo
function livraBicho(c) {
  for (const w of W?.worms || []) if (w.ride === c && !w.fim) solta3(w);
}
// equilíbrio: 5 segundos, com trancos que crescem devagar e uma escorregada perdoada
const RODEIO = 5;
function rodeo(dt, mx) {
  P.rodeo -= dt;
  const k = 1 + (RODEIO - P.rodeo) * 0.05,
    t = time + P.balS;
  P.bal += (P.bal * 0.1 + (Math.sin(t * 1.05) * 0.7 + Math.sin(t * 1.9 + 1) * 0.45) * k * 1.2) * dt;
  // corrigir para o lado certo sempre ajuda e nunca passa do meio, mesmo para quem reage devagar
  if (mx * P.bal < 0) P.bal = Math.sign(P.bal) * Math.max(0, Math.abs(P.bal) - Math.abs(mx) * 2.2 * dt);
  else P.bal += mx * 0.12 * dt;
  if (Math.abs(P.bal) >= 1 && !P.escorrega) {
    P.escorrega = 1;
    P.bal = Math.sign(P.bal) * 0.35;
    snd.tone(300, 160, 0.2, 0.12, 'triangle');
    toast('Quase!');
  }
  if (Math.abs(P.bal) >= 1) rideOff(true);
  else if (P.rodeo <= 0) domou();
}
function updWorms(dt) {
  if (!W.worms) return;
  const guest = net.guest();
  W.worms.forEach((w, i) => {
    if (guest && w.n && w.n[5] === 5) someBicho(w);
    if (w.fim) return;
    if (w.tipo && !(guest && w.n)) return updMonta(w, i, dt, guest);
    w.cd -= dt;
    if (guest && w.n) {
      const k = 1 - Math.exp(-dt * 10);
      w.rod = w.n[5] === 2 ? 1 : 0;
      w.stun = w.n[5] === 1 ? 1 : 0;
      w.brava = w.n[5] === 3 || (w.tipo && w.n[5] === 4) ? 1 : 0;
      if (!w.tipo) w.m = w.n[5] === 4 ? 'aviso' : '';
      else w.arma = w.n[5] === 4 ? 1 : 0;
      w.hp = w.n[6];
      w.x += (w.n[0] - w.x) * k;
      w.y += (w.n[1] - w.y) * k;
      w.z += (w.n[2] - w.z) * k;
      w.yaw += Math.atan2(Math.sin(w.n[3] - w.yaw), Math.cos(w.n[3] - w.yaw)) * k;
      if (w.tipo) return updMonta(w, i, dt, true);
    } else {
      const lim = W.hx - 7;
      let sp = 8.5,
        ty;
      w.ph += dt;
      const casa = (x, z, r) => W.houses.some(h => x > h.x0 - r && x < h.x1 + r && z > h.z0 - r && z < h.z1 + r);
      if (w.stun > 0) {
        w.stun -= dt;
        ty = 0.25;
        sp = 0;
        w.yaw += Math.sin(time * 9) * dt * 0.5;
        if (w.stun <= 0) {
          w.hp = 0.6;
          w.ph = 0;
        }
      } else if (w.rod) {
        ty = 0.7 + Math.sin(time * 5) * 0.5;
        sp = 7;
        w.yaw += Math.sin(time * 1.7 + i) * 2.6 * dt;
      } else if (w.ride) {
        ty = 0.45;
        w.sp += ((w.go ? 4 + w.go[1] * 8.5 : 3) - w.sp) * Math.min(1, dt * 3);
        sp = w.sp;
        if (w.go) {
          let a = desvia(w, w.go[0], (x, z) => !casa(x, z, 1.5)) - w.yaw;
          a = Math.atan2(Math.sin(a), Math.cos(a));
          w.vr = (w.vr || 0) + (clamp(a * 3.2, -2.5, 2.5) - (w.vr || 0)) * Math.min(1, dt * 7);
        } else w.vr = (w.vr || 0) * Math.max(0, 1 - dt * 6);
        w.yaw += w.vr * dt;
      } else if (w.dorme > 0) {
        w.dorme -= dt;
        ty = -4;
        sp = 0;
        w.ph = 0;
      } else {
        // caça por baixo, avisa no chão, salta debaixo do alvo e cansa na superfície
        const F = allFoes().sort((a, b) => Math.hypot(a.x - w.x, a.z - w.z) - Math.hypot(b.x - w.x, b.z - w.z))[0],
          fd = F ? Math.hypot(F.x - w.x, F.z - w.z) : 99,
          fora = Math.abs(w.x) > lim || Math.abs(w.z) > lim,
          tx = fora || !F ? 0 : F.x + F.vx * 0.5,
          tz = fora || !F ? 0 : F.z + F.vz * 0.5;
        let a = Math.atan2(-(tx - w.x), -(tz - w.z)) - w.yaw;
        a = Math.atan2(Math.sin(a), Math.cos(a));
        w.mt = (w.mt || 0) - dt;
        if (w.m === 'aviso') {
          ty = -2.2;
          sp = 0;
          if (w.mt < 0) {
            w.m = 'salto';
            w.mt = 1.5;
            w.vy = 9;
            w.y = -1.4;
          }
        } else if (w.m === 'salto') {
          w.vy -= 13 * dt;
          w.y += w.vy * dt;
          ty = w.y;
          sp = 7;
          if (w.vy < 0 && w.y < 0.2) {
            w.y = 0.2;
            w.m = 'cansa';
            w.mt = 2.4 - S.hab * 0.6;
          }
        } else if (w.m === 'cansa') {
          ty = 0.25;
          sp = 3.4; // cansada: dá para se afastar andando
          w.yaw += clamp(a, -1, 1) * dt * 1.5;
          if (w.mt < 0) {
            w.m = '';
            w.mt = rnd(4.5, 7) - S.hab * 1.5;
          }
        } else {
          ty = -2.6;
          sp = 9.8;
          w.yaw += clamp(a, -1, 1) * dt * 2.6;
          // perto do carrinho ela não ataca: quem escolta não pode sair do lugar
          const c = carrinho(),
            guarda = F && c && !c.pts[0].done && Math.hypot(F.x - c.pts[0].x, F.z - c.pts[0].z) < 6.5;
          if (F && !F.hid && !guarda && w.mt < 0 && fd < 6 && !fora) {
            w.m = 'aviso';
            w.mt = 0.85;
            w.x = F.x + F.vx * 0.55;
            w.z = F.z + F.vz * 0.55;
            w.hist.length = 0;
          }
        }
        if (casa(w.x, w.z, 1.2)) {
          ty = -3.2;
          if (w.m === 'aviso') w.m = '';
        }
      }
      if (w.m !== 'salto' || w.ride || w.stun > 0 || w.rod) w.y += (ty - w.y) * Math.min(1, dt * 3.2);
      const vx = -Math.sin(w.yaw) * sp * dt,
        vz = -Math.cos(w.yaw) * sp * dt,
        L = W.hx - 3,
        nx = clamp(w.x + vx, -L, L),
        nz = clamp(w.z + vz, -L, L);
      // montada: só casas e muralhas param a minhoca, e ela desliza pela parede. Caixas e barris ela atropela.
      if (w.ride) {
        if (!casa(nx, w.z, 1.3) || casa(w.x, w.z, 1.3)) w.x = nx;
        if (!casa(w.x, nz, 1.3) || casa(w.x, w.z, 1.3)) w.z = nz;
        for (const b of W.breaks) if (!b.dead && Math.hypot(b.x - w.x, b.z - w.z) < 2.6) hurtB(b, 4e3);
        if (!w.rod) ariete(w, nx, nz, sp, dt);
      } else {
        w.x = nx;
        w.z = nz;
      }
      if (w.y > -0.9 && !(w.stun > 0)) atropela(w, w.g.userData.segs.slice(0, 7), 2.2, w.ride ? 210 : 70);
    }
    const h = w.hist;
    if (!h.length) h.push([w.x, w.y, w.z, w.yaw]);
    for (let D; (D = Math.hypot(h[0][0] - w.x, h[0][2] - w.z)) > 0.35;) {
      const o = h[0],
        k = 0.34 / D;
      if (D > 12) {
        h.length = 0;
        h.push([w.x, w.y, w.z, w.yaw]);
        break;
      }
      h.unshift([o[0] + (w.x - o[0]) * k, o[1] + (w.y - o[1]) * k, o[2] + (w.z - o[2]) * k, w.yaw]);
      if (h.length > 60) h.pop();
    }
    w.g.userData.segs.forEach((s, j) => {
      const q = h[Math.min(h.length - 1, j * 4)];
      if (j === 0) s.position.set(w.x, w.y, w.z);
      else s.position.set(q[0], q[1], q[2]);
      const p = h[Math.min(h.length - 1, Math.max(0, j * 4 - 3))];
      s.rotation.set(j === 0 ? clamp((w.y - (h[4]?.[1] ?? w.y)) * 0.4, -0.7, 0.7) : 0, j === 0 ? w.yaw : q[3], 0);
      s.visible = s.position.y > -2.2;
    });
    if (time > (w.fx || 0) && w.y < 0.8) {
      w.fx = time + 0.07;
      const d = Math.hypot(w.x - P.x, w.z - P.z);
      if (d < 60)
        burst(w.x + rnd(-1, 1), 0.2, w.z + rnd(-1, 1), '#e9bd72', w.y > -1.4 ? 4 : 1, w.y > -1.4 ? 4 : 1.6, 0.22);
    }
    // círculo de aviso onde ela vai sair
    const avisa = w.m === 'aviso' && !w.ride && !(w.stun > 0);
    if (avisa && !w.anel) {
      w.anel = new T3.Mesh(G.disc, glow('#ff5a3c', 0.42));
      w.anel.rotation.x = -Math.PI / 2;
      W.g.add(w.anel);
      snd.tone(90, 200, 0.6, 0.2, 'sawtooth');
      if (Math.hypot(w.x - P.x, w.z - P.z) < 12) P.shake = Math.max(P.shake || 0, 0.35);
    }
    if (w.anel) {
      w.anel.visible = avisa;
      w.anel.position.set(w.x, 0.08, w.z);
      w.anel.scale.setScalar(2.7 + Math.sin(time * 18) * 0.15);
      if (!avisa) {
        w.anel.removeFromParent();
        w.anel = null;
      }
    }
    if (
      mode === 'play' &&
      P.ride == null &&
      w.cd < 0 &&
      w.y > -0.8 &&
      P.y < 2.6 &&
      w.g.userData.segs
        .slice(0, 7)
        .some(s => s.position.y > -0.9 && Math.hypot(s.position.x - P.x, s.position.z - P.z) < 1.9) &&
      w.ride === '' &&
      !(w.stun > 0)
    ) {
      w.cd = 3;
      hurtP((Math.hypot(w.x - P.x, w.z - P.z) < 2.6 ? 25 : 15) + run.n, w.x, w.z, 'minhoca');
      P.vy = 8;
      P.gr = false;
    }
  });
  if (P.ride != null) {
    const w = W.worms[P.ride];
    if (!w || w.fim || P.down) rideOff();
  }
}
