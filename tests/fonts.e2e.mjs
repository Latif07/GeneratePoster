// Her tema yazı tipi Türkçe harfleri (Arapça için Arapça harfleri) çizebilmeli. Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const T = require('../js/theme.js');
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('http://localhost:8765/tests/assets-check.html');
let bad = 0;
for (const [group, list] of Object.entries(T.FONT_OPTIONS)) for (const f of list) {
  const sample = group === 'arabic' ? 'بسم الله' : 'ğşıİöüçĞŞÖÜÇ';
  const ok = await p.evaluate(async ([fam, s]) => {
    const name = fam.split(',')[0].replace(/['"]/g, '').trim();
    const defined = [...document.fonts].some((f) => f.family.replace(/['"]/g, '') === name);
    if (!defined) return false; // check() aynı aile tanımsızsa da true döner; tanımlı olmasını ayrıca iste
    await document.fonts.load('700 40px ' + fam, s);
    return document.fonts.check('700 40px ' + fam, s);
  }, [f.family, sample]);
  console.log(ok ? 'PASS' : 'FAIL', group, f.id);
  if (!ok) bad++;
}
await b.close();
process.exit(bad ? 1 : 0);
