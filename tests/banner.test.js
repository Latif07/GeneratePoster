const test = require('node:test');
const assert = require('node:assert/strict');
const parts = require('../js/templates/parts.js');
const { buildState } = require('../js/state.js');
const TY = require('../js/types.js');
require('../js/type-konferans.js');
require('../js/type-liste.js');
require('../js/type-kahvalti.js');
require('../js/type-sbfoto.js');

const SABAH = ['sade', 'ayetli', 'siluet-serit', 'siluet-hap', 'konuklu', 'sb-mihrap'];
const EV = ['ev-cerceve', 'ev-kemer', 'ev-serit', 'ev-fener', 'ev-bayrak', 'ev-rozet', 'ev-hilal', 'ev-medalyon', 'ev-pencere', 'ev-ay', 'ev-pano', 'ev-sofra', 'ev-tezgah'];
const KF = ['kf-buyuk', 'kf-kart', 'kf-sade', 'kf-sahne', 'kf-edit'];
const sabahState = buildState({ date: '2026-11-29', time: '6:45', itemIds: ['hadis-himaye'], guestName: 'Ali Veli', address: '197–205 High Street, Ponders End, EN3 4DZ' }).state;
const evState = TY.buildEventState('etkinlik', { title: 'Gece', date: '2026-11-29', slots: [{ time: '19:00' }] }, { address: '197–205 High Street, Ponders End, EN3 4DZ' }).state;
const kfState = TY.buildEventState('konferans', { title: 'Konferans', date: '2026-11-29', slots: [{ time: '19:00' }] }, {}).state;
const plState = TY.buildEventState('plist', { ...TY.defaultValues('plist'), date: '2026-11-29' }, {}).state;
const hfState = TY.buildEventState('haftalik', TY.defaultValues('haftalik'), {}).state;
const kvState = TY.buildEventState('kvfoto', { ...TY.defaultValues('kvfoto'), date: '2026-11-29' }, {}).state;
const sfState = TY.buildEventState('sbfoto', { ...TY.defaultValues('sbfoto'), date: '2026-11-29' }, {}).state;
const all = [['sf-foto', sfState], ['kv-klasik', kvState], ['kv-ustte', kvState], ['kv-mozaik', kvState], ...SABAH.map((n) => [n, sabahState]), ...EV.map((n) => [n, evState]), ...KF.map((n) => [n, kfState]), ['pl-liste', plState], ['hf-liste', hfState]];

test('footerStrip draws the standard banner, with optional centre address and compact size', () => {
  assert.ok(parts.footerStrip().includes('ENFIELD ŞUBESİ'), 'default identity is Enfield Şubesi');
  const plain = parts.footerStrip(null, { ident: { teskilat: 'merkez' } });
  assert.ok(plain.startsWith('<div class="footer-strip">') && plain.includes('class="foot-logo"') && plain.includes('Islamic Community Millî Görüş'));
  assert.ok(!plain.includes('foot-addr'));
  const withAddr = parts.footerStrip(null, { address: '197–205 High Street, Ponders End, EN3 4DZ' });
  assert.ok(withAddr.includes('<div class="foot-addr"><span>197–205 High Street</span><span>Ponders End, EN3 4DZ</span></div>'));
  assert.ok(parts.footerStrip(null, { compact: true }).startsWith('<div class="footer-strip compact">'));
  assert.ok(parts.footerStrip('data:image/png;base64,AA').includes('<img class="partner-logo" src="data:image/png;base64,AA"'), 'the old string argument still means the partner logo');
  assert.ok(parts.footerStrip(null, { address: '<b>x</b>' }).includes('&lt;b&gt;x&lt;/b&gt;'));
});
test('every poster layout ends with the logo banner', () => {
  for (const [name, state] of all) {
    const YENI = { 'ev-medalyon': 'medalyon', 'ev-pencere': 'pencere', 'ev-ay': 'ay' };
    const SF = name === 'sf-foto';
    const KM = { 'kf-sahne': 'sahne', 'kf-edit': 'edit' }[name];
    const KV = name.startsWith('kv-') ? name.slice(3) : null;
    const SIK = { 'sb-mihrap': 'mihrap', 'ev-pano': 'pano' }[name];
    const SOFRA = { 'ev-sofra': 'sofra', 'ev-tezgah': 'tezgah' }[name];
    const t = SOFRA ? require('../js/templates/kermes-sofra.js')[SOFRA] : SIK ? require('../js/templates/yeni-sik.js')[SIK] : SF ? require('../js/templates/sf-foto.js') : KM ? require('../js/templates/kf-modern.js')[KM] : KV ? require('../js/templates/kv-liste.js')[KV] : YENI[name] ? require('../js/templates/ev-yeni.js')[YENI[name]] : require('../js/templates/' + name + '.js');
    const h = t.render(state);
    assert.ok(h.includes('src="' + parts.LOGO + '"') || h.includes('assets/logo-sube.png'), name + ' has the logo');
    const i = Math.max(h.lastIndexOf('class="footer-strip'), h.lastIndexOf('class="foot"'));
    assert.ok(i > 0, name + ' has a banner element');
    assert.ok(h.indexOf('class="title') < i || h.indexOf('class="title') < 0, name + ': the banner comes after the content');
    assert.ok(h.lastIndexOf('</div>') > i && h.slice(i).split('<div').length - 1 <= 9, name + ': the banner is the last block');
  }
});

// The app page styles some bare class names (.card, .top ...); a poster using one would break on screen and in the PNG only.
test('the new poster layouts use no class that app.css styles for the app itself', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'css', 'app.css'), 'utf8');
  const appOwn = new Set([...css.matchAll(/(?:^|[},])\s*\.([a-z][\w-]*)/gm)].map((m) => m[1]).filter((c) => c !== 'badge'));
  const { mihrap, pano } = require('../js/templates/yeni-sik.js'), { sofra, tezgah } = require('../js/templates/kermes-sofra.js');
  for (const [t, state] of [[mihrap, sabahState], [pano, evState], [sofra, evState], [tezgah, evState]]) {
    const used = [...t.render(state).matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/));
    assert.deepStrictEqual(used.filter((c) => appOwn.has(c)), [], t.id);
  }
});
