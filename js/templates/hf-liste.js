(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const L = isNode ? require('./lst-parts.js') : window.Poster.lst;
  const e = L.e;
  const ICO = { 1: 'erkek', 2: 'kadin', 3: 'kubbe', 4: 'cocuk' };

  const T = {
    id: 'hf-liste',
    name: 'Haftalık çizelge',
    size: { w: 1600, h: 2000 },
    types: ['haftalik'],
    render(s) {
      const k = s.total <= 8 ? 'd0' : s.total <= 10 ? 'd1' : 'd2';
      const secs = s.sections.map((sec) => {
        const hl = sec.n === 4;
        const rows = sec.rows.map((r) => {
          const sub = [r.yer, r.etiket].filter(Boolean).map(e).join(' <i>·</i> ');
          const long = r.saat && !/\d/.test(r.saat);
          return '<div class="hf-row">' +
            '<div class="hf-day">' + e(r.gun) + '</div>' +
            '<span class="hf-ico">' + L.icon(ICO[sec.n]) + '</span>' +
            '<div class="hf-main"><p class="hf-name">' + e(r.etkinlik) + '</p>' + (sub ? '<p class="hf-meta">' + sub + '</p>' : '') + '</div>' +
            '<div class="hf-time' + (long ? ' txt' : '') + '">' + e(r.saat) + '</div></div>';
        }).join('');
        return '<section class="hf-sec s' + sec.n + (hl ? ' hl' : '') + '" style="flex:' + sec.rows.length + ' 1 auto">' +
          (sec.title ? '<h2><i></i><span>' + e(sec.title) + '</span></h2>' : '') + '<div class="hf-rows">' + rows + '</div></section>';
      }).join('');
      return '<div class="poster tpl-hf ' + k + '" style="' + P.rootStyle(s, 1600, 2000) + '">' +
        '<header class="hf-head"><p class="hf-bism" dir="rtl" lang="ar">' + P.BISMILLAH + '</p><i class="hf-rule"><b></b></i>' +
        '<h1>' + e(s.title) + '</h1>' + (s.sub ? '<p class="hf-sub">' + e(s.sub) + '</p>' : '') + '</header>' +
        '<div class="hf-body">' + secs + '</div>' +
        P.footerStrip(null, { ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
