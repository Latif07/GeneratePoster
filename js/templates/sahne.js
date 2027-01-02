(function () {
  // Ortak sahne çizimleri: Osmanlı camisi, gökyüzü, asma kandil, mahya ışıkları. Renkler tema değişkenlerinden gelir.
  const f = (n) => Math.round(n * 10) / 10;

  // Ucu sivri kubbe: (cx, y) tabanı, r yarıçap, h yükseklik
  const dome = (cx, y, r, h) => 'M' + f(cx - r) + ',' + y + ' C' + f(cx - r) + ',' + f(y - h * .62) + ' ' + f(cx - r * .5) + ',' + f(y - h * .93) + ' ' + cx + ',' + f(y - h) +
    ' C' + f(cx + r * .5) + ',' + f(y - h * .93) + ' ' + f(cx + r) + ',' + f(y - h * .62) + ' ' + f(cx + r) + ',' + y + ' Z';
  const box = (x, y, w, h) => 'M' + f(x) + ',' + f(y) + ' h' + f(w) + ' v' + f(h) + ' h' + f(-w) + ' Z';
  // Âlem: ince direk, küre ve küçük hilal
  const alem = (x, y, k) => box(x - 1.5 * k, y - 44 * k, 3 * k, 46 * k) + 'M' + f(x - 6 * k) + ',' + f(y - 16 * k) + ' a' + 6 * k + ',' + 6 * k + ' 0 1 0 ' + 12 * k + ',0 a' + 6 * k + ',' + 6 * k + ' 0 1 0 ' + -12 * k + ',0 Z' +
    'M' + f(x - 8 * k) + ',' + f(y - 62 * k) + ' A' + 11 * k + ',' + 11 * k + ' 0 1 0 ' + f(x + 8 * k) + ',' + f(y - 62 * k) + ' A' + 9 * k + ',' + 9 * k + ' 0 0 1 ' + f(x - 8 * k) + ',' + f(y - 62 * k) + ' Z';

  // Minare: taban y=0, yükseklik h, şerefe sayısı n
  function minaret(x, h, w, n) {
    const body = h - w * 4.2, top = -body;
    let d = box(x - w * .8, -h * .3, w * 1.6, h * .3) + 'M' + f(x - w * .8) + ',' + f(-h * .3) + ' L' + f(x - w / 2) + ',' + f(-h * .3 - w) + ' h' + w + ' L' + f(x + w * .8) + ',' + f(-h * .3) + ' Z' + box(x - w / 2, top, w, body);
    for (let i = 0; i < n; i++) {
      const y = top + w * 1.9 + i * body * .24;
      d += box(x - w * 1.05, y - w * .55, w * 2.1, w * .5) + 'M' + f(x - w * 1.05) + ',' + f(y) + ' h' + f(w * 2.1) + ' L' + f(x + w / 2) + ',' + f(y + w * .9) + ' h' + -w + ' Z';
    }
    d += 'M' + f(x - w * .66) + ',' + f(top) + ' h' + f(w * 1.32) + ' L' + x + ',' + f(-h) + ' Z' + alem(x, -h + 4, .55);
    return d;
  }
  const win = (x, y, w, h) => 'M' + f(x - w / 2) + ',' + y + ' v' + f(-h * .6) + ' Q' + f(x - w / 2) + ',' + f(y - h * .9) + ' ' + x + ',' + f(y - h) + ' Q' + f(x + w / 2) + ',' + f(y - h * .9) + ' ' + f(x + w / 2) + ',' + f(y - h * .6) + ' v' + f(h * .6) + ' Z';

  // ---- Işık ve hacim ----
  const mix = (a, n, b) => 'color-mix(in srgb, ' + a + ' ' + n + '%, ' + b + ')';
  const NIGHT = mix('var(--primary-deep)', 34, '#070c26'), NIGHT_LOW = mix('var(--primary)', 48, '#1d2f6e');
  const stopsOf = (stops) => stops.map(([o, c, op]) => '<stop offset="' + o + '" style="stop-color:' + c + (op == null ? '' : ';stop-opacity:' + op) + '"/>').join('');
  const grad = (id, stops, dir) => '<linearGradient id="' + id + '" ' + (dir || 'x1="0" y1="0" x2="0" y2="1"') + '>' + stopsOf(stops) + '</linearGradient>';
  const rgrad = (id, stops, at) => '<radialGradient id="' + id + '" ' + (at || '') + '>' + stopsOf(stops) + '</radialGradient>';
  // Yumuşak ışık halesi (bulanıklık filtresi yerine radyal geçiş)
  const glow = (id, cx, cy, rx, ry, color, op) => '<defs>' + rgrad(id, [[0, color, op], [.35, color, op * .55], [.7, color, op * .14], [1, color, 0]]) + '</defs><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (ry || rx) + '" fill="url(#' + id + ')"/>';
  // Yumuşak gölge: üst üste saydam çizgiler
  const shadow = (d, size, op) => [1, .72, .48, .26].map((k) => '<path d="' + d + '" style="fill:none;stroke:#000;stroke-opacity:' + (op || .07) + ';stroke-linejoin:round;stroke-width:' + f(size * k) + '"/>').join('');
  // Metalik altın geçişi
  const gold = (id, dir) => grad(id, [[0, mix('var(--accent)', 35, '#fff6d8')], [.3, 'var(--accent)'], [.52, mix('var(--accent)', 62, '#5a3506')], [.7, 'var(--accent)'], [1, mix('var(--accent)', 48, '#fff1c4')]], dir || 'x1="0" y1="0" x2="1" y2="1"');

  // Güneş huzmeleri: (cx, cy) kaynağından açılan, dışa doğru sönen ışınlar
  function beams(id, cx, cy, r, n, op, a0, a1) {
    let d = '';
    for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * (i + .5) / n) * Math.PI / 180, w = (i % 3 ? .018 : .038) * (1 + i % 2); d += 'M' + cx + ',' + cy + ' L' + f(cx + r * Math.cos(a - w)) + ',' + f(cy + r * Math.sin(a - w)) + ' L' + f(cx + r * Math.cos(a + w)) + ',' + f(cy + r * Math.sin(a + w)) + ' Z'; }
    return '<defs>' + rgrad(id, [[.15, '#fff', op], [.55, '#fff', op * .4], [1, '#fff', 0]], 'gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + r + '"') + '</defs><path d="' + d + '" fill="url(#' + id + ')"/>';
  }
  // Sis ve bulut şeritleri
  function clouds(id, list, color, op) {
    return '<defs>' + rgrad(id, [[0, color, op], [.5, color, op * .5], [1, color, 0]]) + '</defs>' + list.map(([x, y, w, h]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + w + '" ry="' + h + '" fill="url(#' + id + ')"/>').join('');
  }
  // Uzak şehir silüeti (iki katman derinlik için)
  function skyline(base, k, color, seed) {
    let a = seed, d = 'M-20,' + base, x = -20; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    while (x < 1520) {
      const t = rnd(), w = (50 + rnd() * 70) * k, h = (40 + rnd() * 70) * k;
      if (t > .78) { d += ' L' + f(x) + ',' + f(base - h) + ' h' + f(w * .1) + ' C' + f(x + w * .1) + ',' + f(base - h - w * .5) + ' ' + f(x + w * .9) + ',' + f(base - h - w * .5) + ' ' + f(x + w * .9) + ',' + f(base - h) + ' h' + f(w * .1); }
      else if (t > .66) { d += ' L' + f(x + w * .4) + ',' + f(base - h) + ' v' + f(-h * 1.5) + ' l' + f(5 * k) + ',' + f(-26 * k) + ' l' + f(5 * k) + ',' + f(26 * k) + ' v' + f(h * 1.5) + ' L' + f(x + w) + ',' + f(base - h); }
      else d += ' L' + f(x) + ',' + f(base - h) + ' l' + f(w / 2) + ',' + f(-16 * k * (t > .3 ? 1 : 0)) + ' L' + f(x + w) + ',' + f(base - h);
      x += w;
    }
    return '<path d="' + d + ' L1520,' + base + ' V' + (base + 4) + ' H-20 Z" style="fill:' + color + '"/>';
  }
  function birds(list, color) { return '<path d="' + list.map(([x, y, s]) => 'M' + (x - 16 * s) + ',' + (y - 5 * s) + ' Q' + (x - 7 * s) + ',' + (y - 11 * s) + ' ' + x + ',' + y + ' Q' + (x + 7 * s) + ',' + (y - 11 * s) + ' ' + (x + 16 * s) + ',' + (y - 5 * s)).join(' ') + '" style="fill:none;stroke:' + color + ';stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round"/>'; }

  // Hacimli cami: ışık yönlü geçişler, kubbe dilimleri, parlayan pencereler. (cx, base) taban, k ölçek
  // o: {dark, lit: ışık alan yüz, light: pencere, tall, back: arka minareler, glow: pencere ışığı 0–1}
  function mosque(id, cx, base, k, o) {
    const p = o || {}, dark = p.dark || 'var(--primary-deep)', lit = p.lit || mix('var(--primary)', 75, 'var(--accent)'), lamp = p.light || mix('var(--accent)', 62, '#fff2bd'), g = p.glow == null ? 1 : p.glow;
    const B = id + 'b', D = id + 'd', M = id + 'm', H = id + 'h', W = id + 'w';
    const defs = '<defs>' + grad(B, [[0, mix(lit, 55, dark)], [.5, dark], [1, mix(dark, 78, '#000')]]) +
      rgrad(D, [[0, lit], [.45, mix(lit, 52, dark)], [1, mix(dark, 86, '#000')]], 'cx=".36" cy=".2" r=".95"') +
      grad(M, [[0, mix(lit, 80, dark)], [.38, mix(lit, 35, dark)], [1, mix(dark, 72, '#000')]], 'x1="0" y1="0" x2="1" y2="0"') +
      rgrad(H, [[0, lamp, .5 * g], [.5, lamp, .16 * g], [1, lamp, 0]]) + grad(W, [[0, lamp], [1, mix('var(--accent)', 88, '#a2480e')]]) + '</defs>';
    const P = (d, fill) => '<path d="' + d + '" fill="url(#' + fill + ')"/>';
    const ribs = (x, y, r, h, n) => { let d = ''; for (let i = 1; i < n; i++) { const q = (i / n - .5) * 2; d += 'M' + f(x + q * r * .97) + ',' + y + ' C' + f(x + q * r * .95) + ',' + f(y - h * .6) + ' ' + f(x + q * r * .46) + ',' + f(y - h * .92) + ' ' + x + ',' + f(y - h); } return '<path d="' + d + '" style="fill:none;stroke:#000;stroke-opacity:.2;stroke-width:2"/>'; };
    const dm = (x, y, r, h, n, a) => P(dome(x, y, r, h), D) + (n ? ribs(x, y, r, h, n) : '') + (a ? '<path d="' + alem(x, y - h + 3, a) + '" style="fill:var(--accent)"/>' : '');
    const bx = (x, y, w, h) => P(box(x, y, w, h), B) + '<path d="' + box(x - 4, y, w + 8, 6) + '" style="fill:' + mix(lit, 78, '#fff') + ';fill-opacity:.55"/>';
    const tower = (x, h, w, n) => P(minaret(x, h, w, n), M) + (g ? Array.from({ length: n }, (_, i) => { const body = h - w * 4.2, y = -body + w * 1.9 + i * body * .24; return '<path d="' + box(x - w, y - w * .62, w * 2, w * .16) + '" style="fill:' + lamp + ';fill-opacity:' + .8 * g + '"/>'; }).join('') : '');
    let s = '';
    if (p.tall !== false) s += '<g style="opacity:.82">' + tower(-610, 560, 25, 2) + tower(610, 560, 25, 2) + '</g>' + tower(-430, 760, 30, 3) + tower(430, 760, 30, 3);
    s += [-388, 388].map((x) => dm(x, -94, 62, 74, 6, .5)).join('');
    s += dm(0, -344, 196, 190, 14, 1.25) + bx(-198, -350, 396, 42);
    s += [-1, 1].map((q) => dm(q * 232, -212, 104, 104, 8, .6) + bx(q * 214 - 20, -366, 40, 66) + dm(q * 214, -364, 24, 40)).join('');
    s += bx(-214, -310, 428, 100) + bx(-330, -214, 660, 122) + [-1, 1].map((q) => bx(q * 330 - 16, -250, 32, 50) + dm(q * 330, -248, 19, 32)).join('');
    // kademeli kemer
    s += '<path d="M-150,-214 C-150,-292 -84,-306 0,-306 C84,-306 150,-292 150,-214 Z" style="fill:#000;fill-opacity:.16"/>';
    s += bx(-470, -96, 940, 98) + P(box(-700, -34, 1400, 36), B);
    const wins = [], add = (x, y, w, h) => wins.push([x, y, w, h]);
    for (let i = -3; i <= 3; i++) add(i * 52, -314, 17, 30);
    for (let i = -2; i <= 2; i++) add(i * 46, -224, 20, 50);
    for (let i = -4; i <= 4; i++) add(i * 66, -116, 26, 56);
    for (let i = -7; i <= 7; i++) if (i) add(i * 60, -8, 31, 62);
    add(0, 2, 66, 96);
    s += wins.map(([x, y, w, h]) => '<path d="' + win(x, y + 3, w + 9, h + 8) + '" style="fill:#000;fill-opacity:.3"/>').join('');
    if (g) s += wins.map(([x, y, w, h]) => '<ellipse cx="' + x + '" cy="' + f(y - h * .45) + '" rx="' + f(w * 1.9) + '" ry="' + f(h * 1.05) + '" fill="url(#' + H + ')"/>').join('');
    s += '<path d="' + wins.map((w) => win(w[0], w[1], w[2], w[3])).join('') + '" ' + (g ? 'fill="url(#' + W + ')"' : 'style="fill:#000;fill-opacity:.35"') + '/>';
    return defs + '<g transform="translate(' + cx + ',' + base + ') scale(' + k + ')">' + s + '</g>';
  }
  // Suya yansıma: aynı cami ters ve soluk + ışık çizgileri
  function reflection(inner, base, op) { return '<g transform="translate(0,' + base * 1.62 + ') scale(1,-.62)" style="opacity:' + op + '">' + inner + '</g>'; }
  function glitter(cx, y0, h, w, color, seed) {
    let a = seed, s = ''; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < 46; i++) { const t = Math.pow(rnd(), 1.5), y = y0 + 6 + t * h, l = (16 + rnd() * 74) * (1 + t), x = cx + (rnd() - .5) * w * (1 + t * .6); s += '<rect x="' + f(x - l / 2) + '" y="' + f(y) + '" width="' + f(l) + '" height="' + f(2.4 + t * 2) + '" rx="2" style="fill:' + color + ';fill-opacity:' + f((1 - t) * .55 + .06) + '"/>'; }
    return s;
  }

  // Sabit (rastgele görünen) yıldızlar. avoid: yazı alanları [x0, y0, x1, y1]; oraya yıldız konmaz
  function stars(n, w, h, seed, color, avoid) {
    let s = '', a = seed || 7;
    const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < n; i++) {
      const x = f(rnd() * w), y = f(rnd() * h), r = rnd();
      if ((avoid || []).some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3])) continue;
      if (r > .9) { const q = f(7 + r * 6); s += '<path d="M' + x + ',' + f(y - q) + ' Q' + x + ',' + y + ' ' + f(x + q) + ',' + y + ' Q' + x + ',' + y + ' ' + x + ',' + f(y + q) + ' Q' + x + ',' + y + ' ' + f(x - q) + ',' + y + ' Q' + x + ',' + y + ' ' + x + ',' + f(y - q) + ' Z" style="fill:' + color + ';fill-opacity:.95"/>'; }
      else s += '<circle cx="' + x + '" cy="' + y + '" r="' + f(1.4 + r * 2) + '" style="fill:' + color + ';fill-opacity:' + f(.3 + r * .6) + '"/>';
    }
    return s;
  }

  // Büyük metalik hilal (ağzı sağ üste bakar): R dış yarıçap
  function bigCrescent(id, cx, cy, R, rot) {
    const shape = (RR, rr, d) => { const x = (RR * RR - rr * rr + d * d) / (2 * d), y = Math.sqrt(RR * RR - x * x); return 'M' + f(cx + x) + ',' + f(cy - y) + ' A' + RR + ',' + RR + ' 0 1 0 ' + f(cx + x) + ',' + f(cy + y) + ' A' + f(rr) + ',' + f(rr) + ' 0 1 1 ' + f(cx + x) + ',' + f(cy - y) + ' Z'; };
    const d = shape(R, R * .9, R * .16), turn = 'transform="rotate(' + (rot == null ? -38 : rot) + ' ' + cx + ' ' + cy + ')"';
    let studs = '';
    for (let i = -7; i <= 7; i++) { const a = Math.PI + i * .17, q = R * (.945 - .0 * i); studs += '<circle cx="' + f(cx + q * Math.cos(a) * 1 - R * .016 * Math.cos(i * .17)) + '" cy="' + f(cy + q * Math.sin(a)) + '" r="' + f(R * .012 * (1.25 - Math.abs(i) * .09)) + '"/>'; }
    return '<defs>' + gold(id) + '</defs>' + glow(id + 'g', cx, cy, R * 1.55, R * 1.55, 'var(--accent)', .34) + '<g ' + turn + '>' + shadow(d, 34, .09) + '<path d="' + d + '" fill="url(#' + id + ')"/>' +
      '<path d="' + d + '" style="fill:none;stroke:#fff8de;stroke-opacity:.6;stroke-width:3"/><g style="fill:#fff6d6;fill-opacity:.9">' + studs + '</g></g>';
  }

  // Asma cam kandil: içten ışıklı cam, metal kuşaklar. (x, y) zincirin bittiği yer, k ölçek, from: zincirin başı
  function lamp(id, x, y, k, from) {
    const G = id + 'o', C = id + 'c', L = id + 'l', body = 'M-44,160 C-132,190 -130,296 -46,330 H46 C130,296 132,190 44,160 Z', neck = 'M-74,92 H74 L44,160 H-44 Z', foot = 'M-46,330 H46 L62,372 H-62 Z';
    let chain = ''; for (let q = from + 8; q < y; q += 13 * Math.max(.5, k)) chain += '<ellipse cx="' + x + '" cy="' + f(q) + '" rx="' + f(3.4 * k) + '" ry="' + f(6.4 * Math.max(.5, k)) + '"/>';
    const star = (sx, sy, r) => { let d = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r * .62 : r; d += (i ? 'L' : 'M') + f(sx + q * Math.cos(a)) + ',' + f(sy + q * Math.sin(a)); } return d + 'Z'; };
    return '<defs>' + grad(G, [[0, mix('var(--accent)', 60, '#4a2b05')], [.3, mix('var(--accent)', 40, '#fff6d8')], [.55, 'var(--accent)'], [1, mix('var(--accent)', 52, '#3a2104')]], 'x1="0" y1="0" x2="1" y2="0"') +
      rgrad(C, [[0, '#fffdf0'], [.3, mix('var(--sand)', 45, '#ffe9a8')], [.68, mix('var(--accent)', 80, '#e8842c')], [1, mix('var(--accent)', 50, '#6a2f08')]], 'cx=".5" cy=".56" r=".62"') +
      '</defs>' + glow(L, x, y + 245 * k, 430 * k, 430 * k, mix('var(--accent)', 70, '#ffcf70'), .62) + '<g style="fill:none;stroke:' + mix('var(--accent)', 80, '#fff') + ';stroke-width:' + f(2.2 * k) + '">' + chain + '</g><g transform="translate(' + x + ',' + y + ') scale(' + k + ')">' +
      '<g style="fill:none;stroke:var(--accent);stroke-width:3.5"><path d="M0,6 L-66,92 M0,6 L66,92 M0,6 V92"/></g><circle cx="0" cy="0" r="10" fill="url(#' + G + ')"/>' +
      '<path d="' + body + '" fill="url(#' + C + ')"/><path d="' + neck + foot + '" fill="url(#' + C + ')" style="fill-opacity:.92"/>' +
      '<g style="fill:none;stroke:' + mix('var(--primary-deep)', 70, '#5a2c05') + ';stroke-opacity:.72;stroke-width:4"><path d="M-112,214 C-60,238 60,238 112,214 M-108,278 C-60,302 60,302 108,278"/></g>' +
      '<g style="fill:var(--primary);fill-opacity:.9">' + [-76, -38, 0, 38, 76].map((q) => '<path d="' + star(q, 260 - Math.abs(q) * .17, 15 - Math.abs(q) * .045) + '"/>').join('') + [-40, -14, 14, 40].map((q) => '<path d="M' + q + ',104 l7,20 l-7,20 l-7,-20 Z"/>').join('') + '</g>' +
      '<path d="M-82,84 H82 L76,100 H-76 Z M-52,148 H52 L48,164 H-48 Z M-50,324 H50 L54,340 H-54 Z M-66,366 H66 L62,380 H-62 Z" fill="url(#' + G + ')"/>' +
      '<path d="M-88,206 C-104,232 -102,262 -88,284" style="fill:none;stroke:#fff;stroke-opacity:.65;stroke-width:9;stroke-linecap:round"/>' +
      '<path d="M-22,380 H22 L0,414 Z" fill="url(#' + G + ')"/><circle cx="0" cy="422" r="8" fill="url(#' + G + ')"/>' + [-14, 0, 14].map((q) => '<path d="M' + q * .4 + ',430 L' + q + ',486" style="stroke:var(--accent);stroke-width:4"/>').join('') + '</g>';
  }

  // Mahya: 5×7 nokta harfler (kandil adları için gereken harfler)
  const DOTS = {
    A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111',
    D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', G: '01111 10000 10000 10011 10001 10001 01110',
    İ: '1 1 1 1 1 1 1', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001',
    N: '10001 11001 10101 10101 10011 10001 10001', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
    V: '10001 10001 10001 10001 10001 01010 00100'
  };
  // word, orta x, üst y, nokta aralığı, ip sarkması, ipin yarı açıklığı
  function mahya(word, cx, top, pitch, sag, half) {
    const letters = Array.from(word).map((ch) => (DOTS[ch === 'Ç' ? 'C' : ch] ? { ch, rows: DOTS[ch === 'Ç' ? 'C' : ch].split(' ') } : null)).filter(Boolean);
    const cols = letters.reduce((n, l) => n + l.rows[0].length + 1.3, -1.3);
    const dip = (x) => sag * (1 - Math.pow((x - cx) / half, 2));
    let x0 = cx - (cols - 1) * pitch / 2, glow = '', core = '', strings = '';
    const dot = (x, y) => { glow += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(pitch * .78) + '"/>'; core += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(pitch * .34) + '"/>'; };
    letters.forEach((l) => {
      const w = l.rows[0].length, mid = x0 + (w - 1) * pitch / 2, y0 = top + dip(mid);
      [x0, x0 + (w - 1) * pitch].forEach((x) => { strings += 'M' + f(x) + ',' + f(top - pitch * 2.6 + dip(x)) + ' V' + f(y0 + 6 * pitch); });
      l.rows.forEach((row, r) => Array.from(row).forEach((c, i) => { if (c === '1') dot(x0 + i * pitch, y0 + r * pitch); }));
      if (l.ch === 'İ') dot(x0, y0 - pitch * 1.5);
      if (l.ch === 'Ç') dot(x0 + 2 * pitch, y0 + 7.3 * pitch);
      x0 += (w + 1.3) * pitch;
    });
    const r = top - pitch * 2.6;
    strings += 'M' + (cx - half) + ',' + f(r) + ' Q' + cx + ',' + f(r + 2 * sag) + ' ' + (cx + half) + ',' + f(r);
    return '<path d="' + strings + '" style="fill:none;stroke:var(--sand);stroke-opacity:.28;stroke-width:2"/><g style="fill:var(--accent);fill-opacity:.2">' + glow + '</g><g style="fill:color-mix(in srgb, var(--sand) 45%, #fff)">' + core + '</g>';
  }

  const svg = (inner, defs, h) => '<svg class="scene" viewBox="0 0 1500 ' + (h || 2000) + '" aria-hidden="true">' + (defs ? '<defs>' + defs + '</defs>' : '') + inner + '</svg>' + GRAIN;
  const GRAIN = '<div class="grain" aria-hidden="true"></div>';

  const api = { GRAIN, dome, minaret, mosque, reflection, glitter, skyline, birds, clouds, beams, glow, shadow, gold, rgrad, stars, bigCrescent, lamp, mahya, svg, grad, mix, win, DOTS, NIGHT, NIGHT_LOW };
  if (typeof module !== 'undefined' && typeof require !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).sahne = api;
})();
