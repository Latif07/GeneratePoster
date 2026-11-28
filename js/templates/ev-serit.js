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
        '<div class="head">' + EV.bismillah(s) + '<p class="merkez">' + P.MERKEZ + '</p>' + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        P.motifArt(s.motif, P.uid()) +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + '</div>' +
        '<div class="bar"><strong>' + P.MERKEZ + '</strong><div class="addr">' + P.addressLines(s.address) + '</div></div>' +
        '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
