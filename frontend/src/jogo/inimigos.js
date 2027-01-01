// alvo do bot: o jogador de pé mais próximo, com leve preferência pelo atual
function foe(e) {
  let b = P,
    bd = P.down ? 1e9 : Math.hypot(P.x - e.x, P.z - e.z) * (e.T === P ? 0.8 : 1);
  if (run?.coop)
    for (const m of net.mates())
      if (!m.down) {
        const d = Math.hypot(m.x - e.x, m.z - e.z) * (e.T === m ? 0.8 : 1);
        if (d < bd) {
          bd = d;
          b = m;
        }
      }
  return b;
}
// bot no aparelho do convidado: só segue o que o dono do mundo manda
function updR(e, dt) {
  const n = e.n,
    ox = e.x,
    oz = e.z;
  if (n) {
    const k = 1 - Math.exp(-dt * 11);
    e.x += (n.x - e.x) * k;
    e.y += (n.y - e.y) * k;
    e.z += (n.z - e.z) * k;
    let a = n.w - e.yaw;
    e.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * k;
  }
  const d = Math.hypot(e.x - P.x, e.z - P.z);
  e.g.visible = d < scene.fog.far;
  e.mv += (Math.hypot(e.x - ox, e.z - oz) / Math.max(dt, 0.001) - e.mv) * 0.2;
  e.sw = Math.max(0, e.sw - dt * 3.5);
  e.g.position.set(e.x, e.y, e.z);
  e.g.rotation.set(0, e.yaw, 0);
  if (e.g.userData.spec === 5) return colossoRemoto(e, dt);
  if (e.g.userData.spec && e.g.userData.spec !== 3) animSpec(e, dt);
  else if (e.st === 'idle' && dancavel(e) && (evento('festa') || dancarino(e)))
    botDanca(e, dancarino(e)?.i ?? e.id % 8, dt);
  else if (e.g.visible) andaE(e, dt, false);
  barE(e, d);
}
function barE(e, d) {
  const f = e.hp / e.mh;
  e.bar.visible = f < 1 && d < 45 && !isBoss(e);
  if (e.bar.visible) {
    e.bar.position.set(e.x, e.y + 2.2 * e.s, e.z);
    e.bar.quaternion.copy(cam.quaternion);
    e.b2.scale.x = Math.max(0.01, f);
    e.b2.position.x = (f - 1) / 2;
  }
}
// ponto perto do bot que o jogador não enxerga
function cobertura(e, T) {
  for (let i = 0; i < 9; i++) {
    const q = spot(W, e.x, e.z, 8),
      dx = q[0] - T.x,
      dz = q[1] - T.z,
      l = Math.hypot(dx, dz);
    if (l < 6 || Math.hypot(q[0] - e.x, q[1] - e.z) < 1.5) continue;
    if (ray(W, T.x, T.y + 1.4, T.z, dx / l, -0.75 / l, dz / l, l - 0.3).hit) return q;
  }
  return null;
}
// granada em arco, com tempo para fugir
function egran(e) {
  const T = e.T || P,
    o = [e.x, e.y + 1.6, e.z],
    q = clamp(Math.hypot(T.x - e.x, T.z - e.z) / 13, 0.7, 1.7),
    er = 1.8 - S.hab,
    v = [
      (T.x + T.vx * q * S.hab * 0.7 + rnd(-er, er) - o[0]) / q,
      (0.2 + T.y - o[1]) / q + 8 * q,
      (T.z + T.vz * q * S.hab * 0.7 + rnd(-er, er) - o[2]) / q,
    ],
    m = buildGun('dinamite', 2);
  scene.add(m);
  m.position.set(...o);
  const D = e.dm * 3.2;
  shots.push({ m, x: o[0], y: o[1], z: o[2], vx: v[0], vy: v[1], vz: v[2], g: 16, l: 4, dmg: D, aoe: 4, src: e.ty });
  net.cast({ t: 'es', a: o.map(R2), v: v.map(R2), d: R2(D), r: 4, g: 16, s: e.ty });
  snd.play('jump');
  e.sw = 1;
}
let avisos = [],
  avT = null;
function alerta(e) {
  if (!avT) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    x.font = '700 58px sans-serif';
    x.textAlign = 'center';
    x.lineWidth = 9;
    x.strokeStyle = '#2b0d03';
    x.strokeText('!', 32, 52);
    x.fillStyle = '#ffd34a';
    x.fillText('!', 32, 52);
    avT = new T3.CanvasTexture(c);
  }
  if (avisos.length > 7 || Math.hypot(e.x - P.x, e.z - P.z) > 38) return;
  const s = new T3.Sprite(new T3.SpriteMaterial({ map: avT, depthTest: false, transparent: true }));
  scene.add(s);
  avisos.push({ s, e, t: 0.9 });
}
function updAvisos(dt) {
  for (const a of avisos) {
    a.t -= dt;
    const k = 1 - a.t / 0.9,
      p = k < 0.2 ? (k / 0.2) * 1.35 : Math.max(1, 1.35 - (k - 0.2) * 2);
    a.s.position.set(a.e.x, a.e.y + 2.35 * (a.e.s || 1.2) + Math.sin(Math.min(1, k * 3) * Math.PI) * 0.18, a.e.z);
    a.s.scale.setScalar(0.75 * p);
    a.s.material.opacity = Math.min(1, a.t * 4);
    if (a.t <= 0 || a.e.dead) {
      scene.remove(a.s);
      a.s.material.dispose();
      a.t = 0;
    }
  }
  avisos = avisos.filter(a => a.t > 0);
}
const andaE = (e, dt, ar) => {
  const u = e.g.userData;
  u.kick = Math.max(0, (u.kick || 0) - dt * 8);
  if (u.hand) u.hand.visible = true;
  u.vig = e.st !== 'fight';
  u.hot = e.st === 'fight';
  u.golpe = e.ty === 'granadeiro' || !!u.zumbi;
  if (!(e.pav > 0)) pisca(e.g, (u.fl || 0) > 0.45);
  return e.g.userData.spec === 3 ? animFera(e.g, e.mv, dt, e.sw) : animChar(e.g, e.mv, dt, !!e.agc, 0, ar, e.sw);
};
function updE(e, dt) {
  if (e.ty === 'rival') return;
  if (e.ty === 'alvo') {
    if (e.dead) {
      e.dead += dt;
      e.g.rotation.x = -Math.min(1.5, e.dead * 9);
      if (e.dead > 0.5) e.gone = true;
    } else {
      e.life -= dt;
      e.x += e.vx * dt;
      if (Math.abs(e.x) > 12) e.vx *= -1;
      if (e.life < 0) e.gone = true;
    }
    e.g.position.set(e.x, 0, e.z);
    return;
  }
  if (e.dead) {
    e.dead += dt;
    if (e.ty === 'colosso') return morreColosso(e, dt);
    if (e.dead > 0.4 && !e.thud) {
      e.thud = 1;
      snd.play('fall');
      burst(e.x, e.y + 0.1, e.z, W.bm.ground || '#d9c08a', isBoss(e) ? 26 : 9, 2.4, 0.12);
    }
    // abatido no ar, o dragão despenca
    if (e.y > 0 && ehDragao(e)) e.y = Math.max(0, e.y - dt * 26 * e.dead);
    cai(e.g, e, e.dead);
    pisca(e.g, e.dead < 0.45);
    // some numa nuvem de blocos brancos
    if (e.dead > (isBoss(e) ? 1.9 : 1.15)) {
      e.gone = true;
      const q = e.g.position;
      burst(q.x, 0.4 + e.y, q.z, '#f4f7f8', isBoss(e) ? 40 : 14, 2.2, 0.24);
      snd.play('some');
    }
    return;
  }
  if (net.guest()) return updR(e, dt);
  const T = foe(e);
  e.T = T;
  if (e.ty === 'cavaleiro') return updKnight(e, dt, T);
  if (e.ty === 'maquina') return updMachine(e, dt, T);
  if (e.ty === 'yeti') return updYeti(e, dt, T);
  if (e.ty === 'colosso') return updColosso(e, dt, T);
  if (ehTita(e)) return updTita(e, dt, T);
  if (contagia(e, dt)) return;
  const dx = T.x - e.x,
    dz = T.z - e.z,
    d = Math.hypot(dx, dz),
    t = e.t;
  e.g.visible = Math.hypot(e.x - P.x, e.z - P.z) < Math.min(scene.fog.far, touch ? 72 : 110);
  if (e.st === 'idle' && d > 62) {
    e.bar.visible = false;
    if (!e.set) {
      e.set = 1;
      e.g.position.set(e.x, e.y, e.z);
      e.g.rotation.set(0, e.yaw, 0);
    }
    return;
  }
  e.tok = (e.tok || 0) - dt;
  e.sT -= dt;
  if (e.sT <= 0) {
    e.sT = 0.18;
    const rng =
      t.r *
      (W.st ? 0.45 : 1) *
      (run.modo === 'furtivo' ? 0.62 : 1) *
      (T.cr ? 0.5 : 1) *
      (T.hid && d > 3 ? 0 : 1) *
      (T.drag ? 1.35 : 1);
    let s = false;
    if (d < rng || (e.ty === 'chefe' && !T.hid)) {
      const y0 = e.y + 1.5 * e.s,
        y1 = T.y + (T.cr ? 0.75 : 1.4),
        l = Math.hypot(dx, y1 - y0, dz) || 1;
      let a = Math.atan2(-dx, -dz) - e.yaw;
      a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (
        (e.st === 'idle'
          ? a < (T.cr ? 0.8 : 1.05) || (d < 2.4 && !T.cr && Math.hypot(T.vx, T.vz) > 1)
          : a < 1.8 || d < 4) &&
        (!ray(W, e.x, y0, e.z, dx / l, (y1 - y0) / l, dz / l, l - 0.3).hit ||
          // de perto, um móvel no meio não esconde ninguém
          (d < 2.7 && Math.abs(T.y - e.y) < 1 && !paredeEntre(W, e.x, e.z, T.x, T.z)))
      )
        s = true;
    }
    // fase às cegas: só percebe quem faz barulho ou encosta
    if (
      s &&
      run.modo === 'cego' &&
      !(d < 3.4 || (d < 16 && !T.cr && Math.hypot(T.vx, T.vz) > 2.4) || (d < 26 && T.kick > 0))
    )
      s = false;
    e.see = s;
    if (s) {
      e.inv = [T.x, T.z];
      e.busca = null;
      e.aw += (evento('festa') ? 0.4 : 1) * 0.18 * (d < 9 ? 3 : 1.3) * (0.65 + S.hab);
      if (e.aw > (run.modo === 'furtivo' ? 0.75 : 0.55) && e.st !== 'fight') {
        e.st = 'fight';
        alarme(e);
        if (!isBoss(e) && !e.av) {
          e.av = 1;
          alerta(e);
        }
        e.cd = Math.max(e.cd, 0.8);
        for (const o of E)
          if (
            o !== e &&
            o.t &&
            !o.dead &&
            o.st === 'idle' &&
            Math.hypot(o.x - e.x, o.z - e.z) < (W.kind === 'sub' ? 8 : 15)
          ) {
            o.st = 'alert';
            o.alT = 6;
          }
      }
      e.lost = 0;
    } else e.aw = Math.max(0, e.aw - 0.05);
  }
  let vx = 0,
    vz = 0,
    sp = t.sp * (e.vel || 1) * (isBoss(e) ? 1 : 0.94 + S.hab * 0.16) * (e.furia > time ? 1.35 : 1),
    look = null;
  const melee = t.want < 2;
  if (!isBoss(e) && !e.fera) e.covC = (e.covC || 0) - dt;
  if (e.st === 'idle') {
    e.wT -= dt;
    if (e.wT < 0) {
      e.wT = rnd(2, 6);
      e.to = RND() < (evento('festa') ? 0.1 : 0.6) ? spot(W, e.home[0], e.home[1], 3.5) : null;
    }
    if (e.to) {
      const a = e.to[0] - e.x,
        b = e.to[1] - e.z,
        l = Math.hypot(a, b);
      if (l > 0.4) {
        vx = a / l;
        vz = b / l;
        sp = 1.3;
        look = Math.atan2(-a, -b);
      } else e.to = null;
    }
  } else {
    if (!e.see) {
      e.lost += dt;
      if (e.st === 'fight' && e.lost > 7) {
        e.st = 'alert';
        e.alT = 5;
      }
    }
    if (e.st === 'alert') {
      e.alT -= dt;
      if (e.alT < 0) e.st = 'idle';
    }
    const caca = e.see || e.lost < 4.5 || e.alT > 90 || run.arena || isBoss(e);
    if (e.cov) {
      const a = e.cov[0] - e.x,
        b = e.cov[1] - e.z,
        l = Math.hypot(a, b);
      e.cov[2] -= dt;
      if (l > 0.5 && !e.blk) {
        vx = a / l;
        vz = b / l;
        sp *= 1.25;
        look = Math.atan2(-a, -b);
      } else {
        e.agc = 1;
        look = Math.atan2(-dx, -dz);
      }
      if (e.cov[2] < 0 || (e.blk && l > 1.5) || d < 4) {
        e.cov = null;
        e.agc = 0;
        e.covC = rnd(4, 8);
      }
    } else if (!caca) {
      // perdeu o jogador: vasculha perto do último lugar visto ou ouvido
      e.bT2 = (e.bT2 || 0) - dt;
      if (!e.busca || e.bT2 < 0 || Math.hypot(e.busca[0] - e.x, e.busca[1] - e.z) < 0.7 || e.blk) {
        const c = e.inv || [e.x, e.z],
          lg = Math.hypot(c[0] - e.x, c[1] - e.z);
        e.busca = lg > 9 && !e.blk ? c : spot(W, c[0], c[1], 7);
        e.bT2 = lg > 9 ? 6 : rnd(2.5, 4.5);
      }
      const a = e.busca[0] - e.x,
        b = e.busca[1] - e.z,
        l = Math.hypot(a, b) || 1;
      vx = a / l;
      vz = b / l;
      sp *= 0.62;
      look = Math.atan2(-a, -b);
    } else if (!e.see || d > t.want * 1.25 || (melee && d > 1.6)) {
      const f =
        e.see && d < 2.2 && Math.abs(T.y - e.y) < 0.6
          ? [dx / d, dz / d]
          : (T.nav && (W.nav.d = T.nav), flowDir(W, e.x, e.z));
      if (f && d > 1.3) {
        vx = f[0];
        vz = f[1];
        // quem ataca de perto vem pelos lados; o espreitador foge do seu olhar
        if (melee && e.see && d > 3.2 && d < 22) {
          e.stT -= dt;
          if (e.stT < 0) {
            e.stT = rnd(1.2, 3);
            e.str = pick([-1, 1]);
          }
          let k = e.ty === 'espreitador' ? 0.9 : 0.5;
          if (e.ty === 'espreitador') {
            let a = Math.atan2(dx, dz) - (T === P ? P.yaw : T.yaw);
            a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
            if (a < 0.5 && d < 15) k = 2.4;
          }
          const p = (dz / d) * e.str * k,
            q = (-dx / d) * e.str * k,
            l = Math.hypot(vx + p, vz + q) || 1;
          if (free(W, e.x + (vx + p) / l, e.z + (vz + q) / l, 0.4)) {
            vx = (vx + p) / l;
            vz = (vz + q) / l;
          }
        }
      }
      look = e.see ? Math.atan2(-dx, -dz) : f ? Math.atan2(-vx, -vz) : null;
    } else {
      look = Math.atan2(-dx, -dz);
      e.stT -= dt;
      if (e.stT < 0) {
        e.stT = rnd(0.7, 2);
        e.str = pick([-1, 1, 0]);
      }
      if (!melee) {
        vx = (dz / d) * e.str * 0.6;
        vz = (-dx / d) * e.str * 0.6;
        if (d < t.want * 0.5) {
          vx -= (dx / d) * 0.7;
          vz -= (dz / d) * 0.7;
        }
        // ferido ou recarregando, procura proteção
        if (
          !isBoss(e) &&
          e.ty !== 'escudo' &&
          e.covC < 0 &&
          (e.hp < e.mh * 0.55 || (e.cd > 0.8 && RND() < dt * (0.2 + S.hab * 0.7)))
        ) {
          e.covC = 3;
          const c = cobertura(e, T);
          if (c) e.cov = [c[0], c[1], rnd(1.6, 3.2)];
        }
      }
    }
    if (e.dsh > 0) {
      e.dsh -= dt;
      vx += (dz / d) * e.str * 2.2;
      vz -= (dx / d) * e.str * 2.2;
    }
    // ataque
    e.cd -= dt;
    const proprio = MORTOS.has(e.ty) && poder2(e, dt, T, d);
    if (e.see && e.st === 'fight' && !proprio && !e.dead) {
      if (t.want < 2) {
        if ((e.fera || t.bote) && d < 6 && d > 2.4 && e.cd < 0 && e.gr) {
          e.vy = 4.6;
          e.bote = 0.42;
          e.cd = t.rate;
        }
        if (e.bote > 0) {
          e.bote -= dt;
          vx = (dx / d) * 1.9;
          vz = (dz / d) * 1.9;
          if (d < 1.7) {
            e.bote = 0;
            e.sw = 1;
            e.hitT = 0.05;
          }
        } else if (d < 2 && e.cd < 0 && Math.abs(T.y - e.y) < 1.5) {
          e.cd = t.rate * (1.35 - S.hab * 0.35);
          e.sw = 1;
          e.hitT = 0.34 - S.hab * 0.14;
        }
      } else if (e.cov && e.agc) {
      } else if (e.cd < 0 && !canShoot(e)) e.cd = rnd(0.3, 0.7);
      else if (e.cd < 0) {
        e.tok = 1.1;
        e.cd = t.rate * rnd(0.85, 1.3);
        if (e.ty === 'chefe') {
          e.rk--;
          e.stT = 0;
          if (RND() < 0.3 + S.hab * 0.3) {
            e.dsh = 0.4;
            e.str = pick([-1, 1]);
          }
          // 60%: passa a jogar dinamite e chama corredores. 30%: rajada maior, menos pausa e dois escudeiros
          if (e.fz > 1) e.cd *= 0.75;
          if (e.fz && Math.abs(e.rk) % 4 === 2) egran(e);
          else if (e.rk % 3 === 0) {
            eshoot(e, 17, 0.02, 3.4);
          } else {
            e.bu = t.burst + (e.fz > 1 ? 3 : 0);
            e.bT = 0;
          }
          if ((e.call || 0) < e.fz) {
            e.call = e.fz;
            tip('O chefe chamou reforços');
            for (let i = 0; i < 2; i++) {
              const q = spot(W, e.x, e.z, 4);
              hspawn(e.fz > 1 ? 'escudo' : 'corredor', q[0], q[1]).st = 'fight';
            }
          }
        } else if (e.ty === 'atirador') {
          e.bu = 0;
          e.lz = 1.5 - S.hab * 0.5;
        } else if (e.ty === 'granadeiro') egran(e);
        else if (t.pel) {
          for (let i = 0; i < t.pel; i++) eshoot(e, 18, 0.12);
        } else {
          e.bu = t.burst;
          e.bT = 0;
        }
      }
    }
    if (e.hitT > 0) {
      e.hitT -= dt;
      if (e.hitT <= 0 && d < 2.3) hitT(T, e, e.dm);
    }
    if (e.bu > 0) {
      e.bT -= dt;
      if (e.bT < 0) {
        e.bT = 0.13;
        e.bu--;
        if (e.see) eshoot(e, 21, 0.05);
      }
    }
    if (e.lz > 0) {
      e.lz -= dt;
      look = Math.atan2(-dx, -dz);
      vx = vz = 0;
      if (e.lz <= 0 && e.see) eshoot(e, 48, 0.012);
    }
  }
  if (look !== null) {
    let a = look - e.yaw;
    a = Math.atan2(Math.sin(a), Math.cos(a));
    e.yaw += a * Math.min(1, dt * 8);
  }
  e.blk = false;
  const ox = e.x,
    oz = e.z;
  for (const o of E)
    if (o !== e && !o.dead && o.t) {
      const a = e.x - o.x,
        b = e.z - o.z,
        l = Math.hypot(a, b);
      if (l < 0.9 && l > 0.01) {
        vx += (a / l) * 0.5;
        vz += (b / l) * 0.5;
      }
    }
  if (!isBoss(e))
    for (const f of allFoes()) {
      const a = e.x - f.x,
        b = e.z - f.z,
        l = Math.hypot(a, b),
        m = e.r + 0.42;
      if (l < m && Math.abs(e.y - f.y) < 1.6) {
        const k = ((m - l) * Math.min(1, dt * 14)) / (l || 1);
        move(e, (l ? a : 0.1) * k, (l ? b : 0.1) * k, e.r, 1.7);
      }
    }
  {
    // peso no corpo: acelera e freia em curva, sem trocar de direção de uma vez
    const k = 1 - Math.exp(-dt * (e.bote > 0 ? 30 : 7.5));
    e.ivx = (e.ivx || 0) + (vx * sp - (e.ivx || 0)) * k;
    e.ivz = (e.ivz || 0) + (vz * sp - (e.ivz || 0)) * k;
  }
  move(e, e.ivx * dt, e.ivz * dt, e.r, 1.7);
  fall(e, dt, e.r, 1.7);
  if (e.blk && e.st === 'idle') e.to = null;
  const v = Math.hypot(e.x - ox, e.z - oz) / Math.max(dt, 0.001);
  e.mv += (v - e.mv) * 0.2;
  e.sw = Math.max(0, e.sw - dt * 3.5);
  if (e.st !== 'idle' && !e.see && !e.agc && (vx || vz) && v < 0.3) {
    if ((e.pr = (e.pr || 0) + dt) > 2.5) {
      e.pr = 0;
      const q = spot(W, e.x, e.z, 3);
      e.x = q[0];
      e.z = q[1];
      e.busca = null;
    }
  } else e.pr = 0;
  e.g.position.set(e.x, e.y, e.z);
  e.g.rotation.set(0, e.yaw, 0);
  if (e.st === 'idle' && evento('festa') && e.mv < 0.3 && dancavel(e)) botDanca(e, e.id % 8, dt);
  else if (e.g.visible) andaE(e, dt, !e.gr);
  barE(e, Math.hypot(e.x - P.x, e.z - P.z));
}
