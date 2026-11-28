const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/theme.js');

const HEX = /^#[0-9a-f]{6}$/;

test('DEFAULT_THEME has all 17 roles as hex and the current look values', () => {
  assert.equal(T.ROLE_KEYS.length, 17);
  for (const k of T.ROLE_KEYS) assert.match(T.DEFAULT_THEME.colors[k], HEX, k);
  assert.equal(T.DEFAULT_THEME.id, 'zumrut');
  assert.equal(T.DEFAULT_THEME.colors.primary, '#0d5c46');
  assert.equal(T.DEFAULT_THEME.colors.sand, '#e3c6a2');
  assert.deepEqual(T.DEFAULT_THEME.fonts, { display: 'playfair', body: 'montserrat', script: 'pinyon', arabic: 'amiri' });
});
test('themeToStyle prints roles as kebab-case css variables, fonts, scale and pattern', () => {
  const s = T.themeToStyle(T.DEFAULT_THEME);
  assert.ok(s.includes('--primary:#0d5c46;'));
  assert.ok(s.includes('--primary-deep:#073f2f;'));
  assert.ok(s.includes('--on-primary-soft:#dbe8e1;'));
  assert.ok(s.includes("--f-display:'PlayfairDisplay'"));
  assert.ok(s.includes('--ts:1;'));
  assert.ok(s.includes("--pattern:url('data:image/svg+xml,"));
  assert.ok(!s.includes('"'), 'style must be safe inside a double-quoted attribute');
});
test('pattern none gives --pattern:none', () => {
  assert.ok(T.themeToStyle({ ...T.DEFAULT_THEME, pattern: 'none' }).includes('--pattern:none;'));
});
test('validateTheme never throws and always completes from the default', () => {
  for (const bad of [null, undefined, {}, 'x', 5, [], { colors: 'x' }, { fonts: null }]) {
    const t = T.validateTheme(bad);
    assert.equal(t.colors.primary, '#0d5c46');
    assert.equal(t.fonts.display, 'playfair');
  }
  const t = T.validateTheme({ colors: { primary: 'red', ink: '#ABCDEF' }, fonts: { display: 'nope' }, pattern: 'zzz', textScale: 9, name: 'a'.repeat(99) });
  assert.equal(t.colors.primary, '#0d5c46');
  assert.equal(t.colors.ink, '#abcdef');
  assert.equal(t.fonts.display, 'playfair');
  assert.equal(t.pattern, 'star');
  assert.equal(t.textScale, 1.05);
  assert.equal(t.name.length, 30);
  assert.equal(T.validateTheme({ textScale: 0.1 }).textScale, 0.9);
  assert.equal(T.validateTheme({}).id, 'ozel');
});
test('contrastRatio matches WCAG for black on white', () => {
  assert.ok(Math.abs(T.contrastRatio('#000000', '#ffffff') - 21) < 0.01);
  assert.ok(Math.abs(T.contrastRatio('#777777', '#777777') - 1) < 0.001);
});
test('checkReadable accepts the default theme and flags light ink on cream', () => {
  assert.deepEqual(T.checkReadable(T.DEFAULT_THEME), []);
  const bad = T.applyMainColors(T.DEFAULT_THEME, { ink: '#e8e0cf' });
  const msgs = T.checkReadable(bad);
  assert.ok(msgs.length >= 1);
  assert.ok(msgs.every((m) => typeof m === 'string' && m.length > 5));
});
test('deriveRoles keeps main colours and returns all 17 hex roles', () => {
  const main = { bg: '#f4efe6', primary: '#1a237e', accent: '#d4a017', bronze: '#9c5b2e', ink: '#101828', sand: '#e0c9a6' };
  const c = T.deriveRoles(main);
  for (const k of Object.keys(main)) assert.equal(c[k], main[k]);
  for (const k of T.ROLE_KEYS) assert.match(c[k], HEX, k);
  assert.ok(T.contrastRatio(c.onPrimary, c.primary) >= 4.5);
});
test('applyMainColors re-derives dependent roles', () => {
  const t = T.applyMainColors(T.DEFAULT_THEME, { primary: '#1a237e' });
  assert.equal(t.colors.primary, '#1a237e');
  assert.notEqual(t.colors.primaryDeep, '#073f2f');
  assert.equal(t.id, T.DEFAULT_THEME.id);
});
test('patternUri encodes the colour for use inside a data uri', () => {
  const u = T.patternUri('#c9a24a');
  assert.ok(u.startsWith("url('data:image/svg+xml,"));
  assert.ok(u.includes('%23c9a24a'));
  assert.ok(!u.includes('"') && !/#c9a24a/.test(u));
});

test('FONT_OPTIONS offers enough unique choices and includes the defaults', () => {
  const min = { display: 3, body: 2, script: 2, arabic: 2 };
  for (const g of Object.keys(min)) {
    const ids = T.FONT_OPTIONS[g].map((f) => f.id);
    assert.ok(ids.length >= min[g], g + ' count ' + ids.length);
    assert.equal(new Set(ids).size, ids.length, g + ' ids unique');
    assert.ok(ids.includes(T.DEFAULT_THEME.fonts[g]), g + ' default present');
    for (const f of T.FONT_OPTIONS[g]) assert.ok(f.label && f.family.includes(','), f.id);
  }
});

test('PRESETS: at least 8, default first, unique ids, valid and readable', () => {
  assert.ok(T.PRESETS.length >= 8);
  assert.equal(T.PRESETS[0], T.DEFAULT_THEME);
  const ids = T.PRESETS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['zumrut', 'safak', 'gece', 'bordo', 'cini', 'toprak', 'siyah', 'lavanta']) assert.ok(ids.includes(id), id);
  for (const p of T.PRESETS) {
    assert.deepEqual(T.validateTheme(p), p, p.id + ' is valid as is');
    assert.deepEqual(T.checkReadable(p), [], p.id + ' readable');
    assert.ok(p.name.length > 0 && p.name.length <= 30);
  }
});
test('presets differ visibly from each other', () => {
  const prim = new Set(T.PRESETS.map((p) => p.colors.primary));
  assert.equal(prim.size, T.PRESETS.length);
  const siyah = T.PRESETS.find((p) => p.id === 'siyah');
  assert.ok(T.contrastRatio(siyah.colors.ink, siyah.colors.bg) >= 4.5);
});
