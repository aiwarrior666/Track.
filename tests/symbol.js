// App-Symbol erzeugen: „Stride.“ (großer Bau 21.12., seine Wahl A aus der Tafel „weiß“): ein weißes S aus einem durchgehenden Strich, der Punkt im Signatur-Verlauf
// Blau → Indigo → Violett, ohne Schein, auf dunklem Grund mit leichtem Licht hinter dem S (radial). Bauplan: PLAN-RELEASE.md. Bis 21.12. die steigende Linie von Track. (seit v70).
// Aufruf: node tests/symbol.js [ordner]   (ohne Ordner werden icon-180/192/512.png im Projekt und das Symbol der iPhone-App überschrieben)
// Das Zeichen bleibt in der Mitte, weil iPhone und Android die Ecken abschneiden.
const { chromium } = require('playwright');
const path = require('path');

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="g" cx="0.62" cy="0.42" r="0.75"><stop offset="0" stop-color="#16213F"/><stop offset="0.6" stop-color="#07070F"/><stop offset="1" stop-color="#000000"/></radialGradient>
    <linearGradient id="d" gradientUnits="userSpaceOnUse" x1="338" y1="180" x2="406" y2="112"><stop offset="0" stop-color="#3B82F6"/><stop offset="0.55" stop-color="#6366F1"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#g)"/>
  <path d="M136 386 H292 A60 60 0 0 0 292 266 H204 A60 60 0 0 1 204 146 H300" fill="none" stroke="#FFFFFF" stroke-width="40" stroke-linecap="round"/>
  <circle cx="372" cy="146" r="34" fill="url(#d)"/>
</svg>`;

(async () => {
  const ziel = process.argv[2] || path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  // 1024 ist das Symbol der iPhone-App (ohne runde Ecken, die schneidet iOS selbst)
  for (const n of [180, 192, 512, 1024]) {
    const page = await browser.newPage({ viewport: { width: n, height: n } });
    await page.setContent('<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + SVG);
    await page.screenshot({ path: n === 1024 ? (process.argv[2] ? path.join(ziel, 'icon-1024.png') : path.resolve(__dirname, '../ios/App/Assets.xcassets/AppIcon.appiconset/icon-1024.png')) : path.join(ziel, 'icon-' + n + '.png') });
    await page.close();
  }
  await browser.close();
  console.log('Symbole liegen in ' + ziel);
})();
