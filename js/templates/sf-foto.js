(function () {
  // Sabah buluşması afişi: iki satır başlık, gün hapı, altın şerit, ortada büyük fotoğraf, tarih/saat hapı, cami silüeti
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const I = isNode ? require('../icons.js') : window.Poster.icons;
  const e = F.escapeHtml;

  // Büyük harf serif başlık için yaklaşık genişlik (em)
  const em = (str) => Array.from(str).reduce((w, ch) => w + (/[Iİ.,:;'!| ]/.test(ch) ? 0.36 : /[WM]/.test(ch) ? 1.0 : 0.72), 0);
  const titlePx = (lines) => Math.max(48, Math.min(120, Math.floor(1000 / Math.max(1, ...lines.map(em)))));

  const man = '<svg class="sf-sil sf-sil-l" viewBox="0 0 190 270" aria-hidden="true"><g style="fill:var(--accent)"><circle cx="70" cy="36" r="26"/><path d="M36,86 Q70,64 104,86 L110,176 L96,178 L94,268 L48,268 L46,178 L32,176 Z"/><circle cx="152" cy="134" r="18"/><path d="M134,160 Q152,148 170,160 L172,222 L160,222 L160,268 L144,268 L144,222 L132,222 Z"/></g><path d="M106,150 L136,172" style="stroke:var(--accent);stroke-width:9;stroke-linecap:round;fill:none"/></svg>';
  const woman = '<svg class="sf-sil sf-sil-r" viewBox="0 0 190 270" aria-hidden="true"><g style="fill:var(--accent)"><path d="M120,16 C146,16 152,44 150,62 C158,78 162,110 160,150 L190,268 L50,268 L72,150 C70,110 74,78 90,62 C88,44 94,16 120,16 Z"/><circle cx="34" cy="136" r="17"/><path d="M12,162 L56,162 L72,268 L-4,268 Z"/></g><path d="M54,170 L84,160" style="stroke:var(--accent);stroke-width:9;stroke-linecap:round;fill:none"/></svg>';
  const skyline = '<svg class="sf-sky" viewBox="0 0 1500 160" aria-hidden="true"><path d="M0,160 L0,120 L100,120 L100,80 L110,40 L120,80 L120,120 L330,120 C330,80 380,56 420,56 C420,30 460,20 470,0 C480,20 520,30 520,56 C560,56 610,80 610,120 L690,120 L690,90 C690,60 730,44 750,44 C770,44 810,60 810,90 L810,120 L890,120 C890,80 940,56 980,56 C980,30 1020,20 1030,0 C1040,20 1080,30 1080,56 C1120,56 1170,80 1170,120 L1380,120 L1380,80 L1390,40 L1400,80 L1400,120 L1500,120 L1500,160 Z" style="fill:var(--accent)"/></svg>';

  const T = {
    id: 'sf-foto', name: 'Sabah buluşması (ortada fotoğraf)', size: { w: 1500, h: 2000 }, types: ['sbfoto'],
    render(s) {
      const px = titlePx(s.titleLines);
      const photo = s.photoUrl ? '<img src="' + e(s.photoUrl) + '" alt="">' : '<div class="sf-ph">' + I.iconSvg('kisiler') + '</div>';
      return '<div class="poster tpl-sf" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<p class="sf-merkez">' + P.merkez(s) + '</p>' +
        (s.silhouettes ? man + woman : '') +
        '<h1 class="sf-title" style="font-size:' + px + 'px">' + s.titleLines.map((l) => '<span>' + e(l) + '</span>').join('') + '</h1>' +
        '<div class="sf-day">' + e(s.dayUpper) + '</div>' +
        (s.banner ? '<div class="sf-banner"><span>' + e(s.banner) + '</span></div>' : '') +
        '<div class="sf-photo">' + photo + '</div>' +
        '<div class="sf-pill"><span class="sf-ic">' + I.iconSvg('takvim') + '</span><b>' + e(s.dateUpper) + '</b>' + (s.timeColon ? '<i></i><span class="sf-ic">' + I.iconSvg('saat') + '</span><b class="sf-t">' + e(s.timeColon) + '</b>' : '') + '</div>' +
        skyline + P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
