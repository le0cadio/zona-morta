const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

test('sorteio: a mesma semente dá a mesma sequência', () => {
  const { roda } = abre();
  const [a, b, c] = roda(() => [5, 5, 6].map(s => seeded(s, () => [RND(), RND(), pick([1, 2, 3, 4, 5, 6, 7])])));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
});

test('sorteio: volta ao aleatório normal mesmo se der erro no meio', () => {
  const { roda } = abre();
  assert.equal(
    roda(() => {
      try {
        seeded(1, () => {
          throw Error('x');
        });
      } catch (e) {}
      return RND === Math.random;
    }),
    true,
  );
});

test('embaralhar mantém todos os itens', () => {
  const { roda } = abre();
  assert.deepEqual(
    roda(() => shuffle([5, 3, 1, 4, 2]).sort()),
    [1, 2, 3, 4, 5],
  );
});

test('save: grava e lê o mesmo progresso', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.silver = 321;
    S.max = 4;
    S.ach = ['p1'];
    store.save();
    S = fresh();
    store.local();
    return [S.silver, S.max, S.ach];
  });
  assert.deepEqual(r, [321, 4, ['p1']]);
});

for (const [nome, estraga] of Object.entries({
  'sem armas': d => ({ ...d, inv: null }),
  'arma que não existe': d => ({ ...d, inv: [null, { k: 'laser' }, { k: 'akm', id: 7, l: 'x' }] }),
  'listas nulas': d => ({ ...d, ct: null, mat: null, look: null, friends: null, qs: null, own: null, eq: null }),
}))
  test('save danificado, ' + nome + ': prata e fase continuam', () => {
    const { roda } = abre();
    const r = roda(
      eval(
        `(d) => { localStorage.setItem(store.key, JSON.stringify(d)); store.local(); return [S.silver, S.max, S.inv.some(w => w.k === 'pistola'), S.inv.some(w => w.k === 'faca')]; }`,
      ),
      estraga({ ...roda(() => fresh()), silver: 777, max: 6 }),
    );
    assert.deepEqual(r, [777, 6, true, true]);
  });

test('save cortado no meio usa a cópia de segurança', () => {
  const { roda } = abre();
  const r = roda(() => {
    const bom = JSON.stringify({ ...fresh(), silver: 900 });
    localStorage.setItem(store.key + '-copia', bom);
    localStorage.setItem(store.key, bom.slice(0, 40));
    store.local();
    return S.silver;
  });
  assert.equal(r, 900);
});

test('arma repetida no save vira prata, sem duplicar', () => {
  const { roda } = abre();
  const r = roda(() => {
    const d = fresh();
    d.inv.push({ id: 5, k: 'akm', r: 1, l: 1 }, { id: 6, k: 'akm', r: 1, l: 1 });
    const n = norm(d);
    return [n.inv.filter(w => w.k === 'akm').length, n.silver > 60];
  });
  assert.deepEqual(r, [1, true]);
});

test('código de progresso: ida e volta', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.silver = 555;
    S.max = 3;
    const c = saveCode();
    S = fresh();
    loadCode(c);
    return [S.silver, S.max];
  });
  assert.deepEqual(r, [555, 3]);
});

test('melhoria fica mais cara a cada nível', () => {
  const { roda } = abre();
  const c = roda(() => [1, 2, 3, 4, 5, 6].map(l => upCost({ k: 'akm', r: 1, l }).s));
  for (let i = 1; i < c.length; i++) assert.ok(c[i] > c[i - 1], c.join(' '));
});

test('armas fortes não aparecem antes da fase mínima', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 1 });
    const v = [];
    for (let i = 0; i < 4000; i++) {
      const w = rollWeapon(3);
      if (w && (WEAP[w.k].min || 1) > 1) v.push(w.k);
    }
    return v;
  });
  assert.deepEqual(r, []);
});

test('a RPG nunca sai de baú', () => {
  const { roda } = abre();
  assert.equal(
    roda(() => {
      phase(12, false, { seed: 1 });
      for (let i = 0; i < 5000; i++) if (rollWeapon(3)?.k === 'missil') return true;
      return false;
    }),
    false,
  );
});

test('conquista paga uma vez só e libera o chapéu', () => {
  const { roda } = abre();
  const r = roda(() => {
    const p = S.silver;
    ct('yeti');
    const a = S.silver - p;
    ct('yeti');
    return [a > 0, S.silver - p === a, S.own.includes('yeti'), S.ach.filter(x => x === 'c5').length];
  });
  assert.deepEqual(r, [true, true, true, 1]);
});

test('conquistas: ids únicos, chapéus existem e apontam de volta', () => {
  const { roda } = abre();
  const r = roda(() => ({
    ids: new Set(ACH.map(a => a.id)).size === ACH.length,
    semChapeu: ACH.filter(a => a.h && !HATS[a.h]).map(a => a.id),
    semDono: Object.entries(HATS)
      .filter(([k, v]) => v[3] && ACH.find(a => a.id === v[3])?.h !== k)
      .map(([k]) => k),
  }));
  assert.deepEqual(r, { ids: true, semChapeu: [], semDono: [] });
});

test('toda dança tem passos e a quantidade de conquistas alcança a última', () => {
  const { roda } = abre();
  assert.deepEqual(
    roda(() => [DANCES.filter(d => !PASSOS[d.k]).length, Math.max(...DANCES.map(d => d.need)) <= ACH.length]),
    [0, true],
  );
});

test('missão só conta quando foi aceita', () => {
  const { roda } = abre();
  const r = roda(() => {
    S.qs = [{ k: 'bot', n: 2, p: 0, on: 0, s: 10, g: 0 }, null, null];
    quest('bot');
    const antes = S.qs[0].p;
    S.qs[0].on = 1;
    quest('bot');
    quest('bot');
    quest('bot');
    return [antes, S.qs[0].p];
  });
  assert.deepEqual(r, [0, 2]);
});
