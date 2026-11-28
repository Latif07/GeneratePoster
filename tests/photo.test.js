const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/photo.js');

test('suggestDim darkens more for darker photos and stays within 0.35–0.8', () => {
  assert.equal(P.suggestDim(0), 0.8);
  assert.equal(P.suggestDim(1), 0.35);
  const mid = P.suggestDim(0.5);
  assert.ok(mid > 0.55 && mid < 0.65, String(mid));
  let prev = 1;
  for (let l = 0; l <= 1.0001; l += 0.1) { const d = P.suggestDim(l); assert.ok(d <= prev + 1e-9 && d >= 0.35 && d <= 0.8); prev = d; }
  assert.equal(P.suggestDim(NaN), 0.5);
});
