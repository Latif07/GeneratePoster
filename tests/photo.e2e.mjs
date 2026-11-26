import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('http://localhost:8765/tests/preview.html');
const r = await p.evaluate(async () => {
  const c = document.createElement('canvas'); c.width = 4000; c.height = 3000;
  c.getContext('2d').fillRect(0, 0, 4000, 3000);
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg'));
  const url = await Poster.photo.downscaleImage(new File([blob], 'a.jpg', { type: 'image/jpeg' }));
  const img = new Image(); img.src = url; await img.decode();
  let rejected = null;
  try { await Poster.photo.downscaleImage(new File(['hello'], 'a.txt', { type: 'text/plain' })); } catch (e) { rejected = e.message; }
  return { w: img.naturalWidth, h: img.naturalHeight, prefix: url.slice(0, 22), rejected };
});
console.log(JSON.stringify(r));
await b.close();
const ok = r.w === 1200 && r.h === 900 && r.prefix === 'data:image/jpeg;base64' && r.rejected === 'Lütfen bir resim dosyası seçin';
process.exit(ok ? 0 : 1);
