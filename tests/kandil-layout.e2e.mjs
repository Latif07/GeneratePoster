// Kandil ve yeni sabah düzenleri: en uzun metin × tema × ölçek; yazılar birbirine, alt banda ve kenara taşmamalı.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 2100 } });
await p.goto('http://localhost:8765/tests/preview.html'); await p.evaluate(() => document.fonts.ready);
const res = await p.evaluate(async () => {
  const A = '197–205 High Street, Ponders End, EN3 4DZ', fails = []; let n = 0;
  const L = "20:15 Kur'an-ı Kerim tilaveti, mevlid ve ilahilerle", M = 'Bu mübarek geceyi camimizde birlikte ihya etmek üzere bütün kardeşlerimizi aileleriyle beraber programımıza bekliyoruz, teşrifiniz bizi sevindirir.';
  const stage = document.getElementById('stage');
  const look = async (name, tpl, state, sels) => {
    n++; state.showHijri = true; stage.innerHTML = Poster.getTemplate(tpl).render(state);
    await document.fonts.ready;
    const q = stage.querySelector('.poster'), o = q.getBoundingClientRect(), out = [];
    const boxes = sels.map((s) => [s, q.querySelector(s)]).filter((x) => x[1]).map(([s, el]) => { const w = document.createTreeWalker(el, 4), a = { t: 1e9, b: 0, l: 1e9, r: 0 }; while (w.nextNode()) { const r = document.createRange(); r.selectNodeContents(w.currentNode); for (const c of r.getClientRects()) { if (!c.width) continue; const mid = (c.top + c.bottom) / 2, h = parseFloat(getComputedStyle(w.currentNode.parentElement).fontSize); a.t = Math.min(a.t, mid - h * .42); a.b = Math.max(a.b, mid + h * .42); a.l = Math.min(a.l, c.left); a.r = Math.max(a.r, c.right); } } return { s, t: a.t - o.top, b: a.b - o.top, l: a.l - o.left, r: a.r - o.left }; });
    boxes.forEach((x, i) => {
      if (x.l < 40 || x.r > 1460) out.push(x.s + ' kenar ' + Math.round(x.l) + '-' + Math.round(x.r));
      if (x.b > 1850 || x.t < 30) out.push(x.s + ' dikey ' + Math.round(x.t) + '-' + Math.round(x.b));
      const y = boxes[i + 1]; if (y && x.b > y.t + 6) out.push(x.s + ' ~ ' + y.s + ' ' + Math.round(x.b - y.t));
    });
    if (tpl === 'kn-asma' && boxes.some((x) => x.l < 600)) out.push('sol sütuna taşma');
    if (out.length) fails.push(name + ': ' + out.join('; '));
  };
  for (const preset of Poster.theme.PRESETS) for (const scale of [1, 1.05]) {
    const theme = { ...preset, textScale: scale };
    for (const k of Poster.kandil.KANDILLER) for (const [pn, program, mesaj] of [['dolu', Array(5).fill(L).join('\n'), M], ['normal', undefined, undefined], ['bos', '', '']]) for (const t of ['kn-mahya', 'kn-asma', 'kn-hilal']) {
      const v = { ...Poster.types.defaultValues('kandil'), kandil: k.ad, date: '2026-09-23' }; if (program !== undefined) Object.assign(v, { program, mesaj });
      const st = Poster.types.buildEventState('kandil', v, { theme, address: A }).state;
      await look([t, k.bir, pn, preset.id, scale].join(' '), t, st, t === 'kn-asma' ? ['.kn-merkez', '.script', 'h1', '.kn-when', '.kn-prog, .kn-greet', '.kn-msg', '.kn-cta'] : t === 'kn-hilal' ? ['.kn-merkez', '.script', 'h1', '.kn-when', '.kn-prog, .kn-greet', '.kn-msg', '.kn-cta'] : ['.kn-merkez', 'h1', '.kn-title .script', '.kn-when', '.kn-prog, .kn-greet', '.kn-msg', '.kn-cta']);
    }
    for (const ids of [['hadis-hac-umre'], ['hadis-gece'], ['kaf-39'], ['hadis-nur'], []]) for (const guestName of ['', 'Prof. Dr. Muhammed Abdurrahman Yılmazoğlu']) for (const t of ['sb-safak', 'sb-saf', 'sb-saat', 'sb-gece']) {
      const st = Poster.buildState({ date: '2026-11-25', time: '06.10', itemIds: ids, content: Poster.content.CONTENT.concat(Poster.content.HELD), guestName, address: A, theme }).state;
      await look([t, ids, guestName.length, preset.id, scale].join(' '), t, st, ['.merkez', 'h1', '.script, .sb-sub, .sb-date', '.sb-pill, .sb-row, .sb-big, .sb-mid', '.sb-rule', '.sb-guest', '.hadis']);
    }
  }
  return { n, fails };
});
await b.close();
res.fails.slice(0, 30).forEach((f) => console.log('FAIL', f));
console.log(res.fails.length ? res.fails.length + ' of ' + res.n + ' FAILED' : 'ALL ' + res.n + ' KANDIL/SABAH CASES PASSED');
process.exit(res.fails.length ? 1 : 0);
