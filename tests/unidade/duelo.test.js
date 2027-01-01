const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const { roda } = abre();

// um rival de mentira no grupo, com a rede trocada por uma lista do que foi enviado
const monta = `
  globalThis.__n ||= { ...net };
  globalThis.enviado = [];
  S.code = 'AAAAAA';
  globalThis.rival = { code: 'BBBBBB', name: 'Bruno', x: 0, y: 0, z: 0, yaw: 0, hp: 100, loc: 'x', down: false };
  globalThis.outros = new Map([['BBBBBB', rival]]);
  Object.assign(net, {
    me: () => 'AAAAAA', all: () => outros, aqui: () => true, on: () => true, guest: () => false, party: () => true,
    mates: () => [], tick() {}, cast: m => enviado.push(m), to: (c, m) => enviado.push({ ...m, para: c }), host: m => enviado.push(m),
  });
  duelo({ seed: 7, coop: true });
  P.inv = 0;
`;
const prepara = () => roda(s => void (0, eval)(s), monta);
const fim = () => roda(() => void Object.assign(net, __n));
const passar = `globalThis.ate = (f, n = 4000) => { while (run.du.f !== f && n-- > 0 && mode === 'play') step(0.05); return run.du.f; }`;

test('mapa: mesma semente, mesmo mapa; igual nos quatro lados; vagas livres, ligadas e sem visão direta', () => {
  const r = roda(() => {
    const ruins = [];
    for (let s = 1; s < 25; s++) {
      duelo({ seed: s, coop: true });
      const a = JSON.stringify(W.boxes.map(b => [b.x0, b.y0, b.z0]));
      duelo({ seed: s, coop: true });
      if (a !== JSON.stringify(W.boxes.map(b => [b.x0, b.y0, b.z0]))) ruins.push(['mapa diferente', s]);
      const V = [
        [20, 0],
        [0, 20],
        [-20, 0],
        [0, -20],
      ];
      flow(W, 20, 0);
      for (const [x, z] of V) {
        if (hits(W, x, 0.05, z, 0.35, 1.8)) ruins.push(['vaga presa', s, x, z]);
        if (!(W.nav.d[((z + W.hz) | 0) * W.nav.nx + ((x + W.hx) | 0)] >= 0)) ruins.push(['sem caminho', s, x, z]);
        for (const [a, b] of V) {
          const d = Math.hypot(a - x, b - z);
          if (d > 1 && !ray(W, x, 1.6, z, (a - x) / d, 0, (b - z) / d, d).hit) ruins.push(['visão direta', s, x, z]);
        }
      }
      // gira um quarto de volta e tem de dar o mesmo desenho
      const c = new Set(
        W.boxes.map(b => [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2].map(v => Math.round(v * 100) + 0).join()),
      );
      for (const b of W.boxes) {
        const k = [-(b.z0 + b.z1) / 2, (b.x0 + b.x1) / 2].map(v => Math.round(v * 100) + 0).join();
        if (!c.has(k)) ruins.push(['desigual', s, k]);
      }
    }
    return ruins;
  });
  assert.deepEqual(r, []);
});

test('banimento: até 3 por pessoa, e arma banida nunca entra no round', () => {
  prepara();
  const r = roda(p => {
    (0, eval)(p);
    ate('ban');
    for (const k of ['uzi', 'akm', 'missil', 'm16']) bane(k);
    const meus = run.du.b.AAAAAA.slice();
    chegaBan('BBBBBB', { r: 1, l: ['p90', 'p90', 'faca', 'qbz', 'doze', 'deagle'], o: 1 });
    const dele = run.du.b.BBBBBB.slice();
    prontoBan();
    const t = run.du.t;
    step(0.05);
    const cedo = t > 5 && run.du.t <= 1;
    let furo = 0;
    for (let i = 0; i < 200; i++) {
      faseDu('conta');
      if (run.du.a.length !== 2 || run.du.a.some(k => [...meus, ...dele].includes(k))) furo++;
    }
    return [meus, dele, cedo, furo, P.guns.length, P.guns[2].w.k];
  }, passar);
  fim();
  assert.deepEqual(r, [['uzi', 'akm', 'missil'], ['p90', 'qbz', 'doze'], true, 0, 3, 'faca']);
});

test('mesmo com 4 jogadores banindo 3 cada, sobram armas para o round', () => {
  assert.ok(roda(() => DU_ARMAS.length - 4 * DU_BANS) >= 2);
});

test('round: parado até valer, tiro avisa o rival, 3 pontos encerram e nada do inventário muda', () => {
  prepara();
  const r = roda(p => {
    (0, eval)(p);
    const inv = JSON.stringify([S.inv, S.silver, S.am, S.pots]),
      v = S.ct.duelo || 0;
    ate('conta');
    const lugar = [P.x, P.z];
    K.KeyW = true;
    for (let i = 0; i < 20; i++) step(0.05);
    const parado = Math.hypot(P.x - lugar[0], P.z - lugar[1]) < 0.01;
    K.KeyW = false;
    ate('luta');
    rival.x = P.x - 6;
    rival.z = P.z;
    step(0.05);
    const e = E.find(e => e.ty === 'rival');
    enviado.length = 0;
    hurtE(e, 1e5, true);
    const m = enviado.find(m => m.t === 'pv');
    for (let i = 0; i < 3; i++) {
      ate('luta');
      caiuDu('BBBBBB');
      step(0.05);
      if (i < 2) ate('ban');
    }
    for (let i = 0; i < 200 && mode === 'play'; i++) step(0.05);
    const depois = mode;
    lobby();
    return [
      parado,
      m.para,
      m.d,
      depois,
      (S.ct.duelo || 0) - v,
      JSON.stringify([S.inv, S.am, S.pots]) === JSON.stringify(JSON.parse(inv).filter((_, i) => i !== 1)),
    ];
  }, passar);
  fim();
  assert.deepEqual(r, [true, 'BBBBBB', 95, 'end', 1, true]);
});

test('quem leva o tiro confere: só na luta, só arma do round, com teto de dano', () => {
  prepara();
  const r = roda(p => {
    (0, eval)(p);
    ate('conta');
    const hp = () => Math.round(P.hp);
    levaTiro('BBBBBB', { d: 50, k: run.du.a[0], x: 0, z: 0 });
    const antes = hp();
    ate('luta');
    levaTiro('BBBBBB', { d: 50, k: 'arma-que-nao-existe', x: 0, z: 0 });
    levaTiro('CCCCCC', { d: 50, k: run.du.a[0], x: 0, z: 0 });
    const falsos = hp();
    levaTiro('BBBBBB', { d: 1e9, k: run.du.a[0], x: 0, z: 0 });
    const teto = hp();
    levaTiro('BBBBBB', { d: 20, k: 'faca', x: 0, z: 0 });
    return [antes, falsos, teto, P.down, run.du.v.BBBBBB, run.du.f, mode];
  }, passar);
  fim();
  assert.deepEqual(r, [100, 100, 5, 1, 1, 'ponto', 'play']);
});

test('tempo esgotado: ponto de quem tem mais vida; igual é empate', () => {
  prepara();
  const r = roda(p => {
    (0, eval)(p);
    ate('luta');
    run.du.t = 0.01;
    step(0.05);
    const a = [run.du.v.AAAAAA, run.du.v.BBBBBB];
    ate('ban');
    ate('luta');
    rival.hp = 40;
    run.du.t = 0.01;
    step(0.05);
    return [a, run.du.v.AAAAAA, run.du.v.BBBBBB];
  }, passar);
  fim();
  assert.deepEqual(r, [[0, 0], 1, 0]);
});

test('rival que sai encerra o duelo, e a vitória não conta para a conquista', () => {
  prepara();
  const r = roda(p => {
    (0, eval)(p);
    const v = S.ct.duelo || 0;
    ate('luta');
    outros.delete('BBBBBB');
    for (let i = 0; i < 5; i++) step(0.05);
    return [mode, (S.ct.duelo || 0) - v];
  }, passar);
  fim();
  assert.deepEqual(r, ['end', 0]);
});

test('no duelo a vida é igual para todos, não há poção, e a partida não fica guardada', () => {
  prepara();
  const r = roda(() => {
    S.max = 20;
    S.pots = 5;
    P.hp = 10;
    usePot();
    return [maxHp(), P.hp, S.pots, fotoFase()];
  });
  fim();
  assert.deepEqual(r, [100, 10, 5, null]);
});

test('convidado ignora estado inválido do dono e segue o válido', () => {
  prepara();
  const r = roda(() => {
    net.guest = () => true;
    chegaDu({ f: 'xis' });
    chegaDu({
      f: 'ban',
      r: 1,
      s: 15,
      q: ['AAAAAA', 'BBBBBB', 7, '<b>'],
      b: { BBBBBB: ['akm', 'nada'] },
      v: null,
      m: 3,
    });
    const a = [run.du.f, run.du.q, run.du.b.BBBBBB];
    chegaDu({ f: 'conta', r: 1, s: 3, q: ['AAAAAA', 'BBBBBB'], a: ['uzi', 'm16', 'akm'], v: {} });
    return [...a, P.guns.map(g => g.w.k)];
  });
  fim();
  assert.deepEqual(r, ['ban', ['AAAAAA', 'BBBBBB'], ['akm'], ['uzi', 'm16', 'faca']]);
});

test('nenhuma arma de bala é inútil nem imbatível: de 0,7 a 2,8 s para derrubar, acertando tudo', () => {
  const r = roda(() =>
    DU_ARMAS.filter(k => !WEAP[k].aoe)
      .map(k => {
        const w = WEAP[k],
          tiro = Math.min(DU_TETO, w.dmg * (w.pel || 1) * DU_FORCA * (DU_AJUSTE[k] || 1)),
          n = Math.ceil(100 / tiro);
        return [k, (n - 1) * w.rate + Math.floor((n - 1) / w.mag) * w.rel];
      })
      .filter(([k, t]) => t > 2.8 || (t < 0.7 && !WEAP[k].pel)),
  );
  assert.deepEqual(r, []);
});
