const test = require('node:test');
const assert = require('node:assert/strict');
const TY = require('../js/types.js');
const parts = require('../js/templates/parts.js');
const TPL = { 'ev-cerceve': require('../js/templates/ev-cerceve.js'), 'ev-kemer': require('../js/templates/ev-kemer.js'), 'ev-serit': require('../js/templates/ev-serit.js'), 'ev-fener': require('../js/templates/ev-fener.js'), 'ev-bayrak': require('../js/templates/ev-bayrak.js'), 'ev-rozet': require('../js/templates/ev-rozet.js'), 'ev-hilal': require('../js/templates/ev-hilal.js'), 'ev-davet': require('../js/templates/ev-davet.js'), 'ev-sol': require('../js/templates/ev-sol.js') };
const TYPES4 = ['bayram', 'bayramlasma', 'kermes', 'etkinlik'];
const BASE = { date: '2026-11-29', slots: [{ time: '6:10', place: 'Ana salon' }] };
const mk = (type, over, ctx) => { const r = TY.buildEventState(type, { title: 'Gençlik Gecesi', ...BASE, ...over }, ctx || {}); assert.equal(r.ok, true, JSON.stringify(r)); return r.state; };

test('three generic layouts declare size, types and background-photo support', () => {
  assert.deepEqual(Object.keys(TPL), ['ev-cerceve', 'ev-kemer', 'ev-serit', 'ev-fener', 'ev-bayrak', 'ev-rozet', 'ev-hilal', 'ev-davet', 'ev-sol']);
  assert.deepEqual(TPL['ev-cerceve'].size, { w: 1414, h: 2000 });
  for (const n of ['ev-kemer', 'ev-serit', 'ev-fener', 'ev-bayrak', 'ev-rozet', 'ev-hilal', 'ev-davet', 'ev-sol']) assert.deepEqual(TPL[n].size, { w: 1500, h: 2000 });
  for (const t of Object.values(TPL)) { assert.deepEqual(t.types, TYPES4); assert.ok(t.name && t.id); assert.equal(typeof t.render, 'function'); }
  assert.equal(TPL['ev-cerceve'].bgPhoto, true);
  assert.ok(!TPL['ev-kemer'].bgPhoto && !TPL['ev-serit'].bgPhoto);
});
test('every layout × type shows title, date, all times and the theme variables', () => {
  for (const [id, t] of Object.entries(TPL)) for (const type of TYPES4) {
    const s = mk(type, { slots: [{ time: '6:10', place: 'Ana salon' }, { label: '2. namaz', time: '7:30' }] });
    const h = t.render(s);
    const dot = id !== 'ev-cerceve';
    assert.ok(h.includes(s.title), id + type + ' title');
    assert.ok(h.includes(s.dateUpper), id + type + ' date');
    assert.ok(h.includes(dot ? '06.10' : '06:10') && h.includes(dot ? '07.30' : '07:30'), id + type + ' times');
    assert.ok(h.includes('Ana salon') && h.includes('2. namaz'), id + type + ' place/label');
    assert.ok(/^<div class="poster tpl-ev [^"]*" style="width:\d+px;height:2000px;--bg:/.test(h), id + type + ' root');
    assert.ok(h.includes('class="slots n-2"'), id + type);
  }
});
test('markup in title, place and notes is escaped in every layout', () => {
  for (const [id, t] of Object.entries(TPL)) {
    const h = t.render(mk('kermes', { title: '<script>x</script>', notes: '<img onerror=1>', slots: [{ time: '10:00', place: '<b>P</b>' }], benefit: '<u>Y</u>' }));
    assert.ok(!h.includes('<script>') && !h.includes('<img onerror') && !h.includes('<b>P') && !h.includes('<u>Y'), id);
    assert.ok(h.includes('&lt;script&gt;x&lt;/script&gt;'), id);
  }
});
test('three rows give n-3 and ranges add the r class', () => {
  const s3 = mk('bayram', { slots: [{ time: '6:00' }, { time: '7:00' }, { time: '8:00' }] });
  for (const t of Object.values(TPL)) assert.ok(t.render(s3).includes('slots n-3'));
  const sr = mk('kermes', { slots: [{ time: '10:00', timeTo: '18:00' }] });
  for (const t of Object.values(TPL)) assert.ok(/class="slots n-1 r"/.test(t.render(sr)));
  assert.ok(!/class="slots n-1 r"/.test(TPL['ev-serit'].render(mk('bayram', {}))));
});
test('extras: badge, benefit, tebrik and bismillah appear only when they apply', () => {
  for (const t of Object.values(TPL)) {
    const k = t.render(mk('kermes', { badge: true, benefit: 'Cami yararına' }));
    assert.ok(k.includes('GİRİŞ ÜCRETSİZ') && k.includes('Cami yararına'));
    assert.ok(!t.render(mk('kermes', {})).includes('GİRİŞ ÜCRETSİZ'));
    assert.ok(!t.render(mk('kermes', {})).includes(parts.BISMILLAH));
    const b = t.render(mk('bayram', { bayram: 'Kurban Bayramı' }));
    assert.ok(b.includes('Bayramınız mübarek olsun.') && b.includes(parts.BISMILLAH));
    assert.ok(!t.render(mk('bayram', { tebrik: '' })).includes('Bayramınız mübarek'));
  }
});
test('notes and description render as a box only when present', () => {
  for (const t of Object.values(TPL)) {
    assert.ok(!t.render(mk('bayram', {})).includes('class="notes"'));
    assert.ok(t.render(mk('kermes', { notes: 'Pide\nBaklava' })).includes('<li>Baklava</li>'));
    assert.ok(t.render(mk('etkinlik', { description: 'Gece programı' })).includes('Gece programı'));
  }
});
test('kemer layout: medallion without a guest, photo and name with a guest', () => {
  const t = TPL['ev-kemer'];
  const none = t.render(mk('etkinlik', {}));
  assert.ok(none.includes('class="medallion"') && !none.includes('guest-photo') && !none.includes('ÖZEL KONUĞUMUZ'));
  const g = t.render(mk('etkinlik', {}, { guestName: 'Ali Veli', guestPhotoUrl: 'data:image/jpeg;base64,AAAA' }));
  assert.ok(g.includes('<img class="guest-photo" src="data:image/jpeg;base64,AAAA"') && g.includes('ÖZEL KONUĞUMUZ') && g.includes('Ali Veli') && !g.includes('class="medallion"'));
  const nameOnly = t.render(mk('etkinlik', {}, { guestName: '<b>A</b>' }));
  assert.ok(nameOnly.includes('&lt;b&gt;A&lt;/b&gt;') && nameOnly.includes('class="medallion"'));
});
test('background photo layers only in the framed layout', () => {
  const s = mk('etkinlik', {}, { bgPhotoUrl: 'data:image/jpeg;base64,AAAA', bgDim: 0.6 });
  assert.ok(TPL['ev-cerceve'].render(s).includes('class="bg-photo"'));
  assert.ok(!TPL['ev-kemer'].render(s).includes('bg-photo') && !TPL['ev-serit'].render(s).includes('bg-photo'));
});
test('long titles get a smaller size class', () => {
  for (const t of Object.values(TPL)) {
    assert.ok(t.render(mk('etkinlik', { title: 'Kısa' })).includes('tl-l'));
    assert.ok(t.render(mk('etkinlik', { title: 'a'.repeat(20) })).includes('tl-m'));
    assert.ok(t.render(mk('etkinlik', { title: 'a'.repeat(40) })).includes('tl-s'));
  }
});
test('each layout draws its svg ids once per poster', () => {
  const ids = (h) => [...h.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  for (const t of Object.values(TPL)) {
    const a = ids(t.render(mk('bayram', {}))), b = ids(t.render(mk('bayram', {})));
    assert.equal(new Set(a).size, a.length);
    assert.ok(a.every((x) => !b.includes(x)));
  }
});

// ---- inceleme bulguları ----
const fs = require('node:fs');
const EV = require('../js/templates/ev-parts.js');
const PNG = 'data:image/png;base64,AAAA';

test('the guest (name and/or photo) is drawn in every layout, not only in kemer', () => {
  for (const [id, t] of Object.entries(TPL)) {
    const h = t.render(mk('etkinlik', {}, { guestName: 'Ali Veli', guestPhotoUrl: PNG }));
    assert.ok(h.includes('ÖZEL KONUĞUMUZ') && h.includes('Ali Veli') && h.includes('<img class="guest-photo" src="' + PNG + '"'), id);
    const nameOnly = t.render(mk('etkinlik', {}, { guestName: '<b>A</b>' }));
    assert.ok(nameOnly.includes('&lt;b&gt;A&lt;/b&gt;') && !nameOnly.includes('<img class="guest-photo"'), id);
    const photoOnly = t.render(mk('etkinlik', {}, { guestPhotoUrl: PNG }));
    assert.ok(photoOnly.includes('<img class="guest-photo"') && !photoOnly.includes('ÖZEL KONUĞUMUZ'), id);
    const none = t.render(mk('etkinlik', {}));
    assert.ok(!none.includes('ÖZEL KONUĞUMUZ') && !none.includes('guest-photo'), id);
    assert.ok(!t.render(mk('kermes', {}, { guestName: 'Ali' })).includes('Ali'), id + ' only etkinlik has a guest');
  }
});
test('density counts the guest only when there is one', () => {
  assert.equal(EV.density(mk('etkinlik', {})), 'd0');
  const withGuest = EV.density(mk('etkinlik', { notes: '', description: 'x'.repeat(190), slots: [{ time: '1:00', place: 'p'.repeat(30) }, { time: '2:00' }, { time: '3:00' }] }, { guestName: 'Ali' }));
  const without = EV.density(mk('etkinlik', { notes: '', description: 'x'.repeat(190), slots: [{ time: '1:00', place: 'p'.repeat(30) }, { time: '2:00' }, { time: '3:00' }] }));
  assert.ok(withGuest >= without);
});
test('long script words get a smaller size class', () => {
  const cls = (script) => /class="script (sc-[lms])"/.exec(EV.titleBlock(mk('etkinlik', { script })))[1];
  assert.equal(cls('Buluşması'), 'sc-l');
  assert.equal(cls('a'.repeat(14)), 'sc-l');
  assert.equal(cls('a'.repeat(15)), 'sc-m');
  assert.equal(cls('a'.repeat(21)), 'sc-s');
});
test('the text-size setting (--ts) scales event poster texts like the other layouts', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'css', 'posters.css'), 'utf8');
  const ev = css.slice(css.indexOf('/* ---- Etkinlik düzenleri'));
  const withK = (ev.match(/var\(--k, 1\)/g) || []).length;
  const withTs = (ev.match(/var\(--k, 1\) \* var\(--ts, 1\)/g) || []).length;
  assert.ok(withK > 10 && withTs >= withK - 4, 'k:' + withK + ' ts:' + withTs);
  assert.ok(/\.script[^}]*var\(--sc, 1\)/.test(ev), 'script size uses --sc');
});
