(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const e = F.escapeHtml;

  // Başlık uzunluğuna göre boyut sınıfı (tl-l ≤14, tl-m ≤24, tl-s daha uzun)
  const titleClass = (t) => (t.length <= 14 ? 'tl-l' : t.length <= 24 ? (t.length <= 16 ? 'tl-m tl-k' : 'tl-m') : 'tl-s');

  const bismillah = (s) => (s.bismillah ? '<p class="bismillah" dir="rtl" lang="ar">' + P.BISMILLAH + '</p>' : '');
  const scriptClass = (t) => (t.length <= 14 ? 'sc-l' : t.length <= 20 ? 'sc-m' : 'sc-s');
  const titleBlock = (s) => '<h1 class="title ' + titleClass(s.title) + '">' + e(s.title) + '</h1>' + (s.script ? '<p class="script ' + scriptClass(s.script) + '">' + e(s.script) + '</p>' : '');

  // Çerçeveli ve silüetli düzenlerde konuk: küçük yuvarlak fotoğraf + "ÖZEL KONUĞUMUZ" + ad (kemerli düzen kendi yuvarlağını kullanır)
  function guestBlock(s) {
    if (!s.guestName && !s.guestPhotoUrl) return '';
    return '<div class="guest">' + (s.guestPhotoUrl ? '<img class="guest-photo" src="' + e(s.guestPhotoUrl) + '" alt="">' : '') +
      (s.guestName ? '<div class="who"><p class="who-label">ÖZEL KONUĞUMUZ</p><p class="who-name">' + e(s.guestName) + '</p></div>' : '') + '</div>';
  }
  const datePill = (s) => '<div class="pill">' + e(s.dateUpper) + ' · ' + e(s.dayUpper) + P.hijriHtml(s) + '</div>';
  // QR satırı (bağlantı yoksa boş)
  const qrRow = (s) => { const q = P.qrSvg(s.qrUrl); return q ? '<div class="ev-qr">' + q + (s.qrNote ? '<p>' + e(s.qrNote) + '</p>' : '') + '</div>' : ''; };
  const noteBox = (s) => { const n = P.notesBlock(s); return n ? '<div class="notebox">' + n + '</div>' : ''; };

  // Rozet, yarar ve (istenirse) tebrik satırı
  function extras(s, withTebrik) {
    const h = (s.badge ? '<span class="badge">GİRİŞ ÜCRETSİZ</span>' : '') +
      (s.benefit ? '<p class="benefit">' + e(s.benefit) + '</p>' : '') +
      (withTebrik && s.tebrik ? '<p class="tebrik">' + e(s.tebrik) + '</p>' : '');
    return h ? '<div class="extras">' + h + '</div>' : '';
  }

  // İçerik yoğunluğu: çok satır/not/açıklama olan posterlerde yazılar kademeli küçülür (d0 normal, d1 sıkı, d2 çok sıkı)
  function density(s) {
    const longRows = s.slots.filter((r) => (r.place || '').length > 22 || (r.label || '').length > 14).length;
    const w = s.slots.length * 2 + longRows + s.notes.length + Math.ceil((s.description || '').length / 60) +
      (s.badge ? 1 : 0) + (s.qrUrl ? 5 : 0) + (s.benefit ? 1 : 0) + (s.tebrik ? 1 : 0) + (s.guestName || s.guestPhotoUrl ? 2 : 0);
    return w <= 9 ? 'd0' : w <= 14 ? 'd1' : w < 23 ? 'd2' : 'd2 d3';
  }

  const api = { qrRow, density, guestBlock, scriptClass, titleClass, bismillah, titleBlock, datePill, noteBox, extras };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).ev = api;
})();
