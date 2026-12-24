function conq() {
  const done = a => S.ach.includes(a.id),
    l = ACH.slice().sort((a, b) => done(a) - done(b));
  panel(
    'Conquistas',
    `<p>${S.ach.length} de ${ACH.length}. Elas liberam danças.</p><div class="achs">${l
      .map(a => {
        const v = Math.min(a.g, S.ct[a.k] || 0);
        return `<div class="ach ${done(a) ? 'ok' : ''}"><b>${a.n}</b><span>${a.d}</span><i><b style="width:${(v / a.g) * 100}%"></b></i><small>${done(a) ? 'Feita' : v + ' de ' + a.g}</small></div>`;
      })
      .join('')}</div>`,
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
    DANCES.map((d, i) => {
      const ok = S.ach.length >= d.need;
      return `<button class="dz" data-a="danca" data-i="${i}" ${ok ? '' : 'disabled'}>${ok ? d.n : d.need + ' conq.'}</button>`;
    }).join('') +
    '</div>';
  e.hidden = false;
  clearTimeout(emoT2);
  emoT2 = setTimeout(() => (e.hidden = true), 6000);
}
