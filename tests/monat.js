// Monat und Kurzbefehl. Der Monatsabschluss (v59: Ansicht „Monat“ auf Heute mit Vergleich zum Vormonat, Hinweis in den ersten sieben Tagen) ist mit dem Umschalter
// „Heute | Woche | Monat“ ausgebaut (19.12.). Geblieben sind: kein Hinweis mehr am Monatsanfang, Gym und Cardio folgen Monats- und Jahreswechsel bei offener App,
// und der Kurzbefehl: Die Adresse mit ?neu=gewicht öffnet die App gleich mit dem Blatt (Ausgabe und Notiz gibt es nicht mehr).
// Die Uhr der App wird für den Test gestellt: „heute“ ist der 3. des nächsten Monats (C). B = der Monat davor, A = der davor.
const { APP, oeffnen, text, gespeichert, pruefer, lauf, monat, pad, bereich, cardio, cardioBlatt } = require('./lib');

const A = monat(1), B = monat(0), C = monat(-1), NAMEN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const name = ym => NAMEN[+ym.slice(5) - 1], letzter = ym => new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate(), am = (ym, t) => ym + '-' + pad(t);
const uhr = (ym, t) => new Date(+ym.slice(0, 4), +ym.slice(5) - 1, t, 12);

function daten() {
  const d = { S: { routines: [{ id: 'r1', name: 'Lesen', minutes: 30, days: Array(7).fill(true), created: am(A, 1) }], running: null }, LY: {},
    W: { goal: 75, goalFrom: 82, entries: {} }, MY: {}, T: { runs: {} }, K: { ex: { e1: { n: 'Bankdrücken' } }, log: {} }, N: { folders: {}, tasks: {}, notes: {} },
    MF: { fixed: { f1: { name: 'Gehalt', amount: 200000, kind: 'in', every: 1, from: A, to: null }, f2: { name: 'Miete', amount: 80000, kind: 'fix', every: 1, from: A, to: null } },
      acc: { giro: { n: 'Girokonto' } }, bal: {}, balT: {} } };
  const erledigt = (ym, t) => { const k = am(ym, t), y = k.slice(0, 4); d.LY[y] = d.LY[y] || {}; d.LY[y][k] = { r1: { s: 1800, d: 1 } }; };
  for (let t = 1; t <= 14; t++) erledigt(A, t);          // A: 14 Tage erledigt
  for (let t = 1; t <= 21; t++) erledigt(B, t);          // B: 21 Tage erledigt
  erledigt(C, 1);                                         // C: 1 von 3 Tagen
  for (let t = 20; t <= 26; t++) { d.W.entries[am(A, t)] = 80; d.W.entries[am(B, t)] = 79; }   // 7-Tage-Schnitt am Monatsende: 80,0 und 79,0
  d.MF.bal[A] = { giro: 100000 }; d.MF.bal[B] = { giro: 150000 };                              // Vermögen 1.000 € → 1.500 €
  let n = 0; const tx = (ym, t, a) => { const k = am(ym, t), y = k.slice(0, 4); d.MY[y] = d.MY[y] || { tx: {} }; d.MY[y].tx['t' + (n++)] = { d: k, a, k: 'out', c: 'essen', n: '' }; };
  tx(A, 5, 50000); tx(B, 2, 10000); tx(B, 15, 20000); tx(C, 1, 4000);                          // flexibel: A 500 €, B 300 € (bis zum 3.: 100 €), C 40 €
  const run = (id, ym, t, m) => { d.T.runs[id] = { d: am(ym, t), m, s: 1800, hr: null, k: 'out' }; };
  run('a', A, 10, 10000); run('b1', B, 2, 5000); run('b2', B, 20, 7500); run('c', C, 1, 6000);   // km: A 10 · B 12,5 (bis zum 3.: 5) · C 6
  [[A, 4], [A, 11], [A, 18], [B, 3], [B, 8], [B, 15], [B, 22]].forEach(x => { d.K.log[am(x[0], x[1])] = { e1: [[60, 8]] }; });   // Gym: A 3, B 4 (bis zum 3.: 1), C 0
  const ms = (ym, t) => uhr(ym, t).getTime();
  d.N.tasks = { x1: { t: 'Eins', f: '', d: null, done: ms(B, 10), c: ms(A, 1), n: '' }, x2: { t: 'Zwei', f: '', d: null, done: ms(B, 11), c: ms(A, 1), n: '' },
    x3: { t: 'Drei', f: '', d: null, done: ms(B, 12), c: ms(A, 1), n: '' }, x4: { t: 'Vier', f: '', d: null, done: ms(A, 9), c: ms(A, 1), n: '' } };   // erledigt: B 3, A 1
  return d;
}

lauf(async () => {
  const P = pruefer('Monat und Kurzbefehl');
  const { browser, page, fehler } = await oeffnen({ daten: daten() });
  const stelle = async (ym, t) => { await page.clock.setFixedTime(uhr(ym, t)); await page.reload(); await page.waitForTimeout(300); };
  await stelle(C, 3);

  // --- Monatsanfang: Hinweis „… ist abgeschlossen“ und Ansicht „Monat“ sind mit dem Umschalter auf Heute ausgebaut (19.12.) ---
  P.ok('am 3. steht auf Heute kein Hinweis „' + name(B) + ' ist abgeschlossen“ mehr, kein Umschalter Heute | Woche | Monat', !(await page.$('#v-heute [data-h="recap"]')) && !(await page.$('#v-heute [data-h="mode"]')) && !(await page.$('#v-heute .mnav')) && !(await text(page, '#v-heute')).includes('abgeschlossen'), await text(page, '#v-heute'));
  { const g = await gespeichert(page), tx = Object.values(g.MY).flatMap(y => Object.values(y.tx)).filter(Boolean);
    P.ok('die Daten sind unverändert lesbar (auch Buchungen, feste Posten und alte Aufgaben)', Object.keys(g.T.runs).length === 4 && tx.length === 4 && Object.keys(g.MF.fixed).length === 2 && Object.keys(g.N.tasks).length === 4 && Object.keys(g.K.log).length === 7, JSON.stringify([Object.keys(g.T.runs).length, tx.length, Object.keys(g.MF.fixed).length, Object.keys(g.N.tasks).length, Object.keys(g.K.log).length])); }
  await browser.close();

  // Sonntag auf Montag, zugleich neues Jahr. Die App bleibt offen.
  const offen = await oeffnen({ daten: daten(), uhr: uhr('2028-12', 31) }), p = offen.page;
  const weiter = async (ym, t) => { await p.clock.setFixedTime(uhr(ym, t)); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); };
  await bereich(p, 'training'); await p.click('#v-training [data-v="year"]');
  await weiter('2029-01', 1);
  P.enthaelt('Gym im neuen Jahr', await text(p, '#v-training .mnav'), ['2029']);
  /* Der Monat von Cardio steht seit dem großen Umbau (25.12.) im Blatt „Alle Läufe“; geprüft wird mit offenem Blatt: ein gewählter Monat bleibt, der laufende geht mit. Die Karte „Diese Woche“
     auf der Seite wechselt mit der Woche (1.1.2029 ist ein Montag, der Lauf vom Samstag, 30.12.2028, zählt dann nicht mehr) */
  await cardio(p); P.ok('Cardio am Montag, 1.1.: „Diese Woche“ beginnt neu bei 0,0 km, heute ist Montag', (await text(p, '#v-training .c-wk b')) === '0,0' && (await text(p, '#v-training .c-wb .now')) === 'Mo', await text(p, '#v-training .c-wo'));
  await cardioBlatt(p);
  P.enthaelt('Cardio im neuen Monat', await text(p, '#an-body .mnav'), ['Januar 2029']);
  await p.click('#an-body .mnav [data-m="prev"]');
  await weiter('2029-02', 1);
  P.enthaelt('Training behält den gewählten Monat', await text(p, '#an-body .mnav'), ['Dezember 2028']);
  await p.click('#an-body .mnav b');
  P.enthaelt('Tipp auf den Titel: zurück zum laufenden Monat', await text(p, '#an-body .mnav'), ['Februar 2029']);
  await weiter('2029-03', 1);
  P.enthaelt('… der laufende Monat geht mit offenem Blatt mit', await text(p, '#an-body .mnav'), ['März 2029']);
  await offen.browser.close(); fehler.push(...offen.fehler);

  // --- Kurzbefehl: Zusatz in der Adresse öffnet das Blatt und verschwindet danach aus der Adresse. Ausgabe und Notiz gehören zu Finanzen und Planer (ausgebaut 19.12.):
  //     Schickt ein alter Kurzbefehl sie noch, startet die App normal ---
  for (const [zusatz, blatt] of [['ausgabe', null], ['notiz', null], ['gewicht', '#wsheet'], ['quatsch', null]]) {
    const k = await oeffnen({ url: APP + '?neu=' + zusatz });
    const offen = await k.page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map(d => '#' + d.id).join()), rest = await k.page.evaluate(() => location.search);
    P.ok('?neu=' + zusatz + ': ' + (blatt ? 'Blatt ' + blatt + ' offen' : 'kein Blatt, App startet normal'), offen === (blatt || '') && rest === '' && await k.page.evaluate(() => document.body.dataset.v === 'heute' && !document.querySelector('#v-heute').hidden), offen + ' / ' + rest);
    await k.browser.close(); fehler.push(...k.fehler);
  }

  /* P10: Training (Gym) folgt dem Monatswechsel bei offener App (die iPhone-App bleibt tagelang im Speicher); ein bewusst gewählter früherer Monat bleibt stehen */
  {
    const D = monat(-2), d = { S: { routines: [], running: null }, LY: {}, K: { ex: { e1: { n: 'Bankdrücken' } }, log: { [am(B, 10)]: { e1: [[80, 8]] } }, meta: { [am(B, 10)]: { dur: 3000 } } } };
    const g = await oeffnen({ uhr: uhr(B, letzter(B)), daten: d }), q = g.page, titel = () => text(q, '#v-training .mnav b'), wach = () => q.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await q.click('.tab[data-view="training"]'); await q.waitForTimeout(150);
    P.ok('Gym vor dem Wechsel: ' + name(B), (await titel()).startsWith(name(B)), await titel());
    await q.clock.setFixedTime(uhr(C, 1)); await wach(); await q.waitForTimeout(150);
    P.ok('Gym am 1. bei offener App: ' + name(C) + ' (vorher blieb ' + name(B) + ' stehen)', (await titel()).startsWith(name(C)), await titel());
    await q.click('#v-training .mnav button:first-child'); await q.waitForTimeout(80);
    await q.clock.setFixedTime(uhr(D, 1)); await wach(); await q.waitForTimeout(150);
    P.ok('Gym: ein gewählter früherer Monat bleibt beim nächsten Wechsel stehen: ' + name(B), (await titel()).startsWith(name(B)), await titel());
    fehler.push(...g.fehler); await g.browser.close();
  }
  await P.ende(null, fehler);
});
