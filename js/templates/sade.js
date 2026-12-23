(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;

  const T = {
    id: 'sade',
    name: 'Sade çerçeveli',
    size: { w: 1414, h: 2000 },
    guest: false,
    bgPhoto: true,
    maxItems: 1,
    render(s) {
      const item = s.items[0];
      const title = s.dayName + ' Sabah Namazı';
      const long = title.length > 19 ? ' title-long' : '';
      const box = item ? '<div class="quote ' + (item.tr.length > 200 ? 'q-tall' : '') + '">' + P.quoteInner(item, false) + '</div>' : '';
      return '<div class="poster tpl-sade" style="' + P.rootStyle(s, 1414, 2000) + '">' + P.bgPhotoLayers(s) +
        '<div class="frame-outer"></div><div class="frame-inner"></div>' + (!item ? P.rosette(1414, 2000, 707, 1270, 390) : '') +
        '<div class="top">' + P.domeIcon() +
        '<div class="eyebrow">CEMAATLE</div>' +
        '<h1 class="title' + long + '">' + title + '</h1>' +
        '<div class="time">' + s.timeColon + '</div>' +
        '<div class="when">' + s.dateUpper + P.hijriHtml(s) + '</div>' +
        '<div class="rule"><span>NAMAZ</span><i></i><span>ZİKİR</span><i></i><span>DUA</span><i></i><span>İKRAM</span></div></div>' +
        '<div class="lower">' + box + '</div>' +
        '<div class="invite">TÜM CEMAATİMİZ DAVETLİDİR</div>' +
        P.footerStrip(null, { ident: s.ident, address: s.address }) + '</div>';
    }
  };

  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
