(function () {
  // Yüklenen fotoğrafı en uzun kenarı maxSide olacak şekilde küçültüp JPEG dataURL döndürür.
  // opts.keepAlpha: PNG/WebP/GIF/SVG logoların şeffaflığını korur (PNG döndürür); aksi halde JPEG
  async function downscaleImage(file, maxSide, opts) {
    const max = maxSide || 1200;
    if (!file || !/^image\//.test(file.type)) throw new Error('Lütfen bir resim dosyası seçin');
    const alpha = !!(opts && opts.keepAlpha) && /^image\/(png|webp|gif|svg\+xml)$/.test(file.type);
    let src, w, h, cleanup = () => {};
    try {
      src = await createImageBitmap(file, { imageOrientation: 'from-image' });
      w = src.width; h = src.height; cleanup = () => { if (src.close) src.close(); };
    } catch (e) {
      // SVG gibi createImageBitmap'in açamadığı biçimler: <img> ile yükle
      const url = URL.createObjectURL(file);
      const img = new Image(); img.src = url;
      await img.decode();
      src = img; w = img.naturalWidth || 600; h = img.naturalHeight || 600; cleanup = () => URL.revokeObjectURL(url);
    }
    const k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(h * k));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    cleanup();
    return alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
  }
  // Fotoğrafın ortalama parlaklığı (0 siyah – 1 beyaz)
  async function averageLuminance(dataUrl) {
    const img = new Image(); img.src = dataUrl; await img.decode();
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 16, 16);
    const d = x.getImageData(0, 0, 16, 16).data; let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return sum / (d.length / 4) / 255;
  }
  // Koyu fotoğraf daha çok koyulaştırma (açık zemin katmanı) ister: 0.35–0.8
  function suggestDim(lum) {
    if (!Number.isFinite(lum)) return 0.5;
    return Math.min(0.8, Math.max(0.35, 0.85 - 0.5 * lum));
  }

  const api = { downscaleImage, averageLuminance, suggestDim };
  if (typeof module !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).photo = api;
})();
