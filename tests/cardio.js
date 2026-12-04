// Cardio (v159): Arten der Läufe (Zone 2, Intervall/Schwelle) mit eigener Seite, Frage nach der Art, Vergleich nur innerhalb der Art; Balken wie in iOS; aufgeräumt.
const { oeffnen, text, bereich, gespeichert, pruefer, lauf } = require('./lib');

lauf(async () => {
  const P = pruefer('Cardio');
  /* Uhr fest auf Fr, 20.11.2026. Läufe im November: z1 Zone 2 (5.), i1 Intervall/Schwelle (8.), z2 Zone 2 (12.), o1 ohne Art (18.).
     i1 5 km in 25:00 = 5:00 /km, o1 5 km in 24:00 = 4:48 /km. Wird o1 Intervall/Schwelle, ist i1 sein Vergleich: 12 s pro km schneller (nicht z2 vom 12., der dazwischen liegt). */
  const runs = { z1: { d: '2026-11-05', m: 6000, s: 2400, hr: 140, a: 'z2' }, i1: { d: '2026-11-08', m: 5000, s: 1500, hr: null, a: 'is' },
    z2: { d: '2026-11-12', m: 7000, s: 2700, hr: 141, a: 'z2' }, o1: { d: '2026-11-18', m: 5000, s: 1440, hr: null } };
  const o = await oeffnen({ uhr: new Date('2026-11-20T12:00:00'), ohneArt: true, reserve: true, daten: { S: { routines: [], running: null }, LY: {}, T: { runs } } }), page = o.page;
  await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="cardio"]'); await page.waitForTimeout(100);
  const frage = () => text(page, '#t-ov .l-resv:not(.weg)');
  P.ok('Lauf ohne Art: Die Frage liegt über Cardio, mit dem Lauf und den zwei Arten', (await frage()) === 'Mi., 18. Nov. · 5,0 km · 24:00 Welcher Lauf? Zone 2 Intervall/Schwelle Später', await frage());
  P.ok('Umschalter der Art unter „Gym | Cardio“, Zone 2 gewählt', (await text(page, '#v-training .c-art [aria-pressed="true"]')) === 'Zone 2' && (await text(page, '#v-training .c-art')) === 'Zone 2 Intervall/Schwelle');
  P.ok('kein großer Knopf „Lauf eintragen“ mehr (das Plus oben tut es)', !(await page.$('#v-training .primary')));
  // Zone 2: nur z1 und z2, 13 km
  P.enthaelt('Seite Zone 2: nur ihre zwei Läufe (6 + 7 = 13 km)', await text(page, '#v-training .hero'), ['13,0', '2 Läufe']);
  await page.click('#t-ov .l-resv-x'); await page.waitForTimeout(60);
  P.ok('„Später“: Die Frage ist weg, eine Zeile holt sie zurück', (await frage()) === '' && (await text(page, '#v-training .c-ohne')) === '1 Lauf ohne Art · zuordnen', await text(page, '#v-training .c-ohne'));
  await page.click('#v-training .c-ohne'); await page.waitForTimeout(60);
  P.ok('… ein Tipp auf die Zeile fragt wieder', (await frage()).includes('Welcher Lauf?'));
  await page.click('#t-ov [data-v="is"]'); await page.waitForTimeout(80);
  const g = await gespeichert(page);
  P.ok('Wahl „Intervall/Schwelle“: am Lauf gespeichert, die Seite wechselt dorthin, die Zeile ist weg', g.T.runs.o1.a === 'is' && g.E.cArt === 'is' && (await text(page, '#v-training .c-art [aria-pressed="true"]')) === 'Intervall/Schwelle' && !(await page.$('#v-training .c-ohne')) && (await frage()) === '', JSON.stringify([g.T.runs.o1, g.E.cArt]));
  P.enthaelt('Seite Intervall/Schwelle: i1 und o1 (10 km), Vergleich mit i1: 12 s pro km schneller', await text(page, '#v-training'), ['10,0', '2 Läufe', '12 s']);
  P.ok('Messwert im Graphen: bei Intervall/Schwelle steht Pace vorn', (await text(page, '#v-training [data-t="metric"][aria-pressed="true"]')) === 'Pace');
  // Neuer Lauf über die Zeile in „Läufe“ (seit v213 ohne Plus oben): Art vorgewählt wie die Seite
  await page.evaluate(() => { const v = document.querySelector('#v-training'); if (!v.querySelector('[data-t="add"]')) v.querySelector('[data-fold="laeufe"]').click(); v.querySelector('[data-t="add"]').click(); }); await page.waitForTimeout(80);
  P.ok('Blatt „Lauf eintragen“: Art vorgewählt wie die Seite', (await text(page, '#t-art [aria-pressed="true"]')) === 'Intervall/Schwelle');
  await page.click('#t-art [data-v="z2"]'); await page.fill('#t-km', '5'); await page.fill('#t-min', '30');
  await page.click('#t-save'); await page.waitForTimeout(150);
  const g2 = await gespeichert(page), neu = Object.values(g2.T.runs).find(r => r && r.d === '2026-11-20');
  P.ok('gespeichert mit der gewählten Art, die Seite folgt (Zone 2)', neu && neu.a === 'z2' && g2.E.cArt == null && (await text(page, '#v-training .c-art [aria-pressed="true"]')) === 'Zone 2', JSON.stringify(neu));
  // Balken im Jahr: oben gerundet, volle Fläche; Ablesen wählt den Balken, ohne Linie und Punkt
  await page.click('#v-training [data-t="mode"][data-v="year"]'); await page.waitForTimeout(80);
  const svg = await page.$('#v-training .card.chart svg.scrub.balken'), b = svg && await svg.boundingBox();
  P.ok('Jahr: Balken als Pfad (oben gerundet), der laufende Monat voll', !!svg && (await page.$$eval('#v-training path.g-pos.jetzt', l => l.length)) === 1);
  if (b) { await page.mouse.click(b.x + b.width * 0.69, b.y + b.height * 0.5); await page.waitForTimeout(80); }
  const ab = await page.evaluate(() => { const s = document.querySelector('#v-training svg.balken'), l = s.querySelector('.g-scrub line'); return { wahl: s.classList.contains('wahl'), sel: s.querySelectorAll('.g-pos.sel').length, linie: l ? getComputedStyle(l).display : '', schild: (s.querySelector('.g-scrub text') || {}).textContent }; });
  P.ok('Ablesen: ein Balken gewählt, keine Linie, Schild mit dem Wert (November: 6 + 7 + 5 = 18 km)', ab.wahl && ab.sel === 1 && ab.linie === 'none' && ab.schild === 'November · 18,0 km', JSON.stringify(ab));
  /* Vergleich unter der großen Zahl (v176): November bis heute 6 km, Oktober bis zum 20. 4 km (der Lauf am 25. zählt nicht) → „2,0 km mehr als bis zum 20. Oktober“ */
  const v = await oeffnen({ uhr: new Date('2026-11-20T12:00:00'), daten: { S: { routines: [], running: null }, LY: {}, T: { runs: { a: { d: '2026-10-03', m: 4000, s: 1500, hr: 140, a: 'z2' }, b: { d: '2026-10-25', m: 9000, s: 3300, hr: 140, a: 'z2' }, c: { d: '2026-11-05', m: 6000, s: 2300, hr: 140, a: 'z2' } } } } });
  await bereich(v.page, 'training'); await v.page.click('#v-training .subtabs [data-v="cardio"]'); await v.page.waitForTimeout(150);
  const vglC = await v.page.evaluate(() => { const p = [...document.querySelectorAll('#v-training .hero .sub')].pop(); return p.textContent + '|' + !!p.querySelector('.up'); });
  P.ok('Cardio: „2,0 km mehr als bis zum 20. Oktober“, der Betrag grün', vglC === '2,0 km mehr als bis zum 20. Oktober|true', vglC);
  await v.browser.close();
  await P.ende(o.browser, o.fehler);
});
