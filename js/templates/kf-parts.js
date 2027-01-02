(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const I = isNode ? require('../icons.js') : window.Poster.icons;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const e = F.escapeHtml;

  // Başlık uzunluğuna göre boyut sınıfı: tl-l ≤16, tl-m ≤30, tl-s daha uzun
  // Konuşmacı adı ve etiket uzunluğuna göre boyut sınıfları (uzun ad kelime ortasından bölünmesin, bloklar taşmasın)
  const nameClass = (n) => (n.length <= 18 ? 'sn-l' : n.length <= 28 ? 'sn-m' : 'sn-s');
  const tagClass = (t) => (t.length <= 10 ? 'tg-l' : t.length <= 14 ? 'tg-m' : 'tg-s');
  const titleClass = (t) => (t.length <= 16 ? 'tl-l' : t.length <= 30 ? 'tl-m' : 'tl-s');

  // İçerik yoğunluğu: çok uzun/çok satırlı içerikte yazılar kademeli küçülür (d0 normal, d1 sıkı, d2 çok sıkı)
  function density(s) {
    const w = (s.title.length > 40 ? 2 : s.title.length > 24 ? 1 : 0) + (s.subtitle.length > 50 ? 1 : 0) + (s.eyebrow.length > 35 ? 1 : 0) +
      (s.slots.length - 1) * 2 + (s.venue.length > 40 ? 1 : 0) + (s.venueAddress.length > 50 ? 1 : 0) + (s.speaker && s.speaker.note ? 1 : 0) +
      (s.script.length > 24 ? 1 : 0);
    return w <= 1 ? 'd0' : w <= 4 ? 'd1' : 'd2';
  }

  const eyebrow = (s) => (s.eyebrow ? '<p class="eyebrow">' + e(s.eyebrow) + '</p>' : '');
  const tag = (s) => (s.tag ? '<div class="kf-tag"><span class="' + tagClass(s.tag) + '">' + e(s.tag) + '</span></div>' : '');
  const titleBlock = (s) => '<h1 class="title ' + titleClass(s.title) + '">' + e(s.title) + '</h1>' +
    (s.script ? '<p class="script">' + e(s.script) + '</p>' : '') + (s.subtitle ? '<p class="subtitle">' + e(s.subtitle) + '</p>' : '');
  const badge = (s) => (s.badge ? '<div class="kf-badge"><span>' + e(s.badge) + '</span></div>' : '');

  function speakerBlock(s) {
    const sp = s.speaker;
    if (!sp) return '';
    return '<div class="speaker">' + (sp.label ? '<p class="sp-label">' + e(sp.label) + (sp.label.slice(-1) === ':' ? '' : ':') + '</p>' : '') +
      (sp.title ? '<p class="sp-title">' + e(sp.title) + '</p>' : '') + (sp.name ? '<p class="sp-name ' + nameClass(sp.name) + '">' + e(sp.name) + '</p>' : '') +
      (sp.note ? '<p class="sp-note">' + e(sp.note) + '</p>' : '') + '</div>';
  }

  // Konuşmacı fotoğrafı; yoksa mikrofon simgeli yer tutucu; konuşmacı hiç yoksa süs paneli
  function photoBlock(s) {
    if (s.speaker && s.speaker.photoUrl) return '<img class="speaker-photo" src="' + e(s.speaker.photoUrl) + '" alt="">';
    if (s.speaker) return '<div class="sp-ph">' + S.mic(P.uid()) + '</div>';
    return '<div class="sp-ph sp-deco">' + S.mic(P.uid()) + '</div>';
  }

  function qrBlock(s) {
    const svg = P.qrSvg(s.qrUrl);
    return svg ? '<div class="qr-box">' + svg + (s.qrNote ? '<p class="qr-note">' + e(s.qrNote) + '</p>' : '') + '</div>' : '';
  }

  const dateLine = (s) => e(s.dateUpper) + ' · ' + e(s.dayUpper) + P.hijriHtml(s);
  const timeLines = (s) => s.slots.map((r) => '<span class="t">' + (r.label ? '<i>' + e(r.label) + '</i> ' : '') + e(r.timeColon) + '</span>').join('');
  const dateInfo = (s) => '<div class="info i-date">' + I.iconSvg('takvim') + '<div><b>' + e(s.dateUpper) + '</b><span>' + e(s.dayUpper) + '</span>' + P.hijriHtml(s) + '</div></div>';
  const timeInfo = (s) => '<div class="info i-time">' + I.iconSvg('saat') + '<div>' + timeLines(s) + '</div></div>';
  const venueInfo = (s) => (s.venue || s.venueAddress
    ? '<div class="info i-venue">' + I.iconSvg('konum') + '<div>' + (s.venue ? '<b>' + e(s.venue) + '</b>' : '') + (s.venueAddress ? '<span>' + e(s.venueAddress) + '</span>' : '') + '</div></div>' : '');

  // kf-buyuk alt şeridindeki yeşil hapları
  // Tek oturumda "CUMARTESİ · 19:00", birden fazla oturumda gün adı ve etiketli satırlar
  function pillLines(s) {
    if (s.slots.length === 1) return '<span>' + e(s.dayUpper) + ' · ' + e(s.slots[0].timeColon) + '</span>';
    return '<span>' + e(s.dayUpper) + '</span>' + timeLines(s);
  }
  const pillDate = (s) => '<div class="pill pill-dt">' + I.iconSvg('takvim') + '<div><b>' + e(s.dateUpper) + '</b>' + pillLines(s) + P.hijriHtml(s) + '</div></div>';
  const pillVenue = (s) => (s.venue || s.venueAddress
    ? '<div class="pill pill-v">' + I.iconSvg('konum') + '<div>' + (s.venue ? '<b>' + e(s.venue) + '</b>' : '') + (s.venueAddress ? '<span>' + e(s.venueAddress) + '</span>' : '') + '</div></div>' : '');

  const api = { nameClass, tagClass, pillDate, pillVenue, titleClass, density, eyebrow, tag, titleBlock, badge, speakerBlock, photoBlock, qrBlock, dateLine, timeLines, dateInfo, timeInfo, venueInfo };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).kf = api;
})();
