(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;

  const T = {
    id: 'ev-serit',
    name: 'Silüetli',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      return '<div class="poster tpl-ev tpl-ev-serit ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<div class="head">' + EV.bismillah(s) + '<p class="merkez">' + P.merkez(s) + '</p>' + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        P.motifArt(s.motif, P.uid()) +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
