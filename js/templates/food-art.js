(function () {
  // Food and drink illustrations for the kermes layouts, drawn here as inline SVG (own work, no external assets).
  // Food keeps its natural colours. Every drawing is deterministic (seeded) and gradient ids carry a per-poster prefix.
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;
  const f = (n) => Math.round(n * 10) / 10;
  const TAU = Math.PI * 2;

  const C = (x, y, r, fill, extra) => '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (extra || '') + '/>';
  const E = (x, y, rx, ry, fill, extra) => '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill + '"' + (extra || '') + '/>';
  const P = (d, fill, extra) => '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>';
  const L = (d, stroke, w, extra) => '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra || '') + '/>';
  const at = (x, y, rot, k, inner) => '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (rot ? ' rotate(' + rot + ')' : '') + (k && k !== 1 ? ' scale(' + k + ')' : '') + '">' + inner + '</g>';
  const op = (o) => ' opacity="' + o + '"';

  // Closed wavy outline: a circle whose radius wobbles (hand-made dough, crumbs)
  function blob(r, rnd, wob, n, sy) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n, rr = r * (1 + (rnd() - .5) * wob); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * (sy || 1)]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = 'M' + mid(pts[n - 1], pts[0]).map(f).join(',');
    for (let i = 0; i < n; i++) d += ' Q' + pts[i].map(f).join(',') + ' ' + mid(pts[i], pts[(i + 1) % n]).map(f).join(',');
    return d + ' Z';
  }
  // n random points inside a disc
  function scatter(rnd, n, R, draw) {
    let s = '';
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * R; s += draw(Math.cos(a) * r, Math.sin(a) * r, i); }
    return s;
  }

  // Gradients shared by all drawings of one poster
  function defs(u) {
    const stops = (list) => list.map(([o, c, a]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (a === undefined ? '' : ' stop-opacity="' + a + '"') + '/>').join('');
    const R = (id, list, cx, cy, r) => '<radialGradient id="' + u + id + '" cx="' + (cx || .5) + '" cy="' + (cy || .5) + '" r="' + (r || .5) + '">' + stops(list) + '</radialGradient>';
    const G = (id, list, x2, y2) => '<linearGradient id="' + u + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + stops(list) + '</linearGradient>';
    return '<defs>' +
      R('shadow', [[0, '#000', .45], [.7, '#000', .28], [1, '#000', 0]]) +
      R('plate', [[0, '#fffdf8'], [.72, '#f6f0e4'], [.8, '#ffffff'], [1, '#d9cfbd']], .42, .38, .68) +
      R('copper', [[0, '#f3b98a'], [.55, '#c97742'], [.86, '#a9582b'], [1, '#6f3417']], .4, .36, .7) +
      R('crust', [[0, '#f6d58e'], [.6, '#e9b45c'], [.86, '#cd8530'], [1, '#93511a']]) +
      R('dough', [[0, '#fbe8bb'], [.7, '#f1d08a'], [1, '#d59f4e']]) +
      R('topping', [[0, '#c4502a'], [.75, '#a63c1e'], [1, '#7d2a12']]) +
      R('pastry', [[0, '#ffd978'], [.55, '#eaa93c'], [1, '#a55e14']], .4, .35, .7) +
      R('tea', [[0, '#f08a2c'], [.55, '#c2460f'], [1, '#741a04']], .42, .4, .62) +
      G('teaSide', [[0, '#5e1503'], [.22, '#a5330a'], [.5, '#e46a1b'], [.74, '#b83f0c'], [1, '#5e1503']], 1, 0) +
      G('glass', [[0, '#ffffff', .55], [.18, '#ffffff', .12], [.8, '#ffffff', .05], [1, '#ffffff', .45]], 1, 0) +
      G('copperSide', [[0, '#6b2f13'], [.2, '#c26a37'], [.36, '#ffd2a8'], [.55, '#d98550'], [.82, '#9d4c22'], [1, '#5c270f']], 1, 0) +
      G('brass', [[0, '#8a6420'], [.3, '#f7dd92'], [.55, '#c99a3c'], [1, '#6f4e16']], 1, 0) +
      G('wood', [[0, '#b57a45'], [.5, '#97592c'], [1, '#6e3c1b']], 0, 1) +
      G('board', [[0, '#d9a86a'], [1, '#a86f38']], 1, 1) +
      '</defs>';
  }
  const g = (u, id) => 'url(#' + u + id + ')';
  const shadow = (u, x, y, rx, ry) => E(x, y, rx, ry, g(u, 'shadow'));

  // ---- garnishes ----
  function leaf(x, y, rot, k) {
    return at(x, y, rot, k, P('M0,0 C14,-22 44,-24 64,-4 C46,16 16,18 0,0 Z', '#3f7d2c') + P('M4,0 C18,-14 40,-16 58,-4 C40,-2 22,0 4,0 Z', '#66a43f') + L('M2,0 Q30,-6 60,-4', '#b9d98c', 2));
  }
  const sprig = (x, y, rot, k) => at(x, y, rot, k, L('M-10,8 Q20,-2 52,-6', '#477a2a', 5) + leaf(8, 2, -50, .8) + leaf(20, -2, 42, .75) + leaf(34, -4, -28, .85) + leaf(44, -6, 6, .9));
  function lemon(x, y, rot, k) {
    let seg = '';
    [-62, -38, -14, 10, 34].forEach((a) => { const r1 = (a - 2) * Math.PI / 180, r2 = (a + 24) * Math.PI / 180; seg += P('M6,3 L' + f(52 * Math.cos(r1) + 6) + ',' + f(52 * Math.sin(r1) + 3) + ' A52,52 0 0 1 ' + f(52 * Math.cos(r2) + 6) + ',' + f(52 * Math.sin(r2) + 3) + ' Z', '#f7d93a', ' stroke="#fdf6c8" stroke-width="4"'); });
    return at(x, y, rot, k, P('M0,0 L24,-64 A68,68 0 0 1 55,40 Z', '#f2c414') + P('M3,0 L25,-56 A60,60 0 0 1 50,35 Z', '#fdf6c8') + seg);
  }
  function pistachios(x, y, seed, n, R) {
    const rnd = D.rng(seed);
    return at(x, y, 0, 1, scatter(rnd, n, R, (px, py) => at(px, py, Math.round(rnd() * 180), .7 + rnd() * .6, E(1.5, 3, 14, 9, '#000', op(.25)) + E(0, 0, 14, 9, '#8fae3e') + E(-3, -3, 7, 3.5, '#cbe07a') + P('M4,-8 Q14,-2 9,6', '#7a3f55', op(.7)))));
  }
  function sugar(x, y, rot, k) {
    return at(x, y, rot, k, E(6, 26, 34, 14, '#000', op(.22)) + P('M-24,-10 L4,-24 L30,-12 L2,3 Z', '#ffffff') + P('M-24,-10 L2,3 L2,29 L-24,15 Z', '#e9e2d4') + P('M2,3 L30,-12 L30,14 L2,29 Z', '#d6ccba'));
  }

  // ---- top view ----
  function plate(u, R) {
    return shadow(u, R * .07, R * .1, R * 1.14, R * 1.14) + C(0, 0, R, g(u, 'plate')) + C(0, 0, R * .9, 'none', ' stroke="#1f5c8a" stroke-width="' + f(R * .035) + '" stroke-dasharray="' + f(R * .05) + ' ' + f(R * .045) + '"') +
      C(0, 0, R * .83, 'none', ' stroke="#b98d35" stroke-width="3"') + C(0, 0, R * .8, '#fbf6ec') + C(0, 0, R * .8, 'none', ' stroke="#000" stroke-opacity=".08" stroke-width="10"');
  }
  function copperTray(u, R) {
    let dots = '';
    for (let i = 0; i < 48; i++) { const a = i * TAU / 48; dots += C(Math.cos(a) * R * .92, Math.sin(a) * R * .92, R * .018, '#ffd9ae', op(.75)); }
    return shadow(u, R * .07, R * .1, R * 1.13, R * 1.13) + C(0, 0, R, g(u, 'copper')) + C(0, 0, R * .96, 'none', ' stroke="#ffd2a2" stroke-opacity=".55" stroke-width="5"') + dots +
      C(0, 0, R * .85, g(u, 'copper')) + C(0, 0, R * .85, 'none', ' stroke="#5c270f" stroke-opacity=".5" stroke-width="8"');
  }

  // Thin round flatbread with minced topping, served with parsley and lemon (radius ~200)
  function lahmacun(u, seed) {
    const rnd = D.rng(seed);
    let s = P(blob(204, rnd, .05, 26), '#000', ' opacity=".22" transform="translate(8 12)"') + P(blob(200, rnd, .05, 30), g(u, 'crust')) + P(blob(172, rnd, .09, 24), g(u, 'topping'));
    s += scatter(rnd, 190, 158, (x, y) => at(x, y, 0, 1, P(blob(4 + rnd() * 8, rnd, .7, 7), ['#7c2a10', '#8f3a17', '#5d1f0c', '#d9632f'][Math.floor(rnd() * 4)])));
    s += scatter(rnd, 60, 156, (x, y) => at(x, y, Math.round(rnd() * 180), 1, E(0, 0, 3 + rnd() * 5, 2 + rnd() * 3, rnd() > .45 ? '#4f8a2b' : '#e8522d')));
    s += scatter(rnd, 40, 150, (x, y) => C(x, y, 1.5 + rnd() * 3, '#ffc27a', op(.8)));
    // charred bubbles on the rim
    for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = 182 + rnd() * 10; s += E(Math.cos(a) * r, Math.sin(a) * r, 6 + rnd() * 12, 4 + rnd() * 7, '#7a3c10', ' opacity=".55" transform="rotate(' + Math.round(a * 180 / Math.PI + 90) + ' ' + f(Math.cos(a) * r) + ' ' + f(Math.sin(a) * r) + ')"'); }
    return s;
  }

  // Coiled "kol böreği" seen from above (radius ~105)
  function borekCoil(u, seed) {
    const rnd = D.rng(seed), turns = 3.2, R = 100;
    let pts = [];
    for (let i = 0; i <= 150; i++) { const t = i / 150, a = t * turns * TAU, r = 10 + t * (R - 26); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const d = 'M' + pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' L');
    let s = C(5, 8, R + 4, '#000', op(.22)) + C(0, 0, R, '#8c4a10') + L(d, '#c9822a', 27) + L(d, g(u, 'pastry'), 21) + L(d, '#ffe4a0', 5, ' stroke-dasharray="16 22" opacity=".75"');
    s += scatter(rnd, 26, R - 12, (x, y) => at(x, y, Math.round(rnd() * 180), 1, E(0, 0, 4.2, 2.3, rnd() > .7 ? '#1d150c' : '#fff0c4')));
    return s;
  }

  // Round copper tray of baklava diamonds with pistachio (radius R)
  function baklavaTray(u, R, seed) {
    const rnd = D.rng(seed), w = 98, h = 60;
    let s = copperTray(u, R);
    for (let row = -6; row <= 6; row++) {
      for (let col = -4; col <= 4; col++) {
        const x = col * w + (row % 2 ? w / 2 : 0), y = row * (h / 2 + 3);
        if (Math.hypot(x, y * 1.05) > R * .66) continue;
        const dm = 'M' + (-w / 2 + 4) + ',0 L0,' + (-h / 2 + 2) + ' L' + (w / 2 - 4) + ',0 L0,' + (h / 2 - 2) + ' Z';
        s += at(x, y, 0, 1, P(dm, '#3b1703', ' opacity=".35" transform="translate(4 14)"') + P(dm, '#8f4c0e', ' transform="translate(0 10)"') + P(dm, '#d8952c', ' transform="translate(0 5)"') +
          P(dm, g(u, 'pastry')) + L('M-30,-2 L0,-18 L30,-2', '#fff0bd', 2.5, ' opacity=".8"') + P(blob(15, rnd, .6, 9, .68), '#7fa02f') +
          scatter(rnd, 8, 13, (px, py) => C(px, py * .65, 1.5 + rnd() * 2.6, rnd() > .5 ? '#c8dc6a' : '#557018')));
      }
    }
    return s;
  }

  // Two folded half-moon gözleme with griddle marks on a wooden board (about 470 x 330); one is cut open
  function gozleme(u, seed) {
    const rnd = D.rng(seed);
    let s = shadow(u, 10, 24, 280, 200) + '<rect x="-236" y="-168" width="472" height="340" rx="52" fill="' + g(u, 'board') + '"/>';
    for (let y = -136; y < 160; y += 38) s += L('M-224,' + y + ' C-90,' + (y + 14) + ' 60,' + (y - 12) + ' 224,' + (y + 6), '#7c4a1f', 2, ' opacity=".35"');
    s += C(202, -130, 14, '#6e3c1b', op(.7));
    const half = 'M-178,30 C-176,-92 -96,-148 0,-148 C96,-148 176,-92 178,30 C120,46 60,36 0,44 C-60,52 -120,34 -178,30 Z';
    const moon = (x, y, rot, k) => {
      let marks = '', rim = '';
      for (let i = 0; i < 34; i++) { const px = -140 + rnd() * 280, py = -118 + rnd() * 130; if (px * px / 24000 + (py - 20) * (py - 20) / 19000 > 1) continue; marks += P(blob(5 + rnd() * 17, rnd, .8, 9, .65), ['#b9742a', '#94531a', '#cf9140'][i % 3], ' opacity="' + f(.45 + rnd() * .4) + '" transform="translate(' + f(px) + ' ' + f(py) + ')"'); }
      for (let i = 1; i < 16; i++) { const a = Math.PI + i * Math.PI / 16; rim += L('M' + f(Math.cos(a) * 158) + ',' + f(30 + Math.sin(a) * 158) + ' L' + f(Math.cos(a) * 172) + ',' + f(30 + Math.sin(a) * 170), '#c48a38', 4, ' opacity=".7"'); }
      return at(x, y, rot, k, P(half, '#000', ' opacity=".26" transform="translate(8 18)"') + P(half, '#bd7f2c', ' transform="translate(0 8)"') + P(half, g(u, 'dough')) + marks + rim + L('M-146,-48 C-112,-118 -48,-134 0,-134', '#fff6da', 6, ' opacity=".75"'));
    };
    s += moon(-14, -6, -7, 1);
    // the second one is cut open: spinach and white cheese show along the edge
    let filling = 'M-150,30 C-100,70 90,76 152,30 L150,44 C90,96 -100,92 -150,44 Z', bits = '';
    for (let i = 0; i < 60; i++) { const px = -132 + rnd() * 266, py = 48 + rnd() * 24 - px * px / 1400; bits += P(blob(4 + rnd() * 7, rnd, .8, 7, .7), rnd() > .6 ? '#fff8e6' : (rnd() > .5 ? '#4d7a24' : '#315c1a'), ' transform="translate(' + f(px) + ' ' + f(py) + ')"'); }
    s += at(16, 74, 5, .96, P(filling, '#a46a22', ' transform="translate(0 6)"') + P(filling, '#5d8a2c') + bits) + moon(16, 76, 5, .96);
    return s;
  }

  // Tea glass on its red-and-white saucer, seen from above (radius ~110)
  function teaTop(u) {
    let s = shadow(u, 9, 14, 130, 130) + C(0, 0, 112, g(u, 'plate'));
    for (let i = 0; i < 20; i++) s += at(0, 0, i * 18, 1, P('M-12,-108 Q0,-86 12,-108 Z', '#b3271e'));
    s += C(0, 0, 112, 'none', ' stroke="#b98d35" stroke-width="3"') + C(0, 0, 84, 'none', ' stroke="#b98d35" stroke-width="2.5"') + C(5, 8, 66, '#000', op(.2)) +
      C(0, 0, 66, '#f7efe2', op(.85)) + C(0, 0, 57, g(u, 'tea')) + C(0, 0, 66, 'none', ' stroke="#d5a84a" stroke-width="6"') +
      L('M-42,-22 A48,48 0 0 1 -6,-48', '#ffe0b0', 7, ' opacity=".8"') + C(20, 24, 6, '#ffd9a0', op(.6));
    s += at(78, 62, 40, 1, E(8, 10, 17, 25, '#000', op(.18)) + '<rect x="-4" y="0" width="8" height="82" rx="4" fill="' + g(u, 'brass') + '"/>' + E(0, -12, 15, 22, g(u, 'brass')));
    return s;
  }

  // ---- side view (the base of every item sits at y = 0) ----
  const steam = (x, y, k) => at(x, y, 0, k, L('M0,0 C-26,-34 24,-58 -2,-98 C-22,-128 6,-148 2,-168', '#ffffff', 11, ' opacity=".75"') + L('M34,-14 C18,-40 54,-62 34,-96', '#ffffff', 8, ' opacity=".55"'));

  // Tulip tea glass with saucer (≈ 190 wide, 215 tall)
  function teaGlass(u) {
    const body = 'M-55,-196 C-58,-150 -30,-126 -34,-96 C-40,-62 -58,-50 -48,-26 C-40,-12 40,-12 48,-26 C58,-50 40,-62 34,-96 C30,-126 58,-150 55,-196 Z';
    const tea = 'M-50,-170 C-48,-142 -27,-122 -30,-96 C-36,-64 -52,-50 -43,-28 C-36,-17 36,-17 43,-28 C52,-50 36,-64 30,-96 C27,-122 48,-142 50,-170 Z';
    let s = shadow(u, 6, 8, 132, 26) + E(0, -8, 100, 24, '#e9e2d4') + E(0, -14, 100, 24, g(u, 'plate')) + E(0, -14, 82, 17, 'none', ' stroke="#b3271e" stroke-width="7" stroke-dasharray="16 10"') + E(0, -15, 56, 11, '#d9cfbd');
    s += P(body, '#f4ead9', op(.55)) + P(tea, g(u, 'teaSide')) + E(0, -170, 50, 10, '#e98532') + E(0, -171, 36, 6, '#ffb463', op(.8)) + P(body, g(u, 'glass'));
    s += L(body.replace(' Z', ''), '#8a6a45', 2.5, ' opacity=".65"') + E(0, -196, 55, 11, 'none', ' stroke="#d5a84a" stroke-width="6"');
    s += L('M-41,-188 C-40,-152 -18,-126 -22,-100', '#ffffff', 8, ' opacity=".7"') + L('M-36,-54 C-42,-44 -40,-34 -34,-28', '#ffffff', 7, ' opacity=".55"');
    return s;
  }

  // Double teapot (çaydanlık) in copper (≈ 380 wide, 470 tall)
  function teapot(u) {
    const cs = g(u, 'copperSide'), br = g(u, 'brass');
    let s = shadow(u, 0, 4, 200, 30);
    // lower kettle
    s += L('M112,-190 C215,-196 214,-52 118,-48', '#5c270f', 26) + L('M112,-190 C215,-196 214,-52 118,-48', br, 13);
    s += P('M-100,-118 C-150,-126 -160,-212 -208,-244 L-188,-258 C-138,-230 -130,-170 -92,-166 Z', cs);
    s += P('M-118,0 C-150,-40 -146,-170 -96,-216 L96,-216 C146,-170 150,-40 118,0 Z', cs) + '<rect x="-124" y="-14" width="248" height="16" rx="8" fill="' + br + '"/>' + '<rect x="-108" y="-228" width="216" height="18" rx="9" fill="' + br + '"/>';
    s += L('M-136,-84 C-60,-66 60,-66 136,-84', '#ffd2a8', 4, ' opacity=".8"') + L('M-139,-100 C-60,-82 60,-82 139,-100', '#6b2f13', 3, ' opacity=".7"');
    // upper pot
    s += L('M76,-366 C150,-370 148,-266 82,-254', '#5c270f', 21) + L('M76,-366 C150,-370 148,-266 82,-254', br, 10);
    s += P('M-64,-290 C-108,-292 -112,-346 -152,-378 L-134,-388 C-96,-366 -96,-330 -60,-326 Z', cs);
    s += P('M-78,-228 C-104,-262 -96,-344 -60,-374 L60,-374 C96,-344 104,-262 78,-228 Z', cs) + '<rect x="-70" y="-388" width="140" height="17" rx="8" fill="' + br + '"/>';
    s += P('M-56,-386 C-52,-428 52,-428 56,-386 Z', cs) + C(0, -424, 14, br) + C(0, -440, 8, br);
    s += L('M-70,-270 C-74,-310 -64,-340 -48,-358', '#ffe3c8', 9, ' opacity=".6"') + L('M-112,-60 C-124,-110 -112,-160 -92,-190', '#ffe3c8', 12, ' opacity=".55"');
    return s;
  }

  // Pedestal stand piled with baklava (≈ 430 wide, 300 tall)
  function baklavaStand(u, seed) {
    const rnd = D.rng(seed), br = g(u, 'brass');
    let s = shadow(u, 0, 4, 190, 28) + P('M-90,0 C-80,-24 -28,-30 -24,-58 L-20,-104 L20,-104 L24,-58 C28,-30 80,-24 90,0 Z', br) + E(0, -2, 92, 11, br);
    s += E(0, -108, 214, 34, '#8a6420') + E(0, -116, 214, 34, br) + E(0, -120, 194, 26, '#fbf1d8');
    const piece = (x, y) => at(x, y, Math.round((rnd() - .5) * 5), 1,
      P('M-44,-34 L0,-48 L44,-34 L44,-6 L0,8 L-44,-6 Z', '#9a5210') + P('M-44,-34 L0,-20 L0,8 L-44,-6 Z', '#c57c1d') + P('M0,-20 L44,-34 L44,-6 L0,8 Z', '#a9610f') +
      [0, 7, 14].map((d) => L('M-42,' + (-28 + d) + ' L0,' + (-14 + d) + ' L42,' + (-28 + d), '#ffd873', 2.4, ' opacity=".85"')).join('') +
      P('M-44,-34 L0,-48 L44,-34 L0,-20 Z', g(u, 'pastry')) + at(0, -36, 0, 1, P(blob(17, rnd, .55, 9, .5), '#7fa02f') + scatter(rnd, 7, 15, (px, py) => C(px, py * .45, 1.4 + rnd() * 2.4, rnd() > .5 ? '#d2e67a' : '#4f6a14'))));
    [[-132, -128], [-44, -134], [44, -134], [132, -128], [-90, -116], [0, -116], [90, -116], [-84, -160], [4, -166], [88, -160], [-42, -192], [44, -192], [2, -222]].forEach(([x, y]) => { s += piece(x, y); });
    return s;
  }

  // Plate with a stack of layered börek slices (≈ 380 wide, 240 tall)
  function borekStack(u, seed) {
    const rnd = D.rng(seed);
    let s = shadow(u, 0, 4, 215, 30) + E(0, -12, 196, 32, '#d9cfbd') + E(0, -20, 196, 32, g(u, 'plate')) + E(0, -22, 160, 22, 'none', ' stroke="#1f5c8a" stroke-width="5" stroke-dasharray="11 9"');
    const slice = (x, y, rot) => {
      let layers = '';
      const wave = (yy, c, w) => { let d = 'M-72,' + f(yy); for (let i = 0; i < 8; i++) d += ' q9,' + f(-8 + rnd() * 16) + ' 18,' + f(-2 + rnd() * 4); return L(d, c, w); };
      for (let i = 1; i < 6; i++) layers += wave(-58 + i * 10, i % 2 ? '#b86f1d' : '#fff3c4', i % 2 ? 4.5 : 3.5);
      for (let i = 0; i < 26; i++) { const px = -64 + rnd() * 128, py = -34 + rnd() * 14; layers += P(blob(3 + rnd() * 5, rnd, .9, 6, .6), rnd() > .45 ? '#fffaf0' : '#4f7f26', ' transform="translate(' + f(px) + ' ' + f(py) + ')"'); }
      return at(x, y, rot, 1, P('M-76,-62 L76,-62 L72,0 L-72,0 Z', '#f3cd74') + layers + P('M-80,-60 C-70,-86 70,-86 80,-60 C50,-52 -50,-52 -80,-60 Z', g(u, 'pastry')) +
        scatter(rnd, 20, 60, (px, py) => at(px, py * .14 - 68, Math.round(rnd() * 180), 1, E(0, 0, 4, 2.2, rnd() > .65 ? '#1d150c' : '#fff3cc'))) + L('M-72,0 L72,0', '#a96d22', 4));
    };
    s += slice(-84, -28, -3) + slice(84, -28, 3) + slice(0, -100, 1);
    return s;
  }

  // Bowl of Turkish delight (≈ 250 wide, 170 tall)
  function lokum(u, seed) {
    const rnd = D.rng(seed), cols = ['#d94a63', '#e9a23b', '#8fae4a', '#c73a55', '#f0bd52'];
    let s = shadow(u, 0, 4, 140, 22);
    const cube = (x, y, i) => at(x, y, Math.round((rnd() - .5) * 36), 1, '<rect x="-24" y="-24" width="48" height="46" rx="10" fill="' + cols[i % cols.length] + '"/><rect x="-24" y="-24" width="48" height="16" rx="8" fill="#fff" opacity=".35"/>' + scatter(rnd, 20, 23, (px, py) => C(px, py, 1 + rnd() * 2.2, '#fff', op(.9))));
    [[-62, -92], [-6, -100], [52, -94], [96, -82], [-96, -80], [-34, -128], [26, -130], [-2, -156]].forEach(([x, y], i) => { s += cube(x, y, i); });
    s += P('M-130,-78 C-124,-22 -74,-6 -40,-4 L40,-4 C74,-6 124,-22 130,-78 Z', g(u, 'plate')) + L('M-130,-78 L130,-78', '#b98d35', 6) + L('M-112,-48 C-50,-30 50,-30 112,-48', '#1f5c8a', 9, ' stroke-dasharray="3 15"') + E(0, -2, 58, 8, '#d9cfbd');
    return s;
  }

  const api = { defs, at, shadow, leaf, sprig, lemon, pistachios, sugar, plate, copperTray, lahmacun, borekCoil, baklavaTray, gozleme, teaTop, teaGlass, steam, teapot, baklavaStand, borekStack, lokum };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).food = api;
})();
