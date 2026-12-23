(function () {
  // Hazır programlar için iki modern düzen: Modern panel (açık sayfa, renkli üst) ve Koyu zemin
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const G = isNode ? require('./pg-parts.js') : window.Poster.pg;
  const ids = isNode ? require('../type-program.js').IDS : window.Poster.program.IDS;
  const FORMATS = { a4: { w: 1414, h: 2000 }, ig: { w: 1414, h: 1768 }, story: { w: 1414, h: 2514 } };
  const make = (id, name, cls) => ({
    id, name, size: FORMATS.a4, formats: FORMATS, types: ids, bgPhoto: false,
    render(s, size) {
      const z = size || FORMATS.a4;
      return '<div class="poster tpl-pg tpl-pg-' + cls + ' ' + G.density(s, z.h) + (z.h < 1900 ? ' h-short' : '') + '" style="' + P.rootStyle(s, z.w, z.h) + '">' +
        '<div class="pgm-top"></div>' + G.watermark() + '<div class="pgm-sheet"></div>' +
        '<div class="pg-main">' + G.body(s, true) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  });
  const modern = make('pg-modern', 'Modern panel', 'modern');
  const koyu = make('pg-koyu', 'Koyu zemin', 'koyu');
  if (isNode) module.exports = { modern, koyu };
  else { window.Poster.templates.push(modern); window.Poster.templates.push(koyu); }
})();
