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
    return { dayName, dayUpper: upper(dayName), dateUpper: d + ' ' + upper(MONTHS[mo - 1]) + ' ' + y };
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
  function nextSunday(from) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  const api = { formatTime, dateParts, fileNameFor, escapeHtml, lengthClass, nextSunday };
  if (typeof module !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).format = api;
})();
