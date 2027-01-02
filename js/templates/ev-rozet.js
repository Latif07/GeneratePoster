(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;

  const T = {
    id: 'ev-rozet',
    name: 'Yıldız rozet',
    hidden: true,   // yerini daha güçlü düzenler aldı; eski kayıtlar için çizilmeye devam eder
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      return '<div class="poster tpl-ev tpl-ev-rozet ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        A.svg(S.paper(P.uid())) + D.svg(D.ornateBorder() + D.star8(750, 1090, 470, 'fill:none;stroke:var(--accent);stroke-width:3;stroke-opacity:.16') + D.star8(750, 1090, 340, 'fill:none;stroke:var(--primary);stroke-width:2;stroke-opacity:.09') + '<circle cx="750" cy="230" r="112" style="fill:var(--primary)"/><circle cx="750" cy="230" r="98" style="fill:none;stroke:var(--sand);stroke-width:3"/>' + D.crescent(735, 232, 62, 'fill:var(--sand)') + D.star8(790, 205, 16, 'fill:var(--sand)')) +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
