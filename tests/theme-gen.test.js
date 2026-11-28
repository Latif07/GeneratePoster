const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/theme.js');
const G = require('../js/theme-gen.js');

function hue(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d === 0) return 0;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
const hueDiff = (a, b) => { const d = Math.abs(hue(a) - hue(b)); return Math.min(d, 360 - d); };

test('FONT_PAIRS has at least 6 pairs that exist in FONT_OPTIONS', () => {
  assert.ok(G.FONT_PAIRS.length >= 6);
  for (const p of G.FONT_PAIRS) for (const g of Object.keys(T.FONT_OPTIONS)) assert.ok(T.FONT_OPTIONS[g].some((f) => f.id === p[g]), g + ':' + p[g]);
});
test('generateTheme is deterministic for the same seed and base', () => {
  assert.deepEqual(G.generateTheme(42), G.generateTheme(42));
  assert.deepEqual(G.generateTheme(42, T.PRESETS[2]), G.generateTheme(42, T.PRESETS[2]));
});
test('different seeds give different looks', () => {
  const prim = new Set(); for (let s = 1; s <= 50; s++) prim.add(G.generateTheme(s).colors.primary);
  assert.ok(prim.size >= 20, 'distinct primaries: ' + prim.size);
});
test('every generated theme is valid and readable (500 seeds, with and without base)', () => {
  for (let s = 1; s <= 500; s++) {
    for (const base of [undefined, T.PRESETS[s % T.PRESETS.length]]) {
      const t = G.generateTheme(s, base);
      assert.deepEqual(T.validateTheme(t), t, 'seed ' + s);
      assert.deepEqual(T.checkReadable(t), [], 'seed ' + s + ' ' + JSON.stringify(t.colors));
    }
  }
});
test('id and name follow the seed', () => {
  const t = G.generateTheme(12345);
  assert.equal(t.id, 'uretilen-12345');
  assert.equal(t.name, 'Üretilen 345');
  assert.equal(t.textScale, 1);
});
test('with a base theme the primary hue stays within 35 degrees', () => {
  const base = T.PRESETS.find((p) => p.id === 'safak');
  for (let s = 1; s <= 100; s++) assert.ok(hueDiff(G.generateTheme(s, base).colors.primary, base.colors.primary) <= 35, 'seed ' + s);
});
test('with a base theme fonts change only sometimes; without a base they are always from FONT_PAIRS', () => {
  const base = T.PRESETS[1];
  let changed = 0;
  for (let s = 1; s <= 300; s++) if (JSON.stringify(G.generateTheme(s, base).fonts) !== JSON.stringify(base.fonts)) changed++;
  assert.ok(changed / 300 > 0.15 && changed / 300 < 0.45, 'changed ratio ' + changed / 300);
  for (let s = 1; s <= 50; s++) assert.ok(G.FONT_PAIRS.some((p) => JSON.stringify(p) === JSON.stringify(G.generateTheme(s).fonts)));
});
test('randomSeed returns a positive integer', () => {
  const n = G.randomSeed(); assert.ok(Number.isInteger(n) && n > 0);
});
