// Schlafscore, Bilanz, Bedarf, Herzfrequenzabfall, größte Baustelle, Belastung, Stress (Auftrag 19.12., PLAN-BELASTUNG.md). Die Uhr steht fest: Mittwoch, 9.12.2026, 10:00.
// Werte von Hand gerechnet (siehe Kommentare). Am Stand davor (ALT=<ordner mit index.html>) rot.
const { oeffnen, text, bereich, gespeichert, pruefer, lauf } = require('./lib');

const url = process.env.ALT ? 'file://' + require('path').resolve(process.env.ALT, 'index.html') : undefined;
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const MI = new Date(2026, 11, 9, 10, 0), TK = '2026-12-09';
const pad = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
/* 21 Nächte bis heute, alle ab 23:30. Gewöhnlich: 420 min geschlafen (REM 84, Kern 252, Tief 84), 20 wach, Ende 06:50 (Spanne 440).
   Die letzten drei (7., 8., 9.12.) kurz: 330 min (REM 66, Kern 198, Tief 66), 20 wach, Ende 05:20 (Spanne 350). Tagespuls am 8.12. 70, Puls im Schlaf heute 56. */
function naechte() {
  const kp = {};
  for (let i = 20; i >= 0; i--) {
    const t = new Date(2026, 11, 9 - i), kurz = i <= 2, a = new Date(2026, 11, 8 - i, 23, 30).getTime(), b = a + (kurz ? 350 : 440) * 6e4;
    kp[key(t)] = kurz ? { sl: 330, na: a, nb: b, pw: 20, pr: 66, pk: 198, pt: 66, nh: 56, nv: 50 } : { sl: 420, na: a, nb: b, pw: 20, pr: 84, pk: 252, pt: 84, nh: 54, nv: 50 };
  }
  kp['2026-12-08'].ht = 70;
  return kp;
}
const daten = kp => ({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: {} }, T: { runs: {}, hk: {}, vo: {}, kp } });
const kachel = (page, k) => text(page, '#v-gewicht .gwk[data-v="' + k + '"] b');

lauf(async () => {
  const p = pruefer('Schlaf, Belastung, Stress'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));

  /* 1. Schlaf: Bilanz, Bedarf, Herzfrequenzabfall, Score, Baustelle */
  {
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, daten: daten(naechte()) });
    await bereich(page, 'gewicht');
    const b = await page.$('#v-gewicht [data-g="sub"][data-v="nacht"]'); if (b) { await b.click(); await page.waitForTimeout(100); }
    /* v335 (seine Freigabe 23.12.): Bedarf 8 Std, denn 420 min je Nacht sind Mangel (mehr als 30 min unter 8 Std) und zählen nicht für den eigenen Bedarf.
       Bilanz: 7 Nächte, vier mit 420 (−60), drei mit 330 (−150) = −690 = −11:30 (bis v334 Bedarf 7:00: −4:30) */
    gleich('Schlafbilanz −11:30 Std gegen 8 Std Bedarf', await kachel(page, 'bil'), '−11:30Std');
    /* Bedarf heute: 480 + ein Viertel der Schuld, höchstens 60 = 540 */
    gleich('Schlafbedarf 9:00 Std (8:00 + höchstens 1 Std)', await kachel(page, 'bedarf'), '9:00Std');
    gleich('… mit Schlafenszeit für heute Abend', /^einschlafen \d\d:\d\d$/.test(await text(page, '#v-gewicht .gwk[data-v="bedarf"] .gw-s')), true);
    /* Herzfrequenzabfall: (70 − 56) ÷ 70 = 20 % */
    gleich('Herzfrequenzabfall 20 % (Tagespuls 70 am Tag davor, 56 im Schlaf)', await kachel(page, 'hfa'), '20%');
    /* Score v335 = 100 minus Abzüge: Dauer 330 ÷ 480 = 31,25 % fehlen · 2 = 62,5 → 63; wach 20 min → (20 − 10) ÷ 30 · 20 = 6,7 → 7;
       Rhythmus: Einschlafen gleich, Aufwachen 05:20 gegen Ø 06:24 der 7 Nächte davor (64 min) → Ø 32 → (32 − 24) ÷ 48 · 20 = 3,3 → 3. 100 − 73 = 27 (bis v334 84, „gut“) */
    gleich('Schlafscore 27, schwach: 5:30 Std können nicht „gut“ sein', [await text(page, '#v-gewicht .sb-breit .sb-bz b'), await text(page, '#v-gewicht .sb-breit .gw-s')], ['27', 'schwach']);
    /* Der Satz zur Nacht nennt die Ursache (über eine Stunde früher wach) mit Uhrzeit: 23:30 − 2:30 = 21:00. Hebel aus 21 Nächten: 18 · 60 + 3 · 150 = 1530 ÷ 21 = 73 min;
       ins Bett: Aufwachen werktags in 28 Tagen Ø (12 · 6:50 + 3 · 5:20) ÷ 15 = 6:32, minus 540 ÷ 0,948 (14 Nächte, elf mit 95 %, drei mit 94 %) = 570 min → 21:02 */
    gleich('Zwei Sätze: diese Nacht mit Uhrzeit, Hebel der 30 Tage; Teil Dauer hervorgehoben', [await text(page, '#v-gewicht .sb-satz'), await text(page, '#v-gewicht .sb-t.an > span')],
      ['Diese Nacht 1:04 Std früher wach als sonst. Für 8:00 Std hättest du um 21:00 einschlafen müssen. | 30 Tage Zu wenig Schlaf. Im Schnitt fehlen 1:13 Std je Nacht. Heute um 21:02 einschlafen.', 'Dauer']);
    /* Gegenfall: ohne Tagespuls kein Herzfrequenzabfall; der Score bleibt gleich, seit v335 zählt der Abfall nicht mehr */
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); delete o.T.kp['2026-12-08'].ht; localStorage.setItem('takt.v1', JSON.stringify(o)); });
    await page.reload(); await page.waitForTimeout(300); await bereich(page, 'gewicht');
    { const b2 = await page.$('#v-gewicht [data-g="sub"][data-v="nacht"]'); if (b2) { await b2.click(); await page.waitForTimeout(100); } }
    gleich('ohne Tagespuls: keine Kachel Herzfrequenzabfall, Score unverändert 27', [!!(await page.$('#v-gewicht .gwk[data-v="hfa"]')), await text(page, '#v-gewicht .sb-breit .sb-bz b')], [false, '27']);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 1b. Drei Textfehler, Audit 20./21.12. (Funde T1a-5, T1a-6, T1a-10). 21 gute Nächte (420 von 440 min, Tief und REM je 20 %, 20 min wach), Tagespuls jeden Tag 64, Puls im Schlaf 66:
         Herzfrequenzabfall (64 − 66) ÷ 64 = −3,1 % → einzige Baustelle. Der Satz sagte „Nur Ø -3 % unter deinem Tagespuls“; richtig: nachts Ø 3 % über dem Tagespuls.
         Kachel: Tagespuls 60, Puls im Schlaf 60,2 → −0,3 % → gerundet „0 %“, nicht „−0 %“. Gegenfall: −3,1 % bleibt „−3 %“, +10 % bleibt „10 %“ (Prüfung 1).
         Blatt HRV: der Schnitt aus den 20 Nächten davor heißt „Ø 20 Nächte“, nicht „Ø 30 Nächte“. */
  {
    const gut = (ht, nh) => { const kp = {}; for (let i = 20; i >= 0; i--) { const t = new Date(2026, 11, 9 - i), a = new Date(2026, 11, 8 - i, 23, 30).getTime(); kp[key(t)] = { sl: 420, na: a, nb: a + 440 * 6e4, pw: 20, pr: 84, pk: 252, pt: 84, nh, nv: 50, ht }; } return kp; };
    const seite = async kp => { const o = await oeffnen({ url, uhr: MI, daten: daten(kp) }); await bereich(o.page, 'gewicht'); const b = await o.page.$('#v-gewicht [data-g="sub"][data-v="nacht"]'); if (b) { await b.click(); await o.page.waitForTimeout(100); } return o; };
    let o = await seite(gut(64, 66));
    /* v335: Der Abfall gibt keine Punkte und keinen Satz mehr, die Kachel bleibt. Satz der Nacht: 60 min fehlen = 12,5 % · 2 = 25 Punkte, 23:30 − 1:00 = 22:30; heute 6:50 − 540 ÷ 0,95 = 21:22 */
    gleich('Puls nachts über dem Tagespuls: Kachel „−3 %“, der Satz spricht vom Schlaf', [await text(o.page, '#v-gewicht .sb-satz'), await kachel(o.page, 'hfa')], ['Diese Nacht Um 22:30 statt 23:30 einschlafen: +25 Punkte. | 30 Tage Zu wenig Schlaf. Im Schnitt fehlen 1:00 Std je Nacht. Heute um 21:22 einschlafen.', '−3%']);
    const sub = await o.page.$('#v-gewicht [data-g="sub"][data-v="erholung"]'); if (sub) { await sub.click(); await o.page.waitForTimeout(100); }
    await o.page.click('#v-gewicht .gwk[data-v="nv"]'); await o.page.waitForTimeout(250);
    const t = await text(o.page, '#ng-body');
    gleich('Blatt HRV: Schnitt aus 20 Nächten heißt „Ø 20 Nächte“', [/Ø 20 Nächte/.test(t), /Ø 30 Nächte/.test(t), o.fehler], [true, false, []]);
    await o.browser.close();
    const kp = gut(60, 60.2); o = await seite(kp);
    gleich('Herzfrequenzabfall −0,3 % steht als „0 %“ da', [await kachel(o.page, 'hfa'), o.fehler], ['0%', []]);
    await o.browser.close();
  }
  /* 2. Belastung: 30 min bei 140–145 (Mitte 142,5), Ruhepuls 50, ohne Geburtstag Pulsmax 190 → x = 0,661, je Minute 0,661 · 0,64 · e^(1,92 · 0,661) = 1,504, TRIMP 45,1,
        Belastung 100 · (1 − e^(−45,1 / 110)) = 34 %. Gespeichert bleiben hh, ka, kb, ht; Unsinn fällt weg. */
  {
    const kp = naechte(); kp[TK] = Object.assign(kp[TK], { rp: 50, hh: Array.from({ length: 21 }, (_, i) => i === 20 ? 30 : 0), ka: 512.4, kb: 1800, ht: 71.26 });
    kp['2026-12-01'].hh = 'kaputt'; kp['2026-12-01'].ka = -5;
    kp['2026-12-02'].sm = [1500, 0, 0]; kp['2026-12-03'].sm = [1501, 0, 0];   // Audit T1b-12: 25-Stunden-Tag (1500 min) bleibt, mehr ist Unsinn
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, skript: huelle, daten: daten(kp) });
    const st = (await gespeichert(page)).T.kp;
    gleich('gespeichert: Pulsstufen, Energie, Tagespuls (gerundet); Unsinn fällt weg', [st[TK].hh.length, st[TK].hh[20], st[TK].ka, st[TK].kb, st[TK].ht, 'hh' in st['2026-12-01'], 'ka' in st['2026-12-01']], [21, 30, 512, 1800, 71.3, false, false]);
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="belastung"]'); await page.waitForTimeout(150);
    gleich('Minuten je Stufe: 1500 (Tag mit 25 Stunden) bleibt beim Laden, 1501 fällt weg', [st['2026-12-02'].sm, 'sm' in st['2026-12-03']], [[1500, 0, 0], false]);
    gleich('Belastung heute 34 %, Ziel erst ab 7 Tagen mit Werten', [await text(page, '#v-gewicht .bl-hero .num'), await text(page, '#v-gewicht .bl-hero .sub')], ['34', 'Ziel ab 7 Tagen mit Werten']);
    gleich('Gesamtenergie 2.312 kcal (aktiv + Ruhe), Tagespuls 71', [await text(page, '#v-gewicht .gwk[data-v="en"] b'), await text(page, '#v-gewicht .gwk[data-v="ht"] b')], ['2.312kcal', '71/min']);
    await bereich(page, 'heute');
    gleich('Heute: Bogen Belastung mit 34 % neben Erholung und Schlaf', await page.$$eval('#v-heute .tr-k', l => l.map(k => k.dataset.v + ' ' + k.querySelector('b').textContent)).then(l => l.filter(x => /^belastung/.test(x))), ['belastung 34%']);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 2a. Belastung für Frauen, Audit 20./21.12. (Funde T8-1, T1b-9): Banister rechnet mit zwei Faktoren je Geschlecht, Männer 0,64 · e^(1,92 x), Frauen 0,86 · e^(1,67 x)
         (Shaw 2020, Front. Physiol. 11:480: „A = 0.64 for men and 0.86 for women, B = 1.92 for men and 1.67 for women“). Bis v320 wechselte nur der Exponent.
         Daten wie in 2 (30 min bei 140–145, Ruhepuls 50, Pulsmax 190 → x = 0,6607): je Minute 0,6607 · 0,86 · e^(1,67 · 0,6607) = 0,5682 · 3,0144 = 1,7128,
         TRIMP 51,38, Belastung 100 · (1 − e^(−51,38/110)) = 37,3 → 37 % (v320: 0,64 → TRIMP 38,24 → 29 %). Gegenfall Mann: 34 % wie in 2. */
  {
    const zeig = async sex => { const kp = naechte(); kp[TK] = Object.assign(kp[TK], { rp: 50, hh: Array.from({ length: 21 }, (_, i) => i === 20 ? 30 : 0) });
      const { browser, page, fehler } = await oeffnen({ url, uhr: MI, skript: huelle, daten: Object.assign(daten(kp), { E: { sex } }) });
      await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="belastung"]'); await page.waitForTimeout(150);
      const r = [await text(page, '#v-gewicht .bl-hero .num'), fehler.length]; await browser.close(); return r; };
    gleich('Belastung Frau: 0,86 · e^(1,67 x) → 37 %', await zeig('w'), ['37', 0]);
    gleich('Gegenfall Mann: 0,64 · e^(1,92 x) → 34 %', await zeig('m'), ['34', 0]);
  }
  /* 2b. Belastung von heute, Audit 20./21.12. (Fund T1b-1): Der neuere Stand gilt, nicht der mit mehr Minuten. Die iPhone-App zählt in hh jede Minute mit Messung, auch die Nacht
         (ios/App/Gesundheit.swift), der Live-Stand der Seite nur die wache Zeit: Am Vormittag hatte der gespeicherte Stand deshalb immer mehr Minuten und die Belastung blieb stehen.
         Gespeichert von heute früh: 115 min Nacht bei 50–55, 10 min wach bei 60–65 → TRIMP 0. Danach live (Aufwachen 05:20): 09:00, 09:05, 09:20 Puls 142, 09:21 Puls 60:
         Stufe 140–145 = 5 + 10 (höchstens 10 statt 15) + 1 = 16 min, je Minute 1,504 (wie in 2) → TRIMP 24,06 → 100 · (1 − e^(−24,06/110)) = 19,6 → 20 %. Am Stand v320: 0 %.
         Gegenfall 1: Liefert die iPhone-App danach einen neueren Tag (dazu 30 min bei 140–145 → 34 % wie in 2) und der Live-Stand ist über 30 s alt, gilt der gespeicherte.
         Gegenfall 2: Kommt danach wieder eine Live-Messung (09:30 Puls 142: 09:21 → 9 min bei 60–65, 09:30 → 1 min; 17 min → TRIMP 25,56 → 20,7 → 21 %), gilt wieder live. */
  {
    const kp = naechte(); kp[TK] = Object.assign(kp[TK], { rp: 50, hh: [0, 0, 115, 0, 10] });
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, skript: huelle, daten: daten(kp) });
    const U = (h, m) => new Date(2026, 11, 9, h, m).getTime(), zahl = async () => { await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="belastung"]'); await page.waitForTimeout(150); return text(page, '#v-gewicht .bl-hero .num'); };
    gleich('vor der ersten Live-Antwort: gespeicherter Stand (0 %)', await zahl(), '0');
    await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stress', hr, hz: [], hv: [], st: [] }), [[U(9, 0), 142], [U(9, 5), 142], [U(9, 20), 142], [U(9, 21), 60]]); await page.waitForTimeout(150);
    gleich('Belastung heute aus den Live-Messungen (20 %), obwohl der gespeicherte Stand mehr Minuten hat', await zahl(), '20');
    await bereich(page, 'training'); await page.clock.runFor(40e3);   // Live-Stand wird älter als 30 s (auf Training fragt die Seite nicht nach)
    await page.evaluate(d => window.TrackHuelle.form({ kp: [{ d, rp: 50, hh: [0, 0, 115, 0, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30] }] }), TK); await page.waitForTimeout(100);
    gleich('Gegenfall: die iPhone-App liefert den Tag neu und der Live-Stand ist alt → gespeichert gilt (34 %)', await zahl(), '34');
    await page.clock.runFor(6e3); await page.waitForTimeout(50);
    await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stressN', hr, hz: [], hv: [], st: [] }), [[U(9, 30), 142]]); await page.waitForTimeout(150);
    gleich('Gegenfall: danach eine neue Live-Messung → wieder live (21 %)', await text(page, '#v-gewicht .bl-hero .num'), '21');
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 3. Stress: Pulsmessungen von heute über die Nachricht nacht (Kennung stress), je Viertelstunde (Puls − Ruhepuls der Nacht) ÷ (Pulsmax − Ruhepuls), Stufen wie Bevel;
        der Tag wird gespeichert (sz, sm) und übersteht das Neuladen */
  {
    const kp = naechte(); kp[TK].nq = 50;
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelle, daten: daten(kp) });
    const a = new Date(2026, 11, 9, 8, 0).getTime();
    /* 8:00–9:00 Puls 60: (60 − 50) ÷ 140 = 0,071 → (0,071 − 0,03) ÷ 0,45 = 9 (gering); 9:00–10:00 Puls 95: 0,321 → 65 (mittel); 10:00–11:00 Puls 130: 0,571 → Bewegung, fällt weg */
    await page.evaluate(a => { const hr = []; for (let t = a; t < a + 3 * 36e5; t += 3e5) hr.push([t, t < a + 36e5 ? 60 : t < a + 72e5 ? 95 : 130]); window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }); }, a);
    await page.waitForTimeout(150);
    const sz = (await gespeichert(page)).T.kp[TK];
    gleich('Tag gespeichert: Ø 37, wach 37, im Schlaf keiner, höchster 65, niedrigster 9; Minuten gering 60, mittel 60, hoch 0', [sz.sz, sz.sm], [[37, 37, null, 65, 9], [60, 60, 0]]);
    await bereich(page, 'heute');
    /* sein Wort 19.12. abends: Vitalwerte einzeln verschiebbar, eigene Schlüssel (Prüfer 19.12.: vorher alle „gw-undefined“) */
    gleich('Vitalwerte: je Kachel ein eigener Block', await page.$$eval('#v-heute .vw .gwk', l => l.map(b => b.dataset.blk)), ['vw-nq', 'vw-nv', 'vw-sl']);
    gleich('Heute: Karte Stress mit 65 mittel, höchster 65, niedrigster 9, Ø 37', [await text(page, '#v-heute .st-card .st-z b'), await text(page, '#v-heute .st-card .st-z span'), await page.$$eval('#v-heute .st-card .st-zl b', l => l.map(b => b.textContent))], ['65', 'mittel', ['65', '9', '37']]);
    await page.click('#v-heute .st-card'); await page.waitForTimeout(300);
    gleich('Blatt Stress: Bogen mit 65, Zeit je Stufe 0 % hoch, 50 % mittel, 50 % gering', [await text(page, '#an-title'), await text(page, '#an-body .st-bogen b'), await page.$$eval('#an-body .st-zz b', l => l.map(b => b.textContent))], ['Stress', '65', ['0%', '50%', '50%']]);
    /* Prüfer 19.12.: Ein Kommentar verschluckte die halbe Zeile (letzter Puls, Satz fehlten, alles stand in einem Raster); die Karte auf der Seite Belastung tat nichts */
    gleich('Blatt Stress: letzter Puls, Satz, Linie des Tages und Zeit je Stufe untereinander (nicht im Raster der Kacheln)', await page.evaluate(() => { const f = document.querySelector('#an-body .figs');
      return [!!f && /Letzter Puls · 10:55/.test(f.textContent), !!document.querySelector('#an-body > .st-satz'), !!document.querySelector('#an-body > .st-tag'), !!document.querySelector('#an-body > .st-zeit')]; }), [true, true, true, true]);
    await page.evaluate(() => document.querySelector('#ansheet').close()); await page.waitForTimeout(100);
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="belastung"]'); await page.waitForTimeout(150);
    await page.click('#v-gewicht .st-card'); await page.waitForTimeout(300);
    gleich('Seite Belastung: Tipp auf die Karte Stress öffnet das Blatt', [await page.evaluate(() => document.querySelector('#ansheet').open), await text(page, '#an-title')], [true, 'Stress']);
    await page.evaluate(() => document.querySelector('#ansheet').close());
    await page.reload(); await page.waitForTimeout(300);
    gleich('nach dem Neuladen: der Tag bleibt gespeichert', (await gespeichert(page)).T.kp[TK].sz, [37, 37, null, 65, 9]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 4. Schlafbedarf (v335; sein Einwand 23.12.: „wenn ich 30 Tage 6 Std schlafe, aber Mangel habe, ist das ja nicht mein echter Schlafbedarf“): 8 Std für alle, angepasst nur aus
        ausgeruhten freien Nächten: Aufwachen Sa oder So, und in den vier Nächten davor (ab drei) fehlten im Schnitt höchstens 30 min zu 8 Std; ab sechs solchen Nächten ihr Median.
        Bis v334 der Schnitt der Woche (5 × Werktag + 2 × frei) ÷ 7 samt Nächten mit Wecker. */
  {
    const woche = (ab, w = 390, f = 540, n = 20) => { const kp = {}; for (let i = n; i >= 0; i--) { const t = new Date(2026, 11, 9 - i); if (key(t) < ab) continue; const frei = [0, 6].indexOf(t.getDay()) >= 0, m = frei ? f : w, a = new Date(2026, 11, 8 - i, 23, 0).getTime();
      kp[key(t)] = { sl: m, na: a, nb: a + (m + 20) * 6e4, pw: 20, pr: m / 5, pk: m * 3 / 5, pt: m / 5, nh: 54, nv: 50 }; } return kp; };
    const zeig = async (...a) => { const { browser, page, fehler } = await oeffnen({ url, uhr: MI, daten: daten(woche(...a)) }); await bereich(page, 'gewicht');
      const b = await page.$('#v-gewicht [data-g="sub"][data-v="nacht"]'); if (b) { await b.click(); await page.waitForTimeout(100); }
      const r = [await kachel(page, 'bil'), await kachel(page, 'bedarf')]; await page.click('#v-gewicht .gwk[data-v="bedarf"]'); await page.waitForTimeout(300);
      r.push(await page.$$eval('#sl-body .sl-bz', l => l.slice(0, 1).map(z => z.querySelector('b').textContent + ' ' + z.querySelector('small').textContent)[0])); r.push(fehler.length);
      /* Durchgang 20.12.: Die große Zahl stand ohne Luft auf der Karte (0 px); jetzt 12 wie in allen anderen Ebenen des Blatts (Regel v287, `.sl-hero + .card`) */
      r.push(await page.$eval('#sl-body > .hero', h => Math.round(h.nextElementSibling.getBoundingClientRect().top - h.getBoundingClientRect().bottom))); await browser.close(); return r; };
    /* Werktags 6:30, am Wochenende 9:00 nachgeholt: kein Bedarf ablesbar → 8:00 (bis v334 7:13). Bilanz 5 · (390 − 480) + 2 · 60 = −330 = −5:30; heute 480 + 60 */
    gleich('Werktags zu kurz, am Wochenende nachgeholt: Bedarf bleibt 8:00, Bilanz −5:30, heute 9:00; im Blatt 12 Luft unter der großen Zahl', await zeig('2026-11-01'), ['−5:30Std', '9:00Std', '8:00 Richtwert für Erwachsene', 0, 12]);
    /* Sein Beispiel: 30 Nächte mit 6:00 → 8:00 (bis v334 7:00). Bilanz 7 · −120 = −14:00 */
    gleich('30 Nächte mit 6 Std: der Mangel wird nie zum Bedarf (8:00), Bilanz −14:00', await zeig('2026-11-01', 360, 360, 30), ['−14:00Std', '9:00Std', '8:00 Richtwert für Erwachsene', 0, 12]);
    /* Ausgeruht: 27 Nächte ab 13.11., werktags 465, frei 495. Es zählen 21., 22., 28., 29.11., 5., 6.12. (der 14. und 15.11. haben keine drei Nächte davor) = sechs → 495 = 8:15.
       Bilanz 5 · (465 − 495) + 0 = −150 = −2:30; heute 495 + 37,5 → 533 = 8:53. Bis v334 (5 · 465 + 2 · 495) ÷ 7 = 7:54 */
    gleich('Ausgeruhte freie Nächte bestimmen den Bedarf: 8:15 ab sechs solchen Nächten', await zeig('2026-11-01', 465, 495, 26), ['−2:30Std', '8:53Std', '8:15 aus deinen ausgeruhten freien Nächten', 0, 12]);
    /* Gegenfall: dieselben Nächte erst ab 20.11.: vier zählen → Richtwert. Bilanz 5 · −15 + 2 · 15 = −45; heute 480 + 11,25 → 491 = 8:11 */
    gleich('Gegenfall: erst vier solche Nächte → Richtwert 8:00', await zeig('2026-11-20', 465, 495, 26), ['−0:45Std', '8:11Std', '8:00 Richtwert für Erwachsene', 0, 12]);

    /* 4b. Seine Wahl 2A (20.12.): Bedarf selbst festlegen über die Zeile „Dein Bedarf“ im Blatt (E.slb in Minuten, 6–10 Std in Schritten von 15 min; fehlt = aus den Nächten).
           Dieselben Nächte (Richtwert 8:00). Festgelegt 7:30: Bilanz 5 · (390 − 450) + 2 · 60 = −180 = −3:00, Bedarf heute 450 + 180 ÷ 4 = 495 = 8:15.
           Ganzer Weg: wählen, gespeichert, neu laden, sichern, getrennt einlesen; zurück auf „Aus deinen Nächten“ = wie vorher. Gegenfall: ein unbrauchbarer Wert (7:07) fällt beim Laden weg. */
    {
      const fs = require('fs'), os = require('os'), path = require('path'), { einstellungen } = require('./lib');
      const { browser, page, fehler } = await oeffnen({ url, uhr: MI, daten: daten(woche('2026-11-01')) });
      const nacht = async pg => { await bereich(pg, 'gewicht'); const b = await pg.$('#v-gewicht [data-g="sub"][data-v="nacht"]'); if (b) { await b.click(); await pg.waitForTimeout(100); } };
      const blatt = async pg => { await pg.click('#v-gewicht .gwk[data-v="bedarf"]'); await pg.waitForTimeout(300);
        return pg.$eval('#sl-body .sl-bz', z => z.querySelector('b').textContent + ' ' + z.querySelector('small').textContent); };
      const zu = pg => pg.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
      await nacht(page);
      gleich('vorher: Richtwert', await blatt(page), '8:00 Richtwert für Erwachsene');
      p.ok('die Zeile „Dein Bedarf“ ist ein Knopf und mindestens 44 hoch', await page.$eval('#sl-body .sl-bz', z => z.tagName === 'BUTTON' && z.getBoundingClientRect().height >= 44).catch(() => false));
      await page.click('#sl-body [data-slb]').catch(() => {}); await page.waitForTimeout(250);
      gleich('Tipp öffnet „Zahl wählen“: zuerst „Aus deinen Nächten“ (gewählt), dann 6:00 bis 10:00 in Schritten von 15 min',
        await page.evaluate(() => { const l = [...document.querySelectorAll('#z-list button')]; return document.querySelector('#zsheet').open ? [l.length, l[0].textContent, l[0].getAttribute('aria-pressed'), l[1].textContent, l[l.length - 1].textContent] : null; }),
        [18, 'Aus deinen Nächten', 'true', '6:00 Std', '10:00 Std']);
      await page.click('#z-list [data-zv="450"]').catch(() => {}); await page.waitForTimeout(250);
      gleich('7:30 gewählt: gespeichert, im Blatt „selbst festgelegt“', [(await gespeichert(page)).E.slb, await page.$eval('#sl-body .sl-bz', z => z.querySelector('b').textContent + ' ' + z.querySelector('small').textContent).catch(() => null)], [450, '7:30 selbst festgelegt']);
      await zu(page);
      gleich('Seite: Bilanz −3:00, Bedarf heute 8:15', [await kachel(page, 'bil'), await kachel(page, 'bedarf')], ['−3:00Std', '8:15Std']);
      await page.reload(); await page.waitForTimeout(300); await nacht(page);
      gleich('nach dem Neuladen unverändert', [(await gespeichert(page)).E.slb, await kachel(page, 'bedarf')], [450, '8:15Std']);
      await einstellungen(page);
      const laden = page.waitForEvent('download'); await page.click('#esheet .act[data-h="export"]');
      const datei = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'track-')), 'sicherung.json'); await (await laden).saveAs(datei);
      gleich('Sicherung trägt den Bedarf', JSON.parse(fs.readFileSync(datei, 'utf8')).E.slb, 450);
      const B = await oeffnen({ url, uhr: MI }); await B.page.setInputFiles('#bk-file', datei); await B.page.waitForTimeout(500);
      gleich('getrennt eingelesen: Bedarf kommt mit', (await gespeichert(B.page)).E.slb, 450); await B.browser.close();
      await zu(page); await nacht(page); await blatt(page);
      await page.click('#sl-body [data-slb]').catch(() => {}); await page.click('#z-list [data-zv="0"]').catch(() => {}); await page.waitForTimeout(250); await zu(page);
      gleich('zurück auf „Aus deinen Nächten“: kein Wert gespeichert, Bedarf heute wieder 9:00', [(await gespeichert(page)).E.slb === undefined || (await gespeichert(page)).E.slb === null, await kachel(page, 'bedarf')], [true, '9:00Std']);
      gleich('keine Fehler', fehler, []);
      await browser.close();
      const d = daten(woche('2026-11-01')); d.E = { slb: 427 };
      const C = await oeffnen({ url, uhr: MI, daten: d }); await nacht(C.page);
      gleich('Gegenfall: unbrauchbarer Wert (7:07) fällt beim Laden weg, Bedarf heute aus den Nächten', await kachel(C.page, 'bedarf'), '9:00Std'); await C.browser.close();
    }
  }

  /* 4b. Schlafenszeit „Heute Nacht“ nach dem richtigen Morgen, Audit 20./21.12. (Fund T1a-1). 28 Nächte (8.11. bis Sa 5.12.), alle 420 min geschlafen in 440 min Spanne
         (Effizienz 420 ÷ 440 = 95 %): werktags Aufwachen 06:30, am Wochenende (Sa, So) 08:30. Seit v335 Bedarf 480, Bilanz −7:00, heute 540, also ins Bett = Aufwachen − 540 ÷ 0,95 (568 min; bis v334 442).
         Sonntag 6.12., 20:00, die Nacht zum Sonntag fehlt (Uhr nicht getragen): Heute Nacht endet am Montag → werktags 06:30 − 9:28 = 21:02.
         Am Stand v320 nahm die App den Morgen nach der letzten vorhandenen Nacht (Sonntag): „am Wochenende Ø 08:30“, ins Bett 23:02, zwei Stunden zu spät; so auch am Server.
         Gegenfall 1: Sonntag 00:30, noch nicht geschlafen: die kommende Nacht endet heute, am Sonntag → Wochenende, 23:02 (wie bisher). Sonntag 09:30: schon wach, also Montag → 21:02.
         Gegenfall 2: mit der Nacht zum Sonntag (bis 08:30), Sonntag 20:00 → werktags 21:02 (wie bisher). */
  {
    const naechte4 = bis => { const kp = {}; for (let t = new Date(2026, 10, 8); key(t) <= bis; t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) { const frei = [0, 6].indexOf(t.getDay()) >= 0, b = new Date(t.getFullYear(), t.getMonth(), t.getDate(), frei ? 8 : 6, 30).getTime();
      kp[key(t)] = { sl: 420, na: b - 440 * 6e4, nb: b, pw: 20, pr: 84, pk: 252, pt: 84, nh: 54, nv: 50 }; } return kp; };
    const zeig = async (bis, uhr) => { const { browser, page, fehler } = await oeffnen({ url, uhr, skript: huelle, daten: daten(naechte4(bis)) }); await bereich(page, 'gewicht');
      const b = await page.$('#v-gewicht [data-g="sub"][data-v="nacht"]'); if (b) { await b.click(); await page.waitForTimeout(100); }
      await page.click('#v-gewicht .gwk[data-v="bedarf"]'); await page.waitForTimeout(300);
      const r = [await text(page, '#sl-body .sl-hero .date'), await text(page, '#sl-body .sl-hero .sub')];
      await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); window.TrackHuelle.info({ app: '4.4', health: 'an', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 200, doc: { name: 'lernuhr-heute', geaendert: 1, inhalt: { tag: '2026-12-06' } } }); window.TrackHuelle.hochladen(); }); await page.waitForTimeout(300);
      r.push(await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(), o = m && JSON.parse(m.docs['track-heute'] || 'null'); return o && o.koerper && o.koerper.schlaf ? o.koerper.schlaf.ins_bett : null; }), fehler.length);
      await browser.close(); return r; };
    gleich('Sonntagabend ohne die Nacht von heute: Heute Nacht endet am Montag → werktags, ins Bett 21:02 (Blatt und Server)', await zeig('2026-12-05', new Date(2026, 11, 6, 20, 0)), ['Heute Nacht', 'einschlafen um 21:02 · Aufwachen werktags Ø 06:30', '21:02', 0]);
    gleich('Gegenfall: Sonntag 00:30, noch nicht geschlafen → Aufwachen am Sonntag (Wochenende), ins Bett 23:02', await zeig('2026-12-05', new Date(2026, 11, 6, 0, 30)), /* seit der Nacht 23./24.12.: eine vergangene Schlafenszeit heißt „jetzt schlafen“ */ ['Heute Nacht', 'am besten jetzt schlafen · Aufwachen am Wochenende Ø 08:30', '23:02', 0]);
    /* Zweiter Durchgang (zweit1-1): Bis 12 Uhr galt noch der Morgen von heute; um 09:30 ist er aber schon wach, die kommende Nacht endet am Montag. Grenze jetzt 5 Uhr. */
    gleich('Sonntag 09:30 ohne die Nacht von heute: kommende Nacht endet am Montag → werktags, ins Bett 21:02', await zeig('2026-12-05', new Date(2026, 11, 6, 9, 30)), ['Heute Nacht', 'einschlafen um 21:02 · Aufwachen werktags Ø 06:30', '21:02', 0]);
    gleich('Gegenfall: mit der Nacht zum Sonntag, Sonntagabend → werktags, ins Bett 21:02', await zeig('2026-12-06', new Date(2026, 11, 6, 20, 0)), ['Heute Nacht', 'einschlafen um 21:02 · Aufwachen werktags Ø 06:30', '21:02', 0]);
  }
  /* 5. Stress ohne Bewegung, Training und die Erholung danach (v310, Scheibe 7). Ruhepuls der Nacht 50, Pulsmax 190 (ohne Geburtstag), eine Messung alle 5 Minuten, jetzt 13:00.
        8:00–9:00 Puls 60 → 9 (vier Viertelstunden). 9:00–9:30 Puls 130 (57 % der Reserve): belastet, zwei Viertelstunden in Folge = 60 min Erholung danach:
        9:30–10:30 Puls 95 zählt nicht. 10:30–11:00 Puls 95 → 65 (zwei). 11:00–11:15: eine von drei Messungen 130 (ein Drittel, ab einem Fünftel belastet): fällt ganz weg,
        danach 30 min Erholung (11:15–11:45, Puls 95) auch. 11:45–12:00 Puls 74 → (24 ÷ 140 − 0,03) ÷ 0,45 = 31.
        Gezählt: 9, 9, 9, 9, 65, 65, 31 → Ø 197 ÷ 7 = 28; höchster 65, niedrigster 9; gering 5 × 15 = 75 min, mittel 30, hoch 0.
        Bis v309 fielen nur die einzelnen Messungen über 45 % weg: Die Erholung nach der Belastung zählte als Stress (Ø 47). */
  {
    const kp = naechte(); kp[TK].nq = 50;
    const puls = t => { const m = (t - new Date(2026, 11, 9, 8, 0).getTime()) / 6e4; return m < 60 ? 60 : m < 90 ? 130 : m < 180 ? 95 : m === 185 ? 130 : m < 225 ? 95 : 74; };
    const reihe = () => { const a = new Date(2026, 11, 9, 8, 0).getTime(), hr = []; for (let t = a; t < a + 4 * 36e5; t += 3e5) hr.push([t, 0]); return hr; };
    {
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 13, 0), skript: huelle, daten: daten(kp) });
      const hr = reihe().map(q => [q[0], puls(q[0])]);
      await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }), hr); await page.waitForTimeout(150);
      const sz = (await gespeichert(page)).T.kp[TK];
      gleich('Belastung und die Erholung danach zählen nicht als Stress: Ø 28, höchster 65, niedrigster 9; gering 75 min, mittel 30', [sz.sz, sz.sm], [[28, 28, null, 65, 9], [75, 30, 0]]);
      gleich('keine Fehler', fehler, []);
      await browser.close();
    }
    /* Krafttraining 10:00–11:00 (gespeicherte Zeiten K.meta[Tag].zt), Puls darin 95 (32 % der Reserve, unter der Schwelle für Bewegung), sonst 60, auch 11:00–12:00 (Erholung, 60 min).
       Gezählt: 8:00–10:00 und 12:00–12:30 mit 60 → alle 9. Bis v309 zählte das Training als „mittel“ (sein Bild 19.12.: 81 „hoch“ mitten im Training). */
    const a8 = new Date(2026, 11, 9, 8, 0).getTime(), gym = []; for (let t = a8; t < a8 + 4.5 * 36e5; t += 3e5) gym.push([t, t >= a8 + 2 * 36e5 && t < a8 + 3 * 36e5 ? 95 : 60]);
    const mitK = zt => Object.assign(daten(kp), { K: { ex: { a: { n: 'Bankdrücken' } }, log: { [TK]: { a: [[60, 8]] } }, plans: {}, meta: { [TK]: Object.assign({ dur: 3600, plan: null }, zt ? { zt } : {}) }, live: null } });
    {
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 13, 0), skript: huelle, daten: mitK([[a8 + 2 * 36e5, a8 + 3 * 36e5]]) });
      await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }), gym); await page.waitForTimeout(150);
      const sz = (await gespeichert(page)).T.kp[TK];
      gleich('Krafttraining mit Puls unter der Schwelle und die Stunde danach zählen nicht: alles gering (Ø 9, 150 min)', [sz.sz, sz.sm], [[9, 9, null, 9, 9], [150, 0, 0]]);
      gleich('keine Fehler', fehler, []);
      await browser.close();
    }
    {
      /* Gegenfall: dieselben Messungen ohne gespeicherte Trainingszeit → die Stunde mit Puls 95 zählt (vier Viertelstunden mit 65), sonst 14 mit 9: Ø (4 · 65 + 14 · 9) ÷ 18 = 21 */
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 13, 0), skript: huelle, daten: mitK(null) });
      await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }), gym); await page.waitForTimeout(150);
      const sz = (await gespeichert(page)).T.kp[TK];
      gleich('Gegenfall ohne Trainingszeit: die Stunde mit Puls 95 zählt als mittel (Ø 21, höchster 65)', [sz.sz, sz.sm], [[21, 21, null, 65, 9], [210, 60, 0]]);
      gleich('keine Fehler', fehler, []);
      await browser.close();
    }
    /* HRV am Tag: mit RMSSD-Messungen (hz) gegen die RMSSD der Nacht (nz 60), nicht mehr SDNN gegen SDNN. 8:00–8:15 Puls 60 → 9; RMSSD 40 (unter 75 % von 60) → +10 = 19.
       Die HRV-Messungen liegen um 8:00: Seit v317 wirkt eine HRV erst ab ihrer Zeit (Abschnitt 14), so gilt sie für alle drei Pulsmessungen.
       Die SDNN-Messung derselben Viertelstunde (hv 60 gegen nv 50, über 110 %) hätte −10 gegeben (9 − 10 → 0): so rechnete v309. Gegenfall: ohne hz gilt weiter SDNN; seit 21.12. stufenlos: 120 % → −6,3 → 3 (bis v322 der Schalter −10 → 0). */
    for (const mit of [true, false]) {
      const k2 = naechte(); k2[TK].nq = 50; k2[TK].nz = 60;
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 13, 0), skript: huelle, daten: daten(k2) });
      await page.evaluate(([a, mit]) => window.TrackHuelle.nacht(Object.assign({ tag: 'stress', hr: [[a, 60], [a + 3e5, 60], [a + 6e5, 60]], hv: [[a, 60]], st: [] }, mit ? { hz: [[a, 40]] } : {})), [a8, mit]); await page.waitForTimeout(150);
      const sz = (await gespeichert(page)).T.kp[TK];
      gleich(mit ? 'HRV am Tag: RMSSD (hz) gegen die RMSSD der Nacht → 19' : 'Gegenfall ohne RMSSD-Messungen: SDNN gegen SDNN, stufenlos → 3', [sz.sz[0], fehler.length], [mit ? 19 : 3, 0]);
      await browser.close();
    }
  }

  /* 6. „Training beenden“ merkt die Zeiten (K.meta[Tag].zt), sie überstehen Neuladen und Einlesen; Unsinn fällt weg; beim Verschieben auf einen anderen Tag bleiben sie nicht hängen */
  {
    const start = new Date(2026, 11, 9, 10, 0).getTime(), jetzt = new Date(2026, 11, 9, 10, 40);
    const d = Object.assign(daten(naechte()), { K: { ex: { a: { n: 'Bankdrücken' } }, log: {}, plans: {}, meta: {}, live: { plan: null, start, last: null, date: TK, items: [{ id: 'a', sets: [{ w: '60', r: '8', done: true }] }] } } });
    const { browser, page, fehler } = await oeffnen({ url, uhr: jetzt, daten: d });
    /* ein laufendes Training öffnet sich beim Start von selbst; sonst über die Karte */
    if (!(await page.evaluate(() => !!document.querySelector('#l-save') && !!document.querySelector('#l-save').closest('dialog').open))) { await bereich(page, 'training'); await page.click('#v-training [data-k="live"]'); await page.waitForTimeout(300); }
    await page.click('#l-save'); await page.waitForTimeout(400);
    let m = (await gespeichert(page)).K.meta[TK];
    gleich('Training beenden: Zeiten gespeichert (Beginn 10:00, Ende 10:40), Dauer 40 min', [Array.isArray(m.zt) && m.zt.length, m.zt && m.zt[0][0], m.zt && Math.round((m.zt[0][1] - jetzt.getTime()) / 6e4), Math.round(m.dur / 60)], [1, start, 0, 40]);
    await page.reload(); await page.waitForTimeout(300);
    gleich('nach dem Neuladen noch da', ((await gespeichert(page)).K.meta[TK].zt || []).length, 1);
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(x => x.close()));
    await bereich(page, 'heute');
    await page.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'takt', v: 1, K: { ex: { a: { n: 'Bankdrücken' } }, log: { '2026-12-01': { a: [[60, 8]] } },
      meta: { '2026-12-01': { dur: 1800, plan: null, zt: [[5, 1], [1, 'x'], [1000, 2000], [0, 1e12], 'kaputt'] } } } })) });
    await page.waitForTimeout(500);
    { const b = await page.$('dialog[open] [data-bk="ok"], dialog[open] .primary'); if (b && await b.isVisible()) { await b.click(); await page.waitForTimeout(400); } }
    const k = (await gespeichert(page)).K.meta;
    gleich('eingelesen: nur gültige Zeiten bleiben (Ende nach Beginn, höchstens 12 Std, Zahlen); die von heute bleiben', [k['2026-12-01'] && k['2026-12-01'].zt, (k[TK].zt || []).length], [[[1000, 2000]], 1]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 7. „mäßig erholt“ im hellen Modus lesbar: Das Wort im Kopf der Erholung stand seit v307 in Orange auf Weiß (rund 2,6:1); die dunklere Farbe aus der Prüfung vom 19.12. galt nur dem
        alten Kopf. Jetzt mindestens 4,5:1. Gegenfall dunkel: die Farbe der Stufe bleibt. 21 Nächte mit gleicher HRV = 58 % = mäßig. */
  {
    const kontrast = async hell => { const { browser, page, fehler } = await oeffnen({ url, uhr: MI, hell, daten: daten(naechte()) }); await bereich(page, 'gewicht');
      const b = await page.$('#v-gewicht [data-g="sub"][data-v="erholung"]'); if (b) { await b.click(); await page.waitForTimeout(150); }
      const r = await page.evaluate(() => { const w = document.querySelector('#v-gewicht .er-kopf .er-kt b'); if (!w) return null;
        const zahl = c => { const m = c.match(/[\d.]+/g).map(Number); return c.indexOf('color(srgb') === 0 ? m.slice(0, 3).map(v => v * 255) : m.slice(0, 3); };
        const L = c => { const [r, g, b] = zahl(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        let k = w.closest('.card'), bg = getComputedStyle(k).backgroundColor; while (k && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { k = k.parentElement; bg = getComputedStyle(k).backgroundColor; }
        const a = L(getComputedStyle(w).color), c = L(bg); return [w.textContent, Math.round((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05) * 10) / 10, Math.round(a * 100) / 100]; });
      await browser.close(); return [r, fehler.length]; };
    const du = await kontrast(false);   // der helle Modus ist seit 21.12. ausgebaut, nur noch dunkel
    /* dunkel liegt die Karte halb durchsichtig auf dem Grund: Statt des Kontrasts zählt die Helligkeit der Schrift (Orange der Stufe, rund 0,4; die dunklere Farbe für hell hätte 0,13) */
    p.ok('Gegenfall dunkel: das Wort bleibt im hellen Orange der Stufe', !!du[0] && du[0][0] === 'mäßig erholt' && du[0][2] >= 0.35 && du[1] === 0, 'ist: ' + JSON.stringify(du));
  }
  /* 8. Randfälle aus der Gegenprüfung (19.12.) */
  {
    const kp = naechte(); kp[TK].nq = 50;
    const a8 = new Date(2026, 11, 9, 8, 0).getTime(), a0 = new Date(2026, 11, 9, 0, 0).getTime();
    const mitK = K => Object.assign(daten(kp), { K: Object.assign({ ex: { a: { n: 'Bankdrücken' } }, log: {}, plans: {}, meta: {}, live: null }, K) });
    const stress = async (uhr, d, antwort) => { const { browser, page, fehler } = await oeffnen({ url, uhr, skript: huelle, daten: d });
      await page.evaluate(o => window.TrackHuelle.nacht(Object.assign({ tag: 'stress', hv: [], st: [] }, o)), antwort); await page.waitForTimeout(150);
      await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(x => x.close()));   // ein laufendes Training öffnet sich beim Start von selbst
      await bereich(page, 'heute'); await page.waitForTimeout(100);
      const r = [((await gespeichert(page)).T.kp[TK] || {}).sz || null, await text(page, '#v-heute .st-card .st-zt'), fehler.length]; await browser.close(); return r; };
    const ruhe = (von, bis, p) => { const l = []; for (let t = von; t < bis; t += 3e5) l.push([t, p]); return l; };
    /* „live“ gehört zur jüngsten Messung: Training 10:00–11:00 (zt), Puls bis 10:00 60, danach 95, jetzt 11:42, letzte Messung 11:40. Gezählt wird zuletzt die Messung um 9:55 (9):
       Die Karte sagt „zuletzt 09:55“ (seit v317 die Zeit der Messung; bis v316 das Ende ihrer Viertelstunde, 10:00), nicht „live · 11:40“. Gegenfall ohne Training: die letzte Viertelstunde zählt (65), „live · 11:40“. */
    const hrA = ruhe(a8, a8 + 2 * 36e5, 60).concat(ruhe(a8 + 2 * 36e5, a8 + 3.7 * 36e5, 95));
    gleich('nach dem Training steht der letzte Ruhewert mit seiner Zeit da, nicht „live“', await stress(new Date(2026, 11, 9, 11, 42), mitK({ log: { [TK]: { a: [[60, 8]] } }, meta: { [TK]: { dur: 3600, plan: null, zt: [[a8 + 2 * 36e5, a8 + 3 * 36e5]] } } }), { hr: hrA }), [[9, 9, null, 9, 9], 'zuletzt 09:55', 0]);
    gleich('Gegenfall ohne Training: der jüngste Wert ist „live“', (await stress(new Date(2026, 11, 9, 11, 42), mitK({}), { hr: hrA })).slice(1), ['live · 11:40', 0]);
    /* Ein vergessenes Training von gestern 18:00 (noch offen, über 12 Std) leert den Tag nicht: 8:00–12:00 Puls 60 zählt (Ø 9). Gegenfall: seit 11:00 offen, jetzt 12:00 →
       ab 11:00 zählt nichts, davor 12 Viertelstunden mit 9 */
    const offen = start => mitK({ live: { plan: null, start, last: null, date: start < a0 ? '2026-12-08' : TK, items: [{ id: 'a', sets: [{ w: '60', r: '8', done: true }] }] } });
    const hrB = ruhe(a8, a8 + 4 * 36e5, 60);
    gleich('ein seit gestern offenes Training (über 12 Std) nimmt dem Tag nichts', (await stress(new Date(2026, 11, 9, 12, 0), offen(a0 - 6 * 36e5), { hr: hrB }))[0], [9, 9, null, 9, 9]);
    { const { browser, page } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelle, daten: offen(a8 + 3 * 36e5) });
      await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }), hrB); await page.waitForTimeout(150);
      gleich('Gegenfall: das seit 11:00 laufende Training zählt nicht, davor 180 min gering', ((await gespeichert(page)).T.kp[TK] || {}).sm, [180, 0, 0]); await browser.close(); }
    /* Seine Wahl 1C (20.12.): Während ein Training läuft, bleibt die Zahl (letzter Ruhewert), die Zeile darunter sagt „Training seit HH:MM“ und die Linie des Tages
       trägt ein Band vom Beginn bis jetzt (11:00–12:00 = 1/24 der Breite 140). Gegenfälle: ohne Training kein Band und „live“; ein seit gestern offenes Training (über 12 Std) zeigt nichts davon */
    {
      const karte = async d => { const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelle, daten: d });
        await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }), hrB); await page.waitForTimeout(150);
        await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(x => x.close()));
        await bereich(page, 'heute'); await page.waitForTimeout(100);
        const r = await page.evaluate(() => { const c = document.querySelector('#v-heute .st-card'), b = c && c.querySelector('.st-mini .st-tr');
          return [c ? c.querySelector('.st-zt').textContent : null, c ? /^\d+$/.test(c.querySelector('.st-z b').textContent) : null, b ? [Math.round(+b.getAttribute('x') * 10) / 10, Math.round(+b.getAttribute('width') * 10) / 10] : null]; });
        await browser.close(); return r.concat(fehler.length); };
      gleich('Training läuft seit 11:00: Zahl bleibt, „Training seit 11:00“, Band 11–12 Uhr in der Linie', await karte(offen(a8 + 3 * 36e5)), ['Training seit 11:00', true, [64.2, 5.8], 0]);
      gleich('Gegenfall ohne Training: kein Band, „live“', await karte(mitK({})), ['live · 11:55', true, null, 0]);
      gleich('Gegenfall: seit gestern offen (über 12 Std): kein Band, kein „Training seit“', (await karte(offen(a0 - 6 * 36e5))).slice(2), [null, 0]);
    }
    /* Training über Mitternacht (gestern 23:30 bis heute 0:30, zt am Starttag): 0:00–0:30 und die Stunde danach zählen nicht; 1:30–2:00 Puls 60 zählt. Puls 0:00–1:30 95.
       Die Nacht beginnt in diesem Fall erst um 2:00 (na), damit alles davor wach ist. */
    { const k2 = naechte(); k2[TK].nq = 50; k2[TK].na = a0 + 2 * 36e5; k2[TK].nb = a0 + 7 * 36e5;
      const d = Object.assign(daten(k2), { K: { ex: { a: { n: 'Bankdrücken' } }, log: { '2026-12-08': { a: [[60, 8]] } }, plans: {}, meta: { '2026-12-08': { dur: 3600, plan: null, zt: [[a0 - 18e5, a0 + 18e5]] } }, live: null } });
      const hr = ruhe(a0, a0 + 1.5 * 36e5, 95).concat(ruhe(a0 + 1.5 * 36e5, a0 + 2 * 36e5, 60));
      const { browser, page } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 8, 0), skript: huelle, daten: d });
      await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }), hr); await page.waitForTimeout(150);
      gleich('Training über Mitternacht: der Rest nach 0:00 und die Stunde danach zählen nicht (nur 1:30–2:00 mit 9)', ((await gespeichert(page)).T.kp[TK] || {}).sz, [9, 9, null, 9, 9]); await browser.close(); }
    /* HRV je Viertelstunde: eine RMSSD-Messung um 8:00 (40 gegen nz 60 → +10) schaltet die SDNN-Messung um 9:00 (30 gegen nv 50 → +10) nicht ab: 8:00 → 19, 9:00 → 19, Ø 19.
       So wie zuerst gebaut zählte um 9:00 nichts (9), Ø 14. Bis v316 um 8:05 und 9:05; seit v317 wirkt eine HRV erst ab ihrer Zeit (Abschnitt 14), deshalb zur vollen Viertelstunde. */
    { const k3 = naechte(); k3[TK].nq = 50; k3[TK].nz = 60;
      const hr = ruhe(a8, a8 + 9e5, 60).concat(ruhe(a8 + 36e5, a8 + 36e5 + 9e5, 60));
      const { browser, page } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 13, 0), skript: huelle, daten: daten(k3) });
      await page.evaluate(([hr, a]) => window.TrackHuelle.nacht({ tag: 'stress', hr, hz: [[a, 40]], hv: [[a + 36e5, 30]], st: [] }), [hr, a8]); await page.waitForTimeout(150);
      gleich('HRV je Viertelstunde: RMSSD um 8:00 und SDNN um 9:00 zählen beide (19 und 19)', ((await gespeichert(page)).T.kp[TK] || {}).sz, [19, 19, null, 19, 19]); await browser.close(); }
  }

  /* 9. Einheit auf einen anderen Tag verschoben: die Uhrzeiten des Trainings (zt) bleiben nicht hängen, weder am alten noch am neuen Tag; Dauer und Sätze ziehen mit.
        Weitertrainieren hängt ein zweites Fenster an (Beginn = Zeitpunkt des Weitertrainierens, nicht der zurückgestellte Start der Uhr). */
  {
    const a10 = new Date(2026, 11, 9, 10, 0).getTime();
    const d = Object.assign(daten(naechte()), { K: { ex: { a: { n: 'Bankdrücken' } }, log: { [TK]: { a: [[60, 8]] } }, plans: {}, meta: { [TK]: { dur: 2400, plan: null, zt: [[a10, a10 + 24e5]] } }, live: null } });
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), daten: d });
    /* Weitertrainieren um 12:00, beenden gleich danach: zweites Fenster ab 12:00 */
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); o.K.live = { re: 1, plan: null, start: Date.now() - 2400e3, last: Date.now(), date: '2026-12-09', items: [{ id: 'a', sets: [{ w: '60', r: '8', done: true }, { w: '60', r: '8', done: true }] }] }; localStorage.setItem('takt.v1', JSON.stringify(o)); });
    await page.reload(); await page.waitForTimeout(400);
    if (!(await page.evaluate(() => document.querySelector('#lsheet').open))) { await bereich(page, 'training'); await page.click('#v-training [data-k="live"]'); await page.waitForTimeout(300); }
    await page.click('#l-save'); await page.waitForTimeout(400);
    const m = (await gespeichert(page)).K.meta[TK], zw = new Date(2026, 11, 9, 12, 0).getTime();
    gleich('Weitertrainieren: zweites Fenster ab dem Weitertrainieren (12:00), das erste bleibt', [m.zt.length, m.zt[0], Math.round((m.zt[1][0] - zw) / 6e4), Math.round((m.zt[1][1] - zw) / 6e4)], [2, [a10, a10 + 24e5], 0, 0]);
    /* verschieben: über die Daten wie das Blatt „Einheit“ es schreibt, ist hier nicht nötig: das Blatt selbst */
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(x => x.close())); await page.waitForTimeout(100);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 10. Live (v311, Auftrag 19.12. nachts: „jeden HRV- und Pulswert, möglichst live“): nach dem ersten vollen Abruf nur noch nachladen (Kennung stressN, ab der jüngsten Pulsmessung
        − 15 min), einmischen ohne Doppelte, im Takt (v311 alle 20 s, v313 alle 5 s); Anstoß der iPhone-App (TrackHuelle.puls, ab 4.3) sofort, höchstens alle 5 s; voll wieder nach 10 Minuten; Antwort vom Vortag verworfen.
        Gezählt werden nur Anfragen für den Stress (die Nacht fragt die App mit dem Tag als Kennung). Die Hülle hier stempelt jede Nachricht mit der Uhr der Seite (__t) und antwortet auf Wunsch selbst (__auto: leere Antworten). Am Stand v310 rot. */
  {
    const huelleT = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => { const x = JSON.parse(JSON.stringify(o)); x.__t = Date.now(); window.__post.push(x);
      if (window.__auto && x.art === 'nacht' && /^stress/.test(x.tag)) setTimeout(() => window.TrackHuelle.nacht({ tag: x.tag, hr: [], hv: [], hz: [], st: [] }), 5); } } } }; };
    const kp = naechte(); kp[TK].nq = 50;
    const m0 = new Date(2026, 11, 9, 0, 0).getTime(), a8 = new Date(2026, 11, 9, 8, 0).getTime(), M = 6e4;
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelleT, daten: daten(kp) });
    const anfragen = () => page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && /^stress/.test(o.tag)));
    const leeren = () => page.evaluate(() => { window.__post = []; });
    const antwort = o => page.evaluate(o => window.TrackHuelle.nacht(Object.assign({ hv: [], hz: [], st: [] }, o)), o).then(() => page.waitForTimeout(100));
    const vor = async ms => { await page.clock.runFor(ms); await page.waitForTimeout(50); };
    const tag = async () => { const x = (await gespeichert(page)).T.kp[TK] || {}; return [x.sz || null, x.sm || null]; };
    let q = await anfragen();
    gleich('erster Abruf voll: Kennung stress, ab Mitternacht', q.map(x => [x.tag, x.a]), [['stress', m0]]);
    const voll0 = q.length ? q[0].__t : 0;
    /* 8:00–8:55 Puls 60 (je 9, Rechnung wie in 3.): vier Viertelstunden gering */
    const hr = []; for (let t = a8; t < a8 + 36e5; t += 3e5) hr.push([t, 60]);
    await antwort({ tag: 'stress', hr });
    gleich('voller Abruf: Tag Ø 9, gering 60 min', await tag(), [[9, 9, null, 9, 9], [60, 0, 0]]);
    await leeren(); await vor(20e3); q = await anfragen();
    /* jüngste Pulsmessung 8:55 − 15 min = 8:40 */
    gleich('nach 20 s: nur nachladen (stressN) ab jüngster Pulsmessung − 15 min (8:40) bis jetzt', q.map(x => [x.tag, x.a, x.b === x.__t]), [['stressN', a8 + 40 * M, true]]);
    /* Einmischen: 8:55 schon bekannt (jetzt 95 statt 60: derselbe Zeitpunkt ist dieselbe Messung, der neue Wert gilt), 9:00 und 9:05 neu mit 95.
       Viertelstunden: 8:00, 8:15, 8:30 je 9; 8:45 aus 60, 60, 95 = (9,21 + 9,21 + 64,76) ÷ 3 = 27,7 → 28 (mit der alten 60 als Doppelter: (3 · 9,21 + 64,76) ÷ 4 = 23);
       9:00 aus 95, 95 = 65. Ø (9 + 9 + 9 + 28 + 65) ÷ 5 = 24 (nach Zeit gewichtet wie bis v316).
       Minuten je Stufe seit v317 je Messung (jede trägt ihren Teil der Viertelstunde): gering 3 · 15 + 2 · 5 = 55, mittel 5 (8:55 mit 95) + 15 = 20; bis v316 je Viertelstunde 60 und 15 */
    await antwort({ tag: 'stressN', hr: [[a8 + 55 * M, 95], [a8 + 60 * M, 95], [a8 + 65 * M, 95]] });
    gleich('eingemischt ohne Doppelte, der neue Wert gilt: Ø 24, höchster 65; gering 55, mittel 20', await tag(), [[24, 24, null, 65, 9], [55, 20, 0]]);
    gleich('… die Karte Stress auf Heute zeigt den neuen Wert sofort', await text(page, '#v-heute .st-card .st-z b'), '65');
    /* Gegenfall: leere Nachlade-Antwort (ab 9:05 − 15 min = 8:50) ändert und löscht nichts */
    const vorher = JSON.stringify((await gespeichert(page)).T.kp[TK]);
    /* seit dem Takt von 5 s (v313) kann die nächste Anfrage schon hinausgegangen sein, bevor der Test die Liste leert: Es zählt die jüngste Anfrage */
    await vor(20e3); q = (await anfragen()).slice(-1);
    gleich('nächster Takt: nachladen ab 8:50', q.map(x => [x.tag, x.a]), [['stressN', a8 + 50 * M]]);
    await antwort({ tag: 'stressN', hr: [] });
    gleich('Gegenfall: leere Nachlade-Antwort ändert und löscht nichts', [JSON.stringify((await gespeichert(page)).T.kp[TK]) === vorher, await text(page, '#v-heute .st-card .st-z b')], [true, '65']);
    /* Anstoß der iPhone-App auf einer anderen Seite (Gym): dort kein Takt, aber puls() lädt sofort; ein zweiter innerhalb von 5 s erst nach Ablauf der 5 s */
    await bereich(page, 'training'); await leeren(); await vor(20e3);
    gleich('Gegenfall: auf Gym kein Takt', (await anfragen()).length, 0);
    const puls = () => page.evaluate(() => { const h = window.TrackHuelle; if (h && h.puls) h.puls(); }).then(() => page.waitForTimeout(30));
    await puls(); q = await anfragen();
    gleich('TrackHuelle.puls(): sofort eine Anfrage (nachladen), auch auf Gym', q.map(x => x.tag), ['stressN']);
    await antwort({ tag: 'stressN', hr: [] }); await leeren();
    await vor(1e3); await puls(); await vor(2.5e3);
    gleich('zweiter Anstoß innerhalb von 5 s: keine Anfrage', (await anfragen()).length, 0);
    await vor(2e3);
    gleich('… er kommt nach Ablauf der 5 s dran (geht nicht verloren)', (await anfragen()).map(x => x.tag), ['stressN']);
    /* voll wieder nach 10 Minuten: Die Hülle antwortet jetzt selbst (leer); dazwischen nachladen im Takt */
    await bereich(page, 'heute'); await page.evaluate(() => { window.__auto = true; }); await leeren();
    await vor(11 * 60e3); q = await anfragen();
    const v = q.findIndex(x => x.tag === 'stress'), ab = v >= 0 ? Math.round((q[v].__t - voll0) / 1e3) : -1;
    p.ok('voller Abruf (stress, ab Mitternacht) erst nach 10 Minuten wieder; davor nur nachladen, mindestens alle 20 s', v > 0 && ab >= 600 && ab <= 625 && q[v].a === m0 && q.slice(0, v).every(x => x.tag === 'stressN') && v >= 20,
      'ist: ' + JSON.stringify({ v, ab, tags: q.slice(0, v + 1).map(x => x.tag).join(' ') }));
    gleich('… nach den leeren Antworten bleibt der Tag, wie er war', await tag(), [[24, 24, null, 65, 9], [55, 20, 0]]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  {
    /* Tageswechsel unterwegs: Abruf um 23:59:30 (nach 16 Uhr in zwei Stücken), die Antwort kommt nach Mitternacht → gehört zum Vortag und wird verworfen (bis v310 stand sie als Stress des
       neuen Tags da); der nächste Takt holt den neuen Tag voll ab seiner Mitternacht */
    const kp = naechte(); kp[TK].nq = 50;
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 23, 59, 30), skript: huelle, daten: daten(kp) });
    const q0 = await page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && /^stress/.test(o.tag)).map(o => o.tag));
    gleich('vor Mitternacht: voller Abruf in zwei Stücken', q0, ['stress', 'stress2']);
    await page.clock.setSystemTime(new Date(2026, 11, 10, 0, 0, 10));
    const a20 = new Date(2026, 11, 9, 20, 0).getTime(), hr = []; for (let t = a20; t < a20 + 36e5; t += 3e5) hr.push([t, 60]);
    await page.evaluate(hr => { window.__post = []; window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }); window.TrackHuelle.nacht({ tag: 'stress2', hr: [], hv: [], st: [] }); }, hr);
    await page.waitForTimeout(150);
    const kp2 = (await gespeichert(page)).T.kp;
    gleich('Antwort nach Mitternacht verworfen: kein Stress am neuen Tag, keiner am alten', [((kp2['2026-12-10'] || {}).sz) || null, (kp2[TK] || {}).sz || null], [null, null]);
    await page.clock.runFor(20e3); await page.waitForTimeout(50);
    const q1 = await page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && /^stress/.test(o.tag)).map(o => [o.tag, o.a]));
    gleich('… der nächste Takt holt den neuen Tag voll ab Mitternacht', q1, [['stress', new Date(2026, 11, 10, 0, 0).getTime()]]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 11. Wirklich jede Messung (v312): Die iPhone-App liefert je Anfrage höchstens 12 000 Pulsmessungen, die frühesten zuerst. Ist die Antwort genau voll, fragt Track. den Rest
         des Stücks nach und rechnet erst mit allem. Jetzt 12:00; 8:00:00 bis 11:19:59 jede Sekunde Puls 60 (12 000 Messungen, wie in einem langen Training gemessen, nur ruhig),
         der Rest kommt in der Nachfrage: 11:30, 11:35, 11:40 mit Puls 95 → Viertelstunde 11:30 = 65. Bis v311 fehlte der Rest: höchster Wert 9.
         Gegenfall: 11 999 Messungen → keine Nachfrage. */
  {
    const a8 = new Date(2026, 11, 9, 8, 0).getTime(), kp = naechte(); kp[TK].nq = 50;
    const lauf11 = async n => { const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelle, daten: daten(kp) });
      await page.waitForTimeout(200);
      const vor = await page.evaluate(() => window.__post.filter(m => m.art === 'nacht' && /^stress/.test(m.tag)).map(m => [m.tag, m.a, m.b]));
      await page.evaluate(([a, n]) => { const hr = []; for (let i = 0; i < n; i++) hr.push([a + i * 1000, 60]); window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }); }, [a8, n]);
      await page.waitForTimeout(200);
      const nach = await page.evaluate(() => window.__post.filter(m => m.art === 'nacht' && /^stress/.test(m.tag)).map(m => [m.tag, m.a, m.b]));
      const zwischen = ((await gespeichert(page)).T.kp[TK] || {}).sz || null;
      const mehr = nach.slice(vor.length);
      if (mehr.length) { await page.evaluate(([tag, a]) => window.TrackHuelle.nacht({ tag, hr: [[a + 210 * 6e4, 95], [a + 215 * 6e4, 95], [a + 220 * 6e4, 95]], hv: [], st: [] }), [mehr[0][0], a8]); await page.waitForTimeout(200); }
      const r = { vor, mehr, zwischen, sz: ((await gespeichert(page)).T.kp[TK] || {}).sz || null, fehler: fehler.length }; await browser.close(); return r; };
    const v = await lauf11(12000);
    gleich('volle Antwort (12 000 Pulsmessungen): Track. fragt den Rest des Stücks nach, ab der letzten Messung + 1 ms bis zum selben Ende, und wartet darauf',
      [v.vor.length, v.mehr.length, v.mehr[0] && v.mehr[0][1] === a8 + 11999 * 1000 + 1, v.mehr[0] && v.mehr[0][2] === v.vor[0][2], v.zwischen], [1, 1, true, true, null]);
    gleich('… und rechnet dann mit allem: höchster Wert 65 aus der nachgeholten Viertelstunde, keine Fehler', [v.sz && v.sz[3], v.sz && v.sz[4], v.fehler], [65, 9, 0]);
    const g = await lauf11(11999);
    gleich('Gegenfall: 11 999 Messungen → keine Nachfrage, gleich gerechnet (alles 9)', [g.mehr.length, g.sz, g.fehler], [0, [9, 9, null, 9, 9], 0]);
  }
  /* 12. Eigene Basis (v312, wie Bevel: Ruhepuls und HRV über 60 Tage): 20 Nächte mit Ruhepuls 50 und RMSSD 60, heute nach einer schlechten Nacht Ruhepuls 60 und RMSSD 40.
         8:00–8:15 Puls 74, eine RMSSD-Messung 40 um 8:00 (gilt seit v317 ab ihrer Zeit, so für alle drei Messungen). Basis 50 und 60: x = 24 ÷ 140 → 31, RMSSD 40 unter 75 % von 60 → +10 = 41.
         Bis v311 gegen die letzte Nacht: x = 14 ÷ 130 → 17, RMSSD 40 gegen 40 → 0 = 17.
         Gegenfall: nur 6 Nächte mit den Werten → weiter die letzte Nacht (17). */
  {
    const a8 = new Date(2026, 11, 9, 8, 0).getTime();
    const basis = async n => { const kp = naechte(); Object.keys(kp).sort().slice(-1 - n, -1).forEach(d => { kp[d].nq = 50; kp[d].nz = 60; }); kp[TK].nq = 60; kp[TK].nz = 40;
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 13, 0), skript: huelle, daten: daten(kp) });
      await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stress', hr: [[a, 74], [a + 3e5, 74], [a + 6e5, 74]], hz: [[a, 40]], hv: [], st: [] }), a8); await page.waitForTimeout(150);
      const r = [((await gespeichert(page)).T.kp[TK] || {}).sz, fehler.length]; await browser.close(); return r; };
    gleich('Stress gegen die eigene Basis (Median von 21 Nächten: Ruhepuls 50, RMSSD 60), nicht gegen die schlechte letzte Nacht: 41', await basis(20), [[41, 41, null, 41, 41], 0]);
    gleich('Gegenfall: weniger als 7 Nächte mit Ruhepuls und HRV → wie bisher gegen die letzte Nacht: 17', await basis(5), [[17, 17, null, 17, 17], 0]);
  }
  /* 13. Takt 5 s (v313): Auch ohne die neue iPhone-App steht ein neuer Wert binnen Sekunden da. Nach dem vollen Abruf folgt innerhalb von 6 s die erste Nachlade-Anfrage
         (bis v312 frühestens nach 15 s). Gegenfall: Auf Gym (kein Stress zu sehen) fragt der Takt nicht. */
  {
    const kp = naechte(); kp[TK].nq = 50; const a8 = new Date(2026, 11, 9, 8, 0).getTime();
    const takt = async woanders => { const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelle, daten: daten(kp) });
      await page.waitForTimeout(150);
      await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stress', hr: [[a, 60], [a + 3e5, 60], [a + 6e5, 60]], hv: [], st: [] }), a8); await page.waitForTimeout(100);
      if (woanders) { await bereich(page, 'training'); await page.waitForTimeout(100); }
      await page.evaluate(() => { window.__post = []; }); await page.clock.runFor(6e3); await page.waitForTimeout(50);
      const r = [await page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && /^stress/.test(o.tag)).map(o => o.tag).join()), fehler.length]; await browser.close(); return r; };
    gleich('Heute offen: innerhalb von 6 s nach dem vollen Abruf lädt Track. nach', await takt(false), ['stressN', 0]);
    gleich('Gegenfall: auf Gym fragt der Takt nicht', await takt(true), ['', 0]);
  }
  /* 14. Jede Messung ein Punkt (v317, sein Wort 20.12.: „JEDER Puls- und HRV-Wert … so live und direkt wie es nur geht“). Ruhepuls 50, Pulsmax 190, jetzt 8:12.
         8:00 Puls 60 → 9, 8:05 Puls 95 → 65, 8:10 Puls 60 → 9, alle in der Viertelstunde 8:00. RMSSD 40 um 8:07 (nz 60: +10) wirkt ab 8:07: 8:10 → 19; 8:00 und 8:05 bleiben.
         Bis v316 ein Wert je Viertelstunde: (9 + 65 + 9) ÷ 3 + 10 = 38 für alle drei, die Linie mit einem Punkt, höchster = niedrigster = 38.
         Danach kommt 8:11 mit 95 dazu: Die Zahl springt sofort auf 75 (65 + 10), ohne auf das Ende der Viertelstunde zu warten.
         Gegenfall: Ø und Minuten bleiben nach Zeit gewichtet: Ø (9 + 65 + 19) ÷ 3 = 31, eine Viertelstunde = 15 min (10 gering, 5 mittel). */
  {
    const kp = naechte(); kp[TK].nq = 50; kp[TK].nz = 60; const a8 = new Date(2026, 11, 9, 8, 0).getTime();
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 8, 12), skript: huelle, daten: daten(kp) });
    await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stress', hr: [[a, 60], [a + 3e5, 95], [a + 6e5, 60]], hz: [[a + 42e4, 40]], hv: [], st: [] }), a8); await page.waitForTimeout(150);
    await bereich(page, 'heute'); await page.waitForTimeout(100);
    const karte = () => page.evaluate(() => { const c = document.querySelector('#v-heute .st-card'); return c ? [c.querySelector('.st-z b').textContent, [...c.querySelectorAll('.st-zl b')].map(b => b.textContent).join(' '), (c.querySelector('.st-mini .st-l').getAttribute('d').match(/[ML]/g) || []).length + (c.querySelector('.st-mini .st-l').getAttribute('d').match(/C/g) || []).length] : null; });
    const k1 = await karte(), x1 = (await gespeichert(page)).T.kp[TK];
    gleich('jede Messung ein Punkt: jetzt 19 (8:10 mit der HRV von 8:07), höchster 65, niedrigster 9, Ø 31; drei Punkte in der Linie', k1, ['19', '65 9 31', 3]);
    gleich('Gegenfall: Ø und Minuten nach Zeit gewichtet (Ø 31; 10 min gering, 5 mittel)', [x1.sz, x1.sm], [[31, 31, null, 65, 9], [10, 5, 0]]);
    await page.clock.runFor(6e3); await page.waitForTimeout(50);   // der Takt fragt das Neue nach (stressN), die Antwort bringt 8:11
    await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stressN', hr: [[a + 66e4, 95]], hz: [], hv: [], st: [] }), a8); await page.waitForTimeout(150);
    gleich('neue Messung um 8:11: die Zahl springt sofort auf 75, vier Punkte', (await karte()).filter((_, i) => i !== 1), ['75', 4]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* Dichte Messungen (alle 10 s, 8:00–12:00 = 1440) mit einem einzelnen Ausschlag (10:00:00 Puls 95 → 65, sonst 60 → 9): Die Linie zeichnet höchstens zwei Punkte je Spalte
     (Karte 140, Blatt 360 breit), der Ausschlag bleibt sichtbar; Zahl, Höchster und Niedrigster rechnen mit jeder Messung. Gegenfall: wenige Messungen werden nicht ausgedünnt (oben, drei Punkte). */
  {
    const kp = naechte(); kp[TK].nq = 50; const a8 = new Date(2026, 11, 9, 8, 0).getTime();
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelle, daten: daten(kp) });
    await page.evaluate(a => { const hr = []; for (let t = a; t < a + 4 * 36e5; t += 1e4) hr.push([t, t === a + 2 * 36e5 ? 95 : 60]); window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st: [] }); }, a8); await page.waitForTimeout(200);
    await bereich(page, 'heute'); await page.waitForTimeout(100);
    const zaehl = sel => page.evaluate(q => { const d = document.querySelector(q).getAttribute('d'), n = (d.match(/[MLC]/g) || []).length, ys = (d.match(/-?[\d.]+ -?[\d.]+/g) || []).map(x => +x.split(' ')[1]); return [n, Math.min(...ys)]; }, sel);
    const k = await zaehl('#v-heute .st-card .st-mini .st-l'), zl = await text(page, '#v-heute .st-card .st-zl b');
    await page.click('#v-heute .st-card'); await page.waitForTimeout(300);
    const b = await zaehl('#an-body .st-tag .st-l');
    /* Y in der Karte: 44 − 2 − 65 ÷ 100 · 40 = 16; im Blatt 120 − 4 − 65 ÷ 100 · 112 = 43,2 */
    gleich('1440 Messungen: Karte höchstens 281, Blatt höchstens 721 Punkte; der Ausschlag 65 ist in beiden Linien (oberster Punkt)', [k[0] <= 281, k[1] <= 16.1, b[0] <= 721, b[1] <= 43.3], [true, true, true, true]);
    gleich('… Höchster 65 und Niedrigster 9 aus allen Messungen', zl.split(' | ').slice(0, 2), ['65', '9']);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 14b. Zeiträume im Blatt Stress (seine Wahl 20.12.: Linie läuft über Lücken; statt der Wörter von v319 „für alles Symbole … genau die Zeit abdecken“, Wahl C):
          zarte Fläche über die ganze Zeit ohne gezählte Werte, farbige Kante oben, Symbol über dem Feld. Die Nacht endet 5:20, jetzt 12:00, Breite 330 = 24 Std (bis v332 360).
          Puls 5:30–8:55 und 10:00–11:55 alle 5 min: 65 min ohne Messung → „ohne Uhr“ von 8:55 bis 10:00 (x = 535 ÷ 1440 · 330 = 122,6; Breite 14,9).
          Training 10:30–11:00 (zt): gezählt wird zuletzt 10:25, danach Training und 60 min Erholung → Fläche „Training“ von 10:25 bis jetzt (x 143,2; Breite 21,8),
          nicht nur über dem Training selbst (v319: 157,5 und 7,5; die Linie lief daneben ohne Werte weiter). Symbole in der Reihenfolge Mond, Uhr, Hantel; keine Wörter; eine Linie.
          Gegenfälle: durchgehend gemessen ohne Training → nur der Mond; Uhr nach dem Aufwachen abgelegt → „ohne Uhr“ erst ab 5:20; 30 min Gehen mit ruhigem Puls
          (Schritte 9:00–9:30, zwei Viertelstunden fallen heraus) → Fläche „Bewegung“ 8:55–9:30 (x 133,8; Breite 8,8); Training seit 3 Std vorbei und nichts mehr gemessen
          → die Fläche endet 75 min nach dem Training (11:00 + 75 min = 12:15), nicht erst jetzt (14:00). Abstand zur Karte „Hoch, Mittel, Gering“ 12 px (bis v319 0). */
  {
    const kp = naechte(); kp[TK].nq = 50; const a8 = new Date(2026, 11, 9, 8, 0).getTime(), H = 36e5;
    const blatt = async (o = {}) => {
      const zt = o.zt, d = Object.assign(daten(kp), { K: { ex: { a: { n: 'Bankdrücken' } }, log: zt ? { [TK]: { a: [[60, 8]] } } : {}, plans: {}, meta: zt ? { [TK]: { dur: 1800, plan: null, zt } } : {}, live: null } });
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, o.jetzt || 12, 0), skript: huelle, daten: d });
      await page.evaluate(([a, H, o]) => { const hr = [], st = []; for (let t = a - (o.ab8 ? 0 : 2.5) * H; t < a + 4 * H; t += 3e5) if (!o.luecke || t < a + H || t >= a + 2 * H) hr.push([t, 60]);
        if (o.gehen) for (let t = a + H; t < a + 1.5 * H; t += 6e4) st.push([t, 20]);
        window.TrackHuelle.nacht({ tag: 'stress', hr, hv: [], st }); }, [a8, H, o]); await page.waitForTimeout(150);
      await bereich(page, 'heute'); await page.click('#v-heute .st-card'); await page.waitForTimeout(300);
      const r = await page.evaluate(() => { const s = document.querySelector('#an-body .st-tag svg'), z = q => [...s.querySelectorAll(q)].map(e => [Math.round(+e.getAttribute('x') * 10) / 10, Math.round(+e.getAttribute('width') * 10) / 10]);
        const k = document.querySelector('#an-body .st-tag').getBoundingClientRect(), zt = document.querySelector('#an-body .st-zeit').getBoundingClientRect(), sy = [...s.querySelectorAll('g.st-sy')];
        return { ohne: z('rect.st-bd.ohne'), tr: z('rect.st-bd.tr'), bew: z('rect.st-bd.bew'), sym: sy.map(e => e.classList[1]), kanten: s.querySelectorAll('rect.st-bk').length, worte: s.querySelectorAll('text.st-bt, text.st-nt').length,
          linien: s.querySelectorAll('path.st-l').length, abstand: Math.round(zt.top - k.bottom), imBild: sy.every(e => { const b = e.getBoundingClientRect(); return b.top >= k.top && b.bottom <= k.bottom && b.left >= k.left && b.right <= k.right; }) }; });
      await browser.close(); return [r, fehler.length]; };
    const nah = (ist, soll) => !!ist && Math.abs(ist[0] - soll[0]) <= 0.11 && Math.abs(ist[1] - soll[1]) <= 0.11;
    const m = await blatt({ luecke: true, zt: [[a8 + 2.5 * H, a8 + 3 * H]] });
    p.ok('Blatt Stress: Fläche „ohne Uhr“ über die 65 Minuten ohne Messung; Fläche „Training“ über die ganze Zeit ohne Werte (Training und Erholung danach)', m[0].ohne.length === 1 && nah(m[0].ohne[0], [122.6, 14.9]) && m[0].tr.length === 1 && nah(m[0].tr[0], [143.2, 21.8]) && m[1] === 0, JSON.stringify(m));
    gleich('… Symbole Mond, Uhr, Hantel über dem Feld und in der Karte, je Zeitraum eine Kante, keine Wörter, eine Linie', [m[0].sym, m[0].kanten, m[0].worte, m[0].linien, m[0].imBild], [['mond', 'ohne', 'tr'], 3, 0, 1, true]);
    gleich('… 12 px zwischen Tageslinie und der Karte „Hoch, Mittel, Gering“', m[0].abstand, 12);
    const g0 = await blatt();
    gleich('Gegenfall: durchgehend gemessen, kein Training → nur der Mond über dem Schlaf, keine Fläche', [g0[0].ohne, g0[0].tr, g0[0].bew, g0[0].sym, g0[0].linien, g0[1]], [[], [], [], ['mond'], 1, 0]);
    const g1 = await blatt({ ab8: true });
    gleich('Uhr nach dem Aufwachen abgelegt: „ohne Uhr“ erst ab dem Ende des Schlafs (5:20–8:00), nicht über den Schlaf', g1[0].ohne, [[73.3, 36.7]]);
    const g2 = await blatt({ gehen: true });
    p.ok('30 Minuten Gehen mit ruhigem Puls: Fläche „Bewegung“ von 8:55 bis 9:30 mit dem Gehenden', g2[0].bew.length === 1 && nah(g2[0].bew[0], [122.6, 8]) && JSON.stringify(g2[0].sym) === '["mond","bew"]' && !g2[0].ohne.length, JSON.stringify(g2));
    const g3 = await blatt({ zt: [[a8 + 2.5 * H, a8 + 3 * H]], jetzt: 14 });
    p.ok('Training seit 3 Std vorbei, nichts mehr gemessen: die Fläche endet 75 min nach dem Training (10:25–12:15: x 143,2; Breite 25,2), nicht erst jetzt', g3[0].tr.length === 1 && nah(g3[0].tr[0], [143.2, 25.2]), JSON.stringify(g3));
  }
  /* 14d. Schlaf je Messung, nicht je Viertelstunde, Audit 20./21.12. (Fund T1b-10). Ruhepuls 50, Pulsmax 190, Aufwachen 05:20 (naechte), jetzt 05:40.
          Viertelstunde 05:15: 05:16 Puls 56 (schläft noch: (6 ÷ 140 − 0,03) ÷ 0,45 = 2,9 → 3), 05:22 und 05:27 Puls 95 (wach: 65). Richtig: sz = [Ø (3 + 65 + 65) ÷ 3 = 44,
          wach 65, im Schlaf 3, höchster 65, niedrigster 3], Minuten [5 gering, 10 mittel, 0]. Am Stand v320 galt die ganze Viertelstunde als Schlaf (wach fehlte, im Schlaf 44),
          und die wachen Messungen bekamen weder die HRV noch den Bewegungsfilter.
          Dazu die HRV: RMSSD 40 um 05:21 (nz 60: +10) wirkt auf die wachen 05:22 und 05:27 (75), nicht auf 05:16 im Schlaf.
          Gegenfall: eine Viertelstunde ganz im Schlaf (05:00, Puls 120 → 100, kein Filter) und eine ganz wach (05:30, Puls 60 → 9) bleiben wie bisher. */
  {
    const kp = naechte(); kp[TK].nq = 50; kp[TK].nz = 60; const U = (h, m) => new Date(2026, 11, 9, h, m).getTime();
    const oeff = async (hr, hz) => { const o = await oeffnen({ url, uhr: new Date(2026, 11, 9, 5, 40), skript: huelle, daten: daten(kp) });
      await o.page.evaluate(d => window.TrackHuelle.nacht({ tag: 'stress', hr: d.hr, hz: d.hz, hv: [], st: [] }), { hr, hz }); await o.page.waitForTimeout(150);
      const x = (await gespeichert(o.page)).T.kp[TK]; await o.browser.close(); return [x.sz, x.sm, o.fehler]; };
    gleich('Messungen nach dem Aufwachen zählen als wach: Ø 44, wach 65, im Schlaf 3', await oeff([[U(5, 16), 56], [U(5, 22), 95], [U(5, 27), 95]], []), [[44, 65, 3, 65, 3], [5, 10, 0], []]);
    gleich('HRV wirkt auf die wachen Messungen der Viertelstunde (75), nicht auf die im Schlaf (3): Ø 51', await oeff([[U(5, 16), 56], [U(5, 22), 95], [U(5, 27), 95]], [[U(5, 21), 40]]), [[51, 75, 3, 75, 3], [5, 0, 10], []]);
    gleich('Gegenfall: ganz im Schlaf (120 → 100) und ganz wach (60 → 9) wie bisher', await oeff([[U(5, 1), 120], [U(5, 31), 60]], []), [[55, 9, 100, 100, 9], [15, 0, 15], []]);
    /* Zweiter Durchgang (zweit1-3): „jede fünfte Messung über 45 %“ zählt nur wache Messungen. Viertelstunde 05:15: vier im Schlaf (56 → 3), dann wach 05:21, 05:23, 05:25 (60) und
       05:27 (130: (130 − 50) ÷ 140 = 0,57 > 0,45). Wach erhöht 1 von 4 = jede vierte → die Viertelstunde ist bewegt, ihre wachen Messungen und die Viertelstunde danach (05:31) fallen
       heraus; es bleiben die vier im Schlaf: sz = [3, –, 3, 3, 3]. Vorher teilte der Nenner durch alle 8 (1 von 8) und die wachen Messungen zählten (Ø wach 9). */
    gleich('gemischte Viertelstunde: jede fünfte zählt nur unter den wachen Messungen', (await oeff([[U(5, 16), 56], [U(5, 17), 56], [U(5, 18), 56], [U(5, 19), 56], [U(5, 21), 60], [U(5, 23), 60], [U(5, 25), 60], [U(5, 27), 130], [U(5, 31), 60]], []))[0], [3, null, 3, 3, 3]);
  }
  /* 14e. Lücke vor dem Einschlafen, Audit 20./21.12. (Fund T1b-11): Bett erst nach Mitternacht (Schlaf 01:00–07:00), jetzt 08:00. Puls 00:00, 00:05, 00:10 (wach), dann die Uhr
          50 Minuten am Ladegerät, ab 01:05 wieder alle 5 min. Die Zeit ohne Uhr vor dem Schlaf bekommt ihre Fläche: 00:10 bis 01:00 → x = 10 ÷ 1440 · 330 = 2,3, Breite 11,5.
          Am Stand v320 fiel jede Lücke, die den Schlaf berührt, bis zum Aufwachen weg (keine Fläche).
          Gegenfall: Uhr durchgehend am Arm (00:00–00:55 alle 5 min) → keine Fläche, nur der Mond. */
  {
    const U = (h, m) => new Date(2026, 11, 9, h, m).getTime(), kp = naechte(); kp[TK] = Object.assign(kp[TK], { nq: 50, na: U(1, 0), nb: U(7, 0), sl: 340 });
    const blatt = async durch => {
      const hr = []; for (let m = 0; m <= (durch ? 55 : 10); m += 5) hr.push([U(0, m), 60]); for (let t = U(1, 5); t < U(7, 0); t += 3e5) hr.push([t, 52]); for (let t = U(7, 5); t < U(8, 0); t += 3e5) hr.push([t, 60]);
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 8, 0), skript: huelle, daten: daten(kp) });
      await page.evaluate(hr => window.TrackHuelle.nacht({ tag: 'stress', hr, hz: [], hv: [], st: [] }), hr); await page.waitForTimeout(150);
      await bereich(page, 'heute'); await page.click('#v-heute .st-card'); await page.waitForTimeout(300);
      const r = await page.evaluate(() => { const sv = document.querySelector('#an-body .st-tag svg'); return [[...sv.querySelectorAll('rect.st-bd')].map(e => [e.classList[1], Math.round(+e.getAttribute('x') * 10) / 10, Math.round(+e.getAttribute('width') * 10) / 10]), [...sv.querySelectorAll('g.st-sy')].map(e => e.classList[1])]; });
      await browser.close(); return r.concat([fehler]); };
    gleich('Uhr 50 Minuten vor dem Einschlafen abgelegt: Fläche „ohne Uhr“ von 00:10 bis 01:00, davor die durchgestrichene Uhr, dann der Mond', await blatt(false), [[['ohne', 2.3, 11.5]], ['ohne', 'mond'], []]);
    gleich('Gegenfall: Uhr durchgehend am Arm → keine Fläche, nur der Mond', await blatt(true), [[], ['mond'], []]);
  }
  /* 14f. Blatt Stress, Audit 20./21.12. (Funde T2a-2, T2a-1). Daten wie in 14 (8:00 Puls 60, 8:05 Puls 95, 8:10 Puls 60), jetzt 8:12.
          Ablesen: Tipp auf die Kurve zeigt das Schild; kommt danach eine neue Messung (8:11), zeichnet das Blatt neu und das Schild bleibt stehen (bis v320 war es weg).
          Gegenfall: ohne abgelesenen Wert kommt durch die neue Messung kein Schild dazu.
          Hell: die Wörter „gering“ und „mittel“ und die Zahlen der Karte haben mindestens 4,5 : 1 gegen Weiß (v320: „gering“ #22D3EE = 1,8 : 1, „mittel“ #B8860B = 3,2 : 1).
          Gegenfall dunkel: „gering“ bleibt das helle Türkis (über 7 : 1 gegen Schwarz). */
  {
    const kp = naechte(); kp[TK].nq = 50; const a8 = new Date(2026, 11, 9, 8, 0).getTime();
    const blatt = async (hell, lesen) => {
      const { browser, page, fehler } = await oeffnen({ url, hell, uhr: new Date(2026, 11, 9, 8, 12), skript: huelle, daten: daten(kp) });
      await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stress', hr: [[a, 60], [a + 3e5, 95], [a + 6e5, 60]], hz: [], hv: [], st: [] }), a8); await page.waitForTimeout(150);
      await bereich(page, 'heute'); await page.waitForTimeout(100);
      const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
      const farben = await page.evaluate(() => { const rgb = e => { const c = getComputedStyle(e).color, m = c.match(/[\d.]+/g).slice(0, 3).map(Number); return /^color\(/.test(c) ? m.map(v => v * 255) : m; };
        document.body.insertAdjacentHTML('beforeend', '<span id="__st"><b class="st-zl"><b class="st0">1</b><b class="st1">1</b></b></span>'); const r = [...document.querySelectorAll('#__st b b')].map(rgb); document.querySelector('#__st').remove(); return r; });
      const kontrast = farben.map(c => hell ? 1.05 / (lum(c) + 0.05) : (lum(c) + 0.05) / 0.05);
      await page.click('#v-heute .st-card'); await page.waitForTimeout(300);
      const schild = () => page.evaluate(() => [...document.querySelectorAll('#an-body .g-scrub text')].map(t => t.textContent).join(' '));
      if (lesen) { const b = await page.evaluate(() => { const r = document.querySelector('#an-body .st-tag svg').getBoundingClientRect(); return { x: r.left + r.width * 0.337, y: r.top + r.height * 0.5 }; }); await page.mouse.move(b.x, b.y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(80); }
      const vor = await schild(), hap0 = await page.evaluate(() => window.__post.filter(m => m.art === 'haptik').length);
      await page.clock.runFor(6e3); await page.waitForTimeout(50);
      await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stressN', hr: [[a + 66e4, 95]], hz: [], hv: [], st: [] }), a8); await page.waitForTimeout(150);
      const hap = await page.evaluate(() => window.__post.filter(m => m.art === 'haptik').length) - hap0, balken = await page.evaluate(() => [...document.querySelectorAll('#an-body .st-zz em')].map(e => getComputedStyle(e).backgroundColor));
      const r = [vor, await schild(), await page.evaluate(() => JSON.parse(document.querySelector('#an-body .st-tag svg').dataset.pts).length), fehler.length]; await browser.close(); return [r, kontrast, hap, balken]; };
    const m = await blatt(true, true), g = await blatt(false, false);
    p.ok('abgelesener Wert bleibt nach einer neuen Messung stehen (Blatt hat danach vier Punkte)', m[0][0] !== '' && m[0][1] === m[0][0] && m[0][2] === 4 && m[0][3] === 0, JSON.stringify(m[0]));
    gleich('Gegenfall: nichts abgelesen → kein Schild, Blatt zeichnet neu', g[0], ['', '', 4, 0]);
    gleich('zweiter Durchgang (zweit4-1): das wieder hingestellte Schild schickt keinen Haptik-Impuls', m[2], 0);
    p.ok('Gegenfall dunkel: „gering“ und „mittel“ bleiben hell (über 7 : 1 gegen Schwarz)', g[1].every(k => k >= 7), g[1].map(k => k.toFixed(2)).join(' · '));
  }
  /* 14g. Stress des Tages löst die Sicherung von selbst nicht aus (Audit 21.12., T6-2). iPhone-App mit Sicherung (info mit sicherung), nichts eingetragen; dann kommt der Stress
          des Tages und wird gespeichert (sz). Nach 305 s (die App wartet fünf Minuten nach einer Änderung): keine Sicherung. Am Stand v320 ging eine hinaus. Gegenfall: sz steht im Speicher. */
  {
    const kp = naechte(); kp[TK].nq = 50; const a8 = new Date(2026, 11, 9, 8, 0).getTime();
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 8, 12), skript: huelle, daten: daten(kp) });
    await page.evaluate(() => window.TrackHuelle.info({ app: '4.4', health: 'an', sicherung: { t: Date.now(), aussen: 0, ordner: '', fehler: '', nochmal: false } })); await page.waitForTimeout(100);
    const s0 = await page.evaluate(() => window.__post.filter(m => m.art === 'sicherung').length);
    await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stress', hr: [[a, 60], [a + 3e5, 95], [a + 6e5, 60]], hz: [], hv: [], st: [] }), a8); await page.waitForTimeout(150);
    await page.clock.runFor(305e3); await page.waitForTimeout(100);
    const s1 = await page.evaluate(() => window.__post.filter(m => m.art === 'sicherung').length), sz = (await gespeichert(page)).T.kp[TK].sz;
    gleich('Stress gespeichert, aber keine Sicherung von selbst ausgelöst', [s1 - s0, Array.isArray(sz), fehler.length], [0, true, 0]);
    await browser.close();
  }
  /* 14h. Messung von gestern in der Antwort (seine Bilder 23.12.: Die Linie stand um ihre eigene Breite rechts neben der Karte). Health liefert zu „ab Mitternacht“ auch eine Messung, die
          davor begann und danach endete. Bis v333 nahm die Zeichnung den Tag der ersten Messung als Tagesanfang: alles lag 140 (Karte) und 330 (Blatt) zu weit rechts, und der Wert von gestern
          zählte bei Höchster und Ø mit. Hier: 8.12. 23:58 Puls 113 (Ruhepuls 50, Pulsmax 190: 45 % → 93), dann 00:02 bis 07:32 alle 5 min Puls 60 (9), jetzt 07:36.
          Richtig: letzter Punkt bei 452 ÷ 1440 · 140 = 43,9 und · 330 = 103,6, Höchster 9. Dasselbe, wenn die alte Messung erst mit dem Nachladen (stressN) kommt.
          Gegenfall: eine Messung genau um 00:00 gehört zu heute und zählt. */
  {
    const kp = naechte(); kp[TK].nq = 50; const m0 = new Date(2026, 11, 9, 0, 0).getTime(), M = 6e4;
    const karte = async (erste, spaet) => {
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 7, 36), skript: huelle, daten: daten(kp) });
      const hr = []; for (let t = m0 + 2 * M; t <= m0 + 452 * M; t += 5 * M) hr.push([t, 60]);
      await page.evaluate(h => window.TrackHuelle.nacht({ tag: 'stress', hr: h, hv: [], hz: [], st: [] }), spaet ? hr : [erste].concat(hr)); await page.waitForTimeout(150);
      if (spaet) { await page.clock.runFor(6e3); await page.waitForTimeout(50); await page.evaluate(h => window.TrackHuelle.nacht({ tag: 'stressN', hr: h, hv: [], hz: [], st: [] }), [erste, [m0 + 454 * M, 60]]); await page.waitForTimeout(150); }
      await bereich(page, 'heute'); await page.waitForTimeout(100);
      const k = await page.evaluate(() => { const c = document.querySelector('#v-heute .st-card').getBoundingClientRect(), l = document.querySelector('#v-heute .st-card .st-l'), r = l.getBoundingClientRect(), b = l.getBBox();
        return [Math.round((b.x + b.width) * 10) / 10, r.left >= c.left && r.right <= c.right, document.querySelector('#v-heute .st-card .st-zl b').textContent]; });
      await page.click('#v-heute .st-card'); await page.waitForTimeout(300);
      const b = await page.evaluate(() => { const p = JSON.parse(document.querySelector('#an-body .st-tag svg').dataset.pts); return [Math.round(p[0][0] * 10) / 10, Math.round(p[p.length - 1][0] * 10) / 10]; });
      const sz = (await gespeichert(page)).T.kp[TK].sz; await browser.close(); return [...k, ...b, sz[3], fehler.length]; };
    const g = [m0 - 2 * M, 113];
    gleich('Messung von gestern 23:58: die Linie liegt in der Karte und im Blatt an ihrer Uhrzeit, Höchster nur von heute', await karte(g), [43.9, true, '9', 0.5, 103.6, 9, 0]);
    gleich('… auch wenn sie erst beim Nachladen kommt', await karte(g, true), [44.1, true, '9', 0.5, 104, 9, 0]);
    gleich('Gegenfall: eine Messung um 00:00 gehört zu heute', await karte([m0, 113]), [43.9, true, '93', 0, 103.6, 93, 0]);
  }
  /* 14c. Tageslinie am Tag der Zeitumstellung, Audit 20./21.12. (Fund T1b-5), Zone Europe/Berlin. So 25.10.2026 hat 25 Stunden: Messungen in Ruhe 17:00–23:45 Winterzeit
          alle 5 min, jetzt 23:50. Die Linie teilt den Tag durch seine wahre Länge: 18:00 Uhr liegt 19 Stunden nach Mitternacht → X = 19 ÷ 25 × 330 = 250,8, genau über der
          Beschriftung „18:00“; der letzte Punkt (23:45, 24,75 Std) bei 326,7, also im Bild; auf der Karte von Heute (140 breit) bei 138,6. Am Stand v320 (feste 24 Stunden):
          Punkt bei 285, Beschriftung bei 270, letzter Punkt bei 371,3 (rechts aus der Karte), auf Heute 144,4.
          So 28.3.2027 hat 23 Stunden: 12:00 Uhr liegt 11 Stunden nach Mitternacht → X = 11 ÷ 23 × 330 = 157,8 (v320: Punkt 165, Beschriftung 180).
          Gegenfall: ein gewöhnlicher Tag (9.12.2026): 12:00 Uhr bei 180,0 und über „12:00“, wie bisher. */
  {
    const zeig = async (jetzt, tk, na, hr) => {
      const kp = { [tk]: { sl: 420, na, nb: na + 440 * 6e4, pw: 20, pr: 84, pk: 252, pt: 84, nh: 54, nv: 50, nq: 50 } };
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(jetzt), zone: 'Europe/Berlin', skript: huelle, daten: daten(kp) });
      const fragen = await page.evaluate(() => window.__post.filter(m => m.art === 'nacht' && /^stress/.test(m.tag)).map(m => m.tag));
      for (const tag of fragen) await page.evaluate(o => window.TrackHuelle.nacht(o), { tag, hr: tag === 'stress2' ? [] : hr, hz: [], hv: [], st: [] });
      await page.waitForTimeout(200);
      const mini = await page.evaluate(() => { const e = document.querySelector('#v-heute .st-card svg .g-end'), m = e && /^M(-?[\d.]+)/.exec(e.getAttribute('d')); return m ? Math.round(+m[1] * 10) / 10 : null; });   // Endpunkt der kleinen Linie
      await page.click('#v-heute .st-card'); await page.waitForTimeout(300);
      const z = await page.evaluate(() => { const sv = document.querySelector('#an-body .st-tag svg'), pts = JSON.parse(sv.dataset.pts || '[]'), r1 = v => Math.round(v * 10) / 10;
        return { p: Object.fromEntries(pts.map(q => [String(q[2]).slice(0, 5), r1(q[0])])), t: Object.fromEntries([...sv.querySelectorAll('text')].map(e => [e.textContent, r1(+e.getAttribute('x'))])), letzter: r1(pts[pts.length - 1][0]) }; });
      await browser.close(); return { z, mini, fehler };
    };
    const reihe = (a, b) => { const l = []; for (let t = a; t <= b; t += 3e5) l.push([t, 60]); return l; };
    let r = await zeig(Date.UTC(2026, 9, 25, 22, 50), '2026-10-25', Date.UTC(2026, 9, 24, 21, 30), reihe(Date.UTC(2026, 9, 25, 16, 0), Date.UTC(2026, 9, 25, 22, 45)));
    gleich('25-Stunden-Tag: Punkt von 18:00 über der Beschriftung „18:00“ (250,8), letzter Punkt im Bild (326,7), auf Heute 138,6', [r.z.p['18:00'], r.z.t['18:00'], r.z.letzter, r.mini, r.fehler], [250.8, 250.8, 326.7, 138.6, []]);
    r = await zeig(Date.UTC(2027, 2, 28, 10, 5), '2027-03-28', Date.UTC(2027, 2, 27, 22, 30), reihe(Date.UTC(2027, 2, 28, 6, 0), Date.UTC(2027, 2, 28, 10, 0)));
    gleich('23-Stunden-Tag: Punkt von 12:00 über der Beschriftung „12:00“ (157,8)', [r.z.p['12:00'], r.z.t['12:00'], r.fehler], [157.8, 157.8, []]);
    r = await zeig(Date.UTC(2026, 11, 9, 11, 5), '2026-12-09', Date.UTC(2026, 11, 8, 22, 30), reihe(Date.UTC(2026, 11, 9, 7, 0), Date.UTC(2026, 11, 9, 11, 0)));
    gleich('Gegenfall, gewöhnlicher Tag: 12:00 bei 165 und über „12:00“, 06:00 bei 82,5, 18:00 bei 247,5', [r.z.p['12:00'], r.z.t['12:00'], r.z.t['06:00'], r.z.t['18:00'], r.fehler], [165, 165, 82.5, 247.5, []]);
  }
  /* 14h. HRV stufenlos und geglättet (sein Wort 21.12., Audit „Bester Weg“ Rang 2). Ruhepuls 50, Pulsmax 190, nz 60, jetzt 8:12; eine Pulsmessung um 8:00 (60 → 9,2) oder 95 (→ 64,6).
          Neu: HRV = Median der letzten drei Messungen der 15 Minuten davor, auf der ln-Skala gegen die Basis, ±10 bei einem Viertel weniger oder einem Drittel mehr (ln 4/3), dazwischen
          stufenlos; auch im Schlaf. Bis v322: nur die jüngste Messung, unter 75 % +10, über 110 % −10, dazwischen 0, im Schlaf gar nicht.
          (a) RMSSD 54 (90 %): +3,7 → 13 (bis v322: 9). (b) 60, 60, 30: Median 60 → 0 → 9 (bis v322: die jüngste 30 → 19). (c) Puls 95, RMSSD 66 (110 %): −3,3 → 61 (bis v322: 55).
          (d) im Schlaf um 3:00 Puls 56 (2,9), RMSSD 40 um 2:58: +10 → 13 (bis v322: 3). Gegenfälle: (e) RMSSD 30 um 7:40, über 15 min alt: zählt nicht → 9.
          (f) RMSSD 40 (67 %) und 90 (150 %) bleiben begrenzt: 19 und 0 wie bisher. */
  {
    const kp = naechte(); kp[TK].nq = 50; kp[TK].nz = 60; const U = (h, m) => new Date(2026, 11, 9, h, m).getTime();
    const oeff = async (hr, hz) => { const o = await oeffnen({ url, uhr: new Date(2026, 11, 9, 8, 12), skript: huelle, daten: daten(kp) });
      await o.page.evaluate(d => window.TrackHuelle.nacht({ tag: 'stress', hr: d.hr, hz: d.hz, hv: [], st: [] }), { hr, hz }); await o.page.waitForTimeout(150);
      const x = (await gespeichert(o.page)).T.kp[TK]; await o.browser.close(); return [x.sz, o.fehler]; };
    const w = v => [[v, v, null, v, v], []];
    gleich('(a) stufenlos: RMSSD 90 % der Basis → +3,7 → 13', await oeff([[U(8, 0), 60]], [[U(7, 58), 54]]), w(13));
    gleich('(b) geglättet: 60, 60, 30 → Median 60 → 9, nicht 19', await oeff([[U(8, 0), 60]], [[U(7, 50), 60], [U(7, 54), 60], [U(7, 58), 30]]), w(9));
    gleich('(c) nach oben gleich stufenlos: Puls 95, RMSSD 110 % → −3,3 → 61', await oeff([[U(8, 0), 95]], [[U(7, 58), 66]]), w(61));
    gleich('(d) auch im Schlaf: 3:00 Puls 56, RMSSD 40 → 13', await oeff([[U(3, 0), 56]], [[U(2, 58), 40]]), [[13, null, 13, 13, 13], []]);
    gleich('Gegenfall (e): HRV über 15 min alt zählt nicht → 9', await oeff([[U(8, 0), 60]], [[U(7, 40), 30]]), w(9));
    gleich('Gegenfall (f): weit darunter und darüber begrenzt wie bisher: 19 und 0', [(await oeff([[U(8, 0), 60]], [[U(7, 58), 40]]))[0][0], (await oeff([[U(8, 0), 60]], [[U(7, 58), 90]]))[0][0]], [19, 0]);
  }
  /* 15. [DIAG-st01] Messpunkt Puls (20.12.): nur Zeiten und Zähler. Nacht bis 5:20, Training 6:00–7:00 (zt), jetzt 8:12.
         Puls im Schlaf 4:00–4:55 alle 5 min (12, Abstand 300 s), im Training 6:00–6:10 alle 5 s (121, Abstand 5), danach 8:00–8:10 alle 30 s (21, Abstand 30); RMSSD 8:00, 8:05, 8:10.
         Erster Abruf: Abstände je Zustand, Messungen je Stunde, Alter der jüngsten Messung beim Öffnen (8:10 → rund 120 s).
         Nach 70 s kommt eine Messung, die 20 s alt ist → Fach 15–30 s (a, App schon lange offen). Gegenfall: dieselbe Antwort noch einmal zählt nichts.
         Nach dem Zurückkommen (visibilitychange) zählt eine 3 s alte Messung im Aufholen (c). Das Dokument geht an den Server und trägt nur diese Zähler. */
  {
    const kp = naechte(); kp[TK].nq = 50; const m0 = new Date(2026, 11, 9, 0, 0).getTime(), H = 36e5;
    const d = Object.assign(daten(kp), { K: { ex: { a: { n: 'Bankdrücken' } }, log: { [TK]: { a: [[60, 8]] } }, plans: {}, meta: { [TK]: { dur: 3600, plan: null, zt: [[m0 + 6 * H, m0 + 7 * H]] } }, live: null } });
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 8, 12), skript: huelle, daten: d });
    await page.evaluate(([m0, H]) => { const hr = []; for (let t = m0 + 4 * H; t < m0 + 5 * H; t += 3e5) hr.push([t, 52]); for (let t = m0 + 6 * H; t <= m0 + 6 * H + 6e5; t += 5e3) hr.push([t, 120]); for (let t = m0 + 8 * H; t <= m0 + 8 * H + 6e5; t += 3e4) hr.push([t, 60]);
      window.TrackHuelle.nacht({ tag: 'stress', hr, hz: [[m0 + 8 * H, 60], [m0 + 8 * H + 3e5, 60], [m0 + 8 * H + 6e5, 60]], hv: [], st: [] }); }, [m0, H]); await page.waitForTimeout(150);
    const dp = () => page.evaluate(k => (JSON.parse(localStorage.getItem('takt.diagp') || '{}'))[k] || null, TK);
    let x = await dp();
    gleich('Messpunkt: Abstände je Zustand (Schlaf 12 × 300 s, Training 121 × 5 s, sonst 21 × 30 s; RMSSD 3 × 300 s; SDNN keine)', x && [x.k.hr.s, x.k.hr.t, x.k.hr.r, x.k.hz.r, x.k.hv.r], [[12, 300, 300, 300], [121, 5, 5, 5], [21, 30, 30, 30], [3, 300, 300, 300], [0, null, null, null]]);
    gleich('Messpunkt: Messungen je Stunde (4 Uhr 12, 6 Uhr 121, 8 Uhr 21) und Alter der jüngsten beim Öffnen (8:12, rund 120 s)', x && [x.h.hr[4], x.h.hr[6], x.h.hr[8], x.o.length, x.o[0][0], x.o[0][1] >= 120 && x.o[0][1] <= 126, x.o[0][2] >= 120 && x.o[0][2] <= 126], [12, 121, 21, 1, 492, true, true]);
    await page.clock.runFor(70e3); await page.waitForTimeout(50);
    const neu = alter => page.evaluate(al => { const t = Math.round((Date.now() - al) / 1000) * 1000; window.__t = window.__t || t; window.TrackHuelle.nacht({ tag: 'stressN', hr: [[al === 20000 ? window.__t : t, 60]], hz: [], hv: [], st: [] }); }, alter).then(() => page.waitForTimeout(120));
    await neu(20000); x = await dp();
    gleich('Messpunkt: neue Messung, 20 s alt, App lange offen → Fach 15–30 s (a)', [x.a && x.a.hr, x.c || null], [[0, 0, 1, 0, 0, 0, 0, 0, 0, 0], null]);
    await page.clock.runFor(6e3); await page.waitForTimeout(50); await neu(20000); x = await dp();
    gleich('Gegenfall: dieselbe Messung noch einmal zählt nicht', x.a.hr, [0, 0, 1, 0, 0, 0, 0, 0, 0, 0]);
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await page.clock.runFor(6e3); await page.waitForTimeout(50);
    await neu(3000); x = await dp();
    gleich('nach dem Zurückkommen: eine 3 s alte Messung zählt im Aufholen (c), a bleibt', [x.c && x.c.hr, x.a.hr], [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0, 0, 0]]);
    await page.evaluate(() => { window.TrackHuelle.info({ app: '4.4', health: 'an', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 200, doc: { name: 'lernuhr-heute', geaendert: 1, inhalt: { tag: '2026-12-09' } } }); window.TrackHuelle.hochladen(); });
    await page.waitForTimeout(300);
    gleich('Messpunkt geht an den Server, nur mit Zählern und Zeiten; nichts davon in den gespeicherten Daten', [await page.evaluate(k => { const m = window.__post.filter(x => x.art === 'server').pop(), o = m && JSON.parse(m.docs['track-diagnose-puls'] || '{}'); return o && o.tage && Object.keys(o.tage[k] || {}).sort().join(); }, TK), /diag|"k":\{"hr"/.test(JSON.stringify(await gespeichert(page)))], ['a,c,h,k,o', false]);
    /* [DIAG-st02] Rohwerte des Tages: alle 155 Pulsmessungen (12 + 121 + 21 + die nachgeladene von 8:12:50), Zeiten in Sekunden seit Mitternacht, Training 6–7 Uhr, Schlaf bis 5:20 */
    gleich('Rohwerte des Tages gehen an den Server (Puls, RMSSD, Training, Schlaf, Basis, gerechneter Stress)', await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(), o = m && JSON.parse(m.docs['track-tag-2026-12-09'] || 'null');
      return o && [o.puls.length >= 155, o.puls[0], o.hrv_rmssd.map(q => q[0]), o.training, o.schlaf && o.schlaf[1], o.basis.ruhepuls, o.stress.length > 0]; }), [true, [14400, 52], [28800, 29100, 29400], [[21600, 25200]], 19200, 50, true]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 15b. [DIAG-st01], Audit 20./21.12. (Fund T10-3): Eine Lücke über ein Training hinweg ist keine Lücke „im Alltag“. Nacht bis 5:20, Training 6:00–7:00, jetzt 8:42.
          RMSSD in Ruhe 5:30–5:55 alle 5 min (6), im Training keine, dann 7:05–7:30 alle 5 min (6), dann 7:50 (Lücke 20 min ohne Training), 7:55, 8:00.
          Abstände in Ruhe: 5 × 300 + 5 × 300 + 1200 + 300 + 300 = 13 Abstände; die 70 min von 5:55 bis 7:05 liegen über dem Training und zählen nicht.
          Sortiert: 12 × 300, 1200 → üblich 300, 90 % (Platz 11 von 13) 300, längster 1200. Am Stand v320: 14 Abstände, längster 4200.
          Gegenfall: die echte Lücke von 20 min ohne Training (7:30 → 7:50) bleibt gezählt (längster 1200). */
  {
    const kp = naechte(); kp[TK].nq = 50; const m0 = new Date(2026, 11, 9, 0, 0).getTime(), H = 36e5, M = 6e4;
    const d = Object.assign(daten(kp), { K: { ex: { a: { n: 'Bankdrücken' } }, log: { [TK]: { a: [[60, 8]] } }, plans: {}, meta: { [TK]: { dur: 3600, plan: null, zt: [[m0 + 6 * H, m0 + 7 * H]] } }, live: null } });
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 8, 42), skript: huelle, daten: d });
    await page.evaluate(([m0, H, M]) => { const hz = [], hr = []; for (let t = m0 + 5 * H + 30 * M; t <= m0 + 5 * H + 55 * M; t += 5 * M) hz.push([t, 60]); for (let t = m0 + 7 * H + 5 * M; t <= m0 + 7 * H + 30 * M; t += 5 * M) hz.push([t, 60]);
      [50, 55, 60].forEach(m => hz.push([m0 + 7 * H + m * M, 60])); for (let t = m0 + 8 * H; t <= m0 + 8 * H + 40 * M; t += M) hr.push([t, 60]);
      window.TrackHuelle.nacht({ tag: 'stress', hr, hz, hv: [], st: [] }); }, [m0, H, M]); await page.waitForTimeout(150);
    const x = await page.evaluate(k => (JSON.parse(localStorage.getItem('takt.diagp') || '{}'))[k] || null, TK);
    gleich('Messpunkt: Lücke über ein Training zählt nicht als Lücke in Ruhe (15 Messungen, üblich 300 s, längster 1200 s statt 4200)', x && x.k.hz.r, [15, 300, 300, 1200]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  p.ende();
});
