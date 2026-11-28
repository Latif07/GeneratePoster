(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const F = isNode ? require('../format.js') : window.Poster.format;

  const T = {
    id: 'ev-kemer',
    name: 'Kemerli',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      const photo = s.guestPhotoUrl
        ? '<img class="guest-photo" src="' + F.escapeHtml(s.guestPhotoUrl) + '" alt="">'
        : P.medallion(s.motif);
      const who = s.guestName
        ? '<div class="who"><p class="who-label">ÖZEL KONUĞUMUZ</p><p class="who-name">' + F.escapeHtml(s.guestName) + '</p></div>'
        : '';
      return '<div class="poster tpl-ev tpl-ev-kemer ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' +
        '<svg class="panel" viewBox="0 0 1200 880" aria-hidden="true">' +
        '<path d="M0,880 L0,540 C0,280 200,85 600,0 C1000,85 1200,280 1200,540 L1200,880 Z" style="fill:var(--bg)"/>' +
        '<path d="M36,880 L36,544 C36,320 236,130 600,44 C964,130 1164,320 1164,544 L1164,880" style="fill:none;stroke:var(--line)" stroke-width="2.5"/></svg>' +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="photo-ring"><div class="photo">' + photo + '</div></div>' +
        '<div class="lower">' + who + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + '</div>' +
        '<div class="bar"><strong>' + P.MERKEZ + '</strong><div class="addr">' + P.addressLines(s.address) + '</div></div>' +
        '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
