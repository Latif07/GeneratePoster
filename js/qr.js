(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const qrcode = isNode ? require('../vendor/qrcode.js') : window.qrcode;
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];   // Türkçe karakterler için

  const MAX = 200;

  // Link/metin -> satır içi SVG QR kod (siyah modül, beyaz zemin, sessiz bölge). Boş/çok uzun metin -> null.
  // Renkler bilerek sabittir: taranabilirlik temaya bağlı değildir.
  function qrSvg(text, opts) {
    const t = String(text == null ? '' : text).trim();
    if (!t || t.length > MAX) return null;
    const q = qrcode(0, 'M');
    q.addData(t);
    q.make();
    const n = q.getModuleCount();
    const quiet = opts && Number.isFinite(opts.quiet) ? opts.quiet : 4;
    const size = n + 2 * quiet;
    let d = '';
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (!q.isDark(r, c)) { c++; continue; }
        let len = 0;
        while (c + len < n && q.isDark(r, c + len)) len++;
        d += 'M' + (c + quiet) + ',' + (r + quiet) + 'h' + len + 'v1h-' + len + 'z';
        c += len;
      }
    }
    return '<svg class="qr" viewBox="0 0 ' + size + ' ' + size + '" shape-rendering="crispEdges" role="img" aria-label="QR kod">' +
      '<rect width="' + size + '" height="' + size + '" fill="#fff"/><path fill="#000" d="' + d + '"/></svg>';
  }

  const api = { qrSvg, maxLength: MAX };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).qr = api;
})();
