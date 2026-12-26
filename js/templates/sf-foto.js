(function () {
  // Sabah buluşması afişi: iki satır başlık, gün hapı, altın şerit, ortada büyük fotoğraf, tarih/saat hapı, cami silüeti
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const I = isNode ? require('../icons.js') : window.Poster.icons;
  const e = F.escapeHtml;

  // Büyük harf serif başlık için yaklaşık genişlik (em)
  const em = (str) => Array.from(str).reduce((w, ch) => w + (/[Iİ.,:;'!| ]/.test(ch) ? 0.36 : /[WM]/.test(ch) ? 1.0 : 0.72), 0);
  const titlePx = (lines) => Math.max(48, Math.min(124, Math.floor(1180 / Math.max(1, ...lines.map(em)))));

  const man = '<svg class="sf-sil sf-sil-l" viewBox="0 0 190 270" aria-hidden="true"><g style="fill:var(--accent)"><circle cx="70" cy="36" r="26"/><path d="M36,86 Q70,64 104,86 L110,176 L96,178 L94,268 L48,268 L46,178 L32,176 Z"/><circle cx="152" cy="134" r="18"/><path d="M134,160 Q152,148 170,160 L172,222 L160,222 L160,268 L144,268 L144,222 L132,222 Z"/></g><path d="M106,150 L136,172" style="stroke:var(--accent);stroke-width:9;stroke-linecap:round;fill:none"/></svg>';
  const woman = '<svg class="sf-sil sf-sil-r" viewBox="0 0 190 270" aria-hidden="true"><g style="fill:var(--accent)"><path d="M120,16 C146,16 152,44 150,62 C158,78 162,110 160,150 L190,268 L50,268 L72,150 C70,110 74,78 90,62 C88,44 94,16 120,16 Z"/><circle cx="34" cy="136" r="17"/><path d="M12,162 L56,162 L72,268 L-4,268 Z"/></g><path d="M54,170 L84,160" style="stroke:var(--accent);stroke-width:9;stroke-linecap:round;fill:none"/></svg>';
  const T = {
    id: 'sf-foto', name: 'Sabah buluşması (ortada fotoğraf)', size: { w: 1500, h: 2000 }, types: ['sbfoto'],
    render(s) {
      const px = titlePx(s.titleLines);
      const photo = s.photoUrl ? '<img src="' + e(s.photoUrl) + '" alt="">' : '<div class="sf-ph">' + I.iconSvg('kisiler') + '</div>';
      const sub = [s.dayUpper, s.banner].filter(Boolean).join(' · ');
      return '<div class="poster tpl-sf' + (s.silhouettes ? ' has-sil' : '') + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<p class="sf-bismillah" dir="rtl" lang="ar">' + P.BISMILLAH + '</p><p class="sf-merkez">' + P.merkez(s) + '</p>' +
        (s.silhouettes ? man + woman : '') +
        '<h1 class="sf-title" style="font-size:' + px + 'px">' + s.titleLines.map((l) => '<span>' + e(l) + '</span>').join('') + '</h1>' +
        (sub ? '<div class="sf-sub"><span>' + e(sub) + '</span></div>' : '') +
        '<div class="sf-frame"></div><div class="sf-photo">' + photo + '</div>' +
        '<div class="sf-bar">' + (s.timeColon ? '<span class="lab">SAAT</span><span class="time">' + e(s.timeColon) + '</span><i></i>' : '') +
        '<div class="dt"><b>' + e(s.dateUpper) + '</b>' + P.hijriHtml(s) + '</div></div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
