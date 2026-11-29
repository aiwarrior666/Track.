// Prüfungen für Bilanz. (Playwright mit Chromium, Uhr fest auf So, 15.11.2026). Aufruf: node bilanz/test.js
// Rechenwege stehen an den Prüfungen. Gehört nicht zur App; der Service Worker speichert die Datei nicht.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const URL_ = 'file://' + path.join(__dirname, 'index.html');
let ok = 0; const fehler = [];
const pruef = (wahr, was) => { if (wahr) ok++; else fehler.push(was); };
const gleich = (ist, soll, was) => pruef(JSON.stringify(ist) === JSON.stringify(soll), was + ': ist ' + JSON.stringify(ist) + ', soll ' + JSON.stringify(soll));

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', colorScheme: 'dark', acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', e => fehler.push('Fehler in der Seite: ' + e.message));
  await page.clock.setFixedTime(new Date('2026-11-15T10:00:00'));
  await page.goto(URL_);
  const text = s => page.textContent(s);
  const tab = v => page.click(`[data-tab="${v}"]`);
  const chip = (f, v) => page.click(`#dlg [data-f="${f}"][data-v="${v}"]`);
  const speichern = () => page.click('#dlg [data-b="speichern"]');

  // Leer: Willkommen
  pruef((await text('#v-start')).includes('Alles auf einen Blick'), 'leere Übersicht');

  // Einnahme Praxis 8.000 monatlich ab September; Fokus sofort im Betrag
  await page.click('#v-start [data-a="neu"][data-art="ein"]');
  gleich(await page.evaluate(() => document.activeElement.id), 'f-b', 'Fokus im Betrag');
  await page.fill('#f-b', '8.000'); await chip('rh', '1'); await page.fill('#f-ab', '2026-09'); await speichern();
  // Mieten 1.200 monatlich ab Januar, mit Namen
  await tab('fluss');
  await page.click('#v-fluss [data-a="neu"][data-art="ein"]');
  await page.fill('#f-b', '1200'); await chip('kat', 'Mieten'); await page.fill('#f-name', 'Wohnung Lindenstraße'); await chip('rh', '1'); await page.fill('#f-ab', '2026-01'); await speichern();
  // Einkommensteuer 3.000 vierteljährlich ab März (März, Juni, Sept., Dez.)
  await page.click('#v-fluss [data-a="neu"][data-art="aus"]');
  await page.fill('#f-b', '3000'); await chip('kat', 'Steuern'); await page.fill('#f-name', 'Einkommensteuer'); await chip('rh', '3'); await page.fill('#f-ab', '2026-03'); await speichern();
  // Ausgabe 45,50 Lebensmittel heute
  await page.click('#v-fluss [data-a="neu"][data-art="aus"]');
  await page.fill('#f-b', '45,50'); await speichern();
  // Kredit: 200.000 am 1.11., Rate 1.000, 3 %
  await tab('kred');
  await page.click('#v-kred [data-a="kredit"]');
  await page.fill('#f-name', 'Baufinanzierung'); await page.fill('#f-v', '200.000'); await page.fill('#f-d', '2026-11-01'); await page.fill('#f-rate', '1.000'); await page.fill('#f-zins', '3'); await page.fill('#f-summe', '250.000'); await speichern();
  // Vermögen: Girokonto 20.000 am 31.10., dann 25.000 heute; Wohnung 300.000
  await tab('verm');
  await page.click('#v-verm [data-a="wert"]');
  await page.fill('#f-name', 'Girokonto'); await page.fill('#f-v', '20000'); await page.fill('#f-d', '2026-10-31'); await speichern();
  await page.click('#v-verm [data-a="wert"]');
  await page.fill('#f-v', '25000'); await speichern();
  await page.click('#kopf');
  await page.fill('#f-name', 'Wohnung'); await chip('typ', 'Immobilie'); await page.fill('#f-v', '300000'); await speichern();
  // Kredit der Wohnung zuordnen
  await tab('kred');
  await page.click('#v-kred .card [data-a="kredit"]');
  await page.click('#dlg [data-b="obj"]'); await speichern();

  const D = await page.evaluate(() => Bilanz.daten());
  gleich(Object.values(D.werte).find(w => w.name === 'Girokonto').st.length, 2, 'zwei Stände Girokonto');

  // November: Einnahmen 8.000 + 1.200 = 9.200; Ausgaben 45,50 + Rate 1.000 = 1.045,50 (keine Steuer im Nov.); übrig 8.154,50
  let f = await page.evaluate(() => Bilanz.fluss('2026-11'));
  gleich([f.E, f.A, f.rest], [920000, 104550, 815450], 'Cashflow November');
  // Rate Nov.: Zinsen 200.000 × 3 % / 12 = 500, Tilgung 500
  gleich([f.kred[0].zins, f.kred[0].tilg], [50000, 50000], 'Zinsen und Tilgung November');
  // Dezember (geplant): Restschuld 1.12. = 200.000 + 500 − 1.000 = 199.500; Zinsen 498,75; Ausgaben 3.000 Steuer + 1.000 Rate
  f = await page.evaluate(() => Bilanz.fluss('2026-12'));
  gleich([f.A, f.rest, f.kred[0].zins], [400000, 520000, 49875], 'Cashflow Dezember');
  // Oktober: keine Rate (Kredit erst ab Nov.), keine Steuer; nur Einnahmen 9.200
  f = await page.evaluate(() => Bilanz.fluss('2026-10'));
  gleich([f.E, f.A], [920000, 0], 'Cashflow Oktober');
  // August: Praxis erst ab September → nur Mieten
  gleich(await page.evaluate(() => Bilanz.fluss('2026-08').E), 120000, 'August nur Mieten');

  // Schuldenfrei: n = ln 2 / ln(1,0025) = 277,6 → 278 Monate ab heute
  const plan = await page.evaluate(() => Bilanz.kPlan(Object.values(Bilanz.daten().kredite)[0]));
  gleich(plan.n, 278, 'Monate bis schuldenfrei');
  gleich(plan.ende, '2050-01', 'schuldenfrei im Monat (Nov. 2026 + 278)');

  // Übersicht: netto 25.000 + 300.000 − 200.000 = 125.000; Ende Okt. nur Girokonto 20.000 → +105.000
  await tab('start');
  const st = await text('#v-start');
  pruef(st.includes('125.000€'), 'Nettovermögen 125.000: ' + st.slice(0, 80));
  pruef(!st.includes('seit Ende Oktober'), 'kein Vergleich, solange Ende Oktober nicht alles erfasst war');
  pruef(st.includes('+8.155 €'), 'übrig im November gerundet');
  // Rücklage: 25.000 / Schnitt der Ausgaben Nov. 1.045,50 und Sept. 3.000 (Okt. 0 zählt nicht) = 12,4 → 12 Monate
  pruef(st.includes('12 Monate'), 'Rücklage 12 Monate');
  // Sparquote: Sept. 9.200−3.000, Okt. 9.200, Nov. 8.154,50, Juni 1.200−3.000, Juli 1.200, Aug. 1.200 → Summe übrig / Summe Einnahmen
  // übrig: 6.200 + 9.200 + 8.154,50 + (−1.800) + 1.200 + 1.200 = 24.154,50; Einnahmen: 9.200×3 + 1.200×3 = 31.200 → 77 %
  pruef(st.includes('77 %'), 'Sparquote Schnitt 6 Monate');
  pruef(st.includes('Jan 2050'), 'Schuldenfrei auf der Übersicht');
  // Verlauf erst ab dem 15.11. vollständig (Wohnung erst heute eingetragen): kein Graph, kein Vergleich mit Oktober im Vermögen
  gleich(await page.$$eval('#v-start .chart', x => x.length), 0, 'kein Verlauf mit Lücke');

  // Vermögen: Eigenkapital der Wohnung 300.000 − 200.000
  await tab('verm');
  pruef((await text('#v-verm')).includes('Eigenkapital 100.000 €'), 'Eigenkapital Wohnung');
  pruef((await text('#v-verm')).includes('+5.000 €'), 'Veränderung Girokonto');
  // Wohnung mit Stand Ende Oktober nachtragen
  await page.click('#v-verm [data-a="wert"]:has-text("Wohnung")');
  await page.fill('#f-v', '300000'); await page.fill('#f-d', '2026-10-31'); await speichern();
  // Vermögen Ende Okt.: Girokonto 20.000 + Wohnung 300.000 = 320.000; heute 25.000 + 300.000 = 325.000 → +5.000 (zählt nur Vermögen, nicht den Kredit)
  pruef((await text('#v-verm')).includes('+5.000 € seit Ende Oktober'), 'Vergleich im Vermögen');
  // Übersicht braucht auch den Kredit (Stand erst 1.11.): dort noch kein Vergleich
  await tab('start'); pruef(!(await text('#v-start')).includes('seit Ende Oktober'), 'Übersicht wartet auf den Kredit'); await tab('verm');

  // Neuer Betrag ab Dezember: Praxis 9.000, November bleibt 8.000
  await tab('fluss');
  await page.click('[data-a="mon"][data-d="1"]');
  pruef((await text('#v-fluss')).includes('geplant'), 'Dezember als geplant');
  // Fixkosten eingeklappt: Dez. Steuer 3.000 + Rate 1.000 = 4.000, zwei Posten
  pruef((await text('#v-fluss [data-fold="fix"]')).includes('4.000 € · 2'), 'Klappzeile Fixkosten');
  await page.click('#v-fluss [data-a="posten"]:has-text("Praxis")');
  pruef((await text('#dlg')).includes('gilt ab Dezember 2026'), 'Hinweis neuer Betrag');
  await page.fill('#f-b', '9000'); await speichern();
  gleich(await page.evaluate(() => [Bilanz.fluss('2026-11').E, Bilanz.fluss('2026-12').E]), [920000, 1020000], 'Betrag je Zeitraum');

  // Löschen mit Rückgängig
  await page.click('[data-a="mon"][data-d="-1"]');
  await page.click('[data-fold="buch"]');
  await page.click('#v-fluss [data-a="buch"]');
  await page.click('#dlg [data-b="loeschen"]');
  gleich(await page.evaluate(() => Bilanz.fluss('2026-11').vari.length), 0, 'Buchung gelöscht');
  await page.click('#toast-b');
  gleich(await page.evaluate(() => Bilanz.fluss('2026-11').vari.length), 1, 'Rückgängig');

  // Neuladen behält alles
  await page.reload();
  gleich(await page.evaluate(() => Bilanz.fluss('2026-11').rest), 815450, 'nach Neuladen');

  // Sicherung speichern und in leere App einlesen
  await page.click('[data-tab="start"]'); await page.click('#kopf');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dlg [data-b="sichern"]')]);
  const datei = path.join(os.tmpdir(), 'bilanz-test.json'); await dl.saveAs(datei);
  const j = JSON.parse(fs.readFileSync(datei, 'utf8'));
  gleich([j.app, Object.keys(j.daten.werte).length], ['bilanz', 2], 'Sicherung');
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload();
  pruef((await text('#v-start')).includes('Alles auf einen Blick'), 'leer nach Löschen');
  await page.setInputFiles('#datei', datei);
  await page.waitForTimeout(200);
  gleich(await page.evaluate(() => Bilanz.fluss('2026-12').E), 1020000, 'nach Einlesen');

  // 320 px: nichts seitlich wischbar, in allen Ansichten und Blättern
  await page.setViewportSize({ width: 320, height: 640 });
  for (const v of ['start', 'fluss', 'verm', 'kred']) {
    await tab(v);
    gleich(await page.evaluate(() => document.querySelector('#scroll').scrollWidth <= document.querySelector('#scroll').clientWidth), true, '320 px ' + v);
  }
  for (const s of ['#v-kred .card [data-a="kredit"]', '[data-tab="verm"]', '[data-tab="fluss"]']) {
    await page.click(s);
    if (s.includes('verm')) await page.click('#v-verm [data-a="wert"]');
    if (s.includes('fluss')) await page.click('#v-fluss [data-a="neu"][data-art="aus"]');
    gleich(await page.evaluate(() => { const d = document.querySelector('#dlg'); return d.open && d.scrollWidth <= d.clientWidth; }), true, '320 px Blatt ' + s);
    await page.click('#dlg [data-b="zu"]');
  }
  await browser.close();
  console.log(fehler.length ? fehler.join('\n') + '\n' + fehler.length + ' Fehler, ' + ok + ' stimmen' : 'Alle ' + ok + ' Prüfungen stimmen');
  process.exit(fehler.length ? 1 : 0);
})();
