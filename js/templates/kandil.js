(function () {
  // Kandil afişleri: Mahya (minareler arasında ışıkla yazı), Asma kandil (iki sütun), Hilal (sade tebrik/davet)
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const e = (isNode ? require('../format.js') : window.Poster.format).escapeHtml;
  const root = (id, s) => '<div class="poster tpl-kn tpl-' + id + (s.program.reduce((n, r) => n + r.text.length + 8, 0) + s.message.length > 210 ? ' long' : '') + '" style="' + P.rootStyle(s, 1500, 2000) + '">';
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });
  const merkez = (s) => '<p class="kn-merkez">' + P.merkez(s) + '</p>';
  const prog = (s) => (s.program.length ? '<ul class="kn-prog">' + s.program.map((r) => '<li>' + (r.time ? '<b>' + e(r.time) + '</b>' : '') + '<span>' + e(r.text) + '</span></li>').join('') + '</ul>' : '<p class="kn-greet">' + e(s.greeting) + '</p>');
  const when = (s) => '<div class="kn-when"><div><b>' + e(s.dateUpper) + '</b><span>' + e(s.night) + '</span>' + P.hijriHtml(s) + '</div>' + (s.timeColon ? '<i></i><strong>' + e(s.timeColon) + '</strong>' : '') + '</div>';
  const msg = (s) => (s.message ? '<p class="kn-msg">' + e(s.message) + '</p>' : '');
  const cta = (s) => (s.cta ? '<p class="kn-cta">' + e(s.cta) + '</p>' : '');
  const make = (id, name, render) => ({ id, name, size: { w: 1500, h: 2000 }, types: ['kandil'], render });

  const mahya = make('kn-mahya', 'Mahya (minareler arası ışıklı yazı)', (s) => {
    const u = P.uid(), m = A.mix, up = (x) => x.toLocaleUpperCase('tr'), sil = m('var(--primary-deep)', 42, '#050918'), lit = m('var(--accent)', 42, '#34508c');
    const cami = (id) => A.mosque(id, 750, 1180, .68, { tall: false, dark: sil, lit });
    const tower = '<g transform="translate(0,1182)">' + [150, 1350].map((x) => '<path d="' + A.minaret(x, 1012, 46, 3) + '" fill="url(#' + u + 't)"/>' + [0, 1, 2].map((q) => { const y = -(1012 - 46 * 4.2) + 46 * 1.9 + q * (1012 - 46 * 4.2) * .24; return A.glow(u + 'h' + x + q, x, y - 24, 120, 60, '#ffd98a', .6) + '<rect x="' + (x - 48) + '" y="' + (y - 29) + '" width="96" height="7" style="fill:#ffe6a8"/>'; }).join('')).join('') + '</g>';
    const art = A.svg('<rect width="1500" height="1200" fill="url(#' + u + 's)"/>' + A.clouds(u + 'n', [[420, 380, 700, 300], [1180, 640, 640, 260]], m('var(--primary)', 45, '#5f7ee0'), .32) + A.stars(130, 1500, 950, 23, '#fff3d4', [[240, 50, 1260, 760]]) +
      A.glow(u + 'a', 750, 470, 800, 470, '#ffcf7a', .42) + A.clouds(u + 'k', [[170, 930, 560, 80], [1330, 900, 560, 86], [750, 1110, 980, 110]], m('var(--accent)', 60, '#ffb98a'), .42) + A.skyline(1180, 1.1, m('var(--accent)', 30, '#3c3a68'), 808) +
      cami(u + 'm') + A.skyline(1184, .3, sil, 66) + tower + '<rect y="1180" width="1500" height="820" fill="url(#' + u + 'w)"/><svg x="0" y="1180" width="1500" height="260" viewBox="0 1180 1500 260">' + A.reflection(cami(u + 'r'), 1180, .28) + '</svg>' + A.glitter(750, 1180, 120, 1100, '#ffdc98', 12) +
      '<rect y="1215" width="1500" height="640" fill="url(#' + u + 'z)"/>' + A.mahya(up(s.first), 750, 276, 28, 34, 600) + A.mahya(up(s.second), 750, 566, 20, 28, 600),
      A.grad(u + 's', [[0, A.NIGHT], [.45, A.NIGHT_LOW], [.78, m('var(--accent)', 42, '#7a4a78')], [1, m('var(--accent)', 78, '#f08a50')]]) + A.grad(u + 't', [[0, m(lit, 70, sil)], [.4, sil], [1, m(sil, 70, '#000')]], 'x1="0" y1="0" x2="1" y2="0"') +
      A.grad(u + 'w', [[0, m('var(--accent)', 34, '#3c3a68')], [.16, sil], [1, sil]]) + A.grad(u + 'z', [[0, sil, 0], [.14, sil, .82], [1, sil, 1]]));
    return root('kn-mahya', s) + art + merkez(s) + '<div class="kn-body"><div class="kn-title"><h1>' + e(s.name) + '</h1><p class="script">' + e(s.phrase) + '</p></div>' + when(s) + prog(s) + msg(s) + cta(s) + '</div>' + foot(s) + '</div>';
  });

  const asma = make('kn-asma', 'Asma kandil (açık zemin, iki sütun)', (s) => {
    const u = P.uid(), m = A.mix, sil = m('var(--primary-deep)', 42, '#050918');
    // kâğıt kesiği gibi iç içe kemerler
    const arch = (x0, top, r) => 'M-40,-40 H' + (600) + ' V1900 H-40 Z M' + x0 + ',1900 V' + (top + r * 1.5) + ' C' + x0 + ',' + (top + r * .7) + ' ' + (280 - (280 - x0) * .42) + ',' + (top + r * .32) + ' 280,' + top + ' C' + (280 + (280 - x0) * .42) + ',' + (top + r * .32) + ' ' + (560 - x0) + ',' + (top + r * .7) + ' ' + (560 - x0) + ',' + (top + r * 1.5) + ' V1900 Z';
    const cut = (d, fill) => A.shadow(d, 46, .09) + '<path d="' + d + '" fill-rule="evenodd" style="fill:' + fill + '"/><path d="' + d + '" style="fill:none;stroke:var(--accent);stroke-opacity:.75;stroke-width:2.5"/>';
    const art = A.svg('<rect width="1500" height="2000" fill="url(#' + u + 'p)"/><rect x="560" width="70" height="2000" fill="url(#' + u + 'e)"/><svg x="0" y="0" width="560" height="1860" viewBox="0 0 560 1860"><rect width="560" height="1860" fill="url(#' + u + 's)"/>' + A.stars(70, 560, 1300, 5, '#fff3d4') +
      A.clouds(u + 'k', [[120, 1290, 320, 70], [460, 1340, 300, 76], [280, 1500, 420, 90]], m('var(--accent)', 50, '#ffb98a'), .5) + A.skyline(1700, .9, m('var(--accent)', 30, '#3c3a68'), 31) + A.mosque(u + 'm', 280, 1740, .5, { dark: sil, lit: m('var(--accent)', 42, '#34508c') }) + '<rect y="1736" width="560" height="130" style="fill:' + sil + '"/>' + A.glitter(280, 1740, 90, 360, '#ffdc98', 3) +
      cut(arch(74, 130, 330), m('var(--primary)', 62, '#14265e')) + cut(arch(44, 74, 350), m('var(--primary)', 80, '#0d1d4a')) + cut(arch(16, 22, 366), 'var(--primary-deep)') +
      A.lamp(u + 'x', 118, 300, .42, 0) + A.lamp(u + 'y', 442, 380, .42, 0) + A.lamp(u + 'l', 280, 590, 1.35, 0) + '</svg>' + A.glow(u + 'g', 560, 900, 620, 700, m('var(--accent)', 60, '#ffd98a'), .34),
      A.grad(u + 's', [[0, A.NIGHT], [.5, A.NIGHT_LOW], [.82, m('var(--accent)', 48, '#7a4a78')], [1, m('var(--accent)', 78, '#f08a50')]]) + A.rgrad(u + 'p', [[0, '#fffdf6'], [.6, 'var(--paper)'], [1, m('var(--sand)', 45, 'var(--paper)')]], 'cx=".62" cy=".3" r=".9"') + A.grad(u + 'e', [[0, '#000', .3], [.3, '#000', .1], [1, '#000', 0]], 'x1="0" y1="0" x2="1" y2="0"'));
    return root('kn-asma', s) + art + '<div class="kn-body">' + merkez(s) + '<div class="kn-title"><p class="script">' + e(s.phrase) + '</p><h1>' + e(s.first) + '<br>' + e(s.second) + '</h1></div>' + when(s) + prog(s) + msg(s) + cta(s) + '</div>' + foot(s) + '</div>';
  });

  const hilal = make('kn-hilal', 'Hilal (sade, tebrik için uygun)', (s) => {
    const u = P.uid(), m = A.mix, sil = m('var(--primary-deep)', 38, '#050918');
    const art = A.svg('<rect width="1500" height="2000" fill="url(#' + u + 's)"/>' + A.clouds(u + 'n', [[260, 420, 640, 320], [1300, 900, 640, 340]], m('var(--primary)', 50, '#5a78d8'), .34) + A.stars(170, 1500, 1150, 31, '#fff3d4', [[460, 50, 1040, 110], [480, 400, 1260, 940]]) +
      A.bigCrescent(u + 'c', 750, 680, 500) + A.lamp(u + 'l', 1215, 190, .6, 0) + A.lamp(u + 'x', 1375, 90, .36, 0) + A.clouds(u + 'k', [[150, 1080, 520, 96], [1360, 1120, 520, 100], [760, 1230, 960, 110]], m('var(--accent)', 30, '#8fa6e6'), .4) +
      A.skyline(1290, 1, m('var(--accent)', 20, '#39447f'), 99) + A.mosque(u + 'm', 750, 1292, .36, { dark: sil, lit: m('var(--accent)', 34, '#33508f') }) + A.skyline(1294, .26, sil, 52) + '<rect y="1290" width="1500" height="710" fill="url(#' + u + 'w)"/>' + A.glitter(750, 1290, 70, 900, '#ffdc98', 8),
      A.grad(u + 's', [[0, A.NIGHT], [.42, A.NIGHT_LOW], [.66, m('var(--accent)', 34, '#4a4a86')], [1, sil]]) + A.grad(u + 'w', [[0, m('var(--accent)', 16, sil)], [.12, sil], [1, sil]]));
    return root('kn-hilal', s) + art + merkez(s) + '<div class="kn-title"><p class="script">' + e(s.phrase) + '</p><h1>' + e(s.first) + '<br><em>' + e(s.second) + '</em></h1></div><div class="kn-body">' + when(s) + prog(s) + msg(s) + cta(s) + '</div>' + foot(s) + '</div>';
  });

  if (isNode) module.exports = { mahya, asma, hilal };
  else window.Poster.templates.push(mahya, asma, hilal);
})();
