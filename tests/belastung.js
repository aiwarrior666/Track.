// Belastung seit v344 (sein Ja 24.12.): Herz und Muskeln, Alltag erst ab 40 % der Reserve, zwei Stunden nach dem Training nicht, Ziel nach Art des Trainings, letzte 7 Tage, Nachholen aus Health.
// Regeln: PLAN-BELASTUNG.md und die Kommentare in index.html. Die Uhr steht fest: Mittwoch, 9.12.2026, 18:00. Aufruf: node tests/belastung.js · NUR=herz,muskeln für einzelne Teile · ALT=<Pfad> prüft eine ältere index.html
const { oeffnen, text, bereich, cardio, cardioBlatt, gespeichert, pruefer, lauf } = require('./lib.js'), ref = require('./belastungref.js');
const url = process.env.ALT ? 'file://' + process.env.ALT : undefined, [JJ, MM, TT] = (process.env.TRACK_DATUM || '2026-12-09').split('-').map(Number), UHR = new Date(JJ, MM - 1, TT, 18, 0), TK = process.env.TRACK_DATUM || '2026-12-09';   // Grenztage: node tests/grenzen.js belastung
const pad = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), vor = i => key(new Date(JJ, MM - 1, TT - i));
const um = (h, m = 0, i = 0) => new Date(JJ, MM - 1, TT - i, h, m).getTime(), huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
/* Stufen: Minuten bei 40 + 5·s bis 45 + 5·s. Ruhepuls 50 und ohne Geburtstag Pulsmax 190: Reserve 140, 30 % = 92, 40 % = 106 */
const H = o => { const h = Array(Math.max(0, ...Object.keys(o).map(Number)) + 1).fill(0); for (const s in o) h[s] = o[s]; return h; };
const tag = (bt, ba, mehr) => Object.assign({ rp: 50, bt: H(bt || {}), ba: H(ba || {}), bv: 2 }, mehr);
const daten = (kp, mehr) => Object.assign({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: {} }, T: { runs: {}, hk: {}, vo: {}, kp } }, mehr || {}, { E: Object.assign({ mga: 0, mgb: 0 }, (mehr || {}).E) });
const kraft = (log, mehr) => ({ K: Object.assign({ ex: { a: { n: 'Bankdrücken' }, b: { n: 'Rudern' } }, log, plans: {}, meta: {}, live: null }, mehr) });
const auf = (d, o) => oeffnen(Object.assign({ url, uhr: UHR, skript: huelle, daten: d }, o));
const kopf = async page => { await bereich(page, 'gewicht'); const b = await page.$('#v-gewicht [data-g="sub"][data-v="belastung"]'); if (b && (await b.getAttribute('aria-pressed')) !== 'true') await b.click(); await page.waitForTimeout(80);
  return page.evaluate(() => { const e = document.querySelector('#v-gewicht .bl-hero'), l = e.getAttribute('aria-label') || '', z = l.match(/Herz (\d+), Muskeln (\d+)/) || []; return { p: e.querySelector('.kp b').textContent, h: z[1], m: z[2], w: e.querySelector('.er-kt b').textContent, s: e.querySelector('.er-kt .sub').innerText.replace(/\s+/g, ' ') }; }); };
const neu = async (page, d) => { await page.evaluate(x => localStorage.setItem('takt.v1', JSON.stringify(x)), d); await page.reload(); await page.waitForTimeout(250); };
const heuteDoc = async page => { await page.evaluate(() => { window.TrackHuelle.info({ app: '4.5', server: { t: 0, s: 0 }, kalender: 'aus' }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.__post = window.__post.filter(x => x.art !== 'server'); window.TrackHuelle.hochladen(); }); await page.waitForTimeout(150);
  return page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && JSON.parse(m.docs['track-heute']).koerper.belastung; }); };
/* Belastung eines früheren Tages, wie sie an den Server ginge */
const heuteVon = async (page, tag) => { await heuteDoc(page); return page.evaluate(t => { const m = window.__post.filter(x => x.art === 'server').pop(), d = JSON.parse(m.docs['track-koerper']), z = d.tage.find(q => q[0] === t); window.__post = window.__post.filter(x => x.art !== 'server'); return z && z[d.spalten.indexOf('belastung_prozent')]; }, tag); };
/* Antwort der iPhone-App auf den Abruf von heute */
const live = async (page, hr, art = 'stress') => { await page.evaluate(([hr, art]) => window.TrackHuelle.nacht({ tag: art, hr, hv: [], hz: [], st: [] }), [hr, art]); await page.waitForTimeout(150); };
const reihe = (von, bis, abstand, puls) => { const l = []; for (let t = von; t < bis; t += abstand * 1000) l.push([t, typeof puls === 'function' ? puls((t - von) / 6e4) : puls]); return l; };

lauf(async () => {
  const p = pruefer('Belastung'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const nur = process.env.NUR ? process.env.NUR.split(',') : null, teile = [], teil = (n, f) => { if (!nur || nur.includes(n)) teile.push([n, f]); };
  /* Je Minute x · 0,64 · e^(1,92 x), x = (Mitte der Stufe − 50) ÷ 140:
       Stufe 20 (142,5): x = 0,660714 → 1,503582 · Stufe 14 (112,5): x = 0,446429 → 0,285714 · e^(0,857143) = 0,673255 · Stufe 12 (102,5): x = 0,375 → 0,493064 · Stufe 9 (87,5): 0,268 */
  teil('herz', async () => {
    const { browser, page, fehler } = await auf(daten({ [TK]: tag({ 20: 30, 12: 20, 9: 60 }, { 14: 10, 12: 40 }) }));
    /* v358: Die Grenze läuft weich über ± 5 % der Reserve, Anteil = (x − Grenze + 0,05) ÷ 0,1. Training (Grenze 0,3): Stufe 9 x 0,267857 → 0,178571 · 0,286705 = 0,051197; Stufe 12 und 20 ganz:
       30 · 1,503582 + 20 · 0,493064 + 60 · 0,051197 = 58,041. Alltag (Grenze 0,4, kein Tag mit Trainingsminuten): Stufe 14 → 0,964286 · 0,673255 = 0,649217, Stufe 12 → 0,25 · 0,493064 = 0,123266:
       10 · 0,649217 + 40 · 0,123266 = 11,423. Zusammen 69,463 → 46,8 → 47 % (bis v357 43) */
    gleich('Training um 30 %, Alltag um 40 % der Reserve, weich: 47 %, alles vom Herz', (({ p, h, m }) => [p, h, m])(await kopf(page)), ['47', '47', '0']);
    /* Ein Tag, den nur die iPhone-App kennt (hh ohne Uhrzeit): alles um 40 % → 30 · 1,503582 + 10 · 0,649217 + 60 · 0,123266 = 58,996 → 41,5 → 42 % */
    await neu(page, daten({ [TK]: { rp: 50, hh: H({ 20: 30, 14: 10, 12: 60, 9: 60 }) } })); gleich('Tag ohne Trennung (hh): alles um 40 %: 42 %', (await kopf(page)).p, '42');
    /* Frau: 0,86 · e^(1,67 x): Stufe 20: 0,568214 · e^(1,103393) = 1,712873 → 30 min 51,386 → 37,3 → 37 % */
    await neu(page, daten({ [TK]: tag({ 20: 30 }) }, { E: { sex: 'w' } })); gleich('Frau mit ihren Faktoren: 37 %', (await kopf(page)).p, '37');
    /* Neuer Maximalpuls rechnet auch gespeicherte Tage neu: fest 170 → x = 92,5 ÷ 120 = 0,770833 → 0,493333 · e^(1,48) = 2,167123 → 30 min 65,014 → 44,6 → 45 % (190: 45,107 → 33,6 → 34 %) */
    await neu(page, daten({ [TK]: tag({ 20: 30 }) })); const vorher = (await kopf(page)).p; await neu(page, daten({ [TK]: tag({ 20: 30 }) }, { E: { cMax: 170 } })); gleich('Maximalpuls in den Einstellungen geändert: derselbe Tag 45 statt 34 %', [vorher, (await kopf(page)).p], ['34', '45']);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Ruhepuls und gemessener Höchstpuls (aus nachrechnen.js, unverändert): Heute kein Ruhepuls; davor 48 (1 Tag zurück), 52 (3), 58 (7), 40 (8: zählt nicht mehr) → Median 52.
     Vor 89 Tagen 2 min bei 195–200 und 1 min bei 190–195 → Pulsmax 195 (untere Kante). 30 min bei 142,5: x = 90,5 ÷ 143 → 40,96 → 31 %. Daneben: vor 90 Tagen, nur 1,9 min in der Stufe
     oder die Stufe darunter leer → Pulsmax 190 → x = 90,5 ÷ 138 → 44,35 → 33 % */
  teil('puls', async () => {
    const mitMax = (i, oben, darunter) => daten({ [vor(1)]: { rp: 48 }, [vor(3)]: { rp: 52 }, [vor(7)]: { rp: 58 }, [vor(8)]: { rp: 40 }, [TK]: { hh: H({ 20: 30 }) }, [vor(i)]: { hh: H({ 31: oben, 30: darunter }) } });
    const { browser, page, fehler } = await auf(mitMax(89, 2, 1)), l = [(await kopf(page)).p]; for (const q of [[90, 2, 1], [10, 1.9, 1], [10, 5, 0]]) { await neu(page, mitMax(...q)); l.push((await kopf(page)).p); }
    gleich('Ruhepuls = Median der 7 Tage davor, Höchstpuls vor 89 Tagen gemessen: 31 %; vor 90 Tagen, zu kurz oder einzeln: 33 %', l, ['31', '33', '33', '33']); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('muskeln', async () => {
    const T45 = { [TK]: tag({ 20: 30 }) };   // Herz 45,107
    /* drei Sätze 60 × 8, bestes 1RM 76: je 5 · 8 · 60 ÷ 76 ÷ 7,5 = 4,210526 → 12,632 → Summe 57,739 → 40,8 → 41 %, davon Herz 41 · 45,107 ÷ 57,739 = 32,0 → 32, Muskeln 9 */
    const { browser, page, fehler } = await auf(daten(T45, kraft({ [TK]: { a: [[60, 8], [60, 8], [60, 8]] } })));
    gleich('drei Sätze 60 × 8: 41 %, Herz 32 und Muskeln 9 ergeben zusammen die Zahl', (({ p, h, m }) => [p, h, m])(await kopf(page)), ['41', '32', '9']);
    /* zehn Sätze 100 × 40 (1RM 233,33): je 11,43, zählt 8 → 80 → 125,107 → 67,9 → 68 %. Vier Sätze 20 × 3 nach 100 × 5: je 5 · 3 · 20 ÷ 116,67 ÷ 7,5 = 0,343, zählt 1 → 4 → 49,107 → 36,0 → 36 %.
       Drei Sätze ohne Gewicht: je 5 → 15 → 60,107 → 42,1 → 42 % */
    for (const [n, log, soll] of [['höchstens 8 je Satz', { [TK]: { a: Array(10).fill([100, 40]) } }, '68'], ['mindestens 1 je Satz', { [vor(10)]: { a: [[100, 5]] }, [TK]: { a: Array(4).fill([20, 3]) } }, '36'], ['ohne Gewicht 5 je Satz', { [TK]: { a: [[0, 20], [0, 20], [0, 20]] } }, '42']]) { await neu(page, daten(T45, kraft(log))); gleich(n + ': ' + soll + ' %', (await kopf(page)).p, soll); }
    /* Eine schwere Einheit von heute ändert frühere Tage nicht: gestern zehn Sätze 60 × 15 (1RM 90): je 6,667 → 66,67; heute 200 × 5. Mit 1RM 233 rückwirkend wären es 25,7 */
    await neu(page, daten({ [vor(1)]: tag({}), [TK]: tag({}) }, kraft({ [vor(1)]: { a: Array(10).fill([60, 15]) }, [TK]: { a: [[200, 5]] } }))); await kopf(page); await page.click('#v-gewicht .bl-hero'); await page.waitForTimeout(250);
    gleich('gestern bleibt 45 %, auch wenn heute ein neues 1RM dazukommt; Tipp auf den Kopf öffnet den Verlauf', [await text(page, '#an-title'), /Höchster[^|]*/.test(await text(page, '#an-body .figs')) && /^45/.test(await text(page, '#an-body .figs'))], ['Belastung', true]);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Laufendes Training: abgehakte Sätze zählen sofort; beim Weitertrainieren nicht doppelt; das 1RM des laufenden Satzes gilt mit */
  teil('laufend', async () => {
    const satz = (w, r, done) => Object.assign({ w: String(w), r: String(r) }, done ? { done: true } : {}), L = (sets, mehr) => Object.assign({ plan: null, start: um(17), last: um(17, 30), date: TK, items: [{ id: 'a', sets }] }, mehr);
    const drei = [satz(60, 8, 1), satz(60, 8, 1), satz(60, 8, 1), satz(60, 8)], fall = async (log, live) => { const { browser, page, fehler } = await auf(daten({ [TK]: tag({ 20: 30 }) }, kraft(log, { live }))); await page.evaluate(() => { const d = document.querySelector('dialog[open]'); if (d) d.close(); }); const r = await kopf(page); await browser.close(); return [r.p, r.m, fehler.length]; };
    const [a, b, c] = await Promise.all([fall({}, L(drei)), fall({ [TK]: { a: [[60, 8], [60, 8], [60, 8]] } }, L(drei, { re: 1 })), fall({ [TK]: { a: [[60, 8], [60, 8], [60, 8]] } }, L(drei))]);
    /* c) zweites Training am Tag: sechs Sätze 25,263 → 70,370 → 47,3 → 47 %, Muskeln 47 − 30 = 17 */
    gleich('drei abgehakte Sätze zählen wie gespeicherte (41 %), der offene nicht', a, ['41', '9', 0]); gleich('weitertrainiert: nicht doppelt', b, ['41', '9', 0]); gleich('zweites Training am selben Tag: beide', c, ['47', '17', 0]);
  });
  /* Fehlt der Puls beim Krafttraining, sagt es der Kopf; ohne Uhr gibt es keine Belastung */
  teil('ohnePuls', async () => {
    const log = { [TK]: { a: Array(10).fill([60, 10]) } }, zt = { meta: { [TK]: { dur: 3600, plan: null, zt: [[um(16), um(17)]] } } };   // 1RM 80, je 5 · 10 · 60 ÷ 80 ÷ 7,5 = 5 → 50 → 36,5 → 37 %
    const { browser, page, fehler } = await auf(daten({ [vor(1)]: tag({ 20: 30 }) }, kraft(log, zt))), satz = /beim Training fehlt der Puls/;
    let k = await kopf(page); gleich('Uhr heute nicht am Arm: Muskeln allein 37 %, mit Hinweis', [k.p, k.h, k.m, satz.test(k.s)], ['37', '0', '37', true]);
    await neu(page, daten({ [vor(1)]: tag({ 20: 30 }), [TK]: tag({ 12: 10 }) }, kraft(log, zt))); k = await kopf(page); gleich('Uhr im Training abgelegt (10 von 60 min): Hinweis', satz.test(k.s), true);
    await neu(page, daten({ [vor(1)]: tag({ 20: 30 }), [TK]: tag({ 12: 55 }) }, kraft(log, zt))); k = await kopf(page); gleich('Gegenfall: Puls über das Training da, kein Hinweis', satz.test(k.s), false);
    await neu(page, daten({ [vor(20)]: tag({ 20: 30 }) }, kraft(log, zt))); await bereich(page, 'heute'); gleich('seit über 14 Tagen keine Uhr: keine Belastung aus Kraft allein', await page.$$eval('#v-heute [data-v="belastung"], #v-heute .hk-belastung', l => l.length), 0);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Ziel nach Art des Trainings. Tage: Gym = 60 min in Stufe 14 (40,395) + zehn Sätze 60 × 10 (50) = 90,395 → 56,0 %; Bereich 80 bis 120 %: 72,316 → 48,2 → 50; 108,474 → 62,7 → 65.
     Ausdauer = 60 min Stufe 20 (90,215): ebenso 50 bis 65; mit 40 min (60,143): 48,1 → 35,4 → 35; 72,2 → 48,1 → 50 */
  const zehn = Array(10).fill([60, 10]), woche = (n, f) => { const kp = {}, log = {}; for (let i = n; i >= 0; i--) f(i, kp, log); return [kp, log]; };
  const plan = (n, heute, mehr) => { const [kp, log] = woche(n, (i, kp, log) => { const w = i % 7; kp[vor(i)] = tag({}); if (!i) return; if (w === 1 || w === 3 || w === 5) { kp[vor(i)] = tag({ 14: 60 }); log[vor(i)] = { a: zehn }; } if (w === 2) kp[vor(i)] = tag({ 20: 40 }); }); if (heute) heute(kp, log); return daten(kp, Object.assign(kraft(log), mehr)); };
  teil('ziel', async () => {
    const { browser, page, fehler } = await auf(plan(40));
    let k = await kopf(page); gleich('ohne Training: kein Urteil, beide Bereiche', [k.p, k.w, k.s], ['0', 'Noch kein Training', 'Gym 50–65 · Ausdauer 35–50']);
    await bereich(page, 'heute'); gleich('v358: vor dem Training ohne Trainingsplan steht auf Heute kein Ziel (bis v357 jeden Tag das der häufigeren Art)', [/Ziel/.test(await text(page, '#v-heute .hk-belastung')), !!(await page.$('#v-heute .hk-belastung'))], [false, true]);
    const fall = async (heute, mehr) => { await neu(page, plan(40, heute, mehr)); const k = await kopf(page); return [k.p, k.w, k.s]; };
    gleich('Gym wie sonst: im Ziel', await fall((kp, log) => { kp[TK] = tag({ 14: 60 }); log[TK] = { a: zehn }; }), ['56', 'gut belastet', 'im Ziel 50–65']);
    gleich('nach einem Lauf gilt das Ziel für Ausdauer: 60 min statt 40, 6 darüber', await fall(kp => { kp[TK] = tag({ 20: 60 }); }), ['56', 'stark belastet', 'über dem Ziel 35–50']);
    /* v358: unter 5 Punkten Abstand kein Urteil. 52 min Stufe 20 = 78,186 → 50,9 → 51, eins über 50; 26 min = 39,093 → 29,9 → 30, fünf unter 35 */
    gleich('knapp darüber (1 Punkt): „gut belastet“; 5 darunter: „wenig belastet“', [await fall(kp => { kp[TK] = tag({ 20: 52 }); }), await fall(kp => { kp[TK] = tag({ 20: 26 }); })], [['51', 'gut belastet', 'knapp über dem Ziel 35–50'], ['30', 'wenig belastet', 'unter dem Ziel 35–50']]);
    gleich('Gym abgebrochen (drei Sätze, 10 min): 18 %, noch 32', await fall((kp, log) => { kp[TK] = tag({ 14: 10 }); log[TK] = { a: zehn.slice(0, 3) }; }), ['18', 'wenig belastet', 'unter dem Ziel 50–65']);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Kopf (seine Wahl A): drei Zeilen; das Blatt erklärt die Zahl von heute, ohne „üblich 0–107 %“ und mit einer Achse bis höchstens 100 */
  teil('blatt', async () => {
    const { browser, page, fehler } = await auf(plan(40, (kp, log) => { kp[TK] = tag({ 14: 60 }, { 14: 12, 12: 30 }); log[TK] = { a: zehn }; }));
    await kopf(page); const zeilen = await page.$$eval('#v-gewicht .bl-hero .er-r', l => l.map(e => [...e.children].filter(c => c.tagName !== 'SPAN' || !c.className).map(c => c.textContent).join(' ')));
    /* 90,395 + 12 · 0,649217 + 30 · 0,123266 = 101,884 → 60,4 → 60; Herz 60 · 51,884 ÷ 101,884 = 30,6 → 31; Woche (101,884 + 331,328) ÷ 331,328 = 131 % */
    gleich('drei Zeilen: Herz und Muskeln ergeben die Zahl, letzte 7 Tage', zeilen, ['Herz 31', 'Muskeln 29', '7 Tage 131%']);
    await page.click('#v-gewicht .bl-hero'); await page.waitForTimeout(400); const b = await text(page, '#an-body'), ax = await page.$$eval('#an-body svg.nk text.g-ax', l => l.map(e => parseFloat(e.textContent)).filter(v => v > 31));
    gleich('Blatt: Minuten, Sätze, Woche und was nicht zählt', [/Herz 1:00 Std Training · 42 min Alltag mit hohem Puls 31/.test(b), /Muskeln 10 Sätze 29/.test(b), /Letzte 7 Tage über normal · gegen deine übliche Woche 131%/.test(b), /ab etwa Puls 106, die zwei Stunden nach einem Training gar nicht/.test(b), /letzten Trainings dieser Art \(Gym\)/.test(b)], [true, true, true, true, true]);
    p.ok('kein „üblich“, Achse bis höchstens 100', !/üblich \d/.test(b) && Math.max(...ax) <= 100, ax.join(' ')); await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
    await neu(page, plan(5)); await kopf(page); gleich('unter drei Wochen: Strich statt Zahl', await page.$eval('#v-gewicht .bl-hero .er-r:last-child b', e => e.textContent), '–'); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('zielGrenzen', async () => {
    const r1 = (kp, runs) => ({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: {} }, T: { runs, hk: {}, vo: {}, kp }, E: { mga: 0, mgb: 0 } }), { browser, page, fehler } = await auf(daten({}));
    /* beide Arten am Tag, noch nie zusammen: Mitten addiert 90,395 + 60,143 = 150,538 → 120,430 → 66,5 → 65; 180,646 → 80,6 → 80 */
    { const d = plan(40, (kp, log) => { kp[TK] = tag({ 14: 60, 20: 40 }); log[TK] = { a: zehn }; }); const z2 = d => ({ d, m: 7000, s: 2400, hr: 142, a: 'z2', k: 'out' }); d.T.runs = { r: z2(TK) }; for (let i = 2; i <= 40; i += 7) d.T.runs['r' + i] = z2(vor(i));   // v358: ein lockerer Lauf nur gegen lockere Läufe
      await neu(page, d); const k = await kopf(page); gleich('Gym und Lauf am selben Tag, noch nie zusammen: 65–80 aus beiden', [k.p, k.s], ['75', 'im Ziel 65–80']); }
    /* zwei Trainings reichen nicht, drei schon; das dritte vor 42 Tagen zählt, vor 43 nicht */
    const nach = async (...t) => { const kp = { [TK]: tag({}) }; t.forEach(i => { kp[vor(i)] = tag({ 20: 40 }); }); await neu(page, r1(kp, {})); return (await kopf(page)).s; };
    gleich('zwei Trainings: noch kein Ziel; das dritte vor 42 Tagen zählt, vor 43 nicht', [await nach(3, 8), await nach(3, 8, 42), await nach(3, 8, 43)], ['Ziel nach drei Trainings', 'Ausdauer 35–50', 'Ziel nach drei Trainings']);
    /* nur die letzten acht: acht mit 40 min, davor zehn mit 120 min */
    { const kp = { [TK]: tag({}) }; for (let i = 1; i <= 18; i++) kp[vor(2 * i)] = tag({ 20: i <= 8 ? 40 : 120 }); await neu(page, r1(kp, {})); gleich('nur die letzten acht Trainings zählen', (await kopf(page)).s, 'Ausdauer 35–50'); }
    /* Erholung (v358): 34 Nächte HRV 50, davor also Erholung 75 (20 Nächte mit Zahl). Heute 45: ln(45 ÷ 50) ÷ 0,05 = −2,107 → 75 − 31,6 = 43,4 → 43; das sind 17 Punkte mehr als 15 unter 75 → 25,5 % weniger:
       60,143 · 0,745 = 44,807; 80 % = 35,845 → 27,8 → 30; 120 % = 53,768 → 38,7 → 40. Heute 48 (−0,816 → 63): nur 12 darunter, nichts. Heute 56 (+2,267 → 100): nie mehr als sonst (bis v357 bis zu 30 % mehr) */
    const erh = async hrv => { const kp = {}; for (let i = 34; i >= 0; i--) kp[vor(i)] = Object.assign(tag(i && i % 7 === 2 ? { 20: 40 } : {}), { nv: i ? 50 : hrv }); await neu(page, r1(kp, {})); return (await kopf(page)).s; };
    gleich('deutlich schwächer erholt: 30–40; etwas schwächer oder besser: wie sonst 35–50', [await erh(45), await erh(48), await erh(56)], ['Ausdauer 30–40', 'Ausdauer 35–50', 'Ausdauer 35–50']);
    /* Heute 41: −3,969 → bei −3 gedeckelt → 75 − 45 = 30; 40,9 … ebenso. Unter 30 kommt sie erst mit der Woche dazu: gestern bis vor sechs Nächten 45 */
    { const kp = {}; for (let i = 34; i >= 0; i--) kp[vor(i)] = Object.assign(tag(i && i % 7 === 2 ? { 20: 40 } : {}), { nv: i > 6 ? 50 : i ? 45 : 41 }); await neu(page, r1(kp, {})); gleich('Erholung unter 30: kein Ziel, sondern der Rat', (await kopf(page)).s, 'Kein Ziel, heute locker oder Pause'); }
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* v358, System-Audit (AUDIT-V357.md): jede Prüfung war an v357 rot */
  teil('audit', async () => {
    const zahl = async (page, d) => { await neu(page, d); return +(await kopf(page)).p; }, { browser, page, fehler } = await auf(daten({}));
    /* Kante: 100 min in der Stufe 105 bis 110, Ruhepuls von 47 bis 57 je einen Schlag weiter. Bis v357 zählte die Stufe ganz (28 von 100) oder gar nicht */
    { const l = []; for (let r = 47; r <= 57; r++) l.push(await zahl(page, daten({ [TK]: { rp: r, hh: H({ 13: 100 }) } }))); const spr = Math.max(...l.slice(1).map((v, i) => Math.abs(v - l[i]))); p.ok('ein Schlag Unterschied beim Ruhepuls ändert höchstens 4 Punkte', spr <= 4 && l[0] - l[10] > 10, l.join(' ') + ' → ' + spr); }
    /* Alltag nur mit Beleg: vier Stunden Puls 112,5 (Stufe 14). Uhr zählt sonst Trainingsminuten, heute 0 → 0 %; heute 30 → 30 · 0,673262 = 20,198 → 16,8 → 17 %; kommt aus Health gar keine: wie bisher 240 · 0,649217 → 76 % */
    { const f = (heute, davor) => daten({ [vor(1)]: Object.assign(tag({}), davor ? { ex: 30 } : {}), [TK]: Object.assign(tag({}, { 14: 240 }), heute ? { ex: heute } : {}) });
      gleich('hoher Puls ohne Bewegung (Fieber, Stress) zählt nicht; 30 Trainingsminuten zählen 30; ohne Trainingsminuten aus Health wie bisher', [await zahl(page, f(0, 1)), await zahl(page, f(30, 1)), await zahl(page, f(0, 0))], [0, 17, 76]);
      /* Training zuerst: 60 Trainingsminuten, davon 50 schon im Training (Stufe 20: 75,179) → im Alltag noch 10 → 81,912 → 52,5 → 53 % */
      const e = daten({ [vor(1)]: Object.assign(tag({}), { ex: 30 }), [TK]: Object.assign(tag({ 20: 50 }, { 14: 240 }), { ex: 60 }) }); gleich('schon im Training gezählte Minuten zählen im Alltag nicht noch einmal', await zahl(page, e), 53); }
    /* Lauf ohne Pulsreihe: 50 min, Ø 142 → x = 92 ÷ 140 = 0,657143 → 0,64 · 0,657143 · e^(1,261714) = 1,485242 → 74,262 → 49,1 → 49 % (bis v357 0). Ohne Ø Puls: kein Urteil, der Kopf sagt es */
    { const f = hr => { const d = daten({ [vor(1)]: tag({ 20: 40 }), [TK]: tag({}) }); d.T.runs = { r: { d: TK, m: 9000, s: 3000, hr, a: 'z2', k: 'out' } }; return d; };
      gleich('Lauf ohne Pulsreihe zählt aus Dauer und Ø Puls', await zahl(page, f(142)), 49); await neu(page, f(null)); p.ok('Lauf ganz ohne Puls: Der Kopf sagt es', /beim Training fehlt der Puls/i.test((await kopf(page)).s), (await kopf(page)).s); }
    /* Ziel: Sieben kurze Wege (15 min Stufe 14 als Uhr-Training = 10,1) machen keine „Ausdauer“ */
    { const kp = { [TK]: tag({}) }, log = {}; for (let i = 1; i <= 28; i++) { kp[vor(i)] = i % 7 % 2 ? tag({ 14: 60 }) : tag({ 14: 15 }); if (i % 7 % 2) log[vor(i)] = { a: zehn }; } await neu(page, daten(kp, kraft(log))); gleich('kurze Wege mit Uhr sind keine Ausdauer: nur das Ziel fürs Gym', (await kopf(page)).s, 'Gym 50–65'); }
    /* Nach drei schwachen Wochen (HRV 45 statt 50 an den Trainingstagen) heute wieder normal: Das Ziel ist wie sonst, nicht höher */
    { const kp = {}; for (let i = 45; i >= 0; i--) kp[vor(i)] = Object.assign(tag(i && i % 7 === 2 ? { 20: 40 } : {}), { nv: i % 7 === 2 && i < 22 ? 45 : 50 }); await neu(page, daten(kp)); gleich('nach schwachen Trainingstagen kein höheres Ziel', (await kopf(page)).s, 'Ausdauer 35–50'); }
    /* 7 Tage nach zwei Wochen Krankheit: die Woche danach wie sonst, davor zwei leere, davor sechs übliche → Median üblich → 100 % (bis v357 200) */
    { const [kp, log] = woche(63, (i, kp, log) => { const w = i % 7; kp[vor(i)] = tag({}); if (!i || (i > 7 && i <= 21)) return; if (w === 1 || w === 3 || w === 5) { kp[vor(i)] = tag({ 14: 60 }); log[vor(i)] = { a: zehn }; } if (w === 2) kp[vor(i)] = tag({ 20: 40 }); });
      await neu(page, daten(kp, kraft(log))); const d = await heuteDoc(page); gleich('übliche Woche nach zwei Wochen Krankheit: 100 %', d && d.letzte_7_tage_prozent_der_ueblichen_woche, 100); }
    /* Viel Bewegung ohne Training: 90 Trainingsminuten im Alltag, Stufe 16 (122,5: 0,517857 · 0,64 · e^0,994286 = 0,895764) → 80,619 → 52 % */
    { const d = daten({ [vor(1)]: Object.assign(tag({}), { ex: 30 }), [TK]: Object.assign(tag({}, { 16: 90 }), { ex: 90 }) }); await neu(page, d); const k = await kopf(page); gleich('ohne Training, aber viel Bewegung', [k.p, k.w], ['52', 'Viel Bewegung']); }
    /* Auf Heute steht unter der Zahl statt einer Lücke ein Wort (drei Werte nebeneinander) */
    { const kp = {}; for (let i = 20; i >= 0; i--) kp[vor(i)] = Object.assign(tag({}), { nv: 50, sl: 470, na: um(23, 0, i + 1), nb: um(7, 0, i), pw: 5, pr: 90, pk: 300, pt: 80 }); await neu(page, daten(kp)); await bereich(page, 'heute'); gleich('Heute: „kein Training“ unter der Belastung', await text(page, '#v-heute .tr-k[data-v="belastung"] .tr-s'), 'kein Training'); }
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Letzte 7 Tage gegen die übliche Woche: übliche Woche 3 · 90,395 + 60,143 = 331,328 */
  teil('woche', async () => {
    const { browser, page, fehler } = await auf(plan(40)), w = async () => { const d = await heuteDoc(page); return d && d.letzte_7_tage_prozent_der_ueblichen_woche; };
    gleich('Woche wie immer, heute noch nichts: 100 % (die sieben Tage bis gestern)', await w(), 100);
    /* heute ein Gym-Tag dazu: Tage 0 bis 6 zurück = 90,395 + (1, 3, 5: Gym, 2: Lauf) = 421,723; davor Tage 7–13 …: je 331,328 → 127 % */
    await neu(page, plan(40, (kp, log) => { kp[TK] = tag({ 14: 60 }); log[TK] = { a: zehn }; })); gleich('ein Gym-Training mehr: 127 %', await w(), 127);
    /* zwei Tage ohne Uhr in dieser Woche (4 und 6, Ruhetage): fünf Tage → hochgerechnet 331,328 · 7 ÷ 5 = 140 %; drei Tage ohne → keine Zahl */
    const ohne = (...t) => plan(40, kp => t.forEach(i => { delete kp[vor(i)]; })); await neu(page, ohne(4, 6)); const a = await w(); await neu(page, ohne(2, 4, 6, 7)); gleich('fünf Tage mit Werten: hochgerechnet; vier: keine Zahl', [a, await w()], [140, undefined]);
    await neu(page, plan(17)); const b = await w(); await neu(page, plan(21)); gleich('üblich ab zwei Wochen davor (die zweite mit vier Tagen reicht nicht)', [b, await w()], [undefined, 100]);
    await neu(page, plan(12)); gleich('mit nur einer Woche davor: keine Zahl', await w(), undefined); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Live: 9:00–9:40 dicht gemessen (Training an der Uhr) bei 142; danach zwei Stunden bei 112: zählt nicht; 11:41 bis 12:01 bei 112 alle 5 min: Alltag; Rest 60. */
  teil('live', async () => {
    const { browser, page, fehler } = await auf(daten({ [TK]: { rp: 50 } })); await bereich(page, 'heute'); await page.waitForTimeout(150); await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' }));
    const hr = [].concat(reihe(um(7), um(9), 300, 60), reihe(um(9), um(9, 40), 5, 142), reihe(um(9, 45), um(11, 40), 300, 112), reihe(um(11, 45), um(12, 5), 300, 112), reihe(um(12, 5), um(15, 55), 300, 60));
    await live(page, hr); await live(page, reihe(um(16), um(18), 300, 60), 'stress2'); const x = (await gespeichert(page)).T.kp[TK], su = l => Math.round(l.reduce((a, m) => a + m, 0));
    /* Training 39:55 + 1 min (die letzte Messung) = rund 41 min in Stufe 20 → 61,5; Alltag 20 min in Stufe 14 → 13,5 → 75,0 → 49,4 → 49 % */
    gleich('gespeichert: 41 min im Training, 20 min Alltag (die zwei Stunden danach fehlen), Ende 9:39:55, noch kein ganzer Tag', [su(x.bt), Math.round(x.bt[20]), Math.round(x.ba[14]), x.be, x.bv], [41, 41, 20, um(9, 39) + 55e3, 1]);
    gleich('live: 49 %, Ausdauer', (({ p, w }) => [p, w])(await kopf(page)), ['49', 'Ausdauer']);
    await page.reload(); await page.waitForTimeout(250); gleich('nach dem Neuladen steht dieselbe Zahl', (await kopf(page)).p, '49');
    const g = await gespeichert(page), B = await oeffnen({ url, uhr: UHR }); await B.page.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(Object.assign({ app: 'takt', v: 1, exported: UHR.toISOString(), routines: [] }, g))) }); await B.page.waitForTimeout(400); const y = (await gespeichert(B.page)).T.kp[TK];
    gleich('getrennt eingelesen: Stufen, Regel und Ende kommen mit', [y.bt, y.ba, y.bv, y.be], [x.bt, x.ba, 1, x.be]); await B.browser.close(); gleich('keine Fehler', fehler.concat(B.fehler), []); await browser.close();
  });
  /* Gestern nur bis mittags bekannt (bv 1), abends trainiert: Bis Health den ganzen Tag geliefert hat, gilt hh. Danach Nachholen: gestern zuerst, 90 Tage, Tage der neuen Regel nicht noch einmal */
  teil('nachholen', async () => {
    const kp = { [vor(1)]: { rp: 50, bt: [0], ba: H({ 14: 5 }), bv: 1, sv: 4, s0: um(0, 0, 1), sx: [10, 10], sz: [1, 1, null, 1, 1], sm: [1, 0, 0], hh: H({ 20: 40, 9: 300 }) }, [vor(2)]: tag({ 20: 10 }, {}, { sv: 4, s0: um(0, 0, 2), bs: 1, sp: 190, sx: [10, 10], hh: H({ 20: 10 }) }), [vor(60)]: { rp: 50, hh: H({ 20: 20 }) }, [vor(90)]: { rp: 50, hh: H({ 20: 20 }) }, [vor(91)]: { rp: 50, hh: H({ 20: 20 }) }, [TK]: { rp: 50 } };
    const { browser, page, fehler } = await auf(daten(kp)); const verlauf = async () => { await kopf(page); return (await page.evaluate(() => { window.TrackHuelle.info({ app: '4.5', server: { t: 0, s: 0 }, kalender: 'aus' }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.__post = window.__post.filter(x => x.art !== 'server'); window.TrackHuelle.hochladen(); return new Promise(r => setTimeout(() => { const m = window.__post.filter(x => x.art === 'server').pop(), d = JSON.parse(m.docs['track-koerper']), i = d.spalten.indexOf('belastung_prozent'); r(Object.fromEntries(d.tage.map(z => [z[0], z[i]]))); }, 150)); })); };
    /* gestern: hh 40 · 1,503582 = 60,143 → 42 %; gemerkt nur 5 · 0,673 = 3,4 → 3 % */
    gleich('gestern unvollständig gemerkt: hh gilt (42 %), nicht die 3 %', (await verlauf())[vor(1)], 42);
    await bereich(page, 'heute'); await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await live(page, reihe(um(8), um(9), 300, 60)); await live(page, reihe(um(16), um(17), 300, 60), 'stress2');
    const q = () => page.evaluate(() => window.__post.filter(x => x.art === 'nacht' && /^sn/.test(x.tag)).map(x => x.tag)), aw = async (i, hr) => { const m = i => new Date(JJ, MM - 1, TT - i, 0, 0).getTime(); for (const [n, a, b] of [['sn1', m(i), m(i) + 432e5], ['sn2', m(i) + 432e5, m(i - 1)]]) await live(page, hr.filter(x => x[0] >= a && x[0] < b), n + vor(i)); };
    await aw(1, [].concat(reihe(um(8, 0, 1), um(19, 0, 1), 300, 60), reihe(um(19, 0, 1), um(19, 30, 1), 5, 142), reihe(um(19, 35, 1), um(23, 0, 1), 300, 112))); /* Tag 60 mit Puls auch am Nachmittag; Tag 90 nur vormittags: Das zweite Stück kommt leer, er gilt noch nicht als ganz (v345: gesperrtes iPhone oder Uhr abgelegt, lässt sich nicht unterscheiden) */
    await aw(60, reihe(um(10, 0, 60), um(10, 20, 60), 5, 142).concat(reihe(um(14, 0, 60), um(15, 0, 60), 300, 60))); await aw(90, reihe(um(10, 0, 90), um(10, 20, 90), 5, 142)); await page.waitForTimeout(200);
    gleich('geholt: gestern, dann die Tage davor bis 90; vorgestern (schon ganz) und Tag 91 nicht', [...new Set(await q())], [1, 60, 90].flatMap(i => ['sn1' + vor(i), 'sn2' + vor(i)]));
    const g = (await gespeichert(page)).T.kp, v = await verlauf();
    /* gestern: 30 min Training + 1 = 30,9 min → 46,5; danach 19:35–21:30 nicht, 21:30–23:00 bei 112 ist Alltag: 90 min · 0,673 = 60,6 (letzte Messung 22:55 zählt 1 min: 86 min → 57,9) → 104,4 → 61,3 */
    gleich('gestern jetzt ganz: Training getrennt; für den Stress bleibt gestern offen (sv 3)', [g[vor(1)].bv, Math.round(g[vor(1)].bt[20]), g[vor(1)].sv, g[vor(60)].bv, 'sx' in g[vor(60)], g[vor(90)].bv, g[vor(91)].bv], [2, 31, 3, 2, false, 1, undefined]);
    p.ok('… und die Zahl von gestern stimmt (60 bis 62 %)', v[vor(1)] >= 60 && v[vor(1)] <= 62, String(v[vor(1)])); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* App bleibt über Nacht offen (Fund beim eigenen Durchlesen, 24.12.): Der Live-Stand von gestern endet um 18 Uhr; abends trainiert, morgens liefert Health den ganzen Tag. Er muss gelten,
     nicht der im Speicher gemerkte Stand (ohne hh, das ihn verdeckte). Gestern bis 18 Uhr nur Alltag (0), abends 40 min bei 142 (Stufe 20): 40 · 1,503582 = 60,1 → 42 % */
  teil('ueberNacht', async () => {
    const { browser, page, fehler } = await auf(daten({ [TK]: { rp: 50, nq: 50 } })); await bereich(page, 'heute'); await page.waitForTimeout(100); await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' }));
    await live(page, reihe(um(8), um(15, 55), 300, 60)); await live(page, reihe(um(16), um(18), 300, 60), 'stress2'); const davor = (await kopf(page)).p;
    await page.clock.setFixedTime(new Date(um(9, 0, -1))); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await bereich(page, 'heute'); await page.waitForTimeout(200);
    await live(page, reihe(um(7, 0, -1), um(9, 0, -1), 300, 60)); await page.waitForTimeout(100);
    const m0 = um(0), mi = m0 + 432e5, hr = [].concat(reihe(um(8), um(19), 300, 60), reihe(um(19), um(19, 40), 5, 142), reihe(um(19, 45), um(23, 50), 300, 60)); await live(page, hr.filter(q => q[0] < mi), 'sn1' + TK); await live(page, hr.filter(q => q[0] >= mi), 'sn2' + TK); await page.waitForTimeout(200);
    const g = (await gespeichert(page)).T.kp[TK]; await kopf(page); await page.click('#v-gewicht .bl-hero'); await page.waitForTimeout(400); const b = await text(page, '#an-body .figs');
    gleich('gestern ganz aus Health gespeichert und gezeigt (Höchster 43), nicht der Live-Stand von 18 Uhr', [davor, g.bv, Math.round(g.bt[20]), /4[23] ?Höchster/.test(b.replace(/\s+/g, ' '))], ['0', 2, 41, true]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Gegenrechnung an 24 erfundenen Tagen: zufälliger Puls, Schlaf, Training mit und ohne Uhr-Einheit, Sätze; Summe, Anteile, Ziel und Woche */
  teil('gegen', async () => {
    let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647, m = { ruhe: 50, max: 190 }, su = [], tage = [], kp = {}, log = {}, meta = {}, runs = {}, roh = {};
    const { browser, page, fehler } = await auf(daten({}));
    for (let i = 41; i >= 0; i--) { const d = vor(i), art = i ? ['', 'gym', 'aus', 'gym', '', 'gym', 'aus'][(i + Math.floor(z() * 2)) % 7] : 'gym', a = um(9 + Math.floor(z() * 6), Math.floor(z() * 50), i), b = a + (25 + Math.floor(z() * 60)) * 6e4, g = 95 + z() * 45; let hr = [], t = um(0, 3, i); const ende = i ? um(23, 55, i) : um(17, 50);
      while (t < ende) { const im = art && t >= a && t <= b; hr.push([t, Math.round(im ? g + 18 * z() : t < um(7, 0, i) ? 48 + 8 * z() : 62 + 60 * z() * z() * z())]); t += im ? 5000 : 240e3 + Math.floor(z() * 9e4); if (art && t > a && hr[hr.length - 1][0] < a) t = a; }
      kp[d] = { rp: 50, nq: 50, na: um(23, 0, i + 1), nb: um(7, 0, i) }; const tr = art ? [[a, art === 'gym' ? b : hr.filter(q => q[0] <= b).pop()[0]]] : [];
      const ring = Math.floor(z() * 100); if (ring) kp[d].ex = ring;   // v358: Trainingsminuten der Uhr, mal mehr, mal weniger als das Training
      const h = ref.herz(hr, { tr, schlaf: [[um(23, 0, i + 1), um(7, 0, i)], [um(23, 0, i), um(7, 0, i - 1)]] }, m, ring); let k = 0; if (art === 'gym') { log[d] = { a: Array.from({ length: 6 + Math.floor(z() * 14) }, () => [60 + 5 * Math.floor(z() * 6), 5 + Math.floor(z() * 9)]) }; meta[d] = { dur: 3600, plan: null, zt: [[a, b]] }; }
      if (art === 'aus') runs['r' + i] = { d, m: 8000, s: Math.round((b - a) / 1000), hr: 140, a: 'z2', k: 'out', t0: a, t1: tr[0][1] };
      if (log[d]) { const best = Math.max(...Object.keys(log).filter(x => x <= d).flatMap(x => log[x].a.map(q => q[0] * (1 + q[1] / 30)))); k = ref.muskeln(log[d].a.map(q => ({ kg: q[0], wdh: q[1], best }))); }
      roh[i] = hr; tage.unshift({ t: h.tr + h.al + k, h: h.tr + h.al, k, art, f: null }); }
    await neu(page, daten(kp, Object.assign(kraft(log, { meta }), { T: { runs, hk: {}, vo: {}, kp } }))); await bereich(page, 'heute'); await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' }));
    const teilen = async (n1, n2, i, e1) => { await live(page, roh[i].filter(q => q[0] < e1), n1); await live(page, roh[i].filter(q => q[0] >= e1), n2); }; await page.waitForTimeout(100); await teilen('stress', 'stress2', 0, um(15, 59));
    for (let i = 1; i <= 41; i++) await page.evaluate(([a, b, d]) => { window.TrackHuelle.nacht({ tag: 'sn1' + d, hr: a, hv: [], hz: [], st: [] }); window.TrackHuelle.nacht({ tag: 'sn2' + d, hr: b, hv: [], hz: [], st: [] }); }, [roh[i].filter(q => q[0] < um(12, 0, i)), roh[i].filter(q => q[0] >= um(12, 0, i)), vor(i)]);
    await page.waitForTimeout(400); const d = await heuteDoc(page), kopfd = await kopf(page); const zeilen = await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(), d = JSON.parse(m.docs['track-koerper']), i = n => d.spalten.indexOf(n); return Object.fromEntries(d.tage.map(z => [z[0], [z[i('belastung_prozent')], z[i('belastung_herz_punkte')], z[i('belastung_muskeln_punkte')]]])); });
    const ab = tage.map((q, i) => { const y = zeilen[vor(i)] || []; return [vor(i), Math.abs((y[1] || 0) - q.h), Math.abs((y[2] || 0) - q.k), Math.abs(y[0] - ref.prozent(q.t))]; }), schlimm = ab.filter(q => !(q[1] <= 0.6 && q[2] <= 0.06 && q[3] <= 0.7));
    p.ok('42 Tage: Herz bis auf das Runden der Stufen auf 0,1 min, Muskeln und Prozent genau wie die zweite Rechnung', !schlimm.length, JSON.stringify(schlimm.slice(0, 4)));
    const zi = ref.ziel(tage.slice(1), 'gym', null), wo = ref.woche(tage.map(q => q.t), true); gleich('Ziel und letzte 7 Tage wie die zweite Rechnung', [d.ziel_bereich, d.letzte_7_tage_prozent_der_ueblichen_woche, d.ziel_fuer], [[zi.lo, zi.hi], wo, 'Gym']);
    gleich('Kopf und Server zeigen dieselbe Zahl, die Teile ergeben zusammen die Zahl', [+kopfd.p, +kopfd.h + +kopfd.m], [d.prozent, d.prozent]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Hartes Training kurz vor dem Schlafen: ein Satz zur Nacht, ohne Punkte. Nacht von gestern 23:30 auf heute 7:00; Training gestern bis 21:00 (2:30 Std davor) mit 45 min Stufe 20 (67,7) */
  teil('spaet', async () => {
    const nacht = (be, bt) => { const kp = {}; for (let i = 16; i >= 0; i--) kp[vor(i)] = { rp: 50, sl: 450, na: um(23, 30, i + 1), nb: um(7, 0, i), nq: 50, nv: 50, nh: 52 }; Object.assign(kp[vor(1)], tag(bt), { be, bk: bt[20] * 1.503582 }); return daten(kp); }, satz = async page => { await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="nacht"]'); await page.waitForTimeout(120); return (await text(page, '#v-gewicht .sb-breit')).match(/Training bis \d+:\d+/); };
    const { browser, page, fehler } = await auf(nacht(um(21, 0, 1), { 20: 45 })), l = [(await satz(page) || [''])[0]];
    for (const q of [[um(19, 29, 1), { 20: 45 }], [um(21, 0, 1), { 20: 20 }]]) { await neu(page, nacht(...q)); l.push((await satz(page) || [''])[0]); }
    gleich('Training bis 2:30 Std vor dem Einschlafen wird genannt; über 4 Std davor oder leicht nicht', l, ['Training bis 21:00', '', '']); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* ---------- Funde des frischen Prüfers vom 24.12. (v346), jeder am Stand v344 rot ---------- */
  const bereit = async page => { await bereich(page, 'heute'); await page.waitForTimeout(100); await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); }, fragen = page => page.evaluate(() => window.__post.filter(x => x.art === 'nacht' && /^sn1/.test(x.tag)).map(x => x.tag.slice(3)));
  const ganz = async (page, i, hr) => { const m = um(0, 0, i) + 432e5; await live(page, hr.filter(q => q[0] < m), 'sn1' + vor(i)); await live(page, hr.filter(q => q[0] >= m), 'sn2' + vor(i)); }, tagRuhig = i => reihe(um(8, 0, i), um(21, 55, i), 300, 60);
  /* 1. Die Uhr überträgt den Abend erst später: Der Tag war schon geholt, dann ändern sich die Tagesstufen der iPhone-App → er wird noch einmal geholt */
  teil('nachgekommen', async () => {
    const { browser, page, fehler } = await auf(daten({ [vor(1)]: { rp: 50, nq: 50, hh: H({ 4: 100 }) }, [TK]: { rp: 50, nq: 50 } })); await bereit(page); await live(page, reihe(um(8), um(15, 55), 300, 60)); await live(page, reihe(um(16), um(18), 300, 60), 'stress2');
    await ganz(page, 1, tagRuhig(1)); const erst = (await gespeichert(page)).T.kp[vor(1)]; const n1 = (await fragen(page)).length;
    await page.evaluate(d => window.TrackHuelle.form({ kp: [{ d, hh: Array(4).fill(0).concat([100], Array(15).fill(0), [41]) }] }), vor(1)); await page.waitForTimeout(100); const mitte = await heuteVon(page, vor(1)); await bereit(page); await live(page, reihe(um(17, 50), um(18, 1), 60, 60), 'stressN'); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await page.waitForTimeout(5300);
    const n2 = (await fragen(page)).slice(n1); await ganz(page, 1, [].concat(tagRuhig(1), reihe(um(22, 0, 1), um(22, 40, 1), 5, 142))); await page.waitForTimeout(150); const g = (await gespeichert(page)).T.kp[vor(1)];
    gleich('erst ohne den Abend; sobald Puls nachkommt, gilt er sofort (43 %) und der Tag wird neu geholt', [erst.bv, Math.round((erst.bt || []).reduce((a, m) => a + m, 0)), mitte, n2[0], Math.round(g.bt[20]), g.bf === undefined], [2, 0, 43, vor(1), 41, true]);
    await page.waitForTimeout(5300); gleich('… danach wird er nicht noch einmal gefragt', (await fragen(page)).slice(n1), [vor(1)]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Vor der ersten Messung von heute wird gestern nicht geholt */
  teil('kurzNachMitternacht', async () => {
    const { browser, page, fehler } = await auf(daten({ [TK]: { rp: 50, nq: 50 } })); await bereit(page); await live(page, reihe(um(8), um(15, 55), 300, 60)); await live(page, reihe(um(16), um(18), 300, 60), 'stress2');
    await page.clock.setFixedTime(new Date(um(0, 1, -1))); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await page.waitForTimeout(5300); const n = (await fragen(page)).length; gleich('kurz nach Mitternacht, noch keine Messung von heute: gestern nicht geholt', n, 0); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 2. Maximalpuls geändert: alle Tage der letzten 30 für den Stress neu, die Belastung aller Tage mit demselben Puls */
  teil('maxpuls', async () => {
    const kp = { [TK]: { rp: 50, nq: 50 } }; for (let i = 1; i <= 3; i++) kp[vor(i)] = tag({ 20: 30 }, {}, { nq: 50, sv: 4, s0: um(0, 0, i), sx: Array(40).fill(20), sz: [20, 20, null, 20, 20], sm: [600, 0, 0], bs: 1, sp: 190 }); kp[vor(40)] = tag({ 20: 30 }, {}, { nq: 50, bs: 1 });
    const { browser, page, fehler } = await auf(daten(kp)); await bereit(page); await live(page, reihe(um(8), um(15, 55), 300, 60)); await live(page, reihe(um(16), um(18), 300, 60), 'stress2'); const a = await fragen(page);
    await neu(page, daten(kp, { E: { cMax: 170 } })); await bereit(page); await live(page, reihe(um(8), um(15, 55), 300, 60)); await live(page, reihe(um(16), um(18), 300, 60), 'stress2'); for (const i of [1, 2, 3]) await ganz(page, i, tagRuhig(i)); const b = await fragen(page), g = (await gespeichert(page)).T.kp;
    gleich('alles da: nichts gefragt; Maximalpuls 170 statt 190: die drei Tage für den Stress neu, der alte nur aus Stufen', [a, b, g[vor(2)].sp], [[], [vor(1), vor(2), vor(3)], 170]);
    /* Den ganzen Weg: zehn gleiche Tage (wach 95) und heute ebenso. Mit 190 steht „wach“ um 35 (seit v349, bis dahin 50); nach 170 und dem Neurechnen wieder um 35, dazwischen kein Vergleich auf zweierlei Maß */
    { const k2 = { [TK]: { rp: 50, nq: 50, na: um(23, 0, 1), nb: um(7) } }; for (let i = 1; i <= 10; i++) k2[vor(i)] = { rp: 50, nq: 50, na: um(23, 0, i + 1), nb: um(7, 0, i) }; const tagr = i => [].concat(reihe(um(0, 0, i), um(7, 0, i), 300, 50), reihe(um(7, 5, i), i ? um(22, 55, i) : um(15, 55), 300, t => 93 + t % 3 * 2), i ? reihe(um(23, 0, i), um(23, 55, i), 300, 50) : []), abend = () => live(page, reihe(um(16), um(18), 300, t => 93 + t % 3 * 2), 'stress2'), wach = async () => (await gespeichert(page)).T.kp[TK].sz[1], satz = async () => { await bereich(page, 'heute'); await page.click('#v-heute .st-card'); await page.waitForTimeout(200); const s = await text(page, '#an-body .st-satz'); await page.evaluate(() => document.querySelector('#ansheet').close()); return s; };
      await neu(page, daten(k2)); await bereit(page); await live(page, tagr(0)); await abend(); for (let i = 1; i <= 10; i++) await ganz(page, i, tagr(i)); await page.waitForTimeout(150); const w190 = await wach(), d2 = await gespeichert(page); d2.E.cMax = 170;
      await neu(page, d2); await bereit(page); await live(page, tagr(0)); await abend(); const s1 = await satz(); for (let i = 1; i <= 10; i++) await ganz(page, i, tagr(i)); await page.waitForTimeout(150); const w170 = await wach(), s2 = await satz();
      p.ok('Maximalpuls geändert: nach dem Neurechnen steht „wach“ wieder, wo es war', Math.abs(w190 - 35) <= 4 && Math.abs(w170 - w190) <= 3, w190 + ' → ' + w170); gleich('… und bis dahin kein Vergleich', [/neu gerechnet/.test(s1), s2], [true, 'Wie sonst um diese Zeit.']); }
    /* ein Lauf heute mit Höchstpuls 200 (30 s gehalten): Tag vor 40 Tagen rechnet mit demselben: x = 92,5 ÷ 150 → 0,616667 · 0,64 · e^(1,184) = 1,289527 · 30 = 38,7 → 30 % (190: 34 %) */
    const d = daten({ [vor(40)]: tag({ 20: 30 }), [TK]: { rp: 50 } }); d.T.runs = { r: { d: TK, m: 5000, s: 1500, hr: 170, a: 'z2', k: 'out', dv: 3, hz: [198, 10, 60, 40] } }; await neu(page, d); gleich('neuer Höchstpuls: frühere Tage rechnen mit demselben Maximalpuls', await heuteVon(page, vor(40)), 30); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 3. Vergessenes Training: 10 bis 11 Uhr, um 18 Uhr noch offen → zählt bis zum letzten Satz. 4. Beendet am nächsten Tag: Vortag mit den richtigen Zeiten neu */
  teil('vergessen', async () => {
    const satz = { w: '60', r: '8', done: true }, L = (a, l, d) => ({ plan: null, start: a, last: l, date: d, items: [{ id: 'a', sets: [satz, satz, satz] }] }), zu = page => page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
    const { browser, page, fehler } = await auf(daten({ [TK]: { rp: 50, nq: 50 } }, kraft({}, { live: L(um(10), um(11), TK) }))); await zu(page); await bereit(page);
    const hr = [].concat(reihe(um(8), um(10), 300, 60), reihe(um(10), um(11, 1), 60, 118), reihe(um(11, 5), um(15, 55), 300, 95)); await live(page, hr); await live(page, reihe(um(16), um(18), 300, 95), 'stress2'); const x = (await gespeichert(page)).T.kp[TK];
    gleich('vergessenes Training endet mit dem letzten Satz (61 min statt 480), der Stress danach zählt', [Math.round(x.bt.reduce((a, m) => a + m, 0)), x.be, x.sx.slice(48, 60).filter(v => v != null).length], [61, um(11), 12]);
    /* gestern 19–20 Uhr, erst heute beendet: Kennzahl der Zeiten ändert sich → neu geholt */
    const gest = tag({}, { 14: 60 }, { nq: 50, sv: 4, sx: Array(90).fill(20), sz: [20, 20, null, 20, 20], sm: [600, 0, 0], bs: 1, sp: 190 }); await neu(page, daten({ [vor(1)]: gest, [TK]: { rp: 50, nq: 50 } }, kraft({ [vor(1)]: { a: [[60, 8]] } }, { meta: { [vor(1)]: { dur: 3600, plan: null, zt: [[um(19, 0, 1), um(20, 0, 1)]] } } }))); await bereit(page); await live(page, reihe(um(8), um(15, 55), 300, 60)); await live(page, reihe(um(16), um(18), 300, 60), 'stress2');
    await ganz(page, 1, [].concat(reihe(um(8, 0, 1), um(19, 0, 1), 300, 60), reihe(um(19, 0, 1), um(20, 1, 1), 300, 118), reihe(um(20, 5, 1), um(23, 0, 1), 300, 60))); const g = (await gespeichert(page)).T.kp[vor(1)];
    gleich('Trainingszeit von gestern kam nachträglich: Puls jetzt im Training, nicht im Alltag', [await fragen(page), Math.round(g.bt.reduce((a, m) => a + m, 0)), g.ba.reduce((a, m) => a + m, 0)], [[vor(1)], 61, 0]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 5., 6. Training über Mitternacht: der Folgetag ist kein Trainingstag; die zwei Stunden danach gelten auch nach Mitternacht */
  teil('mitternacht', async () => {
    const fall = async (von, bis) => { const { browser, page, fehler } = await auf(daten({ [vor(1)]: { rp: 50, nq: 50 }, [TK]: { rp: 50, nq: 50 } }, kraft({ [vor(1)]: { a: [[60, 8]] } }, { meta: { [vor(1)]: { dur: 3600, plan: null, zt: [[von, bis]] } } }))); await bereit(page);
      await live(page, [].concat(reihe(Math.max(um(0), von), Math.max(um(0), bis), 60, 125), reihe(Math.max(um(0, 1), bis + 6e4), um(1, 30), 300, 112), reihe(um(8), um(15, 55), 300, 60))); await live(page, reihe(um(16), um(18), 300, 60), 'stress2'); const k = await kopf(page), x = (await gespeichert(page)).T.kp[TK]; await browser.close(); return [k.w, Math.round(x.bt.reduce((a, m) => a + m, 0)), x.ba.reduce((a, m) => a + m, 0), fehler.length]; };
    const [a, b] = await Promise.all([fall(um(23, 0, 1), um(0, 45)), fall(um(22, 45, 1), um(23, 45, 1))]); gleich('Gym 23:00–0:45: heute kein Ausdauer-Tag, der Puls bleibt gezählt', a, ['Noch von gestern Abend', 45, 0, 0]); gleich('Training bis 23:45: Puls bis 1:30 ist Nachwirkung, kein Alltag', b, ['Noch kein Training', 0, 0, 0]);
  });
  /* 7. „Starten“ lässt die 7 Tage nicht fallen; 11. Der Grund für einen Strich stimmt; 12. Erholung nur genannt, wenn es sie gibt */
  teil('siebenTage', async () => {
    const dreimal = heute => { const [kp, log] = woche(40, (i, kp, log) => { kp[vor(i)] = tag({}); if (i % 7 === 0 && i || i % 7 === 2 || i % 7 === 4) { kp[vor(i)] = tag({ 14: 60 }); log[vor(i)] = { a: zehn }; } }); return daten(kp, kraft(log, heute || {})); }, { browser, page, fehler } = await auf(dreimal()), sieben = async () => { await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await kopf(page); return page.$eval('#v-gewicht .bl-hero .er-r:last-child b', e => e.textContent); };
    const a = await sieben(); await neu(page, dreimal({ live: { plan: null, start: um(17, 59), last: null, date: TK, items: [{ id: 'a', sets: [{ w: '60', r: '10' }] }] } })); const b = await sieben(), w = (await kopf(page)).w; gleich('vor und nach „Starten“ 100 %; mitten im Training kein Urteil', [a, b, w], ['100%', '100%', 'Training läuft']);
    const grund = async () => { await kopf(page); await page.click('#v-gewicht .bl-hero'); await page.waitForTimeout(300); const t = await text(page, '#an-body'); await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); return [(t.match(/Letzte 7 Tage (.*?) –/) || [])[1], /angepasst an deine Erholung/.test(t)]; };
    const nur = {}; for (let i = 0; i <= 80; i++) if ([0, 2, 4].includes(i % 7)) nur[vor(i)] = tag({ 20: 40 }); await neu(page, daten(nur)); const g1 = await grund(); const pause = {}; for (let i = 0; i <= 80; i++) pause[vor(i)] = tag(i > 45 && i % 2 ? { 20: 40 } : {}); await neu(page, daten(pause)); const g2 = await grund(); const jung = {}; for (let i = 0; i <= 9; i++) jung[vor(i)] = tag({ 20: 40 }); await neu(page, daten(jung)); const g3 = await grund();
    gleich('Strich mit dem wahren Grund: Uhr zu selten, lange Pause, wirklich neu; ohne Erholung kein Satz darüber', [g1, g2, g3], [['braucht fünf Tage mit Uhr je Woche', false], ['in den Wochen davor kaum trainiert', false], ['Vergleich nach drei Wochen', false]]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 10. Satz zur Nacht: das letzte Training selbst muss hart sein; Ende nach Mitternacht stimmt; ohne Abzug kein Widerspruch */
  teil('spaetGenau', async () => {
    const satz = async (page, d) => { await neu(page, d); await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="nacht"]'); await page.waitForTimeout(120); return ((await text(page, '#v-gewicht .sb-breit')).match(/(Nichts zu verbessern[^.]*\.|Training bis \d+:\d+)/) || [''])[0]; }, naechte = (na, nb, mehr) => { const kp = {}; for (let i = 16; i >= 0; i--) kp[vor(i)] = { rp: 50, sl: 480, na: um(0, 0, i) + na, nb: um(0, 0, i) + nb, nq: 50, nv: 50, nh: 52 }; Object.assign(kp[vor(1)], mehr); return kp; };
    const { browser, page, fehler } = await auf(daten({})), z = Array(12).fill([60, 10]), gym = (von, bis) => kraft({ [vor(1)]: { a: z } }, { meta: { [vor(1)]: { dur: 3600, plan: null, zt: [[von, bis]] } } });
    const a = await satz(page, daten(naechte(-18e5, 27e6, tag({ 14: 60, 12: 40 }, {}, { be: um(21, 40, 1), bk: 12 })), gym(um(11, 0, 1), um(12, 0, 1)))), b = await satz(page, daten(naechte(-18e5, 27e6, tag({ 20: 45 }, {}, { be: um(20, 30, 1), bk: 67.7 })))), c = await satz(page, daten(naechte(63e5, 351e5, tag({ 14: 60 }, {}, { be: um(0, 20), bk: 40 })), gym(um(23, 0, 1), um(0, 20))));
    gleich('Gym vormittags und Spaziergang abends: kein Satz; Nacht ohne Abzug: ein Satz statt zwei; Ende nach Mitternacht: 00:20', [a, b, c], ['Nichts zu verbessern.', 'Nichts zu verbessern, trotz Training bis 20:30.', 'Nichts zu verbessern, trotz Training bis 00:20.']); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Einheit von heute gelöscht: ihr Puls zählt sofort als Alltag, nicht erst mit der nächsten Messung (10–11 Uhr alle 60 s Puls 118, also keine dichte Messung der Uhr) */
  teil('geloescht', async () => {
    const { browser, page, fehler } = await auf(daten({ [TK]: { rp: 50, nq: 50 } }, kraft({ [TK]: { a: zehn } }, { meta: { [TK]: { dur: 3600, plan: null, zt: [[um(10), um(11)]] } } }))); await bereit(page); await live(page, [].concat(reihe(um(8), um(10), 300, 60), reihe(um(10), um(11), 60, 118), reihe(um(11, 5), um(15, 55), 300, 60))); await live(page, reihe(um(16), um(18), 300, 60), 'stress2'); const a = await kopf(page);
    const d = await gespeichert(page); d.K.log[TK] = null; d.K.meta[TK] = null;
    await neu(page, d); await bereit(page); await live(page, [].concat(reihe(um(8), um(10), 300, 60), reihe(um(10), um(11), 60, 118), reihe(um(11, 5), um(15, 55), 300, 60))); await live(page, reihe(um(16), um(18), 300, 60), 'stress2'); const b = await kopf(page);
    gleich('mit Einheit Gym; gelöscht: derselbe Puls ist Alltag, kein Training mehr', [a.w, a.m > 0, b.w, b.m, b.p > 30], ['Gym', true, 'Noch kein Training', '0', true]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 14. Health hat zu einem Tag nichts mehr: an drei Tagen gefragt (ein gesperrtes iPhone antwortet auch leer, ein neues füllt Health erst über Stunden), dann nie wieder; kommen neue Tagesstufen, noch einmal */
  teil('leer', async () => {
    const kp = { [TK]: { rp: 50, nq: 50 }, [vor(2)]: { nq: 50, hh: H({ 20: 20 }) }, [vor(50)]: { nq: 50, hh: H({ 20: 20 }) } }, { browser, page, fehler } = await auf(daten(kp)), beide = [vor(2), vor(50)];
    const start = async n => { await spaeter(page, n); return (await antworten(page, () => [])).filter(t => beide.includes(t)); };
    const l = []; for (const n of [0, 0, 1, 2, 3]) l.push(await start(n)); gleich('leere Tage an drei Tagen gefragt (am selben Tag nur der junge noch einmal), dann nicht mehr', l, [beide, [vor(2)], beide, beide, []]); gleich('ihre Zahl aus den Tagesstufen bleibt (24 %)', await heuteVon(page, vor(50)), 24);
    await page.evaluate(d => window.TrackHuelle.form({ kp: [{ d, hh: Array(4).fill(0).concat([100], Array(15).fill(0), [41]) }] }), vor(50)); await page.waitForTimeout(100); gleich('… kommt dort doch noch Puls an, wird er wieder gefragt', await start(3), [vor(50)]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* n Tage später neu gestartet, mit Messungen dieses Tages */
  const spaeter = async (page, n) => { await page.clock.setFixedTime(new Date(um(18, 0, -n))); await page.reload(); await page.waitForTimeout(250); await bereit(page); await live(page, reihe(um(8, 0, -n), um(15, 55, -n), 300, 60)); await live(page, reihe(um(16, 0, -n), um(18, 0, -n), 300, 60), 'stress2'); };
  /* alle Fragen beantworten: antw(i) = Messungen des Tages i Tage vor heute; → gefragte Tage */
  const antworten = async (page, antw) => { const l = []; for (let k = 0; k < 8; k++) { const f = await fragen(page); if (f.length <= l.length) break; const t = f[l.length], i = Math.round((um(12) - new Date(t + 'T12:00').getTime()) / 864e5); l.push(t); await ganz(page, i, antw(i)); } await page.waitForTimeout(80); return l; };
  /* Trainingszeit von vor drei Tagen geändert, aber das iPhone antwortet leer (gesperrt) oder nur halb: Der fertige Tag bleibt, beim nächsten Start noch einmal; dann ganz → neu gerechnet */
  teil('gesperrt', async () => {
    const alt = tag({}, { 14: 300 }, { nq: 50, sv: 4, s0: um(0, 0, 3), sx: Array(56).fill(20), sz: [20, 20, null, 20, 20], sm: [900, 0, 0], bs: 1, sp: 190 }), voll = [].concat(tagRuhig(3).filter(q => q[0] < um(19, 0, 3) || q[0] > um(20, 1, 3)), reihe(um(19, 0, 3), um(20, 1, 3), 300, 118));
    const dat = () => daten({ [vor(3)]: alt, [TK]: { rp: 50, nq: 50 } }, kraft({ [vor(3)]: { a: [[60, 8]] } }, { meta: { [vor(3)]: { dur: 3600, plan: null, zt: [[um(19, 0, 3), um(20, 0, 3)]] } } })), halb = voll.filter(q => q[0] < um(12, 0, 3)), { browser, page, fehler } = await auf(dat());
    const lauf = async antw => { const l = []; for (let n = 0; n < antw.length; n++) { await spaeter(page, n); const f = await antworten(page, i => i === 3 ? antw[n] : []), g = (await gespeichert(page)).T.kp[vor(3)]; l.push([f.includes(vor(3)) ? 1 : 0, Math.round(g.bt.reduce((s, m) => s + m, 0)), Math.round(g.ba.reduce((s, m) => s + m, 0)), g.bv, g.sv, g.lz || 0]); } return l; }, a = await lauf([[], halb, voll, []]); await page.clock.setFixedTime(new Date(um(18))); await neu(page, dat()); const b = await lauf([halb, halb, halb, voll]);
    gleich('leere und halbe Antwort lassen den fertigen Tag, wie er ist; die ganze rechnet ihn neu, danach Ruhe', a, [[1, 0, 300, 2, 4, 1], [1, 0, 300, 2, 4, 2], [1, 61, 0, 2, 4, 0], [0, 61, 0, 2, 4, 0]]);
    gleich('an drei Tagen nur halb: Der ganze Tag bleibt, dann keine Frage mehr', b, [[1, 0, 300, 2, 4, 1], [1, 0, 300, 2, 4, 2], [1, 0, 300, 2, 4, 3], [0, 0, 300, 2, 4, 3]]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* ---------- Zweiter frischer Prüfer, nur über die Korrekturen (24.12.), jeder Fund am Stand davor rot ---------- */
  /* Lange Tour nur an der Uhr: 6 Std Puls 100 (alle 5 s, Stufe 12 → 102,5 → x 0,375): 0,24 · e^0,72 = 0,493064 · 360 = 177,5 → 80 %. Gegenfall Puls 88 (27 % der Pulsreserve): eine Uhr, die immer dicht misst */
  teil('langeTour', async () => {
    const tour = async puls => { const { browser, page, fehler } = await auf(daten({ [TK]: { rp: 50, nq: 50 } })); await bereit(page); const hr = [].concat(reihe(um(7), um(8, 55), 300, 60), reihe(um(9), um(15), 5, puls), reihe(um(15, 5), um(18), 300, 60)); await live(page, hr.filter(q => q[0] < um(12))); await live(page, hr.filter(q => q[0] >= um(12)), 'stress2'); const k = await kopf(page); await browser.close(); return [k.w, k.p, fehler.length]; };
    const [a, b] = await Promise.all([tour(100), tour(88)]); gleich('Wanderung über 6 Std ist Training; dicht gemessen bei Puls 88 nicht', [a, b], [['Ausdauer', '80', 0], ['Noch kein Training', '0', 0]]);
  });
  /* Neuer Puls meldet sich, während der Tag schon geholt, aber noch nicht geschrieben ist, und während er gerade gefragt ist: beide Male noch einmal gefragt, bf bleibt nicht hängen */
  teil('zwischendurch', async () => {
    const h0 = H({ 4: 100 }), kp = { [TK]: { rp: 50, nq: 50 } }; for (let i = 1; i <= 4; i++) kp[vor(i)] = { rp: 50, nq: 50, hh: h0 }; const { browser, page, fehler } = await auf(daten(kp)); await bereit(page); await live(page, reihe(um(8), um(15, 55), 300, 60)); await live(page, reihe(um(16), um(18), 300, 60), 'stress2');
    const melden = i => page.evaluate(d => window.TrackHuelle.form({ kp: [{ d, hh: Array(4).fill(0).concat([100], Array(15).fill(0), [41]) }] }), vor(i)), voll = i => [].concat(tagRuhig(i), reihe(um(22, 0, i), um(22, 40, i), 5, 142));
    await ganz(page, 1, tagRuhig(1)); await ganz(page, 2, tagRuhig(2)); await melden(2); await melden(3); await ganz(page, 3, tagRuhig(3)); for (let k = 3; k < 9; k++) { let l = await fragen(page); if (l.length <= k) { await page.waitForTimeout(5300); l = await fragen(page); } const i = [1, 2, 3, 4].find(i => l[k] === vor(i)); if (!i) break; await ganz(page, i, i === 2 || i === 3 ? voll(i) : tagRuhig(i)); }
    const g = (await gespeichert(page)).T.kp, l = await fragen(page); gleich('Puls, der mittendrin nachkommt, geht nicht verloren; der Tag danach wird wegen des Trainings am Vorabend noch einmal gerechnet', [[2, 3].map(i => [Math.round(g[vor(i)].bt[20] || 0), g[vor(i)].bf || 0]), l], [[[41, 0], [41, 0]], [1, 2, 3, 2, 4, 1, 3, 2].map(vor)]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Spätes Training: Uhr erst 20 min nach dem Gym beendet; mit dem Rad heim; morgens schwer und abends drei Sätze (Muskeln nach der Dauer geteilt: 12 Sätze · 5 = 60 · 20 ÷ 80 = 15) */
  teil('spaetEnde', async () => {
    const z = Array(12).fill([60, 10]), hinweis = async (page, be, bk, zt) => { const kp = {}; for (let i = 16; i >= 0; i--) kp[vor(i)] = { rp: 50, sl: 480, na: um(23, 15, i + 1), nb: um(7, 30, i), nq: 50, nv: 50, nh: 52 }; Object.assign(kp[vor(1)], tag({ 14: 60 }, {}, { be, bk })); await neu(page, daten(kp, kraft({ [vor(1)]: { a: z } }, { meta: { [vor(1)]: { dur: 3600, plan: null, zt } } }))); await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="nacht"]'); await page.waitForTimeout(120); return ((await text(page, '#v-gewicht .sb-breit')).match(/Training bis \d+:\d+/) || [''])[0]; }, { browser, page, fehler } = await auf(daten({})), g = [um(20, 0, 1), um(21, 0, 1)];
    const a = await hinweis(page, um(21, 20, 1), 20, [g]), b = await hinweis(page, um(21, 30, 1), 30, [g]), c = await hinweis(page, um(20, 50, 1), 5, [[um(10, 0, 1), um(11, 0, 1)], [um(20, 30, 1), um(20, 50, 1)]]); gleich('Uhr später beendet und Rad heim: Hinweis; drei Sätze am Abend: keiner', [a, b, c], ['Training bis 21:20', 'Training bis 21:30', '']);
    /* bk zählt alle Trainings, die in den zwei Stunden bis zum letzten Ende lagen: 20 min bei 142 (dreimal gemessen je Minute) und danach 10 min → 30 min · 1,503582 = 45,1; das vom Vormittag nicht */
    await neu(page, daten({ [TK]: { rp: 50, nq: 50 } }, kraft({ [TK]: { a: [[60, 8]] } }, { meta: { [TK]: { dur: 3600, plan: null, zt: [[um(9), um(9, 30)], [um(16), um(16, 20)], [um(17), um(17, 10)]] } } }))); await bereit(page); await live(page, [].concat(reihe(um(8), um(8, 55), 300, 60), reihe(um(9), um(9, 30), 20, 142), reihe(um(9, 35), um(15, 55), 300, 60))); await live(page, [].concat(reihe(um(16), um(16, 20), 20, 142), reihe(um(16, 25), um(16, 55), 300, 60), reihe(um(17), um(17, 10), 20, 142), reihe(um(17, 15), um(18), 300, 60)), 'stress2'); const x = (await gespeichert(page)).T.kp[TK];
    p.ok('bk: die Trainings der letzten zwei Stunden zusammen, das vom Vormittag nicht', Math.abs(x.bk - 45.1) <= 2.5, String(x.bk)); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Mitternacht, zweiter Teil: Spaziergang am Tag danach; Training am Vorabend, das nur die Uhr kennt */
  teil('mitternacht2', async () => {
    const start = async (zt, hr0) => { const x = await auf(daten({ [vor(1)]: { rp: 50, nq: 50 }, [TK]: { rp: 50, nq: 50 } }, kraft({ [vor(1)]: { a: [[60, 8]] } }, { meta: { [vor(1)]: { dur: 3600, plan: null, zt: [zt] } } }))); await bereit(x.page); await live(x.page, hr0); await live(x.page, reihe(um(16), um(18), 300, 60), 'stress2'); return x; };
    { const { browser, page, fehler } = await start([um(23, 0, 1), um(0, 45)], [].concat(reihe(um(0), um(0, 45), 60, 125), reihe(um(8), um(11, 55), 300, 60), reihe(um(12), um(12, 20), 5, 92), reihe(um(12, 25), um(15, 55), 300, 60))); gleich('Gym über Mitternacht, mittags 20 min Spaziergang: kein Ausdauer-Tag', (await kopf(page)).w, 'Noch von gestern Abend'); gleich('keine Fehler', fehler, []); await browser.close(); }
    { const kp = { [TK]: { rp: 50, nq: 50 } }; [2, 3].forEach(i => { kp[vor(i)] = { rp: 50, nq: 50 }; }); const { browser, page, fehler } = await auf(daten(kp)); await bereit(page); await live(page, reihe(um(8), um(15, 55), 300, 60)); await live(page, reihe(um(16), um(18), 300, 60), 'stress2');
      const tage = { [vor(2)]: [2, [].concat(reihe(um(0, 5, 2), um(1, 15, 2), 300, 112), reihe(um(8, 0, 2), um(21, 0, 2), 300, 60))], [vor(3)]: [3, [].concat(reihe(um(8, 0, 3), um(22, 25, 3), 300, 60), reihe(um(22, 30, 3), um(23, 30, 3), 5, 142), reihe(um(23, 35, 3), um(23, 55, 3), 300, 112))] };
      for (let k = 0; k < 3; k++) { let l = await fragen(page); if (l.length <= k) { await page.waitForTimeout(5300); l = await fragen(page); } const t = l[k]; if (tage[t]) await ganz(page, tage[t][0], tage[t][1]); } await page.waitForTimeout(150); const g = (await gespeichert(page)).T.kp[vor(2)]; gleich('Rad bis 23:30 nur an der Uhr: die Zeit bis 1:15 am Tag danach ist Nachwirkung, der Tag wird dafür noch einmal gefragt', [g.ba.reduce((s, m) => s + m, 0), await fragen(page)], [0, [vor(2), vor(3), vor(2)]]); gleich('keine Fehler', fehler, []); await browser.close(); }
  });
  /* Ein alter Tag ohne Viertelstunden, Health hat je Tageshälfte nur noch einen Wert: Er behält seine 60 min Training */
  teil('ausgeduennt', async () => {
    /* dazu: `lt` (längstes Tief der iPhone-App, 35 min) bleibt an allen Tagen, ganz geholt (vor 3 Tagen) oder unvollständig (dritter Prüfer 24.12.: Das Nachholen nutzte denselben Namen und löschte es) */
    const { browser, page, fehler } = await auf(daten({ [vor(3)]: { rp: 50, nq: 50, lt: 35 }, [vor(50)]: tag({ 20: 60 }, {}, { nq: 50, lt: 35 }), [TK]: { rp: 50, nq: 50 } })), l = [];
    for (const n of [0, 1, 2, 3]) { await spaeter(page, n); const q = await antworten(page, i => i === 50 ? [[um(9, 0, 50), 60], [um(15, 0, 50), 60]] : i === 3 ? tagRuhig(3) : []), k = (await gespeichert(page)).T.kp, g = k[vor(50)]; l.push([q.includes(vor(50)), g.bt[20], g.bv, g.lz, g.lt, k[vor(3)].lt]); }
    gleich('fast leere Antwort nimmt einem alten Tag nichts weg, auch nicht am dritten Tag; das längste Tief bleibt', l, [[true, 60, 2, 1, 35, 35], [true, 60, 2, 2, 35, 35], [true, 60, 2, 3, 35, 35], [false, 60, 2, 3, 35, 35]]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Lauflänge: der längste der 30 Tage davor 5,0 km → der nächste bis 5,5; ein Lauf von 7,0 km danach: 40 % länger, steht im Fazit; 5,4 km (8 %) nicht */
  teil('lauf', async () => {
    const runs = (m, d = 1) => ({ a: { d: vor(8), m: 5000, s: 1800, hr: 140, a: 'z2', k: 'out' }, alt: { d: vor(40), m: 12000, s: 4300, hr: 140, a: 'z2', k: 'out' }, ...(m ? { b: { d: vor(d), m, s: Math.round(m * 0.36), hr: 141, a: 'z2', k: 'out' } } : {}) }), dat = r => ({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: {} }, T: { runs: r, hk: {}, vo: {}, kp: {} }, E: { mga: 0, mgb: 0 } });
    const { browser, page, fehler } = await auf(dat(runs())), next = async () => { await cardioBlatt(page); return (await text(page, '#an-body .c-next')).replace(/ offen$/, ''); };   // „Nächster Lauf“ steht seit dem großen Umbau (25.12.) im Blatt „Alle Läufe“
    const faz = async () => { await cardio(page); await page.click('#v-training .c-lk[data-id="b"]'); /* die Laufkarte steht auch am Monatsersten da, wenn „gestern“ im Vormonat liegt */ await page.waitForTimeout(300); const t = await text(page, '#ansheet .l-fazit'); await page.evaluate(() => { const d = document.querySelector('#ansheet'); if (d.open) d.close(); }); return (t.match(/\d+ % länger als dein längster Lauf der 30 Tage davor/) || [''])[0]; };
    gleich('nächster Lauf bis 5,5 km (12 km vor 40 Tagen zählen nicht)', await next(), 'Nächster Lauf · bis 5,5 km'); await neu(page, dat(runs(7000))); gleich('7 km danach: 40 % länger; der nächste bis 7,7', [await faz(), await next()], ['40 % länger als dein längster Lauf der 30 Tage davor', 'Nächster Lauf · bis 7,7 km']);
    await neu(page, dat(runs(5400))); gleich('Gegenfall: 8 % länger, kein Hinweis', await faz(), ''); await neu(page, dat({ alt: runs().alt })); gleich('ohne Lauf in 30 Tagen: keine Länge', await next(), 'Nächster Lauf'); await neu(page, dat({ alt: runs().alt, kurz: { d: vor(3), m: 900, s: 240, hr: 150, a: 'z2', k: 'out' } })); gleich('ein Lauf unter zehn Minuten ist kein Maß', await next(), 'Nächster Lauf'); await neu(page, dat(runs(6000, 0))); gleich('der Lauf von heute zählt schon für den nächsten', await next(), 'Nächster Lauf · bis 6,6 km');
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* Höchstens drei Browser gleichzeitig */
  const rest = teile.slice(); await Promise.all([0, 1, 2].map(async () => { while (rest.length) { const [n, f] = rest.shift(); try { await f(); } catch (e) { p.ok('Teil ' + n + ' läuft durch', false, e.message.split('\n')[0]); } } }));
  p.ende();
});
