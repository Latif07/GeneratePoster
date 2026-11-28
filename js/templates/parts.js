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


  // Poster kök elemanının style'ı: boyut + tema değişkenleri
  function rootStyle(s, w, h) {
    return 'width:' + w + 'px;height:' + h + 'px;' + (s.themeStyle || '');
  }

  // Sade/ayetli düzenler için isteğe bağlı fotoğraf zemini + koyulaştırma katmanı
  function bgPhotoLayers(s) {
    if (!s.bgPhotoUrl) return '';
    return '<div class="bg-photo" style="background-image:url(\'' + e(s.bgPhotoUrl) + '\')"></div>' +
      '<div class="bg-dim" style="opacity:' + s.bgDim + '"></div>';
  }

  // Cami/kemer çizimi (satır içi SVG; renkler tema değişkenlerinden). uid: aynı sayfadaki posterler için benzersiz önek
  function archSvg(uid) {
    const id = (n) => uid + '-' + n;
    return '<svg class="arch" viewBox="0 0 810 690" aria-hidden="true">' +
      '<path d="M6,690 L6,312 C6,150 210,34 405,4 C600,34 804,150 804,312 L804,690" style="fill:none;stroke:var(--line)" stroke-width="2.5"/>' +
      '<g transform="translate(30,30)"><defs>' +
      '<clipPath id="' + id('arch') + '"><path d="M0,660 L0,300 C0,160 200,40 375,0 C550,40 750,160 750,300 L750,660 Z"/></clipPath>' +
      '<mask id="' + id('moon') + '"><rect width="750" height="660" fill="#fff"/><circle cx="402" cy="150" r="60" fill="#000"/></mask></defs>' +
      '<g clip-path="url(#' + id('arch') + ')">' +
      '<rect width="750" height="660" style="fill:var(--primary)"/>' +
      '<path d="M115,660 A260,260 0 0 1 635,660 Z" style="fill:var(--primary-soft)"/>' +
      '<g style="fill:var(--on-primary)"><circle cx="125" cy="205" r="3"/><circle cx="212" cy="112" r="3.5"/><circle cx="525" cy="84" r="3"/><circle cx="612" cy="174" r="4"/><circle cx="676" cy="302" r="3"/><circle cx="75" cy="318" r="3"/></g>' +
      '<circle cx="372" cy="170" r="66" style="fill:var(--sand)" mask="url(#' + id('moon') + ')" transform="translate(0,-14)"/>' +
      '<g style="fill:var(--primary-deep)"><path d="M90,660 L90,300 L104,262 L118,300 L118,660 Z"/><rect x="82" y="396" width="44" height="10"/>' +
      '<path d="M632,660 L632,300 L646,262 L660,300 L660,660 Z"/><rect x="624" y="396" width="44" height="10"/>' +
      '<path d="M225,600 C225,500 290,445 375,445 C460,445 525,500 525,600 Z"/><rect x="372" y="418" width="6" height="32"/>' +
      '<path d="M150,620 C150,580 175,556 195,556 C215,556 240,580 240,620 Z"/><path d="M510,620 C510,580 535,556 555,556 C575,556 600,580 600,620 Z"/><rect x="138" y="600" width="474" height="60"/></g>' +
      '<path d="M355,660 L355,628 C355,616 395,616 395,628 L395,660 Z" style="fill:var(--sand)"/>' +
      '</g></g></svg>';
  }

  const api = { rootStyle, bgPhotoLayers, archSvg, footerStrip, domeIcon, quoteInner, hadisBlock, addressLines, BISMILLAH, MERKEZ, LOGO };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).parts = api;
})();
