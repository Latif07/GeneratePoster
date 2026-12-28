(function () {
  // Three ornamented layouts: Çini mihrap (morning prayer), Çini pano (bayram and events), Çarşı tentesi (bazaar).
  // Inline SVG only; every colour comes from the theme variables, no ids and no masks.
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;
  const e = (isNode ? require('../format.js') : window.Poster.format).escapeHtml;
  const f = (n) => Math.round(n * 10) / 10;
  const V = (name, op) => 'fill:var(--' + name + ')' + (op ? ';fill-opacity:' + op : '');
  const S = (name, w, op) => 'fill:none;stroke:var(--' + name + ');stroke-width:' + w + (op ? ';stroke-opacity:' + op : '');
  const circle = (x, y, r, style) => '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" style="' + style + '"/>';
  const rect = (x, y, w, h, style, rx) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' style="' + style + '"/>';
  const path = (d, style) => '<path d="' + d + '" style="' + style + '"/>';
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });

  // ---- 1) Çini mihrap ----
  // Pointed arch from x0 to x1: apex at `top`, straight sides from `spring` down to `base`.
  function mihrabPath(x0, x1, top, spring, base) {
    const m = (x0 + x1) / 2, h = spring - top;
    return 'M' + x0 + ',' + base + ' L' + x0 + ',' + spring + ' C' + x0 + ',' + f(spring - h * .55) + ' ' + f(x0 + (m - x0) * .55) + ',' + f(top + h * .22) + ' ' + m + ',' + top +
      ' C' + f(x1 - (m - x0) * .55) + ',' + f(top + h * .22) + ' ' + x1 + ',' + f(spring - h * .55) + ' ' + x1 + ',' + spring + ' L' + x1 + ',' + base + ' Z';
  }
  function mihrabArt() {
    let s = '';
    // a calm, mirrored constellation above the arch
    [[330, 58, 13], [440, 36, 8], [560, 56, 10], [650, 30, 6], [60, 420, 11], [48, 560, 7], [66, 660, 13], [96, 330, 6]].forEach(([x, y, r], i) => {
      s += D.star8(x, y, r, V(i % 2 ? 'accent' : 'sand')) + D.star8(1500 - x, y, r, V(i % 2 ? 'accent' : 'sand'));
    });
    s += D.crescent(750, 34, 22, V('sand'));
    // spandrel rosettes
    [[175, 215], [1325, 215]].forEach(([x, y]) => { s += circle(x, y, 104, S('sand', 2, .55)) + circle(x, y, 84, S('sand', 1.5, .4)) + D.star8(x, y, 72, S('sand', 3)) + D.star8(x, y, 40, V('accent')) + circle(x, y, 14, V('sand')); });
    s += path(mihrabPath(78, 1422, 62, 690, 1853), S('sand', 3, .8));
    s += path(mihrabPath(108, 1392, 106, 700, 1853), V('paper') + ';stroke:var(--accent);stroke-width:12');
    s += path(mihrabPath(134, 1366, 142, 710, 1853), S('primary', 3));
    s += path(mihrabPath(150, 1350, 164, 716, 1853), S('accent', 2, .8));
    // tile columns beside the arch
    for (let y = 760; y < 1830; y += 74) [43, 1457].forEach((x) => { s += D.star8(x, y, 25, S('sand', 2.5, .85)) + circle(x, y, 7, V('accent')); });
    // hanging oil lamp
    s += '<line x1="750" y1="164" x2="750" y2="222" style="' + S('accent', 4) + '"/>' + circle(750, 224, 9, V('accent'));
    s += path('M750,230 L716,262 M750,230 L784,262', S('accent', 3));
    s += path('M712,262 L788,262 L774,282 C812,300 808,348 772,362 L780,376 L720,376 L728,362 C692,348 688,300 726,282 Z', V('primary') + ';stroke:var(--accent);stroke-width:4');
    s += path('M703,318 L797,318', S('accent', 3)) + D.star8(750, 318, 17, V('sand')) + circle(750, 392, 8, V('accent'));
    s += path('M330,1800 L690,1800 M810,1800 L1170,1800', S('accent', 3)) + D.star8(750, 1800, 30, S('primary', 3)) + D.star8(750, 1800, 15, V('accent'));
    [306, 1194].forEach((x) => { s += D.star8(x, 1800, 11, V('accent')); });
    return D.svg(s);
  }

  const guest = (s) => (s.guestName || s.guestPhotoUrl ? '<div class="mh-guest">' + (s.guestPhotoUrl ? '<img src="' + e(s.guestPhotoUrl) + '" alt="">' : '') + (s.guestName ? '<div><small>ÖZEL KONUĞUMUZ</small><b>' + e(s.guestName) + '</b></div>' : '') + '</div>' : '');

  const mihrap = {
    id: 'sb-mihrap', name: 'Çini mihrap (kandilli kemer)', size: { w: 1500, h: 2000 }, guest: true, maxItems: 1,
    render(s) {
      const item = s.items[0];
      return '<div class="poster tpl-mh" style="' + P.rootStyle(s, 1500, 2000) + '">' + mihrabArt() +
        '<div class="head"><p class="bismillah" dir="rtl" lang="ar">' + P.BISMILLAH + '</p><p class="merkez">' + P.merkez(s) + '</p>' +
        '<h1 class="title">Sabah Namazı</h1><p class="script">Buluşması</p></div>' +
        '<div class="lower"><div class="mh-when"><div class="mh-day"><b>' + e(s.dayUpper) + '</b><span>' + e(s.dateUpper) + '</span>' + P.hijriHtml(s) + '</div>' +
        '<div class="mh-time"><small>SAAT</small><b>' + e(s.timeDot) + '</b></div></div>' +
        '<div class="mh-rule">NAMAZ <i></i> ZİKİR <i></i> DUA <i></i> İKRAM</div>' + guest(s) + P.hadisBlock(item) + '</div>' + foot(s) + '</div>';
    }
  };

  // ---- 2) Çini pano ----
  function tile(x, y, i) {
    const h = 45;
    return rect(x - h, y - h, 90, 90, V(i % 2 ? 'primary' : 'primary-deep') + ';stroke:var(--sand);stroke-width:2') +
      D.star8(x, y, 37, V('paper')) + D.star8(x, y, 26, V(i % 2 ? 'accent' : 'primary')) + circle(x, y, 11, V('sand')) +
      [[-h, -h], [h, -h], [-h, h], [h, h]].map(([dx, dy]) => circle(x + dx * .72, y + dy * .72, 6, V('accent'))).join('');
  }
  function panoArt() {
    let s = '';
    // 17 whole tiles across, 21 rows down to the banner; neighbours overlap by a couple of pixels
    const cx = (c) => f(45 + c * 88.125), cy = (r) => f(45 + r * 88.15);
    for (let c = 0; c < 17; c++) s += tile(cx(c), cy(0), c) + tile(cx(c), cy(20), c);
    for (let r = 1; r < 20; r++) s += tile(cx(0), cy(r), r) + tile(cx(16), cy(r), r);
    s += rect(96, 96, 1308, 1666, V('paper') + ';stroke:var(--accent);stroke-width:10', 6);
    s += rect(114, 114, 1272, 1630, S('primary', 3), 4) + rect(126, 126, 1248, 1606, S('accent', 1.5, .7), 2);
    // carved crest at the top of the panel
    const crest = 'M128,128 L1372,128 L1372,176 C1310,176 1300,238 1226,238 C1180,238 1176,206 1130,206 C1070,206 1080,262 1000,262 C940,262 930,222 880,222 C820,222 810,286 750,306 C690,286 680,222 620,222 C570,222 560,262 500,262 C420,262 430,206 370,206 C324,206 320,238 274,238 C200,238 190,176 128,176 Z';
    s += path(crest, V('primary') + ';stroke:var(--accent);stroke-width:5');
    s += D.star8(750, 205, 46, V('sand')) + D.star8(750, 205, 24, V('primary-deep')) + circle(750, 205, 9, V('accent'));
    s += D.crescent(520, 186, 30, V('sand')) + D.crescent(1000, 186, 30, V('sand'));
    [[300, 172], [1200, 172], [640, 172], [860, 172]].forEach(([x, y]) => { s += D.star8(x, y, 17, V('accent')); });
    // corner fans
    [[128, 1730, 1, -1], [1372, 1730, -1, -1]].forEach(([x, y, dx, dy]) => {
      [120, 92, 62].forEach((r, k) => { s += path('M' + (x + dx * r) + ',' + y + ' A' + r + ',' + r + ' 0 0 ' + (dx * dy > 0 ? 1 : 0) + ' ' + x + ',' + (y + dy * r), S(k === 1 ? 'primary' : 'accent', 3, .75)); });
      s += D.star8(x + dx * 30, y + dy * 30, 18, V('accent'));
    });
    return D.svg(s);
  }

  const pano = {
    id: 'ev-pano', name: 'Çini pano', size: { w: 1500, h: 2000 }, types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      return '<div class="poster tpl-ev tpl-ev-pano ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' + panoArt() +
        '<div class="col"><div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div><div class="sep"><i></i><b></b><i></i></div>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div></div>' + foot(s) + '</div>';
    }
  };

  // ---- 3) Çarşı tentesi ----
  function carsiArt() {
    let s = '';
    // bunting string with small flags, then the striped awning above it
    const cols = ['primary', 'accent', 'bronze'];
    for (let i = 0; i < 20; i++) {
      const x = 37.5 + i * 75, y = 262 + Math.sin((i % 5 + .5) / 5 * Math.PI) * 34;
      s += path('M' + f(x - 26) + ',' + f(y) + ' L' + f(x + 26) + ',' + f(y) + ' L' + f(x) + ',' + f(y + 54) + ' Z', V(cols[i % 3]));
    }
    let wire = 'M0,262';
    for (let i = 0; i < 4; i++) wire += ' Q' + f(i * 375 + 187.5) + ',330 ' + (i + 1) * 375 + ',262';
    s += path(wire, S('ink-soft', 3));
    for (let i = 0; i < 12; i++) {
      const x = i * 125, red = i % 2 === 0;
      s += rect(x, 0, 125, 178, V(red ? 'primary' : 'sand'));
      s += path('M' + x + ',176 a62.5,62.5 0 0 0 125,0 Z', V(red ? 'primary' : 'sand'));
      s += path('M' + (x + 16) + ',180 a46.5,46.5 0 0 0 93,0', S(red ? 'sand' : 'primary', 3, .8));
    }
    s += rect(0, 0, 1500, 30, V('primary-deep')) + rect(0, 30, 1500, 10, V('accent'));
    // poles and a low wooden counter above the banner
    [34, 1448].forEach((x) => { s += rect(x, 236, 18, 1617, V('bronze'), 9); });
    s += rect(0, 1790, 1500, 63, V('bronze')) + rect(0, 1790, 1500, 12, V('primary-deep'));
    for (let x = 75; x < 1500; x += 150) s += rect(x, 1802, 4, 51, V('primary-deep', .45));
    for (let x = 25; x < 1500; x += 50) s += path('M' + (x - 25) + ',1802 a25,20 0 0 0 50,0 Z', V('accent'));
    return D.svg(s);
  }

  const carsi = {
    id: 'ev-carsi', name: 'Çarşı tentesi', size: { w: 1500, h: 2000 }, types: ['kermes', 'etkinlik'],
    render(s) {
      return '<div class="poster tpl-ev tpl-ev-carsi ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' + carsiArt() +
        '<div class="col"><div class="head">' + EV.bismillah(s) + '<div class="sign">' + EV.titleBlock(s) + '</div>' + EV.datePill(s) + '</div>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div></div>' + foot(s) + '</div>';
    }
  };

  const all = [mihrap, pano, carsi];
  if (isNode) module.exports = { mihrap, pano, carsi, all };
  else all.forEach((t) => window.Poster.templates.push(t));
})();
