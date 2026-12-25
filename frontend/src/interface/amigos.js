// ---------- amigos ----------
let tirar = '',
  askF = null,
  askT;
// Uma pergunta de cada vez. As outras esperam na fila; votação passa na frente porque tem hora para acabar.
const perguntas = [];
function ask(text, yes, no, sec, o = {}) {
  const q = {
    text,
    yes,
    no,
    sec,
    tipo: o.tipo || '',
    sim: o.sim || 'Aceitar',
    nao: o.nao || 'Recusar',
    fim: o.fim || no,
    ate: Date.now() + sec * 1000,
  };
  if (askF && q.tipo === 'voto') {
    perguntas.unshift(askF.q);
    mostraAsk(q);
  } else if (askF) perguntas.push(q);
  else mostraAsk(q);
}
function mostraAsk(q) {
  askF = [q.yes, q.no];
  askF.q = q;
  $('askt').textContent = q.text;
  $('asky').textContent = q.sim;
  $('askn').textContent = q.nao;
  $('ask').hidden = false;
  // janela aberta por baixo desce e encolhe, para a pergunta não tampar o título
  document.body.style.setProperty('--ask', $('ask').offsetHeight + 'px');
  document.body.classList.add('pergunta');
  snd.play('item');
  if (document.pointerLockElement) $('askk').hidden = false;
  else $('askk').hidden = touch;
  clearTimeout(askT);
  // quem esperou na fila ainda tem pelo menos 10 segundos para responder
  askT = setTimeout(
    () => {
      hideAsk();
      q.fim?.();
    },
    Math.max(10000, q.ate - Date.now()),
  );
}
function hideAsk(tipo) {
  if (tipo) {
    for (let i = perguntas.length; i--;) if (perguntas[i].tipo === tipo) perguntas.splice(i, 1);
    if (askF?.q.tipo !== tipo) return;
  }
  $('ask').hidden = true;
  document.body.classList.remove('pergunta');
  askF = null;
  clearTimeout(askT);
  if (perguntas.length) mostraAsk(perguntas.shift());
}
// bolinha com o número de pedidos no botão de amigos
function marcaPedidos(n) {
  const b = document.querySelector('#tr [data-a=amigos]');
  if (!b) return;
  if (n) b.dataset.n = n;
  else delete b.dataset.n;
}
function amigos() {
  const I = net.info(),
    keep = $('fcod')?.value || '',
    foc = document.activeElement?.id === 'fcod',
    st = {
      on: 'Online',
      conectando: 'Conectando',
      off: 'Desconectado',
      erro: 'Este navegador não conecta com amigos',
      duplicado: 'Seu código está aberto em outro aparelho. Tentando de novo',
      outra: 'O jogo está aberto em outra aba',
    }[I.state];
  const where = l => (l.startsWith('ilha') ? 'na ilha' : l[0] === 'f' ? 'em uma fase' : 'ocupado'),
    b = (a, c, t, p = '') => `<button ${p} data-a="${a}" data-c="${c}">${t}</button>`;
  panel(
    'Amigos',
    `<div class="two"><div><div class="mycode"><div><span>Seu código (${st.toLowerCase()})</span><b>${esc(I.code || '')}</b>${ehDono ? '<i class="divino">Conta de dono</i>' : ''}</div><div class="acts"><button data-a="copcod">Copiar código</button><button class="pri" data-a="coplink">Copiar convite</button></div></div>
 <label for="fcod">Código do amigo</label><div class="addr"><input id="fcod" maxlength="60" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(keep)}"><button class="pri" data-a="addamigo">Adicionar</button></div><p class="fine">Pode pedir a qualquer hora: o pedido chega quando os dois estiverem com o jogo aberto. A conexão é direta, então amigos conseguem ver o endereço de rede um do outro.</p></div>
 <div>${I.pending.map(p => `<div class="fr"><div><b>${esc(p.n)}</b><span>quer ser seu amigo</span></div>${b('fsim', p.c, 'Aceitar', 'class="pri"')}${b('fnao', p.c, 'Recusar')}</div>`).join('')}${I.waiting.map(c => `<div class="fr"><div><b>${c}</b><span>pedido enviado${I.est(c) === 'online' || I.est(c) === 'conectando' ? ', esperando resposta' : ', chega quando a pessoa abrir o jogo. Confira o código'}</span></div>${b('desiste', c, 'Cancelar')}</div>`).join('')}
 ${I.host ? `<h3>Grupo</h3>${I.others.map(o => `<div class="fr"><div><b class="${net.divino(o.c) ? 'divino' : ''}">${esc(o.n)}</b><span>${o.c === I.host ? 'dono do mundo, ' : ''}${o.longe ? 'com a tela desligada, lugar guardado' : o.queda ? 'reconectando' : where(o.loc || 'x')}</span></div></div>`).join('')}<button data-a="sairg">Sair do grupo</button>` : ''}
 <h3>Seus amigos</h3>${
   S.friends.length
     ? S.friends
         .map(f => {
           const e = I.est(f.c),
             on = I.online(f.c),
             inn = I.others.some(o => o.c === f.c);
           return `<div class="fr"><i class="${on ? 'on' : ''}"></i><div><b class="${net.divino(f.c) ? 'divino' : ''}">${esc(f.n)}</b><span>${inn ? 'no seu grupo' : EST[e]}</span></div>${e === 'refazer' ? b('refaz', f.c, 'Adicionar de novo', 'class="pri"') : ''}${e === 'online' && !inn ? b('chama', f.c, 'Chamar', 'class="pri"') + (I.host ? '' : b('visita', f.c, 'Visitar')) : ''}${tirar === f.c ? `<button data-a="tira" data-ok="1" data-c="${f.c}">Confirmar</button>` : b('tira', f.c, 'Remover')}</div>`;
         })
         .join('')
     : '<p>Ninguém ainda. Mande seu convite.</p>'
 }</div></div>`,
    false,
    'amigos',
  );
  if (foc) $('fcod').focus();
}
const EST = {
  online: 'online',
  conectando: 'conectando',
  bloqueado: 'a rede de vocês não deixou conectar. Tentando de novo',
  refazer: 'a amizade se perdeu em um dos aparelhos',
  versao: 'com outra versão do jogo',
  offline: 'offline',
};
