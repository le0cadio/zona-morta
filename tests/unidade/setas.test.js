const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

roda(() => {
  globalThis.amigos = new Map();
  net.all = () => amigos;
  net.aqui = p => p.loc === 'aqui';
  net.mates = () => (mode === 'play' ? [...amigos.values()].filter(net.aqui) : []);
  globalThis.poe = (c, x, z, o = {}) =>
    amigos.set(c, { code: c, name: c, loc: 'aqui', n: { x, y: 0, z }, x, y: 0, z, ...o });
  globalThis.mira = yaw => {
    P.yaw = yaw;
    P.pitch = 0;
    for (let i = 0; i < 60; i++) updCam(0.05);
    cam.updateMatrixWorld();
  };
});

test('seta: à frente fica em cima do amigo; dos lados e atrás vai para a borda certa', () => {
  for (const modo of ['ilha', 'fase']) {
    const r = roda(m => {
      m === 'ilha' ? lobby() : vazia(1);
      const s = [];
      mira(0);
      for (const [dx, dz] of [
        [0, -25],
        [25, 0],
        [-25, 0],
        [0, 25],
      ])
        s.push(lugarSeta({ x: P.x + dx, y: 0, z: P.z + dz }, 852, 393));
      return s;
    }, modo);
    const [frente, dir, esq, tras] = r;
    assert.equal(frente.fora, false, modo);
    assert.ok(Math.abs(frente.x - 426) < 80, modo + ' frente ' + frente.x);
    assert.ok(dir.fora && dir.x > 640 && Math.abs(dir.g + Math.PI / 2) < 0.2, modo + ' direita');
    assert.ok(esq.fora && esq.x < 210 && Math.abs(esq.g - Math.PI / 2) < 0.2, modo + ' esquerda');
    assert.ok(tras.fora && tras.y > 260 && Math.abs(tras.x - 426) < 40, modo + ' atrás');
  }
});

test('seta: nunca sai da tela nem cai nos cantos dos botões', () => {
  const ruins = roda(() => {
    vazia(1);
    const v = [];
    for (const c of [0, 1, 2]) {
      S.cam = c;
      mira(0.7);
      for (let i = 0; i < 72; i++) {
        const a = i * 0.0873,
          s = lugarSeta({ x: P.x + Math.cos(a) * 40, y: 0, z: P.z + Math.sin(a) * 40 }, 852, 393);
        if (s.x < 80 || s.x > 772 || s.y < 60 || s.y > 305) v.push([c, i, s.x | 0, s.y | 0]);
      }
    }
    S.cam = 1;
    return v;
  });
  assert.deepEqual(ruins, []);
});

test('seta: uma por amigo presente, cada um com sua cor, e some quando ele sai', () => {
  const r = roda(() => {
    vazia(1);
    amigos.clear();
    poe('A', P.x + 20, P.z);
    poe('B', P.x - 20, P.z, { down: true });
    poe('C', 0, 0, { loc: 'outra fase' });
    const L = ondeAmigos();
    updSetas();
    const n = setas.size;
    amigos.delete('A');
    updSetas();
    return [L.map(a => a.c), new Set(L.map(a => a.cor)).size, L[1].caiu, n, setas.size];
  });
  assert.deepEqual(r, [['A', 'B'], 2, true, 2, 1]);
});

test('seta: amigo na ilha do outro mundo aparece no portal', () => {
  const r = roda(() => {
    S.max = 10;
    S.viu = 1;
    S.mundo = 1;
    lobby();
    amigos.clear();
    poe('A', 5, 5, { loc: 'ilha2' });
    const a = ondeAmigos()[0];
    const u = W.uses.find(u => u.go === 'mundo');
    return [a.longe, Math.hypot(a.x - u.x, a.z - u.z) < 2];
  });
  assert.deepEqual(r, ['no mundo 2', true]);
});
