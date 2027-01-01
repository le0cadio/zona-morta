// Um teste para cada defeito que o agente testador encontrou.
const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

for (const n of [1, 2, 3, 4])
  test(`queda com ${n} na fase: caem ${n} bonecos no buraco`, () => {
    const { roda } = abre();
    const r = roda(n => {
      const M = new Map();
      for (let i = 1; i < n; i++) M.set('P' + i, { code: 'P' + i, name: 'A' + i, look: S.look, x: i, z: 0 });
      // um amigo do grupo que ficou na ilha não entra na cena
      M.set('FORA', { code: 'FORA', name: 'Fora', look: S.look, longe: 1 });
      S.max = 8;
      S.viu = 0;
      phase(8, false, { seed: 3 });
      P.inv = 1e9;
      run.coop = n > 1;
      net.all = () => M;
      net.aqui = p => !p.longe;
      net.mates = () => [];
      run.b = 1;
      bossIn(hspawn(bossTipo(), W.boss[0], W.boss[1]));
      hitE(boss, 1e9, true, true, false, '');
      net.aqui = () => false; // o amigo entrou na própria cena um pouco antes
      passa(5);
      const antes = cena.gente.length;
      while (cena.t < 11.9) step(0.05);
      // visto da câmera, ninguém tampa ninguém em cima do buraco
      const A = cena.y + 1.5,
        lado = cena.gente.map(q => q.x * Math.cos(A) - q.z * Math.sin(A)).sort((a, b) => a - b),
        folga = lado.slice(1).every((v, i) => v - lado[i] > 0.6);
      const caindo = cena.gente.filter(q => q.g.position.y < 1.5).length;
      while (cena.t < 15) step(0.05);
      const tunel = cena.gente.filter(q => q.g.visible && q.g.parent).length;
      while (cena.t < 24) step(0.05);
      const lugares = new Set(cena.gente.map(q => q.g.position.x.toFixed(1) + q.g.position.z.toFixed(1))).size;
      return [antes, caindo, tunel, lugares, folga];
    }, n);
    assert.deepEqual(r, [n, n, n, n, true]);
  });

test('entrar em outra fase durante a cena encerra a cena', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.max = 9;
    S.viu = 0;
    lobby();
    act('mundo2');
    passa(6);
    phase(9, false, { seed: 4 });
    passa(0.5);
    const n = run.n;
    act('pulacena');
    return [n, cena, mode, run?.n];
  });
  assert.deepEqual(r, [9, null, 'play', 9]);
});

test('carona na queda não gasta a cena de quem ainda não chegou à fase 8', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.max = 3;
    S.viu = 0;
    phase(8, false, { seed: 3 });
    P.inv = 1e9;
    run.coop = true;
    run.b = 1;
    bossIn(hspawn(bossTipo(), W.boss[0], W.boss[1]));
    hitE(boss, 1e9, true, true, false, '');
    passa(5);
    const m = mode;
    const v = [S.viu, S.mundo];
    passa(28);
    return [m, ...v, mode, S.mundo, !!W.inv];
  });
  assert.deepEqual(r, ['cena', 0, 1, 'lobby', 1, false]);
});

test('troca na fase: a melhor versão da arma sempre sobrevive', () => {
  for (const [meu, dado, r_, l_] of [
    [{ k: 'faca', r: 0, l: 1 }, { k: 'faca', r: 3, l: 6 }, 3, 6],
    [{ k: 'akm', r: 1, l: 1 }, { k: 'akm', r: 3, l: 8 }, 3, 8],
    [{ k: 'akm', r: 2, l: 1 }, { k: 'akm', r: 1, l: 8 }, 2, 8],
  ]) {
    const { roda } = abre();
    const r = roda(
      ([meu, dado]) => {
        net.to = () => {};
        S.inv = S.inv.filter(w => w.k !== meu.k);
        S.inv.push({ ...meu, id: S.nid++ });
        phase(1, false, { seed: 5 });
        abreTroca({ code: 'ZZZZZZ', name: 'A', x: 0, z: 0 });
        T.dele = limpaT({ w: [{ ...dado, a: 20 }] });
        tira(T);
        entrega(T);
        const w = [...run.items, ...S.inv].filter(w => w.k === meu.k);
        return [w.length, w[0].r, w[0].l];
      },
      [meu, dado],
    );
    assert.deepEqual(r, [1, r_, l_], meu.k);
  }
});

test('apagar duas vezes ainda recupera o progresso grande', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.max = 12;
    S.silver = 777;
    resetaSave();
    resetaSave();
    desfazReset();
    return [S.max, S.silver];
  });
  assert.deepEqual(r, [12, 777]);
});

test('não há canto seguro: célula isolada leva o inimigo até perto do jogador', () => {
  const { roda } = abre();
  const r = roda(() => {
    const v = [];
    for (const [n, seed] of [
      [11, 35006],
      [1, 5],
      [3, 9],
      [14, 21],
    ]) {
      phase(n, false, { seed });
      flow(W, ...W.start);
      const alc = W.nav.d.slice();
      let sol = 0,
        ruim = 0;
      for (let c = 0; c < alc.length; c++) {
        if (W.nav.bl[c] || alc[c] >= 0) continue;
        const x = (c % W.nav.nx) + 0.5 - W.hx,
          z = ((c / W.nav.nx) | 0) + 0.5 - W.hz;
        // só interessa canto encostado em área aberta
        let perto = false;
        for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) if (alc[c + a + b * W.nav.nx] >= 0) perto = true;
        if (!perto) continue;
        sol++;
        flow(W, x, z);
        const [sx, sz] = W.start;
        if (W.nav.d[((sz + W.hz) | 0) * W.nav.nx + ((sx + W.hx) | 0)] < 0) ruim++;
      }
      v.push(ruim);
    }
    return v;
  });
  assert.deepEqual(r, [0, 0, 0, 0]);
});

test('no canto da fase 11, parado e cercado, o jogador leva dano', () => {
  const { roda } = abre();
  const dano = roda(() => {
    phase(11, false, { seed: 35006 });
    let n = 0;
    hurtP = d => (n += d);
    for (const e of E) e.gone = true;
    P.x = -49.5;
    P.z = 25.5;
    P.y = 0;
    for (let i = 0; i < 8; i++) {
      const q = spot(W, -44, 30, 6),
        e = hspawn('zumbi', q[0], q[1]);
      e.st = 'alert';
      e.alT = 999;
      e.ref = 1;
    }
    for (let i = 0; i < 700; i++) {
      P.x = -49.5;
      P.z = 25.5;
      step(0.05);
    }
    return n;
  });
  assert.ok(dano > 100, 'dano: ' + dano);
});

test('núcleo: montar larga, e dá para largar com o botão', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(16, false, { seed: 3 });
    for (const o of W.objs) if (o.k !== 'nucleo') o.got = o.need;
    pegaNucleo(0);
    largaNucleo();
    const a = [P.leva, W.objs.find(o => o.k === 'nucleo').pts[0].g.visible];
    pegaNucleo(1);
    const w = W.worms[0];
    w.stun = 5;
    P.x = w.x;
    P.z = w.z;
    rideOn(0);
    return [...a, P.leva, P.ride];
  });
  assert.deepEqual(r, [null, true, null, 0]);
});
