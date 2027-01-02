(function () {
  // Kahvaltı / ikram afişleri için üç düzen: Klasik (yeşil başlık + 3 kemer), Foto üstte, Mozaik
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const SF = isNode ? require('./sofra.js') : window.Poster.sofra;
  const e = F.escapeHtml;

  // Büyük harf başlık için yaklaşık genişlik (em)
  const em = (str) => Array.from(str).reduce((w, ch) => w + (/[Iİ.,:;'!| ]/.test(ch) ? 0.36 : /[WM]/.test(ch) ? 1.0 : 0.76), 0);
  const titlePx = (lines, boxW, boxH, lh) => Math.max(56, Math.min(230, Math.floor(boxW / Math.max(1, ...lines.map(em))), Math.floor(boxH / (lines.length * lh))));
  const photo = (s, i, cls) => s.photos[i]
    ? '<div class="kv-ph ' + cls + '"><img src="' + e(s.photos[i]) + '" alt=""></div>'
    : '<div class="kv-ph kv-empty ' + cls + '">' + SF.scene(P.uid(), i) + '</div>';
  const diamond = '<div class="kv-div"><i></i><b></b><i></i></div>';
  const dateText = (s) => e(s.dateUpper) + ' ' + e(s.dayUpper);
  const pill = (s, cls) => '<div class="kv-pill ' + cls + '"><span>' + dateText(s) + P.hijriHtml(s) + '</span>' + (s.timeColon ? '<i></i><b>' + e(s.timeColon) + '</b>' : '') + '</div>';
  const tail = (s) => (s.davet ? '<p class="kv-davet">' + e(s.davet) + '</p>' : '') + (s.note ? '<p class="kv-note' + (s.note.length > 72 ? ' kv-uz' : '') + '">' + e(s.note) + '</p>' : '');
  const titleHtml = (s, boxW, boxH) => { const px = titlePx(s.titleLines, boxW, boxH, 1.0); return '<h1 class="kv-title" style="font-size:' + px + 'px">' + s.titleLines.map((l) => '<span>' + e(l) + '</span>').join('') + '</h1>'; };
  const top = (s) => (s.top ? '<p class="kv-top' + (s.top.length > 44 ? ' kv-uz' : '') + '">' + e(s.top) + '</p>' : '') + (s.slogan ? '<p class="kv-slogan">' + e(s.slogan) + '</p>' : '');
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });
  const root = (id, s, w, h) => '<div class="poster tpl-kv tpl-kv-' + id + (s.titleLines.length > 2 ? ' kv-3' : '') + '" style="' + P.rootStyle(s, w || 1500, h || 2000) + '">';
  const box = (w, h, inner) => '<svg class="scene" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>' + A.GRAIN;
  // Koyu zemin: renk geçişi, üstten ışık huzmeleri ve altın hale. (cx) ışığın merkezi; h1: zeminin bittiği yer
  const deep = (w, h, cx, h1, extra) => { const u = P.uid(), H = h1 || h; return box(w, h, (H < h ? S.paper(u + 'a', w, h) + A.shadow('M0,0 H' + w + ' V' + H + ' H0 Z', 46, .07) : '') + S.defs(A.grad(u + 'd', [[0, A.mix('var(--primary)', 90, '#fff')], [.5, 'var(--primary)'], [1, S.DEEP]])) + '<svg x="0" y="0" width="' + w + '" height="' + H + '" viewBox="0 0 ' + w + ' ' + H + '">' + S.rectG(0, 0, w, H, u + 'd') + A.beams(u + 'b', cx, -120, Math.max(w, H) * 1.1, 22, .2, 10, 170) + A.glow(u + 'g', cx, 60, w * .6, H * .6, A.mix('var(--accent)', 70, '#ffe2a0'), .42) + '</svg>' + (H < h ? S.rect(0, H - 4, w, 8, 'fill:var(--accent)') : '') + (extra ? extra(u) : '')); };
  const light = (w, h, extra) => { const u = P.uid(); return box(w, h, S.paper(u, w, h) + A.beams(u + 'b', w / 2, -160, h, 22, .5, 10, 170) + (extra ? extra(u) : '')); };
  const lamps = (u, w, y, k) => A.lamp(u + 'x', 92, y, k, 0) + A.lamp(u + 'y', w - 92, y, k, 0);
  const make = (id, name, render, size) => ({ id, name, size: size || { w: 1500, h: 2000 }, types: ['kvfoto'], render });

  const klasik = make('kv-klasik', 'Klasik (yeşil başlık, kemerli fotoğraflar)', (s) =>
    root('klasik', s) + deep(1500, 2000, 750, 760) + '<div class="kv-tx">' + top(s) + diamond + titleHtml(s, 1180, 380) + '</div>' +
    photo(s, 0, 'kv-hero') + pill(s, 'kv-p1') +
    '<div class="kv-arches">' + photo(s, 1, 'kv-arch') + photo(s, 2, 'kv-arch') + photo(s, 3, 'kv-arch') + '</div>' +
    '<div class="kv-tail">' + diamond + tail(s) + '</div>' + foot(s) + '</div>');

  const ustte = make('kv-ustte', 'Tam sayfa fotoğraf', (s) =>
    root('ustte', s) + photo(s, 0, 'kv-full') + '<div class="kv-shade"></div>' +
    '<div class="kv-tx2">' + top(s) + titleHtml(s, 1200, 330) + '</div>' + pill(s, 'kv-p2') +
    '<div class="kv-rounds">' + photo(s, 1, 'kv-round') + photo(s, 2, 'kv-round') + photo(s, 3, 'kv-round') + '</div>' +
    '<div class="kv-tail kv-tail2">' + tail(s) + '</div>' + foot(s) + '</div>');

  const mozaik = make('kv-mozaik', 'Mozaik (dört fotoğraf)', (s) =>
    root('mozaik', s) + deep(1500, 2000, 750, 0, (u) => lamps(u, 1500, 90, .44)) + '<div class="kv-tx3">' + top(s) + titleHtml(s, 1150, 300) + '</div>' +
    '<div class="kv-mos">' + photo(s, 0, 'kv-m0') + photo(s, 1, 'kv-m1') + photo(s, 2, 'kv-m2') + photo(s, 3, 'kv-m3') + '</div>' +
    pill(s, 'kv-p3') + '<div class="kv-tail kv-tail3">' + tail(s) + '</div>' + foot(s) + '</div>');

  const serit = make('kv-serit', 'Fotoğraf şeridi', (s) =>
    root('serit', s) + deep(1500, 2000, 750) + '<div class="kv-strip">' + photo(s, 0, 'kv-s') + photo(s, 1, 'kv-s') + photo(s, 2, 'kv-s') + photo(s, 3, 'kv-s') + '</div>' +
    '<div class="kv-band"></div><div class="kv-tx4">' + top(s) + diamond + titleHtml(s, 1200, 400) + '</div>' + pill(s, 'kv-p5') +
    '<div class="kv-tail kv-tail5">' + tail(s) + '</div>' + foot(s) + '</div>');

  const polaroid = make('kv-polaroid', 'Hatıra fotoğrafları', (s) =>
    root('polaroid', s) + deep(1500, 2000, 750, 0, (u) => S.lights(u + 'l', [[-20, 500, 750, 490, 40, 8], [750, 490, 1520, 500, 40, 8]], 1)) + '<div class="kv-tx6">' + top(s) + titleHtml(s, 1150, 300) + '</div>' +
    [0, 1, 2, 3].map((i) => '<div class="kv-card kv-c' + i + '">' + photo(s, i, 'kv-cp') + '</div>').join('') +
    pill(s, 'kv-p6') + '<div class="kv-tail kv-tail6">' + tail(s) + '</div>' + foot(s) + '</div>');

  const bolme = make('kv-bolme', 'İki sütun (solda fotoğraflar)', (s) =>
    root('bolme', s) + deep(1500, 2000, 1100) + photo(s, 0, 'kv-b0') + photo(s, 1, 'kv-b1') + photo(s, 2, 'kv-b2') +
    '<div class="kv-col">' + top(s) + diamond + titleHtml(s, 640, 340) + '<div class="kv-pill kv-p7"><span>' + dateText(s) + '</span>' + (s.timeColon ? '<b>' + e(s.timeColon) + '</b>' : '') + '</div>' +
    photo(s, 3, 'kv-b3') + tail(s) + '</div>' + foot(s) + '</div>');

  const iki = make('kv-iki', 'İki fotoğraf (yan yana)', (s) =>
    root('iki', s) + deep(1500, 2000, 750, 800) + '<div class="kv-tx7">' + top(s) + diamond + titleHtml(s, 1200, 360) + '</div>' +
    '<div class="kv-duo">' + photo(s, 0, 'kv-d') + photo(s, 1, 'kv-d') + '</div>' + pill(s, 'kv-p8') +
    '<div class="kv-tail kv-tail8">' + tail(s) + '</div>' + foot(s) + '</div>');

  const yatay = make('kv-yatay', 'Yatay (2000×1500)', (s) =>
    root('yatay', s, 2000, 1500) + deep(2000, 1500, 420) + '<div class="kv-lp"><div class="kv-lt">' + top(s) + diamond + titleHtml(s, 740, 330) +
    '<div class="kv-pill kv-p9"><span>' + dateText(s) + '</span>' + (s.timeColon ? '<b>' + e(s.timeColon) + '</b>' : '') + '</div>' + tail(s) + '</div></div>' +
    photo(s, 0, 'kv-y0') + photo(s, 1, 'kv-y1') + photo(s, 2, 'kv-y2') + foot(s) + '</div>', { w: 2000, h: 1500 });

  const daire = make('kv-daire', 'Daireler (açık zemin)', (s) =>
    root('daire', s) + light(1500, 2000, (u) => lamps(u, 1500, 110, .46) + A.glow(u + 'h', 750, 880, 620, 620, A.mix('var(--accent)', 70, '#ffd98a'), .5)) + '<div class="kv-tx9">' + top(s) + diamond + titleHtml(s, 1200, 360) + '</div>' +
    photo(s, 0, 'kv-big') + pill(s, 'kv-p10') +
    '<div class="kv-row3">' + photo(s, 1, 'kv-sm') + photo(s, 2, 'kv-sm') + photo(s, 3, 'kv-sm') + '</div>' +
    '<div class="kv-tail kv-tail10">' + tail(s) + '</div>' + foot(s) + '</div>');

  const cerceve = make('kv-cerceve', 'Çerçeveli (açık zemin)', (s) =>
    root('cerceve', s) + light(1500, 2000) + '<div class="kv-fo"></div><div class="kv-fi"></div><div class="kv-tx11">' + top(s) + diamond + titleHtml(s, 1100, 330) + '</div>' +
    photo(s, 0, 'kv-ch') + pill(s, 'kv-p11') +
    '<div class="kv-row2">' + photo(s, 1, 'kv-c2') + photo(s, 2, 'kv-c2') + '</div>' +
    '<div class="kv-tail kv-tail11">' + tail(s) + '</div>' + foot(s) + '</div>');

  const hikaye = make('kv-hikaye', 'Hikaye (9:16, 1200×2133)', (s) =>
    root('hikaye', s, 1200, 2133) + deep(1200, 2133, 600) + '<div class="kv-tx12">' + top(s) + diamond + titleHtml(s, 1000, 330) + '</div>' +
    photo(s, 0, 'kv-sh') + pill(s, 'kv-p12') +
    '<div class="kv-row2 kv-row2h">' + photo(s, 1, 'kv-s2') + photo(s, 2, 'kv-s2') + '</div>' +
    '<div class="kv-tail kv-tail12">' + tail(s) + '</div>' + P.footerStrip(null, { address: s.address, ident: s.ident, compact: true }) + '</div>', { w: 1200, h: 2133 });

  const kare = make('kv-kare', 'Kare (1:1, 1500×1500)', (s) =>
    root('kare', s, 1500, 1500) + deep(1500, 1500, 750) + '<div class="kv-tx13">' + top(s) + titleHtml(s, 1200, 230) + '</div>' +
    '<div class="kv-arches kv-arches3">' + photo(s, 0, 'kv-k') + photo(s, 1, 'kv-k') + photo(s, 2, 'kv-k') + '</div>' + pill(s, 'kv-p13') +
    '<div class="kv-tail kv-tail13">' + tail(s) + '</div>' + foot(s) + '</div>', { w: 1500, h: 1500 });

  // Gün doğumu: aydınlık gökyüzü, iç içe altın kemerde fotoğraf (ya da sofra çizimi), koyu zeminde davet
  const sabah = make('kv-sabah', 'Sabah sofrası (gün doğumu)', (s) => {
    const u = P.uid(), extra = [1, 2, 3].filter((i) => s.photos[i]);
    return root('sabah' + (extra.length ? ' kv-has' : ''), s) + A.svg(S.dawn(u, 750, 800, 1290) + A.birds([[150, 560, 1.1], [212, 530, .8], [1310, 545, 1], [1366, 575, .7]], S.DEEP) + A.skyline(1250, 1.2, A.mix('var(--primary)', 40, A.mix('var(--accent)', 70, '#e98a55')), 77) + S.ground(u, 1240, A.mix('var(--accent)', 42, A.mix('var(--primary)', 70, '#b4552f')))) +
      '<div class="kv-tx14">' + top(s) + titleHtml(s, 1240, 330) + '</div>' + photo(s, 0, 'kv-sun') + pill(s, 'kv-p14') + (extra.length ? '<div class="kv-rowx">' + extra.map((i) => photo(s, i, 'kv-rx')).join('') + '</div>' : '') +
      '<div class="kv-tail kv-tail14">' + (extra.length ? '' : diamond) + tail(s) + '</div>' + foot(s) + '</div>';
  });

  const all = [sabah, klasik, ustte, mozaik, serit, polaroid, bolme, iki, yatay, daire, cerceve, hikaye, kare];
  if (isNode) module.exports = { sabah, klasik, ustte, mozaik, serit, polaroid, bolme, iki, yatay, daire, cerceve, hikaye, kare, all };
  else all.forEach((t) => window.Poster.templates.push(t));
})();
