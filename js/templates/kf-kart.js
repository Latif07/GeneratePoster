(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const K = isNode ? require('./kf-parts.js') : window.Poster.kf;

  const T = {
    id: 'kf-kart',
    name: 'Fotoğraf ve kartlar',
    size: { w: 1414, h: 2000 },
    types: ['konferans'],
    render(s) {
      return '<div class="poster tpl-kf tpl-kf-kart ' + K.density(s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' +
        '<div class="kf-head">' + K.tag(s) + K.eyebrow(s) + K.titleBlock(s) + '</div>' +
        '<div class="kart-photo">' + K.photoBlock(s) + '</div>' + K.badge(s) + K.qrBlock(s) +
        '<div class="kart-lower' + (s.speaker ? '' : ' nosp') + '">' + (s.speaker ? '<div class="kart-name">' + K.speakerBlock(s) + '</div>' : '') +
        '<div class="kart-cards">' + K.dateInfo(s) + K.timeInfo(s) + K.venueInfo(s) + '</div></div>' +
        P.footerStrip(s.partnerLogoUrl, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
