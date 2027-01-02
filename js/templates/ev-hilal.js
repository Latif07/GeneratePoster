(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;

  const T = {
    id: 'ev-hilal',
    name: 'Hilalli panel',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      const u = P.uid(), edge = 'M0,0 H1500 V860 Q750,1060 0,860 Z', airy = s.title.length <= 24 && !/d2/.test(EV.density(s));
      const art = A.svg(S.paper(u + 'a') + A.shadow(edge, 50, .05) + '<g clip-path="url(#' + u + 'q)">' + S.night(u, 1000, 110, [[250, 120, 1250, 620]]) + A.bigCrescent(u + 'c', 1330, 190, 96) +
        (airy ? S.place(u, s.type, 750, 925, .36, 'night') : A.skyline(915, .6, S.SIL, 77)) + S.rect(0, 905, 1500, 100, 'fill:' + S.SIL) + A.glitter(750, 925, 30, 500, '#ffdc98', 7) + '</g><path d="M0,860 Q750,1060 1500,860" style="fill:none;stroke:url(#' + u + 'd);stroke-width:12"/>',
        '<clipPath id="' + u + 'q"><path d="' + edge + '"/></clipPath>' + A.gold(u + 'd', 'x1="0" y1="0" x2="1" y2="0"'));
      return '<div class="poster tpl-ev tpl-ev-hilal ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' + art +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
