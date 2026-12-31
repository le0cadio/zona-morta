// Correções pedidas pelo teste de domingo de 27/12/2026.
const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

test('todo chefe com vida muda em 60% e em 30%, uma vez cada', () => {
  const { roda } = abre();
  const r = roda(() => {
    const ruim = [];
    for (const ty of ['chefe', 'cavaleiro', 'yeti', 'colosso', ...BOSS2]) {
      phase(2, false, { seed: 3 });
      P.inv = 1e9;
      run.b = 1;
      bossIn(hspawn(ty, W.boss[0], W.boss[1]));
      const t = [];
      for (const f of [1, 0.7, 0.59, 0.5, 0.29, 0.1]) {
        boss.hp = boss.mh * f;
        vigiaChefe(0.05);
        t.push(boss.fz);
      }
      if (t.join('') !== '001122') ruim.push(ty + ' ' + t);
    }
    return ruim;
  });
  assert.deepEqual(r, []);
});

test('o chefe comum chama gente diferente em cada mudança e joga dinamite', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(2, false, { seed: 3 });
    P.inv = 1e9;
    for (const e of E) e.gone = e.dead = true;
    run.b = 1;
    bossIn(hspawn('chefe', P.x + 6, P.z));
    let dinamite = 0;
    const real = egran;
    egran = e => (dinamite++, real(e));
    const luta = f => {
      boss.hp = boss.mh * f;
      for (let i = 0; i < 400; i++) {
        boss.hp = boss.mh * f;
        step(0.05);
      }
      return E.filter(e => !e.dead && e !== boss && e.t).map(e => e.ty);
    };
    const a = luta(0.9),
      d0 = dinamite,
      b = luta(0.5),
      c = luta(0.2);
    egran = real;
    return [a.length, d0, b.filter(t => t === 'corredor').length, c.filter(t => t === 'escudo').length, dinamite > 0];
  });
  assert.deepEqual(r, [0, 0, 2, 2, true]);
});

test('nas fases 1, 2 e 4 uma leva procura o jogador depois da etapa', () => {
  const { roda } = abre();
  const r = roda(() =>
    [1, 2, 3, 4].map(n => {
      phase(n, false, { seed: 3 });
      P.inv = 1e9;
      const antes = new Set(E);
      for (const o of W.objs) if (o.e === 0) o.got = o.need;
      etapas();
      const reforco = E.filter(e => !antes.has(e)).length;
      for (let i = 0; i < 12 / 0.05; i++) director(0.05);
      return E.filter(e => !antes.has(e) && e.ref).length > 0 && E.filter(e => !antes.has(e)).length > reforco;
    }),
  );
  assert.deepEqual(r, [true, true, false, true]);
});

test('apertar rápido no baú vazio não abre janela', () => {
  const { roda } = abre();
  assert.equal(
    roda(() => {
      phase(1, false, { seed: 3 });
      closeP();
      bau({ items: [] });
      return ui || '';
    }),
    '',
  );
});

test('resgate interrompido continua de onde parou por alguns segundos', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    P.rvG = { c: 'AAAAAA', t: 1.2, ate: time + 12 };
    const a = [jaLevantou('AAAAAA'), jaLevantou('BBBBBB')];
    time += 13;
    return [...a, jaLevantou('AAAAAA')];
  });
  assert.deepEqual(r, [1.2, 10, 10]);
});

test('texto da missão só muda a primeira letra', () => {
  const { roda } = abre();
  assert.equal(
    roda(() => {
      phase(1, false, { seed: 3 });
      return Object.values(OBJ).every(q => !/[.:] [a-zà-ú]/.test(q[0].replace(/: [a-zà-ú]/g, ': X')));
    }),
    true,
  );
  assert.match(
    roda(() => {
      phase(10, false, { seed: 3 });
      return objText();
    }),
    /^[a-zà-ú]/,
  );
});

test('recarregar a aba mantém o grupo; fechar de verdade sai dele', () => {
  const { roda } = abre();
  const r = roda(() => {
    const m = {};
    sessionStorage.getItem = k => m[k] ?? null;
    sessionStorage.setItem = (k, v) => (m[k] = v);
    sessionStorage.removeItem = k => delete m[k];
    return [true, false].map(rec => {
      S.sess = { t: Date.now(), f: null, g: { h: 'AAAAAA', r: [], s: 1 } };
      rec ? sessionStorage.setItem('zm-rec', '1') : sessionStorage.removeItem('zm-rec');
      conferePartida();
      return !!S.sess.g;
    });
  });
  assert.deepEqual(r, [true, false]);
});
