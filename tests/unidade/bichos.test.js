const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

test('todos os bichos, em todas as fases: derruba, monta sem tempo, desce, e some na terceira derrota', () => {
  const r = roda(() => {
    const vistos = [];
    for (let n = 1; n <= 16; n++) {
      phase(n, false, { seed: 5 });
      for (const e of E) e.dead = true;
      (W.worms || []).forEach((w, i) => {
        const nome = 'fase ' + n + ' ' + nomeW(w);
        const calmo = () => {
          P.hp = 100;
          P.inv = 5;
          P.down = false;
        };
        const erros = [];
        for (let v = 1; v <= 3; v++) {
          w.dorme = 0;
          wormHurt(i, w.mh * 2);
          if (v === 3) break;
          if (!podeMontar(w)) erros.push('não deixou montar na ' + v);
          P.x = w.x;
          P.z = w.z;
          calmo();
          rideOn(i);
          domou();
          for (let k = 0; k < 900; k++) {
            calmo();
            updWorms(0.1);
          }
          if (P.ride !== i) erros.push('caiu sozinho depois de 90 s');
          rideOff();
          if (w.ride || P.ride != null) erros.push('não desceu');
          if (w.brava) erros.push('ficou bravo ao descer');
        }
        if (!w.fim || w.g.visible || podeMontar(w)) erros.push('não sumiu');
        for (let k = 0; k < 600; k++) {
          calmo();
          updWorms(0.1);
        }
        wormHurt(i, 1e4);
        rideOn(i);
        if (!w.fim || w.g.visible || P.ride != null) erros.push('voltou');
        vistos.push([nome, w.tipo || 'minhoca', erros.join('; ')]);
      });
    }
    return vistos;
  });
  assert.deepEqual(
    r.filter(l => l[2]),
    [],
  );
  assert.deepEqual([...new Set(r.map(l => l[1]))].sort(), ['aranha', 'cervo', 'lacraia', 'minhoca', 'pantera', 'urso']);
});

test('domar é fácil para quem reage, e difícil só para quem não faz nada', () => {
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    const tenta = (reage, lento = 0.3) => {
      let ok = 0;
      for (let s = 0; s < 60; s++) {
        const w = W.worms[0];
        P.ride = null;
        w.ride = '';
        w.stun = 5;
        rideOn(0);
        time = s * 1.37;
        let mx = 0,
          atraso = 0;
        while (P.rodeo > 0) {
          // reação humana de 0,3 s, com o controle todo para o lado
          atraso -= 1 / 30;
          if (atraso < 0) {
            atraso = lento;
            mx = reage && Math.abs(P.bal) > 0.3 ? -Math.sign(P.bal) : 0;
          }
          time += 1 / 30;
          P.hp = 100;
          rodeo(1 / 30, mx);
        }
        if (P.ride === 0) ok++;
      }
      return ok / 60;
    };
    return [tenta(true), tenta(false), tenta(true, 0.45), tenta(true, 0.6)];
  });
  assert.ok(r[0] >= 0.95, 'quem reage doma: ' + r[0]);
  assert.ok(r[2] >= 0.9, 'quem reage devagar também: ' + r[2]);
  assert.ok(r[3] >= 0.6, 'e quem reage muito devagar, na maioria: ' + r[3]);
  assert.ok(r[1] <= 0.4, 'sem fazer nada não pode ser garantido: ' + r[1]);
});

test('cair do rodeio deixa tentar de novo na hora', () => {
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    P.hp = 100;
    P.inv = 0;
    W.worms[0].stun = 5;
    rideOn(0);
    rideOff(true);
    return [P.ride, podeMontar(W.worms[0]), P.hp > 80, W.worms[0].quedas || 0];
  });
  assert.deepEqual(r, [null, true, true, 0]);
});

test('no grupo, quem visita vê o bicho sumir e o número de vidas', () => {
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    const w = W.worms[0];
    w.n = [0, 0, 0, 0, null, 5, 0];
    const g = net.guest;
    net.guest = () => true;
    updWorms(0.1);
    net.guest = g;
    return [w.fim, w.g.visible];
  });
  assert.deepEqual(r, [1, false]);
});
