(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;

  const T = {
    id: 'siluet-hap',
    name: 'Cami silüetli (saat üstte)',
    size: { w: 1500, h: 2000 },
    guest: false,
    maxItems: 1,
    render(s) {
      return '<div class="poster tpl-siluet tpl-siluet-hap" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<div class="head"><p class="bismillah" dir="rtl" lang="ar">' + P.BISMILLAH + '</p><p class="merkez">' + P.merkez(s) + '</p>' +
        '<h1 class="title">Sabah Namazı</h1><p class="script">Buluşması</p>' +
        '<div class="pill"><div class="when"><b>' + s.dayUpper + '</b><span>' + s.dateUpper + '</span>' + P.hijriHtml(s) + '</div><i></i>' +
        '<div class="saat"><small>SAAT</small><b>' + s.timeDot + '</b></div></div></div>' +
        P.archSvg(P.uid()) +
        '<div class="lower"><div class="rule">NAMAZ · ZİKİR · DUA · İKRAM</div>' + P.hadisBlock(s.items[0]) + '</div>' +
        (P.bandHidden(s.ident) ? P.bandOff(s.address) : '<div class="foot"><img class="wordmark" src="assets/icmg-wordmark.png" alt="">' +
        '<div class="addr">' + P.addressLines(s.address) + '</div>' +
        P.brandLogo(s.ident, 'logo') + '</div>') +
        '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
