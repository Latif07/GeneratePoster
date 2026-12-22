(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const e = F.escapeHtml;

  // Sol ray: solda dar ana renk şerit (tarih + saat), sağda geniş krem alanda sola yaslı büyük başlık.
  const T = {
    id: 'ev-sol',
    name: 'Sol şerit',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      const date = '<p class="d-mon">' + e(s.dateUpper || '') + '</p>';
      return '<div class="poster tpl-ev tpl-ev-sol ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<svg class="ghost" viewBox="-450 -450 900 900" aria-hidden="true"><g style="fill:none;stroke:var(--primary)" stroke-width="3"><rect x="-300" y="-300" width="600" height="600"/><rect x="-300" y="-300" width="600" height="600" transform="rotate(45)"/><rect x="-210" y="-210" width="420" height="420"/><rect x="-210" y="-210" width="420" height="420" transform="rotate(45)"/></g></svg>' +
        '<div class="rail"><div class="r-date">' + date + '<p class="d-dow">' + e(s.dayUpper || '') + '</p></div><i></i>' + P.slotsBlock(s, 'dot') + '</div>' +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + '</div>' +
        '<div class="lower">' + EV.guestBlock(s) + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
