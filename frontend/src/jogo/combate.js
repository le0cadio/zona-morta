// ---------- combate ----------
function noise(x, z, r) {
  if (run && !run.arena) r *= Math.min(1, 0.62 + run.n * 0.07);
  for (const e of E)
    if (!e.dead && e.t && Math.hypot(e.x - x, e.z - z) < r) {
      if (r > 12 && e.fd > 0) acorda(e, 4);
      if (e.st === 'idle') {
        e.st = 'alert';
        e.alT = 9;
        e.lost = 5;
        e.inv = [x + rnd(-2, 2), z + rnd(-2, 2)];
        e.busca = null;
      } else if (!e.see) {
        e.inv = [x, z];
        e.busca = null;
      }
    }
}
let byM = false;
let expl = false;
const empurra = (e, x, z, f = 1, v = 0) => {
  const a = e.x - x,
    b = e.z - z,
    l = Math.hypot(a, b) || 1;
  e.hx = a / l;
  e.hz = b / l;
  e.hf = f;
  e.hv = v;
  const u = e.g.userData;
  u.fl = 1;
  u.fx = a / l;
  u.fz = b / l;
};
const hurtX = (...a) => {
  expl = true;
  hurtE(...a);
  expl = false;
};
function hurtE(e, d, head, boomed) {
  if (e.dead) return;
  if (e.ty === 'rival') return acertaRival(e, d, head);
  if ((e.ty === 'escudo' || e.ty === 'casco') && !expl) {
    // o casco é o escudo do avesso: protege as costas
    let a = Math.atan2(-(P.x - e.x), -(P.z - e.z)) - e.yaw + (e.ty === 'casco' ? Math.PI : 0);
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < (e.ty === 'casco' ? 1.3 : 0.85)) {
      d *= 0.1;
      head = false;
      snd.tone(1500, 700, 0.06, 0.06);
      burst(e.x, e.y + 1.2, e.z, '#ffe9a0', 4, 3, 0.06);
      if (time > (P.tipE || 0)) {
        P.tipE = time + 9;
        tip(
          e.ty === 'casco'
            ? 'O casco protege as costas. Atire de frente.'
            : 'O escudo segura os tiros. Dê a volta ou use explosivo.',
        );
      }
    }
  }
  if (e.ty === 'alvo') {
    e.dead = 0.01;
    tr.score += e.pts;
    tr.hit++;
    num(e, 0, false);
    marker();
    snd.play('hit');
    burst(e.x, 1.4, e.z, '#ff5a3c', 8, 3);
    return;
  }
  if (e.st === 'idle' && !boomed) d *= 1.5;
  if (e.ty === 'maquina' || e.arm > 0) {
    snd.tone(1800, 900, 0.05, 0.05);
    burst(e.x, e.y + 1.2 * e.s, e.z, '#ffe9a0', 4, 3, 0.07);
    if (time > (P.tipB || 0)) {
      P.tipB = time + 6;
      tip(e.arm > 0 ? 'Armadura intacta. Faça ele bater em uma casa.' : 'Não adianta atirar. Corra!');
    }
    return;
  }
  if (e.ty === 'colosso') {
    if (e.oculto) return;
    if (expl && e.ks === 'suga') net.guest() ? net.host({ t: 'bo' }) : colossoTonto(e);
    d = danoColosso(e, d, head);
  }
  if (ehTita(e)) {
    if (e.oculto) return;
    if (ehDragao(e)) {
      // montado, a mordida do bicho vale como golpe de perto
      const perto = byM || (P.ride != null && !expl && !noAr(e) && isM(gun().w.k));
      d = danoDragao(e, d, head, perto);
      if (!d) return dragaoBloqueia(e, perto);
    } else d = danoTita(e, d, head);
  }
  if (e.ty === 'yeti') d *= e.ks === 'tonto' ? 2 : e.ks === 'rola' ? 0.25 : 0.7;
  if (d < 5000) num(e, d, head);
  if (!expl) empurra(e, P.x, P.z, d > 70 ? 1.8 : 1, head ? 1.2 : 0);
  marker(head);
  snd.play(head ? 'head' : 'hit');
  burst(e.x, e.y + 1.2 * e.s, e.z, '#ffd9a0', 3, 2.5, 0.08);
  if (net.guest()) return net.host({ t: 'h', i: e.id, d: Math.round(d * 10) / 10, h: head ? 1 : 0, m: byM ? 1 : 0 });
  hitE(e, d, head, true, byM, '');
}
// só o dono do mundo decide vida e morte dos bots
function hitE(e, d, head, mine, m, by) {
  if (e.dead || e.ty === 'maquina' || e.arm > 0) return;
  e.hp -= d;
  acorda(e);
  if (
    e.t &&
    !e.fera &&
    !isBoss(e) &&
    e.ty !== 'pesado' &&
    e.ty !== 'escudo' &&
    !(e.dsh > 0) &&
    RND() < 0.25 + S.hab * 0.5
  ) {
    e.dsh = 0.26;
    e.str = RND() < 0.5 ? -1 : 1;
  }
  if (e.st !== 'fight') {
    e.st = 'alert';
    e.alT = 8;
    e.lost = 0;
  }
  if (e.hp <= 0) {
    net.cast({ t: 'k', i: e.id, h: head ? 1 : 0, m: m ? 1 : 0, by: mine ? net.me() : by });
    killE(e, head, mine, m);
    if (run && !run.arena && !isBoss(e) && !e.fera) {
      run.got++;
      checkBoss();
    }
  }
}
function killE(e, head, mine, m) {
  if (e.dead) return;
  e.dead = 0.01;
  snd.play('grunt');
  e.bar.visible = false;
  if (mine) {
    quest('bot');
    ct('bot');
    sequencia();
    if (expl) ct('explosao');
    if (P.ride != null) ct('montado');
    if (m) {
      quest('faca');
      ct('faca');
    }
    if (head) {
      quest('cabeca');
      ct('cabeca');
    }
    run.kills++;
    if (vant('sede') && !P.down) P.hp = Math.min(maxHp(), P.hp + 4 * vant('sede'));
  }
  if (MORTOS.has(e.ty) && mine) ct('infectado');
  if (e.ty === 'inchado') estouraInchado(e);
  if (run.modo === 'colapso' && run.bt != null) run.bt = Math.min(260, run.bt + 5);
  if (BOSS2.includes(e.ty)) {
    S.ch2 = [...new Set([...S.ch2, e.ty])];
    ct('chefes2', S.ch2.length, 1);
  }
  if (isBoss(e)) {
    quest('chefe');
    ct('chefe');
    if (e.ty !== 'chefe') ct(e.ty);
  }
  drop(
    'silver',
    Math.round((evento('tesouro') ? 2 : 1) * (e.ref ? 0.35 : 1) * e.t.sv * (1 + 0.04 * (run.n - 1)) * rnd(0.8, 1.2)),
    e.x,
    e.z,
  );
  if (e.ty === 'capitao' || e.ty === 'guardiao') {
    const j = (W.objs || []).findIndex(o => o.k === e.ty && o.got < o.need);
    if (j >= 0) objHit(j, 0, true);
  }
  if (e.fera) {
    if (RND() < 0.12) drop('pot', 1, e.x, e.z);
    return;
  }
  if (!isBoss(e)) {
    if (RND() * 100 < DROP.municao * (P.guns.some(q => !isM(q.w.k) && q.am + q.res > 14) ? 1 : 2.6))
      drop('ammo', 0, e.x, e.z);
    const q = RND();
    if (q < (S.hab < 0.25 && P.hp < 45 ? 0.16 : 0.035)) drop('pot', 1, e.x, e.z);
    else if (q < (S.hab < 0.25 ? 0.2 : 0.075)) drop('vest', 0, e.x, e.z);
    else if (q < 0.26) drop('mat', 'suc', e.x, e.z);
    else if (q < 0.29) drop('mat', 'mol', e.x, e.z);
    if (RND() * 100 < DROP.armaBot) {
      const w = rollWeapon();
      if (w) drop('weapon', w, e.x, e.z);
    }
    return;
  }
  boss = null;
  drop('weapon', rollBoss(), e.x, e.z);
  drop('mat', 'nuc', e.x, e.z);
  drop('mat', 'mol', e.x, e.z);
  toast('Chefe eliminado');
  if (run.arena) return;
  if (e.ty === 'colosso') toast('Verme abatido');
  drop('gold', 10 + run.n * 2, e.x, e.z);
  burst(e.x, 2, e.z, '#ffc72e', 30, 8, 0.2);
  // o último chefe do mundo 1 não abre portal: abre o chão
  if (run.n === FASES_M && (!S.viu || run.coop)) return fimMundo1();
  openExit();
  tip(
    ehPortal3(run.n)
      ? 'Um portal para o mundo dos dragões se abriu. Entre quando quiser.'
      : 'Entre no portal de extração quando quiser. Ainda há baús para abrir.',
  );
}
function openExit() {
  const c = W.kind === 'sub' ? [W.boss[0], -W.hz + 9] : W.boss;
  extract = { x: c[0], z: c[1] };
  if (run && !run.arena && ehPortal3(run.n)) {
    portal(W, c[0], c[1], '#ffb02e', 'Mundo 3', 'A terra dos dragões');
    rugido(0.7);
  } else portal(W, c[0], c[1], '#ff6a3d', 'Extração');
}
// O jogo mede como você está indo (0 a 1) e ajusta pontaria, reação e dano dos inimigos
const ajusta = v => {
  S.hab = clamp((S.hab ?? 0.35) + v, 0, 1);
};
function mede(dt) {
  run.dur = (run.dur || 0) + dt;
  run.md = (run.md || 0) + dt;
  if (run.md < 15) return;
  run.md = 0;
  const k = run.kills - (run.mk || 0);
  run.mk = run.kills;
  if (k >= 3 && P.hp > maxHp() * 0.6) ajusta(0.006);
  else if (P.hp < maxHp() * 0.3) ajusta(-0.012);
}
const meuDano = w => wDmg(w) * (1 + 0.12 * vant('dano'));
function hurtP(d, x, z, src) {
  if (P.inv > 0 || P.down || mode !== 'play') return;
  if (run.duelo) return tiraVida(d * DU_FORCA, x, z);
  run.dano = 1;
  d *= (0.3 + 0.98 * S.hab) * (run.n < 2 ? 0.95 : run.n < 3 ? 1.3 : 1) * (1 - 0.12 * vant('pele'));
  if (P.vest > 0) {
    const a = Math.min(P.vest, d);
    P.vest -= a;
    d -= a;
    if (P.vest <= 0) tip('Colete destruído');
  }
  P.hp -= d;
  anotaDor(src, d);
  P.hurtT = 0;
  snd.play('hurt');
  $('vig').style.opacity = Math.min(1, 0.35 + d / 40);
  const a = Math.atan2(-(x - P.x), -(z - P.z)) - P.yaw;
  $('dir').style.transform = `rotate(${-a}rad)`;
  $('dir').style.opacity = 1;
  if (P.hp <= 0) {
    P.hp = 0;
    die();
  }
}
function rayE(ox, oy, oz, d, max) {
  let b = max,
    hit = null,
    head = false;
  for (const e of E) {
    if (e.dead || e.oculto) continue;
    if (e.ty === 'colosso') {
      const q = raioColosso(e, ox, oy, oz, d, b);
      if (q.i >= 0) {
        b = q.t;
        hit = e;
        head = q.i === 0;
      }
      continue;
    }
    if (e.hb) {
      const q = raioEsferas(e, ox, oy, oz, d, b);
      if (q.h >= 0) {
        b = q.t;
        hit = e;
        head = q.h === 1;
      }
      continue;
    }
    const rx = e.x - ox,
      rz = e.z - oz;
    if (e.ty === 'alvo') {
      const t = (e.z - oz) / d.z;
      if (t > 0 && t < b && Math.hypot(ox + d.x * t - e.x, oy + d.y * t - 1.45 * e.s) < 0.62 * e.s) {
        b = t;
        hit = e;
        head = false;
      }
      continue;
    }
    const hy = e.y + (1.66 + (e.cab ? 0.2 : 0)) * e.s,
      hr = 0.3 * e.s * (e.cab || 1),
      ty = hy - oy,
      tc = rx * d.x + ty * d.y + rz * d.z;
    if (tc > 0) {
      const q = rx * rx + ty * ty + rz * rz - tc * tc;
      if (q < hr * hr) {
        const t = tc - Math.sqrt(hr * hr - q);
        if (t < b) {
          b = t;
          hit = e;
          head = true;
        }
      }
    }
    const l = d.x * d.x + d.z * d.z;
    if (l > 1e-6) {
      const m = (rx * d.x + rz * d.z) / l,
        q = (ox + d.x * m - e.x) ** 2 + (oz + d.z * m - e.z) ** 2,
        r = 0.42 * e.s;
      if (q < r * r) {
        const t = m - Math.sqrt((r * r - q) / l),
          y = oy + d.y * t;
        if (t > 0 && t < b && y > e.y && y < e.y + 1.45 * e.s) {
          b = t;
          hit = e;
          head = false;
        }
      }
    }
  }
  return { t: b, e: hit, head };
}
const eye = () => P.y + P.ey;
const vdir = (yaw, p) => new T3.Vector3(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p));
function assist(cone, rng) {
  let best = null,
    ba = cone;
  for (const e of E) {
    if (e.dead || e.oculto) continue;
    const dx = e.x - P.x,
      dz = e.z - P.z,
      d = Math.hypot(dx, dz);
    if (d > rng) continue;
    let a = Math.atan2(-dx, -dz) - P.yaw;
    a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (a < ba) {
      const y = e.y + (e.ty === 'colosso' ? 0 : e.ty === 'alvo' ? 1.45 : 1.15) * e.s - eye(),
        l = Math.hypot(dx, y, dz);
      if (ray(W, P.x, eye(), P.z, dx / l, y / l, dz / l, l - 0.4).hit) continue;
      ba = a;
      best = new T3.Vector3(dx / l, y / l, dz / l);
    }
  }
  return best;
}
function aimDir(rng) {
  // direção do tiro conforme a câmera
  const v = vdir(P.yaw, P.pitch);
  if (S.cam === 2) {
    const e = P.tgt;
    if (e && !e.dead) {
      const x = e.x - P.x,
        y = e.y + (e.ty === 'colosso' ? 0 : e.ty === 'alvo' ? 1.45 : 1.1) * e.s - eye(),
        z = e.z - P.z,
        l = Math.hypot(x, y, z) || 1;
      return new T3.Vector3(x / l, y / l, z / l);
    }
    return vdir(P.face, 0);
  }
  if (touch) {
    const a = assist(0.075, rng);
    if (a && Math.abs(Math.asin(a.y) - P.pitch) < 0.16) return a;
  }
  if (S.cam === 1 && !scoped()) {
    const c = cam.position,
      sk = Math.max(0, (P.x - c.x) * v.x + (eye() - c.y) * v.y + (P.z - c.z) * v.z);
    const ox = c.x + v.x * sk,
      oy = c.y + v.y * sk,
      oz = c.z + v.z * sk;
    const t = Math.min(ray(W, ox, oy, oz, v.x, v.y, v.z, rng).t, rayE(ox, oy, oz, v, rng).t);
    return new T3.Vector3(ox + v.x * t - P.x, oy + v.y * t - eye(), oz + v.z * t - P.z).normalize();
  }
  return v;
}
function autoT() {
  P.tgt = null;
  if (S.cam !== 2 || mode === 'lobby') return;
  const d0 = WEAP[gun().w.k],
    R0 = d0.melee ? 6 : Math.min(d0.range, 27);
  let b = 1e9;
  for (const e of E) {
    if (e.dead || e.oculto) continue;
    const dx = e.x - P.x,
      dz = e.z - P.z,
      d = Math.hypot(dx, dz);
    if (d > R0) continue;
    const sc = d - (e === P.lt ? 2.5 : 0) - (e.st === 'fight' ? 2 : 0);
    if (sc >= b) continue;
    const y = e.y + (e.ty === 'colosso' ? 0 : 1.2 * e.s) - eye(),
      l = Math.hypot(dx, y, dz) || 1;
    if (ray(W, P.x, eye(), P.z, dx / l, y / l, dz / l, l - 0.4).hit) continue;
    b = sc;
    P.tgt = e;
  }
  P.lt = P.tgt;
}
function fire(fresh) {
  const g = gun(),
    d = WEAP[g.w.k];
  if (P.cd > 0 || P.rel > 0 || P.down || P.rodeo > 0) return;
  if (P.drag) {
    if (fresh) tip('Solte seu amigo para atirar');
    return;
  }
  if (!d.auto && !fresh && !d.melee) return;
  if (d.melee) {
    P.cd = d.rate;
    P.swing = 1;
    P.gol = (P.gol || 0) + 1;
    snd.play('machado');
    let v = aimDir(6);
    if (S.cam !== 2) {
      const a = assist(0.5, 4.6);
      if (a) v = a;
    }
    let any = false,
      near = E.find(
        e => !e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 4.4 && (e.x - P.x) * v.x + (e.z - P.z) * v.z > 0,
      );
    if (near && Math.hypot(near.x - P.x, near.z - P.z) > 1.5) {
      P.vx += v.x * 13;
      P.vz += v.z * 13;
    }
    for (const e of E) {
      if (e.dead || e.oculto) continue;
      if (e.ty === 'colosso') {
        const q = gomoPerto(e, P.x, P.y + 1.1, P.z);
        if (q && q.d < d.melee) {
          byM = true;
          hurtE(e, meuDano(g.w), q.i === 0);
          byM = false;
          any = true;
        }
        continue;
      }
      if (ehTita(e)) {
        if (distEsferas(e, P.x, P.y + 1.2, P.z) < d.melee) {
          byM = true;
          hurtE(e, meuDano(g.w), false);
          byM = false;
          any = true;
        }
        continue;
      }
      const dx = e.x - P.x,
        dz = e.z - P.z,
        l = Math.hypot(dx, dz);
      if (l < d.melee + e.r + 0.3 && (l < 0.8 || (dx * v.x + dz * v.z) / l > 0.5) && Math.abs(e.y - P.y) < 1.6) {
        if (d.push && e.t && e.ty !== 'chefe') move(e, (dx / (l || 1)) * d.push, (dz / (l || 1)) * d.push, e.r, 1.7);
        byM = true;
        const sil = e.t && e.st === 'idle' && !isBoss(e);
        if (sil) {
          ct('furtivo');
          feed('Golpe furtivo', '#c9b8ff');
        }
        hurtE(e, sil ? 1e5 : meuDano(g.w));
        byM = false;
        any = true;
      }
    }
    if (any) {
      P.treme = Math.min(1, (P.treme || 0) + 0.45);
      P.para = d.rate > 0.5 ? 0.07 : 0.035;
    }
    (W.worms || []).forEach((w, i) => {
      if (
        !w.ride &&
        w.y > -1 &&
        w.g.userData.segs
          .slice(0, 8)
          .some(s => s.position.y > -0.9 && Math.hypot(s.position.x - P.x, s.position.z - P.z) < d.melee + 1.3)
      ) {
        wormShot(i, meuDano(g.w));
        any = true;
      }
    });
    if (!any) {
      const h = ray(W, P.x, eye(), P.z, v.x, v.y, v.z, d.melee);
      if (h.hit) {
        if (h.hit.hp) hurtB(h.hit, 60);
        burst(P.x + v.x * h.t, eye() + v.y * h.t, P.z + v.z * h.t, '#d8c8a8', 4, 2);
      }
    }
    return;
  }
  if (g.am <= 0) {
    snd.play('empty');
    P.cd = 0.3;
    if (g.res > 0) reload();
    else empty(g);
    return;
  }
  g.am--;
  P.cd = d.rate;
  snd.play(g.w.k);
  if (tr) tr.shot++;
  const base = aimDir(d.range),
    sp = d.spread * (P.cr ? 0.5 : 1) * (inp.aim ? 0.5 : 1) * (Math.hypot(P.vx, P.vz) > 4 ? 1.8 : 1) + P.rec * 0.02;
  P.rec = Math.min(1, P.rec + 0.22);
  P.pitch = clamp(P.pitch + d.kick * (P.cr ? 0.6 : 1), -1.4, 1.4);
  P.yaw += rnd(-d.kick, d.kick) * 0.35;
  P.kick = 1;
  const mx = P.x + Math.cos(P.face) * 0.22 + base.x * 0.8,
    mz = P.z - Math.sin(P.face) * 0.22 + base.z * 0.8,
    my = eye() - 0.22 + base.y * 0.8;
  noise(P.x, P.z, d.noise);
  if (d.noise > 5 && !d.thr) {
    for (let i = 0; i < (d.pel ? 4 : 2); i++)
      flama(
        mx + base.x * 0.2 * i,
        my + base.y * 0.2 * i,
        mz + base.z * 0.2 * i,
        (d.pel || d.aoe ? 0.4 : 0.2) * (1 - i * 0.15),
        2,
        base.x * 3,
        base.z * 3,
        base.y * 3,
      );
    clarao(mx, my, mz, d.pel ? 1.4 : 0.9);
    if (!d.aoe) casca();
  }
  P.treme = Math.min(1, (P.treme || 0) + d.kick * 9);
  if (d.thr) {
    P.swing = 1;
    const t = S.cam === 2 ? P.tgt : null,
      o = [P.x + base.x * 0.5, eye() + 0.1, P.z + base.z * 0.5];
    let vx = base.x * 17,
      vy = base.y * 17 + 4.5,
      vz = base.z * 17;
    if (t) {
      const q = Math.max(0.35, Math.hypot(t.x - o[0], t.z - o[2]) / 16);
      vx = (t.x - o[0]) / q;
      vz = (t.z - o[2]) / q;
      vy = (0.5 - o[1]) / q + 8 * q;
    }
    const m = buildGun('dinamite', g.w.r);
    scene.add(m);
    shots.push({ m, x: o[0], y: o[1], z: o[2], vx, vy, vz, g: 16, l: 4, mine: true, dmg: meuDano(g.w), aoe: d.aoe });
    net.cast({ t: 'q', g: 16, a: o.map(R2), v: [vx, vy, vz].map(R2), r: d.aoe });
  } else if (d.aoe) {
    const m = new T3.Group();
    part(m, G.cyl, '#5d7046', 0, 0, 0, 0.16, 0.6, 0.16, [Math.PI / 2, 0, 0]);
    part(m, G.cone, '#c5372c', 0, 0, 0.4, 0.2, 0.25, 0.2, [Math.PI / 2, 0, 0]);
    m.position.set(P.x + base.x * 0.6, eye() - 0.1, P.z + base.z * 0.6);
    m.lookAt(P.x + base.x * 9, eye() + base.y * 9, P.z + base.z * 9);
    scene.add(m);
    shots.push({
      m,
      x: P.x + base.x * 0.6,
      y: eye() - 0.1,
      z: P.z + base.z * 0.6,
      vx: base.x * 34,
      vy: base.y * 34,
      vz: base.z * 34,
      l: 3,
      mine: true,
      dmg: meuDano(g.w),
      aoe: d.aoe,
    });
    net.cast({
      t: 'q',
      g: 0,
      a: [P.x, eye() - 0.1, P.z].map(R2),
      v: [base.x * 34, base.y * 34, base.z * 34].map(R2),
      r: d.aoe,
    });
  } else {
    const acc = new Map(),
      ws = {};
    for (let i = 0; i < (d.pel || 1); i++) {
      const v = base.clone();
      v.x += rnd(-sp, sp);
      v.y += rnd(-sp, sp);
      v.z += rnd(-sp, sp);
      v.normalize();
      const b = ray(W, P.x, eye(), P.z, v.x, v.y, v.z, d.range),
        h = rayE(P.x, eye(), P.z, v, b.t),
        wm = W.worms ? rayWorm(P.x, eye(), P.z, v, h.t) : null;
      if (wm && wm.i >= 0) {
        h.t = wm.t;
        h.e = null;
        b.hit = null;
        ws[wm.i] = (ws[wm.i] || 0) + meuDano(g.w) * (d.pel ? clamp(1.4 - h.t / d.range, 0.3, 1) : 1);
      }
      const x = P.x + v.x * h.t,
        y = eye() + v.y * h.t,
        z = P.z + v.z * h.t;
      trace(mx, my, mz, x, y, z, RAR[g.w.r].c);
      if (!i) net.cast({ t: 'f', k: g.w.k, a: [mx, my, mz].map(R2), b: [x, y, z].map(R2) });
      if (h.e) {
        const f = meuDano(g.w) * (h.head && !d.flat ? 2 : 1) * (d.pel ? clamp(1.4 - h.t / d.range, 0.3, 1) : 1),
          o = acc.get(h.e) || [0, false];
        o[0] += f;
        o[1] = o[1] || h.head;
        acc.set(h.e, o);
      } else if (b.hit) {
        if (b.hit.hp) hurtB(b.hit, meuDano(g.w));
        burst(x, y, z, b.hit.ground ? W.bm.ground || '#d9c08a' : '#e8dcc4', 3, 2, 0.07);
      }
    }
    for (const [e, o] of acc) hurtE(e, o[0], o[1], d.flat);
    for (const i in ws) wormShot(+i, ws[i]);
  }
  if (g.am <= 0) {
    if (g.res > 0) setTimeout(reload, 180);
    else setTimeout(() => empty(g), 260);
  }
}
function reload() {
  const g = gun(),
    d = WEAP[g.w.k];
  if (P.rel > 0 || d.melee || g.am >= d.mag) return;
  if (g.res <= 0) {
    tip('Sem balas para recarregar. Elimine bots de perto.');
    return;
  }
  P.rel = P.relM = d.rel * (1 - 0.2 * vant('recarga'));
  snd.play('reload');
}
function swap(i) {
  const n = P.guns.length;
  i = (i + n) % n;
  if (i === P.gi) return;
  P.gi = i;
  P.rel = 0;
  P.cd = 0.25;
  P.trT = 1;
  if (me) me.userData.tr = 1;
  vmKey = '';
  hud();
}
function usePot() {
  if (mode !== 'play') return;
  if (run.duelo) return tip('No duelo não vale poção');
  if (P.hp >= maxHp()) return tip('Vida cheia');
  if (S.pots < 1) return tip('Sem poções de vida. Compre na loja.');
  S.pots--;
  P.hp = Math.min(maxHp(), P.hp + 60);
  snd.play('heal');
  burst(P.x, P.y + 1, P.z, '#ff6a7a', 14, 2.4);
  feed('+60 de vida', '#ff9aa6');
  $('hpb').style.width = (P.hp / maxHp()) * 100 + '%';
  $('hpt').textContent = Math.ceil(P.hp);
  const h = $('heal');
  h.className = '';
  void h.offsetWidth;
  h.className = 'on';
  store.save();
  hud();
}
function eat() {
  if (mode !== 'play') return;
  if (run.duelo) return tip('No duelo não vale comida');
  if (S.cesta < 1) return tip('Cesta vazia. Pesque no píer da ilha.');
  if (P.hp >= maxHp()) return tip('Vida cheia');
  S.cesta--;
  P.hp = Math.min(maxHp(), P.hp + 20);
  snd.play('heal');
  feed('Peixe: +20 de vida', '#ffc9a0');
  store.save();
  hud();
}
