(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const F = isNode ? require('../format.js') : window.Poster.format;

  const SILHOUETTE = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="18" style="fill:var(--sand)"/><path d="M14,100 C14,68 30,58 50,58 C70,58 86,68 86,100 Z" style="fill:var(--sand)"/></svg>';

  const T = {
    id: 'konuklu',
    name: 'Özel konuklu',
    size: { w: 1500, h: 2000 },
    guest: true,
    maxItems: 1,
    render(s) {
      const photo = s.guestPhotoUrl
        ? '<img class="guest-photo" src="' + F.escapeHtml(s.guestPhotoUrl) + '" alt="">'
        : '<div class="guest-placeholder">' + SILHOUETTE + '</div>';
      const who = s.guestName
        ? '<p class="who-label">ÖZEL KONUĞUMUZ</p><p class="who-name ' + (s.guestName.length <= 24 ? 'n-l' : s.guestName.length <= 34 ? 'n-m' : 'n-s') + '">' + F.escapeHtml(s.guestName) + '</p>'
        : '';
      return '<div class="poster tpl-konuklu" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<svg class="panel" viewBox="0 0 1200 1050" aria-hidden="true">' +
        '<path d="M0,1050 L0,640 C0,330 200,100 600,0 C1000,100 1200,330 1200,640 L1200,1050 Z" style="fill:var(--bg)"/>' +
        '<path d="M36,1050 L36,644 C36,380 236,150 600,44 C964,150 1164,380 1164,644 L1164,1050" style="fill:none;stroke:var(--line)" stroke-width="2.5"/></svg>' +
        '<div class="head"><p class="bismillah" dir="rtl" lang="ar">' + P.BISMILLAH + '</p><p class="merkez">' + P.merkez(s) + '</p>' +
        '<h1 class="title">Sabah Namazı</h1><p class="script">Buluşması</p>' +
        '<div class="rule">NAMAZ · ZİKİR · DUA · İKRAM</div></div>' +
        '<div class="photo-ring"><div class="photo">' + photo + '</div></div>' +
        '<div class="lower"><div class="who">' + who + '</div>' + P.hadisBlock(s.items[0]) + '</div>' +
        '<div class="bar"><div class="saat"><small>SAAT</small><b>' + s.timeDot + '</b></div><i></i>' +
        '<div class="where"><strong>' + P.merkez(s) + '</strong><div class="addr">' + P.addressLines(s.address) + '</div></div></div>' +
        P.footerStrip(null, { compact: true, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
