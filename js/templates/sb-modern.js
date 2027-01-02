(function () {
  // Sabah namazı afişleri: Şafak (gün doğumu), Safta yeriniz hazır (seccade safları), Büyük saat (tipografik), Hilal (gece)
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const I = isNode ? require('../icons.js') : window.Poster.icons;
  const e = (isNode ? require('../format.js') : window.Poster.format).escapeHtml;
  const root = (id, s) => '<div class="poster tpl-sb tpl-' + id + '" style="' + P.rootStyle(s, 1500, 2000) + '">';
  const guest = (s) => (s.guestName || s.guestPhotoUrl ? '<div class="sb-guest">' + (s.guestPhotoUrl ? '<img src="' + e(s.guestPhotoUrl) + '" alt="">' : '') + (s.guestName ? '<div><small>ÖZEL KONUĞUMUZ</small><b>' + e(s.guestName) + '</b></div>' : '') + '</div>' : '');
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });
  const rule = '<div class="sb-rule">NAMAZ <i></i> ZİKİR <i></i> DUA <i></i> İKRAM</div>';
  const low = (s, tight) => '<div class="sb-low">' + (tight && guest(s) ? '' : rule) + guest(s) + (s.items[0] ? P.hadisBlock(s.items[0]) : '<p class="sb-inv">Tüm cemaatimiz davetlidir</p>') + '</div>';
  const merkez = (s) => '<p class="merkez">' + P.merkez(s) + '</p>';
  const date = (s) => '<div class="sb-date"><b>' + e(s.dayUpper) + '</b><i></i><span>' + e(s.dateUpper) + '</span>' + P.hijriHtml(s) + '</div>';
  const make = (id, name, render) => ({ id, name, size: { w: 1500, h: 2000 }, guest: true, maxItems: 1, render });

  // 1) Şafak: altın gökyüzü, doğan güneş, cami silüeti
  const safak = make('sb-safak', 'Şafak (gün doğumu ve cami)', (s) => {
    const u = P.uid(), m = A.mix, far = m('var(--primary)', 34, m('var(--accent)', 70, '#e98a55')), near = m('var(--primary)', 64, m('var(--accent)', 70, '#c9683a')), deep = m('var(--primary-deep)', 82, '#04140f');
    const sky = A.grad(u + 's', [[0, m('var(--accent)', 16, '#fff4dc')], [.26, m('var(--accent)', 44, '#ffe3ae')], [.5, m('var(--accent)', 78, '#ffb061')], [.72, m('var(--accent)', 60, '#e8693f')], [1, m('var(--primary)', 45, '#c65a3a')]]) +
      A.grad(u + 'w', [[0, m('var(--accent)', 42, m('var(--primary)', 70, '#b4552f'))], [.16, m('var(--primary)', 78, '#3a2a18')], [.42, deep], [1, deep]]);
    const cami = (id) => A.mosque(id, 750, 1330, .84, { lit: m('var(--primary)', 58, '#e59a52') });
    const art = A.svg('<rect width="1500" height="1340" fill="url(#' + u + 's)"/>' + A.beams(u + 'r', 750, 985, 1250, 26, .42, 182, 358) +
      A.clouds(u + 'k', [[240, 560, 430, 46], [1290, 640, 420, 52], [420, 760, 380, 34], [1120, 800, 430, 40]], '#fff3da', .6) + A.glow(u + 'g', 750, 985, 760, 760, '#fff3cf', .95) +
      '<circle cx="750" cy="985" r="250" style="fill:#fffbee"/>' + A.skyline(1330, 1.25, far, 77) + A.clouds(u + 'f', [[300, 1230, 620, 90], [1250, 1240, 560, 84]], '#ffe2b4', .6) + A.skyline(1330, .8, near, 4242) +
      cami(u + 'm') + A.birds([[330, 640, 1.2], [395, 606, .9], [452, 648, .7], [1120, 590, 1], [1176, 622, .7]], deep) +
      '<rect y="1330" width="1500" height="670" fill="url(#' + u + 'w)"/>' + '<svg x="0" y="1330" width="1500" height="330" viewBox="0 1330 1500 330">' + A.reflection(cami(u + 'n'), 1330, .34) + '</svg>' +
      A.glitter(750, 1330, 190, 620, '#ffe3a6', 91) + '<rect y="1395" width="1500" height="460" fill="url(#' + u + 'z)"/>', sky + A.grad(u + 'z', [[0, deep, 0], [.2, deep, .8], [1, deep, 1]]));
    return root('sb-safak', s) + art + '<div class="sb-head">' + merkez(s) + '<h1><em>Sabah</em><span>NAMAZI</span></h1>' + date(s) + '</div>' +
      '<div class="sb-pill">' + I.iconSvg('saat') + '<div><small>CEMAATLE</small><b>' + e(s.timeColon) + '</b></div></div>' + low(s) + foot(s) + '</div>';
  });

  // 2) Safta yeriniz hazır: pencereden süzülen ışıkta seccade safları, biri altın renkte bekler
  function rugs(u) {
    const W = 172, H = 240, gx = 16, gy = 16, x0 = (1500 - (7 * W + 6 * gx)) / 2, y0 = 636, m = A.mix;
    let s = '<rect width="1500" height="2000" fill="url(#' + u + 'p)"/><rect y="596" width="1500" height="808" fill="url(#' + u + 'z)"/><path d="M0,596 H1500 M0,1404 H1500" style="stroke:var(--accent);stroke-width:4"/>', glowAt = '';
    const one = (x, y, on, k) => {
      const c = x + W / 2, line = on ? m('var(--primary-deep)', 80, '#5a3000') : m('var(--accent)', 72, '#fff0c0'), L = (w, op) => 'fill:none;stroke:' + line + ';stroke-width:' + w + ';stroke-opacity:' + op;
      let r = '<rect x="' + (x + 5) + '" y="' + (y + 9) + '" width="' + W + '" height="' + H + '" rx="5" style="fill:#000;fill-opacity:.2"/><rect x="' + (x + 2) + '" y="' + (y + 4) + '" width="' + (W + 3) + '" height="' + (H + 2) + '" rx="5" style="fill:#000;fill-opacity:.22"/>';
      for (let q = 0; q < 21; q++) r += '<path d="M' + (x + 6 + q * 8) + ',' + (y - 9) + ' v9 m0,' + H + ' v9" style="stroke:' + (on ? 'var(--accent)' : m('var(--sand)', 80, '#8a6a3a')) + ';stroke-width:2.4"/>';
      r += '<rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="4" fill="url(#' + u + (on ? 'g' : k % 2 ? 'a' : 'b') + ')"/><path d="M' + (x + 8) + ',' + (y + 8) + ' h' + (W - 16) + ' v' + (H - 16) + ' h' + -(W - 16) + ' Z M' + (x + 24) + ',' + (y + 24) + ' h' + (W - 48) + ' v' + (H - 48) + ' h' + -(W - 48) + ' Z" style="' + L(1.8, .85) + '"/>';
      let d = ''; for (let q = 0; q < 8; q++) d += [y + 16, y + H - 16].map((yy) => 'M' + (x + 25 + q * 17.5) + ',' + yy + ' l5,-5 l5,5 l-5,5 Z').join(' '); for (let q = 0; q < 12; q++) d += [x + 16, x + W - 16].map((xx) => 'M' + xx + ',' + (y + 32 + q * 16) + ' l5,-5 l-5,-5 l-5,5 Z').join(' ');
      r += '<path d="' + d + '" style="fill:' + line + ';fill-opacity:.8"/>';
      r += '<path d="' + A.win(c, y + H - 30, W - 64, H - 64) + '" style="fill:' + (on ? '#fffaf0' : '#000') + ';fill-opacity:' + (on ? .95 : .2) + ';stroke:' + line + ';stroke-width:3"/><path d="' + A.win(c, y + H - 38, W - 82, H - 86) + '" style="' + L(1.4, .6) + '"/>';
      r += '<path d="M' + c + ',' + (y + 64) + ' v20 m-11,0 h22 l-6,11 c9,7 9,20 0,26 h-10 c-9,-6 -9,-19 0,-26 Z" style="fill:' + line + ';stroke:' + line + ';stroke-width:1.6"/>';
      [0, 1, 2].forEach((q) => { r += '<path d="M' + c + ',' + (y + H - 42) + ' q' + (-14 - q * 9) + ',-16 ' + (-10 - q * 11) + ',' + (-34 + q * 10) + ' M' + c + ',' + (y + H - 42) + ' q' + (14 + q * 9) + ',-16 ' + (10 + q * 11) + ',' + (-34 + q * 10) + '" style="' + L(2, .8) + '"/>'; });
      return r;
    };
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const x = x0 + c * (W + gx), y = y0 + r * (H + gy); if (r === 1 && c === 3) glowAt = [x, y]; else s += one(x, y, false, r + c); }
    // pencere ışığı: eğik, kenarları yumuşak kemer ışıkları safların üstüne düşer
    s += '<svg x="0" y="596" width="1500" height="808" viewBox="0 596 1500 808"><rect y="596" width="1500" height="808" fill="url(#' + u + 'd)"/><g transform="translate(330,0) skewX(-20)" fill="url(#' + u + 'i)">' +
      [330, 730, 1130].map((x) => [0, 9, 18, 27].map((q) => '<path d="' + A.win(x, 1420, 270 - q * 2, 800 - q * 2) + '"/>').join('')).join('') + '</g></svg>';
    const [gxx, gyy] = glowAt; s += A.glow(u + 'h', gxx + W / 2, gyy + H / 2, 330, 350, '#ffdf8a', .95) + one(gxx, gyy, true, 0);
    return A.svg(s, A.rgrad(u + 'p', [[0, '#fffdf6'], [.6, 'var(--paper)'], [1, m('var(--sand)', 42, 'var(--paper)')]], 'cx=".5" cy=".18" r=".95"') +
      A.grad(u + 'a', [[0, m('var(--primary)', 88, '#fff')], [1, m('var(--primary)', 78, '#000')]]) + A.grad(u + 'b', [[0, m('var(--primary-deep)', 88, '#fff')], [1, m('var(--primary-deep)', 72, '#000')]]) +
      A.grad(u + 'g', [[0, m('var(--accent)', 62, '#fff3c9')], [1, 'var(--accent)']]) + A.grad(u + 'd', [[0, '#140a04', .02], [1, '#140a04', .34]], 'x1="1" y1="0" x2="0" y2="1"') +
      A.grad(u + 'i', [[0, '#ffe9b0', .1], [1, '#ffe2a0', .035]]) + A.grad(u + 'z', [[0, m('var(--sand)', 70, '#c79a63')], [1, m('var(--sand)', 34, '#9a6a3c')]]));
  }
  const saf = make('sb-saf', 'Safta yeriniz hazır (seccadeler)', (s) => root('sb-saf', s) + rugs(P.uid()) +
    '<div class="sb-head">' + merkez(s) + '<h1>Safta yeriniz<br><em>hazır.</em></h1><p class="sb-sub">SABAH NAMAZI BULUŞMASI</p></div>' +
    '<div class="sb-row"><div><small>' + e(s.dayUpper) + '</small><b>' + e(s.dateUpper) + '</b>' + P.hijriHtml(s) + '</div><strong>' + e(s.timeColon) + '</strong></div>' + low(s, true) + foot(s) + '</div>');

  // 3) Büyük saat: sisli ufuktan doğan güneşin önünde dev saat
  const saat = make('sb-saat', 'Büyük saat (güneşin önünde)', (s) => {
    const u = P.uid(), m = A.mix, deep = m('var(--primary-deep)', 84, '#04140f');
    const art = A.svg('<rect width="1500" height="1400" fill="url(#' + u + 's)"/>' + A.beams(u + 'r', 750, 1010, 1150, 34, .55, 180, 360) + A.glow(u + 'g', 750, 1010, 900, 900, m('var(--accent)', 60, '#ffb54d'), .8) +
      '<circle cx="750" cy="1010" r="452" fill="url(#' + u + 'o)"/><circle cx="750" cy="1010" r="449" style="fill:none;stroke:#fff6d8;stroke-opacity:.7;stroke-width:5"/>' + A.clouds(u + 'k', [[210, 800, 420, 60], [1330, 880, 420, 60], [750, 1290, 900, 110]], '#fff6e2', .75) +
      A.skyline(1370, 1.3, m('var(--primary)', 38, m('var(--accent)', 60, '#f3cf9a')), 991) + A.clouds(u + 'c', [[750, 1350, 1100, 70]], '#ffe9c4', .7) + A.skyline(1370, .85, m('var(--primary)', 72, '#a5713d'), 313) +
      '<rect y="1364" width="1500" height="640" fill="url(#' + u + 'w)"/>' + A.glitter(750, 1364, 120, 900, '#ffe0a0', 17),
      A.grad(u + 's', [[0, '#fffaf0'], [.4, m('var(--sand)', 40, '#fff6e4')], [.8, m('var(--accent)', 45, '#ffe2b0')], [1, m('var(--accent)', 70, '#f7a55c')]]) +
      A.rgrad(u + 'o', [[0, '#fff3c4'], [.45, m('var(--accent)', 55, '#ffdf80')], [1, m('var(--accent)', 84, '#e8742c')]], 'cx=".5" cy=".3" r=".8"') + A.grad(u + 'w', [[0, m('var(--primary)', 74, '#8a5a2c')], [.13, 'var(--primary-deep)'], [.5, deep], [1, deep]]));
    return root('sb-saat', s) + art + '<div class="sb-head">' + merkez(s) + '<h1>Sabah Namazı</h1><p class="sb-sub">' + e(s.dayUpper) + ' <i></i> ' + e(s.dateUpper) + '</p>' + P.hijriHtml(s) + '</div>' +
      '<div class="sb-big">' + e(s.timeColon) + '</div>' + low(s) + foot(s) + '</div>';
  });

  // 4) Hilal: gece göğünde saati kucaklayan hilal
  const gece = make('sb-gece', 'Hilal (gece, koyu zemin)', (s) => {
    const u = P.uid(), m = A.mix, sil = m('var(--primary-deep)', 38, '#050918');
    const art = A.svg('<rect width="1500" height="2000" fill="url(#' + u + 's)"/>' + A.clouds(u + 'n', [[300, 620, 620, 260], [1260, 980, 620, 300]], m('var(--primary)', 50, '#5a78d8'), .34) + A.stars(150, 1500, 1250, 11, '#fff3d4', [[170, 60, 1330, 460], [480, 700, 1060, 1100]]) +
      A.bigCrescent(u + 'c', 750, 890, 420) + A.clouds(u + 'k', [[160, 1230, 460, 90], [1350, 1270, 460, 96], [760, 1400, 900, 120]], m('var(--accent)', 26, '#8fa6e6'), .36) +
      A.mosque(u + 'm', 750, 1480, .57, { dark: sil, lit: m('var(--accent)', 30, '#33508f'), glow: 1 }) + A.skyline(1486, .42, sil, 515) + '<rect y="1480" width="1500" height="520" style="fill:' + sil + '"/>' + A.glitter(750, 1480, 60, 700, '#ffe0a0', 5),
      A.grad(u + 's', [[0, A.NIGHT], [.5, A.NIGHT_LOW], [.76, m('var(--accent)', 34, '#4a4a86')], [1, sil]]));
    return root('sb-gece', s) + art + '<div class="sb-head">' + merkez(s) + '<h1>Sabah Namazı</h1><p class="script">Buluşması</p></div>' +
      '<div class="sb-mid"><b class="sb-time">' + e(s.timeColon) + '</b>' + '<div class="sb-day">' + e(s.dayUpper) + '</div><div class="sb-dt">' + e(s.dateUpper) + '</div>' + P.hijriHtml(s) + '</div>' + low(s) + foot(s) + '</div>';
  });

  if (isNode) module.exports = { gece, safak, saf, saat };
  else window.Poster.templates.push(safak, saf, saat, gece);
})();
