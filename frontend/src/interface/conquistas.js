function conq() {
  const done = a => S.ach.includes(a.id),
    cats = [...new Set(ACH.map(a => a.c))],
    px = DANCES.filter(d => d.need > S.ach.length).sort((a, b) => a.need - b.need)[0];
  panel(
    'Conquistas',
    `<p>${S.ach.length} de ${ACH.length}. ${px ? 'Próxima dança: ' + px.n + ', em ' + (px.need - S.ach.length) + (px.need - S.ach.length > 1 ? ' conquistas.' : ' conquista.') : 'Todas as danças liberadas.'}</p>${cats
      .map(c => {
        const l = ACH.filter(a => a.c === c).sort((a, b) => done(a) - done(b));
        return `<h3>${c} <small>${l.filter(done).length} de ${l.length}</small></h3><div class="achs">${l
          .map(a => {
            const v = Math.min(a.g, S.ct[a.k] || 0);
            return `<div class="ach ${done(a) ? 'ok' : ''}"><b>${a.n}</b><span>${a.d}</span><i><b style="width:${(v / a.g) * 100}%"></b></i><small>${done(a) ? 'Feita' : v + ' de ' + a.g}<em>${a.s} prata${a.h ? ' e chapéu ' + HATS[a.h][0] : ''}</em></small></div>`;
          })
          .join('')}</div>`;
      })
      .join('')}`,
    false,
    'conq',
  );
}
let emoT2;
function emoMenu() {
  const e = $('emo');
  if (!e.hidden) {
    e.hidden = true;
    return;
  }
  e.innerHTML =
    '<div>' +
    EMOJI.map((x, i) => `<button data-a="emoji" data-i="${i}">${x}</button>`).join('') +
    '</div><div>' +
    DANCES.map((d, i) => ({ d, i }))
      .sort((a, b) => a.d.need - b.d.need)
      // das que faltam, só a próxima: botão que não faz nada ocupa o lugar dos que fazem
      .filter(({ d }, k, l) => S.ach.length >= d.need || k === l.findIndex(q => S.ach.length < q.d.need))
      .map(({ d, i }) => {
        const ok = S.ach.length >= d.need;
        return `<button class="dz" data-a="danca" data-i="${i}" ${ok ? '' : 'disabled'}>${ok ? d.n : 'Próxima: ' + d.need + (d.need > 1 ? ' conquistas' : ' conquista')}</button>`;
      })
      .join('') +
    '</div>';
  e.hidden = false;
  clearTimeout(emoT2);
  emoT2 = setTimeout(() => (e.hidden = true), 8000);
}
