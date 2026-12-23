const test = require('node:test');
const assert = require('node:assert/strict');
const { buildState } = require('../js/state.js');
const TY = require('../js/types.js');
require('../js/type-program.js');
const SB = require('../js/templates/sb-modern.js');
const PGM = require('../js/templates/pg-modern.js');
const parts = require('../js/templates/parts.js');

test('modern sabah and program templates render with the banner', () => {
  const s = buildState({ date: '2026-11-29', time: '6:45', itemIds: ['hadis-himaye'], guestName: 'Ali Veli', address: '197–205 High Street, Ponders End, EN3 4DZ' }).state;
  for (const t of [SB.gece, SB.safak]) { const h = t.render(s); assert.ok(h.includes('06.45') && h.includes('footer-strip') && h.includes('Ali Veli') && h.includes('Müslim')); }
  const p = TY.buildEventState('hgece', { ...TY.defaultValues('hgece'), date: '2026-11-29' }, {});
  assert.ok(p.ok);
  for (const t of [PGM.modern, PGM.koyu]) { const h = t.render(p.state); assert.ok(h.includes('footer-strip') && h.includes('HAYIRLI')); assert.ok(t.formats.story && t.formats.ig); }
  assert.ok(parts.rosette(100, 100, 50, 50, 40).includes('<svg'));
});
