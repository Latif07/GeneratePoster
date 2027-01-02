(function () {
  // Kahvaltı sofrası çizimleri: fotoğraf yüklenmeyen alanlarda gösterilir. Her sahne 1000 × 700; kutuya kırpılarak sığar,
  // bu yüzden ana nesne ortada durur. u: benzersiz önek
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const m = A.mix, f = (n) => Math.round(n * 10) / 10;
  const at = (x, y, k, s) => '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')">' + s + '</g>';
  const P = (d, st) => '<path d="' + d + '" style="' + st + '"/>';
  const G = (d, id) => '<path d="' + d + '" fill="url(#' + id + ')"/>';
  const E = (x, y, rx, ry, st) => '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" style="' + st + '"/>';
  const shade = (rx, ry) => [1, .8, .6].map((q) => E(6, 4, rx * (1 + .14 * q), ry * (1 + .5 * q), 'fill:#3a1c06;fill-opacity:.13')).join('');
  const H = 'x1="0" y1="0" x2="1" y2="0"';

  const defs = (u) => '<defs>' + A.grad(u + 'cu', [[0, '#6b2f14'], [.22, '#e9a071'], [.36, '#ffe2c6'], [.55, '#c8703f'], [.85, '#7a3718'], [1, '#a65a30']], H) + A.grad(u + 'go', [[0, '#8a5a14'], [.3, '#fff0b8'], [.55, '#d9a63a'], [1, '#7a4c10']], H) +
    A.grad(u + 'te', [[0, '#f29a3a'], [.35, '#cf4a14'], [1, '#86200a']]) + A.grad(u + 'gl', [[0, '#fff', .62], [.25, '#fff', .12], [.7, '#fff', .05], [1, '#fff', .42]], H) + A.grad(u + 'po', [[0, '#d9cdb8'], [.3, '#fffdf7'], [.65, '#f2e8d6'], [1, '#b8a88c']], H) +
    A.rgrad(u + 'si', [[0, '#f2b45e'], [.55, '#c9762a'], [1, '#7d3b10']], 'cx=".4" cy=".2" r=".85"') + A.rgrad(u + 'to', [[0, '#ff9a7a'], [.4, '#e23d22'], [1, '#8e1508']], 'cx=".35" cy=".3" r=".8"') + A.rgrad(u + 'ol', [[0, '#8d8f6a'], [.35, '#3c3a2a'], [1, '#12100a']], 'cx=".35" cy=".3" r=".8"') +
    A.rgrad(u + 'yo', [[0, '#ffdf6b'], [.7, '#f5a81f'], [1, '#d9820f']]) + A.grad(u + 'ja', [[0, '#e0402c'], [.5, '#a3131a'], [1, '#64060f']]) + A.grad(u + 'ho', [[0, '#ffd257'], [.5, '#eb9a1c'], [1, '#b05a08']]) + A.grad(u + 'ch', [[0, '#fff9e2'], [1, '#f1d98e']]) +
    A.grad(u + 'wl', [[0, m('var(--accent)', 30, '#ffe9c4')], [.6, m('var(--accent)', 44, '#f6bd78')], [1, m('var(--accent)', 50, '#d98a4a')]]) + A.grad(u + 'tb', [[0, '#e6d3b3'], [.12, '#fff8ea'], [1, '#ecd9b8']]) + A.grad(u + 'sk', [[0, '#ffe7b8'], [.6, '#ffc27a'], [1, '#f08a50']]) + '</defs>';

  // İnce belli çay bardağı, tabağı ve kaşığıyla (150 birim yüksek)
  function tea(u) {
    const d = 'M-37,-152 C-35,-116 -20,-106 -21,-82 C-22,-62 -37,-55 -36,-30 C-35,-8 -26,0 -20,0 H20 C26,0 35,-8 36,-30 C37,-55 22,-62 21,-82 C20,-106 35,-116 37,-152 Z', t = 'M-34,-128 C-30,-108 -17,-102 -18,-82 C-19,-60 -33,-54 -32,-30 C-31,-12 -24,-5 -19,-5 H19 C24,-5 31,-12 32,-30 C33,-54 19,-60 18,-82 C17,-102 30,-108 34,-128 Z';
    return shade(70, 12) + E(0, 2, 74, 15, 'fill:#cdbb9c') + E(0, -2, 74, 15, 'fill:#fffdf6') + E(0, -2, 66, 12, 'fill:none;stroke:var(--primary);stroke-width:3') + E(0, -2, 58, 10, 'fill:none;stroke:var(--accent);stroke-width:2') + E(0, -3, 34, 6, 'fill:#7a3a12;fill-opacity:.3') +
      G(t, u + 'te') + E(0, -128, 34, 6, 'fill:#ffb357') + E(-4, -129, 20, 3, 'fill:#ffe0a4;fill-opacity:.8') + G(d, u + 'gl') + E(0, -152, 37, 6.5, 'fill:none;stroke:#fff;stroke-opacity:.9;stroke-width:3') + P('M-26,-138 C-24,-114 -12,-104 -13,-82 C-14,-62 -27,-52 -26,-30', 'fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:5;stroke-linecap:round') +
      '<rect x="-30" y="-150" width="60" height="5" style="fill:var(--accent);fill-opacity:.55"/>' + P('M30,-4 L74,-15', 'stroke:#fff6dc;stroke-width:5;stroke-linecap:round') + E(28, -5, 11, 4.5, 'fill:#d9c48e');
  }
  const steam = (list) => list.map(([x, y, k]) => '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')">' + [[14, .1], [8, .16], [3.5, .3]].map(([w, o]) => P('M-10,0 C-34,-34 16,-52 -8,-92 C-22,-116 6,-128 2,-150 M14,-6 C-4,-34 34,-50 16,-84', 'fill:none;stroke:#fff;stroke-opacity:' + o + ';stroke-width:' + w + ';stroke-linecap:round')).join('') + '</g>').join('');

  // Bakır çaydanlık (alt ve üst demlik; 300 birim)
  function pot(u) {
    const body = 'M-64,-128 C-114,-112 -124,-26 -90,0 H90 C124,-26 114,-112 64,-128 Z', spout = 'M88,-58 C136,-62 132,-116 170,-138 L190,-124 C160,-98 162,-22 92,-16 Z';
    const one = (lid) => P('M-84,-106 C-166,-130 -172,-22 -92,-24', 'fill:none;stroke:#4a2a14;stroke-width:17;stroke-linecap:round') + P('M-86,-108 C-160,-128 -164,-28 -94,-28', 'fill:none;stroke:#9a6a40;stroke-width:5;stroke-linecap:round') + G(spout, u + 'cu') + G(body, u + 'cu') + P('M-100,-80 C-60,-66 60,-66 100,-80 M-104,-60 C-60,-44 60,-44 104,-60', 'fill:none;stroke:#5a2810;stroke-opacity:.5;stroke-width:3') +
      [-70, -42, -14, 14, 42, 70].map((x) => P('M' + x + ',' + (-58 - Math.abs(x) * .12) + ' l8,-9 l-8,-9 l-8,9 Z', 'fill:#ffe9c0;fill-opacity:.8')).join('') + P('M-74,-104 C-90,-80 -92,-40 -78,-18', 'fill:none;stroke:#fff;stroke-opacity:.6;stroke-width:9;stroke-linecap:round') + '<rect x="-68" y="-138" width="136" height="13" rx="5" fill="url(#' + u + 'go)"/>' +
      (lid ? G('M-60,-138 C-56,-172 -24,-182 0,-182 C24,-182 56,-172 60,-138 Z', u + 'cu') + '<circle cx="0" cy="-194" r="13" fill="url(#' + u + 'go)"/>' : '');
    return shade(112, 14) + one(false) + at(0, -136, .74, one(true));
  }
  // Susamlı simit
  function simit(u, seed) {
    let s = E(0, 9, 84, 32, 'fill:#5e2a0a') , a = seed; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    s += '<path d="M-84,0 A84,32 0 1 0 84,0 A84,32 0 1 0 -84,0 Z M-36,-2 A36,11 0 1 1 36,-2 A36,11 0 1 1 -36,-2 Z" fill-rule="evenodd" fill="url(#' + u + 'si)"/>' + P('M-36,-2 A36,11 0 0 1 36,-2 A36,15 0 0 0 -36,-2 Z', 'fill:#5e2a0a');
    for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; s += P('M' + f(40 * Math.cos(q)) + ',' + f(14 * Math.sin(q)) + ' Q' + f(66 * Math.cos(q + .12)) + ',' + f(20 * Math.sin(q + .12)) + ' ' + f(80 * Math.cos(q + .34)) + ',' + f(30 * Math.sin(q + .34)), 'fill:none;stroke:#7d3b10;stroke-opacity:.45;stroke-width:3'); }
    for (let i = 0; i < 62; i++) { const q = r() * 6.283, k = .55 + r() * .4; s += '<ellipse cx="' + f(84 * k * Math.cos(q)) + '" cy="' + f(32 * k * Math.sin(q) - 1) + '" rx="3.6" ry="2" transform="rotate(' + Math.round(r() * 180) + ' ' + f(84 * k * Math.cos(q)) + ' ' + f(32 * k * Math.sin(q) - 1) + ')" style="fill:#fff0c8"/>'; }
    return s;
  }
  const stack = (u, n) => shade(96, 24) + E(0, 8, 118, 30, 'fill:#c9b593') + E(0, 2, 118, 30, 'fill:#fffdf6') + E(0, 2, 106, 26, 'fill:none;stroke:var(--primary);stroke-width:3') + Array.from({ length: n }, (_, i) => at((i % 2 ? 5 : -4), -10 - i * 27, 1, simit(u, 31 + i * 97))).join('');
  // Kâse: kind 'ol' zeytin, 'to' domates
  function bowl(u, kind) {
    const list = kind === 'ol' ? [[-44, -60], [-22, -66], [2, -68], [26, -66], [46, -59], [-32, -76], [-8, -83], [16, -82], [36, -74], [4, -95]] : [[-38, -66], [0, -72], [38, -66], [-18, -90], [20, -90]], r = kind === 'ol' ? 14 : 22;
    return shade(60, 10) + E(0, -54, 74, 15, 'fill:#8f7f64') + list.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + u + kind + ')"/>' + E(x - r * .3, y - r * .4, r * .24, r * .16, 'fill:#fff;fill-opacity:.8') + (kind === 'to' ? P('M' + x + ',' + (y - r) + ' l-9,5 l9,-1 l9,1 Z', 'fill:#3f7a2e;stroke:#3f7a2e;stroke-width:3') : '')).join('') +
      G('M-74,-54 C-68,-12 -40,0 -24,0 H24 C40,0 68,-12 74,-54 C40,-40 -40,-40 -74,-54 Z', u + 'po') + P('M-66,-34 C-34,-20 34,-20 66,-34', 'fill:none;stroke:var(--primary);stroke-width:6') + P('M-60,-24 C-30,-11 30,-11 60,-24', 'fill:none;stroke:var(--accent);stroke-width:2.5');
  }
  // Peynir, yumurta ve salatalık tabağı
  const plate = (u) => shade(130, 18) + E(0, 6, 150, 34, 'fill:#c4b08e') + E(0, 0, 150, 34, 'fill:#fffdf6') + E(0, 0, 136, 29, 'fill:none;stroke:var(--primary);stroke-width:3.5') + E(0, 1, 112, 22, 'fill:#f3e9d5') +
    P('M-104,-4 L-50,-58 L16,-46 L-24,8 Z', 'fill:#fff6d0') + G('M-104,-4 L-24,8 V-22 L-104,-34 Z', u + 'ch') + P('M-24,8 L16,-18 V-46 L-24,-22 Z', 'fill:#dfc069') + P('M-104,-34 L-44,-76 L16,-46 L-24,-22 Z', 'fill:#fffbe8') + [[-82, -18, 7, 5], [-52, -12, 9, 6], [-60, -48, 9, 4], [-18, -44, 7, 3.5]].map(([x, y, a, b]) => E(x, y, a, b, 'fill:#d9ba66;fill-opacity:.75')).join('') +
    [[42, -6, -8], [88, -12, 10]].map(([x, y, r]) => '<g transform="rotate(' + r + ' ' + x + ' ' + y + ')">' + E(x, y + 5, 31, 22, 'fill:#cfc0a4') + E(x, y, 31, 22, 'fill:#fffefa') + '<ellipse cx="' + x + '" cy="' + y + '" rx="15" ry="11" fill="url(#' + u + 'yo)"/>' + E(x - 5, y - 4, 4, 2.4, 'fill:#fff;fill-opacity:.8') + '</g>').join('') +
    [[-2, 20], [26, 23], [-34, 20]].map(([x, y]) => E(x, y + 2, 17, 7, 'fill:#2f6a2a') + E(x, y, 16, 6.5, 'fill:#cfe6a2') + E(x, y, 8, 3, 'fill:#a9cf7c')).join('');
  // Reçel / bal kavanozu
  const jar = (u, kind) => shade(42, 8) + '<rect x="-42" y="-96" width="84" height="96" rx="16" fill="url(#' + u + kind + ')"/><rect x="-42" y="-96" width="84" height="96" rx="16" fill="url(#' + u + 'gl)"/><rect x="-32" y="-66" width="64" height="40" rx="5" style="fill:#fffaf0"/>' + P('M0,-60 l14,14 l-14,14 l-14,-14 Z', 'fill:var(--primary)') + P('M0,-53 l7,7 l-7,7 l-7,-7 Z', 'fill:var(--accent)') +
    P('M-50,-98 C-40,-126 40,-126 50,-98 L58,-78 L44,-86 L30,-76 L14,-86 L0,-76 L-14,-86 L-30,-76 L-44,-86 L-58,-78 Z', 'fill:var(--primary)') + P('M-46,-97 C-20,-90 20,-90 46,-97', 'fill:none;stroke:var(--accent);stroke-width:6') + P('M-30,-112 L-38,-90 M-10,-117 L-12,-90 M10,-117 L12,-90 M30,-112 L38,-90', 'stroke:#fff;stroke-opacity:.3;stroke-width:4');
  const flowers = () => shade(26, 6) + P('M-22,-78 C-38,-40 -26,0 -18,0 H18 C26,0 38,-40 22,-78 Z', 'fill:var(--primary)') + P('M-18,-70 C-26,-42 -20,-14 -14,-8', 'fill:none;stroke:#fff;stroke-opacity:.5;stroke-width:5;stroke-linecap:round') + [[-34, -150], [0, -176], [36, -148], [-12, -128], [22, -118]].map(([x, y], i) => P('M0,-74 Q' + x * .2 + ',' + (y * .7) + ' ' + x + ',' + y, 'fill:none;stroke:#3f7a3e;stroke-width:4') + [0, 1, 2, 3, 4].map((q) => E(x + 12 * Math.cos(q * 1.257), y + 12 * Math.sin(q * 1.257), 10, 10, 'fill:' + (i % 2 ? '#fffaf0' : m('var(--accent)', 60, '#ffb37a')))).join('') + E(x, y, 7, 7, 'fill:#e9a21c')).join('');

  // Duvar, (isteğe bağlı) kemerli pencere ve örtülü masa
  function room(u, win) {
    let s = '<rect width="1000" height="700" fill="url(#' + u + 'wl)"/>';
    if (win) { const w = (g) => 'M' + (290 + g) + ',500 V240 C' + (290 + g) + ',130 430,' + (70 + g) + ' 500,' + (20 + g) + ' C570,' + (70 + g) + ' ' + (710 - g) + ',130 ' + (710 - g) + ',240 V500 Z';
      s += A.shadow(w(0), 26, .05) + P(w(0), 'fill:var(--primary-deep)') + '<clipPath id="' + u + 'cw"><path d="' + w(16) + '"/></clipPath><g clip-path="url(#' + u + 'cw)"><rect width="1000" height="510" fill="url(#' + u + 'sk)"/>' + A.glow(u + 'su', 500, 300, 230, 230, '#fffbe2', 1) + A.skyline(470, .55, m('var(--primary)', 36, '#e0905a'), 77) + A.mosque(u + 'mo', 500, 474, .25, { lit: m('var(--primary)', 58, '#e59a52') }) + '</g>' + P(w(16), 'fill:none;stroke:var(--accent);stroke-width:4'); }
    s += A.beams(u + 'be', win ? 500 : 120, win ? 250 : -60, 900, 18, .3, win ? 0 : 10, win ? 360 : 80) + [[90, 130, 60], [190, 300, 40], [860, 120, 66], [930, 290, 44], [770, 60, 34]].map(([x, y, r]) => E(x, y, r, r, 'fill:#fff6da;fill-opacity:.2')).join('');
    return s + '<rect y="478" width="1000" height="222" fill="url(#' + u + 'tb)"/><rect y="474" width="1000" height="6" style="fill:#b58a58;fill-opacity:.5"/><rect y="612" width="1000" height="42" style="fill:var(--primary)"/><rect y="606" width="1000" height="4" style="fill:var(--accent)"/><rect y="656" width="1000" height="4" style="fill:var(--accent)"/>' + P(Array.from({ length: 26 }, (_, i) => 'M' + (i * 40) + ',633 l15,-14 l15,14 l-15,14 Z').join(' '), 'fill:#fff3d6');
  }
  const wrap = (u, s) => '<svg class="sofra" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + defs(u) + s + '</svg>';
  // 0 tam sofra, 1 çay, 2 simit, 3 kahvaltı tabağı
  function scene(u, i) {
    if (i === 1) return wrap(u, room(u) + at(270, 530, 1, jar(u, 'ho')) + at(760, 530, 1.1, bowl(u, 'ol')) + A.glow(u + 'g', 500, 400, 330, 300, '#fff3cf', .8) + at(455, 545, 1.85, tea(u)) + at(625, 572, 1.35, tea(u)) + steam([[455, 255, 1], [628, 362, .7]]));
    if (i === 2) return wrap(u, room(u) + at(250, 520, 1.1, flowers()) + at(770, 525, 1.25, tea(u)) + steam([[770, 330, .7]]) + A.glow(u + 'g', 500, 400, 330, 300, '#fff3cf', .7) + at(500, 548, 1.6, stack(u, 5)));
    if (i === 3) return wrap(u, room(u) + at(240, 520, 1.2, jar(u, 'ja')) + at(350, 515, .9, jar(u, 'ho')) + at(665, 512, 1.15, bowl(u, 'to')) + at(830, 528, 1, bowl(u, 'ol')) + at(470, 500, .95, flowers()) + at(500, 560, 1.55, plate(u)));
    return wrap(u, room(u, true) + at(96, 520, 1.05, flowers()) + at(905, 520, 1.1, jar(u, 'ja')) + at(210, 530, 1.05, stack(u, 4)) + at(768, 520, 1.05, bowl(u, 'to')) + at(500, 528, .98, pot(u)) + steam([[500, 232, .55]]) + at(345, 548, 1.05, tea(u)) + at(660, 548, 1.05, tea(u)) + steam([[345, 384, .6], [660, 384, .6]]) + at(850, 575, .8, plate(u)) + at(150, 590, .7, bowl(u, 'ol')));
  }

  const api = { scene, tea, pot, simit };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).sofra = api;
})();
