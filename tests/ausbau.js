// Planer und Finanzen aus Track. ausgebaut (19.12., sein Wort: „Planer mit allem und Finanzen entfernen, für eigene App … 1 zu 1 kopieren und direkt aus Track. löschen“).
// Sie leben in der App „Planer.“ weiter. Hier: nicht mehr zu sehen, aber ihre Daten bleiben gespeichert (für die Sicherung, die die neue App einliest). Am Stand v308 (ALT=…) rot.
// Seit der Code gelöscht ist (nach v309), prüft die Reihe auch, was aus den Reihen notizen, arbeit, finanzen, pflichten und termine bleibt:
//   A  nichts mehr zu sehen (Leiste, Heute, Einstellungen, Seiten und Blätter, alte Adressen)
//   B  die Daten N, MF, MY über den ganzen Weg: speichern, neu laden, wieder speichern, sichern, getrennt einlesen; alte Formate (normN, normMF, normMY)
//   C  Erinnerung an die Sicherung zählt Notizen und Buchungen weiter, seit dem Ausbau auch Gym und Läufe
//   D  Dienste für die installierte iPhone-App: Eingang (Notiz, Ausgabe, Kategorie, notizWeg, kalwahl; „pflicht“: der Haken geht in die Daten), Stand (pf null, Zahlen nur Gym, Gewicht, Laufen),
//      Kalender als Daten (Stand, Merker, track-heute ohne wochenplan und notizen)
//   E  Gym-Kachel „Kraft je kg“ (stand in tests/pflichten.js)
const fs = require('fs'), os = require('os'), path = require('path');
const { tag, monat, oeffnen, text, bereich, gespeichert, pruefer, lauf, einstellungen, einstSeite, einstZeilen } = require('./lib');
const { beispiel } = require('./daten');
const url = process.env.ALT ? 'file://' + path.resolve(process.env.ALT, 'index.html') : undefined;
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };

/* Montag der Woche vor n Wochen, n Tage dazu */
const montag = (n = 0, plus = 0) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 - 7 * n + plus); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
/* Was in a steht, steht genauso in b (b darf mehr haben: Felder, die die App beim Speichern ergänzt). Liefert die Stellen, an denen das nicht stimmt. */
const fehlt = (a, b, pfad = '') => {
  if (a === null || typeof a !== 'object') return a === b ? [] : [pfad + ': ' + JSON.stringify(a) + ' → ' + JSON.stringify(b)];
  if (b === null || typeof b !== 'object') return [pfad + ': fehlt'];
  if (Array.isArray(a)) return JSON.stringify(a) === JSON.stringify(b) ? [] : [pfad + ': ' + JSON.stringify(a) + ' → ' + JSON.stringify(b)];
  return Object.keys(a).reduce((l, k) => l.concat(fehlt(a[k], b[k], pfad + '/' + k)), []);
};
/* Derselbe Inhalt als Text, gleich in welcher Reihenfolge die Schlüssel stehen */
const fest = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((r, q) => { r[q] = v[q]; return r; }, {}) : v);
/* Ohne Gelöschtes (null): Einlesen bringt nur Werte mit */
const ohneNull = o => Array.isArray(o) || !o || typeof o !== 'object' ? o : Object.keys(o).reduce((r, k) => { if (o[k] != null) r[k] = ohneNull(o[k]); return r; }, {});
const PLANER = ['N', 'MF', 'MY'];
const FREMD = '"><b id="inj">';

/* Beispieldaten und dazu alles, was Planer und Finanzen je gespeichert haben, in der Form, in der normN, normMF und normMY es ablegen: Jeder Wert muss genau so stehen bleiben.
   Notizen mit Ordner (auch einem fremden mit HTML in der Kennung), Deadline, Bereich, Prio und Claudes Zeichen; Arbeit mit Lohn, Abrechnung und Umsatz; Uni; Pflichten aus v236 bis v260;
   Wochenplan dieser Woche (mit einer gelöschten Aufgabe, die als null stehen bleibt) und der letzten (mit Abschluss); Claudes Merker; eigene Kategorie, Rest mitnehmen, Zeitpunkt eines Kontostands, Umbuchung. */
const voll = () => {
  const d = beispiel(), mo = montag(0), vw = montag(1);
  d.N.folders = { fx: { n: 'arbeit' }, [FREMD]: { n: 'Fremd' } };
  d.N.notes.n7.f = 'fx';
  d.N.notes.fremd = { x: 'Notiz im fremden Ordner', f: FREMD, c: 7, m: 8 };
  d.N.notes.dl = { x: 'EBM Kapitel 2', f: '', c: 9, m: 9, d: tag(-2), k: 'uni', cl: 2, p: 1 };
  d.N.work = { e: { a1: { d: tag(3), a: 840, b: 1230, p: 30, r: 1450, u: 60000 }, a2: { d: tag(40), a: 1320, b: 135, p: 0, r: 1300 } }, got: { [monat(1)]: 15000 }, rate: 1450, rv: 360 };
  d.N.uni = { e: { u1: { d: tag(4), f: 'kons', p: 400, n: 'Füllung 36' }, u2: { d: tag(9), f: 'paro', p: 725, n: '' } } };
  d.N.pf = { l: { uni: { t: 'Uni', w: 127, a: 'uni', o: 0 }, todo: { t: 'To-dos', w: 31, a: 'todo', o: 1 } }, d: { [tag(1)]: { todo: 1 } }, nd: { x1: tag(2) }, nk: { x1: 'uni' }, nf: { x1: tag(2) },
    lu: { [tag(1)]: [1, 2, 0, 1] }, wo: { [vw]: { w: 0.5, b: montag(1, 6), l: [{ id: 'uni', t: 'Uni', p: 1, v: 1 }] } }, ww: { [mo]: { uni: 5 } } };
  d.N.wp = { [mo]: { a: { cl1: { x: 'EBM Kapitel 3', b: 'uni', t: montag(0, 1), o: 0, e: montag(0, 1), c: 1 }, r1: { x: 'Wäsche', b: '', t: montag(0, 3), o: 1 }, weg: null } },
    [vw]: { a: { cl7: { x: 'Fragebogen', b: 'prom', t: montag(1, 2), o: 0, z: 1, c: 2 } }, k: { d: montag(1, 6), r: { prom: [0, 1, 1] }, a: 1 } } };
  d.N.cl = { frisch: { d: tag(1), x: 'frisch' } };
  d.MF.cats = { c1: { n: 'Katze & Hund' } }; d.MF.budgets.c1 = 5000;   // mit Budget: Bis v309 räumte der Start eine eigene Kategorie ohne Buchung und ohne Budget weg
  d.MF.roll = { essen: { from: monat(2), base: 1000 } }; d.MF.balT = { [monat(0)]: { giro: 1765000000000 } };
  const g = tag(1), jg = g.slice(0, 4); d.MY[jg] = d.MY[jg] || { tx: {} };
  d.MY[jg].tx.um = { d: g, a: 10000, k: 'tr', c: 'sonst', n: '', acc: 'giro', to: 'spar', t: 2 };
  d.MY[jg].tx.alt = { d: g, a: 3000, k: 'out', c: 'essen', n: 'Rewe', acc: 'giro', t: 1 };
  return d;
};
/* Dasselbe mit Altem und Unbrauchbarem obendrauf: eine Notiz aus v49/v50 (Titel, Zeilen zum Abhaken, angeheftet), eine Arbeitszeit ohne Tag, ein Uni-Termin in einem fremden Fach,
   eine Aufgabe ohne Titel, Claudes Merker (alt ohne Notiz, alt mit Notiz, frisch, kaputt), Buchung ohne Tag und ohne Betrag, fester Posten, Budget, Konto und Sparziel ohne Sinn */
const mitAltem = vorlage => {
  const d = JSON.parse(JSON.stringify(vorlage)), j = tag(0).slice(0, 4);   // dieselben Zeitpunkte wie in der Vorlage (beispiel() rechnet sie aus der Uhrzeit des Aufrufs)
  d.N.notes.alt = { t: 'Besprechung', x: 'Kapitel 2 kürzen.', f: 'prom', pin: true, c: 5, m: 6, items: [{ t: 'Erledigter Punkt', d: true }, { t: 'Offener Punkt', d: false }] };
  d.N.work.e.kaputt = { d: 'x', a: 1, b: 2, r: 5 }; d.N.uni.e.falsch = { d: tag(4), f: 'chirurgie', p: 100 };
  d.N.tasks.ohne = { t: '   ', f: '', d: null, done: null, c: 5 };
  Object.assign(d.N.cl, { dl: { d: tag(60), x: 'Claudes Fassung' }, weg: { d: tag(60), x: 'weg' }, kaputt: tag(1) });
  d.MY[j] = d.MY[j] || { tx: {} }; d.MY[j].tx.ohneTag = { d: 'x', a: 500 }; d.MY[j].tx.ohneBetrag = { d: tag(0), a: 0 };
  d.MF.fixed.ohne = { name: 'Ohne Beginn', amount: 500, from: 'x' }; d.MF.budgets.ohne = -5; d.MF.acc.ohne = {}; d.MF.goals.ohne = { n: '', amount: 500 };
  return d;
};

lauf(async () => {
  const p = pruefer('Planer und Finanzen ausgebaut'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const kurz = page => page.waitForTimeout(150);

  /* ---------- A. Nichts mehr zu sehen ---------- */
  const vorlage = voll();
  const { browser, page, fehler } = await oeffnen({ url, daten: mitAltem(vorlage) });
  gleich('Leiste: nur Heute, Gesundheit, Training', await page.$$eval('.tab', l => l.filter(t => !t.hidden && t.offsetWidth).map(t => t.dataset.view)), ['heute', 'gewicht', 'training']);
  await bereich(page, 'heute'); await kurz(page);
  gleich('Heute: kein „Heute | Woche | Monat“, kein Kalender-Knopf, nichts vom Planer', await page.evaluate(() => [!!document.querySelector('#v-heute [data-h="mode"]'), !!document.querySelector('#kalknopf'), !!document.querySelector('#v-heute .hn, #v-heute .pf')]), [false, false, false]);
  gleich('Seiten und Blätter von Planer und Finanzen gibt es nicht mehr', await page.evaluate(() => ['v-routinen', 'v-haushalt', 'bsheet', 'asheet', 'usheet', 'nsheet', 'fasheet', 'wpsheet', 'msheet', 'tesheet'].filter(id => document.getElementById(id))), []);
  /* Gespeichert sind Routinen, Aufgaben, Notizen, Buchungen, Arbeit, Uni und ein Wochenplan: Auf Heute steht davon nichts, weder eine Überschrift noch ein Text daraus; Gewicht und Training stehen da */
  const hw = (await page.evaluate(() => document.querySelector('#v-heute').innerText)).replace(/\s+/g, ' ');
  p.ok('Heute zeigt nichts aus den gespeicherten Daten von Planer und Finanzen (keine Notiz, Aufgabe, Routine, Buchung, Arbeit, kein Wochenplan)',
    !/Notiz|Routine|Aufgabe|Finanzen|Arbeit|\bUni\b|Termin|Gliederung|Kapitel 3 überarbeiten|Spanisch lernen|Rewe|EBM Kapitel|Wäsche|Füllung 36|Budget|Verdienst/.test(hw) && /Gewicht/.test(hw) && /Training/.test(hw), hw.slice(0, 300));
  await einstellungen(page);
  gleich('Einstellungen: keine Seiten für Planer, Finanzen und Kalender', [await einstZeilen(page), await page.evaluate(() => /Planer|Finanzen|Kalender/.test(document.querySelector('#es-body').innerText))], ['Darstellung | Bereiche | Heute', false]);
  await einstSeite(page, 'heute');
  gleich('Einstellungen → Heute: nichts mehr zu Pflichten und Wochenplan', await page.evaluate(() => [document.querySelector('#es-body').dataset.seite, /Pflicht|Wochenplan|Planer|Lernuhr/.test(document.querySelector('#es-body').innerText)]), ['heute', false]);
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(x => x.close()));
  const sicht = async h => { await page.evaluate(x => { location.hash = x; }, h); await kurz(page); return page.evaluate(() => [...document.querySelectorAll('.view')].filter(v => !v.hidden).map(v => v.id).join()); };
  gleich('Adressen #routinen und #haushalt führen nirgends mehr hin: Heute bleibt stehen', [await sicht('#routinen'), await sicht('#haushalt')], ['v-heute', 'v-heute']);

  /* ---------- B. Die Daten bleiben: ganzer Weg ---------- */
  /* 1. Speichern: Ein Gewicht eintragen schreibt den ganzen Stand. Danach steht jeder Wert der Vorlage unverändert im Speicher */
  const wiegen = async (pg, kg) => { await bereich(pg, 'gewicht'); await pg.click('#v-gewicht [data-w="add"]'); await pg.fill('#w-val', kg); await pg.click('#w-save'); await kurz(pg); };
  await wiegen(page, '80,3');
  const s1 = await gespeichert(page), jahr = tag(0).slice(0, 4);
  gleich('nach dem Speichern: jeder Wert von Planer und Finanzen steht unverändert im Speicher (N, MF, MY)', PLANER.reduce((l, k) => l.concat(fehlt(vorlage[k], s1[k], k)), []).slice(0, 8), []);
  p.ok('… und nichts ist verschwunden oder doppelt: ' + Object.keys(vorlage.N.tasks).length + ' Aufgaben, ' + Object.keys(vorlage.N.notes).length + ' Notizen und die zwei aus der alten Notiz, ' + Object.keys(vorlage.MF.fixed).length + ' feste Posten',
    Object.values(s1.N.tasks).filter(Boolean).length === Object.keys(vorlage.N.tasks).length && Object.values(s1.N.notes).filter(Boolean).length === Object.keys(vorlage.N.notes).length + 2 && Object.values(s1.MF.fixed).filter(Boolean).length === Object.keys(vorlage.MF.fixed).length,
    Object.values(s1.N.tasks).filter(Boolean).length + ' · ' + Object.values(s1.N.notes).filter(Boolean).length + ' · ' + Object.values(s1.MF.fixed).filter(Boolean).length);
  /* Altes und Unbrauchbares (normN, normMF, normMY): Die Notiz aus v49/v50 wird Text (Titel als erste Zeile), ihre offene Zeile eine eigene Notiz, die erledigte fällt weg;
     Unbrauchbares bleibt als Schlüssel mit null stehen; Claudes Merker: alt ohne Notiz und kaputt fallen weg, alt mit stehender Notiz und frisch bleiben */
  gleich('alte Notiz mit Titel und Zeilen: Titel wird erste Zeile, die offene Zeile eine eigene Notiz, die erledigte fällt weg', [s1.N.notes.alt, s1.N.notes.alti1, 'alti0' in s1.N.notes],
    [{ x: 'Besprechung\nKapitel 2 kürzen.', f: 'prom', c: 5, m: 6 }, { x: 'Offener Punkt', f: 'prom', c: 5, m: 6 }, false]);
  p.ok('danach ist jede Notiz im neuen Aufbau gespeichert (kein Titel, keine Zeilen, nicht angeheftet)', Object.values(s1.N.notes).filter(Boolean).every(n => typeof n.x === 'string' && !('t' in n) && !('items' in n) && !('pin' in n)));
  gleich('Unbrauchbares bleibt als Schlüssel mit null: Arbeitszeit ohne Tag, Uni-Termin im fremden Fach, Aufgabe ohne Titel, Buchung ohne Tag und ohne Betrag, Posten, Budget, Konto, Sparziel',
    [s1.N.work.e.kaputt, s1.N.uni.e.falsch, s1.N.tasks.ohne, s1.MY[jahr].tx.ohneTag, s1.MY[jahr].tx.ohneBetrag, s1.MF.fixed.ohne, s1.MF.budgets.ohne, s1.MF.acc.ohne, s1.MF.goals.ohne], [null, null, null, null, null, null, null, null, null]);
  gleich('Claudes Merker nach dem Speichern: alte und frische bleiben (v331, 6-10: Reste des Planers altern nicht mehr weg), nur Kaputtes fällt weg', fest(s1.N.cl), fest({ dl: { d: tag(60), x: 'Claudes Fassung' }, frisch: { d: tag(1), x: 'frisch' }, weg: { d: tag(60), x: 'weg' } }));
  gleich('Notiz von Claude, von ihm geändert: Zeichen, Deadline, Bereich und Prio bleiben', s1.N.notes.dl, { x: 'EBM Kapitel 2', f: '', c: 9, m: 9, d: tag(-2), k: 'uni', cl: 2, p: 1 });
  gleich('Wochenplan: die gelöschte Aufgabe bleibt als null, der Abschluss der letzten Woche bleibt', [s1.N.wp[montag(0)].a.weg, s1.N.wp[montag(1)].k], [null, { d: montag(1, 6), r: { prom: [0, 1, 1] }, a: 1 }]);
  p.ok('Ordner (auch der fremde mit HTML in der Kennung) bleiben gespeichert, nichts davon wird gezeichnet', s1.N.folders.fx.n === 'arbeit' && s1.N.folders[FREMD].n === 'Fremd' && s1.N.notes.fremd.f === FREMD && s1.N.notes.n7.f === 'fx' && !(await page.$('#inj')));
  gleich('Vermögen und Umbuchung aus der Zeit vor v156 bleiben (Konten, Stände, Sparziel, Buchung mit Konto)', [s1.MF.acc.giro, s1.MF.goals.g1, s1.MF.bal[monat(0)].giro, s1.MY[tag(1).slice(0, 4)].tx.um, s1.MY[tag(1).slice(0, 4)].tx.alt],
    [{ n: 'Girokonto' }, { n: 'Notgroschen', amount: 500000, acc: 'spar' }, 148000, { d: tag(1), a: 10000, k: 'tr', c: 'sonst', n: '', acc: 'giro', to: 'spar', t: 2 }, { d: tag(1), a: 3000, k: 'out', c: 'essen', n: 'Rewe', acc: 'giro', t: 1 }]);
  const tage = o => Object.values(o || {}).reduce((n, y) => n + Object.values(y).reduce((m, t) => m + Object.keys(t).length, 0), 0);   // Einträge im Protokoll (Routine × Tag)
  p.ok('gespeicherte Routinen und ihr Protokoll bleiben beim Speichern erhalten', s1.S.routines.length === 3 && vorlage.S.routines.length === 3 && tage(s1.LY) === tage(vorlage.LY) && tage(vorlage.LY) > 0 && s1.S.running === null, s1.S.routines.length + ' Routinen, ' + tage(s1.LY) + ' von ' + tage(vorlage.LY) + ' Einträgen');
  /* 2. Neu laden ändert nichts; ein zweites Speichern auch nicht (was einmal durch normN, normMF, normMY ging, bleibt dabei) */
  await page.reload(); await page.waitForTimeout(300);
  const s2 = await gespeichert(page);
  gleich('nach dem Neuladen unverändert (ganzer Speicher)', fest(s2) === fest(s1), true);
  await wiegen(page, '80,4');
  const s3 = await gespeichert(page);
  gleich('zweites Speichern nach dem Neuladen: N, MF, MY Zeichen für Zeichen wie nach dem ersten', PLANER.map(k => fest(s3[k]) === fest(s1[k])), [true, true, true]);
  p.ok('… das Gewicht ist dabei gespeichert (80,4)', s3.W.entries[tag(0)] === 80.4, String(s3.W.entries[tag(0)]));
  /* 3. Sichern: Die Datei trägt N, MF, MY wie gespeichert */
  await einstellungen(page);
  const laden = page.waitForEvent('download'); await page.click('#esheet .act[data-h="export"]');
  const datei = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'track-')), 'sicherung.json'); await (await laden).saveAs(datei);
  const sich = JSON.parse(fs.readFileSync(datei, 'utf8'));
  gleich('Sicherung: N, MF, MY wie gespeichert', [sich.app].concat(PLANER.map(k => fest(sich[k]) === fest(s3[k]))), ['takt', true, true, true]);
  /* 4. Getrennt einlesen (leere App): alles kommt an; was gelöscht war (null), bringt die Datei nicht mit */
  const B = await oeffnen({ url });
  await B.page.setInputFiles('#bk-file', datei); await B.page.waitForTimeout(500);
  const b1 = await gespeichert(B.page);
  gleich('in eine leere App eingelesen: N, MF, MY mit allen Werten wie in der Quelle', PLANER.map(k => fest(ohneNull(b1[k])) === fest(ohneNull(s3[k]))), [true, true, true]);
  p.ok('… mit Notizen, alten Aufgaben, Arbeitszeiten und Buchungen (nicht leer), nichts aus dem fremden Ordner eingeschleust',
    Object.keys(b1.N.notes).length === Object.values(s3.N.notes).filter(Boolean).length && Object.keys(b1.N.tasks).length === Object.keys(vorlage.N.tasks).length && Object.keys(b1.N.work.e).length === 2 && Object.values(b1.MY).reduce((n, y) => n + Object.keys(y.tx).length, 0) > 40 && !(await B.page.$('#inj')),
    Object.keys(b1.N.notes).length + ' Notizen, ' + Object.keys(b1.N.tasks).length + ' Aufgaben');
  await B.page.reload(); await B.page.waitForTimeout(300);
  gleich('… und nach dem Neuladen dort unverändert', fest(await gespeichert(B.page)) === fest(b1), true);
  /* Einlesen ohne Doppelte (v127): Die Datei bringt die Arbeitszeit a1 (gleicher Tag, gleiche Zeiten) unter anderer Kennung und mit anderem Lohn, dazu einen neuen Tag.
     Die vorhandene bleibt mit ihrem Lohn, y kommt nicht dazu, z schon; ein zweites Einlesen ändert nichts. */
  const zeiten = { name: 'zeiten.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'takt', v: 1, N: { work: { e: { y: { d: tag(3), a: 840, b: 1230, p: 0, r: 2000 }, z: { d: tag(5), a: 600, b: 840, p: 0, r: 2000 } } } } })) };
  for (let i = 0; i < 2; i++) { await B.page.setInputFiles('#bk-file', zeiten); await B.page.waitForTimeout(250); }
  const we = (await gespeichert(B.page)).N.work.e;
  p.ok('Einlesen: gleicher Tag mit gleichen Zeiten ist derselbe Eintrag (der vorhandene bleibt), der neue Tag kommt dazu, zweimal Einlesen verdoppelt nichts', Object.values(we).filter(Boolean).length === 3 && we.a1.r === 1450 && !we.y && we.z.r === 2000, JSON.stringify(we));
  await B.browser.close();
  gleich('keine Fehler (Daten)', fehler.concat(B.fehler), []);
  await browser.close();

  /* ---------- C. Erinnerung an die Sicherung: Ohne Sicherung zählt der älteste Eintrag ---------- */
  /* Notizen (Tag des Anlegens) und Buchungen zählen weiter, auch wenn sie nicht mehr zu sehen sind: Sie liegen noch auf dem Gerät. Alte Aufgaben zählen nicht.
     Gym und Läufe zählen seit dem Ausbau (bis v309 nicht: Wer nur trainierte, wurde nie erinnert). */
  {
    const mittag = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d.getTime(); };
    const e = await oeffnen({ url }), erinnerung = () => text(e.page, '#v-heute .remind[data-h="export"]');
    const nur = async o => { await e.page.evaluate(d => localStorage.setItem('takt.v1', JSON.stringify(Object.assign({ S: { routines: [], running: null }, LY: {} }, d))), o); await e.page.reload(); await e.page.waitForTimeout(300); return erinnerung(); };
    const notiz = n => ({ N: { folders: {}, tasks: {}, notes: { a: { x: 'Notiz', f: '', c: mittag(n), m: mittag(1) } } } });
    gleich('nur eine Notiz, 6 Tage alt: noch keine Erinnerung', await nur(notiz(6)), '');
    p.enthaelt('nur eine Notiz, 7 Tage alt: Erinnerung', await nur(notiz(7)), ['Noch keine Sicherung gespeichert', 'Jetzt sichern']);
    gleich('nur eine alte Aufgabe im Speicher: keine Erinnerung', await nur({ N: { folders: {}, notes: {}, tasks: { a: { t: 'Neun Tage alt', f: '', d: null, done: mittag(1), c: mittag(9), n: '' } } } }), '');
    const buchung = n => ({ MY: { [tag(n).slice(0, 4)]: { tx: { a: { d: tag(n), a: 1200, k: 'out', c: 'essen', n: '' } } } } });
    gleich('nur eine Buchung: 6 Tage alt keine Erinnerung, 7 Tage alt schon', [await nur(buchung(6)), (await nur(buchung(7))).includes('Noch keine Sicherung gespeichert')], ['', true]);
    const gym = n => ({ K: { ex: { e1: { n: 'Bankdrücken' } }, log: { [tag(n)]: { e1: [[80, 8]] } }, meta: {}, plans: {} } });
    gleich('nur eine Gym-Einheit: 6 Tage alt keine Erinnerung, 7 Tage alt schon (bis v309 nie)', [await nur(gym(6)), (await nur(gym(7))).includes('Noch keine Sicherung gespeichert')], ['', true]);
    const lauf1 = n => ({ T: { runs: { a: { d: tag(n), m: 5000, s: 1500, hr: null, a: 'z2' } } } });
    gleich('nur ein Lauf: 6 Tage alt keine Erinnerung, 7 Tage alt schon (bis v309 nie)', [await nur(lauf1(6)), (await nur(lauf1(7))).includes('Noch keine Sicherung gespeichert')], ['', true]);
    gleich('keine Fehler (Erinnerung)', e.fehler, []);
    await e.browser.close();
  }

  /* ---------- D. Dienste für die installierte iPhone-App ---------- */
  /* Die Uhr steht fest: Donnerstag, 10.12.2026, 10:00 (Woche Mo 7. bis So 13.). Gespeichert sind vier Notizen (eine von gestern fällig, eine für Samstag, eine der Uni für Freitag),
     ein Wochenplan mit zwei Aufgaben für heute (eine erledigt), eine Buchung bei „Rewe“ unter Lebensmittel, eine eigene Kategorie, Arbeit und Uni, dazu Gym, Lauf und Gewicht.
     Im Widget waren zuletzt Finanzen, Arbeit und Uni gewählt (E.wid), der Kalender „Arbeit“ ist ausgeschaltet (E.kalNein). */
  {
    const DO = new Date(2026, 11, 10, 10, 0), TK = '2026-12-10', MO = '2026-12-07', um = (t, h, m = 0) => new Date(2026, 11, t, h, m).getTime();
    const WP = { [MO]: { a: { cl2: { x: 'Altklausur Biometrie', b: 'uni', t: TK, o: 1, c: 1 }, r1: { x: 'Wäsche', b: '', t: TK, o: 4, e: TK } } } };
    const daten = { S: { routines: [], running: null }, LY: {},
      N: { folders: {}, tasks: {}, notes: { n1: { x: 'Milch kaufen\nund Brot', f: '', c: 1000, m: 1000 }, n2: { x: 'Abgabe', f: '', c: 2000, m: 2000, d: '2026-12-12' }, n3: { x: 'Testat', f: '', c: 3000, m: 3000, d: '2026-12-11', k: 'uni' }, n4: { x: 'Rückruf', f: '', c: 4000, m: 4000, d: '2026-12-09' } },
        wp: WP, work: { rate: 1450, e: { a1: { d: '2026-12-05', a: 600, b: 960, p: 0, r: 1450 } } }, uni: { e: { u1: { d: '2026-12-03', f: 'kons', p: 400, n: '' } } } },
      MF: { budgets: { essen: 30000, cgarten1: 5000 }, cats: { cgarten1: { n: 'Haus & Garten' } } },
      MY: { 2026: { tx: { t1: { d: '2026-12-08', a: 2340, k: 'out', c: 'essen', n: 'Rewe', t: 1 } } } },
      W: { entries: { '2026-12-01': 88.5, '2026-12-08': 88.1 } }, T: { runs: { r1: { d: '2026-12-08', m: 5000, s: 1500, hr: 150, a: 'z2' } } },
      K: { ex: { b: { n: 'Bankdrücken' } }, log: { '2026-12-07': { b: [[80, 8]] } }, meta: { '2026-12-07': { dur: 3600, plan: 'p1' } }, plans: { p1: { n: 'Torso A', items: [{ id: 'b', sets: 3 }], o: 1 }, p2: { n: 'Beine A', items: [{ id: 'b', sets: 3 }], o: 2 } } },
      E: { wid: ['geld', 'arbeit', 'uni'], kalNein: ['k1'] } };
    const { browser, page, fehler } = await oeffnen({ url, uhr: DO, skript: huelle, daten });
    const ruf = (name, arg) => page.evaluate(([n, a]) => window.TrackHuelle[n](a), [name, arg]);
    const letzter = async () => { await page.waitForTimeout(500); return page.evaluate(() => window.__post.filter(m => m.art === 'stand').pop()); };
    const buchung = async id => ((await gespeichert(page)).MY['2026'].tx || {})[id];

    /* Stand beim Start */
    let st = await letzter();
    gleich('Stand: alle Felder für die iPhone-App sind da', ['art', 'sicherung', 'tage', 'notizen', 'nz', 'nn', 'fristen', 'konten', 'konto', 'kats', 'haendler', 'muster', 'zahlen', 'pf', 'wg'].filter(k => !(k in st)), []);
    gleich('Stand: pf ist null, auch mit zwei Aufgaben im Wochenplan für heute (das Widget „Pflichten“ zeigt dann keine Linie)', st.pf, null);
    gleich('Stand: Zahlen nur Gym, Gewicht, Laufen; die gespeicherte Wahl Finanzen, Arbeit, Uni fällt heraus', st.zahlen.map(z => z.b + ':' + z.t), ['training:Gym', 'gewicht:Gewicht', 'cardio:Laufen']);
    gleich('Stand: Notizen mit Kennung, älteste zuerst, nur die erste Zeile; Zahl der Notizen', [st.nz.map(n => n.id + ':' + n.x), st.notizen, st.nn], [['n1:Milch kaufen', 'n2:Abgabe', 'n3:Testat', 'n4:Rückruf'], ['Milch kaufen', 'Abgabe', 'Testat', 'Rückruf'], 4]);
    gleich('Stand: Fristen der offenen To-dos (ohne die Notiz der Uni), Tage ohne Routinen und Aufgaben, keine Konten', [st.fristen, st.tage.length, st.tage[0], st.konten, st.konto], [['2026-12-09', '2026-12-12'], 8, { d: TK, rn: 0, rd: 0, an: 0, auf: [] }, [], '']);
    gleich('Stand: Kategorien mit der eigenen im Klartext, meistbenutzte zuerst, „Sonstiges“ am Ende; Händler; Wörter', [st.kats[0], st.kats.find(k => k.id === 'cgarten1'), st.kats[st.kats.length - 1].id, st.haendler, st.muster.includes('rewe') && st.muster.length > 100],
      [{ id: 'essen', n: 'Lebensmittel' }, { id: 'cgarten1', n: 'Haus & Garten' }, 'sonst', ['rewe'], true]);
    gleich('Stand ohne Kalender: keine Kalender zur Wahl', ['kals' in st, 'kal' in st, 'kalNein' in st], [false, false, false]);

    /* Kalender als Daten: vier Kalender, „Arbeit“ ausgeschaltet; iOS nimmt für neue Termine „Privat“. Vier Termine: Zahnarzt heute (Privat), Schicht morgen (Arbeit, ausgeschaltet),
       Seminar übermorgen (Uni) und einer in gut vier Monaten (außerhalb der 90 Tage von track-heute und der 92 Tage des Merkers) */
    const KALS = [{ id: 'k1', n: 'Arbeit', f: '#FF3B30' }, { id: 'k2', n: 'Geburtstage', f: '#8E8E93' }, { id: 'k3', n: 'Privat', f: '#FF9F0A', std: 1 }, { id: 'k4', n: 'Uni', f: '#AF52DE' }];
    const LISTE = [{ id: 'a', s: um(10, 14), e: um(10, 15, 30), t: 'Zahnarzt', o: 'Praxis Mitte', w: 1, ki: 'k3', k: 'Privat', f: '#FF9F0A' }, { id: 'z', s: um(11, 18), e: um(11, 19), t: 'Schicht', w: 1, ki: 'k1', k: 'Arbeit', f: '#FF3B30' },
      { id: 'd', s: um(12, 9), e: um(12, 11), t: 'Seminar', w: 1, r: 1, ki: 'k4', k: 'Uni', f: '#AF52DE' }, { id: 'h', s: new Date(2027, 3, 20, 10).getTime(), e: new Date(2027, 3, 20, 11).getTime(), t: 'Abgabe', w: 1, ki: 'k4', k: 'Uni', f: '#AF52DE' }];
    await ruf('info', { app: '4.2', kalender: 'an', server: { t: 0, s: 0 } }); await ruf('termine', { recht: 'an', liste: LISTE, kals: KALS });
    st = await letzter();
    gleich('Stand mit Kalender: die eingeschalteten zur Wahl, vorbelegt der von iOS (Privat), Erinnerung 60 min, ganztägig keine, ausgeschaltet „Arbeit“', [st.kals.map(k => k.id + ':' + k.n + ':' + k.f), st.kal, st.erZ, 'erG' in st, st.kalNein],
      [['k2:Geburtstage:#8E8E93', 'k3:Privat:#FF9F0A', 'k4:Uni:#AF52DE'], 'k3', 60, false, ['k1']]);
    gleich('Termine zeigt Track. nicht mehr: Heute ohne sie, kein Kalenderblatt offen', await page.evaluate(() => [/Zahnarzt|Seminar|Schicht/.test(document.querySelector('#v-heute').innerText), !!document.querySelector('dialog[open]')]), [false, false]);
    const merk = await page.evaluate(() => JSON.parse(localStorage.getItem('takt.termine')));
    gleich('Gemerkt für den nächsten Start (nur auf dem Gerät): Zustand, die Kalender und die Termine der nächsten 92 Tage', [merk.recht, merk.kals.length, merk.liste.map(x => x.t)], ['an', 4, ['Zahnarzt', 'Schicht', 'Seminar']]);
    p.ok('Nichts davon in den gespeicherten Daten der App', !JSON.stringify(await gespeichert(page)).includes('Zahnarzt'));

    /* Eingang (Widget, Kurzbefehle, Apple Pay): Notiz, Ausgabe mit Wort für die Kategorie, Ausgabe in der eigenen Kategorie, Ausgabe ohne Betrag, abgehakte Notiz,
       zwei abgehakte Aufgaben des Wochenplans (seit dem Ausbau nur noch bestätigt), ein in der Schnelleingabe gewählter Kalender */
    const vor = await gespeichert(page), jetzt = DO.getTime() - 60000;
    const befehle = [{ id: 'a1', art: 'notiz', x: '  Vom Widget ', t: jetzt }, { id: 'a2', art: 'ausgabe', a: 1250, n: 'Luigi', kat: 'Essen g', t: jetzt }, { id: 'a3', art: 'ausgabe', a: 990, kat: 'Haus & Garten', t: jetzt },
      { id: 'a4', art: 'ausgabe', a: 0, t: jetzt }, { id: 'a5', art: 'notizWeg', nid: 'n4', t: jetzt }, { id: 'a6', art: 'pflicht', pid: 'cl2', d: TK, an: true, t: jetzt }, { id: 'a7', art: 'pflicht', pid: 'r1', d: TK, an: false, t: jetzt },
      { id: 'a8', art: 'kalwahl', kal: 'k4', t: jetzt }];
    let ids = await ruf('eingang', befehle), g = await gespeichert(page);
    gleich('Eingang: alle Kennungen kommen zurück (auch „pflicht“)', ids, ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8']);
    gleich('Eingang: Notiz gespeichert, ohne Leerraum, unter der Kennung des Auftrags', g.N.notes['ein-a1'], { x: 'Vom Widget', f: '', c: jetzt, m: jetzt });
    gleich('Eingang: Ausgabe 12,50 € mit Händler, Kategorie aus dem Wort („Essen g“ → Essen gehen)', g.MY['2026'].tx.a2, { d: TK, a: 1250, k: 'out', c: 'aus', n: 'Luigi', t: jetzt });
    gleich('Eingang: Ausgabe in der eigenen Kategorie mit „&“; Betrag 0 wird nichts', [g.MY['2026'].tx.a3, 'a4' in g.MY['2026'].tx, Object.values(g.MY['2026'].tx).filter(Boolean).length], [{ d: TK, a: 990, k: 'out', c: 'cgarten1', n: '', t: jetzt }, false, 3]);
    gleich('Eingang: abgehakte Notiz ist weg, mit Hinweis „Rückgängig“', [g.N.notes.n4, (await text(page, '#toast')).includes('Im Widget abgehakt'), (await text(page, '#toast')).includes('Rückgängig')], [null, true, true]);
    /* Gegenprüfer 19.12.: Ein Haken aus dem Widget „Pflichten“, der noch im Eingang wartet, geht weiter in die Daten wie bis v309 (cl2 heute erledigt, r1 wieder offen);
       alles andere am Wochenplan bleibt. Zuerst hatte der Ausbau ihn nur bestätigt: Dann wäre er verloren gewesen. */
    { const ohne = w => { const o = JSON.parse(JSON.stringify(w)); delete o[MO].a.cl2.e; delete o[MO].a.r1.e; delete o[MO].a.cl2.z; delete o[MO].a.r1.z; return fest(ohneNull(o)); };
      gleich('Eingang „pflicht“: der Haken aus dem Widget landet im gespeicherten Wochenplan (cl2 erledigt, r1 wieder offen), sonst bleibt er gleich', [g.N.wp[MO].a.cl2.e, g.N.wp[MO].a.r1.e == null, ohne(g.N.wp) === ohne(WP)], [TK, true, true]); }
    gleich('Eingang „kalwahl“: der gewählte Kalender ist gemerkt (E.kalW)', g.E.kalW, 'k4');
    gleich('Eingang: alles andere von Planer und Finanzen unberührt (Arbeit, Uni, übrige Notizen, Budgets und eigene Kategorie, die alte Buchung)',
      fehlt({ work: vor.N.work, uni: vor.N.uni, n1: vor.N.notes.n1, n2: vor.N.notes.n2, n3: vor.N.notes.n3, MF: vor.MF, t1: vor.MY['2026'].tx.t1 }, { work: g.N.work, uni: g.N.uni, n1: g.N.notes.n1, n2: g.N.notes.n2, n3: g.N.notes.n3, MF: g.MF, t1: g.MY['2026'].tx.t1 }), []);
    /* Der Händler merkt sich die Kategorie: die nächste Zahlung ohne Wort (so kommt sie aus Apple Pay) landet von selbst dort. Ein unbekannter Händler („Kiosk“) steht unter „Sonstiges“,
       bis ein Nachtrag („kat“, die Nachfrage beim Bezahlen) die Kategorie setzt */
    await ruf('eingang', [{ id: 'b1', art: 'ausgabe', a: 800, n: ' luigi ', t: jetzt + 1000 }, { id: 'b2', art: 'ausgabe', a: 450, n: 'Kiosk', t: jetzt + 2000 }]);
    const b2vor = (await buchung('b2')).c;
    await ruf('eingang', [{ id: 'b3', art: 'kat', zu: 'b2', kid: 'frei' }]);
    gleich('Eingang: zweite Zahlung beim selben Händler ohne Wort unter „Essen gehen“; unbekannter Händler unter „Sonstiges“, der Nachtrag „kat“ setzt seine Kategorie', [(await buchung('b1')).c, (await buchung('b1')).n, b2vor, (await buchung('b2')).c, (await buchung('b2')).a], ['aus', 'luigi', 'sonst', 'frei', 450]);
    st = await letzter();
    gleich('Stand nach dem Eingang: die neue Notiz unten, die abgehakte weg, eine Frist weniger; pf weiter null; vorbelegt der gewählte Kalender; einsortierte Händler, jüngster zuerst',
      [st.nz.map(n => n.id), st.nn, st.fristen, st.pf, st.kal, st.haendler], [['n1', 'n2', 'n3', 'ein-a1'], 4, ['2026-12-12'], null, 'k4', ['kiosk', 'luigi', 'rewe']]);

    /* track-heute für den Server: Termine und Lernuhr gehen weiter mit, Wochenplan und Notizen nicht mehr (auch mit beidem im Speicher) */
    await ruf('lernplan', { verbunden: true, status: 200, doc: { name: 'lernuhr-heute', geaendert: 1, inhalt: { tag: TK, stand: 1, aufgaben: [{ fach: 'ebm', fertig: true, text: 'Kapitel 1' }] } } });
    const heuteDoc = async () => { await ruf('hochladen'); await kurz(page); return page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m ? JSON.parse(m.docs['track-heute']) : null; }); };
    let h = await heuteDoc();
    gleich('track-heute: kein wochenplan, keine notizen, keine pflichten', ['wochenplan' in h, 'notizen' in h, 'pflichten' in h, /Altklausur|Wäsche|Milch kaufen|Vom Widget/.test(JSON.stringify(h))], [false, false, false, false]);
    gleich('track-heute: Termine der nächsten 90 Tage, ohne den ausgeschalteten Kalender („Schicht“) und ohne den fernen', h.termine, [{ tag: TK, zeit: '14:00–15:30', titel: 'Zahnarzt', ort: 'Praxis Mitte' }, { tag: '2026-12-12', zeit: '09:00–11:00', titel: 'Seminar' }]);
    gleich('track-heute: Lernuhr, Gym, Laufen und Körper wie bisher', [h.lernuhr, h.gym.einheiten, h.laufen.monat_km, h.koerper.gewicht.kg], [{ tag: TK, aufgaben: [{ fach: 'ebm', fertig: true, text: 'Kapitel 1' }] }, ['Torso A', 'Beine A'], 5, 88.1]);
    p.ok('track-heute: keine Finanzen', !/haushalt|budget|konto|Luigi|Kiosk|Rewe/i.test(JSON.stringify(h)));

    /* Ausgebaute Wege der Schnittstelle: Die installierte iPhone-App ruft nur, was es gibt (window.TrackHuelle.name && …); plan und terminFehler gibt es nicht mehr */
    gleich('Schnittstelle: plan und terminFehler sind weg; eingang, termine, lernplan, hochladen, info, neu bleiben', await page.evaluate(() => ['plan', 'terminFehler', 'eingang', 'termine', 'lernplan', 'hochladen', 'info', 'neu', 'sichern', 'gesichert'].map(n => typeof window.TrackHuelle[n])),
      ['undefined', 'undefined', 'function', 'function', 'function', 'function', 'function', 'function', 'function', 'function']);

    /* Neu laden: alles aus dem Eingang ist noch da; dieselben Aufträge noch einmal ändern nichts mehr; der gemerkte Kalender gilt sofort, noch bevor die iPhone-App sich meldet */
    const vorLaden = await gespeichert(page);
    await page.reload(); await page.waitForTimeout(400);
    g = await gespeichert(page);
    gleich('nach dem Neuladen: Notiz und Ausgaben aus dem Eingang noch da, Speicher unverändert', [g.N.notes['ein-a1'].x, g.MY['2026'].tx.a2.a, g.MY['2026'].tx.a3.c, g.MY['2026'].tx.b1.c, fest(g) === fest(vorLaden)], ['Vom Widget', 1250, 'cgarten1', 'aus', true]);
    ids = await ruf('eingang', befehle);
    gleich('dieselben Aufträge noch einmal: bestätigt, nichts doppelt, die abgehakte Notiz bleibt weg', [ids.length, fest(await gespeichert(page)) === fest(vorLaden)], [8, true]);
    await ruf('info', { app: '4.2', server: { t: 0, s: 0 } });
    h = await heuteDoc();
    gleich('nach dem Neustart: track-heute trägt die Termine aus dem Merker, noch bevor die iPhone-App sie meldet', h.termine.map(x => x.titel), ['Zahnarzt', 'Seminar']);
    /* In der Sicherung: Die iPhone-App meldet sich mit sicherung, die Sicherung des Tages geht hinaus; sie wird getrennt in eine leere App eingelesen */
    await ruf('info', { app: '4.2', server: { t: 0, s: 0 }, sicherung: { t: 0 } });
    const si = await page.evaluate(() => window.__post.filter(m => m.art === 'sicherung').pop());
    const sb = JSON.parse(si.text);
    gleich('Sicherung von selbst: Notiz und Ausgaben aus dem Eingang sind drin, der Wochenplan auch; kein Termin', [si.name, sb.N.notes['ein-a1'].x, sb.MY['2026'].tx.a2.c, sb.MY['2026'].tx.a3.a, sb.N.wp[MO].a.cl2.e, /Zahnarzt|Seminar/.test(si.text)], ['track-sicherung-' + TK + '.json', 'Vom Widget', 'aus', 990, TK, false]);
    const C = await oeffnen({ url, uhr: DO });
    await C.page.setInputFiles('#bk-file', { name: si.name, mimeType: 'application/json', buffer: Buffer.from(si.text) }); await C.page.waitForTimeout(500);
    const c1 = await gespeichert(C.page);
    gleich('getrennt eingelesen: N, MF, MY wie auf dem Gerät (ohne Gelöschtes)', PLANER.map(k => fest(ohneNull(c1[k])) === fest(ohneNull(g[k]))), [true, true, true]);
    gleich('… mit der Notiz und den Ausgaben aus dem Eingang', [c1.N.notes['ein-a1'].x, 'n4' in c1.N.notes, c1.MY['2026'].tx.a2, c1.MY['2026'].tx.b2.c], ['Vom Widget', false, { d: TK, a: 1250, k: 'out', c: 'aus', n: 'Luigi', t: jetzt }, 'frei']);
    await C.browser.close();
    /* Zuletzt gewählte Erinnerungen (E.erZ, E.erG; die Wahl dazu stand im Blatt „Termin“): Sie gehen weiter im Stand an die Schnelleingabe der iPhone-App */
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); o.E.erZ = 1440; o.E.erG = 900; localStorage.setItem('takt.v1', JSON.stringify(o)); });
    await page.reload(); await page.waitForTimeout(400);
    await ruf('info', { app: '4.2', kalender: 'an', server: { t: 0, s: 0 } }); await ruf('termine', { recht: 'an', liste: LISTE, kals: KALS.slice(0, 3) });
    st = await letzter();
    gleich('Stand: gespeicherte Erinnerungen (1 Tag vorher, ganztägig am Vortag um 9 Uhr); der gewählte Kalender fehlt jetzt, vorbelegt wieder der von iOS', [st.erZ, st.erG, st.kal, st.kals.map(k => k.n)], [1440, 900, 'k3', ['Geburtstage', 'Privat']]);
    /* Erlaubnis entzogen: nichts mehr gemerkt, keine Termine mehr für den Server */
    await ruf('info', { app: '4.2', kalender: 'nein', server: { t: 0, s: 0 } });
    h = await heuteDoc();
    gleich('Erlaubnis für den Kalender entzogen: Merker leer, track-heute ohne Termine', [await page.evaluate(() => JSON.parse(localStorage.getItem('takt.termine')).liste.length), 'termine' in h], [0, false]);
    gleich('keine Fehler (Dienste)', fehler.concat(C.fehler), []);
    await browser.close();
  }

  /* ---------- E. Kraft je kg (v242; stand bis v309 in tests/pflichten.js) ---------- */
  /* Uhr: Mittwoch, 9.12.2026. Bank gleich stark (Einheiten 1.11., 20.11., 8.12. mit 100 × 5), Gewicht im Fenster bis 9.11. 80 kg (5.11.), bis 9.12. 78 kg (5.12.): 80 / 78 = +2,6 %.
     Dips (eigener Körper) ändern sich, zählen aber nicht. Die Zeilen dazu auf Heute (Woche, Monat) gibt es seit dem Ausbau des Umschalters nicht mehr; die Kachel im Gym bleibt. */
  {
    const daten = { S: { routines: [], running: null }, LY: {}, N: { folders: {}, tasks: {}, notes: {} }, W: { goal: null, goalFrom: null, entries: { '2026-11-05': 80, '2026-12-05': 78 } }, E: { kz: ['p', 'kjk'] },
      K: { ex: { b: { n: 'Bank' }, d: { n: 'Dips', bw: true } }, log: { '2026-11-01': { b: [[100, 5]] }, '2026-11-20': { b: [[100, 5]], d: [[0, 8]] }, '2026-12-08': { b: [[100, 5]], d: [[10, 10]] } }, meta: {}, plans: {} } };
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 10, 0), daten });
    await bereich(page, 'training'); await kurz(page);
    gleich('Gym: Kachel „Kraft je kg“', await page.evaluate(() => { const f = [...document.querySelectorAll('#v-training .fig')].find(x => x.textContent.indexOf('Kraft je kg') >= 0); return f ? f.querySelector('b').textContent : '(keine)'; }), '+2,6 %');
    p.ok('Erklärung nennt eine Übung (ohne Dips)', /über 1 Übung/.test(await page.evaluate(() => document.querySelector('#info-k-kjk').textContent)));
    gleich('keine Fehler (Kraft je kg)', fehler, []);
    await browser.close();
  }

  /* Start ohne Wahl ist Heute, auch mit umgestellter Leiste (v310): „Heute“ als Start wird ohne Feld gespeichert; bis v309 öffnete die App dann den ersten Reiter, obwohl
     Einstellungen → Bereiche „Heute“ als Start zeigte. Gegenfälle: ein gewählter Start gilt; ist Heute abgeschaltet, der erste eingeschaltete Bereich. */
  {
    const start = async E => { const d = beispiel(); d.E = E; const { browser, page, fehler } = await oeffnen({ url, daten: d }); await page.reload(); await page.waitForTimeout(300);
      const r = [await page.evaluate(() => (document.querySelector('.view:not([hidden])') || {}).id), fehler.length]; await browser.close(); return r; };
    gleich('Leiste Training, Heute, Gesundheit ohne gewählten Start: die App öffnet Heute', await start({ reihe: ['training', 'heute', 'gewicht'] }), ['v-heute', 0]);
    gleich('Gegenfall: gewählter Start Training gilt', await start({ reihe: ['training', 'heute', 'gewicht'], start: 'training' }), ['v-training', 0]);
    gleich('Gegenfall: Heute abgeschaltet → der erste eingeschaltete Bereich der Leiste', await start({ reihe: ['training', 'heute', 'gewicht'], weg: { heute: 1 } }), ['v-training', 0]);
  }

  /* Tipp auf Notiz, Ausgabe, Termin oder Kalender in Widget oder Kurzbefehl der installierten iPhone-App: Track. bleibt, wo es war, auch ein laufendes Training bleibt offen
     (v310; bis v309 schloss sich das Training und Heute kam nach vorn, ohne dass sich etwas öffnete). Gegenfall (eigener Start, damit er vom Fall davor nicht abhängt):
     „Gewicht“ öffnet weiter sein Blatt, das Training weicht und läuft weiter. */
  {
    const schnell = async liste => { const d = beispiel(), jetzt = Date.now();
      d.K = Object.assign({}, d.K, { ex: Object.assign({ zz1: { n: 'Bankdrücken' } }, (d.K || {}).ex), live: { plan: null, start: jetzt - 6e5, last: null, date: tag(0), items: [{ id: 'zz1', sets: [{ w: '60', r: '8', done: true }] }] } });
      const { browser, page, fehler } = await oeffnen({ url, daten: d, skript: huelle }); await page.reload(); await page.waitForTimeout(400);
      const offen = () => page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map(x => x.id).join(','));
      if (!/lsheet/.test(await offen())) { await bereich(page, 'training'); await page.click('#v-training [data-k="live"]'); await page.waitForTimeout(300); }
      const vor = await offen();
      for (const was of liste) await page.evaluate(w => window.TrackHuelle.neu(w), was);
      await page.waitForTimeout(400);
      const r = [vor, await offen(), !!(await gespeichert(page)).K.live, fehler.length]; await browser.close(); return r; };
    gleich('Schnelleingaben des Planers bei laufendem Training: das Training bleibt offen', await schnell(['notiz', 'ausgabe', 'termin', 'kalender', 'notizen']), ['lsheet', 'lsheet', true, 0]);
    gleich('Gegenfall: „Gewicht“ öffnet sein Blatt, das Training weicht und läuft weiter', await schnell(['gewicht']), ['lsheet', 'wsheet', true, 0]);
  }

  p.ende();
});
