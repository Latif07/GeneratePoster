(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;

  // 24×24 çizgi simgeler; renk CSS'ten (stroke:currentColor) gelir. Her kayıt: [Türkçe ad, iç SVG].
  const P = (d) => '<path d="' + d + '"/>';
  const C = (cx, cy, r) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
  const DEFS = {
    takvim: ['Takvim', P('M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z') + P('M3 10h18 M8 3v4 M16 3v4') + C(8, 14, 0.6) + C(12, 14, 0.6) + C(16, 14, 0.6)],
    saat: ['Saat', C(12, 12, 9) + P('M12 7v5l3.5 2')],
    konum: ['Konum', P('M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z') + C(12, 9.5, 2.5)],
    telefon: ['Telefon', P('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z') + P('M14 3.5a6.5 6.5 0 0 1 6.5 6.5')],
    eposta: ['E-posta', P('M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z') + P('M3.5 7.5L12 13.5l8.5-6')],
    web: ['Web sitesi', C(12, 12, 9) + '<ellipse cx="12" cy="12" rx="4" ry="9"/>' + P('M3 12h18')],
    mikrofon: ['Mikrofon', '<rect x="9" y="3" width="6" height="11" rx="3"/>' + P('M5 11a7 7 0 0 0 14 0 M12 18v3 M9 21h6')],
    kisiler: ['Kişiler', C(9, 8, 3.2) + P('M3 20a6 6 0 0 1 12 0') + C(17, 9, 2.5) + P('M16.5 14.2A5 5 0 0 1 21 19')],
    kitap: ['Kitap', P('M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5z') + P('M12 6v13.5')],
    kuran: ['Kur\'an', P('M7 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z') + P('M5 18h14') + P('M13.4 8.6a3 3 0 1 0 0 5.2 3.4 3.4 0 0 1 0-5.2z')],
    yemek: ['Yemek', P('M6 3v6a2.5 2.5 0 0 0 5 0V3 M8.5 3v18') + P('M17 3c-2.2 1.8-3 4.5-3 8h3v10')],
    cay: ['Çay', P('M6.5 4.5h11l-1 9a4.5 4.5 0 0 1-9 0l-1-9z') + P('M5 20h14 M12 18v2 M7 8h10')],
    tatli: ['Tatlı', P('M6 11a6 5 0 0 1 12 0') + P('M7 11l1.5 9h7L17 11') + P('M10 11l.7 9 M14 11l-.7 9') + C(12, 4.6, 1.3)],
    cocuk: ['Çocuk', C(12, 12, 8.5) + C(9, 11, 0.7) + C(15, 11, 0.7) + P('M9 15c1.5 1.5 4.5 1.5 6 0') + P('M12 3.5c0-1.6 1.6-2.2 2.8-1.6')],
    top: ['Top', C(12, 12, 9) + P('M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4L12 8z') + P('M12 8V3 M15.5 10.5l5-1.5 M14.2 14.5l3 4 M9.8 14.5l-3 4 M8.5 10.5l-5-1.5')],
    mangal: ['Mangal', P('M4 10h16') + P('M5 10a7 7 0 0 0 14 0') + P('M8 17l-2 4 M16 17l2 4') + P('M9 6c0-1.5 1.5-1.5 1.5-3 M14 6c0-1.5 1.5-1.5 1.5-3')],
    kalp: ['Kalp', P('M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z')],
    yildiz: ['Yıldız', P('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z')],
    hilal: ['Hilal', P('M16 4a8.5 8.5 0 1 0 4 14.5A7 7 0 0 1 16 4z')],
    cami: ['Cami', P('M6 20v-5a6 6 0 0 1 12 0v5') + P('M12 9V6 M2.5 20h19') + P('M3.5 20V10 M3.5 10l1-2 1 2 M20.5 20V10 M20.5 10l-1-2-1 2') + P('M10.5 20v-3a1.5 1.5 0 0 1 3 0v3')],
    hediye: ['Hediye', P('M4 10h16v10H4z') + P('M3 7h18v3H3z') + P('M12 7v13') + P('M12 7c-2-4-6-3-4 0 M12 7c2-4 6-3 4 0')],
    muzik: ['Müzik', P('M9 18V6l10-2v12') + C(6.5, 18, 2.5) + C(16.5, 16, 2.5)]
  };

  const ICON_IDS = Object.keys(DEFS);
  const ICON_LABELS = {};
  ICON_IDS.forEach((id) => { ICON_LABELS[id] = DEFS[id][0]; });

  // Çizgi simge: renk üst elemandan (color) gelir. Bilinmeyen kimlik -> ''.
  function iconSvg(id, cls) {
    const d = DEFS[id];
    if (!d || !Object.prototype.hasOwnProperty.call(DEFS, id)) return '';
    return '<svg class="ic' + (cls ? ' ' + F.escapeHtml(cls) : '') + '" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round">' + d[1] + '</svg>';
  }

  const api = { ICON_IDS, ICON_LABELS, iconSvg };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).icons = api;
})();
