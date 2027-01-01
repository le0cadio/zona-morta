const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

const monta = () =>
  roda(() => {
    phase(17, false, { seed: 5 });
    for (const e of E) e.gone = true;
    P.inv = 1e9;
    step(0.05);
    const i = W.worms.findIndex(w => w.tipo === 'dragonete'),
      w = W.worms[i],
      q = spot(W, 0, 0, 5);
    w.x = w.home[0] = P.x = q[0];
    w.z = w.home[1] = P.z = q[1];
    w.stun = 5;
    rideOn(i);
    domou();
    globalThis.w = w;
    globalThis.anda = (s, f) => {
      for (let t = 0; t < s; t += 0.05) {
        f?.();
        P.inv = 9;
        step(0.05);
      }
    };
  });

test('pular voa, sem pular ele plana devagar e pousa, e continua montado', () => {
  monta();
  const r = roda(() => {
    K.Space = true;
    anda(2);
    K.Space = false;
    const alto = w.y;
    anda(0.6);
    const topo = w.y;
    K.KeyW = true;
    const x = w.x,
      z = w.z;
    anda(1);
    const longe = Math.hypot(w.x - x, w.z - z),
      cai = topo - w.y;
    K.KeyW = false;
    anda(15);
    return [alto > 6, cai > 0 && cai < 3.5, longe > 6, w.y < 3, P.ride != null, Math.abs(P.y - w.y) < 2.5];
  });
  assert.deepEqual(r, [true, true, true, true, true, true]);
});

test('há um teto de voo, e mergulhar desce bem mais rápido que planar', () => {
  monta();
  const r = roda(() => {
    K.Space = true;
    anda(8);
    K.Space = false;
    const teto = w.y;
    K.KeyC = true;
    anda(1);
    K.KeyC = false;
    return [teto <= VOO_TETO && teto > 12, teto - w.y > 6];
  });
  assert.deepEqual(r, [true, true]);
});

test('voando em todas as direções, não sai do mapa nem fica preso em parede', () => {
  monta();
  const r = roda(() => {
    const ruins = [];
    for (let k = 0; k < 24; k++) {
      P.yaw = k * 1.9;
      K.KeyW = true;
      K.Space = k % 3 === 0;
      K.KeyC = k % 3 === 2;
      anda(2.5);
      if (Math.abs(w.x) > W.hx - 1.9 || Math.abs(w.z) > W.hz || w.y < 0 || w.y > VOO_TETO || !isFinite(w.x + w.y + w.z))
        ruins.push([k, w.x, w.y, w.z]);
      if (hits(W, w.x, w.y + 0.3, w.z, 0.3, 1)) ruins.push(['dentro', k, w.x, w.y, w.z]);
    }
    K.KeyW = K.Space = K.KeyC = false;
    return ruins;
  });
  assert.deepEqual(r, []);
});

test('descer no alto: o jogador cai sem dano e o dragonete volta ao chão', () => {
  monta();
  const r = roda(() => {
    K.Space = true;
    anda(3);
    K.Space = false;
    const hp = P.hp;
    rideOff();
    anda(4);
    return [P.ride, P.hp === hp, P.y < 6, w.y < 0.1, w.ride];
  });
  assert.deepEqual(r, [null, true, true, true, '']);
});

test('os outros bichos não voam: pular continua descendo deles', () => {
  const r = roda(() => {
    phase(3, false, { seed: 5 });
    const i = W.worms.findIndex(w => w.tipo);
    W.worms[i].stun = 5;
    rideOn(i);
    domou();
    P.inv = 9;
    K.Space = true;
    step(0.05);
    K.Space = false;
    return [!!voador(W.worms[i]), P.ride];
  });
  assert.deepEqual(r, [false, null]);
});

test('existe calça amarela', () => {
  const r = roda(() =>
    Object.values(FITS).some(f => {
      const [r, g, b] = [1, 3, 5].map(i => parseInt(f[2].slice(i, i + 2), 16));
      return r > 230 && g > 180 && b < 90;
    }),
  );
  assert.equal(r, true);
});

test('o dragão chefe acerta quem voa parado, e quem voa em movimento escapa de parte', () => {
  const dano = (n, anda) => {
    monta();
    return roda(
      ([n, mexe]) => {
        run.b = 1;
        const c = bossIn(hspawn(BOSS3[n - 17], 0, 0));
        void c;
        const h = hurtP;
        let t = 0;
        hurtP = (d, x, z, s) => {
          if (s === boss.ty) t += d;
        };
        for (let i = 0; i < 800; i++) {
          if (boss.ks !== 'ronda') boss.kt = Math.min(boss.kt, 0.5);
          K.Space = w.y < 10;
          K.KeyW = mexe;
          if (mexe) P.yaw += 0.05;
          step(0.05);
        }
        K.Space = K.KeyW = false;
        hurtP = h;
        return Math.round(t);
      },
      [n, anda],
    );
  };
  for (const n of [17, 24]) {
    const p = dano(n, false),
      m = dano(n, true);
    console.log('# dano', n, p, m);
    assert.ok(p > 60, `parado ${p}`);
    assert.ok(m < p, `andando ${m}, parado ${p}`);
  }
});
