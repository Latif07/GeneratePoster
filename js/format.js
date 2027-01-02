(function () {
  const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const upper = (s) => s.toLocaleUpperCase('tr-TR');
  const pad = (n) => String(n).padStart(2, '0');

  function formatTime(input, style) {
    const m = /^(\d{1,2})[:.,]?(\d{2})$/.exec(String(input == null ? '' : input).trim());
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h > 23 || min > 59) return null;
    return pad(h) + (style === 'dot' ? '.' : ':') + pad(min);
  }

  function dateParts(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    const dayName = DAYS[dt.getUTCDay()];
    return { dayName, dayUpper: upper(dayName), dateUpper: d + ' ' + upper(MONTHS[mo - 1]) + ' ' + y, hijriUpper: hijri(dt) };
  }

  // Hicri (Ümmülkura) tarih, örn. "19 CEMAZİYELAHİR 1448"; desteklenmiyorsa ''
  function hijri(dt) {
    try {
      const fmt = new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      if (!/islamic/.test(fmt.resolvedOptions().calendar)) return '';
      const p = fmt.formatToParts(dt);
      const g = (t) => (p.find((x) => x.type === t) || {}).value || '';
      return upper((parseInt(g('day'), 10) + ' ' + g('month') + ' ' + g('year')).trim());
    } catch (e) { return ''; }
  }

  // İki tarih (YYYY-MM-DD) -> aralık gösterimi; bitiş başlangıçtan sonra değilse null
  // Aynı ay: "5–7 HAZİRAN 2026"; farklı ay: "30 HAZİRAN – 2 TEMMUZ 2026"; farklı yıl: tam tarihler
  function dateRange(a, b) {
    const pa = dateParts(a), pb = dateParts(b);
    if (!pa || !pb || String(b) <= String(a)) return null;
    const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number);
    let dateUpper;
    if (y1 === y2 && m1 === m2) dateUpper = d1 + '–' + d2 + ' ' + upper(MONTHS[m1 - 1]) + ' ' + y1;
    else if (y1 === y2) dateUpper = d1 + ' ' + upper(MONTHS[m1 - 1]) + ' – ' + d2 + ' ' + upper(MONTHS[m2 - 1]) + ' ' + y1;
    else dateUpper = pa.dateUpper + ' – ' + pb.dateUpper;
    return { dayName: pa.dayName + ' – ' + pb.dayName, dayUpper: pa.dayUpper + ' – ' + pb.dayUpper, dateUpper, hijriUpper: pa.hijriUpper };
  }

  // Kısa tarih: "5 Haziran" / "5–7 Haziran" / "30 Haziran – 2 Temmuz" (bitiş geçersizse yalnız başlangıç); geçersizse null
  function dateShort(a, b) {
    if (!dateParts(a)) return null;
    const [y1, m1, d1] = a.split('-').map(Number);
    if (b && dateRange(a, b)) {
      const [y2, m2, d2] = b.split('-').map(Number);
      if (y1 === y2 && m1 === m2) return d1 + '–' + d2 + ' ' + MONTHS[m1 - 1];
      return d1 + ' ' + MONTHS[m1 - 1] + (y1 === y2 ? '' : ' ' + y1) + ' – ' + d2 + ' ' + MONTHS[m2 - 1] + (y1 === y2 ? '' : ' ' + y2);
    }
    return d1 + ' ' + MONTHS[m1 - 1];
  }

  function fileNameFor(iso, slug) {
    return (slug || 'sabah-namazi') + '-' + iso + '.png';
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function lengthClass(text) {
    const n = String(text || '').length;
    return n <= 110 ? 'len-l' : n <= 200 ? 'len-m' : 'len-s';
  }

  // Yerel saate göre bir sonraki Pazar (bugün Pazar ise bugün), 'YYYY-MM-DD'
  const localIso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function nextSunday(from) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
    return localIso(d);
  }

  const api = { formatTime, dateParts, dateRange, dateShort, fileNameFor, escapeHtml, lengthClass, localIso, nextSunday };
  if (typeof module !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).format = api;
})();
