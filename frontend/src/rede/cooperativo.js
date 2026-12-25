// Multiplayer cooperativo: amigos por código, conexão direta entre os aparelhos.
//
// - Cada jogador tem um código. O PeerJS só apresenta um aparelho ao outro; os dados do jogo vão direto.
// - O dono do mundo ("host") decide a vida e os passos dos bots. Os convidados mandam acertos e recebem posições.
// - Cada jogador calcula o dano no próprio personagem e tem o próprio loot.
// - Tudo que chega de fora é tratado como não confiável: números são limitados e textos nunca viram HTML.
const net = (() => {
  const PREFIX = 'zona-morta-v1-',
    MAX = 4,
    SILENT = 9000;
  const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] };
  const links = new Map(); // código -> conexão com amigo confirmado
  const others = new Map(); // código -> jogador do grupo, já no formato que a IA entende
  const pending = new Map(); // pedidos de amizade recebidos
  const waiting = new Map(); // pedidos de amizade enviados
  let peer = null,
    state = 'off',
    host = null,
    vote = null,
    sendT = 0,
    snapT = 0,
    dialT = 0,
    beatT = 0,
    snapN = 0;

  const me = () => S.code;
  const num = (v, a, b) => {
    v = +v;
    return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : 0;
  };
  const pos = v => num(v, -400, 400);
  const okCode = c => typeof c === 'string' && /^[A-HJ-NP-Z2-9]{6}$/.test(c);
  const cleanName = n =>
    String(n ?? '')
      .replace(/[^\p{L}\p{N} _.-]/gu, '')
      .trim()
      .slice(0, 16) || 'Jogador';
  const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
  const cleanLook = l => ({
    skin: num(l?.skin, 0, SKINS.length - 1) | 0,
    hc: num(l?.hc, 0, HCOL.length - 1) | 0,
    hair: own(HAIRS, l?.hair) ? l.hair : 'curto',
    hat: own(HATS, l?.hat) ? l.hat : 'nenhum',
    fit: own(FITS, l?.fit) ? l.fit : 'recruta',
    bag: l?.bag ? 1 : 0,
  });
  const random = n => {
    const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
      b = crypto.getRandomValues(new Uint8Array(n));
    return [...b].map(v => a[v % a.length]).join('');
  };
  async function proof(key, nonce, who) {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key + '|' + nonce + '|' + who));
    return [...new Uint8Array(d)]
      .slice(0, 16)
      .map(v => v.toString(16).padStart(2, '0'))
      .join('');
  }
  const friend = c => S.friends.find(f => f.c === c);
  const isHost = () => host === me();
  const inParty = () => !!host && others.size > 0;
  const refresh = () => {
    if (ui === 'amigos') amigos();
  };

  // ---------- conexão ----------
  function start() {
    if (peer || typeof Peer === 'undefined') {
      if (!peer) state = 'erro';
      return;
    }
    if (!okCode(S.code)) {
      S.code = random(6);
      store.save();
    }
    state = 'conectando';
    const o = Object.assign({ debug: 0, config: ICE }, window.ZM_PEER || {});
    const p = (peer = new Peer(PREFIX + S.code, o));
    p.on('open', () => {
      state = 'on';
      dialT = 0;
      refresh();
    });
    p.on('connection', c => wire(c, false));
    p.on('disconnected', () => {
      if (peer !== p || p.destroyed) return;
      state = 'conectando';
      setTimeout(() => {
        if (peer === p && !p.destroyed && p.disconnected) p.reconnect();
      }, 3000);
    });
    p.on('error', e => {
      if (e.type === 'peer-unavailable') {
        const c = String(e.message).slice(-6);
        if (waiting.has(c)) {
          waiting.delete(c);
          tip('Esse código não está online agora. Peça para abrir o jogo.');
        }
        refresh();
        return;
      }
      if (e.type === 'unavailable-id') {
        state = 'duplicado';
        p.destroy();
        if (peer === p) peer = null;
      } else if (['browser-incompatible', 'server-error', 'socket-error', 'network'].includes(e.type)) {
        state = 'erro';
        if (p.destroyed && peer === p) peer = null;
      }
      refresh();
    });
  }
  const dial = c => {
    if (peer?.open) wire(peer.connect(PREFIX + c, { reliable: true, serialization: 'json' }), true, c);
  };

  function wire(c, out, target) {
    if (!c) return;
    if (!out && links.size + pending.size > 12) return c.close();
    const L = { c, code: null, nonce: random(12), ok: false, seen: Date.now(), out, target };
    const hello = () => raw(L, { t: 'hi', c: me(), n: S.name, x: L.nonce, v: VERSAO });
    c.on('open', hello);
    c.on('data', d => {
      if (!d || typeof d !== 'object' || typeof d.t !== 'string') return;
      L.seen = Date.now();
      Promise.resolve(L.ok ? game(L, d) : greet(L, d)).catch(() => {});
    });
    c.on('close', () => drop(L));
    c.on('error', () => drop(L));
    setTimeout(() => {
      if (!L.ok && !pending.has(L.code) && !waiting.has(L.code || target)) c.close();
    }, 20000);
  }
  const raw = (L, m) => {
    if (L?.c.open)
      try {
        L.c.send(m);
      } catch {
        /* conexão caiu; o aviso vem por close */
      }
  };

  async function greet(L, d) {
    if (d.t === 'hi') {
      if (L.code || !okCode(d.c) || d.c === me() || (L.out && L.target !== d.c)) return L.c.close();
      L.code = d.c;
      L.name = cleanName(d.n);
      L.ver = String(d.v || '').slice(0, 20);
      L.their = String(d.x).slice(0, 24);
      const f = friend(d.c);
      if (f) raw(L, { t: 'au', h: await proof(f.k, L.their, me()) });
      else if (waiting.has(d.c)) raw(L, { t: 'add' });
    } else if (d.t === 'au' && L.code) {
      const f = friend(L.code);
      if (f && d.h === (await proof(f.k, L.nonce, L.code))) accept(L, f);
      else if (f) L.c.close();
    } else if (d.t === 'add' && L.code && !friend(L.code) && pending.size < 8) {
      pending.set(L.code, L);
      snd.play('item');
      refresh();
      if (mode === 'lobby')
        ask(
          `${L.name} quer ser seu amigo`,
          () => reply(L.code, true),
          () => reply(L.code, false),
          30,
        );
    } else if (d.t === 'yes' && waiting.has(L.code) && typeof d.k === 'string' && d.k.length === 32) {
      waiting.delete(L.code);
      const f = befriend(L.code, L.name, d.k);
      accept(L, f);
      tip(L.name + ' agora é seu amigo');
    } else if (d.t === 'no' && waiting.has(L.code)) {
      waiting.delete(L.code);
      tip('Pedido recusado');
      L.c.close();
      refresh();
    }
  }
  function befriend(c, n, k) {
    S.friends = S.friends.filter(f => f.c !== c);
    const f = { c, n, k };
    S.friends.push(f);
    if (S.friends.length > 40) S.friends.shift();
    store.save();
    return f;
  }
  function reply(code, yes) {
    const L = pending.get(code);
    if (!L) return;
    pending.delete(code);
    if (yes) {
      const k = random(32);
      raw(L, { t: 'yes', k });
      accept(L, befriend(code, L.name, k));
      tip(L.name + ' agora é seu amigo');
    } else {
      raw(L, { t: 'no' });
      setTimeout(() => L.c.close(), 300);
    }
    refresh();
  }
  function accept(L, f) {
    const old = links.get(L.code);
    if (old && old !== L) old.c.close();
    L.ok = true;
    links.set(L.code, L);
    if (L.name && f.n !== L.name) {
      f.n = L.name;
      store.save();
    }
    raw(L, quemSou()); // pode ter mudado de roupa enquanto conectava
    if (L.ver !== VERSAO) {
      tip(L.name + ' está com outra versão. Fechem e abram o jogo os dois.');
      window.upd?.checar();
    }
    refresh();
  }
  function drop(L) {
    if (links.get(L.code) === L) {
      links.delete(L.code);
      if (host && (host === L.code || others.has(L.code))) gone(L.code, 'saiu do grupo');
    }
    if (pending.get(L.code) === L) pending.delete(L.code);
    refresh();
  }

  // ---------- grupo ----------
  function add(code, name, look) {
    if (others.has(code)) kill(others.get(code));
    const p = {
      code,
      name: cleanName(name),
      look: cleanLook(look),
      loc: '',
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vz: 0,
      yaw: 0,
      face: 0,
      pitch: 0,
      cr: false,
      hid: false,
      down: false,
      hp: 100,
      k: '',
      r: 0,
      sw: 0,
      n: null,
      ch: null,
    };
    others.set(code, p);
    return p;
  }
  // nome e roupa: quem muda avisa na hora, e o boneco é refeito em todos os aparelhos
  let visu = '',
    visuT = 0;
  const quemSou = () => ({ t: 'lk', n: S.name, l: S.look });
  function anuncia(dt) {
    if ((visuT -= dt) > 0) return;
    visuT = 0.3;
    const v = JSON.stringify(quemSou());
    if (v === visu) return;
    visu = v;
    // amigos conectados recebem direto; quem só está no mesmo grupo recebe pelo dono do mundo
    for (const L of links.values()) raw(L, quemSou());
  }
  function vesteOutro(code, n, l) {
    const f = friend(code),
      nome = cleanName(n),
      p = others.get(code);
    if (f && f.n !== nome) {
      f.n = nome;
      store.save();
      refresh();
    }
    if (!p) return;
    const look = cleanLook(l);
    if (p.name === nome && JSON.stringify(p.look) === JSON.stringify(look)) return;
    if (p.name !== nome) nomeNaTroca(code, nome);
    p.name = nome;
    p.look = look;
    kill(p); // volta no próximo quadro, já com a roupa nova
    refresh();
  }
  function kill(p) {
    if (p.ch) {
      rm(p.ch);
      p.tag?.material.map.dispose();
      p.tag?.material.dispose();
      p.ch = null;
      p.k = ''; // a arma volta para a mão do boneco novo
    }
  }
  function gone(code, why) {
    const p = others.get(code),
      name = p?.name || friend(code)?.n || 'Amigo';
    if (p) {
      kill(p);
      others.delete(code);
    }
    if (code === host) {
      solo();
      leaveAll();
      tip(name + ' ' + why + '. Você continua sozinho.');
      return;
    }
    if (p) feed(name + ' ' + why, '#ffc9a0');
    if (isHost()) for (const o of others.keys()) raw(links.get(o), { t: 'bye', c: code });
    if (!others.size) {
      host = null;
      if (run) run.coop = false;
    }
    if (vote) tally();
    refresh();
  }
  const solo = () => {
    if (run?.coop) {
      run.coop = false;
      for (const e of E) {
        e.n = null;
        if (e.st !== 'idle') {
          e.st = 'alert';
          e.alT = 8;
        }
      }
    }
  };
  function leaveAll() {
    for (const p of others.values()) kill(p);
    others.clear();
    host = null;
    vote = null;
    hideAsk();
    refresh();
  }
  function leave() {
    if (!host) return;
    if (isHost()) for (const c of others.keys()) raw(links.get(c), { t: 'end' });
    else raw(links.get(host), { t: 'out' });
    solo();
    leaveAll();
    tip('Você saiu do grupo');
  }
  const roster = () => [
    { c: me(), n: S.name, l: S.look },
    ...[...others.values()].map(p => ({ c: p.code, n: p.name, l: p.look })),
  ];
  function invite(code) {
    const L = links.get(code);
    if (!L) return;
    if (host && !isHost()) return tip('Só o dono do mundo pode chamar');
    if (others.size >= MAX - 1) return tip('O grupo já tem 4 jogadores');
    raw(L, { t: 'inv' });
    L.inv = Date.now();
    tip('Convite enviado para ' + friend(code).n);
  }
  function visit(code) {
    const L = links.get(code);
    if (!L) return;
    if (host) return tip('Saia do grupo atual primeiro');
    raw(L, { t: 'ask' });
    L.asked = Date.now();
    tip('Pedido enviado para ' + friend(code).n);
  }
  function welcome(code) {
    if (others.size >= MAX - 1 || (host && !isHost())) return raw(links.get(code), { t: 'full' });
    host = me();
    raw(links.get(code), { t: 'wel', r: roster(), w: late() });
  }

  // ---------- votação: a fase só começa se todos aceitarem ----------
  function propose(n, keep) {
    if (!inParty()) return n === 0 ? arena() : phase(n, keep);
    if (!isHost()) {
      raw(links.get(host), { t: 'prop', n, k: keep ? 1 : 0 });
      tip('Proposta enviada ao grupo');
      return;
    }
    open(n, keep, me());
  }
  function open(n, keep, by) {
    if (vote) return;
    n = num(n, 0, 9999) | 0;
    vote = { id: random(6), n, keep: !!keep, yes: new Set([by]), until: Date.now() + 25000 };
    const name = by === me() ? S.name : others.get(by)?.name;
    for (const c of others.keys()) raw(links.get(c), { t: 'vote', id: vote.id, n, by: name, mine: c === by ? 1 : 0 });
    if (by === me()) tip('Esperando o grupo aceitar');
    else
      askVote(name, n, v => {
        v ? vote?.yes.add(me()) : cancel(S.name);
        tally();
      });
    tally();
  }
  const askVote = (name, n, f) =>
    ask(
      n === 0 ? `${name} quer jogar na Arena` : `${name} quer ir para ${biomeOf(n).n}: ${nomeFase(n).toLowerCase()}`,
      () => f(true),
      () => f(false),
      24,
    );
  function cancel(name) {
    if (!vote) return;
    vote = null;
    hideAsk();
    for (const c of others.keys()) raw(links.get(c), { t: 'novo', n: name });
    tip(name + ' não aceitou');
  }
  function tally() {
    if (!vote || ![me(), ...others.keys()].every(c => vote.yes.has(c))) return;
    const m = { t: 'go', n: vote.n, s: newSeed(), k: vote.keep ? 1 : 0, p: others.size + 1 };
    vote = null;
    hideAsk();
    for (const c of others.keys()) raw(links.get(c), m);
    begin(m);
  }
  function begin(m) {
    document.activeElement?.blur?.();
    const n = num(m.n, 0, 9999) | 0,
      o = { seed: num(m.s, 0, 4294967295), pc: num(m.p, 1, MAX) | 0, coop: true };
    n === 0 ? arena(o) : phase(n, !!m.k, o);
  }
  // estado da fase para quem entra no meio
  function late() {
    if (mode !== 'play' || !run || run.arena) return null;
    run.coop = true;
    return {
      n: run.n,
      s: run.seed,
      p: run.pc,
      e: E.filter(e => !e.dead).map(e => [e.id, e.ty, R2(e.x), R2(e.z), Math.round(e.hp)]),
      b: W.breaks.map((b, i) => (b.dead ? i : -1)).filter(i => i >= 0),
      o: (W.objs || []).map(o => [o.got, ...o.pts.map(p => (p.done ? 1 : 0))]),
      g: run.got,
      x: extract ? 1 : 0,
      f: run.b,
      z: run.pz ? 1 : 0,
      c: (W.casas || []).map((h, i) => (h.fim ? i : -1)).filter(i => i >= 0),
    };
  }
  function enter(w) {
    begin({ n: w.n, s: w.s, p: w.p, k: 0 });
    const alive = new Map((Array.isArray(w.e) ? w.e : []).slice(0, 80).map(a => [a[0], a]));
    for (const e of E)
      if (!alive.has(e.id)) e.gone = true;
      else {
        e.hp = num(alive.get(e.id)[4], 0, 1e6);
        alive.delete(e.id);
      }
    for (const a of alive.values()) born({ i: a[0], ty: a[1], x: a[2], z: a[3] });
    for (const i of (w.b || []).slice(0, 200)) {
      const b = W.breaks[i];
      if (b && !b.dead) {
        b.dead = true;
        W.g.remove(b.mesh);
      }
    }
    for (const i of (w.c || []).slice(0, 60)) derruba(num(i, 0, 60) | 0, true);
    navGrid(W);
    (Array.isArray(w.o) ? w.o : []).slice(0, 6).forEach((l, j) => {
      if (!Array.isArray(l) || !W.objs[j]) return;
      l.slice(1, 8).forEach((v, i) => {
        if (v) objHit(j, i, true);
      });
      W.objs[j].got = num(l[0], 0, W.objs[j].need);
    });
    run.got = num(w.g, 0, 999);
    run.b = w.f ? 1 : 0;
    if (w.x) openExit();
    if (w.z) pausaDe('O grupo');
  }
  function born(d) {
    if (!own(ETY, d.ty) || E.length > 90) return;
    if (run.arena) run.n = num(d.n, 1, 9999) | 0;
    const e = spawn(d.ty, pos(d.x), pos(d.z), run.n, biomeOf(run.n));
    e.id = num(d.i, 0, 9999);
    e.st = 'fight';
    if (isBoss(e)) {
      run.b = 1;
      bossIn(e);
    }
  }

  // ---------- mensagens do jogo ----------
  function game(L, d) {
    const from = L.code,
      guestOf = host === from,
      mine = isHost() && others.has(from);
    switch (d.t) {
      case 'pi':
        return;
      case 'inv':
        if (!host && mode !== 'end')
          ask(
            `${friend(from).n} chamou você para o mundo dele`,
            () => raw(L, { t: 'join' }),
            () => raw(L, { t: 'nay' }),
            25,
          );
        return;
      case 'ask':
        if (!host || isHost())
          ask(
            `${friend(from).n} quer entrar no seu mundo`,
            () => welcome(from),
            () => raw(L, { t: 'nay' }),
            25,
          );
        return;
      case 'lk':
        L.name = cleanName(d.n);
        vesteOutro(from, d.n, d.l);
        if (isHost() && others.has(from))
          for (const c of others.keys()) if (c !== from) raw(links.get(c), { t: 'lkd', c: from, n: d.n, l: d.l });
        return;
      case 'join':
        if (L.inv && Date.now() - L.inv < 40000) {
          L.inv = 0;
          welcome(from);
        }
        return;
      case 'nay':
        tip(friend(from).n + ' não aceitou');
        return;
      case 'full':
        tip('O grupo está cheio');
        return;
      case 'wel': {
        if (host || !Array.isArray(d.r)) return;
        host = from;
        for (const p of d.r.slice(0, MAX)) if (okCode(p.c) && p.c !== me()) add(p.c, p.n, p.l);
        raw(L, { t: 'here', n: S.name, l: S.look });
        if (mode === 'play' || mode === 'treino') {
          if (run && !run.arena) {
            bank(1);
          }
        }
        lobby();
        toast('Você entrou no mundo de ' + others.get(from).name);
        if (d.w && Number.isFinite(+d.w.n)) enter(d.w);
        return;
      }
      case 'here':
        if (isHost()) {
          add(from, d.n, d.l);
          toast(others.get(from).name + ' entrou no seu mundo');
          for (const c of others.keys()) if (c !== from) raw(links.get(c), { t: 'new', c: from, n: d.n, l: d.l });
          if (run?.coop) run.pc = Math.max(run.pc, others.size + 1);
          refresh();
        }
        return;
      case 'out':
        if (mine) gone(from, 'saiu do grupo');
        return;
    }
    if (guestOf)
      switch (d.t) {
        case 'new':
          if (okCode(d.c) && others.size < MAX - 1) {
            add(d.c, d.n, d.l);
            feed(others.get(d.c).name + ' entrou', '#9be36a');
          }
          return;
        case 'lkd':
          if (okCode(d.c) && d.c !== me() && others.has(d.c)) vesteOutro(d.c, d.n, d.l);
          return;
        case 'bye':
          if (d.c !== me()) gone(d.c, 'saiu do grupo');
          return;
        case 'end':
          gone(from, 'fechou o mundo');
          return;
        case 'vote':
          vote = { id: d.id };
          if (d.mine) tip('Esperando o grupo aceitar');
          else askVote(cleanName(d.by), num(d.n, 0, 9999) | 0, v => raw(L, { t: 'v', id: d.id, y: v ? 1 : 0 }));
          return;
        case 'novo':
          vote = null;
          hideAsk();
          tip(cleanName(d.n) + ' não aceitou');
          return;
        case 'go':
          vote = null;
          hideAsk();
          begin(d);
          return;
      }
    if (mine)
      switch (d.t) {
        case 'prop':
          if (mode === 'lobby' || mode === 'end') open(d.n, d.k, from);
          return;
        case 'v':
          if (vote && d.id === vote.id) {
            if (d.y) {
              vote.yes.add(from);
              tally();
            } else cancel(others.get(from).name);
          }
          return;
        case 'wr': {
          const w = W.worms?.[num(d.i, 0, 2) | 0];
          if (w && run?.coop) {
            if (d.o === 1 && !w.ride && podeMontar(w)) {
              w.ride = from;
              w.rod = 1;
              w.stun = 0;
              w.go = null;
            } else if (w.ride === from) {
              w.rod = 0;
              if (!d.o) {
                w.ride = '';
                w.hp = 0.55;
                w.ph = 0;
              }
            }
          }
          return;
        }
        case 'ra':
          if (run?.coop) ligaRadio();
          return;
        case 'bo':
          if (run?.coop && boss?.ty === 'colosso' && boss.ks === 'suga') colossoTonto(boss);
          return;
        case 'gi':
          if (run?.coop) giraAntena();
          return;
        case 'wh':
          if (run?.coop) wormHurt(num(d.i, 0, 2) | 0, num(d.d, 0, 3000));
          return;
        case 'ws': {
          const w = W.worms?.[num(d.i, 0, 2) | 0];
          if (w && w.ride === from) w.go = Array.isArray(d.g) ? [num(d.g[0], -7, 7), num(d.g[1], 0, 1)] : null;
          return;
        }
        case 'h': {
          if (!run?.coop) return;
          const e = E.find(e => e.id === d.i);
          if (e) hitE(e, num(d.d, 0, 3000), !!d.h, false, !!d.m, from);
          return;
        }
      }
    // mensagens de jogador: o dono do mundo repassa aos outros
    if (!guestOf && !mine) return;
    const who = guestOf && okCode(d.c) ? d.c : from;
    if (who === me()) return;
    if (d.to && d.to !== me()) {
      if (mine && others.has(d.to)) raw(links.get(d.to), { ...d, c: from });
      return;
    }
    if (mine && 'p f q o b w lv em dn pz'.split(' ').includes(d.t))
      for (const c of others.keys()) if (c !== from) raw(links.get(c), { ...d, c: from });
    player(who, d, guestOf && who === from);
  }
  function player(who, d, boss1) {
    const p = others.get(who);
    if (!p) return;
    if (d.t === 'p') {
      p.loc = String(d.l).slice(0, 24);
      p.n = { x: pos(d.x), y: num(d.y, -5, 40), z: pos(d.z), w: num(d.w, -1e4, 1e4), p: num(d.p, -1.5, 1.5) };
      p.cr = !!d.r;
      p.hid = !!d.i;
      const dn = !!d.d;
      if (dn && !p.down && here(p)) {
        toast(p.name + ' caiu');
      }
      p.down = dn;
      p.hp = num(d.h, 0, 100);
      p.k2 = own(WEAP, d.k) ? d.k : '';
      p.r = num(d.q, 0, 4) | 0;
      if (d.s) p.sw = 1;
      p.air = !!d.a;
      p.drag = !!d.g;
      p.aj = !!d.j;
      p.rl = num(d.f, 0, 1);
      return;
    }
    if (d.t === 'pz') {
      if (run?.coop && mode === 'play' && here(p)) d.v ? pausaDe(p.name) : voltaDe(p.name);
      return;
    }
    if (d.t === 'em') {
      if (p.ch && EMOJI[d.i]) setEmo(p.ch, p, d.i | 0);
      return;
    }
    if (d.t === 'tr') {
      if (p.ch || d.a === 'fim') chegaTroca(p, d);
      return;
    }
    if (d.t === 'dn') {
      p.dance = DANCES[d.i] ? d.i | 0 : null;
      p.dt = 0;
      return;
    }
    if (!run?.coop || mode !== 'play' || !here(p)) {
      if (d.t === 'lv' && boss1) solo();
      return;
    }
    switch (d.t) {
      case 'f': {
        const a = vec(d.a),
          b = vec(d.b);
        if (a && b) {
          trace(...a, ...b);
          if (p.ch) p.ch.userData.kick = 1;
          flama(...a, 0.22, 2, 0, 0, 0);
          clarao(...a, 0.6);
          if (own(WEAP, d.k)) {
            snd.quiet = 0.35;
            snd.play(d.k);
            snd.quiet = 1;
            if (isHost()) noise(a[0], a[2], WEAP[d.k].noise);
          }
        }
        return;
      }
      case 'q': {
        const a = vec(d.a),
          v = vec(d.v);
        if (!a || !v) return;
        const m = buildGun(d.g ? 'dinamite' : 'missil', 2);
        if (!d.g) m.scale.setScalar(0.4);
        scene.add(m);
        shots.push({
          m,
          x: a[0],
          y: a[1],
          z: a[2],
          vx: v[0],
          vy: v[1],
          vz: v[2],
          g: d.g ? 16 : 0,
          l: 4,
          mine: true,
          dmg: 0,
          aoe: num(d.r, 1, 9),
          fx: 'amigo',
        });
        return;
      }
      case 'o':
        objHit(num(d.j, 0, 5) | 0, num(d.i, 0, 9) | 0, true);
        return;
      case 'b': {
        const b = W.breaks[num(d.i, 0, 999) | 0];
        if (b && !b.dead) hurtB(b, 1e6, 'remoto');
        return;
      }
      case 'w':
        if (extract) win(true);
        return;
      case 'dg':
        if (P.down) P.dg = d.s ? null : { x: pos(d.x), y: num(d.y, -5, 40), z: pos(d.z) };
        return;
      case 'rg':
        if (P.down) {
          P.rvT = 0.8;
          P.rvN = num(d.v, 0, 60);
          P.rvBy = p.name;
        }
        return;
      case 'rv':
        if (P.down) {
          P.down = 0;
          P.hp = maxHp() * 0.5;
          P.inv = 2.5;
          toast(p.name + ' te levantou');
          snd.play('heal');
        }
        return;
      case 'lv':
        if (boss1) {
          solo();
          tip(p.name + ' saiu da fase. Você continua sozinho.');
        }
        p.loc = '';
        return;
    }
    if (!boss1) return; // daqui para baixo, só o dono do mundo
    switch (d.t) {
      case 'al':
        soouAlarme(num(d.n, 0, 99) | 0);
        return;
      case 'ar':
        if (boss) {
          boss.arm = num(d.v, 0, 3) | 0;
          armaduraFoi(boss);
        }
        return;
      case 'e':
        if (!Array.isArray(d.a)) return;
        run.got = num(d.g, 0, 999) | 0;
        run.bt = d.bt == null ? null : num(d.bt, 0, 999);
        run.fuga = num(d.fu, 0, 999);
        if (!run.arena) {
          const p = W.objs?.find(o => o.k === 'radio')?.pts[0];
          const v = num(d.df, -1, 999);
          if (v >= 0 && p) {
            if (!run.def) toast('Defenda o rádio');
            const fa = d.dq ? 1 : 0;
            if (fa && !run.def?.fa) avisoAntena();
            run.def = { t: v, x: p.x, z: p.z, fa };
          } else run.def = null;
        }
        if (run.arena && d.at !== undefined) {
          const wt = d.at < 0 ? null : num(d.at, 0, 60),
            wave = num(d.aw, 0, 9999) | 0;
          if (run.wt === null && wt !== null) ondaVencida(run.wave);
          if (wave > run.wave) toast(wave % 5 === 0 ? 'Onda ' + wave + ': chefe' : 'Onda ' + wave);
          run.wave = wave;
          if (run.wt === null || wt === null || Math.abs(run.wt - wt) > 0.5) run.wt = wt;
        }
        if (boss) {
          boss.arm = num(d.ar, 0, 3) | 0;
          boss.ks = KS[d.ks] || 'anda';
        }
        if (Array.isArray(d.w))
          d.w.slice(0, 3).forEach((q, i) => {
            const w = W.worms?.[i];
            if (!w || !Array.isArray(q)) return;
            w.n = [
              pos(q[0]),
              num(q[1], -6, 6),
              pos(q[2]),
              num(q[3], -1e4, 1e4),
              null,
              num(q[5], 0, 4) | 0,
              num(q[6], 0, 1),
            ];
            w.ride = okCode(q[4]) ? q[4] : '';
            if (P.ride === i && w.ride && w.ride !== me()) P.ride = null;
          });
        for (const a of d.a.slice(0, 90)) {
          const e = E.find(e => e.id === a[0]);
          if (!e || e.dead) continue;
          e.n = { x: pos(a[1]), y: num(a[2], -12, 30), z: pos(a[3]), w: num(a[4], -1e4, 1e4) };
          e.hp = num(a[5], 0, 1e6);
          e.st = ['idle', 'alert', 'fight'][a[6]] || 'idle';
          if (a[7]) e.sw = 1;
          e.see = a[8] === me();
          e.T = e.see ? P : null;
        }
        return;
      case 'k': {
        const e = E.find(e => e.id === d.i);
        if (e) killE(e, !!d.h, d.by === me(), !!d.m);
        return;
      }
      case 'sp':
        born(d);
        return;
      case 'ch':
        derruba(num(d.i, 0, 60) | 0, true);
        return;
      case 'ld':
        avisoLado(pos(d.x), pos(d.z));
        return;
      case 'co':
        if (W.breaks.length < 600) coluna(pos(d.x), pos(d.z));
        return;
      case 'an':
        if (aneis.length < 6) anel(pos(d.x), pos(d.z), num(d.d, 0, 400));
        return;
      case 'pd':
        if (pedras.length < 20) pedra(pos(d.x), pos(d.z), num(d.d, 0, 400));
        return;
      case 'cr':
        cratera(pos(d.x), pos(d.z), 3.4);
        return;
      case 'ba':
        if (W.breaks.length < 600) barrilNovo(pos(d.x), pos(d.z));
        return;
      case 'en':
        engoleBarril(num(d.i, 0, 999) | 0);
        return;
      case 'rd':
        toast('Redemoinho');
        return;
      case 'ct':
        avisoTonto();
        return;
      case 'tq':
        tremor(num(d.i, 0, 60) | 0);
        return;
      case 'mk':
        if (marcas.length < 8) marca(pos(d.x), pos(d.z), num(d.d, 1, 8));
        return;
      case 'ip':
        impacto(pos(d.x), pos(d.z));
        return;
      case 'te':
        if (teias.length < 12) teia(pos(d.x), pos(d.z));
        return;
      case 'ov':
        if (W.breaks.length < 600) ovo(pos(d.x), pos(d.z));
        return;
      case 'hi':
        if (W.breaks.length < 600) hidrante(pos(d.x), pos(d.z));
        return;
      case 'pl':
        pocaLava(pos(d.x), pos(d.z), num(d.d, 1, 4));
        return;
      case 'gr':
        grito(pos(d.x), pos(d.z));
        return;
      case 'tt':
        avisoTita(!!d.k);
        return;
      case 'yt':
        yetiTonto();
        return;
      case 'sl': {
        const x = pos(d.x),
          z = pos(d.z);
        for (let i = 0; i < 14; i++) {
          const a = i * 0.449;
          addFire(x + Math.cos(a) * 4, z + Math.sin(a) * 4, 7, 1.2);
        }
        snd.play('boom');
        return;
      }
      case 'es': {
        const a = vec(d.a),
          v = vec(d.v);
        if (!a || !v || shots.length > 150) return;
        if (d.c) return solta(a, v, num(d.d, 0, 400));
        const aoe = num(d.r, 0, 9),
          m = new T3.Mesh(G.ball, glow(aoe ? '#ff5a2e' : '#ff9a4a'));
        m.scale.setScalar(aoe ? 0.42 : 0.16);
        m.position.set(...a);
        scene.add(m);
        shots.push({
          m,
          x: a[0],
          y: a[1],
          z: a[2],
          vx: v[0],
          vy: v[1],
          vz: v[2],
          l: 4,
          dmg: num(d.d, 0, 400),
          aoe,
          g: num(d.g, 0, 30),
        });
        snd.play('enemy');
        return;
      }
      case 'm':
        hurtP(num(d.d, 0, 400), pos(d.x), pos(d.z));
        return;
    }
  }
  const KS = [
    'anda',
    'mira',
    'carga',
    'tonto',
    'salto',
    'lanca',
    'gelo',
    'soco',
    'bola',
    'rola',
    'fundo',
    'aviso',
    'engole',
    'cospe',
    'suga',
    'cansa',
    'some',
    'agacha',
    'grita',
    'voa',
    'ovo',
    'teia',
    'come',
    'tiro',
    'frio',
  ];
  const vec = a =>
    Array.isArray(a) && a.length === 3 && a.every(v => Number.isFinite(v) && Math.abs(v) < 1e3) ? a : null;

  // ---------- envio ----------
  const cast = m => {
    if (!inParty()) return;
    if (isHost()) {
      for (const c of others.keys()) raw(links.get(c), m);
    } else raw(links.get(host), m);
  };
  const to = (code, m) => {
    if (!inParty()) return;
    m = { ...m, to: code };
    raw(links.get(isHost() ? code : host), m);
  };
  const toHost = m => raw(links.get(host), m);
  const place = () =>
    mode === 'play' && run
      ? 'f' + (run.arena ? 'arena' + (run.coop ? run.seed : me()) : run.seed)
      : mode === 'lobby'
        ? 'ilha' + S.mundo
        : mode + me();
  const here = p => p.loc === place();
  const mates = () => (run?.coop && mode === 'play' ? [...others.values()].filter(here) : []);

  function tick(dt) {
    const now = Date.now();
    if (peer) {
      if ((beatT -= dt) < 0) {
        beatT = 2.5;
        for (const L of links.values()) {
          raw(L, { t: 'pi' });
          if (now - L.seen > SILENT) {
            drop(L);
            L.c.close();
          }
        }
        if (vote?.until && now > vote.until) cancel('O grupo');
      }
      // quem tem o código menor liga; o outro espera. Evita conexão em dobro
      if (mode === 'lobby' && state === 'on' && (dialT -= dt) < 0) {
        dialT = 7;
        for (const f of S.friends) if (!links.has(f.c) && me() < f.c) dial(f.c);
      }
    }
    if (peer) anuncia(dt);
    if (!inParty()) return;
    if ((sendT -= dt) < 0) {
      sendT = 1 / 12;
      cast({
        t: 'p',
        l: place(),
        x: R2(P.x),
        y: R2(P.y),
        z: R2(P.z),
        w: R2(S.cam === 2 ? P.face || 0 : P.yaw),
        p: R2(P.pitch),
        r: P.cr ? 1 : 0,
        i: P.hid ? 1 : 0,
        d: P.down ? 1 : 0,
        h: Math.round((P.hp / maxHp()) * 100),
        k: mode === 'lobby' ? '' : gun().w.k,
        q: gun().w.r,
        s: P.swing > 0.8 ? 1 : 0,
        a: P.gr ? 0 : 1,
        g: P.drag ? 1 : 0,
        j: P.rev ? 1 : 0,
        f: P.rel > 0 ? R2(1 - P.rel / P.relM) : 0,
      });
    }
    if (isHost() && run?.coop && mode === 'play' && (snapT -= dt) < 0) {
      snapT = 1 / 12;
      const all = snapN++ % 10 === 0;
      cast({
        t: 'e',
        g: run.got,
        df: run.def ? Math.ceil(run.def.t) : -1,
        dq: run.def?.fa || 0,
        bt: run.bt == null ? null : Math.ceil(run.bt),
        fu: Math.ceil(run.fuga || 0),
        ar: boss?.arm || 0,
        ks: Math.max(0, KS.indexOf(boss?.ks)),
        w: W.worms?.map(w => [
          R2(w.x),
          R2(w.y),
          R2(w.z),
          R2(w.yaw),
          w.ride || 0,
          w.rod ? 2 : w.stun > 0 ? 1 : w.brava > 0 ? 3 : w.m === 'aviso' ? 4 : 0,
          R2(w.hp),
        ]),
        aw: run.arena ? run.wave : undefined,
        at: run.arena ? (run.wt === null ? -1 : R2(run.wt)) : undefined,
        a: E.filter(e => !e.dead && (all || e.st !== 'idle')).map(e => [
          e.id,
          R2(e.x),
          R2(e.y),
          R2(e.z),
          R2(e.yaw),
          Math.round(e.hp),
          e.st === 'fight' ? 2 : e.st === 'alert' ? 1 : 0,
          e.sw > 0.8 ? 1 : 0,
          e.see && e.T ? (e.T === P ? me() : e.T.code) : 0,
        ]),
      });
    }
    for (const p of others.values()) {
      if (!here(p) || !p.n) {
        if (p.ch) p.ch.visible = false;
        continue;
      }
      if (!p.ch) {
        p.ch = buildChar(lookOpts(p.look));
        p.tag = label(p.name, '#2f7d3a');
        p.tag.scale.multiplyScalar(0.42);
        p.tag.userData.fix = 1;
        p.tag.position.y = 2.35;
        p.ch.add(p.tag);
        scene.add(p.ch);
        p.x = p.n.x;
        p.y = p.n.y;
        p.z = p.n.z;
      }
      const k = 1 - Math.exp(-dt * 12),
        ox = p.x,
        oz = p.z;
      p.x += (p.n.x - p.x) * k;
      p.y += (p.n.y - p.y) * k;
      p.z += (p.n.z - p.z) * k;
      if (Math.hypot(p.n.x - p.x, p.n.z - p.z) > 12) {
        p.x = p.n.x;
        p.z = p.n.z;
      }
      const a = p.n.w - p.yaw;
      p.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * k;
      p.vx = (p.x - ox) / Math.max(dt, 0.001);
      p.vz = (p.z - oz) / Math.max(dt, 0.001);
      p.vy = p.air ? clamp((p.n.y - p.y) * 9, -7, 7) : 0;
      if (p.k !== p.k2) {
        p.k = p.k2;
        setGun(p.ch, p.k, p.r);
      }
      p.sw = Math.max(0, p.sw - dt * 3);
      p.ch.visible = true;
      p.ch.position.set(p.x, p.y + (p.down ? 0.2 : 0), p.z);
      p.ch.rotation.set(p.down ? 1.4 : 0, p.yaw, 0);
      const sp = Math.hypot(p.vx, p.vz);
      if (p.dance != null && !p.down && sp < 1) {
        p.dt += dt;
        p.ch.rotation.y = p.yaw;
        danceChar(p.ch, p.dt, p.dance);
      } else {
        p.dance = null;
        p.ch.userData.hand.visible = true;
        p.ch.userData.rl = p.rl || 0;
        p.ch.userData.kick = Math.max(0, (p.ch.userData.kick || 0) - dt * 9);
        animChar(p.ch, p.down ? 0 : sp, dt, p.cr, p.n.p, p.air, p.sw, p.vy || 0);
      }
      {
        const po = p.down
          ? 'caido'
          : p.aj
            ? 'ajuda'
            : p.drag
              ? 'puxa'
              : W.worms?.some(w => w.ride === p.code)
                ? 'monta'
                : '';
        if (po) poseChar(p.ch, po, time);
      }
      emoTick(p.ch, p);
    }
  }
  function request(code) {
    code = String(code).toUpperCase().trim();
    if (!okCode(code)) return tip('O código tem 6 letras e números');
    if (code === me()) return tip('Esse é o seu código');
    if (friend(code)) return tip('Vocês já são amigos');
    if (state !== 'on') return tip('Ainda conectando. Tente de novo em instantes.');
    waiting.set(code, 1);
    setTimeout(() => {
      if (waiting.delete(code)) refresh();
    }, 45000);
    dial(code);
    tip('Pedido enviado. Espere a pessoa aceitar.');
    refresh();
  }
  function remove(code) {
    S.friends = S.friends.filter(f => f.c !== code);
    store.save();
    const L = links.get(code);
    if (L) {
      drop(L);
      L.c.close();
    }
    refresh();
  }
  return {
    start,
    tick,
    cast,
    to,
    host: toHost,
    me,
    mates,
    propose,
    invite,
    visit,
    leave,
    request,
    reply,
    remove,
    on: () => !!run?.coop && inParty() && mode === 'play',
    guest: () => !!run?.coop && !!host && !isHost(),
    party: inParty,
    isHost,
    info: () => ({
      state,
      code: S.code,
      host,
      others: [...others.values()].map(p => ({ c: p.code, n: p.name, loc: p.loc })),
      online: c => links.has(c),
      pending: [...pending].map(([c, L]) => ({ c, n: L.name })),
      waiting: [...waiting.keys()],
    }),
    all: () => others,
    aqui: p => here(p),
  };
})();
