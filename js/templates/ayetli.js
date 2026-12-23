(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const F = isNode ? require('../format.js') : window.Poster.format;

  const T = {
    id: 'ayetli',
    name: 'Ayetli (Arapça)',
    size: { w: 1414, h: 2000 },
    guest: false,
    bgPhoto: true,
    maxItems: 2,
    render(s) {
      const ayet = s.items.find((x) => x.type === 'ayet');
      const main = ayet || s.items[0];
      const extra = s.items.find((x) => x !== main);
      const box = main ? '<div class="quote">' + P.quoteInner(main, true) + '</div>' : '';
      const ex = extra
        ? '<div class="extra ' + F.lengthClass(extra.tr) + '"><p class="x-text">“' + F.escapeHtml(extra.tr) + '”</p><p class="q-src">(' + F.escapeHtml(extra.source) + ')</p></div>'
        : '';
      return '<div class="poster tpl-ayetli" style="' + P.rootStyle(s, 1414, 2000) + '">' + P.bgPhotoLayers(s) +
        '<div class="frame-outer"></div><div class="frame-inner"></div>' + (!main ? P.rosette(1414, 2000, 707, 1270, 390) : '') +
        '<div class="top">' + P.domeIcon() +
        '<div class="eyebrow">CEMAATLE</div>' +
        '<h1 class="title">Sabah Namazı</h1>' +
        '<div class="time">' + s.timeColon + '</div>' +
        '<div class="when">' + s.dateUpper + ' · ' + s.dayUpper + P.hijriHtml(s) + '</div>' +
        '<div class="rule"><span>NAMAZ</span><i></i><span>ZİKİR</span><i></i><span>DUA</span><i></i><span>İKRAM</span></div></div>' +
        '<div class="lower">' + box + ex + '</div>' +
        '<div class="invite">TÜM CEMAATİMİZ DAVETLİDİR</div>' +
        P.footerStrip(null, { ident: s.ident, address: s.address }) + '</div>';
    }
  };

  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
