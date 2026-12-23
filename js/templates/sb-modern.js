(function () {
  // Sabah namazı için iki modern düzen: Gece rozeti (koyu) ve Şafak (gün doğumu + cami silüeti)
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const e = (isNode ? require('../format.js') : window.Poster.format).escapeHtml;
  const rootS = (id, s) => '<div class="poster tpl-sb tpl-sb-' + id + '" style="' + P.rootStyle(s, 1500, 2000) + '">';
  const dateLine = (s) => '<div class="sb-date"><b>' + e(s.dayUpper) + '</b><i></i><span>' + e(s.dateUpper) + '</span>' + P.hijriHtml(s) + '</div>';
  const guest = (s) => (s.guestName || s.guestPhotoUrl ? '<div class="sb-guest">' + (s.guestPhotoUrl ? '<img src="' + e(s.guestPhotoUrl) + '" alt="">' : '') + (s.guestName ? '<div><small>ÖZEL KONUĞUMUZ</small><b>' + e(s.guestName) + '</b></div>' : '') + '</div>' : '');
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });
  const rule = '<div class="sb-rule">NAMAZ <i></i> ZİKİR <i></i> DUA <i></i> İKRAM</div>';

  const gece = {
    id: 'sb-gece', name: 'Gece rozeti (koyu, büyük saat)', size: { w: 1500, h: 2000 }, guest: true, maxItems: 1,
    render(s) {
      return rootS('gece', s) + P.rosette(1500, 2000, 750, 1000, 520) +
        '<div class="sb-head"><p class="bismillah" dir="rtl" lang="ar">' + P.BISMILLAH + '</p><p class="merkez">' + P.merkez(s) + '</p>' +
        '<h1 class="title">Sabah Namazı</h1><p class="script">Buluşması</p></div>' +
        '<div class="sb-mid"><small>SAAT</small><b class="sb-time">' + e(s.timeDot) + '</b>' + dateLine(s) + '</div>' +
        '<div class="sb-low">' + rule + guest(s) + (s.items[0] ? '<div class="sb-card">' + P.hadisBlock(s.items[0]) + '</div>' : '') + '</div>' + foot(s) + '</div>';
    }
  };

  const safak = {
    id: 'sb-safak', name: 'Şafak (gün doğumu, cami silüeti)', size: { w: 1500, h: 2000 }, guest: true, maxItems: 1,
    render(s) {
      const sky = '<svg class="sb-sky" viewBox="0 0 1500 1000" aria-hidden="true">' +
        '<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--paper)"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:.45"/></linearGradient></defs>' +
        '<rect width="1500" height="1000" fill="url(#sbg)"/><circle cx="750" cy="760" r="300" style="fill:var(--accent);fill-opacity:.9"/><circle cx="750" cy="760" r="400" style="fill:none;stroke:var(--accent);stroke-opacity:.35;stroke-width:3"/><circle cx="750" cy="760" r="500" style="fill:none;stroke:var(--accent);stroke-opacity:.2;stroke-width:3"/>' +
        '<path d="M0,1000 L0,850 L170,850 L170,780 L185,700 L200,780 L200,850 L420,850 C420,760 500,700 560,700 C560,650 620,620 640,570 L650,540 L660,570 C680,620 740,650 740,700 C800,700 880,760 880,850 L1080,850 L1080,820 C1080,760 1160,740 1200,740 C1240,740 1320,760 1320,820 L1320,850 L1380,850 L1380,760 L1395,680 L1410,760 L1410,850 L1500,850 L1500,1000 Z" style="fill:var(--primary)"/></svg>';
      return rootS('safak', s) + sky +
        '<div class="sb-head"><p class="merkez">' + P.merkez(s) + '</p><h1 class="title">Sabah Namazı</h1><p class="script">Buluşması</p></div>' +
        '<div class="sb-mid"><small>SAAT</small><b class="sb-time">' + e(s.timeDot) + '</b>' + dateLine(s) + '</div>' +
        '<div class="sb-low">' + rule + guest(s) + (s.items[0] ? '<div class="sb-card">' + P.hadisBlock(s.items[0]) + '</div>' : '') + '</div>' + foot(s) + '</div>';
    }
  };

  if (isNode) module.exports = { gece, safak };
  else { window.Poster.templates.push(gece); window.Poster.templates.push(safak); }
})();
