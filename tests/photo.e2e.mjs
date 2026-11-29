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
  // şeffaf PNG logo: keepAlpha ile PNG kalır ve alfa korunur; keepAlpha olmadan JPEG
  const t = document.createElement('canvas'); t.width = 4000; t.height = 3000; const tx = t.getContext('2d'); tx.fillStyle = '#0a0'; tx.fillRect(1000, 1000, 2000, 1000);
  const pngBlob = await new Promise((res) => t.toBlob(res, 'image/png'));
  const logoUrl = await Poster.photo.downscaleImage(new File([pngBlob], 'l.png', { type: 'image/png' }), 600, { keepAlpha: true });
  const li = new Image(); li.src = logoUrl; await li.decode();
  const lc = document.createElement('canvas'); lc.width = li.naturalWidth; lc.height = li.naturalHeight; const lx = lc.getContext('2d'); lx.drawImage(li, 0, 0);
  const corner = lx.getImageData(0, 0, 1, 1).data[3], center = lx.getImageData(lc.width >> 1, lc.height >> 1, 1, 1).data[3];
  const flatUrl = await Poster.photo.downscaleImage(new File([pngBlob], 'l.png', { type: 'image/png' }), 600);
  return { w: img.naturalWidth, h: img.naturalHeight, prefix: url.slice(0, 22), rejected, logo: { w: li.naturalWidth, h: li.naturalHeight, prefix: logoUrl.slice(0, 15), corner, center }, flat: flatUrl.slice(0, 15) };
});
console.log(JSON.stringify(r));
await b.close();
const ok = r.w === 1200 && r.h === 900 && r.prefix === 'data:image/jpeg;base64' && r.rejected === 'Lütfen bir resim dosyası seçin' && r.logo.prefix.startsWith('data:image/png') && r.logo.w === 600 && r.logo.h === 450 && r.logo.corner === 0 && r.logo.center === 255 && r.flat.startsWith('data:image/jpeg');
process.exit(ok ? 0 : 1);
