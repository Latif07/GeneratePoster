// Kullanım: node tests/shot.mjs "<query>" out.png   (sunucu: python3 -m http.server 8765)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [query, out] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 2100 } });
await p.goto('http://localhost:8765/tests/preview.html?' + query);
await p.evaluate(() => document.fonts.ready);
await (await p.$('.poster')).screenshot({ path: out });
await b.close();
