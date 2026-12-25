const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');

// dois jogos de verdade ligados por um fio: o que um manda, o outro recebe
function dupla() {
  const a = abre(),
    b = abre();
  const fila = [];
  const liga = (eu, nome) => {
    eu.roda(cod => {
      globalThis.saida = [];
      const p = { code: cod === 'AAAAAA' ? 'BBBBBB' : 'AAAAAA', name: 'Amigo', x: 1, z: 0, down: false, ch: {} };
      globalThis.amigo = p;
      net.me = () => cod;
      net.all = () => new Map([[p.code, p]]);
      net.aqui = () => true;
      net.to = (c, m) => saida.push(JSON.parse(JSON.stringify(m)));
      lobby();
      P.x = P.z = 0;
      S.pots = 4;
      S.silver = 100;
      S.inv.push({ id: S.nid++, k: 'akm', r: 2, l: 3 });
      S.am.akm = 90;
    }, nome);
  };
  liga(a, 'AAAAAA');
  liga(b, 'BBBBBB');
  // entrega tudo que está no fio; `corta` permite segurar mensagens
  const anda = (corta = () => false) => {
    for (let i = 0; i < 20; i++) {
      let n = 0;
      for (const [de, para] of [
        [a, b],
        [b, a],
      ])
        for (const m of de.roda(() => saida.splice(0))) {
          if (corta(m)) {
            fila.push([para, m]);
            continue;
          }
          para.roda(m => chegaTroca(amigo, m), m);
          n++;
        }
      if (!n) return;
    }
  };
  const abreT = () => {
    a.roda(() => pedeTroca(amigo));
    anda();
    b.roda(() => act('asksim'));
    anda();
  };
  const conta = q =>
    q.roda(() => ({
      akm: S.inv.filter(w => w.k === 'akm').length,
      nivel: S.inv.find(w => w.k === 'akm')?.l,
      balas: S.am.akm || 0,
      pots: S.pots,
      prata: S.silver,
      aberta: !!T,
    }));
  return { a, b, anda, abreT, conta, fila };
}

test('troca: arma, balas, poção e prata passam de um para o outro', () => {
  const { a, b, anda, abreT, conta } = dupla();
  b.roda(() => {
    S.inv = S.inv.filter(w => w.k !== 'akm');
    delete S.am.akm;
  });
  abreT();
  a.roda(() => {
    armaT(S.inv.find(w => w.k === 'akm').id);
    T.meu.p = 2;
    mudei();
  });
  b.roda(() => {
    T.meu.s = 60;
    mudei();
  });
  anda();
  b.roda(() => confirmaT());
  anda();
  assert.equal(conta(a).akm, 1, 'só um confirmou: nada muda');
  a.roda(() => confirmaT());
  anda();
  const x = conta(a),
    y = conta(b);
  assert.deepEqual([x.akm, x.pots, x.prata, x.aberta], [0, 2, 160, false]);
  assert.deepEqual([y.akm, y.nivel, y.balas, y.pots, y.prata, y.aberta], [1, 3, 90, 6, 40, false]);
});

test('troca: só munição, na quantidade escolhida', () => {
  const { a, b, anda, abreT, conta } = dupla();
  abreT();
  a.roda(() => {
    T.meu.b[S.inv.find(w => w.k === 'akm').id] = 35;
    mudei();
  });
  anda();
  a.roda(() => confirmaT());
  b.roda(() => confirmaT());
  anda();
  assert.deepEqual([conta(a).balas, conta(b).balas], [55, 125]);
});

test('troca: mudar a oferta derruba a confirmação do outro', () => {
  const { a, b, anda, abreT, conta } = dupla();
  abreT();
  b.roda(() => confirmaT());
  anda();
  a.roda(() => {
    T.meu.p = 1;
    mudei();
    T.meu.p = 0;
    mudei();
    confirmaT();
  });
  anda();
  assert.equal(
    b.roda(() => T.ok),
    false,
  );
  assert.equal(conta(a).aberta && conta(b).aberta, true);
});

test('troca: cancelar com a confirmação no caminho não perde nem duplica item', () => {
  for (const ordem of [0, 1]) {
    const { a, b, anda, abreT, conta } = dupla();
    abreT();
    a.roda(() => {
      T.meu.p = 3;
      mudei();
    });
    anda();
    b.roda(() => confirmaT());
    if (ordem) anda();
    b.roda(() => saiTroca());
    a.roda(() => confirmaT());
    anda();
    const x = conta(a),
      y = conta(b);
    assert.equal(x.pots + y.pots, 8, `ordem ${ordem}: ${x.pots} + ${y.pots}`);
    assert.equal(x.aberta || y.aberta, false);
  }
});

test('troca: oferta malfeita vinda da rede é limpa', () => {
  const { a, abreT } = dupla();
  abreT();
  const r = a.roda(() => {
    chegaTroca(amigo, {
      a: 'of',
      r: 1,
      o: { w: [{ k: 'constructor' }, { k: 'akm', r: 99, l: -5, a: 1e9 }, null], b: 'x', p: 500, s: -3 },
    });
    return T.dele;
  });
  assert.equal(r.w.length, 1);
  assert.deepEqual([r.w[0].l, r.w[0].a, r.b.length, r.p, r.s], [1, 5000, 0, 10, 0]);
});

test('troca: não fecha se passar de 10 poções', () => {
  const { a, b, anda, abreT } = dupla();
  b.roda(() => {
    S.pots = 9;
  });
  abreT();
  a.roda(() => {
    T.meu.p = 3;
    mudei();
  });
  anda();
  b.roda(() => confirmaT());
  assert.equal(
    b.roda(() => T.ok),
    false,
  );
});

test('troca dentro da fase: a arma sai da mão e as balas entram na de quem recebe', () => {
  const { a, b, anda, abreT } = dupla();
  for (const q of [a, b])
    q.roda(() => {
      S.eq = [S.inv.find(w => w.k === 'akm').id];
      phase(1, false, { seed: 5 });
      P.x = P.z = 0;
    });
  b.roda(() => {
    amigo.x = 1;
  });
  const antes = b.roda(() => balasT(S.inv.find(w => w.k === 'akm')));
  abreT();
  a.roda(() => {
    armaT(S.inv.find(w => w.k === 'akm').id);
  });
  anda();
  a.roda(() => confirmaT());
  b.roda(() => confirmaT());
  anda();
  const [naMao, armas] = a.roda(() => [P.guns.some(q => q.w.k === 'akm'), P.guns.length]);
  assert.equal(naMao, false);
  assert.ok(armas >= 1);
  assert.ok(b.roda(() => balasT(S.inv.find(w => w.k === 'akm'))) > antes);
});

test('poções: 10 no máximo, na loja, no save antigo e no chão', () => {
  const { roda } = abre({ save: { v: 1, t: 1, pots: 25, silver: 0 } });
  const r = roda(() => {
    const v = [S.pots, S.silver];
    S.silver = 1000;
    act('buy', { id: 'pot' });
    v.push(S.pots, S.silver);
    phase(1, false, { seed: 1 });
    take({ k: 'pot', v: 1 });
    v.push(
      S.pots,
      loot.some(l => l.k === 'pot'),
    );
    return v;
  });
  assert.deepEqual([r[0], r[2], r[3], r[4], r[5]], [10, 10, 1000, 10, true]);
});

test('troca: o que foi prometido sai na hora, então não dá para gastar duas vezes', () => {
  const { a, b, anda, abreT, conta } = dupla();
  abreT();
  b.roda(() => {
    T.meu.s = 90;
    mudei();
  });
  anda();
  b.roda(() => confirmaT());
  assert.equal(conta(b).prata, 10);
  // o recibo se perde no caminho, e a troca só se resolve depois
  anda(m => m.a === 'ok');
  b.roda(() => {
    saiTroca();
  });
  anda();
  b.roda(() => chegaRecibo('AAAAAA', { a: 'nf', id: S.travas.AAAAAA?.id }));
  assert.equal(conta(a).prata + conta(b).prata, 200);
  assert.equal(conta(b).prata, 100);
});

test('troca: confirmar e desistir muitas vezes não cria nem some nada, na ilha e na fase', () => {
  for (const fase of [false, true]) {
    const { b } = dupla();
    const r = b.roda(fase => {
      S.inv.push({ id: S.nid++, k: 'pistola', r: 3, l: 5 });
      norm(S);
      S.am.pistola = 40;
      if (fase) {
        phase(1, false, { seed: 3 });
        run.silver = 80;
        const w = { id: S.nid++, k: 'uzi', r: 1, l: 2 };
        run.items.push(w);
        run.st[w.id] = mk(w, 77);
      }
      const ve = () =>
        JSON.stringify([
          prataT(),
          S.silver,
          S.pots,
          armasT()
            .map(w => [w.k, w.r, w.l, balasT(w)])
            .sort(),
          P.guns.map(g => g.w.k).sort(),
          (run?.items || []).map(w => w.k),
        ]);
      const antes = ve();
      for (let i = 0; i < 6; i++) {
        abreTroca(amigo, 'x' + i);
        T.lider = false;
        T.meu.w = armasT()
          .filter(w => !inicial(w))
          .map(w => w.id);
        T.meu.p = 2;
        T.meu.s = 30;
        confirmaT();
        destrava(T.c);
        fimTroca();
      }
      return [antes, ve()];
    }, fase);
    assert.equal(r[1], r[0], 'fase ' + fase);
  }
});

test('troca: o recibo que chega na tela de fim entrega no inventário', () => {
  const { b } = dupla();
  const r = b.roda(() => {
    phase(1, false, { seed: 3 });
    run.silver = 100;
    S.silver = 0;
    abreTroca(amigo, 'z');
    T.lider = false;
    T.meu.s = 40;
    T.dele = limpaT({ w: [{ k: 'uzi', r: 1, l: 2, a: 77 }] });
    confirmaT();
    const q = S.travas[amigo.code];
    fimTroca();
    P.down = 1e-3;
    die();
    chegaRecibo(amigo.code, { a: 'vai', id: q.id, m: q.d, d: q.m });
    return [mode, S.inv.some(w => w.k === 'uzi'), S.am.uzi, S.silver];
  });
  assert.deepEqual(r, ['end', true, 77, 30]);
});
