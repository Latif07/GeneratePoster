(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const L = isNode ? require('./lst-parts.js') : window.Poster.lst;
  const e = L.e;

  // Başlık yazı boyutu: en uzun satıra göre (yaklaşık 780 px genişliğe sığar)
  const em = (str) => Array.from(str).reduce((w, ch) => w + (/[WMmÆ]/.test(ch) ? 0.98 : /[ilıjtfrI.,:;'!| ]/.test(ch) ? 0.34 : /[A-ZÇĞİÖŞÜ]/.test(ch) ? 0.74 : 0.62), 0);
  const titlePx = (lines) => Math.max(60, Math.min(200, Math.floor(740 / Math.max(1, ...lines.map(em)))));
  const fitPx = (len, max, w) => Math.max(24, Math.min(max, Math.floor(w / (0.64 * Math.max(1, len)))));

  const T = {
    id: 'pl-liste',
    name: 'Program listesi',
    size: { w: 1500, h: 2000 },
    types: ['plist'],
    render(s) {
      const px = titlePx(s.titleLines);
      const n = s.items.length;
      const rows = s.items.map((it) => '<li><span class="pl-ico">' + L.icon(it.icon) + '</span><span class="pl-bar"></span><span class="pl-txt">' + e(it.text) + '</span></li>').join('');
      const photo = s.photoUrl ? '<img class="pl-photo" src="' + e(s.photoUrl) + '" alt="">' : L.scene();
      const qr = s.qrUrl ? '<div class="pl-qr">' + P.qrSvg(s.qrUrl) + (s.qrNote ? '<span>' + e(s.qrNote) + '</span>' : '') + '</div>' : '';
      const place = s.place || s.placeAddr
        ? '<div class="pl-loc"><span class="pl-lico">' + L.icon('kubbe') + '</span><span class="pl-bar"></span><div class="pl-ltxt">' + (s.place ? '<b style="font-size:' + fitPx(s.place.length, 54, 1020) + 'px">' + e(s.place) + '</b>' : '') + (s.placeAddr ? '<span style="font-size:' + fitPx(s.placeAddr.length + 7, 34, 1020) + 'px">Adres: ' + e(s.placeAddr) + '</span>' : '') + '</div></div>' : '';
      return '<div class="poster tpl-pl n-' + Math.min(n, 7) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<div class="pl-ring"></div><div class="pl-hero">' + photo + '</div>' +
        '<h1 class="pl-title" style="font-size:' + px + 'px">' + s.titleLines.map((x) => '<span>' + e(x) + '</span>').join('') + '</h1>' +
        '<div class="pl-rule"></div>' + (s.sub ? '<p class="pl-sub">' + e(s.sub) + '</p>' : '') +
        '<div class="pl-date"><span class="pl-dico">' + L.icon('takvim') + '</span><span class="pl-bar"></span><div class="pl-dtxt"><b>' + e(s.dateUpper) + '</b><b>' + e(s.dayUpper) + '</b>' + P.hijriHtml(s) + '</div></div>' +
        (s.progTitle ? '<div class="pl-ph"><i></i><b>' + e(s.progTitle) + '</b><i></i></div>' : '') +
        '<ul class="pl-items">' + rows + '</ul>' + qr + place +
        P.footerStrip(null, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
