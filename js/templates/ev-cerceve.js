(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const F = isNode ? require('../format.js') : window.Poster.format;

  // Fotoğraf yoksa: kâğıt dokusu ve alt kısımda soluk cami gravürü
  const scene = (s) => { const u = P.uid(); return A.svg(S.paper(u) + (EV.density(s) === 'd0' ? '<g style="opacity:.16">' + A.mosque(u + 'm', 707, 1640, .62, { glow: 0, lit: 'var(--primary)' }) + '</g>' : '')); };

  const T = {
    id: 'ev-cerceve',
    name: 'Çerçeveli',
    size: { w: 1414, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    bgPhoto: true,
    render(s) {
      return '<div class="poster tpl-ev tpl-ev-cerceve ' + EV.density(s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' + (s.bgPhotoUrl ? P.bgPhotoLayers(s) : scene(s)) +
        '<div class="frame-outer"></div><div class="frame-inner"></div>' +
        '<div class="top">' + P.domeIcon() + '<div class="eyebrow">' + P.merkez(s) + '</div>' +
        EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="body">' + EV.guestBlock(s) + P.slotsBlock(s, 'colon') + EV.noteBox(s) + EV.extras(s, false) + EV.qrRow(s) + '</div>' +
        '<div class="invite">' + (s.tebrik ? F.escapeHtml(s.tebrik) : 'TÜM CEMAATİMİZ DAVETLİDİR') + '</div>' +
        P.footerStrip(null, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
