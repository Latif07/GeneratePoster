(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const e = F.escapeHtml;

  // Başlık uzunluğuna göre boyut sınıfı (tl-l ≤14, tl-m ≤24, tl-s daha uzun)
  const titleClass = (t) => (t.length <= 14 ? 'tl-l' : t.length <= 24 ? 'tl-m' : 'tl-s');

  const bismillah = (s) => (s.bismillah ? '<p class="bismillah" dir="rtl" lang="ar">' + P.BISMILLAH + '</p>' : '');
  const titleBlock = (s) => '<h1 class="title ' + titleClass(s.title) + '">' + e(s.title) + '</h1>' + (s.script ? '<p class="script">' + e(s.script) + '</p>' : '');
  const datePill = (s) => '<div class="pill">' + e(s.dateUpper) + ' · ' + e(s.dayUpper) + '</div>';
  const noteBox = (s) => { const n = P.notesBlock(s); return n ? '<div class="notebox">' + n + '</div>' : ''; };

  // Rozet, yarar ve (istenirse) tebrik satırı
  function extras(s, withTebrik) {
    const h = (s.badge ? '<span class="badge">GİRİŞ ÜCRETSİZ</span>' : '') +
      (s.benefit ? '<p class="benefit">' + e(s.benefit) + '</p>' : '') +
      (withTebrik && s.tebrik ? '<p class="tebrik">' + e(s.tebrik) + '</p>' : '');
    return h ? '<div class="extras">' + h + '</div>' : '';
  }

  const api = { titleClass, bismillah, titleBlock, datePill, noteBox, extras };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).ev = api;
})();
