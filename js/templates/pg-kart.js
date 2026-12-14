(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const G = isNode ? require('./pg-parts.js') : window.Poster.pg;
  const ids = isNode ? require('../type-program.js').IDS : window.Poster.program.IDS;

  const FORMATS = { a4: { w: 1414, h: 2000 }, ig: { w: 1414, h: 1768 }, story: { w: 1414, h: 2514 } };
  const T = {
    id: 'pg-kart',
    name: 'Çerçeveli',
    size: FORMATS.a4,
    formats: FORMATS,
    types: ids,
    bgPhoto: true,
    render(s, size) {
      const z = size || FORMATS.a4;
      return '<div class="poster tpl-pg tpl-pg-kart ' + G.density(s, z.h) + '" style="' + P.rootStyle(s, z.w, z.h) + '">' + P.bgPhotoLayers(s) +
        '<div class="frame-outer"></div><div class="frame-inner"></div>' + G.watermark() +
        '<div class="pg-main">' + G.body(s, true) + '</div>' +
        P.footerStrip(null, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
