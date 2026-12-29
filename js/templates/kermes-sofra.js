(function () {
  // Two kermes layouts with food imagery: Kermes sofrası (table seen from above) and Çay ocağı (stall counter).
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const EV = isNode ? require('./ev-parts.js') : window.Poster.ev;
  const F = isNode ? require('./food-art.js') : window.Poster.food;
  const at = F.at;

  const head = (s) => '<div class="head">' + EV.bismillah(s) + EV.titleBlock(s) + EV.datePill(s) + '</div>';
  const lower = (s) => '<div class="lower">' + EV.guestBlock(s) + P.slotsBlock(s, 'dot') + EV.noteBox(s) + EV.extras(s, true) + EV.qrRow(s) + '</div>';
  // The food leaves less room than other layouts have, so these two count their content more strictly
  function level(s) {
    const longRows = s.slots.filter((r) => (r.place || '').length > 22 || (r.label || '').length > 14).length;
    const w = s.slots.length * 2 + longRows + s.notes.length + Math.ceil((s.description || '').length / 40) + (s.badge ? 1 : 0) + (s.benefit ? 1 : 0) +
      (s.tebrik ? 1 : 0) + (s.qrUrl ? 5 : 0) + (s.guestName || s.guestPhotoUrl ? 4 : 0) + (s.bismillah ? 2 : 0) + (s.title.length > 16 ? 1 : 0);
    return w <= 8 ? 'd0' : w <= 12 ? 'd1' : w < 23 ? 'd2' : 'd2 d3';
  }
  const root = (id, s) => '<div class="poster tpl-ev tpl-ev-' + id + ' ' + level(s) + '" style="' + P.rootStyle(s, 1500, 2000) + '">';
  const foot = (s) => P.footerStrip(null, { address: s.address, ident: s.ident });
  const svg = (cls, box, inner) => '<svg class="' + cls + '" viewBox="' + box + '" aria-hidden="true">' + inner + '</svg>';

  // ---- 1) Kermes sofrası: the card with the details lies on a laid table ----
  function tableTop(u) {
    let coils = F.copperTray(u, 250);
    [[0, -108, 1], [-102, 58, 2], [102, 58, 3]].forEach(([x, y, seed], i) => { coils += at(x, y, i * 70, 1, F.borekCoil(u, seed)); });
    return F.defs(u) +
      at(190, 150, 0, 1.08, F.plate(u, 232) + at(0, 0, 0, .86, F.lahmacun(u, 4)) + F.sprig(-190, 118, -24, 1.7) + F.lemon(176, 110, 24, 1)) +
      at(1340, 180, 0, 1.08, coils) +
      at(590, 168, 0, 1.12, F.teaTop(u)) + at(880, 246, 14, 1.02, F.teaTop(u)) +
      F.sugar(742, 96, 12, 1.1) + F.sugar(800, 118, -24, 1) + F.sugar(1010, 92, 30, .9) + F.pistachios(468, 330, 9, 7, 52) + F.sprig(940, 84, 160, 1.2);
  }
  function tableBottom(u) {
    return at(205, 1760, 0, 1, F.baklavaTray(u, 286, 5)) + at(1262, 1748, -9, 1.02, F.gozleme(u, 8)) +
      at(678, 1760, 0, .96, F.teaTop(u)) + at(912, 1790, -30, 1, F.lemon(0, 0, 0, 1.1)) + F.sprig(830, 1706, -40, 1.5) + F.pistachios(555, 1676, 12, 8, 48) + F.sugar(890, 1692, 18, 1);
  }
  const sofra = {
    id: 'ev-sofra', name: 'Kermes sofrası (ikramlar)', size: { w: 1500, h: 2000 }, types: ['kermes'],
    render(s) {
      const u = P.uid() + '-';
      return root('sofra', s) + svg('sf-food sf-top', '0 0 1500 2000', tableTop(u)) + svg('sf-food sf-bot', '0 0 1500 2000', tableBottom(u)) +
        '<div class="sf-card"></div><div class="col">' + head(s) + lower(s) + '</div>' + foot(s) + '</div>';
    }
  };

  // ---- 2) Çay ocağı: details above, the stall counter with tea and sweets below ----
  function bunting() {
    const cols = ['var(--primary)', 'var(--accent)', 'var(--bronze)'];
    let s = '<path d="M0,22 Q375,96 750,30 Q1125,96 1500,22" style="fill:none;stroke:var(--ink-soft);stroke-width:3"/>';
    for (let i = 0; i < 20; i++) {
      const t = ((i % 10) + .5) / 10, x0 = i < 10 ? 0 : 750, y0 = i < 10 ? 22 : 30, y1 = i < 10 ? 30 : 22;
      const x = x0 + t * 750, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * 96 + t * t * y1;
      s += '<path d="M' + (x - 27) + ',' + y + ' L' + (x + 27) + ',' + y + ' L' + x + ',' + (y + 56) + ' Z" style="fill:' + cols[i % 3] + '"/>';
    }
    return s;
  }
  function counter(u) {
    let s = '<rect x="0" y="1760" width="1500" height="93" fill="url(#' + u + 'wood)"/><rect x="0" y="1744" width="1500" height="26" fill="#c79059"/><rect x="0" y="1768" width="1500" height="6" fill="#4d2a12" opacity=".55"/>';
    for (let x = 118; x < 1500; x += 236) s += '<rect x="' + x + '" y="1774" width="4" height="79" fill="#4d2a12" opacity=".4"/>';
    for (let y = 1794; y < 1850; y += 22) s += '<path d="M0,' + y + ' C300,' + (y + 9) + ' 700,' + (y - 9) + ' 1500,' + (y + 4) + '" fill="none" stroke="#4d2a12" stroke-width="2" opacity=".25"/>';
    return s;
  }
  function goods(u) {
    return at(196, 1752, 0, 1, F.teapot(u)) + F.steam(46, 1486, .75) +
      at(1052, 1750, 0, 1.06, F.baklavaStand(u, 6)) + at(628, 1754, 0, 1.02, F.borekStack(u, 3)) +
      at(1366, 1752, 0, .92, F.lokum(u, 2)) +
      at(398, 1782, 0, 1.02, F.teaGlass(u)) + F.steam(398, 1560, .7) + at(846, 1796, 0, .9, F.teaGlass(u)) + F.steam(846, 1602, .62) +
      F.sprig(1180, 1790, -8, 1.3) + F.pistachios(1236, 1780, 21, 6, 40) + F.sugar(520, 1790, 14, .9) + F.sugar(566, 1806, -20, .8);
  }
  const tezgah = {
    id: 'ev-tezgah', name: 'Çay ocağı tezgâhı', size: { w: 1500, h: 2000 }, types: ['kermes'],
    render(s) {
      const u = P.uid() + '-';
      return root('tezgah', s) + svg('flags', '0 0 1500 2000', bunting()) + svg('counter', '0 0 1500 2000', F.defs(u) + counter(u)) + svg('goods', '0 0 1500 2000', goods(u)) +
        '<div class="col">' + head(s) + lower(s) + '</div>' + foot(s) + '</div>';
    }
  };

  if (isNode) module.exports = { sofra, tezgah };
  else { window.Poster.templates.push(sofra); window.Poster.templates.push(tezgah); }
})();
