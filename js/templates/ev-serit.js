(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;

  const T = {
    id: 'ev-serit',
    name: 'Gün doğumu',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      const u = P.uid(), low = A.mix('var(--accent)', 42, A.mix('var(--primary)', 70, '#b4552f'));
      const sky = A.svg(S.dawn(u, 750, 960, 1190) + (S.isBayram(s.type) ? '<circle cx="750" cy="950" r="190" style="fill:#fffbee"/>' : '') + A.birds([[300, 760, 1.1], [360, 730, .8], [1180, 745, 1], [1236, 772, .7]], S.DEEP) + S.ground(u, 1178, low, S.isBayram(s.type)));
      return '<div class="poster tpl-ev tpl-ev-serit ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' + sky +
        '<div class="head">' + EV.bismillah(s) + '<p class="merkez">' + P.merkez(s) + '</p>' + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<svg class="arch" viewBox="0 700 1500 480" aria-hidden="true">' + S.place(u, s.type, 750, 1180, .56, 'dawn') + '</svg>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
