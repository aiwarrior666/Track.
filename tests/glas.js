// Glas nur, wo sich etwas ändert oder schwebt (17.12., seine Wahl B nach „überall ist zu viel … so wie iOS das macht“).
// Nur erfundene Daten. Der Ring wird am Bildschirmfoto gemessen, Pixel für Pixel gegen die Werte aus seinem Bild (tests/ring.js).
/* Von Hand festgelegt:
   Glas (Ring wie bei der Auswahl, keine Bereichsfarbe): Markierung der Schalter (.seg2), heute in der Wochenleiste, gewählter Bereich in der Leiste unten,
   runde Knöpfe am Rand (.x, .add) und „…“ (.lx-m): ohne Fläche. Leiste unten, Hinweis, Menüs: durchscheinende Fläche, derselbe Ring.
   Kein Glas (Gegenfälle, alles wie vor dem Glas): Karten, Kacheln, Felder, nicht gewählte Chips, Kapsel-Knöpfe (.ghost) behalten ihre Fläche und ihre alte Kante; Blätter bleiben deckend.
   Lage: Die wandernde Markierung der Leiste deckt genau den Knopf ihres Bereichs (bei „Gesundheit“ in voller Leiste 13 % breiter, bei 320 px 24 %; unter dem Finger 7 % breiter und 12 % höher);
   die Markierung eines Schalters gleitet von der alten Stelle herüber und steht danach genau auf ihrem Knopf. */
const { oeffnen, bereich, pruefer, lauf } = require('./lib');
const { beispiel } = require('./daten');
const { profil, gegenBild } = require('./ring');

// echte Bausteine auf einer ruhigen Tafel (Grund der Seite), damit nur der Ring zu messen ist
const TAFEL = `(() => { const t = document.createElement('div'); t.id = 'glas-tafel';
  t.style.cssText = 'position:fixed;inset:0;z-index:99999;background:var(--bg);padding:20px;display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start;align-content:flex-start';
  t.innerHTML = '<button class="x" id="g-x"></button><button class="x sm" id="g-xs"></button><button class="add" id="g-add"></button><button class="lx-m" id="g-m"></button>' +
    '<div class="wk" style="display:block"><button class="wd now" id="g-wd" style="width:44px;height:50px"></button></div>' +
    '<div class="seg2" style="width:200px;padding:9px"><button aria-pressed="true" id="g-seg" style="height:30px"></button><button aria-pressed="false" style="height:30px"></button></div>' +
    '<div class="tabs-in" id="g-bar" style="--n:5;--i:3;width:300px;height:54px;margin:0;box-shadow:var(--g-pix)"></div>' +
    '<div class="toast" id="g-toast" style="position:static;animation:none;margin:0;width:200px;height:44px;box-shadow:var(--g-pix)"></div>' +
    '<div class="lx-pm" id="g-pm" style="position:static;width:200px;height:90px;box-shadow:var(--g-pix)"></div>' +
    '<div class="card" id="g-card" style="width:160px;height:70px;margin:0"></div><button class="ghost" id="g-ghost" style="width:120px"></button><button class="chip" aria-pressed="false" id="g-chip">Chip</button><button class="chip" aria-pressed="true" id="g-chip2">Chip</button><input type="text" id="g-feld" style="width:120px">';
  document.body.appendChild(t); })()`;
const RING = [['#g-x', 'Schließen (rund, 32)'], ['#g-xs', 'runder Knopf 36'], ['#g-add', 'Zahnrad und „+“ (rund, 30)'], ['#g-m', '„…“'], ['#g-wd', 'heute in der Wochenleiste'], ['#g-chip2', 'gewählter Chip']];
/* Leiste unten seit 18.12. (seine Wahl Z) ohne Ring außen: nur Milchglas, der Ring sitzt am gewählten Bereich. Sie steht deshalb nicht mehr in SCHWEB, sondern in st.schweb mit „kein Ring“. */
const SCHWEB = [['#g-toast', 'Hinweis'], ['#g-pm', 'Menü']];

async function messen(P, was, { schaerfe, hell, tol }) {
  const o = await oeffnen({ daten: beispiel(), schaerfe, hell }), p = o.page, hp = await o.browser.newPage();
  await bereich(p, 'heute'); await p.waitForTimeout(300); await p.evaluate(TAFEL); await p.waitForTimeout(200);
  // Kreise: Bei zweifacher Schärfe trägt ein kleiner Kreis die Linie nur auf den zwei mittleren Pixeln fast voll (gemessen 100 statt 108), darum dort mehr Spiel
  const rund = sel => /g-x|g-add/.test(sel);
  for (const [sel, name] of RING.filter(x => schaerfe > 1 || x[0] === '#g-wd')) { const chip = sel === '#g-chip2';   /* gewählter Chip: seit 17.12. abends (Tafel 22 B) Ring auf Fläche Stufe 3, gemessen auf dieser Fläche */
    const f = gegenBild(await profil(o, hp, sel, schaerfe), schaerfe, !hell, rund(sel) ? (schaerfe === 2 ? 14 : 4) : tol, chip); P.ok(was + ': ' + name + ' trägt den Ring aus seinem Bild, ' + (chip ? 'auf Fläche Stufe 3' : 'ohne Fläche'), !f, f); }
  // Markierung im Schalter: liegt auf der Fläche des Schalters, der Knopf selbst hat keine eigene
  if (schaerfe > 1) { const pr = await profil(o, hp, '#g-seg', schaerfe); pr.sp[2 * schaerfe] = pr.ze[0]; const f = gegenBild(pr, schaerfe, !hell, tol); P.ok(was + ': Markierung im Schalter trägt den Ring, ohne eigene Fläche', !f, f); }
  for (const [sel, name] of SCHWEB) { const f = gegenBild(await profil(o, hp, sel, schaerfe), schaerfe, !hell, tol || 4, true); P.ok(was + ': ' + name + ' trägt den Ring auf durchscheinender Fläche', !f, f); }
  await o.browser.close();
}

lauf(async () => {
  const P = pruefer('Glas: nur Bewegliches und Schwebendes');
  await messen(P, 'dunkel, dreifach', { schaerfe: 3, hell: false });
  await messen(P, 'hell, dreifach', { schaerfe: 3, hell: true });
  await messen(P, 'dunkel, zweifach', { schaerfe: 2, hell: false, tol: 4 });
  await messen(P, 'dunkel, einfach', { schaerfe: 1, hell: false, tol: 6 });

  // Gegenfälle und Zustände
  const o = await oeffnen({ daten: beispiel(), schaerfe: 3 }), p = o.page;
  await bereich(p, 'heute'); await p.waitForTimeout(300); await p.evaluate(TAFEL);
  const st = await p.evaluate(() => { const c = (q, ps) => getComputedStyle(document.querySelector(q), ps), r = getComputedStyle(document.documentElement), v = n => r.getPropertyValue(n).trim();
    const probe = document.createElement('div'); document.body.appendChild(probe); const sh = n => { probe.style.boxShadow = 'var(' + n + ')'; return getComputedStyle(probe).boxShadow; };
    const erg = { karte: [c('#g-card').backgroundColor, c('#g-card').boxShadow === sh('--rand'), c('#g-card', '::before').content],
      ghost: [c('#g-ghost').backgroundColor, c('#g-ghost').boxShadow === sh('--rand-s'), c('#g-ghost', '::before').content],
      chip: [c('#g-chip').backgroundColor, c('#g-chip').boxShadow === sh('--rand-s'), c('#g-chip', '::before').content],
      feld: [c('#g-feld').backgroundColor, /inset/.test(c('#g-feld').boxShadow)],
      rund: ['#g-x', '#g-xs', '#g-add', '#g-m', '#g-wd', '#g-seg'].map(q => c(q).backgroundColor + ' ' + (c(q, '::before').content !== 'none') + ' ' + /inset/.test(c(q).boxShadow)).join(' | '),
      heute: c('#g-wd').backgroundImage.indexOf('color-mix') < 0 && !/srgb|rgba?\((?!255, 255, 255|0, 0, 0)/.test(c('#g-wd').boxShadow),
      schweb: ['#g-bar', '#g-toast', '#g-pm'].map(q => /blur/.test(c(q).backdropFilter || c(q).webkitBackdropFilter || '') + ' ' + (q === '#g-bar' ? c(q, '::after').display !== 'none' : c(q, '::before').content !== 'none')).join(' | '),
      flaeche: v('--surface') };
    probe.remove(); return erg; });
  P.ok('Gegenfall Karte: Fläche und Kante wie vor dem Glas, kein Ring', st.karte[0] !== 'rgba(0, 0, 0, 0)' && st.karte[1] && st.karte[2] === 'none', JSON.stringify(st.karte));
  P.ok('Gegenfall Kapsel-Knopf (.ghost): Fläche und Kante wie vor dem Glas, kein Ring', st.ghost[0] !== 'rgba(0, 0, 0, 0)' && st.ghost[1] && st.ghost[2] === 'none', JSON.stringify(st.ghost));
  P.ok('Gegenfall nicht gewählter Chip: Fläche und Kante wie vor dem Glas, kein Ring', st.chip[0] !== 'rgba(0, 0, 0, 0)' && st.chip[1] && st.chip[2] === 'none', JSON.stringify(st.chip));
  P.ok('Gegenfall Feld: behält seine Fläche und seine Kante', st.feld[0] !== 'rgba(0, 0, 0, 0)' && st.feld[1], JSON.stringify(st.feld));
  P.ok('Flächen der Seite sind nicht mehr durchsichtig (--surface)', st.flaeche && st.flaeche !== 'transparent', st.flaeche);
  P.ok('runde Knöpfe, „…“, heute, Markierung: keine Fläche, Ring in ::before, keine alte Kante', st.rund.split(' | ').every(x => x === 'rgba(0, 0, 0, 0) true false'), st.rund);
  P.ok('heute in der Wochenleiste trägt keine Bereichsfarbe mehr', st.heute);
  P.ok('Schwebendes: Unschärfe und Ring; die Leiste unten Unschärfe ohne Ring außen (seine Wahl 18.12.)', st.schweb === 'true false | true true | true true', st.schweb);
  await p.evaluate(() => document.querySelector('#glas-tafel').remove());

  // Leiste unten: Die Markierung steht genau auf dem Knopf des gewählten Bereichs; sie trägt keine Farbe
  const lage = () => p.evaluate(() => { const bar = document.querySelector('.tabs-in'), c = getComputedStyle(bar, '::before'), m = new DOMMatrix(c.transform), b = bar.getBoundingClientRect();
    const t = document.querySelector('.tab[aria-current="page"]').getBoundingClientRect(), w = parseFloat(c.width) * m.a, h = parseFloat(c.height) * m.d, x = b.left + parseFloat(c.left) + m.e, y = b.top + parseFloat(c.top) + m.f;
    const a = getComputedStyle(document.querySelector('.tab[aria-current="page"]'), '::before');
    return { ring: [x, y, w, h].map(v => Math.round(v * 10) / 10), knopf: [t.left, t.top, t.width, t.height].map(v => Math.round(v * 10) / 10), f: +getComputedStyle(bar).getPropertyValue('--f'), bg: c.backgroundColor + ' ' + c.boxShadow, aus: [parseFloat(a.width), parseFloat(a.left)] }; });
  const passt = (l, sx, sy) => { const [x, y, w, h] = l.ring, [tx, ty, tw, th] = l.knopf, f = (sx || l.f); return Math.abs(w - tw * f) < .6 && Math.abs(h - th * (sy || 1)) < .6 && Math.abs(x + w / 2 - (tx + tw / 2)) < .6 && Math.abs(y + h / 2 - (ty + th / 2)) < .6; };
  for (const b of ['heute', 'routinen', 'gewicht', 'haushalt', 'training']) { await bereich(p, b); await p.waitForTimeout(650); const l = await lage();
    P.ok('Leiste, Bereich ' + b + ': der Ring steht genau auf dem Knopf' + (l.f > 1 ? ' (' + l.f + '-fach breit)' : ''), passt(l) && l.bg === 'rgba(0, 0, 0, 0) none' && Math.abs(l.aus[0] - l.knopf[2] * l.f) < .6, JSON.stringify(l)); }
  await bereich(p, 'gewicht'); await p.waitForTimeout(650);
  P.ok('„Gesundheit“ in voller Leiste: Ring 13 % breiter als der Knopf', (await lage()).f === 1.13, JSON.stringify(await lage()));
  await p.evaluate(() => document.querySelector('.tabs-in').classList.add('zieht')); await p.waitForTimeout(50);
  { const l = await lage(); P.ok('unter dem Finger: Ring 7 % breiter und 12 % höher, um die Mitte des Knopfs', passt(l, 1.07, 1.12), JSON.stringify(l)); }
  await p.evaluate(() => document.querySelector('.tabs-in').classList.remove('zieht'));

  // Schalter (mit Bewegung): Markierung gleitet herüber und steht danach auf ihrem Knopf; ohne Bewegung steht sie sofort richtig
  const b2 = await oeffnen({ daten: beispiel(), schaerfe: 3, bewegung: true }), bp = b2.page;
  await bereich(bp, 'training'); await bp.waitForTimeout(600);
  await bp.click('#v-training .seg2.mini button[aria-pressed="false"]');
  const um = await bp.evaluate(() => { const b = document.querySelector('#v-training .seg2.mini button[aria-pressed="true"]'), c = getComputedStyle(b, '::before'); return { gleit: b.classList.contains('gleit'), von: parseFloat(b.style.getPropertyValue('--von')), name: c.animationName }; });
  P.ok('Schalter: die Markierung gleitet von der alten Stelle herüber', um.gleit && um.von < 0 && um.name === 'gleit', JSON.stringify(um));
  await bp.waitForTimeout(450);
  const ruhe = await bp.evaluate(() => { const b = document.querySelector('#v-training .seg2.mini button[aria-pressed="true"]'), c = getComputedStyle(b, '::before'), m = new DOMMatrix(c.transform), r = b.getBoundingClientRect();
    return [parseFloat(c.width) * m.a - r.width, parseFloat(c.height) * m.d - r.height, m.e, m.f].map(v => Math.round(v * 10) / 10); });
  P.ok('nach dem Gleiten: Ring genau so groß wie der Knopf und ohne Versatz', ruhe.every(v => Math.abs(v) < .6), JSON.stringify(ruhe));
  P.ok('mit Bewegung: kein Fehler in der App', !b2.fehler.length, b2.fehler.join(' · '));
  await b2.browser.close();
  await bereich(p, 'training'); await p.waitForTimeout(400); await p.click('#v-training .seg2.mini button[aria-pressed="false"]'); await p.waitForTimeout(80);
  const still = await p.evaluate(() => { const b = document.querySelector('#v-training .seg2.mini button[aria-pressed="true"]'), c = getComputedStyle(b, '::before'), m = new DOMMatrix(c.transform), r = b.getBoundingClientRect();
    return [parseFloat(c.width) * m.a - r.width, parseFloat(c.height) * m.d - r.height, m.e, m.f].map(v => Math.round(v * 10) / 10); });
  P.ok('ohne Bewegung: der Ring steht sofort genau auf dem neuen Knopf', still.every(v => Math.abs(v) < .6), JSON.stringify(still));
  /* Schalter (17.12., seine Wahl A nach Tafeln 17 und 20: „diese doppelte, irgendwie unsauber“): Die Bahn trägt keine Kante mehr, nur die gewählte Seite den Ring. Gegenfall: ein anderes Bedienteil behält seine Kante. */
  const bahn = await p.evaluate(() => { const s = document.querySelector('#v-training .seg2.mini'), b = s.querySelector('[aria-pressed="true"]'), g = document.createElement('button'); g.className = 'ghost'; document.body.appendChild(g);
    const r = [getComputedStyle(s).boxShadow, getComputedStyle(b).boxShadow !== 'none', getComputedStyle(g).boxShadow !== 'none', getComputedStyle(s).backgroundColor]; g.remove(); return r; });
  P.ok('Schalter: die Bahn ohne Kante, die gewählte Seite mit Ring, die Fläche der Bahn bleibt; ein Knopf (.ghost) behält seine Kante', bahn[0] === 'none' && bahn[1] && bahn[2] && bahn[3] !== 'rgba(0, 0, 0, 0)', JSON.stringify(bahn));
  P.ok('kein Fehler in der App', !o.fehler.length, o.fehler.join(' · '));
  await o.browser.close();

  // 320 px: Leiste und heute stehen richtig, nichts ragt hinaus
  const s = await oeffnen({ daten: beispiel(), schaerfe: 3, breite: 320 }), q = s.page;
  await bereich(q, 'gewicht'); await q.waitForTimeout(650);
  const eng = await q.evaluate(() => { const bar = document.querySelector('.tabs-in'), c = getComputedStyle(bar, '::before'), m = new DOMMatrix(c.transform), b = bar.getBoundingClientRect(), t = document.querySelector('.tab[aria-current="page"]').getBoundingClientRect();
    const w = parseFloat(c.width) * m.a, x = b.left + parseFloat(c.left) + m.e; return { f: +getComputedStyle(bar).getPropertyValue('--f'), mitte: Math.round((x + w / 2 - t.left - t.width / 2) * 10) / 10, breite: Math.round((w - t.width * 1.24) * 10) / 10, rand: x >= b.left && x + w <= b.right, quer: document.documentElement.scrollWidth <= 320 }; });
  P.ok('320 px, „Gesundheit“: Ring 24 % breiter, mittig auf dem Knopf, in der Leiste, nichts ragt hinaus', eng.f === 1.24 && Math.abs(eng.mitte) < .6 && Math.abs(eng.breite) < .6 && eng.rand && eng.quer, JSON.stringify(eng));
  await s.browser.close();

  // Nachtblau: dieselben Regeln
  const n = await oeffnen({ daten: Object.assign(beispiel(), { E: Object.assign({}, beispiel().E, { grund: 'nacht' }) }), schaerfe: 3 }), np = n.page, nh = await n.browser.newPage();
  await bereich(np, 'heute'); await np.waitForTimeout(300); await np.evaluate(TAFEL); await np.waitForTimeout(200);
  { const f = gegenBild(await profil(n, nh, '#g-x', 3), 3, true); P.ok('Nachtblau: runder Knopf trägt denselben Ring', !f, f); }
  { const f = gegenBild(await profil(n, nh, '#g-wd', 3), 3, true); P.ok('Nachtblau: heute trägt denselben Ring, ohne Bereichsfarbe', !f, f); }
  await n.browser.close();

  /* Milchglas gleichmäßig (sein Wort 17.12. zu einem Prüfbild: „wieso ist die Transparenz ungleichmäßig? iOS macht es nicht so“): Hinter dem Menü „…“ liegt ein hartes Streifenmuster.
     Das Menü muss es überall gleich weich zeichnen: Rest-Kontrast am rechten und unteren Rand nicht höher als in der Mitte. Mit echter Schärfe (o.echt), siehe tests/lib.js. */
  const g = await oeffnen({ daten: beispiel(), schaerfe: 3, echt: !process.env.NACHGEAHMT }), gp = g.page, gh = await g.browser.newPage();
  await bereich(gp, 'training'); await gp.waitForTimeout(300); await gp.click('#v-training .subtabs [data-v="kraft"]').catch(() => {}); await gp.waitForTimeout(300);
  { const st = await gp.$$('#v-training [data-k="start"]'); await st[st.length - 1].click(); await gp.waitForTimeout(500); }
  await gp.click('.lx-m'); await gp.waitForTimeout(400);
  const kasten = await gp.evaluate(() => { const m = [...document.querySelectorAll('.lx-pm')].find(m => m.offsetWidth), q = m.getBoundingClientRect(), d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:' + (q.left - 30) + 'px;top:' + (q.top - 30) + 'px;width:' + (q.width + 60) + 'px;height:' + (q.height + 60) + 'px;z-index:1;pointer-events:none;background:repeating-linear-gradient(45deg,#fff 0 6px,#000 6px 12px)';
    m.parentElement.insertBefore(d, m); return { x: q.left, y: q.top, width: q.width, height: q.height, dpr: devicePixelRatio }; });
  await gp.waitForTimeout(200);
  const rest = await gh.evaluate(async ({ b64, w, h }) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const f = im.width / w;
    /* Spanne der Helligkeit in einem Streifen ohne Schrift */
    const spanne = (x0, y0, x1, y1) => { const d = x.getImageData(Math.round(x0 * f), Math.round(y0 * f), Math.round((x1 - x0) * f), Math.round((y1 - y0) * f)).data; let mn = 255, mx = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] < mn) mn = d[i]; if (d[i] > mx) mx = d[i]; } return mx - mn; };
    return { mitte: spanne(w * .45, h * .55, w * .75, h * .62), rechts: spanne(w - 14, h * .3, w - 6, h * .8), unten: spanne(w * .5, h - 14, w * .9, h - 6), links: spanne(6, h * .3, 14, h * .8) }; },
    { b64: (await gp.screenshot({ clip: kasten })).toString('base64'), w: kasten.width, h: kasten.height });
  P.ok('Menü „…“ über Streifen: dreifache Schärfe', kasten.dpr === 3, String(kasten.dpr));
  P.ok('Menü „…“ über Streifen: überall gleich weich, an den Rändern nicht mehr Muster als in der Mitte', rest.mitte <= 6 && rest.rechts <= rest.mitte + 6 && rest.unten <= rest.mitte + 6 && rest.links <= rest.mitte + 6, JSON.stringify(rest));
  await P.ende(g.browser, []);
});
