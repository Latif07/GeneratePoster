(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const C = isNode ? require('./content.js') : window.Poster.content;
  const TH = isNode ? require('./theme.js') : window.Poster.theme;

  // Arka plan koyulaştırma: 0.35–0.8 (geçersizse 0.5)
  function clampDim(v) {
    return Number.isFinite(Number(v)) && v !== '' && v != null ? Math.min(0.8, Math.max(0.35, Number(v))) : 0.5;
  }

  function buildState(form) {
    const f = form || {};
    const errors = [];
    const parts = F.dateParts(f.date);
    if (!parts) errors.push('Lütfen geçerli bir tarih seçin.');
    const colon = F.formatTime(f.time, 'colon');
    const dot = F.formatTime(f.time, 'dot');
    if (!colon) errors.push('Saat geçersiz. Örnek: 06:45');
    if (errors.length) return { ok: false, errors };

    const list = f.content || C.CONTENT;
    const items = (f.itemIds || [])
      .map((id) => list.find((x) => x.id === id))
      .filter(Boolean)
      .slice(0, 2);

    return {
      ok: true,
      state: {
        dayName: parts.dayName,
        dayUpper: parts.dayUpper,
        dateUpper: parts.dateUpper,
        hijriUpper: parts.hijriUpper,
        timeColon: colon,
        timeDot: dot,
        items,
        guestName: String(f.guestName || '').trim(),
        guestPhotoUrl: f.guestPhotoUrl || null,
        address: String(f.address || '').trim(),
        themeStyle: TH.themeToStyle(TH.validateTheme(f.theme || TH.DEFAULT_THEME)),
        bgPhotoUrl: f.bgPhotoUrl || null,
        bgDim: clampDim(f.bgDim)
      }
    };
  }

  if (isNode) module.exports = { buildState, clampDim };
  else { const P = (window.Poster = window.Poster || {}); P.buildState = buildState; P.clampDim = clampDim; }
})();
