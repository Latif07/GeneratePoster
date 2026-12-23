(function () {
  // Konferans için iki modern düzen: Koyu sahne (ortada kemerli konuşmacı) ve Editoryal (solda koyu sütun)
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const K = isNode ? require('./kf-parts.js') : window.Poster.kf;
  const head = (s) => '<div class="kf-head">' + K.tag(s) + K.eyebrow(s) + K.titleBlock(s) + '</div>';
  const foot = (s) => P.footerStrip(s.partnerLogoUrl, { address: s.address, ident: s.ident });
  const cls = (id, s) => 'poster tpl-kf tpl-kf-' + id + ' ' + K.density(s) + (s.showHijri && s.hijriUpper ? ' has-hj' : '');

  const sahne = {
    id: 'kf-sahne', name: 'Koyu sahne', size: { w: 1414, h: 2000 }, types: ['konferans'],
    render(s) {
      return '<div class="' + cls('sahne', s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' + P.rosette(1414, 2000, 707, 930, 560) +
        '<div class="kf-main">' + head(s) +
        '<div class="sh-mid"><div class="sh-photo">' + K.photoBlock(s) + '</div>' + K.speakerBlock(s) + K.qrBlock(s) + K.badge(s) + '</div>' +
        '<div class="kf-info">' + K.dateInfo(s) + K.timeInfo(s) + K.venueInfo(s) + '</div></div>' + foot(s) + '</div>';
    }
  };

  const edit = {
    id: 'kf-edit', name: 'Editoryal (solda koyu sütun)', size: { w: 1414, h: 2000 }, types: ['konferans'],
    render(s) {
      return '<div class="' + cls('edit', s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' + '<div class="ed-col"></div>' +
        '<div class="ed-left"><div class="sh-photo">' + K.photoBlock(s) + '</div>' + K.speakerBlock(s) + K.badge(s) + K.qrBlock(s) + '</div>' +
        '<div class="ed-right">' + head(s) + '<div class="kf-info">' + K.dateInfo(s) + K.timeInfo(s) + K.venueInfo(s) + '</div></div>' + foot(s) + '</div>';
    }
  };

  if (isNode) module.exports = { sahne, edit };
  else { window.Poster.templates.push(sahne); window.Poster.templates.push(edit); }
})();
