(function () {
  // Önizleme uyarısı: poster içeriği alt banda bindi mi, bir metin kutusundan taştı mı?
  // root: .poster öğesi. Döndürür: Türkçe uyarı cümleleri (boşsa sığıyor). Ölçek dönüşümü oranları bozmaz.
  const BLOCKS = ['.body', '.lower', '.kf-info', '.kart-lower', '.top', '.head', '.kf-head'];
  function problems(root) {
    if (!root) return [];
    const out = [];
    const ban = root.querySelector('.footer-strip, .foot, .band-off');
    const R = (el) => el.getBoundingClientRect();
    const unit = R(root).width / (root.offsetWidth || 1) || 1;
    if (ban) {
      const floor = R(ban).top;
      for (const sel of BLOCKS) {
        const el = root.querySelector(sel); if (!el) continue;
        const kids = el.children.length ? [...el.children] : [el];
        const bottom = Math.max(...kids.map((k) => R(k).bottom));
        if (bottom > floor + 2 * unit) { out.push('İçerik alt banda biniyor. Metni kısaltın veya satır sayısını azaltın.'); break; }
      }
    }
    const clipped = [...root.querySelectorAll('.title, .script, .who-name, .sp-name, .s-place, .notes li, .desc, .benefit, .tebrik, .sp-note, .subtitle')]
      .some((el) => el.scrollWidth > el.clientWidth + 3 && getComputedStyle(el).overflow !== 'visible');
    if (clipped) out.push('Bazı yazılar kutusuna sığmıyor. Daha kısa yazın.');
    return out;
  }
  const api = { problems };
  if (typeof module !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).fit = api;
})();
