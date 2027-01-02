(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const F = isNode ? require('../format.js') : window.Poster.format;

  const T = {
    id: 'ev-kemer',
    name: 'Kemerli',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      const u = P.uid(), out = 'M150,955 V615 C150,355 350,160 750,75 C1150,160 1350,355 1350,615 V955 Z';
      const art = A.svg(S.night(u, 1856, 110, [[140, 60, 1360, 960], [220, 1100, 1280, 1700]]) + A.glow(u + 'g', 750, 560, 900, 800, A.mix('var(--accent)', 70, '#ffd98a'), .4) + S.rectG(0, 900, 1500, 960, u + 'z') + A.lamp(u + 'x', 74, 120, .34, 0) + A.lamp(u + 'y', 1426, 120, .34, 0) + (/d2/.test(EV.density(s)) ? '' : A.skyline(1856, .5, S.SIL, 77)) + A.shadow(out, 60, .09), A.grad(u + 'z', [[0, S.SIL, 0], [.4, S.SIL, .5], [.86, S.SIL, .6], [1, S.SIL, .1]]));
      const photo = s.guestPhotoUrl
        ? '<img class="guest-photo" src="' + F.escapeHtml(s.guestPhotoUrl) + '" alt="">'
        : '<svg class="medallion" viewBox="0 0 280 280" aria-hidden="true"><defs>' + A.grad(u + 'i', [[0, A.NIGHT], [.6, A.NIGHT_LOW], [1, A.mix('var(--accent)', 72, '#e8824e')]]) + '</defs><rect width="280" height="280" fill="url(#' + u + 'i)"/>' + A.glow(u + 'j', 140, 140, 150, 150, '#ffdf9a', .5) + S.place(u + 'o', s.type, 140, 236, s.type === 'kermes' ? .17 : .2, 'night') + '<rect y="234" width="280" height="50" style="fill:' + S.SIL + '"/></svg>';
      const who = s.guestName
        ? '<div class="who"><p class="who-label">ÖZEL KONUĞUMUZ</p><p class="who-name">' + F.escapeHtml(s.guestName) + '</p></div>'
        : '';
      return '<div class="poster tpl-ev tpl-ev-kemer ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' + art +
        '<svg class="panel" viewBox="0 0 1200 880" aria-hidden="true">' +
        '<path d="M0,880 L0,540 C0,280 200,85 600,0 C1000,85 1200,280 1200,540 L1200,880 Z" fill="url(#' + u + 'f)"/><defs>' + A.rgrad(u + 'f', [[0, '#fffdf6'], [.7, 'var(--paper)'], [1, A.mix('var(--sand)', 50, 'var(--paper)')]], 'cx=".5" cy=".35" r=".8"') + A.gold(u + 'e') + '</defs>' +
        '<path d="M36,880 L36,544 C36,320 236,130 600,44 C964,130 1164,320 1164,544 L1164,880" style="fill:none;stroke:url(#' + u + 'e)" stroke-width="6"/></svg>' +
        '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="photo-ring"><div class="photo">' + photo + '</div></div>' +
        '<div class="lower">' + who + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
