// Ablauf über die Oberfläche: Sicherung einlesen, in jedem Bereich etwas eintragen, prüfen was gespeichert ist.
// Planer und Finanzen sind ausgebaut (19.12.): Dort wird nichts mehr eingetragen; ihre Daten aus der Sicherung (Konten, Buchungen, Notizen) müssen alle Einträge und das Neuladen überstehen.
const fs = require('fs'), os = require('os'), path = require('path');
const { oeffnen, bereich, cardio, cardioBlatt, gespeichert, pruefer, lauf, tag } = require('./lib');
const { beispiel, alsSicherung } = require('./daten');

lauf(async () => {
  const P = pruefer('Ablauf'), { browser, page, fehler } = await oeffnen(), heute = tag();
  const txAlle = d => Object.values(d.MY || {}).flatMap(y => Object.values(y.tx)).filter(Boolean);

  const datei = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'track-')), 'sicherung.json');
  fs.writeFileSync(datei, JSON.stringify(alsSicherung(beispiel())));
  await bereich(page, 'heute'); await page.setInputFiles('#bk-file', datei); await page.waitForTimeout(400);
  let d = await gespeichert(page);
  P.ok('Sicherung eingelesen: Gewicht, Läufe, Gym, Konten; die drei Routinen der Sicherung bleiben gespeichert (gezeigt werden sie seit v75 nicht mehr)', d.S.routines.length === 3 && Object.keys(d.W.entries).length > 50 && Object.keys(d.T.runs).length === 8 && Object.keys(d.K.log).length === 22 && Object.keys(d.MF.acc).length === 3);
  const vorher = txAlle(d).length, notizenVorher = JSON.stringify(d.N.notes);
  P.ok('… auch die Buchungen und Notizen der Sicherung (Daten von Finanzen und Planer)', vorher === Object.values(beispiel().MY).flatMap(y => Object.keys(y.tx)).length && vorher > 40 && Object.keys(d.N.notes).length === 7, vorher + ' Buchungen, ' + Object.keys(d.N.notes).length + ' Notizen');

  await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-w="add"]'); await page.fill('#w-val', '79,9'); await page.click('#w-save'); await page.waitForTimeout(150);
  P.ok('Gewicht 79,9 kg gespeichert', (await gespeichert(page)).W.entries[heute] === 79.9);

  await cardio(page); await page.click('#v-training [data-t="add"]');   // seit 25.12. eine Zeile auf der Seite selbst
  await page.fill('#t-km', '5,2'); await page.fill('#t-min', '28'); await page.fill('#t-sec', '30'); await page.click('#t-save'); await page.waitForTimeout(150);
  P.ok('Lauf 5,2 km in 28:30 gespeichert', Object.values((await gespeichert(page)).T.runs).some(r => r && r.m === 5200 && r.s === 1710 && r.d === heute));

  await page.click('#v-training .subtabs [data-v="kraft"]'); await page.click('#v-training .row:has-text("Beine") .go'); await page.waitForTimeout(250);
  P.ok('Training läuft', !!(await gespeichert(page)).K.live);
  await page.click('.lt-r .chk'); await page.click('#l-save'); await page.waitForTimeout(200); await page.click('#rs-ok');
  d = await gespeichert(page);
  P.ok('Training gespeichert: ein Satz Kniebeuge, nichts läuft mehr', !d.K.live && d.K.log[heute] && d.K.log[heute].e2 && d.K.log[heute].e2.length === 1, JSON.stringify(d.K.log[heute]));
  P.ok('nach allen Einträgen: keine Buchung dazu, keine verloren, die Notizen unverändert', txAlle(d).length === vorher && JSON.stringify(d.N.notes) === notizenVorher && Object.keys(d.MF.acc).length === 3, 'vorher ' + vorher + ', jetzt ' + txAlle(d).length);

  const vor = JSON.stringify(await gespeichert(page));
  await page.reload(); await page.waitForTimeout(400);
  P.ok('nach dem Neuladen ist alles unverändert', vor === JSON.stringify(await gespeichert(page)));
  await browser.close();

  // --- Laufband gibt es nicht mehr (v79, sein Wunsch: „laufe nur noch draußen“, „lösche die Daten von indoor“) ---
  // Im Speicher liegen ein Laufband-Lauf (auch einer aus der Zeit mit Tempo, v55) und ein Lauf draußen, beide von heute: Der Laufband-Lauf ist nach dem Start weg, im Speicher wie in der Ansicht.
  const alt = beispiel(); alt.T = { runs: { a1: { d: tag(0), m: 4800, s: 1800, hr: 150, k: 'in', spd: 10, inc: 1.5 }, a2: { d: tag(0), m: 3000, s: 1200, hr: null, k: 'in' }, a3: { d: tag(0), m: 5000, s: 1500, hr: 150, k: 'out' } } };
  const b = await oeffnen({ daten: alt });
  await b.page.reload(); await b.page.waitForTimeout(400);   // oeffnen() spielt die Daten nach dem Laden ein: Erst dieser Start liest sie
  const nachStart = (await gespeichert(b.page)).T.runs, da = Object.keys(nachStart).filter(i => nachStart[i]);
  P.ok('Start: Laufband-Läufe sind aus dem Speicher gelöscht, der Lauf draußen bleibt (ohne Felder für Art und Steigung)', da.join() === 'a3' && !('k' in nachStart.a3) && !('inc' in nachStart.a3) && nachStart.a3.m === 5000, JSON.stringify(nachStart));
  /* Seit dem großen Umbau (25.12.) an zwei Stellen: auf der Seite (eine Laufkarte, „Alle Läufe 1“) und im Blatt „Alle Läufe“ mit der Zahl des Monats */
  await cardio(b.page); const inhalt = q => b.page.evaluate(q => document.querySelector(q).innerText.replace(/\s+/g, ' '), q), frei = t => !t.includes('Laufband') && !t.includes('Outdoor');
  const seite = await inhalt('#v-training'), karten = await b.page.$$eval('#v-training .c-lk', l => l.map(e => e.dataset.id).join());
  P.ok('Cardio: ein Lauf, 5,0 km; kein Filter „Outdoor / Laufband / Alle“, kein Wort „Laufband“', karten === 'a3' && /Alle Läufe 1( |$)/.test(seite) && seite.includes('5,0') && !(await b.page.$('#v-training [data-t="kind"]')) && frei(seite), karten + ' · ' + seite.slice(0, 300));
  await cardioBlatt(b.page); const blattL = await inhalt('#an-body');
  P.ok('… ebenso im Blatt „Alle Läufe“: 1 Lauf, 5,0 km', blattL.includes('1 Lauf ') && blattL.includes('5,0') && !(await b.page.$('#an-body [data-t="kind"]')) && frei(blattL), blattL.slice(0, 300));
  await b.page.click('#an-body [data-t="add"]');   // die Zeile „Lauf eintragen“ in der Liste des Blatts
  P.ok('Blatt „Lauf eintragen“: keine Wahl der Art, keine Steigung', !(await b.page.$('#t-kind')) && !(await b.page.$('#t-inc')) && await b.page.isVisible('#t-km'));
  await b.page.fill('#t-km', '6'); await b.page.fill('#t-min', '30'); await b.page.click('#t-save'); await b.page.waitForTimeout(150);
  const neuL = Object.values((await gespeichert(b.page)).T.runs).filter(Boolean);
  P.ok('neuer Lauf gespeichert, zwei Läufe', neuL.length === 2 && neuL.some(r => r.m === 6000 && r.s === 1800 && !('k' in r)), JSON.stringify(neuL));
  // Eine alte Sicherung mit Laufband-Läufen einlesen: Sie kommen nicht zurück
  await bereich(b.page, 'heute'); await b.page.setInputFiles('#bk-file', { name: 'alt.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'takt', v: 1, T: { runs: { z1: { d: tag(0), m: 7000, s: 2400, hr: 140, k: 'in' }, z2: { d: tag(0), m: 8000, s: 2700, hr: 141, k: 'out' } } } })) });
  await b.page.waitForTimeout(400);
  const nachSich = (await gespeichert(b.page)).T.runs;
  P.ok('alte Sicherung eingelesen: der Lauf draußen kommt an, der Laufband-Lauf nicht', !nachSich.z1 && !!nachSich.z2 && nachSich.z2.m === 8000, JSON.stringify(nachSich));
  await b.browser.close();
  fehler.push(...b.fehler);
  await P.ende(null, fehler);
});
