(function () {
  // Kahvaltı / ikram afişleri için üç düzen: Klasik (yeşil başlık + 3 kemer), Foto üstte, Mozaik
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const L = isNode ? require('./lst-parts.js') : window.Poster.lst;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const e = F.escapeHtml;

  // Büyük harf başlık için yaklaşık genişlik (em)
  const em = (str) => Array.from(str).reduce((w, ch) => w + (/[Iİ.,:;'!| ]/.test(ch) ? 0.36 : /[WM]/.test(ch) ? 1.0 : 0.76), 0);
  const titlePx = (lines, boxW, boxH, lh) => Math.max(56, Math.min(230, Math.floor(boxW / Math.max(1, ...lines.map(em))), Math.floor(boxH / (lines.length * lh))));
  const photo = (s, i, cls) => s.photos[i]
    ? '<div class="kv-ph ' + cls + '"><img src="' + e(s.photos[i]) + '" alt=""></div>'
    : '<div class="kv-ph kv-empty ' + cls + '"><span>' + L.icon(['fincan', 'yildiz', 'kitap', 'sohbet'][i]) + '</span></div>';
  const diamond = '<div class="kv-div"><i></i><b></b><i></i></div>';
  const dateText = (s) => e(s.dateUpper) + ' ' + e(s.dayUpper);
  const pill = (s, cls) => '<div class="kv-pill ' + cls + '"><span>' + dateText(s) + P.hijriHtml(s) + '</span>' + (s.timeColon ? '<i></i><b>' + e(s.timeColon) + '</b>' : '') + '</div>';
  const tail = (s) => (s.davet ? '<p class="kv-davet">' + e(s.davet) + '</p>' : '') + (s.note ? '<p class="kv-note">' + e(s.note) + '</p>' : '');
  const titleHtml = (s, boxW, boxH) => { const px = titlePx(s.titleLines, boxW, boxH, 1.0); return '<h1 class="kv-title" style="font-size:' + px + 'px">' + s.titleLines.map((l) => '<span>' + e(l) + '</span>').join('') + '</h1>'; };
  const top = (s) => (s.top ? '<p class="kv-top">' + e(s.top) + '</p>' : '') + (s.slogan ? '<p class="kv-slogan">' + e(s.slogan) + '</p>' : '');
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });
  const root = (id, s, w, h) => '<div class="poster tpl-kv tpl-kv-' + id + '" style="' + P.rootStyle(s, w || 1500, h || 2000) + '">';
  const make = (id, name, render, size) => ({ id, name, size: size || { w: 1500, h: 2000 }, types: ['kvfoto'], render });

  const klasik = make('kv-klasik', 'Klasik (yeşil başlık, kemerli fotoğraflar)', (s) =>
    root('klasik', s) + '<div class="kv-head"></div><div class="kv-tx">' + top(s) + diamond + titleHtml(s, 1180, 380) + '</div>' +
    photo(s, 0, 'kv-hero') + pill(s, 'kv-p1') +
    '<div class="kv-arches">' + photo(s, 1, 'kv-arch') + photo(s, 2, 'kv-arch') + photo(s, 3, 'kv-arch') + '</div>' +
    '<div class="kv-tail">' + diamond + tail(s) + '</div>' + foot(s) + '</div>');

  const ustte = make('kv-ustte', 'Tam sayfa fotoğraf', (s) =>
    root('ustte', s) + photo(s, 0, 'kv-full') + '<div class="kv-shade"></div>' +
    '<div class="kv-tx2">' + top(s) + titleHtml(s, 1200, 330) + '</div>' + pill(s, 'kv-p2') +
    '<div class="kv-rounds">' + photo(s, 1, 'kv-round') + photo(s, 2, 'kv-round') + photo(s, 3, 'kv-round') + '</div>' +
    '<div class="kv-tail kv-tail2">' + tail(s) + '</div>' + foot(s) + '</div>');

  const mozaik = make('kv-mozaik', 'Mozaik (dört fotoğraf)', (s) =>
    root('mozaik', s) + '<div class="kv-tx3">' + top(s) + titleHtml(s, 1150, 300) + '</div>' +
    '<div class="kv-mos">' + photo(s, 0, 'kv-m0') + photo(s, 1, 'kv-m1') + photo(s, 2, 'kv-m2') + photo(s, 3, 'kv-m3') + '</div>' +
    pill(s, 'kv-p3') + '<div class="kv-tail kv-tail3">' + tail(s) + '</div>' + foot(s) + '</div>');

  const serit = make('kv-serit', 'Fotoğraf şeridi', (s) =>
    root('serit', s) + '<div class="kv-strip">' + photo(s, 0, 'kv-s') + photo(s, 1, 'kv-s') + photo(s, 2, 'kv-s') + photo(s, 3, 'kv-s') + '</div>' +
    '<div class="kv-band"></div><div class="kv-tx4">' + top(s) + diamond + titleHtml(s, 1200, 400) + '</div>' + pill(s, 'kv-p5') +
    '<div class="kv-tail kv-tail5">' + tail(s) + '</div>' + foot(s) + '</div>');

  const polaroid = make('kv-polaroid', 'Hatıra fotoğrafları', (s) =>
    root('polaroid', s) + '<div class="kv-tx6">' + top(s) + titleHtml(s, 1150, 300) + '</div>' +
    [0, 1, 2, 3].map((i) => '<div class="kv-card kv-c' + i + '">' + photo(s, i, 'kv-cp') + '</div>').join('') +
    pill(s, 'kv-p6') + '<div class="kv-tail kv-tail6">' + tail(s) + '</div>' + foot(s) + '</div>');

  const bolme = make('kv-bolme', 'İki sütun (solda fotoğraflar)', (s) =>
    root('bolme', s) + photo(s, 0, 'kv-b0') + photo(s, 1, 'kv-b1') + photo(s, 2, 'kv-b2') +
    '<div class="kv-col">' + top(s) + diamond + titleHtml(s, 640, 340) + '<div class="kv-pill kv-p7"><span>' + dateText(s) + '</span>' + (s.timeColon ? '<b>' + e(s.timeColon) + '</b>' : '') + '</div>' +
    photo(s, 3, 'kv-b3') + tail(s) + '</div>' + foot(s) + '</div>');

  const iki = make('kv-iki', 'İki fotoğraf (yan yana)', (s) =>
    root('iki', s) + '<div class="kv-head2"></div><div class="kv-tx7">' + top(s) + diamond + titleHtml(s, 1200, 360) + '</div>' +
    '<div class="kv-duo">' + photo(s, 0, 'kv-d') + photo(s, 1, 'kv-d') + '</div>' + pill(s, 'kv-p8') +
    '<div class="kv-tail kv-tail8">' + tail(s) + '</div>' + foot(s) + '</div>');

  const yatay = make('kv-yatay', 'Yatay (2000×1500)', (s) =>
    root('yatay', s, 2000, 1500) + '<div class="kv-lp"><div class="kv-lt">' + top(s) + diamond + titleHtml(s, 740, 330) +
    '<div class="kv-pill kv-p9"><span>' + dateText(s) + '</span>' + (s.timeColon ? '<b>' + e(s.timeColon) + '</b>' : '') + '</div>' + tail(s) + '</div></div>' +
    photo(s, 0, 'kv-y0') + photo(s, 1, 'kv-y1') + photo(s, 2, 'kv-y2') + foot(s) + '</div>', { w: 2000, h: 1500 });

  const daire = make('kv-daire', 'Daireler (açık zemin)', (s) =>
    root('daire', s) + '<div class="kv-tx9">' + top(s) + diamond + titleHtml(s, 1200, 360) + '</div>' +
    photo(s, 0, 'kv-big') + pill(s, 'kv-p10') +
    '<div class="kv-row3">' + photo(s, 1, 'kv-sm') + photo(s, 2, 'kv-sm') + photo(s, 3, 'kv-sm') + '</div>' +
    '<div class="kv-tail kv-tail10">' + tail(s) + '</div>' + foot(s) + '</div>');

  const cerceve = make('kv-cerceve', 'Çerçeveli (açık zemin)', (s) =>
    root('cerceve', s) + '<div class="kv-fo"></div><div class="kv-fi"></div><div class="kv-tx11">' + top(s) + diamond + titleHtml(s, 1100, 330) + '</div>' +
    photo(s, 0, 'kv-ch') + pill(s, 'kv-p11') +
    '<div class="kv-row2">' + photo(s, 1, 'kv-c2') + photo(s, 2, 'kv-c2') + '</div>' +
    '<div class="kv-tail kv-tail11">' + tail(s) + '</div>' + foot(s) + '</div>');

  const hikaye = make('kv-hikaye', 'Hikaye (9:16, 1200×2133)', (s) =>
    root('hikaye', s, 1200, 2133) + '<div class="kv-tx12">' + top(s) + diamond + titleHtml(s, 1000, 330) + '</div>' +
    photo(s, 0, 'kv-sh') + pill(s, 'kv-p12') +
    '<div class="kv-row2 kv-row2h">' + photo(s, 1, 'kv-s2') + photo(s, 2, 'kv-s2') + '</div>' +
    '<div class="kv-tail kv-tail12">' + tail(s) + '</div>' + P.footerStrip(null, { address: s.address, ident: s.ident, compact: true }) + '</div>', { w: 1200, h: 2133 });

  const kare = make('kv-kare', 'Kare (1:1, 1500×1500)', (s) =>
    root('kare', s, 1500, 1500) + '<div class="kv-tx13">' + top(s) + titleHtml(s, 1200, 230) + '</div>' +
    '<div class="kv-arches kv-arches3">' + photo(s, 0, 'kv-k') + photo(s, 1, 'kv-k') + photo(s, 2, 'kv-k') + '</div>' + pill(s, 'kv-p13') +
    '<div class="kv-tail kv-tail13">' + tail(s) + '</div>' + foot(s) + '</div>', { w: 1500, h: 1500 });

  const all = [klasik, ustte, mozaik, serit, polaroid, bolme, iki, yatay, daire, cerceve, hikaye, kare];
  if (isNode) module.exports = { klasik, ustte, mozaik, serit, polaroid, bolme, iki, yatay, daire, cerceve, hikaye, kare, all };
  else all.forEach((t) => window.Poster.templates.push(t));
})();
