// Multiplayer cooperativo: amigos por código, conexão direta entre os aparelhos.
//
// - Cada jogador tem um código. O PeerJS só apresenta um aparelho ao outro; os dados do jogo vão direto.
// - O dono do mundo ("host") decide a vida e os passos dos bots. Os convidados mandam acertos e recebem posições.
// - Cada jogador calcula o dano no próprio personagem e tem o próprio loot.
// - Tudo que chega de fora é tratado como não confiável: números são limitados e textos nunca viram HTML.
const net = (() => {
  const PREFIX = 'zona-morta-v1-',
    MAX = 4,
    SILENT = 12000,
    // Tela apagada ou sem internet não é sair: o lugar fica guardado. Sair é apertar em sair ou fechar o jogo.
    ESPERA = 2 * 36e5,
    RECARGA = 40000;
  const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] };
  const links = new Map(); // código -> conexão com amigo confirmado
  const others = new Map(); // código -> jogador do grupo, já no formato que a IA entende
  const pending = new Map(); // pedidos de amizade recebidos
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
  const cleanLook = limpaLook;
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
    marcaPedidos(pending.size);
  };
  const fala = (code, m) => raw(links.get(code), m);

  // ---------- conexão com o serviço de encontro ----------
  // Regra geral: nada depende de uma tentativa só. Tudo que falha é tentado de novo até dar certo ou a pessoa desistir.
  let quer = false, // a pessoa quer estar online
    tentaEm = 0,
    falhas = 0,
    ligouEm = 0,
    voltaN = 0;
  const aba = random(8);
  // A senha do aparelho prova ao serviço que o código é seu. Sem ela, recarregar a página dava "código em uso".
  function senha() {
    try {
      let t = localStorage.getItem('zona-morta-aparelho');
      if (!t) localStorage.setItem('zona-morta-aparelho', (t = random(24)));
      return t;
    } catch (e) {
      return random(24);
    }
  }
  const agenda = (ms = Math.min(15000, 800 * 2 ** falhas++) + Math.random() * 400) => (tentaEm = Date.now() + ms);
  function start() {
    quer = true;
    if (!okCode(S.code)) {
      S.code = random(6);
      store.save();
    }
    if (!peer) liga();
  }
  function liga() {
    if (peer || !quer) return;
    if (typeof Peer === 'undefined') {
      state = 'erro';
      return;
    }
    if (state !== 'duplicado') state = 'conectando';
    ligouEm = Date.now();
    canal?.postMessage({ aba });
    // STUN descobre o endereço; os servidores de passagem que vêm com a biblioteca atendem 4G e redes fechadas
    const passagem = window.peerjs?.util?.defaultConfig?.iceServers || [],
      o = Object.assign(
        {
          debug: 0,
          token: senha(),
          config: { iceServers: [...ICE.iceServers, ...passagem], sdpSemantics: 'unified-plan' },
        },
        window.ZM_PEER || {},
      );
    const p = (peer = new Peer(PREFIX + S.code, o));
    p.on('open', () => {
      state = 'on';
      falhas = 0;
      tentaEm = 0;
      dialT = 0;
      voltaN = 0;
      refresh();
      pulso();
    });
    p.on('connection', c => wire(c, false));
    p.on('disconnected', () => {
      if (peer !== p || p.destroyed) return;
      if (state !== 'duplicado') state = 'conectando';
      agenda();
      refresh();
    });
    p.on('close', () => {
      if (peer !== p) return;
      peer = null;
      if (state === 'on') state = 'conectando';
      agenda();
      refresh();
    });
    p.on('error', e => {
      if (peer !== p) return;
      if (e.type === 'peer-unavailable') {
        const c = String(e.message).slice(-6);
        solta(c);
        alcance.set(c, 'fora');
      } else if (e.type === 'unavailable-id') {
        state = 'duplicado';
        falhas = Math.max(falhas, 2);
        agenda();
      } else if (e.type === 'browser-incompatible') {
        state = 'erro';
        quer = false;
      } else agenda();
      refresh();
    });
  }
  // o mesmo jogo aberto em duas abas: vale a última que a pessoa olhou
  const canal = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('zona-morta');
  if (canal)
    canal.onmessage = m => {
      if (!m.data || m.data.aba === aba || !quer) return;
      const p = peer;
      quer = false;
      peer = null;
      state = 'outra';
      p?.destroy();
      refresh();
    };

  // ---------- ligação com cada amigo ----------
  const todas = new Set(), // toda conexão aberta, confirmada ou não
    discando = new Map(), // código -> { t, L }
    alcance = new Map(), // código -> 'fora' | 'bloqueado' | 'refazer'
    aceitos = new Set(), // aceitei, mas a pessoa saiu antes de saber
    recusei = new Map(),
    convites = new Map(); // código -> hora em que chamei
  const pediu = c => !!S.pedidos?.[c];
  function solta(c) {
    const d = discando.get(c);
    discando.delete(c);
    if (d?.L && !d.L.ok) d.L.c.close();
  }
  function dial(c) {
    if (!peer?.open || links.has(c) || c === me()) return;
    const now = Date.now(),
      d = discando.get(c);
    if (d) {
      if (d.L?.c.open || now - d.t < 14000) return;
      // o serviço achou a pessoa, mas os aparelhos não conseguiram se falar
      if (alcance.get(c) !== 'refazer') alcance.set(c, 'bloqueado');
      solta(c);
    }
    const con = peer.connect(PREFIX + c, { reliable: true, serialization: 'json' });
    if (con) discando.set(c, { t: now, L: wire(con, true, c) });
  }
  // liga para quem falta. O código menor liga sempre; o maior ajuda de vez em quando, para nenhum depender do outro
  function procura() {
    const n = voltaN++;
    for (const c of Object.keys(S.pedidos || {})) if (!links.has(c)) dial(c);
    for (const f of S.friends) {
      if (links.has(f.c)) continue;
      const caiu = others.get(f.c)?.queda;
      if (caiu || n === 0 || (n % 3 === 0 ? me() > f.c : me() < f.c) || alcance.get(f.c) === 'bloqueado') dial(f.c);
    }
    for (const c of aceitos) if (!links.has(c)) dial(c);
    // no grupo, quem não é amigo direto se liga quando precisa: com o dono, ou entre si se o dono sumiu
    if (gk) for (const c of others.keys()) if (!links.has(c) && (c === host || isHost() || donoFora())) dial(c);
  }
  // roda a cada segundo, mesmo com o jogo parado ou a aba escondida
  function pulso() {
    const now = Date.now();
    if (peer?.destroyed) peer = null;
    if (quer && !(peer?.open && state === 'on')) {
      // travou sem avisar: recomeça sem derrubar quem já está conectado
      if (!tentaEm && now - ligouEm > 12000) agenda(0);
      if (tentaEm && now >= tentaEm) {
        tentaEm = 0;
        ligouEm = now;
        if (!peer) liga();
        else
          try {
            if (!peer.disconnected) peer.disconnect();
            tentaEm = 0;
            peer.reconnect();
          } catch (e) {
            if (!links.size) {
              peer?.destroy();
              peer = null;
            }
            agenda();
          }
      }
    }
    if ((beatT -= 1) <= 0) {
      beatT = 2;
      // os convidados não se enxergam direto: o dono conta quem está fora
      if (isHost()) {
        const l = [...others.values()].filter(p => p.queda || p.longe).map(p => p.code);
        for (const c of others.keys()) raw(links.get(c), { t: 'fq', l });
      }
      for (const L of [...todas]) {
        raw(L, { t: 'pi' });
        if (now - L.seen > SILENT) {
          drop(L);
          L.c.close();
        }
      }
    }
    if (vote?.until && now > vote.until) cancel('');
    if (peer?.open && (dialT -= 1) <= 0) {
      dialT = 4;
      procura();
    }
    // quem caiu do grupo tem um tempo para voltar
    for (const p of [...others.values()])
      if (!p.queda) p.fechou = 0;
      else if (p.fechou && now - p.fechou > RECARGA) gone(p.code, 'saiu do jogo');
      else if (now - p.queda > ESPERA) gone(p.code, 'ficou fora por muito tempo');
    vigiaDono(now);
    // a resposta pode ter ido por uma ligação que fechou: pede de novo até o mundo chegar
    if (falta && host && !isHost() && links.has(host) && (falta = (falta % 3) + 1) === 3) raw(links.get(host), meuGr());
    if (vote && isHost()) tally();
    if (mode === 'lobby' && !ui) for (const c of pending.keys()) perguntaAmigo(c);
    if (isHost() && !others.size && now - abriu > 10000) host = null;
    // em internet lenta o relógio começa antes de todos os arquivos chegarem
    if (typeof resolveTrocas === 'function') resolveTrocas();
    for (const c in S.pedidos || {}) if (now - S.pedidos[c] > 7 * 864e5) delete S.pedidos[c];
  }
  let abriu = 0;
  setInterval(pulso, 1000);
  // voltou do segundo plano ou a internet voltou: não espera o próximo ciclo
  let escondeu = 0;
  const avisaTela = v => {
    for (const L of links.values()) raw(L, { t: 'zz', v });
  };
  function acordou() {
    const fora = escondeu ? Date.now() - escondeu : 0;
    if (fora > 2500 && isHost()) dormi = 1;
    escondeu = 0;
    avisaTela(0);
    if (state === 'outra') quer = true;
    if (!quer) return;
    for (const L of todas) L.seen = Date.now();
    falhas = 0;
    dialT = 0;
    if (!peer) agenda(0);
    else if (!peer.open || fora > 15000) {
      // o celular corta a conexão com o serviço sem avisar; os amigos já ligados continuam
      try {
        if (!peer.disconnected && !peer.destroyed) peer.disconnect();
      } catch (e) {}
      agenda(0);
    }
    pulso();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      escondeu = Date.now();
      avisaTela(1);
    } else acordou();
  });
  addEventListener('online', acordou);
  addEventListener('pageshow', e => e.persisted && acordou());
  // fechou ou recarregou: avisa, para ninguém ficar esperando
  let recarregando = false; // atualização do jogo: volta para o mesmo grupo
  addEventListener('pagehide', e => {
    if (e.persisted || recarregando) return; // a página só foi congelada: não é uma saída
    // daqui não dá para saber se é recarregar ou fechar. O grupo vai marcado: só a aba que recarrega guarda esta anotação
    if (S.sess?.g) {
      S.sess.g.s = 1;
      try {
        sessionStorage.setItem('zm-rec', '1');
        localStorage.setItem(store.key, JSON.stringify(S));
      } catch (x) {}
      cofreS.grava(S);
    }
    for (const L of todas) raw(L, { t: 'tc', r: S.sess?.g ? 1 : 0 });
    peer?.destroy();
    peer = null;
  });

  function wire(c, out, target) {
    if (!c) return;
    if (!out && todas.size > 40) return c.close();
    const L = { c, code: null, nonce: random(12), ok: false, seen: Date.now(), out, target, fila: Promise.resolve() };
    const hello = () => {
      L.seen = Date.now();
      todas.add(L);
      raw(L, { t: 'hi', c: me(), n: S.name, x: L.nonce, v: VERSAO });
    };
    c.on('open', hello);
    c.on('data', d => {
      if (!d || typeof d !== 'object' || typeof d.t !== 'string') return;
      L.seen = Date.now();
      if (d.t === 'pi') return;
      if (d.t === 'zz') return telaDe(L.code, !!d.v);
      if (d.t === 'tc') {
        const code = L.code,
          p = others.get(code);
        drop(L);
        // se estiver só recarregando, volta logo: o lugar espera um pouco antes de ser desfeito
        if (p && d.r) p.fechou = Date.now();
        else if (p) gone(code, 'saiu do jogo');
        return L.c.close();
      }
      if (L.ok && !L.conf) return game(L, d);
      // enquanto confere a identidade, uma mensagem espera a outra: nenhuma se perde nem passa na frente
      L.conf = (L.conf || 0) + 1;
      L.fila = L.fila
        .then(() => (L.ok ? game(L, d) : greet(L, d)))
        .catch(() => {})
        .then(() => L.conf--);
    });
    c.on('close', () => drop(L));
    c.on('error', () => {
      if (!L.ok && target && alcance.get(target) !== 'fora') alcance.set(target, 'bloqueado');
      drop(L);
    });
    setTimeout(() => {
      if (!L.ok && !pending.has(L.code) && !pediu(L.code || target)) c.close();
    }, 20000);
    return L;
  }
  function telaDe(c, v) {
    const p = others.get(c);
    if (!p || p.longe === v) return;
    p.longe = v;
    feed(p.name + (v ? ' desligou a tela. O lugar está guardado' : ' voltou para a tela'), v ? '#ffc9a0' : '#9be36a');
    refresh();
  }
  const raw = (L, m) => {
    if (L?.c.open)
      try {
        L.c.send(m);
      } catch {
        /* conexão caiu; o aviso vem por close */
      }
  };

  // ---------- apresentação e amizade ----------
  // hi: quem sou. au: prova de que somos amigos. add: quero ser. yes/ok: aceito e recebido. no: não.
  // nf: não tenho você na lista. kx: a prova não bate. Nos dois casos basta adicionar de novo.
  async function greet(L, d) {
    const code = L.code;
    if (d.t === 'hi') {
      if (code || !okCode(d.c) || d.c === me() || (L.out && L.target !== d.c)) return L.c.close();
      L.code = d.c;
      L.name = cleanName(d.n);
      L.ver = String(d.v || '').slice(0, 20);
      L.their = String(d.x).slice(0, 24);
      if (alcance.get(d.c) !== 'refazer') alcance.delete(d.c);
      const f = friend(d.c),
        G = gk && others.has(d.c) ? await proof(gk, L.their, me()) : undefined;
      if (f || G) raw(L, { t: 'au', h: f ? await proof(f.k, L.their, me()) : '', g: G });
      else if (!pediu(d.c)) raw(L, { t: 'nf' });
      if (pediu(d.c)) raw(L, { t: 'add' });
      return;
    }
    if (!code) return;
    const f = friend(code);
    switch (d.t) {
      case 'au':
        if (gk && others.has(code) && d.g && d.g === (await proof(gk, L.nonce, code))) return accept(L, f);
        if (!f) return;
        if (d.h === (await proof(f.k, L.nonce, code))) {
          delete f.novo; // a prova mostra que a chave chegou
          accept(L, f);
        } else {
          raw(L, { t: 'kx' });
          alcance.set(code, 'refazer');
          refresh();
        }
        return;
      case 'nf':
      case 'kx':
        // se a pessoa ainda não recebeu o meu sim, ela pede de novo e recebe
        if (f && !f.novo) alcance.set(code, 'refazer');
        refresh();
        return;
      case 'add': {
        if (Date.now() - (recusei.get(code) || 0) < 120000) return raw(L, { t: 'no' });
        if (f?.novo && Date.now() - f.novo < 7 * 864e5) return aceita(L, f.k);
        if (aceitos.has(code)) return aceita(L);
        // os dois pediram ao mesmo tempo: já é um sim. O código menor cria a chave
        if (pediu(code)) {
          if (me() < code) aceita(L);
          return;
        }
        const novo = !pending.has(code);
        pending.set(code, { n: L.name, L });
        refresh();
        if (!novo) return;
        snd.play('item');
        if (mode === 'lobby') perguntaAmigo(code);
        else tip(L.name + ' quer ser seu amigo. A pergunta aparece quando você estiver na ilha.');
        return;
      }
      case 'yes':
        // o mesmo sim por uma segunda ligação: vale, é a mesma chave
        if (f && f.k === d.k) {
          raw(L, { t: 'ok' });
          return accept(L, f);
        }
        if (!pediu(code) || typeof d.k !== 'string' || d.k.length !== 32) return;
        tiraPedido(code);
        raw(L, { t: 'ok' });
        accept(L, befriend(code, L.name, d.k));
        toast(L.name + ' agora é seu amigo');
        return;
      case 'no':
        if (!pediu(code)) return;
        tiraPedido(code);
        tip(L.name + ' recusou o pedido');
        L.c.close();
        refresh();
    }
  }
  // uma vez por pedido, na ilha. Quem recebeu na tela de início ou no meio de uma fase é perguntado quando chegar
  function perguntaAmigo(code) {
    const q = pending.get(code);
    if (!q || q.perguntei) return;
    q.perguntei = 1;
    ask(
      `${q.n} quer ser seu amigo`,
      () => reply(code, true),
      () => reply(code, false),
      30,
      { tipo: 'amigo' + code, fim: () => tip('O pedido de ' + q.n + ' ficou em Amigos') },
    );
  }
  function tiraPedido(c) {
    delete S.pedidos[c];
    store.save();
  }
  function befriend(c, n, k, novo) {
    S.friends = S.friends.filter(f => f.c !== c);
    const f = { c, n, k };
    if (novo) f.novo = Date.now(); // até a pessoa confirmar que recebeu a chave
    S.friends.push(f);
    if (S.friends.length > 40) S.friends.shift();
    alcance.delete(c);
    store.save();
    return f;
  }
  function aceita(L, chave) {
    const code = L.code,
      k = chave || random(32);
    pending.delete(code);
    aceitos.delete(code);
    hideAsk('amigo' + code);
    if (pediu(code)) tiraPedido(code);
    raw(L, { t: 'yes', k });
    accept(L, befriend(code, L.name, k, true));
    toast(L.name + ' agora é seu amigo');
  }
  function reply(code, yes) {
    const q = pending.get(code);
    if (!q) return;
    pending.delete(code);
    hideAsk('amigo' + code); // respondeu pela lista: a pergunta na tela sai
    if (yes) {
      if (q.L?.c.open) aceita(q.L);
      else {
        // a pessoa saiu: o sim fica guardado e chega quando ela voltar
        aceitos.add(code);
        dial(code);
        tip('Aceito. Vocês viram amigos assim que ' + q.n + ' abrir o jogo.');
      }
    } else {
      recusei.set(code, Date.now());
      tip('Pedido recusado. Por 2 minutos ' + q.n + ' não consegue pedir de novo.');
      raw(q.L, { t: 'no' });
      setTimeout(() => q.L?.c.close(), 400);
    }
    refresh();
  }
  function accept(L, f) {
    const old = links.get(L.code);
    if (old && old !== L) {
      // duas ligações ao mesmo tempo: os dois lados precisam ficar com a mesma, a de quem tem o código menor
      const dono = l => (l.out ? me() : L.code),
        menor = me() < L.code ? me() : L.code;
      if (dono(L) !== dono(old) && dono(old) === menor && old.c.open && Date.now() - old.seen < 5000)
        return L.c.close();
    }
    L.ok = true;
    links.set(L.code, L);
    discando.delete(L.code);
    alcance.delete(L.code);
    if (old && old !== L) old.c.close();
    if (f && L.name && f.n !== L.name) f.n = L.name;
    store.save();
    raw(L, quemSou()); // pode ter mudado de roupa enquanto conectava
    raw(L, meuGr());
    if (L.ver !== VERSAO) {
      tip(L.name + ' está com outra versão. O jogo se atualiza sozinho na ilha.');
      window.upd?.checar();
    }
    refresh();
  }
  function drop(L) {
    todas.delete(L);
    if (discando.get(L.code || L.target)?.L === L) discando.delete(L.code || L.target);
    if (links.get(L.code) === L) {
      links.delete(L.code);
      quedaTroca(L.code, L.code === host);
      const p = others.get(L.code);
      // convidado que cai de outro convidado não importa: quem manda notícia dele é o dono
      if (host && p && !p.queda && (isHost() || L.code === host)) {
        // caiu: segura o lugar e tenta religar já
        p.queda = Date.now();
        if (p.ch) p.ch.visible = false;
        if (!p.longe)
          tip(
            L.code === host
              ? 'Conexão perdida. Tentando voltar ao grupo.'
              : p.name + ' perdeu a conexão. O lugar está guardado.',
          );
        dialT = 0;
        if (L.code === host) falta = 1;
        if (L.code === host && mode === 'play' && run?.coop) reconecta();
      }
    }
    const q = pending.get(L.code);
    if (q?.L === L) q.L = null; // o pedido continua na lista
    refresh();
  }
  // sem o dono do mundo os inimigos não reagem: melhor parar o jogo do que atirar no vazio
  function reconecta() {
    if (ui) closeP();
    run.pz = 1;
    const p = others.get(host),
      n = esc(p?.name || 'o dono do mundo');
    panel(
      p?.longe ? 'Esperando ' + n : 'Reconectando ao grupo',
      (p?.longe ? `<p>${n} está com a tela desligada.` : `<p>A conexão com ${n} caiu.`) +
        ' Seu progresso está guardado. O jogo continua daqui em alguns segundos.</p><div class="acts"><button data-a="sozinho">Continuar sem o grupo</button></div>',
      true,
      'reconecta',
    );
  }
  function fimReconecta() {
    if (ui !== 'reconecta') return;
    closeP();
    if (run) run.pz = 0;
    P.inv = Math.max(P.inv, 1.5);
    lock();
  }
  // os dois comparam em que grupo acham que estão, para nenhum ficar preso em um grupo que acabou
  function confereGrupo(L, d) {
    const from = L.code,
      p = others.get(from);
    // mesmo grupo, donos diferentes: os dois fazem a mesma conta e ficam com o mesmo
    if (p && host && d.h && d.h !== host && gid && d.g === gid && okCode(d.h)) {
      const a = valor(ep, isHost() ? dormi || document.hidden : donoFora()),
        b = valor(num(d.e, 0, 999), d.z);
      if (d.h !== me() && (b > a || (b === a && d.h < host))) aceitaDono(L, d);
      return;
    }
    if (host === from) {
      if (d.h !== from) return gone(from, 'fechou o mundo');
      if (p) p.queda = p.longe = 0;
      fimReconecta();
      return;
    }
    if (!isHost()) return;
    if (d.h === me() && p) {
      const voltou = p.queda || d.y;
      p.queda = p.longe = 0;
      dormi = 0;
      if (!voltou) return;
      if (!d.m && mode === 'play') livraBicho(from);
      raw(L, { t: 'sy', r: roster(), w: late(true), m: mode, g: gid, k: gk, e: ep });
      // a pergunta da votação pode ter se perdido na queda
      if (vote && !vote.yes.has(from)) {
        vote.until = Math.max(vote.until, Date.now() + 15000);
        raw(L, { t: 'vote', id: vote.id, n: vote.n, by: vote.by, mine: 0 });
      }
      feed(p.name + ' voltou', '#9be36a');
    } else if (d.h === me()) raw(L, { t: 'end', x: 1 });
    else if (p) gone(from, 'saiu do grupo');
  }
  function pegaGrupo(d) {
    if (typeof d.g === 'string' && d.g.length === 8) gid = d.g;
    if (typeof d.k === 'string' && d.k.length === 32) gk = d.k;
    ep = num(d.e, 0, 999) | 0;
  }
  let ultima = 0; // semente da última fase em grupo
  function sincroniza(d) {
    for (const p of (Array.isArray(d.r) ? d.r : []).slice(0, MAX))
      if (okCode(p.c) && p.c !== me()) others.has(p.c) ? vesteOutro(p.c, p.n, p.l) : add(p.c, p.n, p.l);
    falta = 0;
    pegaGrupo(d);
    tip('De volta ao grupo');
    if (d.w && mode === 'play' && run?.seed === d.w.s) {
      run.coop = true;
      aplica(d.w);
    } else if (d.w && d.w.s === ultima) {
      // já tinha saído ou caído nesta fase ou arena: não puxa de volta
    } else if (d.w && Number.isFinite(+d.w.n)) {
      // tela de vitória ou outra fase: a mochila vai para o inventário antes de entrar na nova
      if (mode === 'play' && run && !run.guardada) bank(1);
      enter(d.w);
    } else if (d.m === 'end' && mode === 'play' && run?.coop) win(true);
    else if (d.m === 'lobby' && mode === 'play' && run?.coop) {
      bank(1);
      lobby();
    }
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
      queda: 0,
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
      if (mode === 'play') livraBicho(code);
      others.delete(code);
    }
    if (code === host) {
      // ainda tem gente no grupo: um dos que ficaram assume, ninguém é mandado embora
      if (gk && others.size && why !== 'só') {
        tip(name + ' ' + why + '. O grupo continua.');
        foraT = 0;
        dialT = 0;
        if (mode === 'play' && run?.coop) reconecta();
        return refresh();
      }
      fimReconecta();
      solo();
      leaveAll();
      tip(why === 'só' ? 'Você continua sozinho' : name + ' ' + why + '. Você continua sozinho.');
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
  // expulso ou grupo desfeito: não procura outro dono
  function sai1(code) {
    fimReconecta();
    const n = others.get(code)?.name || 'O dono';
    solo();
    leaveAll();
    tip(n + ' não está mais no grupo com você. Você continua sozinho.');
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
    gid = gk = '';
    ep = dormi = foraT = falta = 0;
    for (const [c, L] of links) if (!friend(c)) setTimeout(() => L.c.close(), 300);
    hideAsk('voto');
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
  // versões diferentes geram mapas diferentes: melhor avisar do que jogar torto
  function outraVersao(L) {
    if (L.ver === VERSAO) return false;
    tip(L.name + ' está com outra versão do jogo. Feche e abra nos dois aparelhos.');
    window.upd?.checar();
    return true;
  }
  function invite(code, du) {
    const L = links.get(code);
    if (!L) return;
    if (host && !isHost()) return tip('Só o dono do mundo pode chamar');
    if (others.size >= MAX - 1) return tip('O grupo já tem 4 jogadores');
    if (outraVersao(L)) return;
    raw(L, { t: 'inv', d: du ? 1 : 0 });
    convites.set(code, Date.now());
    chamouDu = du ? code : '';
    tip((du ? 'Desafio enviado para ' : 'Convite enviado para ') + friend(code).n);
  }
  // desafio: se já estão no mesmo grupo, vai direto para a votação
  let chamouDu = '';
  function duelar(code) {
    if (others.has(code)) return propose(DUELO);
    invite(code, true);
  }
  function visit(code) {
    const L = links.get(code);
    if (!L) return;
    if (host) return tip('Saia do grupo atual primeiro');
    if (outraVersao(L)) return;
    raw(L, { t: 'ask' });
    tip('Pedido enviado para ' + friend(code).n);
  }
  function welcome(code) {
    if (others.size >= MAX - 1 || (host && !isHost())) return raw(links.get(code), { t: 'full' });
    if (!isHost() || !gid) {
      gid = random(8);
      gk = random(32);
      ep = dormi = 0;
    }
    host = me();
    abriu = Date.now();
    raw(links.get(code), { t: 'wel', r: roster(), w: late(), g: gid, k: gk, e: ep });
  }

  // ---------- troca de dono do mundo ----------
  // O dono sumiu (tela apagada, sem internet ou saiu): outro aparelho assume o mundo de onde estava.
  // Cada troca soma 1 em `ep`. Quando dois lados se reencontram com donos diferentes, vale o mundo que não parou.
  let gid = '', // identidade do grupo: só compara donos quem é do mesmo grupo
    gk = '', // chave do grupo: quem não é amigo direto também consegue se ligar
    ep = 0,
    dormi = 0, // era dono e fiquei congelado
    foraT = 0,
    seguraT = 0,
    falta = 0; // perdi o dono em algum momento e ainda não recebi o estado do mundo
  const donoFora = () => {
      const h = others.get(host);
      return !!host && !isHost() && (!h || !!h.queda || !!h.longe);
    },
    meuGr = o => ({
      t: 'gr',
      h: host || '',
      s: run?.coop ? run.seed : 0,
      m: P.ride != null ? 1 : 0,
      g: gid,
      e: ep,
      y: falta && !isHost() ? 1 : undefined,
      z: isHost() ? (dormi || document.hidden ? 1 : 0) : donoFora() ? 1 : 0,
      ...o,
    }),
    valor = (e, z) => (z ? -1000 + e : 100 - e);
  function vigiaDono(now) {
    if (!donoFora()) return (foraT = 0);
    foraT ||= now;
    const h = others.get(host),
      // tela apagada é certeza; conexão caída pode ser só um tropeço
      paciencia = !h ? 0 : h.longe ? 6000 : 15000,
      t = now - foraT - paciencia;
    if (t < 0 || now < seguraT) return;
    const gente = [...others.values()].filter(p => p.code !== host),
      ligados = gente.filter(p => links.has(p.code));
    // dá tempo de os convidados se acharem entre si, e pergunta se alguém ainda fala com o dono
    for (const p of ligados) raw(links.get(p.code), { t: 'sd', g: gid, h: host });
    if (ligados.length < gente.length && t < 9000) return;
    if (ligados.length && t < 1500) return;
    const eleito = [me(), ...ligados.map(p => p.code)].sort()[0];
    if (eleito === me() || t > 25000) assume();
  }
  function assume() {
    const velho = others.get(host),
      nome = velho?.name || 'O dono';
    host = me();
    ep++;
    dormi = foraT = falta = 0;
    abriu = Date.now();
    votoCaiu();
    for (const p of others.values()) if (!links.has(p.code) || p.longe) p.queda ||= Date.now();
    if (run?.coop && mode === 'play') assumeMundo();
    fimReconecta();
    for (const c of others.keys()) raw(links.get(c), meuGr());
    feed(velho ? nome + ' está fora. Agora o mundo é seu, e o lugar está guardado' : 'Agora o mundo é seu', '#ffe2a8');
    refresh();
  }
  // o convidado só desenhava os inimigos; daqui em diante ele pensa por eles
  function assumeMundo() {
    const w = { ...mundo(), z: 0 };
    for (const e of E) {
      rm(e.g);
      if (e.bar) rm(e.bar);
    }
    E = [];
    boss = null;
    const B = run.b;
    aplica(w);
    run.b = B;
    eid = Math.max(eid, ...E.map(e => e.id + 1));
    if (run.def) run.def = { T: Math.max(run.def.t, 45), w: 6, q: 2, ...run.def };
    for (const m of W.worms || []) {
      m.n = null;
      m.arma = 0;
      if (!m.fim && m.ride && m.ride !== me() && !links.has(m.ride)) solta3(m);
    }
    run.oc = 0;
    // a última missão pode ter terminado enquanto ninguém era dono
    checkBoss();
  }
  // a pergunta morre com o dono antigo: avisa, em vez de só sumir
  function votoCaiu() {
    if (vote) tip('A votação foi cancelada na troca de dono. Proponha de novo.');
    vote = null;
    hideAsk('voto');
  }
  function aceitaDono(L, d) {
    host = d.h;
    ep = num(d.e, 0, 999) | 0;
    dormi = foraT = 0;
    votoCaiu();
    const h = others.get(host);
    if (h && links.has(host)) h.queda = h.longe = 0;
    if (host === L.code) {
      falta = 1;
      raw(L, meuGr());
      fimReconecta();
      if (h) tip('O mundo agora é de ' + h.name);
    } else {
      if (mode === 'play' && run?.coop) reconecta();
      dialT = 0;
    }
    refresh();
  }

  // ---------- votação: a fase só começa se todos aceitarem ----------
  function propose(n, keep) {
    if (!inParty()) return n === 0 ? arena() : phase(n, keep);
    if (!isHost()) {
      const h = others.get(host);
      if (h?.queda || h?.longe)
        return ask(
          `${h.name} está ${h.longe ? 'com a tela desligada' : 'sem conexão'}, mas o lugar está guardado. Esperar ou seguir sozinho?`,
          () => {
            leave();
            propose(n, keep);
          },
          () => tip('Tudo bem. O grupo continua guardado.'),
          25,
          { sim: 'Seguir sozinho', nao: 'Esperar' },
        );
      raw(links.get(host), { t: 'prop', n, k: keep ? 1 : 0 });
      tip('Proposta enviada ao grupo');
      return;
    }
    open(n, keep, me());
  }
  function open(n, keep, by) {
    if (vote) return;
    n = num(n, 0, 9999) | 0;
    // no mundo 3 ninguém entra de carona: cada um chega pelo portal, vencendo o mundo 2
    const falta = preso3(n);
    if (falta) {
      const t = falta + ' ainda não chegou ao mundo 3. Falta vencer a fase 8 do mundo 2.';
      return by === me() ? tip(t) : raw(links.get(by), { t: 'nm', n: falta });
    }
    const name = by === me() ? S.name : others.get(by)?.name;
    vote = { id: random(6), n, by: name, keep: !!keep, yes: new Set([by]), until: Date.now() + 25000 };
    for (const c of others.keys()) raw(links.get(c), { t: 'vote', id: vote.id, n, by: name, mine: c === by ? 1 : 0 });
    if (by === me()) tip('Esperando o grupo aceitar');
    else
      askVote(name, n, v => {
        v ? vote?.yes.add(me()) : cancel(S.name);
        tally();
      });
    tally();
  }
  const preso3 = n =>
    n === DUELO || mundoDe(n) < 3
      ? ''
      : !abriuMundo(3)
        ? S.name
        : [...others.values()].find(p => p.mu && p.mu < 3 && !p.longe && !p.queda)?.name || '';
  let meuVoto = {};
  const askVote = (name, n, f) => {
    hideAsk('voto'); // quem voltou de uma queda recebe a pergunta de novo: fica só a última
    ask(
      n === DUELO
        ? `${name} quer um duelo 1v1`
        : n === 0
          ? `${name} quer jogar na Arena`
          : `${name} quer ir para ${biomeOf(n).n}: ${nomeFase(n).toLowerCase()}`,
      () => f(true),
      () => f(false),
      24,
      // quem não respondeu não recusou: o dono avisa que faltou resposta
      { tipo: 'voto', fim: () => {} },
    );
  };
  function cancel(name) {
    if (!vote) return;
    vote = null;
    hideAsk('voto');
    for (const c of others.keys()) raw(links.get(c), { t: 'novo', n: name });
    tip(name ? name + ' não aceitou' : 'Nem todos responderam a tempo. Proponha de novo.');
  }
  function tally() {
    // quem está com a tela apagada não trava o grupo: entra na fase quando voltar
    const fora = c => {
      const p = others.get(c);
      return p && (p.longe || (p.queda && Date.now() - p.queda > 8000));
    };
    if (!vote || ![me(), ...others.keys()].every(c => vote.yes.has(c) || fora(c))) return;
    const m = { t: 'go', n: vote.n, s: newSeed(), k: vote.keep ? 1 : 0, p: others.size + 1 };
    vote = null;
    hideAsk('voto');
    for (const c of others.keys()) raw(links.get(c), m);
    begin(m);
  }
  function begin(m) {
    document.activeElement?.blur?.();
    const n = num(m.n, 0, 9999) | 0,
      o = { seed: num(m.s, 0, 4294967295), pc: num(m.p, 1, MAX) | 0, coop: true };
    n === DUELO ? duelo(o) : n === 0 ? arena(o) : phase(n, !!m.k, o);
  }
  // estado da fase para quem entra no meio
  function late(volta) {
    if (mode !== 'play' || !run || (run.arena && !volta)) return null;
    run.coop = true;
    return mundo();
  }
  function mundo() {
    return {
      a: run.duelo ? 2 : run.arena ? 1 : 0,
      wv: run.wave || 0,
      n: run.n,
      s: run.seed,
      p: run.pc,
      e: E.filter(e => !e.dead && e.ty !== 'rival').map(e => [e.id, e.ty, R2(e.x), R2(e.z), Math.round(e.hp)]),
      b: W.breaks.map((b, i) => (b.dead ? i : -1)).filter(i => i >= 0),
      o: (W.objs || []).map(o => [o.got, ...o.pts.map(p => (p.done ? 1 : 0))]),
      g: run.got,
      x: extract ? 1 : 0,
      f: run.b,
      z: run.pz ? 1 : 0,
      ar: boss?.arm,
      ca: carrinho()?.s,
      vl: fotoJanela(),
      lf: boss?.ty === 'maquina' ? Math.ceil(run.fuga || 0) : undefined,
      c: (W.casas || []).map((h, i) => (h.fim ? i : -1)).filter(i => i >= 0),
    };
  }
  function enter(w) {
    if (!w.a && mundoDe(num(w.n, 1, 9999)) === 3 && !abriuMundo(3))
      return tip('O grupo está no mundo 3. Vença a fase 8 do mundo 2 para chegar lá.');
    begin({ n: w.a === 2 ? DUELO : w.a ? 0 : w.n, s: w.s, p: w.p, k: 0 });
    aplica(w);
  }
  // deixa a fase igual à do dono do mundo
  function aplica(w) {
    aplicando = true;
    try {
      aplicaJa(w);
    } finally {
      aplicando = false;
    }
  }
  function aplicaJa(w) {
    const alive = new Map((Array.isArray(w.e) ? w.e : []).slice(0, 80).map(a => [a[0], a]));
    for (const e of E)
      if (alive.get(e.id)?.[1] !== e.ty) e.gone = true;
      else {
        e.hp = num(alive.get(e.id)[4], 0, 1e6);
        alive.delete(e.id);
      }
    if (run.arena) run.wave = num(w.wv, 0, 9999) | 0;
    for (const a of alive.values()) born({ i: a[0], ty: a[1], x: a[2], z: a[3], n: w.n, h: a[4] });
    if (boss && w.ar != null) boss.arm = num(w.ar, 0, 3) | 0;
    // a Máquina não tem vida: o que conta é o tempo que falta
    if (boss?.ty === 'maquina' && w.lf > 0) boss.life = run.fuga = num(w.lf, 0, 80);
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
    if (carrinho() && w.ca != null) poeCarrinho(carrinho(), num(w.ca, 0, 200), 1);
    poeJanela(w.vl);
    run.got = num(w.g, 0, 999);
    run.b = w.f ? 1 : 0;
    if (w.x && !extract) openExit();
    if (w.z) pausaDe('O grupo');
  }
  function born(d) {
    if (!own(ETY, d.ty) || E.length > 90) return;
    if (run.arena) run.n = num(d.n, 1, 9999) | 0;
    const e = spawn(d.ty, pos(d.x), pos(d.z), run.n, biomeOf(run.n));
    e.id = num(d.i, 0, 9999);
    e.st = 'fight';
    if (d.h > 0) e.hp = Math.min(e.mh, num(d.h, 0, 1e6));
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
        if (host === from || !friend(from)) return;
        if (host) return raw(L, { t: 'oc' });
        ask(
          d.d ? `${friend(from).n} desafiou você para um duelo 1v1` : `${friend(from).n} chamou você para o mundo dele`,
          () => (links.has(from) ? fala(from, { t: 'join' }) : tip('A conexão caiu. Peça para chamar de novo.')),
          () => fala(from, { t: 'nay' }),
          25,
        );
        return;
      case 'ask':
        if (!friend(from)) return;
        if (host && !isHost()) return raw(L, { t: 'oc' });
        else
          ask(
            `${friend(from).n} quer entrar no seu mundo`,
            () => (links.has(from) ? welcome(from) : tip('A conexão caiu. Peça para a pessoa tentar de novo.')),
            () => fala(from, { t: 'nay' }),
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
        if (Date.now() - (convites.get(from) || 0) < 150000) {
          convites.delete(from);
          welcome(from);
        } else raw(L, { t: 'xp' });
        return;
      case 'nay':
        tip(friend(from).n + ' não aceitou');
        return;
      case 'xp':
        tip('O convite expirou. Peça outro.');
        return;
      case 'tr':
        // recibos de troca valem mesmo fora do grupo
        if (['vai', 'vi', 'est', 'nf'].includes(d.a) && !d.to) return chegaRecibo(from, d);
        break;
      case 'oc':
        tip(friend(from).n + ' já está em outro grupo');
        return;
      case 'ok': {
        const f = friend(from);
        if (f) delete f.novo;
        store.save();
        return;
      }
      case 'gr':
        return confereGrupo(L, d);
      case 'sd':
        // um convidado perdeu o dono. Se eu ainda falo com ele, não é hora de trocar
        if (d.g === gid && others.has(from) && d.h === host && !donoFora()) raw(L, { t: 'dk', g: gid });
        else if (d.g === gid && others.has(from) && d.h !== host) raw(L, meuGr());
        return;
      case 'dk':
        if (d.g === gid) seguraT = Date.now() + 8000;
        return;
      case 'sy':
        if (guestOf) sincroniza(d);
        return;
      case 'rm':
        // a pessoa desfez a amizade
        S.friends = S.friends.filter(f => f.c !== from);
        store.save();
        if (others.has(from)) gone(from, 'saiu do grupo');
        drop(L);
        return L.c.close();
      case 'add':
        // já somos amigos e a ligação está boa: só confirma
        return;
      case 'full':
        tip('O grupo está cheio');
        return;
      case 'wel': {
        if (!Array.isArray(d.r)) return;
        // os dois se chamaram ao mesmo tempo: fica o mundo de quem tem o código menor
        if (host && !(isHost() && !others.size && from < me())) return;
        host = from;
        pegaGrupo(d);
        for (const p of d.r.slice(0, MAX)) if (okCode(p.c) && p.c !== me()) add(p.c, p.n, p.l);
        raw(L, { t: 'here', n: S.name, l: S.look });
        // aceitou o convite no meio de uma partida: a mochila vai inteira para o inventário, na arena também
        if (mode === 'play' && run && !run.guardada) {
          if (run.arena) recordeArena(run);
          bank(1);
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
          // veio por um desafio: os dois já aceitaram, começa sem perguntar de novo
          if (chamouDu === from) {
            chamouDu = '';
            if (mode === 'lobby' || mode === 'end') {
              open(DUELO, false, me());
              vote?.yes.add(from);
              tally();
            } else tip('Volte para a ilha e proponha o duelo');
          }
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
        case 'fq':
          if (Array.isArray(d.l))
            for (const p of others.values())
              if (p.code !== host) {
                if (d.l.includes(p.code)) p.queda ||= Date.now();
                else p.queda = p.longe = 0;
              }
          return;
        case 'end':
          d.x ? sai1(from) : gone(from, 'fechou o mundo');
          return;
        case 'vote':
          vote = { id: d.id };
          // já respondi esta antes da queda
          if (meuVoto.id === d.id) return fala(from, { t: 'v', id: d.id, y: meuVoto.y });
          if (d.mine) tip('Esperando o grupo aceitar');
          else
            askVote(cleanName(d.by), num(d.n, 0, 9999) | 0, v => {
              meuVoto = { id: d.id, y: v ? 1 : 0 };
              fala(from, { t: 'v', ...meuVoto });
            });
          return;
        case 'nm':
          tip(cleanName(d.n) + ' ainda não chegou ao mundo 3. Falta vencer a fase 8 do mundo 2.');
          return;
        case 'novo':
          vote = null;
          hideAsk('voto');
          tip(d.n ? cleanName(d.n) + ' não aceitou' : 'Nem todos responderam a tempo');
          return;
        case 'go':
          vote = null;
          hideAsk('voto');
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
                solta3(w);
              } else if (d.o === 3) {
                solta3(w);
                w.stun = 6;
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
        case 'wv': {
          const w = W.worms?.[num(d.i, 0, 2) | 0];
          if (w && w.ride === from) bateVoo(w);
          return;
        }
        case 'ws': {
          const w = W.worms?.[num(d.i, 0, 2) | 0];
          if (w && w.ride === from) w.go = Array.isArray(d.g) ? [num(d.g[0], -7, 7), num(d.g[1], 0, 1)] : null;
          if (w && w.ride === from) w.desce = d.d ? 1 : 0;
          return;
        }
        case 'h': {
          if (!run?.coop || run.duelo) return;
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
      p.dz = d.r === 2;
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
      p.aj = !!d.j;
      p.rl = num(d.f, 0, 1);
      p.mu = num(d.m, 1, MUNDOS) | 0;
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
      if (p.ch || ['fim', 'vai', 'vi', 'est', 'nf'].includes(d.a)) chegaTroca(p, d);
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
      case 'pv':
        levaTiro(who, d);
        return;
      case 'mo':
        if (run.duelo) caiuDu(who);
        return;
      case 'db':
        if (run.duelo) chegaBan(who, d);
        return;
      case 'vr':
        if (boss1) fechaValvulas(W.objs?.[num(d.j, 0, 9) | 0]);
        return;
      case 'vv':
        ligaValvula(num(d.j, 0, 9) | 0, num(d.i, 0, 9) | 0, true);
        return;
      case 'b': {
        const b = W.breaks[num(d.i, 0, 999) | 0];
        if (b && !b.dead) hurtB(b, 1e6, 'remoto');
        return;
      }
      case 'w':
        if (extract) win(true);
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
      case 'du':
        if (run.duelo) chegaDu(d);
        return;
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
        if (d.ca != null && carrinho()) carrinho().alvo = num(d.ca, 0, 200);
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
              num(q[1], -6, 20),
              pos(q[2]),
              num(q[3], -1e4, 1e4),
              null,
              num(q[5], 0, 5) | 0,
              num(q[6], 0, 1),
            ];
            w.quedas = num(q[7], 0, 9) | 0;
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
        if (aneis.length < 6) anel(pos(d.x), pos(d.z), num(d.d, 0, 400), culpaDe(d.s) || undefined);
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
      case 'drg': {
        const el = ELEMS.includes(d.el) ? d.el : 'fogo';
        if (sopros.length < 40)
          soltaSopro({
            k: num(d.k, 0, 2) | 0,
            el,
            x: pos(d.x),
            y: num(d.y, 0, 30),
            z: pos(d.z),
            a: pos(d.a),
            b: pos(d.b),
            h: num(d.h, 0, 30),
            d: num(d.d, 0, 400),
            src: culpaDe(d.src),
          });
        return;
      }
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
      case 'gri':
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
        if (d.c) return solta(a, v, num(d.d, 0, 400), culpaDe(d.s));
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
          src: culpaDe(d.s),
        });
        snd.play('enemy');
        return;
      }
      case 'm':
        hurtP(num(d.d, 0, 400), pos(d.x), pos(d.z), culpaDe(d.s));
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
    'trava',
    'ronda',
    'mergulha',
    'rasante',
    'pousa',
    'decola',
    'bafo',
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
  const here = p => !p.queda && p.loc === place();
  const mates = () => (run?.coop && !run.duelo && mode === 'play' ? [...others.values()].filter(here) : []);

  function tick(dt) {
    if (peer) anuncia(dt);
    if (mode === 'play' && run?.coop) ultima = run.seed;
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
        r: P.dz > 0 ? 2 : P.cr ? 1 : 0,
        i: P.hid ? 1 : 0,
        d: P.down ? 1 : 0,
        h: Math.round((P.hp / maxHp()) * 100),
        k: mode === 'lobby' ? '' : gun().w.k,
        q: gun().w.r,
        s: P.swing > 0.8 ? 1 : 0,
        a: P.gr ? 0 : 1,
        j: P.rev ? 1 : 0,
        m: mundoDe(S.max),
        f: P.rel > 0 ? R2(1 - P.rel / P.relM) : 0,
      });
    }
    if (isHost() && run?.coop && !run.duelo && mode === 'play' && (snapT -= dt) < 0) {
      snapT = 1 / 12;
      const all = snapN++ % 10 === 0;
      cast({
        t: 'e',
        g: run.got,
        df: run.def ? Math.ceil(run.def.t) : -1,
        dq: run.def?.fa || 0,
        ca: carrinho() ? R2(carrinho().s) : undefined,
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
          w.fim ? 5 : w.rod ? 2 : w.stun > 0 ? 1 : w.m === 'aviso' || w.arma > 0 ? 4 : w.brava > 0 ? 3 : 0,
          R2(w.hp),
          w.quedas || 0,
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
        p.tag = placaNome(p.name);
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
      // no duelo, o nome entregaria quem está atrás da parede
      p.tag.visible = !run?.duelo;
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
        p.ch.userData.dz = p.dz && !p.down;
        animChar(p.ch, p.down ? 0 : sp, dt, p.cr, p.n.p, p.air, p.sw, p.vy || 0);
      }
      {
        const po = p.down ? 'caido' : p.aj ? 'ajuda' : W.worms?.some(w => w.ride === p.code) ? 'monta' : '';
        if (po) poseChar(p.ch, po, time);
      }
      emoTick(p.ch, p);
    }
  }
  function request(code) {
    code = String(code).toUpperCase().trim();
    if (!okCode(code)) return tip('O código tem 6 letras e números');
    if (code === me()) return tip('Esse é o seu código');
    if (links.has(code)) return tip('Vocês já são amigos');
    // o pedido fica guardado e é entregue assim que os dois estiverem com o jogo aberto
    (S.pedidos ||= {})[code] = Date.now();
    recusei.delete(code);
    store.save();
    if (pending.has(code)) return reply(code, true);
    start();
    solta(code);
    dial(code);
    tip('Pedido enviado. Ele chega assim que a pessoa abrir o jogo.');
    refresh();
  }
  function desiste(code) {
    tiraPedido(code);
    solta(code);
    refresh();
  }
  function remove(code) {
    S.friends = S.friends.filter(f => f.c !== code);
    store.save();
    const L = links.get(code);
    alcance.delete(code);
    if (L) {
      raw(L, { t: 'rm' });
      if (others.has(code)) gone(code, 'saiu do grupo');
      drop(L);
      setTimeout(() => L.c.close(), 400);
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
    duelar,
    visit,
    leave,
    request,
    reply,
    remove,
    desiste,
    on: () => !!run?.coop && inParty() && mode === 'play',
    guest: () => !!run?.coop && !!host && !isHost(),
    party: inParty,
    isHost,
    info: () => ({
      state,
      code: S.code,
      host,
      others: [...others.values()].map(p => ({ c: p.code, n: p.name, loc: p.loc, queda: !!p.queda, longe: !!p.longe })),
      online: c => links.has(c),
      pending: [...pending].map(([c, q]) => ({ c, n: q.n })),
      waiting: Object.keys(S.pedidos || {}),
      // online, conectando, bloqueado, refazer, versao ou offline
      est: c =>
        links.has(c)
          ? links.get(c).ver === VERSAO
            ? 'online'
            : 'versao'
          : alcance.get(c) === 'refazer' || alcance.get(c) === 'bloqueado'
            ? alcance.get(c)
            : discando.has(c) && alcance.get(c) !== 'fora'
              ? 'conectando'
              : 'offline',
    }),
    all: () => others,
    aqui: p => here(p),
    // alguém da mesma fase está tentando voltar?
    espera: () =>
      !!run?.coop &&
      [...others.values()].some(p => p.queda && Date.now() - p.queda < 60000 && !p.down && p.loc === place()),
    ligado: c => links.has(c),
    direto: fala,
    alcanca: c => links.has(c) || (others.has(c) && !others.get(c).queda && inParty()),
    recarrega: () => {
      store.save();
      recarregando = true;
    },
    // o que vai para o save, para voltar ao mesmo mundo e ao mesmo grupo
    foto: () => ({ ...mundo(), z: 0 }),
    aplicaFoto: aplica,
    fotoGrupo: () => (inParty() ? { h: host, r: roster().slice(1), g: gid, k: gk, e: ep } : null),
    refazGrupo(g, naFase) {
      if (!okCode(g.h) || !Array.isArray(g.r)) return;
      for (const q of g.r.slice(0, MAX - 1)) if (okCode(q.c) && q.c !== me()) add(q.c, q.n, q.l).queda = Date.now();
      if (!others.size) return;
      host = g.h;
      pegaGrupo(g);
      dormi = isHost() ? 1 : 0; // a página morreu com a tela apagada
      falta = isHost() ? 0 : 1;
      abriu = Date.now();
      if (run) run.coop = naFase;
      if (naFase && !isHost()) reconecta();
      refresh();
    },
    sozinho: () => gone(host, 'só'),
  };
})();
