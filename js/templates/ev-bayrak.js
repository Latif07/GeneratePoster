(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const A = isNode ? require('./sahne.js') : window.Poster.sahne;
  const S = isNode ? require('./ev-sahne.js') : window.Poster.evs;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const D = isNode ? require('./ev-deco.js') : window.Poster.deco;

  const T = {
    id: 'ev-bayrak',
    name: 'Bayraklı şenlik',
    size: { w: 1500, h: 2000 },
    types: ['bayram', 'bayramlasma', 'kermes', 'etkinlik'],
    render(s) {
      const u = P.uid(), C = ['var(--primary)', 'var(--accent)', 'var(--bronze)'];
      const bits = Array.from({ length: 34 }, (_, i) => [i % 2 ? 1290 + (i * 53) % 190 : 20 + (i * 47) % 190, 300 + (i * 97) % 620, (i * 61) % 180, C[i % 3]]);
      const art = A.svg(S.dawn(u, 750, 1560, 1856) + (s.type === 'bayram' ? '' : S.confetti(bits)) + (/d3/.test(EV.density(s)) ? A.skyline(1856, .5, A.mix('var(--primary)', 45, 'var(--accent)'), 77) : S.place(u, s.type, 750, 1856, /d2/.test(EV.density(s)) ? .36 : .5, 'dawn')) + S.bunting(u) + (s.type === 'bayram' ? '' : S.balloons(u + 'b')));
      return '<div class="poster tpl-ev tpl-ev-bayrak ' + EV.density(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">' + art +
        '<div class="head">' + (s.type === 'bayram' ? EV.bismillah(s) : '') + EV.titleBlock(s) + EV.datePill(s) + '</div>' +
        '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>' +
        P.footerStrip(null, { address: s.address, ident: s.ident }) + '</div>';
    }
  };
  if (isNode) module.exports = T;
  else window.Poster.templates.push(T);
})();
