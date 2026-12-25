const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

// corre para a frente em chão livre e devolve o que aconteceu
const prepara = () => {
  vazia(1);
  P.inv = 1e9;
  W.solids = [];
  W.o = [];
  J.y = -1;
  J.run = true;
  passa(1);
};
const cena = f => {
  const { roda } = abre();
  roda(prepara);
  return roda(f);
};

test('correr e agachar desliza, mais rápido que a corrida, e levanta correndo', () => {
  const r = cena(() => {
    const corrida = Math.hypot(P.vx, P.vz);
    inp.crT = true;
    step(0.05);
    const v = Math.hypot(P.vx, P.vz),
      baixo = P.cr,
      dz = P.dz > 0;
    passa(1.2);
    return [dz, baixo, v > corrida + 1.5, P.dz > 0, P.cr, P.run];
  });
  assert.deepEqual(r, [true, true, true, false, false, true]);
});

test('correr, pular e agachar desliza quando o pé toca o chão', () => {
  const r = cena(() => {
    inp.jump = true;
    passa(0.15);
    inp.crT = true;
    step(0.05);
    const noAr = [P.gr, P.dz > 0];
    let n = 0;
    while (!P.gr && n++ < 60) step(0.05);
    step(0.05);
    return [...noAr, P.dz > 0];
  });
  assert.deepEqual(r, [false, false, true]);
});

test('andando ou parado, agachar só agacha', () => {
  const r = cena(() => {
    J.run = false;
    passa(0.6);
    inp.crT = true;
    passa(0.3);
    return [P.dz > 0, P.cr];
  });
  assert.deepEqual(r, [false, true]);
});

test('pular interrompe o deslize, e não dá para emendar um no outro', () => {
  const r = cena(() => {
    inp.crT = true;
    passa(0.2);
    inp.jump = true;
    step(0.05);
    const parou = !(P.dz > 0) && P.vy > 0;
    while (!P.gr) step(0.05);
    inp.crT = false;
    step(0.01);
    P.dzE = time + 1;
    inp.crT = true;
    step(0.05);
    return [parou, P.dz > 0];
  });
  assert.deepEqual(r, [true, false]);
});

test('segurando o agachar no teclado, desliza uma vez e continua agachado', () => {
  const r = cena(() => {
    J.x = J.y = 0;
    J.run = false;
    K.KeyW = K.ShiftLeft = true;
    passa(0.6);
    K.KeyC = true;
    step(0.05);
    const um = P.dz > 0;
    passa(2);
    return [um, P.dz > 0, P.cr];
  });
  assert.deepEqual(r, [true, false, true]);
});

test('deslizar não atravessa parede', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    P.inv = 1e9;
    let pior = 0;
    for (let i = 0; i < 24; i++) {
      P.yaw = (i / 24) * Math.PI * 2;
      J.y = -1;
      J.run = true;
      passa(0.8);
      inp.crT = true;
      passa(0.9);
      if (hits(W, P.x, P.y + 0.05, P.z, 0.28, 0.9)) pior++;
    }
    return pior;
  });
  assert.equal(r, 0);
});

test('quem solta ou inverte o analógico no ar pousa sem deslizar', () => {
  for (const y of [0, 1]) {
    const r = cena(`() => {
      inp.jump = true;
      passa(0.15);
      inp.crT = true;
      step(0.05);
      J.y = ${y};
      J.run = ${!!y};
      let n = 0, d = 0;
      while (!P.gr && n++ < 60) step(0.05);
      for (let i = 0; i < 10; i++) { step(0.05); if (P.dz > 0) d++; }
      return d;
    }`);
    assert.equal(r, 0);
  }
});

test('toque curto no agachar mantém o corpo baixo até o fim do deslize', () => {
  const r = cena(() => {
    inp.crT = true;
    step(0.05);
    inp.crT = false;
    let baixo = true;
    while (P.dz > 0.05) {
      step(0.05);
      if (P.dz > 0) baixo = baixo && P.cr;
    }
    passa(0.3);
    return [baixo, P.cr];
  });
  assert.deepEqual(r, [true, false]);
});

test('dá para deslizar na lama, e mudar de fase para o deslize', () => {
  const r = cena(() => {
    W.poca = [[P.x, P.z, 60]];
    passa(0.6);
    inp.crT = true;
    step(0.05);
    const lama = P.dz > 0;
    act('lobby');
    return [lama, P.dz > 0];
  });
  assert.deepEqual(r, [true, false]);
});

test('a pose do deslize desce o corpo e volta ao normal', () => {
  const { roda } = abre();
  const r = roda(() => {
    const g = buildChar(lookOpts(S.look)),
      u = g.userData,
      y = () => u.tronco.position.y,
      anda = n => {
        for (let i = 0; i < n; i++) animChar(g, 8, 0.03, u.dz);
      };
    anda(20);
    const antes = y();
    u.dz = true;
    anda(20);
    const baixo = y();
    u.dz = false;
    anda(40);
    return [antes > 0.45, baixo < 0.32, y() > 0.45];
  });
  assert.deepEqual(r, [true, true, true]);
});

test('entrar na arena no meio do deslize para o corpo', () => {
  assert.equal(
    cena(() => {
      inp.crT = true;
      step(0.05);
      arena();
      return P.dz;
    }),
    0,
  );
});
