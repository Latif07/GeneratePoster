(function () {
  // Yüklenen fotoğrafı en uzun kenarı maxSide olacak şekilde küçültüp JPEG dataURL döndürür.
  async function downscaleImage(file, maxSide) {
    const max = maxSide || 1200;
    if (!file || !/^image\//.test(file.type)) throw new Error('Lütfen bir resim dosyası seçin');
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    if (bmp.close) bmp.close();
    return c.toDataURL('image/jpeg', 0.9);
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
