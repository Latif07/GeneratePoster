// Her posterin en altında standart logo bandı olmalı: tam genişlik, en altta, beyaz, logo yüklü, içerik üstüne binmez.
// 11 tasarım × 2 tema. Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 2100 } });
await p.goto('http://localhost:8765/tests/preview.html'); await p.evaluate(() => document.fonts.ready);
const ids = ['sade', 'ayetli', 'siluet-serit', 'siluet-hap', 'konuklu', 'ev-cerceve', 'ev-kemer', 'ev-serit', 'ev-fener', 'ev-bayrak', 'ev-rozet', 'ev-hilal', 'ev-medalyon', 'ev-pencere', 'ev-ay', 'kf-buyuk', 'kf-kart', 'kf-sade', 'pg-kart', 'pg-serit', 'pl-liste', 'hf-liste', 'kv-sabah', 'kv-klasik', 'kv-ustte', 'kv-mozaik', 'kv-serit', 'kv-polaroid', 'kv-bolme', 'kv-iki', 'kv-yatay', 'kv-daire', 'kv-cerceve', 'kv-hikaye', 'kv-kare', 'sb-gece', 'sb-safak', 'sb-saf', 'sb-saat', 'kn-mahya', 'kn-asma', 'kn-hilal', 'pg-modern', 'pg-koyu', 'kf-sahne', 'kf-edit', 'sf-foto', 'sb-mihrap', 'ev-pano'];
let bad = 0;
const IDENTS = [null, { teskilat: 'kadin', birim: 'Kurumsal İletişim', web: 'www.icmg.org.uk', social: '@icmgenfieldkadin', email: 'enfield@icmg.org.uk' }, { teskilat: 'genc', birim: 'Sosyal Hizmetler', web: 'icmgenfield.org.uk', social: '', email: '' }, { teskilat: 'sube', birim: '', web: '', social: '', email: '' }];
for (const id of ids) for (const theme of ['zumrut', 'siyah']) for (const [ii, ident] of IDENTS.entries()) {
  const problems = await p.evaluate(async ([id, theme, ident]) => {
    const preset = Poster.theme.PRESETS.find((x) => x.id === theme);
    const addr = '197–205 High Street, Ponders End, EN3 4DZ';
    let state;
    if (id.startsWith('ev-')) state = Poster.types.buildEventState('etkinlik', { title: 'Gençlik Gecesi', date: '2026-11-29', slots: [{ time: '19:00' }], description: 'Sohbet ve ikram.' }, { theme: preset, address: addr }).state;
    else if (id.startsWith('pg-')) state = Poster.types.buildEventState('hgece', { ...Poster.types.defaultValues('hgece'), date: '2026-11-29' }, { theme: preset, assets: {} }).state;
    else if (id === 'pl-liste' || id === 'hf-liste') { const ty = id === 'pl-liste' ? 'plist' : 'haftalik'; state = Poster.types.buildEventState(ty, { ...Poster.types.defaultValues(ty), date: '2026-11-29' }, { theme: preset }).state; }
    else if (id.startsWith('kn-')) state = Poster.types.buildEventState('kandil', { ...Poster.types.defaultValues('kandil'), date: '2027-01-04' }, { theme: preset, address: addr }).state;
    else if (id === 'sf-foto') state = Poster.types.buildEventState('sbfoto', { ...Poster.types.defaultValues('sbfoto'), date: '2026-11-29' }, { theme: preset, assets: {}, address: addr }).state;
    else if (id.startsWith('kv-')) state = Poster.types.buildEventState('kvfoto', { ...Poster.types.defaultValues('kvfoto'), date: '2026-11-29' }, { theme: preset, assets: {}, address: addr }).state;
    else if (id.startsWith('kf-')) state = Poster.types.buildEventState('konferans', { title: 'Konferans', date: '2026-11-29', slots: [{ time: '19:00' }], speakerName: 'Ali Veli', qrUrl: 'https://a.b' }, { theme: preset }).state;
    else state = Poster.buildState({ date: '2026-11-29', time: '6:45', itemIds: ['hadis-himaye'], guestName: 'Ali Veli', address: addr, theme: preset }).state;
    if (ident) state.ident = ident;
    document.getElementById('stage').innerHTML = Poster.getTemplate(id).render(state);
    await document.fonts.ready; await Promise.all([...document.querySelectorAll('.poster img')].map((i) => i.decode().catch(() => {}))); await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const root = document.querySelector('.poster'), pr = root.getBoundingClientRect(), out = [];
    const ban = root.querySelector('.footer-strip, .foot');
    if (!ban) return ['no banner'];
    const br = ban.getBoundingClientRect();
    if (Math.abs(br.bottom - pr.bottom) > 1) out.push('banner is not flush with the bottom (' + Math.round(pr.bottom - br.bottom) + 'px gap)');
    if (Math.abs(br.width - pr.width) > 1) out.push('banner is not full width');
    if (br.height < 100 || br.height > 175) out.push('banner height ' + Math.round(br.height));
    { const bc = getComputedStyle(ban).backgroundColor.match(/\d+/g).map(Number); if (bc[0] + bc[1] + bc[2] > 330) out.push('banner is not dark'); }
    // bandın içindeki hiçbir öğe banttan taşmaz, yan yana öğeler birbirine binmez
    const kids = [...ban.children].map((k) => k.getBoundingClientRect());
    kids.forEach((r, i) => { if (r.left < br.left - 1 || r.right > br.right + 1 || r.top < br.top - 1 || r.bottom > br.bottom + 1) out.push('banner child ' + i + ' overflows'); if (i && r.left < kids[i - 1].right - 1) out.push('banner children ' + (i - 1) + '/' + i + ' overlap'); });
    const logo = [...ban.querySelectorAll('img')].find((i) => /logo-merkez-beyaz|logo-sube|logo-kadin|logo-genclik/.test(i.getAttribute('src')));
    if (!logo || !logo.naturalWidth) out.push('logo missing or not loaded'); else { const lr = logo.getBoundingClientRect(); if (lr.height < 28 || lr.right > pr.right - 10 || lr.bottom > pr.bottom) out.push('logo placement'); }
    // üstündeki içerik banda binmez
    for (const s of ['.bar', '.lower', '.body', '.invite', '.kf-info', '.kart-lower', '.speaker', '.qr-box', '.hadis']) {
      const el = root.querySelector(s); if (!el) continue;
      const kids = el.children.length ? [...el.children] : [el]; const bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
      if (bottom > br.top + 1) out.push(s + ' overlaps the banner (' + Math.round(bottom - br.top) + 'px)');
    }
    return out;
  }, [id, theme, ident]);
  console.log(problems.length ? 'FAIL ' + id + ' ' + theme + ' i' + ii + ' → ' + problems.join('; ') : 'PASS ' + id + ' ' + theme);
  if (problems.length) bad++;
}
await b.close();
const total = ids.length * 2 * IDENTS.length;
console.log(bad ? bad + ' of ' + total + ' FAILED' : 'ALL ' + total + ' BANNER CASES PASSED');
process.exit(bad ? 1 : 0);
