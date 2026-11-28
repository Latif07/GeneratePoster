(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const TH = isNode ? require('./theme.js') : window.Poster.theme;

  const FONT_PAIRS = [
    { display: 'playfair', body: 'montserrat', script: 'pinyon', arabic: 'amiri' },
    { display: 'cormorant', body: 'poppins', script: 'allura', arabic: 'amiri' },
    { display: 'lora', body: 'montserrat', script: 'alexbrush', arabic: 'naskh' },
    { display: 'playfair', body: 'poppins', script: 'alexbrush', arabic: 'reem' },
    { display: 'cormorant', body: 'montserrat', script: 'pinyon', arabic: 'naskh' },
    { display: 'lora', body: 'poppins', script: 'allura', arabic: 'amiri' },
    { display: 'playfair', body: 'montserrat', script: 'allura', arabic: 'naskh' }
  ];

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return '#' + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
  }
  function hexToHue(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
    if (d === 0) return 0;
    const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (h * 60 + 360) % 360;
  }

  function generateTheme(seed, base) {
    const rnd = mulberry32(seed);
    const between = (a, b) => a + (b - a) * rnd();
    const baseHue = base ? hexToHue(base.colors.primary) : between(0, 360);
    const sameFonts = base && rnd() >= 0.3;
    const pair = sameFonts ? base.fonts : FONT_PAIRS[Math.floor(rnd() * FONT_PAIRS.length)];
    const pattern = rnd() < 0.6 ? 'star' : 'none';

    let colors = null;
    for (let attempt = 0; attempt < 20 && !colors; attempt++) {
      const h = base ? baseHue + between(-30, 30) : baseHue + (attempt ? between(-60, 60) : 0);
      const main = {
        primary: hslToHex(h, between(0.35, 0.7), between(0.2, 0.34)),
        bg: hslToHex(h + between(-12, 12), between(0.2, 0.45), between(0.9, 0.95)),
        accent: hslToHex(between(30, 48), between(0.55, 0.8), between(0.5, 0.64)),
        bronze: hslToHex(between(15, 35), between(0.4, 0.6), between(0.33, 0.42)),
        ink: hslToHex(h, between(0.35, 0.5), between(0.09, 0.16)),
        sand: hslToHex(between(28, 45), between(0.45, 0.6), between(0.75, 0.84))
      };
      const t = { ...TH.DEFAULT_THEME, colors: TH.deriveRoles(main) };
      if (TH.checkReadable(t).length === 0) colors = t.colors;
    }
    // çok nadir: 20 denemede uyumlu palet çıkmazsa varsayılan renklere dön
    if (!colors) colors = TH.DEFAULT_THEME.colors;
    return TH.validateTheme({ id: 'uretilen-' + seed, name: 'Üretilen ' + (seed % 1000), colors, fonts: pair, pattern, textScale: 1 });
  }

  function randomSeed() { return 1 + Math.floor(Math.random() * 2147483646); }

  const api = { FONT_PAIRS, generateTheme, randomSeed };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).themeGen = api;
})();
