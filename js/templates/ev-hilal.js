(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;

  const T = {
    id: 'ev-hilal',
    name: 'Hilalli panel',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      return '<div class="poster tpl-ev tpl-ev-hilal ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        D.svg('<path d="M0,0 H1500 V860 Q750,1060 0,860 Z" style="fill:var(--primary)"/><path d="M0,884 Q750,1084 1500,884" style="fill:none;stroke:var(--accent);stroke-width:6"/>' + D.bursts() + D.stars(5, 26, [0, 40, 1500, 760], [[300, 110, 1200, 540]]) + D.crescent(1390, 120, 80, 'fill:var(--sand)') + D.star8(1445, 95, 20, 'fill:var(--sand)')) +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
