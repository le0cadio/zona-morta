const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

test('fases 1 a 8 são o mundo 1; da 9 em diante, o mundo 2', () => {
  const r = roda(() => {
    const q = [1, 8, 9, 16, 17].map(n => [mundoDe(n), baseDe(n), !!biomeOf(n).inv]);
    return q;
  });
  assert.deepEqual(r, [
    [1, 1, false],
    [1, 8, false],
    [2, 1, true],
    [2, 8, true],
    [2, 1, true],
  ]);
});

for (let n = 9; n <= 16; n++)
  test(`fase ${n}: mesma semente, mesmo mapa, e nenhum inimigo do mundo 1`, () => {
    const [a, b, comuns, normal] = roda(n => {
      const velhos = 'soldado atirador corredor pesado escudo granadeiro capitao espreitador medico drone'.split(' ');
      const f = () => {
        phase(n, false, { seed: 77 + n });
        return JSON.stringify([
          W.boxes.length,
          E.map(e => [e.ty, e.x, e.z]),
          W.objs.map(o => o.pts.map(p => [p.x, p.z])),
        ]);
      };
      const a = f(),
        b = f();
      return [a, b, E.filter(e => velhos.includes(e.ty)).map(e => e.ty), TINT];
    }, n);
    assert.equal(a, b);
    assert.deepEqual(comuns, []);
    assert.equal(normal, false, 'a tinta invertida ficou ligada');
  });

test('missões do mundo 2 ficam em lugar alcançável em 40 mapas', () => {
  const ruins = roda(() => {
    const v = [];
    for (let n = 9; n <= 16; n++)
      for (let s = 0; s < 5; s++) {
        phase(n, false, { seed: s * 7919 + n });
        flow(W, ...W.start);
        const ok = (x, z) => {
          for (let a = -2; a < 3; a++)
            for (let b = -2; b < 3; b++)
              if (W.nav.d[(((z + W.hz) | 0) + b) * W.nav.nx + ((x + W.hx) | 0) + a] >= 0) return true;
          return false;
        };
        for (const o of W.objs) for (const p of o.pts) if (!ok(p.x, p.z)) v.push([o.k, n, s]);
        if (!ok(W.farol.x, W.farol.z)) v.push(['farol', n, s]);
        if (!ok(...W.boss)) v.push(['chefe', n, s]);
        for (const e of E) if (!ok(e.x, e.z)) v.push([e.ty, n, s]);
      }
    return v;
  });
  assert.deepEqual(ruins, []);
});

test('as três etapas do mundo 2 vão até o chefe', () => {
  const r = roda(() => {
    phase(9, false, { seed: 3 });
    P.inv = 1e9;
    const v = [etapa()];
    for (const p of W.objs[0].pts) {
      P.x = p.x;
      P.z = p.z;
      for (let i = 0; i < 200 && !p.done; i++) {
        P.x = p.x;
        P.z = p.z;
        updInv(0.05);
      }
    }
    v.push(etapa());
    for (const e of E.filter(e => e.ty === 'guardiao')) hitE(e, 1e6, false, true, false, '');
    v.push(etapa());
    for (let i = 0; i < 3; i++) {
      pegaNucleo(i);
      entregaNucleo();
    }
    v.push(etapa(), W.objs[2].got);
    return v;
  });
  assert.deepEqual(r, [0, 1, 2, 3, 3]);
});

test('casco protege as costas e abre a frente', () => {
  const [costas, frente] = roda(() => {
    const f = yaw => {
      vazia(9);
      const e = spawn('casco', P.x, P.z - 5, 9, biomeOf(9));
      e.yaw = yaw;
      const a = e.hp;
      hurtE(e, 30, false);
      return a - e.hp;
    };
    return [f(0), f(Math.PI)];
  });
  assert.ok(frente > costas * 2, `frente ${frente}, costas ${costas}`);
});

test('inchado explode e machuca os outros', () => {
  const r = roda(() => {
    vazia(9);
    P.x += 30;
    const a = spawn('inchado', 0, 0, 9, biomeOf(9)),
      b = spawn('veloz', 2, 0, 9, biomeOf(9));
    hitE(a, 1e6, false, false, false, '');
    return [!!a.dead, !!b.dead, acidos.length];
  });
  assert.deepEqual(r, [true, true, 1]);
});

test('golem: o hidrante quebrado perto dele o endurece e ele passa a sentir', () => {
  const r = roda(() => {
    vazia(5);
    P.inv = 1e9;
    run.b = 1;
    bossIn(hspawn('golem', P.x, P.z - 10));
    const e = boss;
    e.ks = 'anda';
    const seco = danoTita(e, 100, true);
    hidrante(e.x + 2, e.z);
    hurtB(
      W.breaks.find(b => b.kind === 'hidrante'),
      1e3,
    );
    passa(0.3);
    return [bossTipo(), e.ks, danoTita(e, 100, true) / seco > 5];
  });
  assert.deepEqual(r, ['golem', 'frio', true]);
});

for (const [i, k] of ['escorpia', 'afogado', 'viuva', 'wendigo', 'dragao', 'reicroc', 'abominacao', 'eco'].entries())
  test(`chefe ${k}: usa pelo menos 4 estados, acerta quem fica parado e pode ser vencido`, () => {
    const r = roda(
      ([n, k]) => {
        vazia(n, 5);
        run.b = 1;
        bossIn(hspawn(bossTipo(), W.boss[0], W.boss[1]));
        const e = boss,
          est = new Set();
        P.x = W.boss[0] + 6;
        P.z = W.boss[1];
        const h = hurtP;
        let n_ = 0;
        P.inv = 0;
        hurtP = () => n_++;
        for (let i = 0; i < 1400; i++) {
          step(0.05);
          est.add(e.ks);
          if (!isFinite(e.x + e.y + e.z)) return 'posição inválida';
        }
        hurtP = h;
        hitE(e, 1e9, true, true, false, '');
        passa(1);
        return [e.ty === k, est.size >= 4, n_ > 0, !!extract];
      },
      [9 + i, k],
    );
    assert.deepEqual(r, [true, true, true, true]);
  });

test('último chefe do mundo 1: a queda guarda o saque e leva ao mundo 2', () => {
  const r = roda(() => {
    S.max = 8;
    S.viu = 0;
    S.mundo = 1;
    vazia(8);
    P.inv = 1e9;
    const prata = S.silver;
    run.b = 1;
    run.silver = 500;
    bossIn(hspawn(bossTipo(), W.boss[0], W.boss[1]));
    hitE(boss, 1e9, true, true, false, '');
    const portal = !!extract;
    passa(5);
    const m = mode;
    const guardou = S.silver >= prata + 500;
    passa(28);
    return [portal, m, guardou, mode, S.mundo, S.max, !!W.inv];
  });
  assert.deepEqual(r, [false, 'cena', true, 'lobby', 2, 9, true]);
});

test('pular a cena chega no mesmo lugar', () => {
  const r = roda(() => {
    S.max = 9;
    S.viu = 0;
    S.mundo = 1;
    lobby();
    act('mundo');
    const a = mode;
    passa(3);
    act('pulacena');
    return [a, mode, S.mundo, cena === null];
  });
  assert.deepEqual(r, ['cena', 'lobby', 2, true]);
});

test('apagar progresso mantém nome, código e amigos, e dá para desfazer', () => {
  const r = roda(() => {
    S.max = 12;
    S.silver = 777;
    S.name = 'Leo';
    S.code = 'ABC234';
    S.friends = [{ c: 'XYZ234', k: 'A'.repeat(32), n: 'Bruno' }];
    store.save();
    resetaSave();
    const a = [S.max, S.silver === 777, S.name, S.code, S.friends.length, S.mundo];
    const v = desfazReset();
    return [...a, v, S.max, S.silver];
  });
  assert.deepEqual(r, [1, false, 'Leo', 'ABC234', 1, 1, true, 12, 777]);
});

test('código de progresso leva a mesma identidade para outro aparelho', () => {
  const cod = roda(() => {
    S.code = 'ABC234';
    S.friends = [{ c: 'XYZ234', k: 'A'.repeat(32), n: 'Bruno' }];
    S.max = 11;
    S.mundo = 2;
    return saveCode();
  });
  const outro = abre();
  const r = outro.roda(c => {
    loadCode(c);
    return [S.code, S.friends.length, S.friends[0].n, S.max, S.mundo];
  }, cod);
  assert.deepEqual(r, ['ABC234', 1, 'Bruno', 11, 2]);
});
