(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const C = isNode ? require('./content.js') : window.Poster.content;
  const TH = isNode ? require('./theme.js') : window.Poster.theme;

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
        timeColon: colon,
        timeDot: dot,
        items,
        guestName: String(f.guestName || '').trim(),
        guestPhotoUrl: f.guestPhotoUrl || null,
        address: String(f.address || '').trim(),
        themeStyle: TH.themeToStyle(TH.validateTheme(f.theme || TH.DEFAULT_THEME)),
        bgPhotoUrl: f.bgPhotoUrl || null,
        bgDim: Number.isFinite(Number(f.bgDim)) && f.bgDim !== '' && f.bgDim != null ? Math.min(0.8, Math.max(0.35, Number(f.bgDim))) : 0.5
      }
    };
  }

  if (isNode) module.exports = { buildState };
  else (window.Poster = window.Poster || {}).buildState = buildState;
})();
