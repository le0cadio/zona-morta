const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

test('aparência antiga vira a nova sem perder nada', () => {
  const r = roda(() => limpaLook({ skin: 3, hair: 'moicano', hc: 2, hat: 'coroa', fit: 'lava', bag: 1 }));
  assert.equal(r.body, '', 'quem já jogava escolhe o corpo uma vez');
  assert.deepEqual([r.hair, r.hat, r.fit, r.fitb, r.cost, r.bag], ['moicano', 'coroa', 'lava', 'lava', 'mochila', 1]);
});

test('aparência estragada ou vinda de fora é limpa', () => {
  const r = roda(() =>
    [null, 5, { hair: 'constructor', skin: 1e9, top: {}, sc: 'x' }, { body: '__proto__', eye: -4 }].map(l => {
      const L = limpaLook(l);
      buildChar(lookOpts(L));
      return [L.hair, L.top, L.skin >= 0 && L.skin < SKINS.length, L.sc, L.eye];
    }),
  );
  for (const l of r) assert.deepEqual(l, ['curto', 'camiseta', true, 0, 0]);
});

test('todas as peças montam nos dois corpos, com a mesma altura', () => {
  const r = roda(() => {
    const alt = {};
    let n = 0;
    for (const body of Object.keys(CORPO)) {
      for (const [k, l] of [
        ['hair', HAIRS],
        ['face', ROSTO],
        ['hat', HATS],
        ['top', CIMA],
        ['cost', COSTAS],
        ['low', BAIXO],
        ['shoe', PES],
        ['fit', FITS],
        ['fitb', FITS],
      ])
        for (const v of Object.keys(l)) {
          const g = buildChar(lookOpts({ body, [k]: v }));
          if (g.userData.leg.length !== 2 || g.userData.arm.length !== 2) return 'faltou membro';
          n++;
        }
      const g = buildChar(lookOpts({ body, hair: 'curto' }));
      g.updateMatrixWorld(true);
      const b = new T3.Box3().setFromObject(g);
      alt[body] = [b.min.y.toFixed(2), b.max.y.toFixed(2)];
    }
    return { alt, n };
  });
  assert.deepEqual(r.alt.m, r.alt.f);
  assert.ok(r.n > 150);
});

test('vestiário: compra uma vez, respeita o preço e a conquista', () => {
  const r = roda(() => {
    S.silver = 450;
    S.gold = 0;
    S.own = fresh().own;
    veste('cost', 'capa');
    const a = [S.look.cost, S.silver];
    veste('cost', 'nada');
    veste('cost', 'capa');
    const b = [S.look.cost, S.silver];
    veste('cost', 'asas'); // sem ouro
    veste('hat', 'galinha'); // só por conquista
    veste('top', 'constructor');
    return [a, b, S.look.cost, S.look.hat === 'galinha', S.look.top];
  });
  assert.deepEqual(r, [['capa', 50], ['capa', 50], 'capa', false, 'camiseta']);
});

test('vestiário: cada aba mostra só a parte dela', () => {
  const r = roda(() => {
    const v = {};
    for (const k of Object.keys(PARTES))
      v[k] = [...new Set([...TELA[k]().matchAll(/data-k="(\w+)"/g)].map(m => m[1]))].sort();
    return v;
  });
  assert.deepEqual(r, {
    corpo: ['body', 'skin'],
    rosto: ['eye', 'face'],
    cabelo: ['hair', 'hc'],
    cabeca: ['hat'],
    cima: ['fit', 'top'],
    costas: ['cost'],
    baixo: ['fitb', 'low'],
    pes: ['sc', 'shoe'],
  });
});

test('código de progresso leva a aparência inteira', () => {
  const look = {
    body: 'f',
    hair: 'trancas',
    top: 'vestido',
    cost: 'asas',
    low: 'saia',
    shoe: 'tenis',
    sc: 4,
    eye: 2,
    face: 'batom',
  };
  const cod = roda(l => {
    S.look = limpaLook(l);
    S.own.push('c-asas');
    return saveCode();
  }, look);
  const r = abre().roda(c => {
    loadCode(c);
    return [S.look, S.own.includes('c-asas')];
  }, cod);
  for (const k in look) assert.equal(r[0][k], look[k], k);
  assert.equal(r[1], true);
});

test('escolher o corpo dá um visual próprio a quem nunca mexeu e respeita quem já escolheu', () => {
  const [novo, volta, meu] = roda(() => {
    const a = noCorpo(fresh().look, 'f'),
      b = noCorpo(a, 'm'),
      c = noCorpo({ ...fresh().look, hat: 'coroa', hair: 'moicano', fit: 'lava' }, 'f');
    return [a, b, c];
  });
  assert.notEqual(novo.hair, 'curto');
  assert.notEqual(novo.top, volta.top);
  assert.deepEqual([volta.body, volta.hair, volta.hat], ['m', 'curto', 'bone']);
  assert.deepEqual([meu.body, meu.hat, meu.hair, meu.fit], ['f', 'coroa', 'moicano', 'lava']);
});

test('a placa da conta de dono é diferente da placa dos amigos', () => {
  const { roda } = abre();
  const r = roda(() => {
    const usa = [];
    const antigo = letraDeOuro;
    letraDeOuro = (...a) => (usa.push(a[1]), antigo(...a));
    const a = placaNome('Ana', false),
      d = placaNome('Leo', true);
    letraDeOuro = antigo;
    return [usa, d.scale.x > a.scale.x, d.position.y > a.position.y];
  });
  assert.deepEqual(r, [['Leo'], true, true]);
});
