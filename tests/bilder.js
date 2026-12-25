// Bildschirmfotos aller Bereiche und der wichtigsten Blätter, zum Ansehen vor einer Veröffentlichung.
// Aufruf: node tests/bilder.js <ordner> [schaerfe]   (schaerfe 2 für Bilder, die der Nutzer sieht)
// Es entstehen Bilder für dunkel und hell, 390 und 320 px, mit Beispieldaten und leer.
const fs = require('fs');
const { oeffnen, bereich, cardio, cardioBlatt, blaetterZu, nachOben, lauf } = require('./lib');
const { beispiel } = require('./daten');

lauf(async () => {
  const [ordner, schaerfe] = process.argv.slice(2);
  if (!ordner) { console.log('Aufruf: node tests/bilder.js <ordner> [schaerfe]'); process.exit(1); }
  fs.mkdirSync(ordner, { recursive: true });
  const alle = [];
  for (const hell of [false]) for (const breite of [390, 320]) for (const voll of [true, false]) {
    if (!voll && (hell || breite === 320)) continue;   // leerer Zustand nur einmal: dunkel, 390
    const { browser, page, fehler } = await oeffnen({ hell, breite, schaerfe: +(schaerfe || 1), daten: voll ? beispiel() : null });
    const vor = (hell ? 'hell' : 'dunkel') + '-' + breite + '-' + (voll ? 'daten' : 'leer') + '-';
    const bild = async n => { await page.waitForTimeout(300); await page.screenshot({ path: ordner + '/' + vor + n + '.png' }); };
    const versuch = async (n, f) => { try { await blaetterZu(page); await f(); await bild(n); } catch (e) { fehler.push(n + ': ' + String(e.message).split('\n')[0]); } };
    for (const v of ['heute', 'gewicht', 'training']) await versuch(v, async () => { await bereich(page, v); await nachOben(page); });
    if (voll) {
      await versuch('gym', async () => { await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); });
      await versuch('kalender', async () => { await page.click('#v-training .wk .wd.now'); });   // seit dem Ausbau von Planer und Finanzen (19.12.) über die Wochenleiste im Gym, Heute hat keine mehr
      await versuch('gym-jahr', async () => { await page.click('#v-training [data-t="mode"][data-v="year"]'); });
      await versuch('uebung', async () => { await page.click('#v-training [data-t="mode"][data-v="month"]'); await page.click('#v-training h2.sec [data-k="ordnen"]'); await page.click('#osheet [data-k="ex"]'); });
      await versuch('training-laeuft', async () => { await page.click('#v-training .row .go'); });
      await versuch('blatt-gewicht', async () => { await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-w="add"]'); });
      /* Cardio seit dem großen Umbau (25.12.): die Seite und ihre drei Blätter; „Alle Läufe“ oben und bei der Liste (am Monatsersten ohne Lauf der Vormonat), dazu das Jahr und die Seite eines Laufs */
      await versuch('cardio', async () => { await cardio(page); await nachOben(page); });
      await versuch('cardio-wochen', () => cardioBlatt(page, 'wochen')); await versuch('cardio-bestzeiten', () => cardioBlatt(page, 'best')); await versuch('cardio-alle-laeufe', () => cardioBlatt(page));
      await versuch('cardio-laeufe', async () => { await cardioBlatt(page); if (!(await page.$('#an-body [data-t="lauf"]'))) await page.click('#an-body .mnav button:first-child');
        await page.evaluate(() => { const s = document.querySelector('#ansheet'); s.scrollTop += document.querySelector('#an-body [data-fold="laeufe"]').getBoundingClientRect().top - s.getBoundingClientRect().top - 60; }); });
      await versuch('cardio-jahr', async () => { await cardioBlatt(page); await page.click('#an-body [data-t="mode"][data-v="year"]'); });
      await versuch('cardio-lauf', async () => { await cardio(page); await page.click('#v-training .c-lk'); });
    }
    await browser.close();
    alle.push(...fehler.map(f => vor + f));
  }
  console.log(alle.length ? 'Fehler:\n  ' + alle.join('\n  ') : 'Bilder liegen in ' + ordner + ', keine Fehler.');
  process.exit(alle.length ? 1 : 0);
});
