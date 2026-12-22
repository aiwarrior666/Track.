// App-Symbol erzeugen: „Stride.“ (22.12., seine Wahl H4: „ich finde h4 echt gut“): zwei gleiche Formen, um einen Schritt versetzt und nach vorn geneigt, zusammen ein S;
// oben Weiß, unten helles Grau, fast schwarzer einfarbiger Grund, ohne Farbe und ohne Schein. Bauplan: PLAN-RELEASE.md. Davor (21.12.) ein weißes S mit Punkt im Signatur-Verlauf.
// Aufruf: node tests/symbol.js [ordner]   (ohne Ordner werden icon-180/192/512.png im Projekt und das Symbol der iPhone-App überschrieben)
// Das Zeichen bleibt in der Mitte, weil iPhone und Android die Ecken abschneiden.
const { chromium } = require('playwright');
const path = require('path');

// Farben: [oben Anfang, oben Ende, unten Anfang, unten Ende, Grund]; hell ist das zweite Symbol der iPhone-App (ab 4.6, Einstellungen → Darstellung → App-Symbol)
const DUNKEL = ['#FFFFFF', '#F0F0F4', '#B9BAC6', '#E6E6EC', '#0B0B0D'], HELL = ['#17171C', '#2B2B33', '#8A8A96', '#B4B4BE', '#F6F6F8'];
const SVG = f => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="o" gradientUnits="userSpaceOnUse" x1="402" y1="124" x2="158" y2="248"><stop offset="0" stop-color="${f[0]}"/><stop offset="1" stop-color="${f[1]}"/></linearGradient>
    <linearGradient id="u" gradientUnits="userSpaceOnUse" x1="110" y1="388" x2="354" y2="264"><stop offset="0" stop-color="${f[2]}"/><stop offset="1" stop-color="${f[3]}"/></linearGradient>
  </defs>
  <rect width="512" height="512" fill="${f[4]}"/>
  <g transform="translate(256 256) skewX(-12) scale(1.1) translate(-256 -256)" stroke-width="24" stroke-linejoin="round">
    <path d="M390 136 H270 A100 100 0 0 0 170 236 H390 Z" fill="url(#o)" stroke="url(#o)"/>
    <path d="M122 276 H342 A100 100 0 0 1 242 376 H122 Z" fill="url(#u)" stroke="url(#u)"/>
  </g>
</svg>`;

(async () => {
  const ziel = process.argv[2] || path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  // 1024 ist das Symbol der iPhone-App (ohne runde Ecken, die schneidet iOS selbst)
  const kat = path.resolve(__dirname, '../ios/App/Assets.xcassets'), eigen = process.argv[2];
  const ort = { 'icon-1024.png': 'AppIcon.appiconset', 'icon-hell-1024.png': 'AppIconHell.appiconset' };
  for (const [n, f, name] of [[180, DUNKEL, 'icon-180.png'], [192, DUNKEL, 'icon-192.png'], [512, DUNKEL, 'icon-512.png'], [1024, DUNKEL, 'icon-1024.png'], [1024, HELL, 'icon-hell-1024.png']]) {
    const page = await browser.newPage({ viewport: { width: n, height: n } });
    await page.setContent('<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + SVG(f));
    await page.screenshot({ path: path.join(!eigen && ort[name] ? path.join(kat, ort[name]) : ziel, name) });
    await page.close();
  }
  await browser.close();
  console.log('Symbole liegen in ' + ziel);
})();
