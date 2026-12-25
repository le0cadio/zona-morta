// ---------- amigos ----------
let tirar = '',
  askF = null,
  askT;
function ask(text, yes, no, sec) {
  askF = [yes, no];
  $('askt').textContent = text;
  $('ask').hidden = false;
  snd.play('item');
  if (document.pointerLockElement) $('askk').hidden = false;
  else $('askk').hidden = touch;
  clearTimeout(askT);
  askT = setTimeout(() => {
    const f = askF?.[1];
    hideAsk();
    f?.();
  }, sec * 1000);
}
function hideAsk() {
  $('ask').hidden = true;
  askF = null;
  clearTimeout(askT);
}
function amigos() {
  const I = net.info(),
    keep = $('fcod')?.value || '',
    foc = document.activeElement?.id === 'fcod',
    st = {
      on: 'Online',
      conectando: 'Conectando',
      off: 'Desconectado',
      erro: 'Sem conexão com o serviço de amigos',
      duplicado: 'Seu código já está aberto em outra aba ou aparelho',
    }[I.state];
  const where = l => (l.startsWith('ilha') ? 'na ilha' : l[0] === 'f' ? 'em uma fase' : 'ocupado'),
    b = (a, c, t, p = '') => `<button ${p} data-a="${a}" data-c="${c}">${t}</button>`;
  panel(
    'Amigos',
    `<div class="two"><div><div class="mycode"><div><span>Seu código (${st.toLowerCase()})</span><b>${esc(I.code || '')}</b></div><div class="acts"><button data-a="copcod">Copiar código</button><button class="pri" data-a="coplink">Copiar convite</button></div></div>
 <label for="fcod">Código do amigo</label><div class="addr"><input id="fcod" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(keep)}"><button class="pri" data-a="addamigo">Adicionar</button></div><p class="fine">Os dois precisam estar com o jogo aberto. A conexão é direta, então amigos conseguem ver o endereço de rede um do outro.</p></div>
 <div>${I.pending.map(p => `<div class="fr"><div><b>${esc(p.n)}</b><span>quer ser seu amigo</span></div>${b('fsim', p.c, 'Aceitar', 'class="pri"')}${b('fnao', p.c, 'Recusar')}</div>`).join('')}${I.waiting.map(c => `<div class="fr"><div><b>${c}</b><span>esperando aceitar</span></div></div>`).join('')}
 ${I.host ? `<h3>Grupo</h3>${I.others.map(o => `<div class="fr"><div><b>${esc(o.n)}</b><span>${o.c === I.host ? 'dono do mundo, ' : ''}${where(o.loc || 'x')}</span></div></div>`).join('')}<button data-a="sairg">Sair do grupo</button>` : ''}
 <h3>Seus amigos</h3>${
   S.friends.length
     ? S.friends
         .map(f => {
           const on = I.online(f.c),
             inn = I.others.some(o => o.c === f.c);
           return `<div class="fr"><i class="${on ? 'on' : ''}"></i><div><b>${esc(f.n)}</b><span>${inn ? 'no seu grupo' : on ? 'online' : 'offline'}</span></div>${on && !inn ? b('chama', f.c, 'Chamar', 'class="pri"') + (I.host ? '' : b('visita', f.c, 'Visitar')) : ''}${tirar === f.c ? `<button data-a="tira" data-ok="1" data-c="${f.c}">Confirmar</button>` : b('tira', f.c, 'Remover')}</div>`;
         })
         .join('')
     : '<p>Ninguém ainda. Mande seu convite.</p>'
 }</div></div>`,
    false,
    'amigos',
  );
  if (foc) $('fcod').focus();
}
