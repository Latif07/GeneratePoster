(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;

  const T = {
    id: 'ev-fener',
    name: 'Fenerli gece',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      return '<div class="poster tpl-ev tpl-ev-fener ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        D.svg(D.stars(7, 34, [0, 330, 1500, 1800], [[250, 380, 1250, 1720]]) + D.lanterns() + D.crescent(1340, 560, 74, 'fill:var(--sand)') + D.crescent(160, 620, 52, 'fill:var(--accent)')) +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
