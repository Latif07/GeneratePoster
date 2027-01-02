(function () {
  // Bayram, kermes, etkinlik ve konferans sahneleri: gökyüzü, cami, tezgâh, ağaç, balon, bayrak, spot ışığı, mikrofon.
  // Hepsi satır içi SVG; renkler tema değişkenlerinden. u: benzersiz önek (aynı sayfadaki posterler çakışmasın)
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const m = A.mix, f = (n) => Math.round(n * 10) / 10;
  const SIL = m('var(--primary-deep)', 42, '#050918'), DEEP = m('var(--primary-deep)', 84, '#04140f');
  const rect = (x, y, w, h, style, rx) => '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '"' + (rx ? ' rx="' + rx + '"' : '') + ' style="' + style + '"/>';
  const rectG = (x, y, w, h, id) => '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="url(#' + id + ')"/>';
  const path = (d, style) => '<path d="' + d + '" style="' + style + '"/>';
  const defs = (s) => '<defs>' + s + '</defs>';
  const isBayram = (t) => t === 'bayram' || t === 'bayramlasma';

  // ---- Gökyüzü ----
  const nightStops = [[0, A.NIGHT], [.5, A.NIGHT_LOW], [.8, m('var(--accent)', 16, '#3a3a72')], [.92, m('var(--accent)', 46, '#7a4a78')], [1, m('var(--accent)', 74, '#e8824e')]];
  function dawn(u, cx, cy, h) {
    return defs(A.grad(u + 's', [[0, m('var(--accent)', 14, '#fffaf0')], [.32, m('var(--accent)', 36, '#ffe9c0')], [.62, m('var(--accent)', 70, '#ffbe74')], [1, m('var(--accent)', 62, '#ee8a58')]])) + rectG(0, 0, 1500, h, u + 's') +
      A.beams(u + 'r', cx, cy, 1250, 28, .42, 182, 358) + A.clouds(u + 'k', [[230, cy - 300, 430, 44], [1290, cy - 220, 420, 50], [430, cy - 90, 380, 34], [1130, cy - 60, 430, 38]], '#fff6e2', .62) + A.glow(u + 'g', cx, cy, 700, 700, '#fff3cf', .9);
  }
  function night(u, h, stars, avoid) {
    return defs(A.grad(u + 's', nightStops)) + rectG(0, 0, 1500, h, u + 's') + A.clouds(u + 'n', [[320, h * .26, 680, 280], [1230, h * .5, 640, 280]], m('var(--primary)', 45, '#5f7ee0'), .32) + A.stars(stars, 1500, h * .75, 41, '#fff3d4', avoid || []);
  }

  // ---- Kermes ve bahçe parçaları ----
  function tree(id, x, base, k, lit) {
    const B = [[0, -210, 92], [-66, -160, 72], [68, -158, 76], [-30, -118, 62], [38, -112, 64], [0, -262, 62]];
    const leaf = m('var(--primary)', 26, '#3d7a45');   // her temada doğal yeşil
    return defs(A.rgrad(id, [[0, m(leaf, 62, lit)], [.6, leaf], [1, m(leaf, 46, '#04140f')]], 'cx=".34" cy=".25" r=".85"')) + '<g transform="translate(' + x + ',' + base + ') scale(' + k + ')">' +
      path('M-12,0 L-7,-130 H7 L12,0 Z', 'fill:' + m('var(--bronze)', 60, '#2a1608')) + B.map(([a, b, r]) => '<circle cx="' + a + '" cy="' + b + '" r="' + r + '" fill="url(#' + id + ')"/>').join('') + '</g>';
  }
  function hill(id, base, h, a, b) {
    return defs(A.grad(id, [[0, a], [1, b]])) + '<path d="M0,' + (base - h * .5) + ' C260,' + (base - h * 1.3) + ' 520,' + (base - h * .2) + ' 800,' + (base - h * .7) + ' S1280,' + (base - h * 1.2) + ' 1500,' + (base - h * .55) + ' V' + (base + 4) + ' H0 Z" fill="url(#' + id + ')"/>';
  }
  // Pazar tezgâhı: çizgili tente, sıcak iç ışık, üstü dolu tezgâh. 320 × 360 birim
  function stall(id, cx, base, k, color, kind) {
    const red = color || 'var(--primary)', cream = '#fff6e4'; let s = '';
    s += '<ellipse cx="0" cy="4" rx="190" ry="16" style="fill:#000;fill-opacity:.28"/>' + rectG(-140, -250, 280, 250, id + 'i') + rect(-150, -262, 12, 262, 'fill:' + m('var(--bronze)', 70, '#2a1608')) + rect(138, -262, 12, 262, 'fill:' + m('var(--bronze)', 55, '#1c0e04'));
    // raflar
    s += rect(-126, -196, 252, 7, 'fill:#5a3216;fill-opacity:.75') + [-104, -72, -40, -8, 24, 56, 88].map((x, i) => i % 2 ? '<circle cx="' + (x + 8) + '" cy="-209" r="13" style="fill:' + m('var(--accent)', 70, '#c9562a') + '"/>' : rect(x, -226, 18, 30, 'fill:' + m(red, 60, '#f0c27a'), 5)).join('');
    s += A.glow(id + 'h', 0, -190, 170, 120, '#ffe3a0', .75);
    // tezgâh üstü
    if (kind === 1) s += [-100, -52, -4, 44, 92].map((x, i) => '<ellipse cx="' + x + '" cy="-118" rx="27" ry="12" style="fill:' + m('var(--accent)', 75, '#8a3f12') + '"/><ellipse cx="' + x + '" cy="-125" rx="24" ry="11" style="fill:' + (i % 2 ? '#f3cf8c' : '#e0a24e') + '"/><ellipse cx="' + (x - 6) + '" cy="-129" rx="9" ry="3" style="fill:#fff;fill-opacity:.5"/>').join('');
    else if (kind === 2) s += [-112, -84, -56, -28, 0, 28, 56, 84].map((x, i) => rect(x, -118 - 30 - (i * 7) % 17, 22, 42 + (i * 7) % 17, 'fill:' + ['var(--accent)', 'var(--sand)', red, 'var(--bronze)'][i % 4] + ';stroke:#000;stroke-opacity:.18;stroke-width:1.5', 2)).join('');
    else s += [[-92, 30], [-34, 24], [24, 32], [86, 26]].map(([x, r], i) => '<path d="M' + (x - r) + ',-134 h' + r * 2 + ' l-7,28 h' + (14 - r * 2) + ' Z" style="fill:' + m('var(--bronze)', 70, '#3a1d08') + '"/>' + [-.6, 0, .6].map((q) => '<circle cx="' + f(x + q * r) + '" cy="' + (q ? -138 : -146) + '" r="' + f(r * .4) + '" style="fill:' + ['#d9482b', '#e9b23c', '#7fa63a', '#e07a2c'][i] + '"/>').join('')).join('');
    s += rectG(-156, -108, 312, 108, id + 'c') + rect(-162, -112, 324, 12, 'fill:' + m('var(--accent)', 70, '#fff'), 3) + [-104, -52, 0, 52, 104].map((x) => rect(x - 1, -100, 2, 100, 'fill:#000;fill-opacity:.2')).join('');
    // tente
    const n = 8, t0 = -130, t1 = 130, b0 = -186, b1 = 186, ty = -345, by = -248, q = (a, b, i) => a + (b - a) * i / n;
    s += path('M' + b0 + ',' + (by + 8) + ' H' + b1 + ' L' + 150 + ',' + (by + 42) + ' H-150 Z', 'fill:#000;fill-opacity:.25');
    for (let i = 0; i < n; i++) { const c = i % 2 ? cream : red, x0 = q(b0, b1, i), x1 = q(b0, b1, i + 1), r = (x1 - x0) / 2; s += path('M' + f(q(t0, t1, i)) + ',' + ty + ' L' + f(q(t0, t1, i + 1)) + ',' + ty + ' L' + f(x1) + ',' + by + ' L' + f(x0) + ',' + by + ' Z', 'fill:' + c) + path('M' + f(x0) + ',' + by + ' H' + f(x1) + ' V' + (by + 12) + ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(x0) + ',' + (by + 12) + ' Z', 'fill:' + m(c, 82, '#000')); }
    s += '<path d="M' + t0 + ',' + ty + ' H' + t1 + ' L' + b1 + ',' + by + ' H' + b0 + ' Z" fill="url(#' + id + 't)"/>' + rect(t0 - 4, ty - 8, t1 - t0 + 8, 12, 'fill:var(--accent)', 5);
    return defs(A.rgrad(id + 'i', [[0, '#ffe7a8'], [.5, m('var(--accent)', 70, '#d9803a')], [1, m('var(--bronze)', 60, '#3a1b08')]], 'cx=".5" cy=".3" r=".8"') + A.grad(id + 'c', [[0, m('var(--bronze)', 78, '#ffd9a0')], [1, m('var(--bronze)', 62, '#1c0d04')]]) +
      A.grad(id + 't', [[0, '#fff', .28], [.45, '#fff', 0], [1, '#000', .2]])) + '<g transform="translate(' + cx + ',' + base + ') scale(' + k + ')">' + s + '</g>';
  }
  // Işık dizisi: sarkan tel ve parlayan ampuller
  function lights(id, list, k) {
    let s = defs(A.rgrad(id, [[0, '#ffe9a8', .95], [.3, '#ffcf70', .5], [1, '#ffb84d', 0]]));
    list.forEach(([x0, y0, x1, y1, sag, n]) => {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag * 2; s += path('M' + x0 + ',' + y0 + ' Q' + cx + ',' + cy + ' ' + x1 + ',' + y1, 'fill:none;stroke:' + m('var(--primary-deep)', 60, '#1a0d04') + ';stroke-width:' + 3 * k);
      for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = f((1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1), y = f((1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1); s += '<circle cx="' + x + '" cy="' + f(y + 14 * k) + '" r="' + 46 * k + '" fill="url(#' + id + ')"/>' + rect(x - 4 * k, y - 2 * k, 8 * k, 9 * k, 'fill:#3a2410') + '<ellipse cx="' + x + '" cy="' + f(y + 16 * k) + '" rx="' + 9 * k + '" ry="' + 11.5 * k + '" style="fill:#fff6d4"/>'; }
    });
    return s;
  }
  function balloon(id, x, y, r, c, dir) {
    return defs(A.rgrad(id, [[0, m(c, 45, '#fff')], [.38, c], [1, m(c, 62, '#000')]], 'cx=".34" cy=".28" r=".8"')) + path('M' + x + ',' + f(y + r * 1.25) + ' q' + 22 * dir + ',90 0,190 t0,150', 'fill:none;stroke:' + m('var(--ink)', 60, '#fff') + ';stroke-width:2.5;stroke-opacity:.7') +
      '<path d="M' + x + ',' + f(y + r * 1.3) + ' C' + f(x - r * .5) + ',' + f(y + r * 1.1) + ' ' + f(x - r) + ',' + f(y + r * .5) + ' ' + f(x - r) + ',' + f(y - r * .1) + ' A' + r + ',' + r + ' 0 0 1 ' + f(x + r) + ',' + f(y - r * .1) + ' C' + f(x + r) + ',' + f(y + r * .5) + ' ' + f(x + r * .5) + ',' + f(y + r * 1.1) + ' ' + x + ',' + f(y + r * 1.3) + ' l-7,11 h14 Z" fill="url(#' + id + ')"/>' +
      '<ellipse cx="' + f(x - r * .42) + '" cy="' + f(y - r * .45) + '" rx="' + f(r * .15) + '" ry="' + f(r * .27) + '" transform="rotate(28 ' + f(x - r * .42) + ' ' + f(y - r * .45) + ')" style="fill:#fff;fill-opacity:.7"/>';
  }
  const balloons = (u) => [[60, 700, 50, 'var(--sand)'], [150, 600, 56, 'var(--accent)'], [66, 520, 62, 'var(--primary)'], [1444, 690, 50, 'var(--accent)'], [1352, 610, 54, 'var(--primary)'], [1436, 510, 62, 'var(--bronze)']].map(([x, y, r, c], i) => balloon(u + i, x, y, r, c, x < 750 ? 1 : -1)).join('');
  // Kumaş bayrak dizisi: kat çizgili, gölgeli flamalar
  function bunting(u) {
    const cols = ['var(--primary)', 'var(--accent)', '#fff6e4', 'var(--bronze)']; let s = '';
    [[-20, 20, 1520, 20, 92, 15], [-20, 96, 1520, 96, 110, 13]].forEach(([x0, y0, x1, y1, sag, n], row) => {
      const at = (t) => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * 750 + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y1];
      for (let i = 0; i < n; i++) { const a = at((i + .1) / n), b = at((i + .9) / n), c = [(a[0] + b[0]) / 2 + (i % 3 - 1) * 5, (a[1] + b[1]) / 2 + 104], M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], col = cols[(i + row * 2) % 4], P = (p) => f(p[0]) + ',' + f(p[1]);
        s += path('M' + f(a[0] + 5) + ',' + f(a[1] + 10) + ' L' + f(b[0] + 5) + ',' + f(b[1] + 10) + ' L' + f(c[0] + 7) + ',' + f(c[1] + 12) + ' Z', 'fill:#3a1d08;fill-opacity:.16') + path('M' + P(a) + ' L' + P(M) + ' L' + P(c) + ' Z', 'fill:' + m(col, 86, '#fff')) + path('M' + P(M) + ' L' + P(b) + ' L' + P(c) + ' Z', 'fill:' + m(col, 84, '#000')); }
      s += path('M' + x0 + ',' + y0 + ' Q750,' + (y0 + sag * 2) + ' ' + x1 + ',' + y1, 'fill:none;stroke:' + m('var(--bronze)', 70, '#2a1608') + ';stroke-width:5');
    });
    return s;
  }

  // ---- Türe göre yer sahnesi: bayram → cami, kermes → pazar, etkinlik → bahçe ----
  // (cx, base) zemin, k ölçek (1 ≈ 1400 geniş cami), mood: 'dawn' | 'night'
  function place(u, type, cx, base, k, mood) {
    const nightly = mood === 'night', lit = nightly ? m('var(--accent)', 42, '#34508c') : m('var(--primary)', 58, '#e59a52'), dark = nightly ? SIL : undefined;
    const far = nightly ? m('var(--accent)', 28, '#3c3a68') : m('var(--primary)', 34, m('var(--accent)', 70, '#e98a55')), near = nightly ? m(SIL, 78, '#3a4a86') : m('var(--primary)', 62, m('var(--accent)', 70, '#c9683a'));
    const cami = (id, x, b, q, o) => A.mosque(id, x, b, q, Object.assign({ dark, lit }, o));
    if (isBayram(type)) return A.skyline(base, 1.1 * k / .58, far, 77) + (nightly ? '' : A.clouds(u + 'f', [[300, base - 90, 620, 80], [1250, base - 84, 560, 76]], '#ffe9c4', .6)) + A.skyline(base, .7 * k / .58, near, 4242) + cami(u + 'm', cx, base, k);
    const g = k / .58, T = (x, q, i) => tree(u + 'a' + i, x, base + 4, q * g, nightly ? '#4a6ab0' : '#ffd27a');
    if (type === 'kermes') return A.skyline(base, .9 * g, far, 77) + '<g style="opacity:.55">' + cami(u + 'm', cx, base - 24 * g, k * .78, { glow: nightly ? 1 : .6 }) + '</g>' + hill(u + 'h', base, 60 * g, near, nightly ? SIL : m('var(--primary-deep)', 50, '#1f4a2a')) + T(cx - 690 * g, 1.1, 0) + T(cx + 690 * g, 1.16, 1) + T(cx - 232 * g, .72, 2) + T(cx + 232 * g, .72, 3) +
      stall(u + 'x', cx - 440 * g, base, .92 * g, 'var(--primary)', 0) + stall(u + 'y', cx + 440 * g, base, .92 * g, 'var(--primary)', 2) + stall(u + 'z', cx, base + 6, 1.06 * g, 'var(--bronze)', 1) + lights(u + 'l', [[cx - 800 * g, base - 440 * g, cx, base - 430 * g, 46 * g, 9], [cx, base - 430 * g, cx + 800 * g, base - 440 * g, 46 * g, 9]], .8 * g);
    return A.skyline(base, .9 * g, far, 77) + '<g style="opacity:.9">' + cami(u + 'm', cx, base - 40 * g, k * .74) + '</g>' + hill(u + 'j', base, 110 * g, near, nightly ? SIL : m('var(--primary)', 40, '#4d8a45')) + T(cx - 660 * g, 1.3, 0) + T(cx - 500 * g, .9, 1) + T(cx + 510 * g, .95, 2) + T(cx + 680 * g, 1.36, 3) + T(cx - 350 * g, .55, 4) + T(cx + 370 * g, .6, 5) + hill(u + 'h', base + 20 * g, 60 * g, nightly ? 'var(--primary)' : m('var(--primary)', 40, '#3d7a45'), nightly ? SIL : m('var(--primary-deep)', 50, '#1f4a2a'));
  }
  // Koyu zemin: sahnenin altından banner'a kadar yazı alanı
  const ground = (u, base, top, water) => defs(A.grad(u + 'w', [[0, top], [.14, m('var(--primary-deep)', 84, top)], [.4, DEEP], [1, DEEP]])) + rectG(0, base, 1500, 2004 - base, u + 'w') + (water ? A.glitter(750, base, 120, 1000, '#ffe3a6', 19) : '');
  const paper = (u, w, h) => defs(A.rgrad(u + 'p', [[0, '#fffdf6'], [.6, 'var(--paper)'], [1, m('var(--sand)', 45, 'var(--paper)')]], 'cx=".5" cy=".25" r=".95"')) + rectG(0, 0, w || 1500, h || 2000, u + 'p');
  const confetti = (list) => list.map(([x, y, a, c, w]) => rect(x, y, w || 16, 9, 'fill:' + c, 2).replace('<rect', '<rect transform="rotate(' + a + ' ' + x + ' ' + y + ')"')).join('');

  // ---- Konferans ----
  // Sahne: perde kıvrımları, kesişen spot ışıkları, parlak zemin. w genişlik, cx ışığın düştüğü yer
  function stage(u, w, cx, floor, r) {
    let folds = ''; const n = 16, fw = w / n;
    for (let i = 0; i < n; i++) folds += '<rect x="' + f(i * fw) + '" y="0" width="' + f(fw + 1) + '" height="' + floor + '" fill="url(#' + u + 'c)"/>';
    const cone = (x, id) => '<path d="M' + (x - 26) + ',-20 L' + (x + 26) + ',-20 L' + (cx + r) + ',' + floor + ' L' + (cx - r) + ',' + floor + ' Z" fill="url(#' + u + id + ')"/>';
    return defs(A.grad(u + 'b', [[0, m('var(--primary-deep)', 60, '#03060c')], [.55, m('var(--primary)', 72, '#050a12')], [1, m('var(--primary-deep)', 50, '#03060c')]]) + A.grad(u + 'c', [[0, '#000', .42], [.35, '#fff', .07], [.6, '#fff', .02], [1, '#000', .42]], 'x1="0" y1="0" x2="1" y2="0"') +
      A.grad(u + 'l', [[0, '#fff2c8', .36], [.5, '#ffe7ae', .17], [1, '#ffe7ae', .05]]) + A.grad(u + 'f', [[0, m('var(--primary)', 55, '#0a0f16')], [.3, m('var(--primary-deep)', 60, '#03060c')], [1, m('var(--primary-deep)', 60, '#03060c')]])) +
      rectG(0, 0, w, 2000, u + 'b') + folds + rectG(0, floor, w, 2000 - floor, u + 'f') + rect(0, floor - 3, w, 5, 'fill:var(--accent);fill-opacity:.7') +
      cone(w * .07, 'l') + cone(w * .93, 'l') + cone(w / 2, 'l') + A.glow(u + 'g', cx, floor - 430, r * 2.1, r * 2.1, m('var(--accent)', 65, '#ffd98a'), .5) + A.glow(u + 'o', cx, floor + 14, r * 1.9, 60, '#fff0c4', .8) +
      [w * .07, w / 2, w * .93].map((x) => rect(x - 34, -14, 68, 34, 'fill:#11161c;stroke:var(--accent);stroke-width:2', 8) + '<ellipse cx="' + x + '" cy="22" rx="27" ry="8" style="fill:#fffbe6"/>').join('');
  }
  // Fotoğraf yoksa: metalik kürsü mikrofonu
  function mic(u) {
    let mesh = ''; for (let i = -4; i <= 4; i++) mesh += 'M' + i * 14 + ',-150 V40 '; for (let y = -140; y <= 30; y += 15) mesh += 'M-62,' + y + ' H62 ';
    return '<svg class="mic" viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + defs(A.rgrad(u + 'q', [[0, m('var(--primary)', 62, '#ffe0a0')], [.55, 'var(--primary)'], [1, m('var(--primary-deep)', 75, '#000')]], 'cx=".5" cy=".38" r=".75"') +
      A.grad(u + 'e', [[0, '#5d656b'], [.28, '#f7fafb'], [.5, '#aab3b8'], [1, '#3c4348']], 'x1="0" y1="0" x2="1" y2="0"') + A.gold(u + 'd', 'x1="0" y1="0" x2="1" y2="0"') + '<clipPath id="' + u + 'v"><rect x="-62" y="-150" width="124" height="190" rx="62"/></clipPath>') +
      '<rect x="-200" y="-200" width="800" height="900" fill="url(#' + u + 'q)"/>' + A.glow(u + 'j', 200, 190, 230, 230, '#ffe7ae', .5) + '<g transform="translate(200,226) scale(.92)"><ellipse cx="0" cy="196" rx="110" ry="16" style="fill:#000;fill-opacity:.35"/>' +
      '<rect x="-7" y="88" width="14" height="96" fill="url(#' + u + 'e)"/><path d="M-78,196 C-78,172 -30,172 0,172 S78,172 78,196 Z" fill="url(#' + u + 'e)"/><path d="M-90,-50 V-22 A90,90 0 0 0 90,-22 V-50" style="fill:none;stroke:#2a3035;stroke-width:17;stroke-linecap:round"/><path d="M-90,-50 V-22 A90,90 0 0 0 90,-22 V-50" style="fill:none;stroke:#c9d1d5;stroke-width:9;stroke-linecap:round"/>' +
      '<rect x="-62" y="-150" width="124" height="190" rx="62" fill="url(#' + u + 'e)"/><g clip-path="url(#' + u + 'v)"><path d="' + mesh + '" style="stroke:#20262b;stroke-opacity:.5;stroke-width:4.5"/></g><rect x="-66" y="-62" width="132" height="20" rx="6" fill="url(#' + u + 'd)"/><path d="M-36,-112 C-44,-92 -44,-60 -42,-30" style="fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:8;stroke-linecap:round"/></g></svg>';
  }

  const api = { SIL, DEEP, isBayram, dawn, night, place, ground, paper, tree, stall, lights, balloons, bunting, confetti, stage, mic, rect, rectG, path, defs };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).evs = api;
})();
