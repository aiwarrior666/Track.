// Planer und Finanzen aus Track. ausgebaut (19.12., sein Wort: „Planer mit allem und Finanzen entfernen, für eigene App … 1 zu 1 kopieren und direkt aus Track. löschen“).
// Sie leben in der App „Planer.“ weiter. Hier: nicht mehr zu sehen, aber ihre Daten bleiben gespeichert (für die Sicherung, die die neue App einliest). Am Stand v308 (ALT=…) rot.
const { oeffnen, text, bereich, gespeichert, pruefer, lauf, einstellungen } = require('./lib');
const { beispiel } = require('./daten');
const url = process.env.ALT ? 'file://' + require('path').resolve(process.env.ALT, 'index.html') : undefined;
lauf(async () => {
  const p = pruefer('Planer und Finanzen ausgebaut'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const d = beispiel();
  const { browser, page, fehler } = await oeffnen({ url, daten: d, ausbau: true });
  const vorher = await gespeichert(page);
  gleich('Leiste: nur Heute, Gesundheit, Training', await page.$$eval('.tab', l => l.filter(t => !t.hidden && t.offsetWidth).map(t => t.dataset.view)), ['heute', 'gewicht', 'training']);
  await bereich(page, 'heute'); await page.waitForTimeout(150);
  gleich('Heute: kein „Heute | Woche | Monat“, kein Kalender-Knopf, nichts vom Planer', await page.evaluate(() => [!!document.querySelector('#v-heute [data-h="mode"]'), !document.querySelector('#kalknopf').hidden, !!document.querySelector('#v-heute .hn')]), [false, false, false]);
  await einstellungen(page);
  gleich('Einstellungen: keine Seiten für Planer und Finanzen', await page.evaluate(() => /Planer|Finanzen/.test(document.querySelector('#es-body').innerText)), false);
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(x => x.close()));
  /* Daten bleiben: Notizen, Arbeit, Finanzen genau wie vorher, auch nach einer Änderung anderswo und nach dem Neuladen */
  await page.evaluate(() => location.hash = '#routinen'); await page.waitForTimeout(150);
  gleich('Adresse #routinen führt nicht mehr in den Planer', await page.evaluate(() => document.querySelector('#v-routinen').hidden), true);
  await page.reload(); await page.waitForTimeout(300);
  const nach = await gespeichert(page);
  gleich('Daten von Planer und Finanzen bleiben gespeichert (N, MF, MY wie vorher)', [JSON.stringify(nach.N) === JSON.stringify(vorher.N), JSON.stringify(nach.MF) === JSON.stringify(vorher.MF), JSON.stringify(nach.MY) === JSON.stringify(vorher.MY), Object.keys(nach.N.notes || {}).length > 0], [true, true, true, true]);
  gleich('keine Fehler', fehler, []);
  await browser.close();
  p.ende();
});
