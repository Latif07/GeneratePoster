(function () {
  // Üç yeni şık bayram/kermes/etkinlik düzeni: Altın medalyon, Kemerli pencere, Gece ve hilal
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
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
  const root = (id, s) => '<div class="poster tpl-ev tpl-ev-' + id + ' ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">';
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });

  // 1) Altın medalyon: koyu zemin, içeriğin arkasında dev sekizgen yıldız rozeti
  const medalyon = {
    id: 'ev-medalyon', name: 'Altın medalyon', size: { w: 1500, h: 2000 }, types: TYPES,
    render(s) {
      const cx = 750, cy = 1260;
      const art = D.svg(
        starRing(cx, cy, 590, 470, 16, SW('sand', 3, .55)) +
        starRing(cx, cy, 500, 400, 16, SW('sand', 2, .35)) +
        circle(cx, cy, 380, V('primary-deep', .55)) + circle(cx, cy, 380, SW('sand', 4, .8)) + circle(cx, cy, 360, SW('sand', 1.5, .5)) +
        D.stars(11, 26, [0, 120, 1500, 800], [[150, 180, 1350, 760]]) + D.crescent(1300, 250, 62, V('sand')) + D.crescent(210, 330, 38, V('accent')));
      return root('medalyon', s) + art + head(s) + lower(s) + foot(s) + '</div>';
    }
  };

  // 2) Kemerli pencere: üstte gece manzaralı büyük kemer, altında açık zeminde yazı
  const pencere = {
    id: 'ev-pencere', name: 'Kemerli pencere', size: { w: 1500, h: 2000 }, types: TYPES,
    render(s) {
      const x0 = 190, x1 = 1310, top = 110, base = 720, mid = 750, R = (x1 - x0) / 2;
      const arch = 'M' + x0 + ',' + base + ' L' + x0 + ',' + (top + R) + ' A' + R + ',' + R + ' 0 0 1 ' + x1 + ',' + (top + R) + ' L' + x1 + ',' + base + ' Z';
      const sil = '<path d="M' + x0 + ',' + base + ' L' + x0 + ',720 L330,720 L330,660 L345,600 L360,660 L360,700 L520,700 C520,600 590,560 640,560 C640,520 690,500 700,470 C710,500 760,520 760,560 C810,560 880,600 880,700 L1030,700 L1030,640 L1045,570 L1060,640 L1060,720 L1170,720 L1170,700 L1310,700 L1310,' + base + ' Z" style="' + V('primary-deep', .9) + '"/>';
      const art = D.svg(
        '<defs><clipPath id="pw"><path d="' + arch + '"/></clipPath></defs>' +
        '<path d="' + arch + '" style="' + V('primary') + '"/>' +
        '<g clip-path="url(#pw)">' + starRing(mid, 400, 520, 440, 16, SW('sand', 2, .25)) + starRing(mid, 400, 380, 300, 16, SW('sand', 2, .2)) +
        D.stars(5, 30, [x0, top, x1, 560], [[0, 0, 0, 0]]) + D.crescent(mid + 120, 330, 118, V('sand')) + '<g transform="translate(0,-80)">' + sil + '</g></g>' +
        '<path d="M' + (x0 - 22) + ',' + base + ' L' + (x0 - 22) + ',' + (top + R) + ' A' + (R + 22) + ',' + (R + 22) + ' 0 0 1 ' + (x1 + 22) + ',' + (top + R) + ' L' + (x1 + 22) + ',' + base + '" style="' + SW('accent', 5) + '"/>' +
        '<rect x="120" y="' + base + '" width="1260" height="8" rx="4" style="' + V('accent') + '"/>');
      return root('pencere', s) + art + head(s) + lower(s) + foot(s) + '</div>';
    }
  };

  // 3) Gece ve hilal: sola yaslı editoryal düzen, arkada dev hilal
  const ay = {
    id: 'ev-ay', name: 'Gece ve hilal', size: { w: 1500, h: 2000 }, types: TYPES,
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
