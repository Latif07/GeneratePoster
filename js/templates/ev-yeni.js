(function () {
  // Üç yeni şık bayram/kermes/etkinlik düzeni: Altın medalyon, Kemerli pencere, Gece ve hilal
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;
  const TYPES = ['bayram', 'bayramlasma', 'kermes', 'etkinlik'];
  const f = (n) => Math.round(n * 10) / 10;
  const SW = (name, w, op) => 'fill:none;stroke:var(--' + name + ');stroke-width:' + w + (op ? ';stroke-opacity:' + op : '');
  const V = (name, op) => 'fill:var(--' + name + ')' + (op ? ';fill-opacity:' + op : '');

  // n köşeli yıldız halkası (dış r, iç r)
  function starRing(cx, cy, R, r, n, style) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; pts.push(f(cx + rr * Math.cos(a)) + ',' + f(cy + rr * Math.sin(a))); }
    return '<polygon points="' + pts.join(' ') + '" style="' + style + '"/>';
  }
  const circle = (cx, cy, r, style) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" style="' + style + '"/>';

  const head = (s) => '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>';
  const lower = (s) => '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>';
  const root = (id, s) => '<div class="poster tpl-ev tpl-ev-' + id + ' ' + EV.density(s) + (/d2/.test(EV.density(s)) ? '' : s.slots.length === 1 ? ' tek' : ' tek cok') + '" style="' + P.rootStyle(s, 1500, 2000) + '">';
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });

  // 1) Altın medalyon: koyu zemin, içeriğin arkasında dev sekizgen yıldız rozeti
  const medalyon = {
    id: 'ev-medalyon', name: 'Altın medalyon', size: { w: 1500, h: 2000 }, types: TYPES,
    render(s) {
      const u = P.uid(), wide = /d2/.test(EV.density(s)), cx = 750, cy = 1260, gold = (w, op) => 'fill:none;stroke:url(#' + u + 'd);stroke-width:' + w + ';stroke-opacity:' + op;
      const pts = Array.from({ length: 32 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 16, r = i % 2 ? 490 : 590; return f(cx + r * Math.cos(a)) + ',' + f(cy + r * Math.sin(a)); }).join(' L');
      const art = A.svg(S.night(u, 2000, 150, [[170, 170, 1330, 720], [150, 660, 1350, 1860]]) + S.rectG(0, 0, 1500, 2000, u + 'v') + A.glow(u + 'g', cx, cy, 900, 900, A.mix('var(--accent)', 75, '#ffd98a'), .5) + A.shadow(wide ? 'M96,836 H1404 V1802 H96 Z' : 'M' + pts + ' Z', 60, .1) +
        (wide ? '<rect x="96" y="836" width="1308" height="966" rx="60" fill="url(#' + u + 'f)" style="stroke:url(#' + u + 'd);stroke-width:9"/><rect x="118" y="858" width="1264" height="922" rx="44" style="' + gold(2.5, .7) + '"/>' : '<path d="M' + pts + ' Z" fill="url(#' + u + 'f)" style="stroke:url(#' + u + 'd);stroke-width:9"/>' + starRing(cx, cy, 555, 462, 16, gold(2.5, .7)) + circle(cx, cy, 436, 'fill:#000;fill-opacity:.22') + '<circle cx="' + cx + '" cy="' + cy + '" r="426" fill="url(#' + u + 'e)" style="stroke:url(#' + u + 'd);stroke-width:12"/>' + circle(cx, cy, 404, gold(2, .8)) +
        Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return D.star8(f(cx + 476 * Math.cos(a)), f(cy + 476 * Math.sin(a)), 13, 'fill:url(#' + u + 'd)'); }).join('')) + A.lamp(u + 'x', 96, 150, .46, 0) + A.lamp(u + 'y', 1404, 150, .46, 0),
        A.gold(u + 'd') + A.grad(u + 'v', [[0, S.DEEP, .1], [.5, S.DEEP, .55], [1, S.DEEP, 1]]) + A.rgrad(u + 'f', [[0, 'var(--primary)'], [1, S.DEEP]]) + A.rgrad(u + 'e', [[0, A.mix('var(--primary)', 84, '#fff')], [.6, 'var(--primary)'], [1, S.DEEP]], 'cx=".5" cy=".35" r=".8"'));
      return root('medalyon', s) + art + head(s) + lower(s) + foot(s) + '</div>';
    }
  };

  // 2) Kemerli pencere: üstte gece manzaralı büyük kemer, altında açık zeminde yazı
  const pencere = {
    id: 'ev-pencere', name: 'Kemerli pencere', size: { w: 1500, h: 2000 }, types: TYPES,
    render(s) {
      // iç içe kâğıt kemerler; en içte gece, hilal ve cami
      const u = P.uid(), base = 728, arch = (q) => 'M' + (150 + q) + ',' + base + ' V' + (470 + q * .2) + ' C' + (150 + q) + ',' + (270 + q * .6) + ' ' + (430 + q * .5) + ',' + (150 + q * .9) + ' 750,' + (44 + q) + ' C' + (1070 - q * .5) + ',' + (150 + q * .9) + ' ' + (1350 - q) + ',' + (270 + q * .6) + ' ' + (1350 - q) + ',' + (470 + q * .2) + ' V' + base + ' Z';
      const layer = (q, fill) => A.shadow(arch(q), 40, .09) + '<path d="' + arch(q) + '" style="fill:' + fill + '"/><path d="' + arch(q) + '" style="fill:none;stroke:url(#' + u + 'd);stroke-width:4"/>';
      const art = A.svg(S.paper(u + 'a') + '<svg x="0" y="0" width="1500" height="' + base + '" viewBox="0 0 1500 ' + base + '">' + layer(0, 'var(--primary-deep)') + layer(38, 'var(--primary)') + layer(76, A.mix('var(--primary)', 76, '#fff')) + '<g clip-path="url(#' + u + 'q)">' + S.night(u, base, 90) + A.bigCrescent(u + 'c', 750, 350, 190) + S.place(u, s.type, 750, base - 6, s.type === 'kermes' ? .5 : .52, 'night') + '</g>' + A.shadow(arch(114), 30, .1) + '<path d="' + arch(114) + '" style="fill:none;stroke:url(#' + u + 'd);stroke-width:6"/>' + A.lamp(u + 'x', 372, 340, .3, 200) + A.lamp(u + 'y', 1128, 340, .3, 200) + '</svg>' +
        A.lamp(u + 'z', 74, 130, .36, 0) + A.lamp(u + 'w', 1426, 130, .36, 0) + '<rect x="110" y="' + (base + 6) + '" width="1280" height="14" rx="4" style="fill:#000;fill-opacity:.14"/><rect x="104" y="' + (base - 4) + '" width="1292" height="15" rx="4" fill="url(#' + u + 'd)"/>',
        '<clipPath id="' + u + 'q"><path d="' + arch(114) + '"/></clipPath>' + A.gold(u + 'd', 'x1="0" y1="0" x2="1" y2="0"'));
      return root('pencere', s) + art + head(s) + lower(s) + foot(s) + '</div>';
    }
  };

  // 3) Gece ve hilal: sola yaslı editoryal düzen, arkada dev hilal
  const ay = {
    id: 'ev-ay', hidden: true, name: 'Gece ve hilal', size: { w: 1500, h: 2000 }, types: TYPES,
    render(s) {
      const art = D.svg(
        D.crescent(1140, 1200, 600, V('sand', .2)) +
        starRing(1210, 330, 70, 28, 8, V('accent', .9)) + starRing(1030, 500, 34, 14, 8, V('sand', .8)) + starRing(1350, 560, 24, 10, 8, V('sand', .7)) +
        D.stars(3, 30, [700, 120, 1500, 700], [[0, 0, 0, 0]]) +
        '<rect x="110" y="300" width="8" height="1400" rx="4" style="' + V('accent') + '"/>');
      return root('ay', s) + art + head(s) + lower(s) + foot(s) + '</div>';
    }
  };

  const all = [medalyon, pencere, ay];
  if (isNode) module.exports = { medalyon, pencere, ay, all };
  else all.forEach((t) => window.Poster.templates.push(t));
})();
