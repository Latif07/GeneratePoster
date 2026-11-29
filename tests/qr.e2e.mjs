// QR gerçekten taranıyor mu? SVG'yi canvas'a çizip jsQR ile çözer. Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const jsqrPath = require.resolve('jsqr/dist/jsQR.js');
const cases = ['https://education.icmg.org.uk/kayit?x=1', 'Köklerinden Kopmadan çğıöşü', 'a', 'https://www.icmg.org.uk/' + 'x'.repeat(170)];
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('http://localhost:8765/tests/preview.html');
await p.addScriptTag({ path: jsqrPath });
await p.addScriptTag({ url: 'http://localhost:8765/vendor/qrcode.js' });
await p.addScriptTag({ url: 'http://localhost:8765/js/qr.js' });
let bad = 0;
for (const text of cases) {
  const decoded = await p.evaluate(async (text) => {
    const svg = Poster.qr.qrSvg(text);
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" '));
    await img.decode();
    const c = document.createElement('canvas'); c.width = 600; c.height = 600; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 600, 600);
    const d = x.getImageData(0, 0, 600, 600); const r = window.jsQR(d.data, 600, 600);
    return r ? r.data : null;
  }, text);
  const ok = decoded === text;
  console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(text.slice(0, 40)), ok ? '' : '→ ' + JSON.stringify(decoded));
  if (!ok) bad++;
}
await b.close();
process.exit(bad ? 1 : 0);
