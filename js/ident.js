(function () {
  // Kimlik ve alt bilgi: teşkilat (logo), birim, web/sosyal medya/e-posta. Saf mantık, DOM yok.
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const e = F.escapeHtml;

  const TESKILATLAR = [
    { id: 'merkez', label: 'Eğitim Merkezi', logo: null, name: '' },
    { id: 'sube', label: 'Şube', logo: 'assets/logo-sube.png', name: '' },
    { id: 'kadin', label: 'Kadınlar Kolları', logo: 'assets/logo-kadin.png', name: 'Kadınlar Kolları' },
    { id: 'genc', label: 'Gençlik Kolları', logo: 'assets/logo-genclik.png', name: 'Gençlik Kolları' }
  ];
  const BIRIMLER = ['Eğitim', 'İrşad', 'Kurumsal İletişim', 'Sosyal Hizmetler', 'Hac ve Umre', 'Teşkilatlanma'];
  const DEFAULT_IDENT = { sube: 'Enfield', teskilat: 'sube', birim: '', web: 'www.icmg.org.uk', social: '', email: '', band: true };

  const clip = (s, n) => String(s == null ? '' : s).trim().slice(0, n);

  // Bozuk/eksik alanları varsayılanla tamamlar
  function validateIdent(o) {
    const x = o && typeof o === 'object' ? o : {};
    return {
      sube: typeof x.sube === 'string' ? (clip(x.sube, 24) || DEFAULT_IDENT.sube) : DEFAULT_IDENT.sube,
      teskilat: TESKILATLAR.some((t) => t.id === x.teskilat) ? x.teskilat : DEFAULT_IDENT.teskilat,
      birim: clip(x.birim, 30),
      web: typeof x.web === 'string' ? clip(x.web, 40) : DEFAULT_IDENT.web,
      social: clip(x.social, 40),
      email: clip(x.email, 40),
      band: x.band !== false   // bottom logo band; on unless switched off
    };
  }

  // "Enfield" -> "ENFIELD ŞUBESİ" (Türkçe büyük harf)
  const subeUpper = (i) => i.sube.toLocaleUpperCase('en-GB') + ' ŞUBESİ';
  const teskilatOf = (id) => TESKILATLAR.find((t) => t.id === id) || TESKILATLAR[0];

  // Alt bandın sol metni: kurum adı + (dolu olan) web, sosyal medya, e-posta. En çok 3 satır (kurum adı + 2).
  function footLines(ident) {
    const i = validateIdent(ident);
    const extra = [i.web, [i.social, i.email].filter(Boolean).join(' · ')].filter(Boolean);
    return ['Islamic Community Millî Görüş'].concat(extra);
  }
  function footTextHtml(ident) {
    const lines = footLines(ident);
    return '<div class="foot-left' + (lines.length > 2 ? ' l3' : '') + '">' + lines.map((l) => '<span>' + e(l) + '</span>').join('') + '</div>';
  }

  // Eğitim Merkezi seçili ve birim yoksa null: şablon eski merkez logosunu kullanır.
  // Aksi halde: [logo] | ENFIELD ŞUBESİ / (teşkilat) / (birim)
  function lockupHtml(ident) {
    const i = validateIdent(ident), t = teskilatOf(i.teskilat);
    if (t.id === 'merkez' && !i.birim) return null;
    const logo = t.logo || 'assets/logo-sube.png';
    const lines = ['<b class="lk-sube">' + e(subeUpper(i)) + '</b>'];
    if (t.name) lines.push('<b class="lk-tes">' + e(t.name.toLocaleUpperCase('tr-TR')) + '</b>');
    if (i.birim) lines.push('<span class="lk-birim">' + e(i.birim) + '</span>');
    return '<div class="lockup"><img class="lk-logo" src="' + logo + '" alt="ICMG"><div class="lk-text lk-n' + lines.length + '">' + lines.join('') + '</div></div>';
  }

  // Poster üstündeki kurum adı: Eğitim Merkezi seçiliyse merkez adı, aksi halde şube adı
  function orgName(ident) { const i = validateIdent(ident); return i.teskilat === 'merkez' ? 'ICMG ENFIELD EĞİTİM MERKEZİ' : 'ICMG ' + subeUpper(i); }

  const api = { orgName, TESKILATLAR, BIRIMLER, DEFAULT_IDENT, validateIdent, footLines, footTextHtml, lockupHtml };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).ident = api;
})();
