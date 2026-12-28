(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('../format.js') : window.Poster.format;
  const Q = isNode ? require('../qr.js') : window.Poster.qr;
  const ID = isNode ? require('../ident.js') : window.Poster.ident;
  const e = F.escapeHtml;

  const LOGO = 'assets/logo-icmg-egitim-merkezi.png';

  // Standart alt banner (her posterde zorunlu): solda ICMG adı, (varsa) ek kurum logosu, (isteğe bağlı) ortada adres, sağda logo.
  // partnerUrl: ek kurum logosu veri URL'si; opts: {address: string, compact: boolean}
  function footerStrip(partnerUrl, opts) {
    const o = opts || {};
    if (bandHidden(o.ident)) return bandOff(o.address);
    const hasAddr = !!(o.address && addressLines(o.address));
    return '<div class="footer-strip' + (o.compact ? ' compact' : '') + (hasAddr ? ' has-addr' : '') + '">' +
      ID.footTextHtml(o.ident) +
      (partnerUrl ? '<img class="partner-logo" src="' + e(partnerUrl) + '" alt="">' : '') +
      (hasAddr ? '<div class="foot-addr">' + addressLines(o.address) + '</div>' : '') +
      brandLogo(o.ident, 'foot-logo') +
      '</div>';
  }

  // Logo band switched off: no logos or organisation text. A typed address stays as one slim line,
  // and the marker element lets posters.css hand the freed space back to the layout.
  const bandHidden = (ident) => !!ident && ident.band === false;
  function bandOff(address) {
    const lines = addressLines(address);
    return '<div class="band-off' + (lines ? ' has-addr' : '') + '">' + lines + '</div>';
  }

  // Sağdaki marka alanı: varsayılan kimlikte bugünkü logo görseli, aksi halde teşkilat/birim bloğu
  function brandLogo(ident, cls) {
    return ID.lockupHtml(ident) || '<img class="' + cls + '" src="' + LOGO + '" alt="ICMG Enfield Eğitim Merkezi">';
  }

  // Hicri tarih satırı (yalnızca s.showHijri açıkken ve tarih biliniyorsa)
  function hijriHtml(s) { return s.showHijri && s.hijriUpper ? '<span class="hj">' + e(s.hijriUpper) + '</span>' : ''; }

  // Link -> QR kod (satır içi SVG); boş/çok uzun link -> ''
  const qrSvg = (url) => Q.qrSvg(url) || '';

  function domeIcon() {
    return '<svg class="dome" viewBox="0 0 136 70" aria-hidden="true">' +
      '<path d="M8,62 A60,60 0 0 1 128,62" fill="none" style="stroke:var(--accent)" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M68,2 L68,14 M26,22 L34,30 M110,22 L102,30" style="stroke:var(--accent)" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M0,66 L136,66" style="stroke:var(--primary)" stroke-width="5"/></svg>';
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
  const merkez = (s) => ID.orgName(s && s.ident);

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


  let uidN = 0;
  const uid = () => 'p' + (++uidN);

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

  // Kemer çerçevesi (satır içi SVG; renkler tema değişkenlerinden). uid: aynı sayfadaki posterler için benzersiz önek.
  // inner: 750×660'lık, kemerle kırpılan alanın içine (zemin renginin üstüne) çizilen motif.
  function archFrame(uid, inner) {
    const id = (n) => uid + '-' + n;
    return '<svg class="arch" viewBox="0 0 810 690" aria-hidden="true">' +
      '<path d="M6,690 L6,312 C6,150 210,34 405,4 C600,34 804,150 804,312 L804,690" style="fill:none;stroke:var(--line)" stroke-width="2.5"/>' +
      '<g transform="translate(30,30)"><defs>' +
      '<clipPath id="' + id('arch') + '"><path d="M0,660 L0,300 C0,160 200,40 375,0 C550,40 750,160 750,300 L750,660 Z"/></clipPath>' +
      '</defs>' +
      '<g clip-path="url(#' + id('arch') + ')">' +
      '<rect width="750" height="660" style="fill:var(--primary)"/>' +
      inner +
      '</g></g></svg>';
  }

  const MOSQUE_INNER =
    '<path d="M115,660 A260,260 0 0 1 635,660 Z" style="fill:var(--primary-soft)"/>' +
    '<g style="fill:var(--on-primary)"><circle cx="125" cy="205" r="3"/><circle cx="212" cy="112" r="3.5"/><circle cx="525" cy="84" r="3"/><circle cx="612" cy="174" r="4"/><circle cx="676" cy="302" r="3"/><circle cx="75" cy="318" r="3"/></g>' +
    '<path d="M362.7,104.67 A66,66 0 1 0 428.74,203.71 A60,60 0 0 1 362.7,104.67 Z" style="fill:var(--sand)" transform="translate(0,-14)"/>' +
    '<g style="fill:var(--primary-deep)"><path d="M90,660 L90,300 L104,262 L118,300 L118,660 Z"/><rect x="82" y="396" width="44" height="10"/>' +
    '<path d="M632,660 L632,300 L646,262 L660,300 L660,660 Z"/><rect x="624" y="396" width="44" height="10"/>' +
    '<path d="M225,600 C225,500 290,445 375,445 C460,445 525,500 525,600 Z"/><rect x="372" y="418" width="6" height="32"/>' +
    '<path d="M150,620 C150,580 175,556 195,556 C215,556 240,580 240,620 Z"/><path d="M510,620 C510,580 535,556 555,556 C575,556 600,580 600,620 Z"/><rect x="138" y="600" width="474" height="60"/></g>' +
    '<path d="M355,660 L355,628 C355,616 395,616 395,628 L395,660 Z" style="fill:var(--sand)"/>';

  // 8 köşeli küçük yıldız (merkez 0,0)
  const STAR = 'M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z';
  const stars = (pts, fillVar) => '<g style="fill:var(' + fillVar + ')">' + pts.map((p) => '<path d="' + STAR + '" transform="translate(' + p[0] + ',' + p[1] + ') scale(' + (p[2] || 1) + ')"/>').join('') + '</g>';

  const HILAL_INNER =
    '<circle cx="375" cy="320" r="255" style="fill:var(--primary-soft)"/>' +
    '<path d="M376.4,180.01 A120,120 0 1 0 486.3,344.87 A100,100 0 1 1 376.4,180.01 Z" style="fill:var(--sand)"/>' +
    stars([[140, 150, 1.2], [600, 120, 1], [570, 430, 1.1], [180, 420, 0.9], [310, 520, 0.8], [470, 560, 0.7], [90, 300, 0.7]], '--on-primary') +
    '<path d="M0,660 L0,570 C150,530 250,600 375,570 C500,540 600,600 750,550 L750,660 Z" style="fill:var(--primary-deep)"/>';

  // Kermes: bayrak dizisi + çizgili çadır
  function garland() {
    const cols = ['--accent', '--sand', '--bronze', '--on-primary'];
    const q = (p0, c, p1, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]];
    let out = '<path d="M0,110 Q187,215 375,110 Q562,215 750,110" style="fill:none;stroke:var(--on-primary)" stroke-width="3"/>';
    let k = 0;
    [[[0, 110], [187, 215], [375, 110]], [[375, 110], [562, 215], [750, 110]]].forEach((seg) => {
      for (let i = 1; i <= 5; i++) {
        const pt = q(seg[0], seg[1], seg[2], i / 6);
        out += '<path d="M' + (pt[0] - 20).toFixed(1) + ',' + pt[1].toFixed(1) + ' L' + (pt[0] + 20).toFixed(1) + ',' + pt[1].toFixed(1) + ' L' + pt[0].toFixed(1) + ',' + (pt[1] + 46).toFixed(1) + ' Z" style="fill:var(' + cols[k++ % cols.length] + ')"/>';
      }
    });
    return out;
  }
  function tent() {
    let out = '<path d="M115,660 A260,260 0 0 1 635,660 Z" style="fill:var(--primary-soft)"/>';
    for (let i = 0; i < 6; i++) {
      const x = 150 + i * 75, c = i % 2 ? '--accent' : '--sand';
      out += '<path d="M375,250 L' + x + ',410 L' + (x + 75) + ',410 Z" style="fill:var(' + c + ')"/>';
      out += '<circle cx="' + (x + 37.5) + '" cy="410" r="37.5" style="fill:var(' + c + ')"/>';
    }
    out += '<circle cx="375" cy="240" r="11" style="fill:var(--accent)"/>';
    out += '<rect x="178" y="410" width="394" height="160" style="fill:var(--primary-deep)"/>';
    out += '<path d="M330,570 L330,490 Q375,440 420,490 L420,570 Z" style="fill:var(--sand)"/>';
    out += '<rect x="0" y="570" width="750" height="90" style="fill:var(--primary-deep)"/>';
    return out;
  }
  const KERMES_INNER = tent() + garland() + stars([[110, 330, 0.9], [650, 340, 0.9], [90, 470, 0.7], [665, 480, 0.7]], '--on-primary');

  const YILDIZ_INNER =
    '<circle cx="375" cy="330" r="270" style="fill:var(--primary-soft)"/>' +
    '<path d="M225,180 H525 V480 H225 Z M375,118 L587,330 L375,542 L163,330 Z" style="fill:var(--sand)"/>' +
    '<path d="M285,240 H465 V420 H285 Z M375,203 L502,330 L375,457 L248,330 Z" style="fill:var(--primary-deep)"/>' +
    '<circle cx="375" cy="330" r="62" style="fill:var(--accent)"/><circle cx="375" cy="330" r="34" style="fill:var(--primary-deep)"/>' +
    stars([[110, 120, 1.1], [640, 150, 1], [100, 560, 0.9], [650, 560, 0.9]], '--on-primary');

  const MOTIFS = { mosque: MOSQUE_INNER, hilal: HILAL_INNER, kermes: KERMES_INNER, yildiz: YILDIZ_INNER };
  const archSvg = (uid) => archFrame(uid, MOSQUE_INNER);
  const motifArt = (kind, uid) => archFrame(uid, MOTIFS[kind] || MOSQUE_INNER);

  // Küçük yuvarlak sembol (konuk fotoğrafı yokken yuvarlak içinde): kum rengi çizim
  function medallion(kind) {
    const g = {
      mosque: '<path d="M22,72 C22,48 36,38 50,38 C64,38 78,48 78,72 Z"/><rect x="48" y="26" width="4" height="13"/><rect x="12" y="42" width="6" height="30"/><rect x="82" y="42" width="6" height="30"/>',
      hilal: '<path d="M50.01,20.01 A30,30 0 1 0 76.47,64.11 A26,26 0 1 1 50.01,20.01 Z"/><path d="' + STAR + '" transform="translate(70,32) scale(0.6)"/>',
      kermes: '<path d="M50,26 L16,60 L84,60 Z"/><rect x="24" y="60" width="52" height="16"/><circle cx="50" cy="22" r="4"/>',
      yildiz: '<path d="M26,26 H74 V74 H26 Z M50,16 L84,50 L50,84 L16,50 Z"/>'
    };
    return '<svg class="medallion" viewBox="0 0 100 100" aria-hidden="true"><g style="fill:var(--sand)">' + (g[kind] || g.mosque) + '</g></svg>';
  }

  // Saat/yer satırları (1–3). style: 'colon' (A4) veya 'dot' (kemerli düzenler)
  function slotsBlock(s, style) {
    const rows = s.slots.map((r) =>
      '<div class="slot">' + (r.label ? '<span class="s-label">' + e(r.label) + '</span>' : '') +
      '<b class="s-time">' + e(style === 'dot' ? r.timeDot : r.timeColon) + '</b>' +
      (r.place ? '<span class="s-place">' + e(r.place) + '</span>' : '') + '</div>').join('');
    const range = s.slots.some((r) => r.timeColon.indexOf('–') >= 0) ? ' r' : '';
    return '<div class="slots n-' + Math.min(3, Math.max(1, s.slots.length)) + range + '">' + rows + '</div>';
  }

  // Madde listesi ve/veya açıklama (ikisi de yoksa boş)
  function notesBlock(s) {
    let h = '';
    if (s.notes && s.notes.length) h += '<ul class="notes' + (s.notes.length > 4 ? ' many' : '') + '">' + s.notes.map((n) => '<li>' + e(n) + '</li>').join('') + '</ul>';
    if (s.description) h += '<p class="desc">' + e(s.description) + '</p>';
    return h;
  }

  // Soluk 16 köşeli yıldız rozeti (boş alanları dolduran filigran); w×h poster boyutu
  function rosette(w, h, cx, cy, R) {
    const ring = (RR, r, n, op, sw) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : RR; pts.push(Math.round((cx + rr * Math.cos(a)) * 10) / 10 + ',' + Math.round((cy + rr * Math.sin(a)) * 10) / 10); } return '<polygon points="' + pts.join(' ') + '" style="fill:none;stroke:var(--accent);stroke-width:' + sw + ';stroke-opacity:' + op + '"/>'; };
    return '<svg class="rosette" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + ring(R, R * .8, 16, .55, 3) + ring(R * .84, R * .66, 16, .35, 2) + ring(R * .6, R * .48, 8, .3, 2) +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.round(R * .3) + '" style="fill:none;stroke:var(--accent);stroke-width:3;stroke-opacity:.5"/></svg>';
  }

  const api = { rosette, qrSvg, uid, rootStyle, bgPhotoLayers, archFrame, archSvg, motifArt, medallion, slotsBlock, notesBlock, footerStrip, bandHidden, bandOff, brandLogo, merkez, hijriHtml, domeIcon, quoteInner, hadisBlock, addressLines, BISMILLAH, MERKEZ, LOGO };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).parts = api;
})();
