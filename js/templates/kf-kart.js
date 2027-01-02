(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const K = isNode ? require('./kf-parts.js') : window.Poster.kf;

  // Işıklı kâğıt zemin, fotoğrafın arkasında iç içe kemerler ve ışık huzmeleri
  function art() {
    const u = P.uid(), arch = (q) => 'M' + (210 + q) + ',1860 V' + (900 + q * .3) + ' C' + (210 + q) + ',' + (740 + q * .6) + ' ' + (470 + q * .5) + ',' + (630 + q) + ' 707,' + (545 + q) + ' C' + (944 - q * .5) + ',' + (630 + q) + ' ' + (1204 - q) + ',' + (740 + q * .6) + ' ' + (1204 - q) + ',' + (900 + q * .3) + ' V1860 Z';
    return A.svg(S.paper(u + 'a', 1414) + [[0, A.mix('var(--sand)', 40, 'var(--paper)')], [34, 'var(--primary)'], [68, 'var(--primary-deep)']].map(([q, c]) => A.shadow(arch(q), 44, .05) + S.path(arch(q), 'fill:' + c + ';stroke:var(--accent);stroke-width:3')).join('') + A.glow(u + 'g', 707, 1000, 520, 560, '#ffd98a', .6));
  }

  const T = {
    id: 'kf-kart',
    name: 'Fotoğraf ve kartlar',
    size: { w: 1414, h: 2000 },
    types: ['konferans'],
    render(s) {
      return '<div class="poster tpl-kf tpl-kf-kart ' + K.density(s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' +
        art(s) + '<div class="kf-head">' + K.tag(s) + K.eyebrow(s) + K.titleBlock(s) + '</div>' +
        '<div class="kart-photo">' + K.photoBlock(s) + '</div>' + K.badge(s) + K.qrBlock(s) +
        '<div class="kart-lower' + (s.speaker ? '' : ' nosp') + '">' + (s.speaker ? '<div class="kart-name">' + K.speakerBlock(s) + '</div>' : '') +
        '<div class="kart-cards">' + K.dateInfo(s) + K.timeInfo(s) + K.venueInfo(s) + '</div></div>' +
        P.footerStrip(s.partnerLogoUrl, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
