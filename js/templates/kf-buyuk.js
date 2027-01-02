(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const K = isNode ? require('./kf-parts.js') : window.Poster.kf;

  const T = {
    id: 'kf-buyuk',
    name: 'Büyük konuşmacı',
    size: { w: 1414, h: 2000 },
    types: ['konferans'],
    render(s) {
      return '<div class="poster tpl-kf tpl-kf-buyuk ' + K.density(s) + (s.showHijri && s.hijriUpper ? ' has-hj' : '') + '" style="' + P.rootStyle(s, 1414, 2000) + '">' +
        A.svg(S.stage(P.uid(), 1414, 1010, 1500, 360)) +
        '<div class="kf-head">' + K.eyebrow(s) + K.titleBlock(s) + '</div>' +
        K.tag(s) + K.qrBlock(s) +
        '<div class="paper"></div>' +
        '<div class="photo-wrap">' + K.photoBlock(s) + '</div>' + K.badge(s) + K.speakerBlock(s) +
        '<div class="kf-info">' + K.pillDate(s) + K.pillVenue(s) + '</div>' +
        P.footerStrip(s.partnerLogoUrl, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
