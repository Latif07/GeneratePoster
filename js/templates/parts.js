(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('../format.js') : window.Poster.format;
  const e = F.escapeHtml;

  const LOGO = 'assets/logo-icmg-egitim-merkezi.png';

  // Çerçeveli A4 posterlerin alt şeridi: solda ICMG adı, sağda logo.
  function footerStrip() {
    return '<div class="footer-strip">' +
      '<div class="foot-left"><span>Islamic Community Millî Görüş</span><span>www.icmg.org.uk</span></div>' +
      '<img class="foot-logo" src="' + LOGO + '" alt="ICMG Enfield Eğitim Merkezi">' +
      '</div>';
  }

  function domeIcon() {
    return '<svg class="dome" viewBox="0 0 136 70" aria-hidden="true">' +
      '<path d="M8,62 A60,60 0 0 1 128,62" fill="none" stroke="#c9a24a" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M68,2 L68,14 M26,22 L34,30 M110,22 L102,30" stroke="#c9a24a" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M0,66 L136,66" stroke="#0d5c46" stroke-width="5"/></svg>';
  }

  // Bir ayet/hadis öğesini kutu içeriği olarak basar. showAr: Arapça blok (yalnızca ayet için)
  function quoteInner(item, showAr) {
    let h = '';
    if (showAr && item.type === 'ayet' && item.ar) {
      const n = item.ar.length;
      h += '<p class="ar ' + (n <= 45 ? 'ar-l' : n <= 90 ? 'ar-m' : 'ar-s') + '" dir="rtl" lang="ar">' + e(item.ar) + '</p>';
    }
    h += '<p class="q-text ' + F.lengthClass(item.tr) + '">“' + e(item.tr) + '”</p>';
    h += '<p class="q-src">(' + e(item.source) + ')</p>';
    return h;
  }

  const BISMILLAH = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  const MERKEZ = 'ICMG ENFIELD EĞİTİM MERKEZİ';

  // Kemerli şablonlar: ayet/hadis bloğu (öğe yoksa boş string)
  function hadisBlock(item) {
    if (!item) return '';
    const prefix = item.type === 'hadis' ? 'Hadis-i Şerif · ' : '';
    return '<div class="hadis ' + F.lengthClass(item.tr) + '"><p class="h-text">“' + e(item.tr) + '”</p><p class="h-src">' + e(prefix + item.source) + '</p></div>';
  }

  // "197–205 High Street, Ponders End, EN3 4DZ" -> iki satır (ilk virgülde bölünür)
  function addressLines(addr) {
    const a = String(addr || '').trim();
    if (!a) return '';
    const i = a.indexOf(',');
    const parts = i < 0 ? [a] : [a.slice(0, i).trim(), a.slice(i + 1).trim()];
    return parts.map((x) => '<span>' + e(x) + '</span>').join('');
  }

  const api = { footerStrip, domeIcon, quoteInner, hadisBlock, addressLines, BISMILLAH, MERKEZ, LOGO };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).parts = api;
})();
