(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const K = isNode ? require('./kf-parts.js') : window.Poster.kf;

  const T = {
    id: 'kf-sade',
    name: 'Başlık odaklı',
    size: { w: 1414, h: 2000 },
    types: ['konferans'],
    bgPhoto: true,
    render(s) {
      const speaker = s.speaker ? '<div class="sade-speaker"><div class="sade-photo">' + K.photoBlock(s) + '</div>' + K.speakerBlock(s) + '</div>' : '';
      return '<div class="poster tpl-kf tpl-kf-sade ' + K.density(s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' + (s.bgPhotoUrl ? P.bgPhotoLayers(s) : A.svg(S.paper(P.uid(), 1414))) +
        '<div class="frame-outer"></div><div class="frame-inner"></div>' + (s.speaker ? '' : P.rosette(1414, 2000, 707, 1180, 420)) +
        '<div class="top">' + P.domeIcon() + K.tag(s) + K.eyebrow(s) + K.titleBlock(s) + '</div>' +
        '<div class="body">' + speaker + '<div class="sade-info">' + K.dateInfo(s) + K.timeInfo(s) + K.venueInfo(s) + '</div>' + K.qrBlock(s) + '</div>' +
        (s.badge ? '<div class="sade-badge">' + K.badge(s) + '</div>' : '') +
        P.footerStrip(s.partnerLogoUrl, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
