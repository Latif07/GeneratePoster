(function () {
  // Konferans için iki modern düzen: Koyu sahne (ortada kemerli konuşmacı) ve Editoryal (solda koyu sütun)
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const K = isNode ? require('./kf-parts.js') : window.Poster.kf;
  const head = (s) => '<div class="kf-head">' + K.tag(s) + K.eyebrow(s) + K.titleBlock(s) + '</div>';
  const foot = (s) => P.footerStrip(s.partnerLogoUrl, { address: s.address, ident: s.ident });
  const cls = (id, s) => 'poster tpl-kf tpl-kf-' + id + ' ' + K.density(s) + (s.showHijri && s.hijriUpper ? ' has-hj' : '');

  // Sol sütun: gece, kemerler ve altta cami; sağ taraf ışıklı kâğıt
  function edArt(s) {
    const u = P.uid(), arch = (q) => 'M' + q + ',1900 V' + (470 + q * .3) + ' C' + q + ',' + (290 + q) + ' ' + (150 + q * .4) + ',' + (150 + q) + ' 250,' + (40 + q) + ' C' + (350 - q * .4) + ',' + (150 + q) + ' ' + (500 - q) + ',' + (290 + q) + ' ' + (500 - q) + ',' + (470 + q * .3) + ' V1900 Z';
    return A.svg(S.paper(u + 'a', 1414) + A.shadow('M0,0 H500 V1900 H0 Z', 60, .08) + '<svg x="0" y="0" width="500" height="1856" viewBox="0 0 500 1856">' + S.rect(0, 0, 500, 1856, 'fill:var(--primary-deep)') + [22, 52].map((q, i) => A.shadow(arch(q), 34, .09) + S.path(arch(q), 'fill:' + (i ? A.NIGHT_LOW : 'var(--primary)') + ';stroke:var(--accent);stroke-width:3')).join('') +
      '<g clip-path="url(#' + u + 'q)">' + S.rectG(0, 0, 500, 1856, u + 's') + A.stars(60, 500, 1300, 9, '#fff3d4') + A.glow(u + 'g', 250, 800, 460, 560, '#ffd98a', .34) + (K.density(s) === 'd2' ? '' : A.mosque(u + 'm', 250, 1856, .34, { dark: S.SIL, lit: A.mix('var(--accent)', 42, '#34508c') })) + '</g></svg>' + S.rect(498, 0, 8, 1856, 'fill:var(--accent)'),
      '<clipPath id="' + u + 'q"><path d="' + arch(52) + '"/></clipPath>' + A.grad(u + 's', [[0, A.NIGHT], [.55, A.NIGHT_LOW], [1, A.mix('var(--accent)', 60, '#c8664e')]]));
  }

  const sahne = {
    id: 'kf-sahne', name: 'Koyu sahne', size: { w: 1414, h: 2000 }, types: ['konferans'],
    render(s) {
      return '<div class="' + cls('sahne', s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' + A.svg(S.stage(P.uid(), 1414, 707, 1530, 330)) +
        '<div class="kf-main">' + head(s) +
        '<div class="sh-mid"><div class="sh-photo">' + K.photoBlock(s) + '</div>' + K.speakerBlock(s) + K.qrBlock(s) + K.badge(s) + '</div>' +
        '<div class="kf-info">' + K.dateInfo(s) + K.timeInfo(s) + K.venueInfo(s) + '</div></div>' + foot(s) + '</div>';
    }
  };

  const edit = {
    id: 'kf-edit', name: 'Editoryal (solda koyu sütun)', size: { w: 1414, h: 2000 }, types: ['konferans'],
    render(s) {
      return '<div class="' + cls('edit', s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' + edArt(s) +
        '<div class="ed-left"><div class="sh-photo">' + K.photoBlock(s) + '</div>' + K.speakerBlock(s) + K.badge(s) + K.qrBlock(s) + '</div>' +
        '<div class="ed-right">' + head(s) + '<div class="kf-info">' + K.dateInfo(s) + K.timeInfo(s) + K.venueInfo(s) + '</div></div>' + foot(s) + '</div>';
    }
  };

  if (isNode) module.exports = { sahne, edit };
  else { window.Poster.templates.push(sahne); window.Poster.templates.push(edit); }
})();
