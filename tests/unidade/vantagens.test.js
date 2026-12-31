const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

test('vencer oferece três vantagens diferentes, e reabrir a tela não troca', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    win(true);
    const a = ofertaV();
    winPanel();
    return [a.length, new Set(a).size, ofertaV().join() === a.join(), a.every(k => VANTAGEM[k])];
  });
  assert.deepEqual(r, [3, 3, true, true]);
});

test('a escolhida vale na fase seguinte, soma até duas vezes e some ao sair', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    win(true);
    run.vof = 'vida,dano,colete';
    const base = maxHp();
    escolheV('vida');
    escolheV('prata'); // não estava na oferta
    phase(2, true, { seed: 4 });
    const um = [vant('vida'), vant('prata'), maxHp() > base];
    run.vant = 'vida,vida';
    mode = 'end';
    P.venceu = true;
    const fora = [];
    for (let i = 0; i < 30; i++) {
      run.vof = '';
      fora.push(...ofertaV());
    }
    const max = maxHp();
    act('extrair');
    return [...um, fora.includes('vida'), max - maxHp()];
  });
  assert.deepEqual(r, [1, 0, true, false, 40]);
});

test('quem segue sem escolher leva a primeira, e quem cai perde todas', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    win(true);
    run.vof = 'colete,dano,vida';
    phase(2, true, { seed: 4 });
    const a = [run.vant, P.vest];
    P.inv = 0;
    die();
    phase(1, false, { seed: 5 });
    return [...a, run.vant || ''];
  });
  assert.deepEqual(r, ['colete', 35, '']);
});

test('cada vantagem faz o que diz', () => {
  const { roda } = abre();
  const r = roda(() => {
    phase(1, false, { seed: 3 });
    const mede = v => {
      run.vant = v;
      P.hp = 80;
      P.vest = 0;
      P.inv = 0;
      hurtP(20, P.x, P.z, 'soldado');
      const levou = 80 - P.hp;
      P.guns[0].am = 0;
      P.rel = 0;
      P.gi = 0;
      reload();
      return [meuDano(P.guns[0].w), levou, P.relM];
    };
    const n = mede(''),
      d = mede('dano,pele,recarga');
    return [d[0] / n[0], d[1] / n[1], d[2] / n[2]].map(x => Math.round(x * 100) / 100);
  });
  assert.deepEqual(r, [1.12, 0.88, 0.8]);
});

test('as vantagens continuam depois de fechar o jogo no meio da fase', () => {
  const { roda } = abre();
  assert.equal(
    roda(() => {
      phase(2, false, { seed: 3 });
      run.vant = 'dano,vida';
      store.save();
      mode = 'title';
      voltaSessao();
      return run.vant;
    }),
    'dano,vida',
  );
});
