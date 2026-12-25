// Conta de dono: só a chave guardada no aparelho dele abre, e o poder para na riqueza.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webcrypto } = require('node:crypto');
const { abre } = require('./jogo.js');

async function chaves() {
  const k = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return webcrypto.subtle.exportKey('jwk', k.privateKey);
}
async function espera(roda, f, a) {
  roda(
    `a => { globalThis.fim = null; Promise.resolve((${f})(a)).then(v => (fim = [v]), e => (fim = [String(e)])); }`,
    a,
  );
  for (let i = 0; i < 200; i++) {
    const r = roda(() => fim);
    if (r) return r[0];
    await new Promise(ok => setTimeout(ok, 10));
  }
  throw new Error('não respondeu');
}
// abre o jogo já com um par de chaves de teste no lugar do verdadeiro
async function comDono(ativa = true) {
  const k = await chaves(),
    j = abre();
  j.roda(k => {
    DONO.x = k.x;
    DONO.y = k.y;
    S.code = DONO.c;
  }, k);
  if (ativa) await espera(j.roda, d => ativaDono('DONO-' + d), k.d);
  return { ...j, k };
}

test('ter o código da conta não basta: sem a chave ninguém vira dono', async () => {
  const { roda } = await comDono(false),
    outra = await chaves();
  assert.equal(await espera(roda, () => ligaDono()), false);
  await espera(roda, d => ativaDono('DONO-' + d), outra.d);
  assert.deepEqual(
    roda(() => (store.save(), [ehDono, S.silver < 1000, S.inv.length])),
    [false, true, 2],
  );
});

test('a chave certa em outra conta também não vale', async () => {
  const { roda, k } = await comDono(false);
  roda(() => (S.code = 'ABCDEF'));
  await espera(roda, d => ativaDono('DONO-' + d), k.d);
  assert.equal(
    roda(() => ehDono),
    false,
  );
});

test('o dono tem tudo e nada do que gasta acaba', async () => {
  const { roda } = await comDono();
  const r = roda(() => {
    act('lobby');
    S.silver = S.gold = S.mat.nuc = 0;
    S.inv = S.inv.slice(0, 3);
    store.save();
    return {
      dono: ehDono,
      prata: S.silver,
      ouro: S.gold,
      nuc: S.mat.nuc,
      armas: Object.keys(WEAP).filter(k => LEVA(k) && !S.inv.some(w => w.k === k)),
      repetida: S.inv.length - new Set(S.inv.map(w => w.k)).size,
      roupas: [...Object.keys(HATS), ...Object.keys(FITS)].filter(k => !S.own.includes(k)),
      pocoes: S.pots,
    };
  });
  assert.deepEqual(r, {
    dono: true,
    prata: 999999,
    ouro: 999999,
    nuc: 9999,
    armas: [],
    repetida: 0,
    roupas: [],
    pocoes: 10,
  });
});

test('na luta o dono é igual aos outros: vida, colete, dano, pente e poções', async () => {
  const mede = () => {
    S.am.akm = 9999;
    if (!S.inv.some(w => w.k === 'akm')) S.inv.push({ id: S.nid++, k: 'akm', r: 0, l: 1 });
    S.eq = [S.inv.find(w => w.k === 'akm').id];
    const w = S.inv.find(w => w.k === 'akm');
    phase(1, false, { seed: 3 });
    P.inv = 0;
    const g = P.guns[0],
      antes = P.hp;
    hurtP(20, P.x + 1, P.z, 'soldado');
    const levou = antes - P.hp;
    P.hp = 30;
    const p0 = S.pots;
    usePot();
    return [maxHp(), P.vest, levou, P.hp, S.pots - p0, g.am, g.res, wDmg({ ...w, r: 1, l: 1 })];
  };
  const { roda } = await comDono(),
    outro = abre();
  outro.roda(() => (S.pots = 10));
  assert.deepEqual(roda(mede), outro.roda(mede));
  // no meio da fase a poção acaba de verdade
  assert.equal(
    roda(() => {
      for (let i = 0; i < 12; i++) {
        P.hp = 10;
        usePot();
        store.save();
      }
      return S.pots;
    }),
    0,
  );
});

test('o dono não consegue passar o infinito para ninguém na troca', async () => {
  const { roda } = await comDono();
  const r = roda(() => {
    act('lobby');
    abreTroca({ code: 'AAAAAA', name: 'Ana' }, 'x1');
    T.meu.s = 5000;
    T.meu.p = 5;
    T.meu.w.push(S.inv.find(w => w.k === 'akm').id);
    mudei();
    return [T.pub, T.meu];
  });
  const nada = { w: [], b: [], p: 0, s: 0 };
  assert.deepEqual(r, [nada, { ...nada, b: {} }]);
});

test('a resposta do dono serve só para quem perguntou e só uma vez', async () => {
  const { roda } = await comDono();
  const r = await espera(roda, async () => {
    const s = await assinaDono('n1', 'AAAAAA');
    return [
      await confereDono(s, 'n1', 'AAAAAA'),
      await confereDono(s, 'n2', 'AAAAAA'),
      await confereDono(s, 'n1', 'BBBBBB'),
      await confereDono('lixo', 'n1', 'AAAAAA'),
    ];
  });
  assert.deepEqual(r, [true, false, false, false]);
});

test('a chave não está no repositório nem vai junto com o save', async () => {
  const { roda, k } = await comDono();
  assert.ok(!roda(() => atob(saveCode())).includes(k.d));
  const src = path.join(__dirname, '../../frontend/src/nucleo/dono.js');
  assert.ok(!/DONO-[\w-]{40}/.test(fs.readFileSync(src, 'utf8')));
});

test('abrir o save de outra conta no aparelho do dono não enche essa conta', async () => {
  const { roda } = await comDono();
  const r = roda(() => {
    const comum = Object.assign(fresh(), { code: 'ABCDEF', silver: 777, max: 2 });
    loadCode(btoa(unescape(encodeURIComponent(JSON.stringify(comum)))));
    store.save();
    return [ehDono, S.silver, S.inv.length];
  });
  assert.deepEqual(r, [false, 777, 2]);
});

test('o save copiado da conta de dono não leva a riqueza', async () => {
  const { roda } = await comDono(),
    codigo = roda(() => ((S.max = 6), saveCode())),
    outro = abre();
  const r = outro.roda(c => {
    loadCode(c);
    store.save();
    return [ehDono, S.silver, S.gold, S.mat.nuc, S.inv.length, S.max];
  }, codigo);
  assert.deepEqual(r, [false, 0, 0, 0, 2, 6]);
});

test('arma pegada da mochila na fase vem com a munição que todos podem levar', async () => {
  const { roda } = await comDono();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    return S.inv
      .filter(w => !WEAP[w.k].melee)
      .filter(w => {
        const g = stored(w);
        return g.am + g.res > Math.max(WEAP[w.k].mag * 3, WEAP[w.k].mag + (WEAP[w.k].res || 0));
      })
      .map(w => w.k);
  });
  assert.deepEqual(r, []);
});

test('voltar para a mesma fase não enche as poções de novo', async () => {
  const { roda } = await comDono();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    S.pots = 2;
    viraDono();
    const a = S.pots;
    phase(1, false, { seed: 3 });
    const b = S.pots;
    phase(1, false, { seed: 4 });
    return [a, b, S.pots];
  });
  assert.deepEqual(r, [2, 2, 10]);
});

test('fechar o jogo no meio da fase e voltar pelo botão mantém as poções que sobraram', async () => {
  const { roda } = await comDono();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    S.pots = 2;
    store.save();
    mode = 'title';
    voltaSessao();
    return [mode, run.n, S.pots];
  });
  assert.deepEqual(r, ['play', 1, 2]);
});

test('sem a chave conferida, o save da conta de dono também sai sem riqueza', async () => {
  const { roda } = await comDono(),
    codigo = roda(() => ((ehDono = false), saveCode())),
    outro = abre();
  assert.deepEqual(
    outro.roda(c => (loadCode(c), [S.silver, S.gold, S.inv.length]), codigo),
    [0, 0, 2],
  );
});
