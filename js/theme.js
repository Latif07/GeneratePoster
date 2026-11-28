(function () {
  const ROLE_KEYS = ['bg', 'paper', 'primary', 'primaryDeep', 'primarySoft', 'primaryText', 'ink', 'inkSoft', 'accent', 'bronze', 'line', 'sand', 'sandText', 'warmMuted', 'onPrimary', 'onPrimarySoft', 'placeholder'];
  const MAIN_KEYS = ['bg', 'primary', 'accent', 'bronze', 'ink', 'sand'];

  const FONT_OPTIONS = {
    display: [
      { id: 'playfair', label: 'Playfair Display', family: "'PlayfairDisplay', serif" },
      { id: 'cormorant', label: 'Cormorant Garamond', family: "'CormorantGaramond', serif" },
      { id: 'lora', label: 'Lora', family: "'Lora', serif" }
    ],
    body: [
      { id: 'montserrat', label: 'Montserrat', family: "'Montserrat', sans-serif" },
      { id: 'poppins', label: 'Poppins', family: "'Poppins', sans-serif" }
    ],
    script: [
      { id: 'pinyon', label: 'Pinyon Script', family: "'Script', cursive" },
      { id: 'allura', label: 'Allura', family: "'Allura', cursive" },
      { id: 'alexbrush', label: 'Alex Brush', family: "'AlexBrush', cursive" }
    ],
    arabic: [
      { id: 'amiri', label: 'Amiri', family: "'Amiri', serif" },
      { id: 'naskh', label: 'Noto Naskh', family: "'NotoNaskh', serif" },
      { id: 'reem', label: 'Reem Kufi', family: "'ReemKufi', sans-serif" }
    ]
  };

  const DEFAULT_THEME = {
    id: 'zumrut', name: 'Zümrüt',
    colors: {
      bg: '#f6f1e6', paper: '#fbf6ee', primary: '#0d5c46', primaryDeep: '#073f2f', primarySoft: '#157350', primaryText: '#0d7a58',
      ink: '#12302a', inkSoft: '#4e6a62', accent: '#c9a24a', bronze: '#a8714f', line: '#c49a77', sand: '#e3c6a2',
      sandText: '#8a5a3c', warmMuted: '#8a6a50', onPrimary: '#ffffff', onPrimarySoft: '#dbe8e1', placeholder: '#1b8f76'
    },
    fonts: { display: 'playfair', body: 'montserrat', script: 'pinyon', arabic: 'amiri' },
    pattern: 'star', textScale: 1
  };

  // ---- renk yardımcıları ----
  const HEX = /^#[0-9a-f]{6}$/i;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (rgb) => '#' + rgb.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = toRgb(a), B = toRgb(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  function luminance(h) {
    const [r, g, b] = toRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrastRatio(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  // fg'yi (black/white yönünde) bg üzerinde min kontrasta ulaşana dek kaydırır
  function ensure(fg, bg, min) {
    if (contrastRatio(fg, bg) >= min) return fg;
    const target = luminance(bg) > 0.5 ? '#000000' : '#ffffff';
    let c = fg;
    for (let i = 1; i <= 20; i++) { c = mix(fg, target, i / 20); if (contrastRatio(c, bg) >= min) return c; }
    return c;
  }

  function deriveRoles(main) {
    const m = main;
    const paper = mix(m.bg, '#ffffff', 0.3);
    const onPrimary = contrastRatio('#ffffff', m.primary) >= contrastRatio('#12302a', m.primary) ? '#ffffff' : '#12302a';
    return {
      bg: m.bg, paper, primary: m.primary,
      primaryDeep: mix(m.primary, '#000000', 0.35),
      primarySoft: mix(m.primary, '#ffffff', 0.1),
      primaryText: ensure(mix(m.primary, '#ffffff', 0.12), paper, 4.5),
      ink: m.ink,
      inkSoft: ensure(mix(m.ink, m.bg, 0.3), paper, 4.5),
      accent: m.accent, bronze: m.bronze,
      line: mix(m.bronze, m.bg, 0.3),
      sand: m.sand,
      sandText: ensure(mix(m.bronze, m.ink, 0.3), m.sand, 3.2),
      warmMuted: ensure(mix(m.bronze, m.ink, 0.3), m.bg, 3.2),
      onPrimary,
      onPrimarySoft: ensure(mix(onPrimary, m.primary, 0.14), m.primary, 4.5),
      placeholder: mix(m.primary, '#3fd4b0', 0.3)
    };
  }

  function applyMainColors(theme, patch) {
    const main = {};
    MAIN_KEYS.forEach((k) => { main[k] = (patch && HEX.test(patch[k] || '')) ? patch[k].toLowerCase() : theme.colors[k]; });
    return { ...theme, colors: deriveRoles(main) };
  }

  // normal metin 4.5, büyük metin (>=24px) 3.0
  const PAIRS = [
    ['ink', 'bg', 4.5, 'Ana metin, arka plana göre okunaksız.'],
    ['ink', 'paper', 4.5, 'Ana metin, açık zemine göre okunaksız.'],
    ['inkSoft', 'paper', 4.5, 'İkincil metin açık zeminde okunaksız.'],
    ['onPrimary', 'primary', 4.5, 'Ana renk üzerindeki yazı okunaksız.'],
    ['onPrimarySoft', 'primary', 4.5, 'Ana renk üzerindeki ikincil yazı okunaksız.'],
    ['primaryText', 'paper', 4.5, 'Yeşil/ana renkli küçük başlıklar açık zeminde okunaksız.'],
    ['warmMuted', 'bg', 3, 'Kaynak yazısı arka plana göre okunaksız.'],
    ['sandText', 'sand', 3, 'Adres yazısı kum rengi şeritte okunaksız.'],
    ['bronze', 'bg', 3, 'Bakır renkli yazı arka plana göre okunaksız.'],
    ['accent', 'primary', 3, 'Vurgu rengi ana renk üzerinde okunaksız.'],
    ['primary', 'bg', 3, 'Başlık rengi arka plana göre okunaksız.']
  ];
  function checkReadable(theme) {
    const c = validateTheme(theme).colors;
    return PAIRS.filter((p) => contrastRatio(c[p[0]], c[p[1]]) < p[2]).map((p) => p[3]);
  }

  function patternUri(color, opacity) {
    const o = opacity == null ? 0.22 : opacity;
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'><path d='M60,10 L68,52 L110,60 L68,68 L60,110 L52,68 L10,60 L52,52 Z' fill='none' stroke='" + color + "' stroke-opacity='" + o + "' stroke-width='1.2'/></svg>";
    const enc = svg.replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/'/g, '%27');
    return "url('data:image/svg+xml," + enc + "')";
  }

  const fontFamily = (group, id) => {
    const list = FONT_OPTIONS[group];
    return (list.find((f) => f.id === id) || list[0]).family;
  };
  const kebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

  function themeToStyle(theme) {
    const t = validateTheme(theme);
    let s = ROLE_KEYS.map((k) => '--' + kebab(k) + ':' + t.colors[k] + ';').join('');
    s += '--f-display:' + fontFamily('display', t.fonts.display) + ';--f-body:' + fontFamily('body', t.fonts.body) + ';';
    s += '--f-script:' + fontFamily('script', t.fonts.script) + ';--f-arabic:' + fontFamily('arabic', t.fonts.arabic) + ';';
    s += '--ts:' + t.textScale + ';';
    s += '--pattern:' + (t.pattern === 'star' ? patternUri(t.colors.accent) : 'none') + ';';
    return s;
  }

  function validateTheme(obj) {
    const o = obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
    const colors = {};
    const oc = o.colors && typeof o.colors === 'object' ? o.colors : {};
    ROLE_KEYS.forEach((k) => { colors[k] = HEX.test(oc[k] || '') ? String(oc[k]).toLowerCase() : DEFAULT_THEME.colors[k]; });
    const of = o.fonts && typeof o.fonts === 'object' ? o.fonts : {};
    const fonts = {};
    Object.keys(FONT_OPTIONS).forEach((g) => { fonts[g] = FONT_OPTIONS[g].some((f) => f.id === of[g]) ? of[g] : DEFAULT_THEME.fonts[g]; });
    const ts = Number(o.textScale);
    return {
      id: typeof o.id === 'string' && o.id ? o.id : 'ozel',
      name: String(typeof o.name === 'string' ? o.name : 'Özel').slice(0, 30),
      colors, fonts,
      pattern: o.pattern === 'none' || o.pattern === 'star' ? o.pattern : DEFAULT_THEME.pattern,
      textScale: Number.isFinite(ts) && ts > 0 ? clamp(ts, 0.9, 1.05) : 1
    };
  }

  // ---- hazır temalar ----
  function preset(id, name, main, fonts, pattern) {
    return { id, name, colors: deriveRoles(main), fonts: { ...DEFAULT_THEME.fonts, ...fonts }, pattern, textScale: 1 };
  }
  const PRESETS = [
    DEFAULT_THEME,
    preset('safak', 'Şafak', { bg: '#fdf1e7', primary: '#4a3f7a', accent: '#e08a3c', bronze: '#b25a3b', ink: '#2a2145', sand: '#f2cfa6' }, { display: 'cormorant', body: 'poppins', script: 'allura' }, 'star'),
    preset('gece', 'Gece Mavisi', { bg: '#eef2f8', primary: '#12305a', accent: '#d6b25e', bronze: '#7a5a2e', ink: '#0f1c33', sand: '#d9c7a0' }, { display: 'lora', script: 'pinyon', arabic: 'naskh' }, 'star'),
    preset('bordo', 'Bordo-Altın', { bg: '#f7efe8', primary: '#6d1a2c', accent: '#c9a24a', bronze: '#9a5a3a', ink: '#2b1215', sand: '#e6cdb0' }, { script: 'alexbrush' }, 'star'),
    preset('cini', 'Çini Turkuazı', { bg: '#f1f7f6', primary: '#0b6e76', accent: '#f0b84a', bronze: '#a65a2a', ink: '#0e2b2e', sand: '#cfe6e2' }, { display: 'lora', body: 'poppins', script: 'allura' }, 'star'),
    preset('toprak', 'Toprak', { bg: '#f5eee3', primary: '#6b4a2f', accent: '#e3aa45', bronze: '#8a4b2a', ink: '#2e2016', sand: '#e3cfae' }, { display: 'cormorant', script: 'alexbrush', arabic: 'naskh' }, 'none'),
    preset('siyah', 'Siyah-Altın', { bg: '#efe9dc', primary: '#17181b', accent: '#c9a24a', bronze: '#8a6a2a', ink: '#17181b', sand: '#d9c28a' }, { body: 'poppins', arabic: 'reem' }, 'none'),
    preset('lavanta', 'Lavanta', { bg: '#f5f1fa', primary: '#5b3f8c', accent: '#d4a24c', bronze: '#8a4f7d', ink: '#241a36', sand: '#e3d3f0' }, { display: 'lora', body: 'poppins', script: 'allura' }, 'star')
  ];

  const api = { ROLE_KEYS, MAIN_KEYS, FONT_OPTIONS, DEFAULT_THEME, PRESETS, themeToStyle, patternUri, validateTheme, contrastRatio, checkReadable, deriveRoles, applyMainColors };
  if (typeof module !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).theme = api;
})();
