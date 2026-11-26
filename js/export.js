(function () {
  // Posteri PNG'ye çevirir. Yazı tipleri/görseller js/embedded.js'ten gömülür (ağ/CORS gerekmez).
  async function exportPng(html, opts) {
    const E = (window.Poster && window.Poster.embedded) || { fontCss: '', assets: {}, pattern: '' };
    let markup = html;
    Object.keys(E.assets).forEach((k) => { markup = markup.split(k).join(E.assets[k]); });
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-20000px;top:0;pointer-events:none;';
    host.innerHTML = markup;
    document.body.appendChild(host);
    try {
      const node = host.firstElementChild;
      if (E.pattern && /tpl-(siluet|konuklu)/.test(node.className)) node.style.backgroundImage = 'url("' + E.pattern + '")';
      await document.fonts.ready;
      await Promise.all(Array.from(host.querySelectorAll('img')).map((i) => i.decode().catch(() => {})));
      return await window.htmlToImage.toBlob(node, {
        width: opts.width, height: opts.height, pixelRatio: opts.pixelRatio,
        fontEmbedCSS: E.fontCss, style: { transform: 'none', margin: '0' }
      });
    } finally {
      host.remove();
    }
  }
  (window.Poster = window.Poster || {}).exportPng = exportPng;
})();
