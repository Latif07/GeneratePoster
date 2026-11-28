const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/theme.js');
const S = require('../js/theme-store.js');

const fake = (init) => { const m = { ...(init || {}) }; return { m, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; };
const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
const mk = (name, over) => ({ ...T.PRESETS[2], name, ...(over || {}) });

test('save, list, and remove with real storage', () => {
  const st = fake(); const store = S.createStore(st);
  const r = store.save(mk('Cuma'));
  assert.equal(r.ok, true);
  assert.match(r.theme.id, /^k-/);
  assert.equal(store.list().length, 1);
  assert.equal(JSON.parse(st.m['poster.themes']).length, 1);
  store.remove(r.theme.id);
  assert.equal(store.list().length, 0);
});
test('saving an existing custom id overwrites instead of duplicating', () => {
  const store = S.createStore(fake());
  const a = store.save(mk('A')).theme;
  store.save({ ...a, name: 'A2', textScale: 1.05 });
  assert.equal(store.list().length, 1);
  assert.equal(store.list()[0].name, 'A2');
  assert.equal(store.list()[0].textScale, 1.05);
});
test('saved themes survive a new store on the same storage', () => {
  const st = fake(); S.createStore(st).save(mk('Kalıcı'));
  assert.equal(S.createStore(st).list()[0].name, 'Kalıcı');
});
test('works in memory when storage is null or throws', () => {
  for (const st of [null, throwing]) {
    const store = S.createStore(st);
    assert.deepEqual(store.list(), []);
    assert.equal(store.save(mk('Bellek')).ok, true);
    assert.equal(store.list().length, 1);
    store.setCurrent(T.PRESETS[3]);
    assert.equal(store.current().id, T.PRESETS[3].id);
  }
});
test('corrupt or wrong-shaped storage values give empty list and null current', () => {
  for (const v of ['{"a":1}', 'not json', '5', 'null']) {
    const store = S.createStore(fake({ 'poster.themes': v, 'poster.theme': v === '5' ? '5' : v }));
    assert.deepEqual(store.list(), []);
  }
  assert.equal(S.createStore(fake({ 'poster.theme': 'garbage' })).current(), null);
});
test('names: trimmed, empty rejected, markup kept verbatim (escaped on display), 30 max', () => {
  const store = S.createStore(fake());
  assert.deepEqual(store.save(mk('   ')), { ok: false, error: 'Tema adı gerekli.' });
  assert.equal(store.save(mk('  <b>x</b>  ')).theme.name, '<b>x</b>');
  assert.equal(store.save(mk('a'.repeat(80))).theme.name.length, 30);
});
test('the 31st theme is rejected', () => {
  const store = S.createStore(fake());
  for (let i = 0; i < 30; i++) assert.equal(store.save(mk('T' + i)).ok, true, 'save ' + i);
  assert.deepEqual(store.save(mk('fazla')), { ok: false, error: 'En fazla 30 tema kaydedebilirsiniz.' });
  assert.equal(store.list().length, 30);
});
test('current theme round-trips and is validated', () => {
  const st = fake(); const store = S.createStore(st);
  store.setCurrent(T.PRESETS[4]);
  assert.deepEqual(S.createStore(st).current(), T.PRESETS[4]);
  st.m['poster.theme'] = JSON.stringify({ colors: { primary: 'zzz' } });
  assert.equal(S.createStore(st).current().colors.primary, '#0d5c46');
});
test('export then import round-trips themes', () => {
  const txt = S.exportThemes([T.PRESETS[2], T.PRESETS[5]]);
  assert.equal(JSON.parse(txt).format, 'sabah-poster-temalari');
  const r = S.importThemes(txt);
  assert.equal(r.error, undefined);
  assert.equal(r.themes.length, 2);
  assert.equal(r.themes[0].colors.primary, T.PRESETS[2].colors.primary);
});
test('import rejects bad files and repairs broken themes', () => {
  for (const bad of ['not json', '{"a":1}', '[]', '{"format":"x","themes":[]}', '']) {
    const r = S.importThemes(bad);
    assert.deepEqual(r.themes, []); assert.equal(r.error, 'Dosya geçerli bir tema dosyası değil.');
  }
  const r = S.importThemes(JSON.stringify({ format: 'sabah-poster-temalari', version: 1, themes: [{ name: 'x', colors: { primary: 'zzz' } }, { name: 'y' }] }));
  assert.equal(r.themes.length, 2);
  assert.equal(r.themes[0].colors.primary, '#0d5c46');
  assert.notEqual(r.themes[0].id, r.themes[1].id);
});
test('import keeps at most 30 themes', () => {
  const many = Array.from({ length: 45 }, (_, i) => ({ id: 'x' + i, name: 'T' + i }));
  assert.equal(S.importThemes(JSON.stringify({ format: 'sabah-poster-temalari', version: 1, themes: many })).themes.length, 30);
});
