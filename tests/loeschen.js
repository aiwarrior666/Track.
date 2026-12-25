// „Rückgängig“ nach dem Löschen: Gewicht, Lauf, verworfenes Training.
// Bis zum Ausbau der Finanzen (19.12.) an einer Ausgabe geprüft, dazu eigene Kategorien; die Kategorien gibt es in der Oberfläche nicht mehr (MF.cats bleibt gespeichert).
const { oeffnen, text, bereich, cardio, cardioBlatt, gespeichert, pruefer, lauf, tag } = require('./lib');
const { beispiel } = require('./daten');

lauf(async () => {
  /* Ein Lauf von heute: Am Monatsersten läge sonst kein Lauf der Beispieldaten im laufenden Monat */
  const daten = beispiel(); daten.T.runs.heute = { d: tag(0), m: 5000, s: 1500, hr: 150, k: 'out' };
  const P = pruefer('Löschen und Rückgängig'), { browser, page, fehler } = await oeffnen({ daten });
  const roh = () => page.evaluate(() => localStorage.getItem('takt.v1'));
  const hinweis = () => page.evaluate(() => { const t = document.querySelector('#toast'); return t.hidden || !t.getClientRects().length ? '' : t.innerText.replace(/\s+/g, ' ').trim(); });
  const kurz = () => page.waitForTimeout(200);

  // --- Rückgängig: Gewicht löschen und zurückholen ---
  await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-w="liste"]'); await kurz();   // seit 22.12. ein Blatt hinter „Seit …“
  const liste = () => text(page, '#an-body [data-w="edit"]');   // offen ist nur der jüngste Monat, deshalb zählt der Text der Liste, nicht ihre Länge
  const vorher = await roh(), zeilen = await liste();
  await page.click('#an-body [data-w="edit"]'); await page.click('#w-del'); await kurz();
  P.ok('Gewicht gelöscht: die Liste ist eine andere', zeilen !== '' && (await liste()) !== zeilen && (await roh()) !== vorher && (await gespeichert(page)).W.entries[tag(0)] == null);
  P.ok('Hinweis „Gelöscht · Rückgängig“ erscheint', (await hinweis()) === 'Gelöscht Rückgängig', await hinweis());
  await page.click('#toast button'); await kurz();
  P.ok('Rückgängig: Daten sind wieder genau wie vorher', (await roh()) === vorher);
  P.ok('die Liste ist wieder die alte, der Hinweis weg', (await liste()) === zeilen && (await hinweis()) === '');

  // --- Eine weitere Änderung nimmt den Hinweis weg (Rückgängig darf nichts Neueres überschreiben) ---
  await page.click('#an-body [data-w="edit"]'); await page.click('#w-del'); await kurz();
  P.ok('wieder gelöscht: Hinweis da', (await hinweis()) !== '');
  await page.click('#an-close'); await kurz(); await page.click('#v-gewicht [data-w="add"]'); await page.fill('#w-val', '79,9'); await page.click('#w-save'); await kurz();
  P.ok('nach einem neuen Eintrag ist der Hinweis weg', (await hinweis()) === '' && (await gespeichert(page)).W.entries[tag(0)] === 79.9);

  // --- Lauf löschen und zurückholen ---
  /* Seit dem großen Umbau (25.12.) auf zwei Wegen: von der Laufkarte auf der Seite und aus der Liste im Blatt „Alle Läufe“. Beide Listen zeigen danach den Stand der Daten. */
  const laeufe = async () => Object.values((await gespeichert(page)).T.runs).filter(Boolean).length, ids = sel => page.$$eval(sel + ' [data-t="lauf"]', l => l.map(e => e.dataset.id));
  for (const [wo, hin, sel] of [['Laufkarte', () => cardio(page), '#v-training'], ['Blatt „Alle Läufe“', () => cardioBlatt(page), '#an-body']]) {
    await hin(); await kurz();
    const vorLauf = await roh(), nLauf = await laeufe(), liste0 = await ids(sel);
    await page.click(sel + ' [data-t="lauf"]'); await kurz(); await page.click('#an-body [data-t="edit"]'); await kurz(); await page.click('#t-del'); await kurz();   // Seite des Laufs → „Lauf ändern“ → „Lauf löschen“
    P.ok(wo + ': Lauf gelöscht, einer weniger gespeichert, Hinweis „Gelöscht · Rückgängig“', (await laeufe()) === nLauf - 1 && (await hinweis()) === 'Gelöscht Rückgängig', (await laeufe()) + ' von ' + nLauf + ' · ' + await hinweis());
    P.ok(wo + ': … und er steht in keiner Liste mehr', liste0[0] === 'heute' && !(await page.$('[data-t="lauf"][data-id="heute"]')), liste0.join());
    await page.click('#toast button'); await kurz();
    P.ok(wo + ': Rückgängig, der Lauf ist wieder da, Daten genau wie vorher, der Hinweis weg', (await roh()) === vorLauf && (await laeufe()) === nLauf && (await hinweis()) === '');
    await hin(); P.ok(wo + ': … die Liste ist wieder die alte', (await ids(sel)).join() === liste0.join(), (await ids(sel)).join() + ' statt ' + liste0.join());
  }

  // --- Training verwerfen und zurückholen ---
  await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); await page.click('#v-training .row .go'); await kurz();
  await page.click('#l-del'); await page.click('#l-del'); await kurz();
  P.ok('Training verworfen: Hinweis nennt es', (await hinweis()) === 'Training verworfen Rückgängig', await hinweis());
  await page.click('#toast button'); await kurz();
  P.ok('Rückgängig: das Training läuft wieder', !!(await gespeichert(page)).K.live && !!(await page.$('#v-training .lv-card-t')));
  await page.click('#v-training [data-k="live"]'); await kurz(); await page.click('#l-del'); await page.click('#l-del'); await page.waitForTimeout(7600);
  P.ok('ohne Tipp verschwindet der Hinweis nach einigen Sekunden', (await hinweis()) === '');

  /* Die Daten von Finanzen und Planer haben alles Löschen und Zurückholen überstanden */
  { const g = await gespeichert(page), b = beispiel(), tx = o => Object.values(o).flatMap(y => Object.keys(y.tx)).length;
    P.ok('Buchungen, feste Posten und Notizen der Beispieldaten sind nach allem noch gespeichert', tx(g.MY) === tx(b.MY) && Object.keys(g.MF.fixed).length === 4 && Object.keys(g.N.notes).length === 7, tx(g.MY) + ' Buchungen'); }
  await P.ende(browser, fehler);
});
