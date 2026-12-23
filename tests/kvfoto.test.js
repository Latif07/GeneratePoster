const test = require('node:test');
const assert = require('node:assert/strict');
const TY = require('../js/types.js');
require('../js/type-kahvalti.js');
const KV = require('../js/templates/kv-liste.js');

test('kvfoto builds, validates and renders three layouts', () => {
  const v = { ...TY.defaultValues('kvfoto'), date: '2026-11-29' };
  const r = TY.buildEventState('kvfoto', v, {});
  assert.ok(r.ok);
  assert.deepEqual(r.state.titleLines, ['AİLE', 'KAHVALTISI']);
  for (const t of KV.all) { const h = t.render(r.state); assert.ok(h.includes('AİLE') && h.includes('footer-strip')); }
  assert.ok(!TY.buildEventState('kvfoto', { ...v, baslik: 'a\nb\nc\nd' }, {}).ok, '4 lines rejected');
  assert.ok(!TY.buildEventState('kvfoto', { ...v, time: '99:99' }, {}).ok, 'bad time rejected');
  const withPhoto = TY.buildEventState('kvfoto', v, { assets: { foto1: 'data:image/png;base64,AAAA' } }).state;
  assert.ok(KV.klasik.render(withPhoto).includes('data:image/png'));
});
