const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

// põe um amigo caído ao lado do jogador e um inimigo colado nos dois
const cena = () =>
  roda(() => {
    vazia(2);
    globalThis.amigo = { code: 'BBBBBB', name: 'Bruno', x: P.x + 1.5, y: 0, z: P.z, down: true };
    globalThis.cartas = [];
    globalThis.rede = { ...net };
    Object.assign(net, { mates: () => [amigo], to: (c, m) => cartas.push(m.t) });
    spawn('soldado', P.x + 2, P.z + 1, 2, biomeOf(2)).st = 'fight';
    P.inv = 1e9;
    P.rvG = P.rev = null;
    inp.fire = false;
  });
const fim = () => roda(() => void Object.assign(net, rede));

test('levanta o amigo em 3 segundos mesmo com inimigo colado', () => {
  cena();
  const r = roda(() => {
    findUse();
    const t = use?.t;
    use.f();
    let s = 0;
    while (P.rev && s < 20) {
      updRev(0.1);
      s += 0.1;
    }
    return [t, Math.round(s), cartas.includes('rv')];
  });
  fim();
  assert.deepEqual(r, ['Levantar Bruno (3 s)', 3, true]);
});

test('atirar interrompe, mas o que já foi feito continua valendo', () => {
  cena();
  const r = roda(() => {
    findUse();
    use.f();
    for (let i = 0; i < 20; i++) updRev(0.1);
    inp.fire = true;
    updRev(0.1);
    inp.fire = false;
    const parou = !P.rev;
    findUse();
    return [parou, use.t, cartas.includes('rv')];
  });
  fim();
  assert.deepEqual(r, [true, 'Levantar Bruno (1 s)', false]);
});
