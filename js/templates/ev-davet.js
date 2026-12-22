(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;

  // Davetiye: ana renk zemin üstünde krem kart, altın iç çerçeve, köşelerde sekiz köşeli yıldız. Besmele kartın en üstünde, üstünden şekil geçmez.
  const star = (c) => '<svg class="cs ' + c + '" viewBox="-50 -50 100 100" aria-hidden="true"><rect x="-30" y="-30" width="60" height="60" style="fill:var(--accent)"/><rect x="-30" y="-30" width="60" height="60" transform="rotate(45)" style="fill:var(--accent)"/></svg>';
  const T = {
    id: 'ev-davet',
    name: 'Davetiye',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      return '<div class="poster tpl-ev tpl-ev-davet ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<div class="card"><div class="inner"></div>' + star('a') + star('b') + star('c') + star('d') + '</div>' +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<i class="rule"><b></b></i>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
