(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;

  const T = {
    id: 'siluet-serit',
    name: 'Cami silüetli (saat altta)',
    size: { w: 1500, h: 2000 },
    guest: false,
    maxItems: 1,
    render(s) {
      return '<div class="poster tpl-siluet tpl-siluet-serit" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<div class="head"><p class="bismillah" dir="rtl" lang="ar">' + P.BISMILLAH + '</p><p class="merkez">' + P.merkez(s) + '</p>' +
        '<h1 class="title">Sabah Namazı</h1><p class="script">Buluşması</p>' +
        '<div class="pill"><span>' + s.dateUpper + ' · ' + s.dayUpper + '</span>' + P.hijriHtml(s) + '</div></div>' +
        P.archSvg(P.uid()) +
        '<div class="lower"><div class="rule">NAMAZ · ZİKİR · DUA · İKRAM</div>' + P.hadisBlock(s.items[0]) + '</div>' +
        '<div class="bar"><div class="saat"><small>SAAT</small><b>' + s.timeDot + '</b></div><i></i>' +
        '<div class="where"><strong>' + P.merkez(s) + '</strong><div class="addr">' + P.addressLines(s.address) + '</div></div></div>' +
        P.footerStrip(null, { compact: true, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
