#!/usr/bin/env python3
"""css/fonts.css + assets/ -> js/embedded.js (base64). PNG dışa aktarma bu veriyi kullanır,
böylece site dosyadan (file://) açılsa bile yazı tipleri ve görseller posterde eksiksiz çıkar.
Font veya görsel değiştirince yeniden çalıştırın:  python3 scripts/build-embedded.py"""
import base64, json, mimetypes, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
def data_uri(path):
    mime = {'.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png'}[path.suffix]
    return 'data:%s;base64,%s' % (mime, base64.b64encode(path.read_bytes()).decode())
css = (root / 'css/fonts.css').read_text()
css = re.sub(r"url\('\.\./(assets/fonts/[^']+)'\)", lambda m: "url('%s')" % data_uri(root / m.group(1)), css)
assets = {p: data_uri(root / p) for p in ['assets/arch-mosque.svg', 'assets/logo-icmg-egitim-merkezi.png', 'assets/icmg-wordmark.png', 'assets/logo-sube.png', 'assets/logo-sube-beyaz.png', 'assets/logo-merkez-beyaz.png', 'assets/logo-kadin-beyaz.png', 'assets/logo-genclik-beyaz.png', 'assets/logo-kadin.png', 'assets/logo-genclik.png']}
out = {'fontCss': css, 'assets': assets, 'pattern': data_uri(root / 'assets/star-pattern.svg')}
(root / 'js/embedded.js').write_text("(window.Poster = window.Poster || {}).embedded = " + json.dumps(out) + ";\n")
print('js/embedded.js', (root / 'js/embedded.js').stat().st_size // 1024, 'KB')
