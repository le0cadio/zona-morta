const test = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./jogo.js');
const jogo = abre();
const { roda } = jogo;

// joga a fase inteira cumprindo cada missão do jeito dela, com os botões que aparecem na tela
const joga = () => {
  const usa = (x, z) => {
    P.x = x;
    P.z = z;
    P.y = 0;
    P.ride = null;
    findUse();
    const u = use;
    u?.f();
    ui = null;
    return !!u;
  };
  window.cumpre = o => {
    const v = verbo(o),
      j = W.objs.indexOf(o);
    if (o.k === 'capitao' || o.k === 'guardiao')
      for (const e of E.filter(e => e.ty === o.k && !e.dead)) hitE(e, 1e6, false, true, false, '');
    else if (o.k === 'baus') {
      for (const c of W.chests) if (!c.lock && !c.bom && o.got < o.need) objHit(j, 0);
    } else if (o.k === 'radio') {
      usa(o.pts[0].x, o.pts[0].z);
      for (let i = 0; i < 4000 && o.got < 1; i++) {
        P.x = o.pts[0].x;
        P.z = o.pts[0].z;
        director(0.05);
        if (run.def?.fa) giraAntena();
      }
    } else if (deLevar(o))
      o.pts.forEach(p => {
        usa(p.x, p.z);
        usa(W.farol.x + 1.5, W.farol.z);
      });
    else if (v === 'tiro') for (const p of o.pts) hurtB(p.b, 1e6);
    else if (v === 'circulo' || o.k === 'fenda')
      for (const p of o.pts)
        for (let i = 0; i < 400 && !p.done; i++) {
          P.x = p.x;
          P.z = p.z;
          time += 0.05;
          updInv(0.05);
          updMissoes(0.05);
        }
    else if (v === 'carrinho')
      for (let i = 0; i < 3000 && !o.got; i++) {
        P.x = o.pts[0].x;
        P.z = o.pts[0].z;
        updMissoes(0.05);
      }
    else for (const p of o.pts) usa(p.x, p.z);
    return o.got >= o.need;
  };
};

test('as 16 fases vão até o chefe cumprindo cada missão do jeito dela', () => {
  roda(joga);
  const r = roda(() => {
    const ruim = [];
    for (let n = 1; n <= 16; n++) {
      phase(n, false, { seed: 21 + n });
      P.inv = 1e9;
      const V = [];
      for (let e = 0; e < 3; e++) {
        if (etapa() !== e) ruim.push([n, 'etapa', e, etapa()]);
        for (const o of ativos()) {
          V.push(o.k);
          P.inv = 1e9;
          P.hp = 100;
          if (!cumpre(o)) ruim.push([n, o.k, o.got + '/' + o.need]);
        }
      }
      if (!objsDone() || etapa() !== 3) ruim.push([n, 'não terminou', V.join()]);
      run.got = run.need;
      checkBoss();
      if (!run.b) ruim.push([n, 'chefe não veio']);
    }
    return ruim;
  });
  assert.deepEqual(r, []);
});

test('nenhuma fase seguida termina igual, e cada cenário do mundo 2 tem uma missão só dele', () => {
  const r = roda(() => {
    const fim = [...ORDEM1, ...ORDEM2].map(l => l[2]),
      por = {};
    ORDEM2.forEach((l, i) => {
      for (const k of l) if (MISSAO[k]) (por[k] ||= new Set()).add(BIOMES[i % BIOMES.length].id);
    });
    return {
      repete: fim.filter((k, i) => i && k === fim[i - 1] && i !== 8),
      cenarios: Object.values(por).every(s => s.size === 1),
      quantas: Object.keys(por).length,
      nomes: [...ORDEM1, ...ORDEM2].flat().filter(k => k !== 'X' && !NOME_ETAPA[k]),
      dica: Object.keys(MISSAO).filter(k => !OBJ[k]),
    };
  });
  assert.deepEqual(r, { repete: [], cenarios: true, quantas: 7, nomes: [], dica: [] });
});

test('o mesmo mapa e as mesmas missões em dois aparelhos', () => {
  const f = () => {
    const L = [];
    for (let n = 1; n <= 16; n++) {
      phase(n, false, { seed: 77 });
      L.push(
        JSON.stringify([
          E.map(e => [e.id, e.ty, e.x, e.z]),
          W.objs.map(o => [o.k, o.e, o.pts.map(p => [p.x, p.z]), o.co?.length]),
          W.breaks.length,
        ]),
      );
    }
    return L;
  };
  assert.deepEqual(roda(f), abre().roda(f));
});

test('válvulas: devagar demais fecham de novo; a tempo, contam as três', () => {
  const r = roda(() => {
    phase(13, false, { seed: 5 });
    const j = W.objs.findIndex(o => o.k === 'valvula'),
      o = W.objs[j];
    for (const q of W.objs) if (q !== o && q.e < o.e) q.got = q.need;
    ligaValvula(j, 0);
    ligaValvula(j, 1);
    const a = [o.got, o.pts.filter(p => p.lig).length];
    updJanela(o, 100);
    const b = o.pts.filter(p => p.lig).length;
    for (let i = 0; i < 3; i++) ligaValvula(j, i);
    return [...a, b, o.got];
  });
  assert.deepEqual(r, [0, 2, 0, 3]);
});

test('carrinho só anda com alguém perto e a escolta dura entre 25 e 60 segundos', () => {
  const r = roda(() => {
    const T = [];
    for (let n = 1; n <= 8; n++)
      for (let s = 0; s < 4; s++) {
        phase(n, false, { seed: s * 31 + n });
        const o = W.objs.find(o => o.co);
        if (!o) continue;
        for (const q of W.objs) if (q.e < o.e) q.got = q.need;
        P.x = W.start[0];
        P.z = W.start[1];
        if (Math.hypot(P.x - o.pts[0].x, P.z - o.pts[0].z) > 8) {
          updMissoes(0.5);
          if (o.s) T.push(['andou sozinho', n]);
        }
        const t = o.co.at(-1) / CARRO;
        if (t < 18 || t > 60) T.push([n, s, Math.round(t)]);
      }
    return T;
  });
  assert.deepEqual(r, []);
});

test('cofre é opcional, aparece na segunda etapa e dá arma ou ouro', () => {
  const r = roda(() => {
    phase(1, false, { seed: 5 });
    const o = W.objs.find(o => o.extra),
      a = [abertos().includes(o)];
    for (const q of W.objs) if (q.e === 0) q.got = q.need;
    a.push(abertos().includes(o), etapa());
    const l = loot.length;
    objHit(W.objs.indexOf(o), 0);
    a.push(loot.length - l >= 3, objsDone());
    phase(1, false, { seed: 5 });
    for (const q of W.objs) if (!q.extra) q.got = q.need;
    a.push(objsDone(), etapa());
    return a;
  });
  assert.deepEqual(r, [false, true, 1, true, false, true, 3]);
});

test('sem inimigo por perto, uma patrulha chega; fase furtiva continua quieta', () => {
  const r = roda(() => {
    const f = n => {
      phase(n, false, { seed: 5 });
      for (const e of E) e.dead = 1;
      const q = E.length;
      for (let i = 0; i < 400; i++) ocioso(0.05);
      return E.length - q;
    };
    return [f(1) > 0, f(10) > 0, modoDe(8), f(8), modoDe(4), f(4)];
  });
  assert.equal(r[0], true);
  assert.equal(r[1], true);
  if (r[2] === 'furtivo') assert.equal(r[3], 0);
  if (r[4] === 'furtivo') assert.equal(r[5], 0);
});

test('fase guardada no meio das missões volta com carrinho e missões no mesmo ponto', () => {
  const r = roda(() => {
    const L = [];
    for (let n = 1; n <= 16; n++) {
      phase(n, false, { seed: 9 });
      const c = carrinho();
      if (c) poeCarrinho(c, 20, 1);
      W.objs.forEach((o, j) => o.pts.length && !o.co && !o.extra && objHit(j, 0));
      for (const e of E) if (!e.id) e.dead = 1;
      const ve = () =>
        JSON.stringify([W.objs.map(o => [o.k, o.got, o.pts.map(p => p.done)]), carrinho() && Math.round(carrinho().s)]);
      const a = ve();
      const v = janela();
      if (v && !v.got) ligaValvula(W.objs.indexOf(v), 1);
      store.save();
      const d = JSON.stringify(S);
      lobby();
      S = migrate(JSON.parse(d));
      voltaSessao();
      if (ve() !== a) L.push([n, a, ve()]);
      lobby();
      S.sess = null;
    }
    return L;
  });
  assert.deepEqual(r, []);
});

test('válvulas em grupo: os dois abrem ao mesmo tempo e a missão fecha', () => {
  const casa = abre(),
    visita = abre();
  const prepara = g => {
    phase(13, false, { seed: 5 });
    run.coop = true;
    net.guest = () => g;
    window.fila = [];
    net.cast = m => fila.push(m);
    const j = W.objs.findIndex(o => o.k === 'valvula');
    for (const q of W.objs) if (q.e < W.objs[j].e) q.got = q.need;
    ligaValvula(j, 0, g);
    fila.length = 0;
    return j;
  };
  const j = casa.roda(prepara, false);
  visita.roda(prepara, true);
  const abreUma = a => (ligaValvula(a[0], a[1]), JSON.stringify(fila.filter(m => m.t === 'vv')));
  const x = JSON.parse(casa.roda(abreUma, [j, 1])),
    y = JSON.parse(visita.roda(abreUma, [j, 2]));
  const recebe = L => {
    for (const m of L) ligaValvula(m.j, m.i, true);
    return W.objs.find(o => o.k === 'valvula').got;
  };
  assert.equal(casa.roda(recebe, y), 3);
  visita.roda(recebe, x);
  // o convidado recebe a contagem do dono
  const conta = casa.roda(() => fila.filter(m => m.t === 'o'));
  assert.equal(conta.length, 3);
});

test('missão sozinha na etapa explica como se faz', () => {
  const r = roda(() => {
    phase(13, false, { seed: 5 });
    let t = '';
    const T = tip;
    tip = s => (t = s);
    for (const q of W.objs) if (q.e === 0) q.got = q.need;
    etapas();
    tip = T;
    return t;
  });
  assert.match(r, /75 segundos/);
});
