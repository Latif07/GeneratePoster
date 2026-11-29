const test = require('node:test');
const assert = require('node:assert/strict');
const Q = require('../js/qr.js');

test('qrSvg returns null for empty, blank and over-long text', () => {
  assert.equal(Q.qrSvg(''), null);
  assert.equal(Q.qrSvg('   '), null);
  assert.equal(Q.qrSvg(undefined), null);
  assert.equal(Q.qrSvg('a'.repeat(201)), null);
  assert.equal(typeof Q.qrSvg('a'.repeat(200)), 'string');
  assert.equal(Q.maxLength, 200);
});
test('qrSvg is a black-on-white svg with a 4 module quiet zone', () => {
  const s = Q.qrSvg('a');   // sürüm 1 = 21 modül, 21 + 2×4 = 29
  assert.ok(s.startsWith('<svg class="qr"'));
  assert.ok(s.includes('viewBox="0 0 29 29"'));
  assert.ok(s.includes('shape-rendering="crispEdges"'));
  assert.ok(s.includes('<rect width="29" height="29" fill="#fff"/>'));
  assert.ok(/<path fill="#000" d="M[^"]+"\/>/.test(s));
  assert.ok(!s.includes('var('), 'QR colours must not depend on the theme');
});
test('quiet zone can be changed', () => {
  assert.ok(Q.qrSvg('a', { quiet: 2 }).includes('viewBox="0 0 25 25"'));
});
test('same input gives the same svg, different input a different one', () => {
  assert.equal(Q.qrSvg('https://example.org/a'), Q.qrSvg('https://example.org/a'));
  assert.notEqual(Q.qrSvg('https://example.org/a'), Q.qrSvg('https://example.org/b'));
});
test('surrounding whitespace is ignored', () => {
  assert.equal(Q.qrSvg('  https://example.org  '), Q.qrSvg('https://example.org'));
});
test('Turkish text does not throw', () => {
  assert.doesNotThrow(() => Q.qrSvg('Köklerinden Kopmadan çğıöşü İĞÜŞÖÇ'));
});
