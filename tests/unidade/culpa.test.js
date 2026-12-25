const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abre } = require('./jogo.js');
const { roda } = abre();

test('todo inimigo e todo bicho tem nome e dica na tela de queda', () => {
  assert.deepEqual(
    roda(() => [...Object.keys(ETY), ...Object.keys(MONTA)].filter(k => !CULPA[k]?.[0] || !CULPA[k]?.[1])),
    [],
  );
});

test('nenhum dano chega sem origem', () => {
  const src = path.join(__dirname, '../../frontend/src');
  const falta = [];
  for (const d of fs.readdirSync(src).filter(d => !d.includes('.')))
    for (const f of fs.readdirSync(path.join(src, d)).filter(f => f.endsWith('.js')))
      fs.readFileSync(path.join(src, d, f), 'utf8')
        .split('\n')
        .forEach((l, i) => {
          const m = /(?<!function )hurtP\((.*)/.exec(l);
          if (!m) return;
          // conta as vírgulas de fora dos parênteses
          let n = 0,
            p = 0;
          for (const c of m[1]) {
            if (c === '(') p++;
            if (c === ')' && p-- === 0) break;
            if (c === ',' && p === 0) n++;
          }
          if (n < 3) falta.push(f + ':' + (i + 1));
        });
  assert.deepEqual(falta, []);
});

test('a queda aponta quem mais pesou no fim da luta, não o último arranhão', () => {
  const r = roda(() => {
    phase(3, false, { seed: 5 });
    P.inv = 0;
    P.hp = 100;
    P.dores = [];
    time = 100;
    anotaDor('soldado', 90);
    time = 130;
    anotaDor('cavaleiro', 60);
    anotaDor('soldado', 9);
    const a = causaDaQueda();
    P.dores = [];
    return [a.s, a.pc, textoQueda()];
  });
  assert.deepEqual(r, ['cavaleiro', 87, '']);
});

test('origem desconhecida vinda da rede é ignorada', () => {
  assert.deepEqual(
    roda(() => ['<img>', 'constructor', '__proto__', null, 5, 'yeti'].map(culpaDe)),
    ['', '', '', '', '', 'yeti'],
  );
});

test('lacraia avisa antes de morder: quem sai de lado não leva dano, quem fica leva', () => {
  const r = roda(() => {
    const tenta = sai => {
      phase(9, false, { seed: 5 });
      for (const e of E) e.dead = 1;
      const w = W.worms[0];
      w.x = P.x;
      w.z = P.z - 2.2;
      w.yaw = Math.PI;
      w.brava = 9;
      w.cd = 0;
      P.inv = 0;
      P.hp = 100;
      let avisou = 0;
      for (let i = 0; i < 40; i++) {
        time += 0.05;
        updMonta(w, 0, 0.05, false);
        if (w.arma > 0) avisou += 0.05;
        if (sai && avisou > 0.3) P.x = w.x + 4;
        if (w.cd > 1 && avisou) break;
      }
      return [P.hp < 100, avisou >= 0.5];
    };
    return [tenta(false), tenta(true)];
  });
  assert.deepEqual(r, [
    [true, true],
    [false, true],
  ]);
});

test('fogo recém-nascido não queima, e o aviso do clima não ocupa o meio da tela', () => {
  const r = roda(() => {
    phase(3, false, { seed: 5 });
    P.inv = 0;
    P.hp = 100;
    P.burn = 0;
    W.fires = [];
    addFire(P.x, P.z, 8, 1.2);
    updFire(0.3);
    const a = P.hp;
    updFire(0.5);
    return [a, P.hp < 100];
  });
  assert.deepEqual(r, [100, true]);
});

test('inimigos do mundo 2 usam o material que clareia de longe, inclusive depois de levar tiro', () => {
  const r = roda(() => {
    const ve = n => {
      phase(n, false, { seed: 5 });
      const e = E.find(e => !e.fera),
        L = new Set();
      pisca(e.g, true);
      pisca(e.g, false);
      e.g.traverse(m => m.isMesh && [VC, VCE].includes(m.material) && L.add(m.material === VCE ? 'claro' : 'normal'));
      return [...L];
    };
    return [ve(4), ve(12)];
  });
  assert.deepEqual(r, [['normal'], ['claro']]);
});

test('hitT sempre recebe um inimigo com nome', () => {
  const src = path.join(__dirname, '../../frontend/src/jogo');
  const ruim = fs
    .readdirSync(src)
    .flatMap(f => fs.readFileSync(path.join(src, f), 'utf8').match(/hitT\([^;]*\{[^}]*\}/g) || [])
    .filter(l => !/ty:/.test(l));
  assert.deepEqual(ruim, []);
});

// cavaleiro sozinho com o jogador em campo aberto; `sai` diz o que o jogador faz quando a faixa trava
const investida = `(dist, sai, atraso) => {
  phase(3, false, { seed: 5 });
  for (const e of E) e.dead = 1;
  W.boxes = []; W.houses = []; W.breaks = []; W.worms = [];
  P.x = 0; P.z = 0; P.y = 0; P.vx = P.vz = 0; P.inv = 0; P.vest = 0; P.hp = 1e4;
  const e = spawn('cavaleiro', 0, -dist, 3, W.bm);
  boss = e; run.b = 1; e.yaw = Math.PI; e.ks = 'mira'; e.kt = 0.9; e.arm = 3;
  let t = 0, x0, z0, yaw, larg = 0, lado = 0;
  for (let i = 0; i < 400 && (e.ks === 'mira' || e.ks === 'trava' || e.ks === 'carga'); i++) {
    time += 0.02;
    if (e.ks === 'trava' && yaw === undefined) { x0 = e.x; z0 = e.z; yaw = e.yaw; }
    if (yaw !== undefined && (t += 0.02) > atraso && sai) { P.x += 5.4 * 0.02 * Math.cos(yaw); P.z -= 5.4 * 0.02 * Math.sin(yaw); }
    updKnight(e, 0.02, P);
    if (yaw !== undefined) {
      const a = e.x - x0, b = e.z - z0;
      larg = Math.max(larg, -(a * Math.sin(yaw) + b * Math.cos(yaw)));
      lado = Math.max(lado, Math.abs(a * Math.cos(yaw) - b * Math.sin(yaw)));
    }
  }
  return { levou: P.hp < 1e4, larg, lado };
}`;

test('cavaleiro: quem sai de lado quando a faixa trava escapa, quem fica parado leva', () => {
  const r = roda(`() => {
    const f = ${investida}, L = [];
    for (const d of [8, 11, 14, 18, 22]) for (const [s, a] of [[1, 0.1], [1, 0.3], [0, 0]]) L.push([d, s, a, f(d, s, a).levou]);
    return L.filter(l => l[3] === !!l[1]);
  }`);
  assert.deepEqual(r, []);
});

test('cavaleiro: a investida anda exatamente pela faixa', () => {
  const r = roda(`() => { const f = ${investida}; return [8, 14, 22].map(d => f(d, 1, 0.1)); }`);
  for (const q of r) {
    assert.ok(q.lado < 0.05, 'desviou ' + q.lado);
    assert.ok(Math.abs(q.larg - 26) < 1.5, 'andou ' + q.larg);
  }
});
