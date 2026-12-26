const test = require('node:test');
const assert = require('node:assert/strict');
const TY = require('../js/types.js');
require('../js/type-sbfoto.js');
const T = require('../js/templates/sf-foto.js');

test('sbfoto builds from defaults, validates, and renders photo, silhouettes and banner', () => {
  const v = { ...TY.defaultValues('sbfoto'), date: '2026-12-27' };
  const r = TY.buildEventState('sbfoto', v, { address: '197–205 High Street, Ponders End, EN3 4DZ', assets: { foto: 'data:image/png;base64,AAAA' } });
  assert.ok(r.ok);
  assert.deepEqual(r.state.titleLines, ['BABALARLA OĞULLAR', 'ANNELERLE KIZLAR']);
  const h = T.render(r.state);
  for (const t of ['BABALARLA OĞULLAR', 'PAZAR', 'SABAH NAMAZI BULUŞMASI', '07:30', 'data:image/png', 'sf-card', 'footer-strip']) assert.ok(h.includes(t), t);
  assert.ok(!h.includes('sf-sil-l'), 'silhouettes are off by default');
  assert.ok(T.render(TY.buildEventState('sbfoto', { ...v, siluet: true }, {}).state).includes('sf-sil-l'));
  assert.ok(T.render(TY.buildEventState('sbfoto', v, {}).state).includes('sf-ph'), 'placeholder without photo');
  assert.ok(!TY.buildEventState('sbfoto', { ...v, baslik: 'a\nb\nc\nd' }, {}).ok);
  assert.ok(!TY.buildEventState('sbfoto', { ...v, time: '99:99' }, {}).ok);
  assert.ok(!TY.buildEventState('sbfoto', { ...v, date: '' }, {}).ok);
});
