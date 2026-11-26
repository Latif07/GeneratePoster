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
  const api = { downscaleImage };
  if (typeof module !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).photo = api;
})();
