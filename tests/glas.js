// Glas (17.12., sein Wort zu sieben Bildern aus iOS: „1 zu 1 diese Linien übernehmen, Pixel für Pixel“): jede Fläche trägt oben und unten die helle Linie, an den Seiten keine.
// Sein zweites Wort dazu: Es geht nur um die Linie. Festes hat keine Fläche (genau der Hintergrund), nur Schwebendes (Leiste, Hinweis, Menüs) ist durchscheinend.
// Nur erfundene Daten. Gemessen wird am Bildschirmfoto des Test-Browsers, Pixel für Pixel, auf schwarzem Grund wie in seinen Bildern.
/* Von Hand festgelegt, aus seinen Bildern (Grauwerte, ein Wert je Gerätepixel, von der Kante nach innen, auf der Fläche des jeweiligen Bildes):
   Karte (Kalender-Widget, Ordner): 123, 96, 75, danach 47 und Auslauf, auf der Fläche 30.
   Knopf (Kapseln „Bearbeiten“/„Neue Liste“, runde Knöpfe): 100, 79, 63 auf der Fläche 33.
   Feld und Schwebendes (Dock, Kapsel „Suchen“, Suchfeld): 127, 91, 68 auf der Fläche 17.
   Oben wie unten gleich; an den geraden Seiten keine Linie. Um die Ecke fällt die Linie wie am runden Knopf gemessen (Summe der drei Zeilen gegen oben):
   10° 0,79 · 20° 0,59 · 30° 0,40 · 40° 0,30 · 50° 0,20 · 60° 0,10 · 70° 0,05 · ab 80° nichts.
   Übernommen ist nur die Linie, nicht die Fläche (sein Wort): ohne Fläche gilt dieselbe Deckkraft, Wert = f + (Bild − Fläche im Bild) / (255 − Fläche im Bild) × (Linienfarbe − f);
   auf Schwarz also Karte 105, 74, 51, dann 19; Knopf 77, 53, 34; Feld 118, 79, 55. Linienfarbe dunkel Weiß, hell die Tinte (11, 18, 32) mit halber Deckkraft.
   Gegenfall: Gewähltes behält seinen Ring (Reihe auswahl), Blätter behalten den Umriss, schmale Bahnen bleiben ohne Kante, keine Fläche bekommt ein Zusatz-Element, Größen bleiben. */
const { oeffnen, bereich, pruefer, lauf, blaetterZu, einstSeite } = require('./lib');
const { beispiel } = require('./daten');

const KARTE = { oben: [123, 96, 75, 47], unten: [123, 96, 75], flO: 30, flU: 30 }, KNOPF = { linie: [100, 79, 63], fl: 33 }, FELD = { linie: [127, 91, 68], fl: 17 };
const ECKE = { 20: .59, 40: .30, 60: .10, 80: .01 };
const daten = () => ({ S: { routines: [], running: null }, LY: {}, E: { kz: ['kraft', 'tempo'] }, K: {
  ex: { a: { n: 'Kniebeuge' }, b: { n: 'Bankdrücken' } }, live: null, log: {}, meta: {}, plans: { p: { n: 'Ganzkörper', o: 1, items: [{ id: 'a', sets: 2 }, { id: 'b', sets: 2 }] } } } });

/* Legt eine schwarze (hell: weiße) Tafel über die Seite und darauf echte Bausteine der App; gibt deren Lage zurück. */
const tafel = (p, grund) => p.evaluate(grund => {
  const k = document.createElement('div'); k.id = 'glas-tafel';
  k.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:99999;background:' + grund;
  k.innerHTML = '<div class="card" data-n="karte" style="position:absolute;left:30px;top:30px;width:300px;height:150px;margin:0;padding:0"></div>' +
    '<button class="ghost" data-n="knopf" style="position:absolute;left:30px;top:210px;width:300px;height:48px;margin:0"></button>' +
    '<button class="chip" aria-pressed="false" data-n="chip" style="position:absolute;left:30px;top:290px;width:160px;height:36px;margin:0"></button>' +
    '<button class="chip" aria-pressed="true" data-n="gewaehlt" style="position:absolute;left:200px;top:290px;width:120px;height:36px;margin:0"></button>' +
    '<button class="x" data-n="rund" style="position:absolute;left:30px;top:350px;width:44px;height:44px;margin:0"></button>' +
    '<div class="gv-bahn" data-n="bahn" style="position:absolute;left:100px;top:370px;width:120px"></div>' +
    '<input type="text" data-n="feld" style="position:absolute;left:230px;top:350px;width:110px;height:44px;margin:0">';
  document.body.appendChild(k);
  const aus = {};
  k.querySelectorAll('[data-n]').forEach(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    aus[e.dataset.n] = { x: r.x, y: r.y, w: r.width, h: r.height, schatten: c.boxShadow, flaeche: c.backgroundImage + ' ' + c.backgroundColor, davor: getComputedStyle(e, '::before').content }; });
  return aus;
}, grund);
/* Bildschirmfoto der Tafel; liest Spalten und Zeilen als Listen von [r, g, b] */
async function foto(o, hp, s) {
  const buf = await o.page.screenshot({ clip: { x: 0, y: 0, width: 360, height: 420 } });
  return (x, y, dx, dy, n) => hp.evaluate(async ({ b64, x, y, dx, dy, n }) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const k = c.getContext('2d'); k.drawImage(im, 0, 0);
    const d = k.getImageData(0, 0, c.width, c.height).data;
    return Array.from({ length: n }, (_, i) => { const j = ((y + dy * i) * c.width + x + dx * i) * 4; return [d[j], d[j + 1], d[j + 2]]; });
  }, { b64: buf.toString('base64'), x: Math.round(x * s), y: Math.round(y * s), dx, dy, n });
}
const nah = (ist, soll, t) => ist.every((v, i) => Math.abs(v - soll[i]) <= t);
const mix = (f, a, L) => f.map((v, i) => v + a * (L[i] - v));
/* Oben und unten je die ersten Pixel in der Mitte, dazu die Seite in halber Höhe. Gibt '' oder die Unterschiede zurück. */
async function kante(lies, s, b, bild, fl, k, L, tol) {
  const xm = b.x + b.w / 2, ob = await lies(xm, b.y - 1 / s, 0, 1, 2 + 12 * s), un = await lies(xm, b.y + b.h, 0, -1, 2 + 12 * s), se = await lies(b.x - 1 / s, b.y + b.h / 2, 1, 0, 2 + 12 * s);
  const f = [];
  const reihe = (was, pr, werte, flBild) => { const innen = pr[1 + 11 * s];   // 11 Punkte hinter der Kante: die Fläche ohne Auslauf
    werte.forEach((w, i) => { if (s === 3 || i < 3) { const soll = mix(innen, k * (w - flBild) / (255 - flBild), L), ist = pr[1 + (s === 3 ? i : 0) + (s === 3 ? 0 : i * s / 3 | 0)];
      if (s === 3 && !nah(ist, soll, tol)) f.push(was + ' Pixel ' + (i + 1) + ': ' + ist + ' statt ' + soll.map(Math.round) + ' (Fläche ' + innen + ')'); } });
    return innen; };
  reihe('oben', ob, bild.oben, fl[0]); reihe('unten', un, bild.unten, fl[1]);
  if (!nah(se[1], se[1 + 11 * s], 2) || !nah(se[2], se[1 + 11 * s], 2)) f.push('Seite trägt eine Linie: ' + se[1] + ' / ' + se[2] + ' gegen Fläche ' + se[1 + 11 * s]);
  if (!nah(ob[0], se[0], 1) || !nah(un[0], se[0], 1)) f.push('außen nicht der Grund: ' + ob[0] + ' / ' + un[0] + ' / ' + se[0]);
  return { f: f.join(' · '), ob, un, se };
}

lauf(async () => {
  const P = pruefer('Glas: die Kante aller Flächen'), fehler = [];
  const W = [255, 255, 255], T = [11, 18, 32];

  // 1 · dunkel, Schärfe 3, auf Schwarz: genau die Werte aus seinen Bildern
  {
    const o = await oeffnen({ daten: beispiel(), schaerfe: 3 }), p = o.page, hp = await o.ctx.newPage(); await p.bringToFront();
    await bereich(p, 'heute'); await p.waitForTimeout(300);
    const b = await tafel(p, '#000'); await p.waitForTimeout(200); const lies = await foto(o, hp, 3);
    const xm = b.karte.x + b.karte.w / 2, ob = await lies(xm, b.karte.y, 0, 1, 12), un = await lies(xm, b.karte.y + b.karte.h - 1 / 3, 0, -1, 12);
    const g = a => a.map(v => v[0]), ohne = (w, fl) => (w - fl) / (255 - fl) * 255;   // dieselbe Deckkraft ohne die Fläche des Bildes, auf Schwarz
    P.ok('Karte auf Schwarz, oben: die Linie des Kalender-Widgets (123, 96, 75, dann 47 auf dessen Fläche 31) ohne Fläche: 105, 74, 51, dann 19 (je höchstens 4 Stufen daneben)', KARTE.oben.every((w, i) => Math.abs(ob[i][0] - ohne(w, KARTE.flO)) <= 4), g(ob).join(','));
    P.ok('Karte auf Schwarz, unten: dieselbe Linie wie oben (105, 74, 51)', KARTE.unten.every((w, i) => Math.abs(un[i][0] - ohne(w, KARTE.flU)) <= 4), g(un).join(','));
    const mi = await lies(xm, b.karte.y + 40, 0, 1, 1), mu = await lies(xm, b.karte.y + b.karte.h - 40, 0, 1, 1);
    P.ok('Karte: keine Fläche, innen genau der Grund (sein Wort: „nur die Linien“, Festes „wie im Hintergrund“)', mi[0].every(v => v === 0) && mu[0].every(v => v === 0) && / rgba\(0, 0, 0, 0\)$/.test(b.karte.flaeche) && /^none /.test(b.karte.flaeche), mi[0] + ' / ' + mu[0] + ' / ' + b.karte.flaeche);
    const ka = await kante(lies, 3, b.karte, KARTE, [KARTE.flO, KARTE.flU], 1, W, 4);
    P.ok('Karte: an den geraden Seiten keine Linie, außen der Grund', ka.f === '', ka.f);
    // Ecke: am runden Knopf fällt die Linie je Winkel wie in seinem Bild (Summe der drei Zeilen quer zur Kante, gegen oben; vier Viertel gemittelt)
    const rb = b.rund, F0 = await lies(rb.x, rb.y, 1, 0, 1), raster = [];
    for (let y = 0; y < Math.round(rb.h * 3); y++) raster.push((await lies(rb.x, rb.y + y / 3, 1, 0, Math.round(rb.w * 3))).map(v => v[0]));
    const R = rb.w * 3 / 2, px = (x, y) => (raster[Math.floor(y)] || [])[Math.floor(x)] || 0;
    const sum = w => [w, 360 - w, 180 - w, 180 + w].reduce((a, q) => { const t = q * Math.PI / 180; return a + [.5, 1.5, 2.5].reduce((z, d) => z + px(R + Math.sin(t) * (R - d), R - Math.cos(t) * (R - d)), 0) / 4; }, 0);
    const s0 = sum(0), ecke = Object.keys(ECKE).map(w => [w, sum(+w) / s0, ECKE[w]]);
    P.ok('Runder Knopf: um die Ecke fällt die Linie wie in seinem Bild (20° 0,59 · 40° 0,30 · 60° 0,10 · 80° nichts; je höchstens 0,08 daneben)', s0 > 100 && ecke.every(e => Math.abs(e[1] - e[2]) <= .08), 'oben ' + Math.round(s0) + ' · ' + ecke.map(e => e[0] + '°: ' + e[1].toFixed(2) + ' statt ' + e[2]).join(' · '));
    const kn = await kante(lies, 3, b.knopf, { oben: KNOPF.linie, unten: KNOPF.linie }, [KNOPF.fl, KNOPF.fl], 1, W, 4);
    P.ok('Knopf: oben wie unten die Linie der Kapseln „Bearbeiten“ und „Neue Liste“ (100, 79, 63 auf 33; ohne Fläche 77, 53, 34), an den Seiten keine Linie', kn.f === '', kn.f + ' | oben ' + g(kn.ob.slice(0, 6)));
    const ru = await kante(lies, 3, b.rund, { oben: KNOPF.linie, unten: KNOPF.linie }, [KNOPF.fl, KNOPF.fl], 1, W, 5);
    P.ok('Runder Knopf: dieselbe Linie oben und unten, an den Seiten keine', ru.f === '', ru.f);
    const ch = await kante(lies, 3, b.chip, { oben: KNOPF.linie, unten: KNOPF.linie }, [KNOPF.fl, KNOPF.fl], 1, W, 4), fe = await kante(lies, 3, b.feld, { oben: FELD.linie, unten: FELD.linie }, [FELD.fl, FELD.fl], 1, W, 4);
    P.ok('Feld: die Linie von Dock und Suchfeld (127, 91, 68 auf 17; ohne Fläche 118, 79, 55), an den Seiten keine', fe.f === '' && b.feld.schatten !== b.knopf.schatten, fe.f + ' | ' + g(fe.ob.slice(0, 5)));
    P.ok('Nicht gewählter Chip: dieselbe Linie wie jeder Knopf, überall gleich stark', ch.f === '' && b.chip.schatten === b.knopf.schatten, ch.f + ' | ' + g(ch.ob.slice(0, 5)));
    P.ok('Gegenfall: Gewähltes behält seinen Ring und bekommt keine Linie nach innen; die schmale Bahn bleibt ohne Kante',
      !/inset/.test(b.gewaehlt.schatten) && b.gewaehlt.davor !== 'none' && b.bahn.schatten === 'none', b.gewaehlt.schatten.slice(0, 60) + ' | ' + b.bahn.schatten);
    P.ok('Gegenfall: kein Zusatz-Element an Karte, Knopf und Chip (die Kante besteht nur aus Schatten), Größen wie gesetzt',
      b.karte.davor === 'none' && b.knopf.davor === 'none' && b.chip.davor === 'none' && b.karte.w === 300 && b.karte.h === 150 && b.knopf.h === 48 && b.chip.h === 36, JSON.stringify([b.karte.davor, b.knopf.davor, b.chip.davor, b.karte.w, b.karte.h, b.knopf.h, b.chip.h]));
    await p.evaluate(() => document.querySelector('#glas-tafel').remove());
    // die echten Flächen der App tragen genau diese Kante
    const echt = await p.evaluate(() => { const s = q => { const e = document.querySelector(q); return e ? getComputedStyle(e).boxShadow : 'fehlt ' + q; }, bg = q => { const e = document.querySelector(q); return e ? getComputedStyle(e).backgroundImage : 'fehlt'; };
      return { ov: s('#v-heute .ov'), ovbg: bg('#v-heute .ov') + ' ' + getComputedStyle(document.querySelector('#v-heute .ov')).backgroundColor, leiste: s('.tabs-in'), fleck: getComputedStyle(document.querySelector('.tabs-in'), '::before').boxShadow }; });
    const zahl = t => (t.match(/inset/g) || []).length;
    P.ok('Heute: die Karten tragen die Kante der Karte und keine Fläche', echt.ov === b.karte.schatten && echt.ovbg === 'none rgba(0, 0, 0, 0)' && zahl(echt.ov) === 22, echt.ov.slice(0, 80) + ' | ' + echt.ovbg);
    P.ok('Leiste unten: Kante wie das Dock (wie das Feld) und ihr Schatten nach unten; der Fleck des Bereichs mit der Linie der Knöpfe', zahl(echt.leiste) === 22 && /rgba\(0, 0, 0, 0\.5\) 0px 14px 40px -10px$/.test(echt.leiste) && echt.leiste.startsWith(b.feld.schatten) && zahl(echt.fleck) === 22, echt.leiste.slice(-60));
    // Festes ohne Fläche, Schwebendes durchscheinend mit Unschärfe; Gegenfall: schmale Bahnen und Gedrücktes behalten ihre Fläche
    const fl = await p.evaluate(() => { const k = document.createElement('div'); k.innerHTML = '<button class="ghost"></button><button class="x"></button><button class="chip" aria-pressed="false"></button><div class="card"><button class="chip" aria-pressed="false"></button></div><input type="text"><div class="seg2"></div><div class="row"></div><div class="lx-pm"></div><div class="pull-m"></div><div class="gv-bahn"></div><button class="lx-m" aria-expanded="true"></button>';
      document.body.appendChild(k); const aus = [...k.querySelectorAll('button,input,div')].map(e => { const c = getComputedStyle(e); return (e.className || e.tagName) + ':' + c.backgroundColor + ':' + /blur/.test(c.backdropFilter || c.webkitBackdropFilter || ''); }); k.remove();
      const t = getComputedStyle(document.querySelector('.tabs-in')); aus.push('leiste:' + t.backgroundColor + ':' + /blur/.test(t.backdropFilter || t.webkitBackdropFilter || '')); return aus; });
    const D = 'rgba(0, 0, 0, 0):false', von = n => fl.find(x => x.startsWith(n + ':')) || '', deck = n => { const m = /rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/.exec(von(n)); const t = m ? (m[1] || m[2]).split(/[,\/ ]+/).filter(Boolean) : []; return t.length > 3 ? +t[3] : (m ? 1 : -1); };
    P.ok('Festes ohne Fläche: Knopf, runder Knopf, Chip (auch auf der Karte), Karte, Zeile, Feld und Schalterreihe sind durchsichtig',
      ['ghost', 'x', 'chip', 'card', 'INPUT', 'seg2', 'row'].every(n => fl.filter(x => x.startsWith(n + ':')).every(x => x === n + ':' + D)), fl.join(' | '));
    P.ok('Schwebendes durchscheinend mit Unschärfe: Leiste unten (62 %), Menüs nur ein wenig (84 %), damit ihr Text lesbar bleibt',
      /:true$/.test(von('leiste')) && Math.abs(deck('leiste') - .62) < .02 && ['lx-pm', 'pull-m'].every(n => /:true$/.test(von(n)) && Math.abs(deck(n) - .84) < .02), [von('leiste'), von('lx-pm'), von('pull-m')].join(' | '));
    P.ok('Gegenfall: die schmale Bahn und der aufgeklappte Knopf behalten ihre Fläche', deck('gv-bahn') > 0 && deck('lx-m') > 0, von('gv-bahn') + ' | ' + von('lx-m'));
    // Blatt: Umriss statt Kante, Karten im Blatt mit Kante
    await einstSeite(p, 'gstat'); await p.waitForTimeout(400);
    const bl = await p.evaluate(() => { const d = document.querySelector('dialog[open]:not(.zu)'), c = getComputedStyle(d), k = getComputedStyle(d.querySelector('.card')), ch = getComputedStyle(d.querySelector('.chip[aria-pressed="false"]'));
      return { schatten: c.boxShadow, umriss: c.outlineStyle + ' ' + c.outlineWidth, karte: k.boxShadow, chip: ch.boxShadow }; });
    P.ok('Gegenfall Blatt: behält seinen Umriss und keine Kante nach innen; Karte und Chips darin tragen die Kante', !/inset/.test(bl.schatten) && bl.umriss === 'solid 1px' && bl.karte === b.karte.schatten && bl.chip === b.chip.schatten, bl.schatten + ' | ' + bl.umriss);
    await blaetterZu(p);
    // Nachtblau: dieselbe Kante, Fläche im Blauton
    const na = await p.evaluate(() => { document.documentElement.dataset.grund = 'nacht'; const e = document.querySelector('#v-heute .ov'), c = getComputedStyle(e); const r = [c.boxShadow, c.backgroundImage + ' ' + c.backgroundColor]; delete document.documentElement.dataset.grund; return r; });
    P.ok('Nachtblau: dieselbe Kante, ebenfalls ohne Fläche', na[0] === b.karte.schatten && na[1] === 'none rgba(0, 0, 0, 0)', na[0].slice(0, 50) + ' | ' + na[1]);
    fehler.push(...o.fehler); await o.browser.close();
  }

  // 2 · Schärfe 2 und 1: die Linie bleibt drei Gerätepixel
  for (const s of [2, 1]) {
    const o = await oeffnen({ daten: daten(), schaerfe: s }), p = o.page, hp = await o.ctx.newPage(); await p.bringToFront();
    const b = await tafel(p, '#000'); await p.waitForTimeout(200); const lies = await foto(o, hp, s);
    const ob = await lies(b.karte.x + b.karte.w / 2, b.karte.y, 0, 1, 5);
    // bei einfacher Schärfe liegt der Auslauf (in Punkten gebaut) drei Mal so tief unter den Zeilen: die erste stimmt genau, die nächsten fallen etwas schneller
    const t = s === 2 ? [4, 4, 4, 6] : [4, 8, 12, 12];
    P.ok('Schärfe ' + s + ': die Linie der Karte ist drei Gerätepixel (105, 74, 51 auf Schwarz), dann 19', KARTE.oben.every((w, i) => Math.abs(ob[i][0] - (w - KARTE.flO) / (255 - KARTE.flO) * 255) <= t[i]) && ob[0][0] > ob[1][0] && ob[1][0] > ob[2][0] && ob[2][0] > ob[3][0], ob.map(v => v[0]).join(','));
    fehler.push(...o.fehler); await o.browser.close();
  }

  // 3 · hell: dieselbe Kante in der Tinte, leiser (0,38); 320 px breit: nichts ragt heraus
  {
    const o = await oeffnen({ daten: daten(), schaerfe: 3, hell: true }), p = o.page, hp = await o.ctx.newPage(); await p.bringToFront();
    const b = await tafel(p, '#EEF1F8'); await p.waitForTimeout(200); const lies = await foto(o, hp, 3);
    // hell ist die Stärke meine Wahl, nicht aus seinen Bildern: die erste Zeile liegt 17 bis 25 % in Richtung Tinte (halbe Deckkraft), die Zeilen werden nach innen heller, innen und an den Seiten genau der Grund (238)
    const xm = b.karte.x + b.karte.w / 2, ob = await lies(xm, b.karte.y, 0, 1, 34), se = await lies(b.karte.x, b.karte.y + b.karte.h / 2, 1, 0, 3);
    const an = (238 - ob[0][0]) / (238 - T[0]);
    P.ok('Hell: Karte mit derselben Linie in der Tinte und leiser, ohne Fläche, an den Seiten keine Linie',
      an > .17 && an < .25 && ob[0][0] < ob[1][0] && ob[1][0] < ob[2][0] && ob[2][0] < ob[3][0] && ob[0][2] > ob[0][0] && ob[33][0] === 238 && se.every(v => v[0] === 238), ob.slice(0, 5).map(v => v.join('/')).join(' ') + ' | Seite ' + se.map(v => v[0]));
    fehler.push(...o.fehler); await o.browser.close();
  }
  {
    const o = await oeffnen({ daten: beispiel(), schaerfe: 2, breite: 320 }), p = o.page;
    await bereich(p, 'heute'); await p.waitForTimeout(300);
    const br = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth, [...document.querySelectorAll('#v-heute .ov')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })]);
    P.ok('320 px: nichts ragt heraus, die Karten liegen im Bild', br[0] <= br[1] && br[2], br.join(' '));
    fehler.push(...o.fehler); await o.browser.close();
  }
  await P.ende(null, fehler);
});
