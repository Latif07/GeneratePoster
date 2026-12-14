(function () {
  // Bayram/kermes düzenleri için süs çizimleri: satır içi SVG, renkler tema değişkenlerinden (mask kullanılmaz).
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const f = (n) => Math.round(n * 10) / 10;
  const V = (name, op) => 'fill:var(--' + name + ')' + (op ? ';fill-opacity:' + op : '');
  const SW = (name, w) => 'fill:none;stroke:var(--' + name + ');stroke-width:' + w;

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // Sekiz köşeli yıldız (iki kare)
  function star8(cx, cy, r, style) {
    const sq = (rot) => { const pts = []; for (let i = 0; i < 4; i++) { const a = rot + i * Math.PI / 2; pts.push(f(cx + r * Math.cos(a)) + ',' + f(cy + r * Math.sin(a))); } return pts.join(' '); };
    return '<polygon points="' + sq(Math.PI / 4) + '" style="' + style + '"/><polygon points="' + sq(0) + '" style="' + style + '"/>';
  }
  // Hilal: dış daire eksi kaydırılmış iç daire (path)
  function crescent(cx, cy, r, style) {
    const x = cx + r * 0.38;
    return '<path d="M' + f(cx + r * 0.2) + ',' + f(cy - r * 0.97) + ' A' + r + ',' + r + ' 0 1 0 ' + f(cx + r * 0.2) + ',' + f(cy + r * 0.97) + ' A' + f(r * 0.8) + ',' + f(r * 0.8) + ' 0 1 1 ' + f(cx + r * 0.2) + ',' + f(cy - r * 0.97) + ' Z" style="' + style + '"/>';
  }

  // Asılı fenerler (üstten iplerle)
  function lanterns() {
    const L = [[150, 90, .8], [400, 150, 1], [750, 190, 1.2], [1100, 150, 1], [1350, 90, .8]];
    let s = '';
    L.forEach(([x, len, k], idx) => {
      const w = 62 * k, h = 100 * k, top = len;
      s += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + top + '" style="' + SW('sand', 3) + '"/>';
      s += '<rect x="' + f(x - w * 0.45) + '" y="' + top + '" width="' + f(w * 0.9) + '" height="' + f(14 * k) + '" rx="4" style="' + V('sand') + '"/>';
      s += '<path d="M' + f(x - w * 0.5) + ',' + f(top + 14 * k) + ' Q' + f(x - w * 0.9) + ',' + f(top + h * 0.7) + ' ' + f(x - w * 0.35) + ',' + f(top + h) + ' L' + f(x + w * 0.35) + ',' + f(top + h) + ' Q' + f(x + w * 0.9) + ',' + f(top + h * 0.7) + ' ' + f(x + w * 0.5) + ',' + f(top + 14 * k) + ' Z" style="' + V(idx % 2 ? 'accent' : 'sand') + '"/>';
      s += '<ellipse cx="' + x + '" cy="' + f(top + h * 0.55) + '" rx="' + f(w * 0.22) + '" ry="' + f(h * 0.3) + '" style="' + V('bg', .55) + '"/>';
      s += '<rect x="' + f(x - w * 0.3) + '" y="' + f(top + h) + '" width="' + f(w * 0.6) + '" height="' + f(10 * k) + '" rx="3" style="' + V('sand') + '"/>';
      s += '<line x1="' + x + '" y1="' + f(top + h + 10 * k) + '" x2="' + x + '" y2="' + f(top + h + 46 * k) + '" style="' + SW('sand', 4) + '"/><circle cx="' + x + '" cy="' + f(top + h + 52 * k) + '" r="' + f(6 * k) + '" style="' + V('sand') + '"/>';
    });
    return s;
  }
  // Serpiştirilmiş yıldızlar (tohumlu, kenarlarda ve üstte)
  const inside = (x, y, pad, rects) => (rects || []).some((q) => x > q[0] - pad && x < q[2] + pad && y > q[1] - pad && y < q[3] + pad);
  // avoid: yıldız konmayacak dikdörtgenler [x1,y1,x2,y2] (metin bölgeleri)
  function stars(seed, n, box, avoid) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      let x, y, tries = 0;
      do { x = box[0] + r() * (box[2] - box[0]); y = box[1] + r() * (box[3] - box[1]); } while (inside(x, y, 24, avoid) && ++tries < 40);
      const k = 6 + r() * 12;
      if (inside(x, y, 24, avoid)) continue;
      s += star8(f(x), f(y), f(k), V(r() > .5 ? 'sand' : 'accent', .5 + r() * .45));
    }
    return s;
  }
  // İki sarkık bayrak dizisi
  function bunting() {
    const cols = ['primary', 'accent', 'bronze', 'sand'];
    let s = '';
    [[0, 70, 750, 215, 1500, 70], [0, 20, 750, 140, 1500, 20]].forEach(([x0, y0, cx, cy, x1, y1], row) => {
      s += '<path d="M' + x0 + ',' + y0 + ' Q' + cx + ',' + cy + ' ' + x1 + ',' + y1 + '" style="' + SW('ink-soft', 3) + '"/>';
      const n = row ? 17 : 15;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
        const dx = 34;
        s += '<polygon points="' + f(x - dx) + ',' + f(y) + ' ' + f(x + dx) + ',' + f(y) + ' ' + f(x) + ',' + f(y + 78) + '" style="' + V(cols[(i + row) % 4]) + '"/>';
      }
    });
    return s;
  }
  // Balonlar (alt köşelerde, banner'ın üstünde değil yan kenarlarda yükselir)
  function balloons() {
    const B = [[70, 560, 46, 'primary'], [130, 640, 38, 'accent'], [48, 700, 34, 'bronze'], [1430, 540, 46, 'accent'], [1370, 640, 38, 'primary'], [1452, 700, 34, 'sand']];
    return B.map(([x, y, r, c]) => '<path d="M' + x + ',' + f(y + r * 1.2) + ' q' + (x < 750 ? 18 : -18) + ',90 0,170" style="' + SW('ink-soft', 2) + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + f(r * 1.2) + '" style="' + V(c) + '"/><ellipse cx="' + f(x - r * .35) + '" cy="' + f(y - r * .4) + '" rx="' + f(r * .18) + '" ry="' + f(r * .3) + '" style="fill:#fff;fill-opacity:.45"/>').join('');
  }
  // Konfeti: yalnızca kenar şeritlerinde ve üstte
  function confetti(seed) {
    const r = rng(seed), cols = ['primary', 'accent', 'bronze', 'sand']; let s = '';
    for (let i = 0; i < 46; i++) {
      const side = r(); let x = r() * 1500, y = r() * 520;
      if (side > .55) { x = r() < .5 ? r() * 150 : 1350 + r() * 150; y = r() * 1000; }
      const c = cols[Math.floor(r() * 4)];
      if (inside(x, y, 20, [[300, 300, 1200, 720]])) { r(); r(); r(); continue; }
      s += r() > .5 ? '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(4 + r() * 6) + '" style="' + V(c, .85) + '"/>' : '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(8 + r() * 8) + '" height="' + f(14 + r() * 8) + '" rx="2" transform="rotate(' + Math.round(r() * 180) + ' ' + f(x) + ' ' + f(y) + ')" style="' + V(c, .85) + '"/>';
    }
    return s;
  }
  // Çift çerçeve + köşe rozetleri (ev-rozet)
  function ornateBorder() {
    let s = '<rect x="44" y="44" width="1412" height="1809" rx="6" style="' + SW('primary', 7) + '"/><rect x="66" y="66" width="1368" height="1765" rx="3" style="' + SW('accent', 2.5) + '"/>';
    [[66, 66], [1434, 66], [66, 1831], [1434, 1831]].forEach(([x, y]) => { s += '<circle cx="' + x + '" cy="' + y + '" r="62" style="' + V('bg') + ';stroke:var(--accent);stroke-width:3"/>' + star8(x, y, 38, SW('primary', 4)) + '<circle cx="' + x + '" cy="' + y + '" r="9" style="' + V('accent') + '"/>'; });
    return s;
  }
  // Havai fişek patlamaları
  function bursts() {
    const B = [[150, 300, 105, 'accent'], [1355, 330, 115, 'sand'], [1340, 650, 70, 'accent'], [170, 640, 70, 'sand']];
    return B.map(([x, y, r, c]) => { let l = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; l += '<line x1="' + f(x + Math.cos(a) * r * .35) + '" y1="' + f(y + Math.sin(a) * r * .35) + '" x2="' + f(x + Math.cos(a) * r) + '" y2="' + f(y + Math.sin(a) * r) + '"/>'; } return '<g style="stroke:var(--' + c + ');stroke-width:5;stroke-linecap:round;opacity:.9">' + l + '</g><circle cx="' + x + '" cy="' + y + '" r="9" style="' + V(c) + '"/>'; }).join('');
  }

  const svg = (inner, cls) => '<svg class="deco ' + (cls || '') + '" viewBox="0 0 1500 2000" aria-hidden="true">' + inner + '</svg>';

  const api = { lanterns, stars, bunting, balloons, confetti, ornateBorder, bursts, star8, crescent, svg, rng };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).deco = api;
})();
