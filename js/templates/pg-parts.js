(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const P = isNode ? require('./parts.js') : window.Poster.parts;
  const F = isNode ? require('../format.js') : window.Poster.format;
  const I = isNode ? require('../icons.js') : window.Poster.icons;
  const e = F.escapeHtml;
  const br = (s) => e(s).replace(/\n/g, '<br>');

  const titleClass = (t) => { const ls = String(t).split('\n'); const m = Math.max(...ls.map((x) => x.length)); return ls.length >= 3 ? 'tl-s' : m <= 13 ? 'tl-l' : m <= 19 ? 'tl-m' : 'tl-s'; };

  // Boşken: temanın yumuşak renginde yuva; doluyken fotoğraf
  function tile(url, label, cls) {
    return '<div class="ph ' + (cls || '') + '">' + (url ? '<img src="' + e(url) + '" alt="">' : '<div class="ph-empty">' + I.iconSvg('yildiz') + '</div>') +
      (label ? '<span class="ph-l">' + e(label) + '</span>' : '') + '</div>';
  }
  function hero(s) {
    const h = s.hero; if (!h || h.kind === 'none') return '';
    const ph = h.photos, lb = h.labels || [];
    let inner;
    if (h.kind === 'duo') inner = tile(ph[0], lb[0], 'a') + tile(ph[1], lb[1], 'b');
    else if (h.kind === 'trio') inner = tile(ph[0], lb[0], 'a') + tile(ph[1], lb[1], 'b') + tile(ph[2], lb[2], 'c');
    else if (h.kind === 'quad') inner = [0, 1, 2, 3].map((i) => tile(ph[i], lb[i], 'q' + i)).join('');
    else if (h.kind === 'diag2') inner = tile(ph[0], lb[0], 'a') + tile(ph[1], lb[1], 'b');
    else inner = tile(ph[0], lb[0], 'a');
    return '<div class="pg-hero h-' + h.kind + (h.round ? ' round' : '') + '">' + inner + '</div>';
  }

  function head(s, withBand) {
    return '<div class="pg-head">' + (withBand && s.band ? '<div class="pg-band">' + e(s.band) + '</div>' : '') +
      (s.script ? '<p class="script">' + e(s.script) + '</p>' : '') +
      '<h1 class="title ' + titleClass(s.title) + '">' + br(s.title) + '</h1></div>';
  }

  function cards(s) {
    if (!s.cards.length) return '';
    return '<div class="pg-cards c' + s.cards.length + '">' + s.cards.map((c) =>
      '<div class="pg-card">' + (c.icon ? I.iconSvg(c.icon) : '') + '<small>' + e(c.label) + '</small><b>' + e(c.value) + '</b>' +
      (c.sub ? '<span>' + e(c.sub) + '</span>' : '') + (c.hj && s.showHijri ? '<span class="hj">' + e(c.hj) + '</span>' : '') + '</div>').join('') + '</div>';
  }
  const boxes = (s) => (s.boxes.length ? '<div class="pg-boxes">' + s.boxes.map((b) => '<div class="pg-box"><small>' + e(b.label) + '</small><b>' + e(b.text) + '</b>' + (b.sub ? '<span>' + e(b.sub) + '</span>' : '') + '</div>').join('') + '</div>' : '');
  const lessons = (s) => (s.lessons.length ? '<ul class="pg-lessons">' + s.lessons.map((l) => '<li>' + e(l) + '</li>').join('') + '</ul>' : '');
  const detail = (s) => (s.detail ? '<p class="pg-detail">' + e(s.detail) + '</p>' : '');
  const quote = (s) => (s.quote ? '<div class="pg-quote"><p>“' + e(s.quote.tr) + '”</p>' + (s.quote.src ? '<small>(' + e(s.quote.src) + ')</small>' : '') + '</div>' : '');
  const cta = (s) => (s.cta ? '<div class="pg-cta">' + e(s.cta) + '</div>' : '');
  const rozet = (s) => (s.rozet ? '<div class="pg-rozet">' + br(s.rozet) + '</div>' : '');
  function qr(s) { const q = P.qrSvg(s.qrUrl); return q ? '<div class="pg-qr">' + q + (s.qrNote ? '<p>' + e(s.qrNote) + '</p>' : '') + '</div>' : ''; }
  function guest(s) {
    if (!s.guest) return '';
    return '<div class="pg-guest">' + (s.guest.photo ? '<img src="' + e(s.guest.photo) + '" alt="">' : '<div class="pg-guest-ph">' + I.iconSvg('kisiler') + '</div>') +
      '<div><small>KONUĞUMUZ</small>' + (s.guest.name ? '<b>' + e(s.guest.name) + '</b>' : '') + (s.guest.title ? '<span>' + e(s.guest.title) + '</span>' : '') + '</div></div>';
  }

  // İçerik yoğunluğu: d0 normal, d1/d2/d3 kademeli sıkı
  function density(s, h) {
    const hk = s.hero && s.hero.kind;
    const w = (hk === 'none' || !hk ? 0 : 5) + (s.cards.length ? 3 : 0) + Math.ceil((s.detail || '').length / 70) + Math.ceil(((s.quote && s.quote.tr) || '').length / 80) + (s.lessons.length ? 3 + Math.ceil(s.lessons.length / 2) : 0) +
      s.boxes.reduce((n, b) => n + 1 + Math.ceil((b.text.length + (b.sub || '').length) / 70), 0) + (s.guest ? 3 : 0) + (s.qrUrl ? 4 : 0) + (s.cta ? 1 : 0) + (s.band ? 1 : 0) + (s.rozet ? 1 : 0) + (s.script ? 1 : 0) + String(s.title).split('\n').length * 2;
    const w2 = w * 2000 / (h || 2000);
    return w2 <= 11 ? 'dx' : w2 <= 17 ? 'd0' : w2 <= 22 ? 'd1' : w2 <= 28 ? 'd2' : 'd2 d3';
  }

  function body(s, withBand) {
    return head(s, withBand) + '<div class="pg-rest">' + hero(s) + guest(s) + cards(s) + lessons(s) + boxes(s) + detail(s) + quote(s) + rozet(s) + cta(s) + qr(s) + '</div>';
  }

  // Boş kalan dikey alanı dolduran büyük, soluk sekizgen yıldız süsü (içeriğin arkasında)
  const watermark = () => '<svg class="pg-wm" viewBox="0 0 1000 1000" aria-hidden="true"><g fill="none" style="stroke:var(--accent)" stroke-width="3">' +
    '<rect x="150" y="150" width="700" height="700"/><rect x="150" y="150" width="700" height="700" transform="rotate(45 500 500)"/>' +
    '<circle cx="500" cy="500" r="360" stroke-opacity=".7"/><circle cx="500" cy="500" r="250" stroke-opacity=".5"/><circle cx="500" cy="500" r="40" stroke-opacity=".6"/></g></svg>';
  const api = { body, head, hero, density, titleClass, watermark };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).pg = api;
})();
