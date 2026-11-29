// App-Symbol für Bilanz. erzeugen: drei steigende Säulen (Vermögen wächst) mit hellem Punkt auf fast schwarzem Grund mit Schein, im Stil von Track.
// Aufruf: node bilanz/symbol.js   (schreibt icon-180/192/512.png in diesen Ordner). Das Zeichen bleibt in der Mitte, weil iPhone und Android die Ecken abschneiden.
const { chromium } = require('playwright');
const path = require('path');
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="g" cx="0.6" cy="0.4" r="0.78"><stop offset="0" stop-color="#0E2A26"/><stop offset="0.55" stop-color="#06100E"/><stop offset="1" stop-color="#000000"/></radialGradient>
    <linearGradient id="l" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1F9E4A"/><stop offset="1" stop-color="#5BE38A"/></linearGradient>
    <filter id="f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>
  </defs>
  <rect width="512" height="512" fill="url(#g)"/>
  <g filter="url(#f)" opacity="0.45" fill="#30D158"><rect x="128" y="290" width="58" height="102" rx="29"/><rect x="227" y="226" width="58" height="166" rx="29"/><rect x="326" y="168" width="58" height="224" rx="29"/></g>
  <g fill="url(#l)"><rect x="128" y="290" width="58" height="102" rx="29"/><rect x="227" y="226" width="58" height="166" rx="29"/><rect x="326" y="168" width="58" height="224" rx="29"/></g>
  <circle cx="355" cy="112" r="52" fill="#FFFFFF" opacity="0.28" filter="url(#f)"/>
  <circle cx="355" cy="112" r="30" fill="#FFFFFF"/>
</svg>`;
(async () => {
  const browser = await chromium.launch();
  for (const n of [180, 192, 512]) {
    const page = await browser.newPage({ viewport: { width: n, height: n } });
    await page.setContent('<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + SVG);
    await page.screenshot({ path: path.join(__dirname, 'icon-' + n + '.png') });
    await page.close();
  }
  await browser.close();
})();
