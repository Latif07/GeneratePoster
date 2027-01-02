(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;

  const T = {
    id: 'ev-fener',
    name: 'Kandilli gece',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      const u = P.uid(), roomy = !/d2/.test(EV.density(s));
      const art = A.svg(S.night(u, 1856, 150, [[210, 400, 1290, 1420]]) + A.clouds(u + 'k', [[170, 1560, 560, 90], [1330, 1520, 560, 96]], '#ffb98a', .3) + (roomy ? S.place(u, s.type, 750, 1856, .42, 'night') : A.skyline(1856, .5, S.SIL, 66)) +
        [[120, 60, .4], [420, 150, .46], [750, 40, .66], [1080, 150, .46], [1380, 60, .4]].map(([x, y, k], i) => A.lamp(u + 'l' + i, x, y, k, 0)).join(''));
      return '<div class="poster tpl-ev tpl-ev-fener ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' + art +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
