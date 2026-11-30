(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const G = isNode ? require('./pg-parts.js') : window.Poster.pg;
  const ids = isNode ? require('../type-program.js').IDS : window.Poster.program.IDS;

  const T = {
    id: 'pg-kart',
    name: 'Çerçeveli',
    size: { w: 1414, h: 2000 },
    types: ids,
    bgPhoto: true,
    render(s) {
      return '<div class="poster tpl-pg tpl-pg-kart ' + G.density(s) + '" style="' + P.rootStyle(s, 1414, 2000) + '">' + P.bgPhotoLayers(s) +
        '<div class="frame-outer"></div><div class="frame-inner"></div>' +
        '<div class="pg-main">' + G.body(s, true) + '</div>' +
        P.footerStrip(null, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
