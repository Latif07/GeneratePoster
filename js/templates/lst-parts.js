(function () {
  // Program listesi ve haftalık program tasarımları için ortak parçalar: çizgi simgeler ve hazır cami çizimi.
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('../format.js') : window.Poster.format;
  const e = F.escapeHtml;

  const W = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    kitap: '<path d="M24 14c-4-3-10-4-17-3v26c7-1 13 0 17 3 4-3 10-4 17-3V11c-7-1-13 0-17 3z"/><path d="M24 14v26"/>',
    nota: '<path d="M19 33V11l20-4v22"/><circle cx="14" cy="34" r="5"/><circle cx="34" cy="30" r="5"/>',
    sohbet: '<path d="M6 10h24a3 3 0 013 3v12a3 3 0 01-3 3H18l-7 6v-6H6a3 3 0 01-3-3V13a3 3 0 013-3z"/><path d="M36 19h6a3 3 0 013 3v11a3 3 0 01-3 3h-3v5l-6-5H22"/>',
    fincan: '<path d="M7 20h27v10a9 9 0 01-9 9h-9a9 9 0 01-9-9z"/><path d="M34 23h4a4 4 0 010 8h-4"/><path d="M14 8c-2 3 2 4 0 8M21 8c-2 3 2 4 0 8M28 8c-2 3 2 4 0 8"/>',
    tesbih: '<circle cx="24" cy="24" r="1.2"/><circle cx="24" cy="8" r="2.6"/><circle cx="35" cy="12.5" r="2.6"/><circle cx="39.5" cy="24" r="2.6"/><circle cx="35" cy="35.5" r="2.6"/><circle cx="24" cy="40" r="2.6"/><circle cx="13" cy="35.5" r="2.6"/><circle cx="8.5" cy="24" r="2.6"/><circle cx="13" cy="12.5" r="2.6"/><path d="M24 40v5"/>',
    yildiz: '<path d="M24 4l5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/>',
    takvim: '<rect x="6" y="9" width="36" height="33" rx="5"/><path d="M6 19h36M15 5v8M33 5v8"/><path d="M14 27h4M22 27h4M30 27h4M14 34h4M22 34h4M30 34h4"/>',
    cami: '<path d="M10 42V26M38 42V26M6 42h36"/><path d="M12 26c0-8 6-10 12-18 6 8 12 10 12 18"/><path d="M24 5v3M10 14v12M38 14v12"/><path d="M20 42v-7a4 4 0 018 0v7"/>',
    erkek: '<circle cx="24" cy="15" r="8"/><path d="M8 42c1-9 7-14 16-14s15 5 16 14z"/>',
    kadin: '<path d="M24 5c-8 0-12 6-12 13 0 5 2 8 4 10l-8 14h32l-8-14c2-2 4-5 4-10 0-7-4-13-12-13z"/><circle cx="24" cy="19" r="5"/>',
    cocuk: '<circle cx="24" cy="16" r="7"/><path d="M12 42c0-8 5-13 12-13s12 5 12 13z"/><path d="M17 8l7-4 7 4"/>',
    kubbe: '<path d="M8 42V25M40 42V25M4 42h40"/><path d="M12 26c0-8 5-10 12-18 7 8 12 10 12 18z"/><path d="M24 4v4"/>'
  };
  const icon = (id, cls) => ICONS[id] ? '<svg class="lic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 48 48" aria-hidden="true" ' + W + '>' + ICONS[id] + '</svg>' : '';

  // Fotoğraf yokken kullanılan hazır gece / cami çizimi (600×700)
  function scene() {
    const stars = [[70, 90, 3], [150, 40, 2], [260, 110, 2.5], [380, 60, 2], [470, 150, 3], [540, 70, 2], [120, 210, 2], [330, 200, 2]]
      .map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff6dc" opacity=".85"/>').join('');
    const lantern = (x, len) => '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + len + '" stroke="#e9c987" stroke-width="3"/>' +
      '<g transform="translate(' + x + ' ' + len + ')"><rect x="-17" y="0" width="34" height="8" rx="3" fill="#c9a24a"/><path d="M-20 8h40l-6 62h-28z" fill="#e8b84f" opacity=".95"/><ellipse cx="0" cy="40" rx="8" ry="22" fill="#fff4cf"/><rect x="-15" y="68" width="30" height="8" rx="3" fill="#c9a24a"/><circle cx="0" cy="86" r="5" fill="#e8b84f"/></g>';
    const minaret = (x, h) => '<rect x="' + (x - 9) + '" y="' + (600 - h) + '" width="18" height="' + h + '" fill="#e9eef3"/><path d="M' + (x - 13) + ' ' + (600 - h) + 'l13-34 13 34z" fill="#cfd8e2"/><rect x="' + (x - 14) + '" y="' + (600 - h * .62) + '" width="28" height="7" fill="#cfd8e2"/>';
    return '<svg class="pl-scene" viewBox="-150 0 900 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="plSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b4a37"/><stop offset=".55" stop-color="#1f7a5c"/><stop offset="1" stop-color="#e3c6a2"/></linearGradient>' +
      '<radialGradient id="plGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient></defs>' +
      '<rect x="-150" width="900" height="700" fill="url(#plSky)"/>' + stars +
      '<path d="M120 190a54 54 0 1 0 66 78 44 44 0 1 1-66-78z" fill="#fff6dc"/>' +
      lantern(360, 60) + lantern(450, 20) +
      '<ellipse cx="320" cy="560" rx="260" ry="90" fill="url(#plGlow)"/>' +
      '<path d="M0 640c60-30 120-70 190-70 40-40 70-70 100-80V700H0z" fill="#073f2f"/><path d="M600 630c-50-30-110-60-170-62-30-40-60-60-90-70V700h260z" fill="#073f2f"/>' +
      minaret(150, 250) + minaret(500, 230) + minaret(560, 170) +
      '<path d="M210 600v-70c0-50 50-80 110-80s110 30 110 80v70z" fill="#0d5c46"/><path d="M190 600v-45h260v45z" fill="#f2efe6"/>' +
      '<path d="M270 600v-30a20 20 0 0140 0v30z" fill="#ffd98a"/><path d="M330 600v-30a20 20 0 0140 0v30z" fill="#ffd98a"/><path d="M215 600v-26a14 14 0 0128 0v26z" fill="#ffd98a" opacity=".8"/>' +
      '<rect x="-150" y="598" width="900" height="102" fill="#073f2f"/>' +
      '</svg>';
  }

  const api = { icon, ICONS, scene, e };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).lst = api;
})();
