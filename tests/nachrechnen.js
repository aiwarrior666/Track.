// Nachrechnen (Audit 20.12., Teil 7: Mutationsprobe). Die Reihen davor merkten nicht, wenn eine Rechnung verfälscht wurde (Gewichte der Erholung, Ziel und Verhältnis der Belastung,
// Felder im Dokument track-heute, Urteil zum Lauf, Grenzen im Schlafscore und im Stress). Hier steht je Regel ein Fall mit FESTER Erwartung, von Hand gerechnet (die Rechnung steht
// über dem Fall), geprüft an der Anzeige, am gespeicherten Stand und am Dokument für den Server; wo ein Datum die Grenze zieht, ein Fall an der Grenze und einer daneben.
// Die Uhr steht fest: Mittwoch, 9.12.2026, 10:00. Alle Werte sind erfunden. Jede Zahl ist von Hand nachgerechnet (unabhängiger Rechner mit eigener Φ, nicht mit Funktionen der App).
// Aufruf: node tests/nachrechnen.js · NUR=erholung,belastung,stress,puls,server,cardio,schlaf,ausbau für einzelne Abschnitte. Regeln: PLAN-BELASTUNG.md, PLAN-CARDIO.md und die Kommentare in index.html.
const { oeffnen, text, bereich, gespeichert, blaetterZu, pruefer, lauf } = require('./lib');

const url = process.env.ALT ? 'file://' + require('path').resolve(process.env.ALT, 'index.html') : undefined;
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const MI = new Date(2026, 11, 9, 10, 0), TK = '2026-12-09';
const pad = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const vor = i => key(new Date(2026, 11, 9 - i));   // i Tage vor dem 9.12.2026
const daten = (kp, mehr) => Object.assign({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: {} }, T: { runs: {}, hk: {}, vo: {}, kp } }, mehr || {});
/* Neue Daten in dieselbe Seite: speichern, neu laden (spart je Fall einen Browser) */
/* mga 0: ohne Morgen-Abfrage (wie in lib.js), sonst verdeckte sie in der nachgestellten iPhone-App die Zahlen */
const laden = async (page, d) => { d = Object.assign({}, d, { E: Object.assign({ mga: 0 }, d.E) }); await page.evaluate(x => localStorage.setItem('takt.v1', JSON.stringify(x)), d); await page.reload(); await page.waitForTimeout(250); };
const unter = async (page, v) => { await bereich(page, 'gewicht'); const b = await page.$('#v-gewicht [data-g="sub"][data-v="' + v + '"]'); if (b && (await b.getAttribute('aria-pressed')) !== 'true') { await b.click(); await page.waitForTimeout(100); } };
const kachel = (page, k) => text(page, '#v-gewicht .gwk[data-v="' + k + '"] b');
/* Dokument track-heute, wie es an den Server ginge (nachgestellte iPhone-App ab 3.5 mit verbundenem Schlüssel) */
const heuteDoc = async page => {
  await page.evaluate(() => { window.TrackHuelle.info({ app: '4.4', server: { t: 0, s: 0 }, kalender: 'aus' }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.__post.length = 0; window.TrackHuelle.hochladen(); });
  await page.waitForTimeout(150);
  const m = await page.evaluate(() => window.__post.filter(x => x.art === 'server').pop());
  return m && m.docs && m.docs['track-heute'] ? JSON.parse(m.docs['track-heute']) : null;
};

/* ---------- Erholung: erfundene Nächte ----------
   Nacht i Tage vor heute (0 = heute): Einschlafen 23:30 am Abend davor, dazu HRV (nv, SDNN), Ruhepuls der Nacht (nq), Schlaf in Minuten (sl). Ohne Phasen ist sl die geschlafene Zeit. */
const nacht = (i, w) => { const a = new Date(2026, 11, 8 - i, 23, 30).getTime(); return Object.assign({ na: a, nb: a + (w.sl + 20) * 6e4 }, w); };
/* Verlauf „Wechsel“: n Nächte vor heute, ungerade Tage zurück HRV 40 · Ruhepuls 50 · Schlaf 7:00, gerade HRV 60 · Ruhepuls 54 · Schlaf 8:00 */
const wechsel = (n, heute, aend) => { const kp = {}; for (let i = n; i >= 1; i--) { const w = i % 2 ? { nv: 40, nq: 50, sl: 420 } : { nv: 60, nq: 54, sl: 480 }; if (aend) aend(i, w); kp[vor(i)] = nacht(i, w); } kp[TK] = nacht(0, heute); return kp; };

/* ---------- Belastung: Pulsstufen ----------
   hh[s] = Minuten bei 40 + 5·s bis 45 + 5·s Schlägen; Stufe 20 = 140–145 (Mitte 142,5), Stufe 12 = 100–105 (102,5), Stufe 9 = 85–90 (87,5), Stufe 30 = 190–195 */
const HH = o => { const h = Array(Math.max(...Object.keys(o).map(Number)) + 1).fill(0); for (const s in o) h[s] = o[s]; return h; };

lauf(async () => {
  const p = pruefer('Nachrechnen'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const nur = process.env.NUR ? process.env.NUR.split(',') : null, will = t => !nur || nur.includes(t);
  const alleFehler = [];

  /* ================= 1. Erholung: die Zahl im Ring =================
     Regel seit v335 (Kommentar über ER in index.html; ersetzt Gewichte, Trend und Kurve Φ(0,2 + 0,6·Z), die Sollwerte sind neu gerechnet): je Teil z = (Wert − Median) ÷ Breite,
     Breite = 1,2533 × mittlere Abweichung vom Median der Nächte aus den 60 Tagen davor, mindestens die Mindestbreite (HRV 0,05 im Logarithmus, Ruhepuls 1,5 Schläge), Grenzen ±3;
     HRV als ln, Ruhepuls umgedreht (tiefer = besser). Nacht = Mittel aus HRV und Ruhepuls; Woche = dasselbe im Schnitt der sechs Nächte davor, zählt nur unter null.
     Körper = 75 + 15 · Nacht + 15 · min(0, Woche) (− Atmung), 1 bis 100. Schlaf = geschlafen ÷ Bedarf (höchstens 1) · (1 − halber fehlender Anteil im Schnitt der sechs Nächte davor).
     Erholung = Körper · Schlaf. Stufen (seit dem großen Bau 21.12.): ab 90 optimal, ab 60 gut, ab 30 mäßig.
     Bedarf im Verlauf „Wechsel“: Schnitt 7:30, also ausgeruht (30 min unter 8 Std); acht freie Nächte, je vier mit 7:00 und 8:00 → Median 7:30 = 450.
     Die sechs Nächte davor: dreimal 420 (30 ÷ 450 = 6,67 % fehlen), dreimal 480 → Schnitt 3,33 % → Faktor 0,98333. Ihre HRV und ihr Puls heben sich auf (je ∓0,7979) → Woche 0.
     Verlauf „Wechsel“ (30 Nächte, je 15): ln 40 = 3,688879, ln 60 = 4,094345 → Median 3,891612, Abweichung je 0,202733 → Breite 1,2533 · 0,202733 = 0,254085.
       Ruhepuls 50/54 → Median 52, Abweichung 2 → Breite 2,5066.  */
  if (will('erholung')) {
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, daten: daten(wechsel(30, { nv: 90, nq: 52, sl: 450 })) });
    const ring = async () => { await unter(page, 'erholung'); return [(await text(page, '#v-gewicht .er-ring b')).replace(/\s/g, ''), await text(page, '#v-gewicht .er-kt b')]; };
    /* Nacht A: HRV 90, Ruhepuls 52 (= Median → 0), Schlaf 7:30 (= Bedarf → 1).
       HRV: (ln 90 − 3,891612) ÷ 0,254085 = (4,499810 − 3,891612) ÷ 0,254085 = 2,3937 → Nacht 1,1969 → Körper 75 + 17,95 = 92,95 · 0,98333 = 91,4 → 91 %, „optimal erholt“.
       (Zählte die HRV allein: 100 mal 0,98 = 98; mit Gewicht 0,7: 98.) */
    gleich('Erholung Nacht A (HRV weit über dem eigenen Bereich, Rest wie sonst): 91 %, optimal erholt', await ring(), ['91%', 'optimal erholt']);
    gleich('… die Zeilen der Karte: HRV, Ruhepuls, Schlaf mit ihren Werten (keine Atmung gemessen)', await page.$eval('#v-gewicht .er-kopf', e => e.dataset.teile.split('|')), ['HRV 90ms', 'Ruhepuls 52', 'Schlaf 7:30']);
    /* Nacht B: Ruhepuls im Verlauf immer 52 → Abweichung 0, es gilt die Mindestbreite 1,5; heute 49 → (52 − 49) ÷ 1,5 = +2.
       HRV 49: (ln 49 − 3,891612) ÷ 0,254085 = 0,0008 → Nacht 1,0004 → Körper 90,0. Schlaf 6:00 ÷ 7:30 = 0,8 · 0,98333 = 0,78667 → 70,8 → 71 %, „gut erholt“.
       (Mit Mindestbreite 3 statt 1,5: Ruhepuls +1 → 65 %.) */
    await laden(page, daten(wechsel(30, { nv: 49, nq: 49, sl: 360 }, (i, w) => { w.nq = 52; })));
    gleich('Erholung Nacht B (Ruhepuls 3 unter dem Median bei Mindestbreite 1,5; Schlaf 1:30 unter dem Bedarf): 71 %, gut erholt', await ring(), ['71%', 'gut erholt']);
    /* Nacht C: 60 Nächte. Tage 1–6 zurück HRV 30, Tage 7–30 im Wechsel 40/60 (je 12), Tage 31–60 HRV 80; Ruhepuls immer 52, Schlaf immer 7:30 (beide heute gleich → 0).
       Sortiert: 6 × ln 30 (3,401197), 12 × ln 40, 12 × ln 60, 30 × ln 80 (4,382027) → Median = (30. + 31. Wert) ÷ 2 = (4,094345 + 4,382027) ÷ 2 = 4,238186.
       Mittlere Abweichung: (6 · 0,836988 + 12 · 0,549306 + 12 · 0,143841 + 30 · 0,143841) ÷ 60 = 0,294249 → Breite 0,368782.
       HRV heute 60: (4,094345 − 4,238186) ÷ 0,368782 = −0,3900
       Nacht (−0,3900 + 0) ÷ 2 = −0,195 → −2,93. Woche: je (3,401197 − 4,238186) ÷ 0,368782 = −2,2696, halb −1,1348 → −17,02. Körper 55,05; Schlaf immer 7:30 = Bedarf → 55 %, „mäßig erholt“.
       (Ohne die Woche: 72 %.) */
    const nachtC = () => { const kp = {}; for (let i = 60; i >= 1; i--) kp[vor(i)] = nacht(i, { nv: i <= 6 ? 30 : i <= 30 ? (i % 2 ? 40 : 60) : 80, nq: 52, sl: 450 }); kp[TK] = nacht(0, { nv: 60, nq: 52, sl: 450 }); return kp; };
    await laden(page, daten(nachtC()));
    gleich('Erholung Nacht C (sechs schwache Nächte davor ziehen ab; Bereich aus 60 Tagen): 55 %, mäßig erholt', await ring(), ['55%', 'mäßig erholt']);
    /* Neue HRV-Art (RMSSD, Feld nz) erst ab 14 Nächten Verlauf (v331): Nacht A, dazu nz an heute und den 10 Tagen davor → es gilt weiter die bisherige HRV mit 30 Nächten: 91 % */
    { const kp = wechsel(30, { nv: 90, nq: 52, sl: 450, nz: 95 }, (i, w) => { if (i <= 10) w.nz = i % 2 ? 45 : 65; }); await laden(page, daten(kp));
      gleich('Erholung mit erst 10 Nächten RMSSD: rechnet mit der bisherigen HRV weiter, 91 %', await ring(), ['91%', 'optimal erholt']); }
    /* Grenze des Fensters: 14 Nächte mit HRV (im Wechsel 40/60, je 7) genau an den Tagen 47–60 zurück, heute HRV 60. Der 60. Tag zurück (10.10.) zählt noch.
       HRV: (4,094345 − 3,891612) ÷ 0,254085 = 0,7979 → Nacht 0,39895 → Körper 80,98; keine Nacht in der Woche davor. Schlaf 7:30 ÷ 8:00 (nur vier freie Nächte → Richtwert) = 0,9375 → 75,9 → 76 %.
       Daneben: dieselben 14 Nächte einen Tag früher (48–61 zurück) → nur 13 im Fenster → keine Erholung. */
    const rand = ab => { const kp = {}; for (let i = ab; i < ab + 14; i++) kp[vor(i)] = nacht(i, { nv: i % 2 ? 40 : 60, nq: 52, sl: 450 }); kp[TK] = nacht(0, { nv: 60, nq: 52, sl: 450 }); return kp; };
    await laden(page, daten(rand(47)));
    gleich('Erholung, Grenze: 14 Nächte HRV an den Tagen 47 bis 60 zurück zählen alle: 76 %, gut erholt', await ring(), ['76%', 'gut erholt']);
    await laden(page, daten(rand(48)));
    await unter(page, 'erholung');
    gleich('Erholung, daneben: dieselben Nächte einen Tag früher (48 bis 61 zurück) → nur 13 im Fenster, keine Zahl', !!(await page.$('#v-gewicht .er-ring')), false);
    gleich('Erholung: keine Fehler', fehler, []);
    await browser.close();
  }

  /* Erholung mit Filter gegen hohe Ausreißer (sein Wort 21.12., Audit „Bester Weg“ Rang 3, wie Bevel). Die Nacht von heute wie Nacht A (nv 90 aus Health, Ruhepuls 52, Schlaf 7:30),
     ihre Kurve aber 7 × 49 und ein Ausreißer 377: (7 · 49 + 377) ÷ 8 = 90. Gefiltert (auf der ln-Skala über Q3 + max(1,5 · IQR, ln 1,5)) bleibt 49: HRV (ln 49 − 3,891612) ÷ 0,254085
     = 0,0008 → Körper 75,0 · 0,98333 = 73,8 → 74 %, „gut erholt“ (ungefiltert 91 %).
     Gegenfälle: eine Kurve ohne Ausreißer (85 bis 95, Schnitt 90) ändert nichts (91 %); ein Wert nur 40 % über den übrigen (49 und 69) ist kein Ausreißer.
     Dazu der Wechsel auf RMSSD: Heute und drei Nächte davor mit nz (zu wenig Verlauf), 30 Nächte mit nv: Die Erholung rechnet mit SDNN weiter (wie Nacht A: 91 %) statt 14 Nächte
     ohne Zahl (bis v322 keine). */
  if (will('erholung')) {
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, skript: huelle, daten: daten(wechsel(30, { nv: 90, nq: 52, sl: 450 })) });
    const ring = async () => { await unter(page, 'erholung'); return [(await text(page, '#v-gewicht .er-ring b')).replace(/\s/g, ''), await text(page, '#v-gewicht .er-kt b')]; };
    const kurve = async hv => { await page.evaluate(([tag, hv]) => { const x = JSON.parse(localStorage.getItem('takt.v1')).T.kp[tag]; window.TrackHuelle.nacht({ tag, hr: [], hv: hv.map((v, i) => [x.na + (i + 1) * 30 * 6e4, v]), hz: [], o2: [], rr: [], ph: [] }); }, [TK, hv]); await page.waitForTimeout(200); };
    await kurve([49, 49, 49, 377, 49, 49, 49, 49]);
    gleich('Filter: der Ausreißer 377 fällt heraus, die Nacht zählt mit 49: 74 %, gut erholt', await ring(), ['74%', 'gut erholt']);
    gleich('… gespeichert: gefilterte HRV, Art, Wert aus Health (nv bleibt, wie Health ihn schickt)', (({ nf, nv }) => [nf, nv])((await gespeichert(page)).T.kp[TK]), [[49, 'nv', 90], 90]);
    await page.reload(); await page.waitForTimeout(250);
    gleich('… nach dem Neuladen ohne Kurve weiter 74 %', await ring(), ['74%', 'gut erholt']);
    await page.evaluate(tag => { const x = JSON.parse(localStorage.getItem('takt.v1')).T.kp[tag]; window.TrackHuelle.form({ kp: [{ d: tag, na: x.na, nb: x.nb, nv: 91 }] }); }, TK); await page.waitForTimeout(200);
    gleich('… Health schickt einen neuen Schnitt (91): der alte Filterwert gilt nicht mehr, bis die neue Kurve da ist', (await ring())[0] !== '74%', true);
    await laden(page, daten(wechsel(30, { nv: 90, nq: 52, sl: 450 })));
    await kurve([85, 95, 88, 92, 90, 90, 87, 93]);
    gleich('Gegenfall: Kurve ohne Ausreißer: 91 % wie ungefiltert, als geprüft gemerkt mit dem Schnitt aus Health', [await ring(), (await gespeichert(page)).T.kp[TK].nf || null], [['91%', 'optimal erholt'], [90, 'nv', 90]]);
    await kurve([49, 49, 49, 69, 49, 49, 49, 49]);
    gleich('Gegenfall: 69 neben 49 (40 % darüber) ist kein Ausreißer', (await gespeichert(page)).T.kp[TK].nf || null, [90, 'nv', 90]);
    await laden(page, daten(wechsel(30, { nv: 90, nq: 52, sl: 450, nz: 70 }, (i, w) => { if (i <= 3) w.nz = 60; })));
    gleich('Wechsel auf RMSSD mit zu wenig Verlauf: weiter mit SDNN, 91 %', await ring(), ['91%', 'optimal erholt']);
    gleich('Filter: keine Fehler', fehler, []);
    await browser.close();
  }

  /* ================= 2. Belastung =================
     Regel (Kommentar über BL_K): je Minute x · 0,64 · e^(b·x), x = (Mitte der Stufe − Ruhepuls) ÷ (Pulsmax − Ruhepuls), nur ab x = 0,3; b = 1,92 (Frau 1,67); Kraft je Satz nach Arbeit (seit 21.12.: 2 · Wdh · Gewicht ÷ bestes 1RM der Übung bis zu diesem Tag ÷ 7,5, zwischen 0,5 und 4; ohne Gewicht 2; bis v322 2 je Satz);
     Belastung = 100 · (1 − e^(−TRIMP ÷ 110)). Pulsmax 208 − 0,7 · Alter (ohne Geburtstag 190), höher, wenn die Uhr in den letzten 90 Tagen mehr gemessen hat (2 min in der Stufe
     und 1 min in der darunter: obere Kante der Stufe). Ruhepuls: rp des Tages, sonst Median der 7 Tage davor, sonst 60.
     Ziel (seit 21.12. ein Bereich, seine Wahl 3B): Mitte = Schnitt der Belastung der 14 Tage davor (ab 7 Tagen mit Werten) × Faktor der Erholung, stufenlos durch 17 → 0,6,
     50 → 0,85, 75 → 1,05, 92 → 1,2 (ohne Erholung 1), 20 bis 90; Bereich = Mitte ± 10, auf 5 gerundet. Gegen Ziel = Abstand zum Rand des Bereichs in Punkten.
     (Bis v322: 28 Tage, ein fester Faktor je Stufe, Gegen Ziel in Prozent vom Ziel.)
     Verhältnis = Schnitt TRIMP der letzten 7 Tage (mit heute) ÷ Schnitt der letzten 28 (mit heute), zwei Stellen; über 1,3 „steigt schnell“, über 1,5 „zu viel auf einmal“,
     unter 0,8 „unter normal“, sonst „normal“ (dieselben Wörter wie an jeder Kachel, seit v337; bis v336 „weniger als gewohnt“, „wie gewohnt“). */
  if (will('belastung')) {
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, skript: huelle, daten: daten({ [TK]: { rp: 50, hh: HH({ 20: 30, 12: 20, 9: 60 }) } }, { E: { geb: '1996-12-09', sex: 'm' } }) });
    const held = async () => { await unter(page, 'belastung'); await page.waitForTimeout(80); return [await text(page, '#v-gewicht .bl-hero .num'), await text(page, '#v-gewicht .bl-hero .sub')]; };
    const zahl = async () => (await held())[0];
    const leiste = () => page.$$eval('#v-gewicht .bl-hero .bl-z', l => l.map(e => e.textContent));   // seit Bausitzung 2 (1A) stehen die Grenzen des Ziels im Satz der Kopf-Karte, die Leiste ist ein Bogen
    /* a) Alter: geboren 9.12.1996, heute 9.12.2026 = 10 957 Tage ÷ 365,2425 = 29,99925 Jahre → Pulsmax 208 − 0,7 · 29,99925 = 187,0005. Ruhepuls 50 → Reserve 137,0005.
          30 min bei 142,5: x = 92,5 ÷ 137,0005 = 0,67518 → 0,67518 · 0,64 · e^(1,29635) = 0,43212 · 3,65592 = 1,57979 je min → 47,39
          20 min bei 102,5: x = 52,5 ÷ 137,0005 = 0,38321 → 0,38321 · 0,64 · e^(0,73577) = 0,24526 · 2,08709 = 0,51187 je min → 10,24
          60 min bei 87,5:  x = 37,5 ÷ 137,0005 = 0,27372 < 0,3 → zählt nicht
          TRIMP 57,63 → 100 · (1 − e^(−0,52391)) = 40,8 → 41 %.
          (Mit 220 − Alter = 190: 39 %. Mit Schwelle 0,5 fielen die 20 min weg: 35 %.) */
    gleich('Belastung: Pulsmax aus dem Alter (208 − 0,7 · 30 = 187), Stufe unter 30 % der Pulsreserve zählt nicht: 41 %', await zahl(), '41');
    /* b) Frau: a = 0,86 und b = 1,67 (beide Faktoren je Geschlecht seit dem Audit 21.12., T8-1).
          30 min: x = 0,67518 → 0,67518 · 0,86 · e^(1,67 · 0,67518) = 0,580655 · e^(1,127551) = 0,580655 · 3,08808 = 1,79310 je min → 53,79
          20 min: x = 0,38321 → 0,38321 · 0,86 · e^(1,67 · 0,38321) = 0,329561 · e^(0,639961) = 0,329561 · 1,89640 = 0,62498 je min → 12,50
          TRIMP 66,29 → 100 · (1 − e^(−0,602663)) = 45,3 → 45 %.  (b wie beim Mann 1,92 bei a = 0,86: 51 %; Faktoren wie beim Mann: 41 %) */
    await laden(page, daten({ [TK]: { rp: 50, hh: HH({ 20: 30, 12: 20, 9: 60 }) } }, { E: { geb: '1996-12-09', sex: 'w' } }));
    gleich('Belastung Frau (a = 0,86, b = 1,67), sonst gleich: 45 %', await zahl(), '45');
    /* c) Kraft nach Arbeit (sein Wort 21.12., Audit „Bester Weg“ Rang 8): drei Sätze 60 × 8 heute, keine frühere Einheit → bestes 1RM 60 · (1 + 8/30) = 76.
          Je Satz 2 · 8 · 60 ÷ 76 ÷ 7,5 = 1,6842 → 5,0526 → TRIMP 62,68 → 100 · (1 − e^(−0,56984)) = 43,4 → 43 % (bis v322 je Satz 2: 44 %) */
    const kr = log => ({ E: { geb: '1996-12-09', sex: 'm' }, K: { ex: { a: { n: 'Bankdrücken' } }, log, plans: {}, meta: { [TK]: { dur: 1800, plan: null } }, live: null } });
    await laden(page, daten({ [TK]: { rp: 50, hh: HH({ 20: 30, 12: 20, 9: 60 }) } }, kr({ [TK]: { a: [[60, 8], [60, 8], [60, 8]] } })));
    gleich('Belastung mit drei Sätzen Kraft nach Arbeit (je 1,68): 43 %', await zahl(), '43');
    /* Obergrenze je Satz 4 (v331): zehn Sätze 100 × 40 → 1RM 100 · (1 + 40/30) = 233,33 → je 2 · 40 · 100 ÷ 233,33 ÷ 7,5 = 4,571, zählt 4 → 40 → TRIMP 57,63 + 40 = 97,63 → 58,8 → 59 %
       (ohne Grenze 45,71 → 103,34 → 60,9 → 61 %) */
    await laden(page, daten({ [TK]: { rp: 50, hh: HH({ 20: 30, 12: 20, 9: 60 }) } }, kr({ [TK]: { a: Array(10).fill([100, 40]) } })));
    gleich('… ein Satz zählt höchstens 4: zehn Sätze 100 × 40 → 59 %', await zahl(), '59');
    /* Schwer und wenig: vier Sätze 100 × 5 (1RM 116,67, die beste Einheit ist diese): je 2 · 5 · 100 ÷ 116,67 ÷ 7,5 = 1,1429 → 4,571 → TRIMP 62,20 → 43,2 → 43 % (bis v322: 8 → 44,9 → 45 %).
       Leicht und viel nach einer schweren Einheit vor 10 Tagen (100 × 5, 1RM 116,67): drei Sätze 60 × 15 → je 2 · 15 · 60 ÷ 116,67 ÷ 7,5 = 2,0571 → 6,171 → TRIMP 63,80 → 44,0 → 44 %.
       Gegenfall: Sätze ohne Gewicht (Wdh allein) zählen wie bisher 2: drei Sätze 0 × 20 → 6 → 43,9 → 44 %. */
    await laden(page, daten({ [TK]: { rp: 50, hh: HH({ 20: 30, 12: 20, 9: 60 }) } }, kr({ [TK]: { a: [[100, 5], [100, 5], [100, 5], [100, 5]] } })));
    gleich('… vier schwere Sätze 100 × 5: 43 %', await zahl(), '43');
    await laden(page, daten({ [TK]: { rp: 50, hh: HH({ 20: 30, 12: 20, 9: 60 }) } }, kr({ [vor(10)]: { a: [[100, 5]] }, [TK]: { a: [[60, 15], [60, 15], [60, 15]] } })));
    gleich('… drei leichte Sätze 60 × 15 nach einer schweren Einheit: 44 %', await zahl(), '44');
    await laden(page, daten({ [TK]: { rp: 50, hh: HH({ 20: 30, 12: 20, 9: 60 }) } }, kr({ [TK]: { a: [[0, 20], [0, 20], [0, 20]] } })));
    gleich('Gegenfall: Sätze ohne Gewicht zählen je 2: 44 %', await zahl(), '44');

    /* d) Ruhepuls und gemessener Höchstpuls. Ohne Geburtstag Pulsmax 190. Heute kein Ruhepuls; davor 48 (1 Tag zurück), 52 (3), 58 (7), 40 (8: zählt nicht mehr) → Median 52.
          Vor 89 Tagen 2 min bei 195–200 und 1 min bei 190–195 → Pulsmax 195 (untere Kante, seit v331; bis v329 die obere: eine Zahl, die niemand gemessen hat).
          30 min bei 142,5: x = 90,5 ÷ 143 = 0,63287 → 0,63287 · 0,64 · e^(1,21510) = 0,40503 · 3,37064 = 1,36523 je min → 40,96 → 100 · (1 − e^(−0,37234)) = 31,1 → 31 %
          Daneben: vor 90 Tagen statt 89 → zählt nicht, Pulsmax 190: x = 90,5 ÷ 138 = 0,65580 → 0,41971 · e^(1,25913) = 0,41971 · 3,52236 = 1,47837 → 44,35 → 33,2 → 33 %
          Daneben: nur 1,9 min in der Stufe, oder die Stufe darunter leer → 33 %.
          (Ruhepuls fest 60: x = 82,5 ÷ 135 → 29 %. Zählte der 8. Tag zurück mit oder der 7. nicht: Median 50 → 32 %.) */
    const ruhe = { [vor(1)]: { rp: 48 }, [vor(3)]: { rp: 52 }, [vor(7)]: { rp: 58 }, [vor(8)]: { rp: 40 } };
    const mitMax = (tag, oben, darunter) => daten(Object.assign({}, ruhe, { [TK]: { hh: HH({ 20: 30 }) }, [vor(tag)]: { hh: HH({ 31: oben, 30: darunter }) } }));
    await laden(page, mitMax(89, 2, 1));
    gleich('Belastung: Ruhepuls = Median der 7 Tage davor (52), Höchstpuls vor 89 Tagen gemessen (195): 31 %', await zahl(), '31');
    await laden(page, mitMax(90, 2, 1));
    gleich('… daneben: gemessen vor 90 Tagen zählt nicht mehr (Pulsmax 190): 33 %', await zahl(), '33');
    await laden(page, mitMax(10, 1.9, 1));
    gleich('… nur 1,9 min in der Stufe: zählt nicht, 33 %', await zahl(), '33');
    await laden(page, mitMax(10, 5, 0));
    gleich('… Stufe darunter leer (einzelne Fehlmessung): zählt nicht, 33 %', await zahl(), '33');

    /* e) Ziel und Verhältnis. Ohne Geburtstag (Pulsmax 190), jeden Tag Ruhepuls 50 → bei 142,5: x = 92,5 ÷ 140 = 0,660714 → 0,660714 · 0,64 · e^(1,268571) = 0,422857 · 3,555770 = 1,503582 je min.
          60 min → TRIMP 90,215 → 100 · (1 − e^(−0,820136)) = 55,96 → 56 %;  90 min → TRIMP 135,322 → 100 · (1 − e^(−1,230204)) = 70,78 → 71 %.
          Heute und die 7 Tage davor je 90 min, Tage 8–28 zurück je 60 min, Tag 29 zurück 180 min (91 %: zählt nicht mehr).
          Ziel: 14 Tage davor (7 · 71 + 7 · 56) ÷ 14 = 63,5 → 64, Bereich (64 − 10) ÷ 5 = 10,8 → 11 · 5 = 55 bis 75. Heute 71 → „im Ziel“, Gegen Ziel ±0.
          (Bis v322 aus 28 Tagen: Ziel 60, „erreicht“, Gegen Ziel +18 %.)
          Verhältnis: 7 Tage (heute bis 6 zurück) 135,322; 28 Tage (heute bis 27 zurück): (8 · 135,322 + 20 · 90,215) ÷ 28 = 103,103 → 1,3125 → 1,31 → „steigt schnell“. */
    const last = (lang, mehr) => { const kp = {}; for (let i = 28; i >= 0; i--) kp[vor(i)] = { rp: 50, hh: HH({ 20: i <= lang ? 90 : 60 }) }; kp[vor(29)] = { rp: 50, hh: HH({ 20: 180 }) }; return Object.assign(kp, mehr || {}); };
    await laden(page, daten(last(7)));
    gleich('Belastung 71 %, Ziel 55–75 (Schnitt der 14 Tage davor 63,5 → 64), im Ziel', [await held(), await leiste()], [['71', 'im Ziel'], ['55', '75']]);
    gleich('Kachel Verhältnis 1,31 „steigt schnell“ (7 Tage ÷ 28 Tage), Gegen Ziel ±0 im Ziel', [await kachel(page, 'vh'), await text(page, '#v-gewicht .gwk[data-v="vh"] .gw-s'), await kachel(page, 'lz'), await text(page, '#v-gewicht .gwk[data-v="lz"] .gw-s')], ['1,31', 'steigt schnell', '±0Punkte', 'im Ziel']);
    { const d = await heuteDoc(page);
      gleich('Server track-heute: belastung mit Prozent, Ziel, Bereich und Verhältnis', d && d.koerper.belastung, { prozent: 71, ziel_prozent: 64, ziel_bereich: [55, 75], verhaeltnis_7_zu_28: 1.31 }); }
    /* Grenze des Fensters: Tage 1–14 zurück je 60 min (56 %), Tag 15 zurück 180 min (91 %), heute 90 min. Mitte 56 → 45–65, heute 71 → 6 über dem Ziel.
       Zählte der 15. Tag mit: (14 · 56 + 91) ÷ 15 = 58,3 → 58 (so rechnete v322 mit 28 Tagen). */
    { const kp = {}; for (let i = 14; i >= 1; i--) kp[vor(i)] = { rp: 50, hh: HH({ 20: 60 }) }; kp[vor(15)] = { rp: 50, hh: HH({ 20: 180 }) }; kp[TK] = { rp: 50, hh: HH({ 20: 90 }) };
      await laden(page, daten(kp)); const d = await heuteDoc(page);
      gleich('Ziel nur aus den 14 Tagen davor: der 15. zählt nicht (Mitte 56, nicht 58), 6 über dem Ziel', [await held(), d && d.koerper.belastung.ziel_prozent], [['71', '6 darüber'], 56]); }
    /* Daneben: nur heute und 4 Tage davor 90 min → 7 Tage: (5 · 135,322 + 2 · 90,215) ÷ 7 = 122,434; 28 Tage: (5 · 135,322 + 23 · 90,215) ÷ 28 = 98,270 → 1,2459 → 1,25 → „normal“.
       Ziel: (4 · 71 + 10 · 56) ÷ 14 = 60,29 → 60 → 50–70; heute 71 → 1 über dem Ziel, Gegen Ziel +1. */
    await laden(page, daten(last(4)));
    gleich('… Verhältnis 1,25 heißt noch „normal“ (Grenze 1,3), Ziel 50–70, 1 darüber', [await held(), await leiste(), await kachel(page, 'vh'), await text(page, '#v-gewicht .gwk[data-v="vh"] .gw-s'), await kachel(page, 'lz')], [['71', '1 darüber'], ['50', '70'], '1,25', 'normal', '+1Punkt']);
    /* Wortlaut an den Enden: 60 min = x, dann sind 180 min = 3x und 30 min = x ÷ 2 (gleiche Stufe). Heute und sechs Tage davor 180 min, Tage 7–27 zurück 60 min:
       7 Tage 3x; 28 Tage (7 · 3x + 21 · x) ÷ 28 = 1,5x → 2,00 → „zu viel auf einmal“. Mit 30 min: 0,5x ÷ ((3,5x + 21x) ÷ 28) = 0,5 ÷ 0,875 = 0,571 → 0,57 → „unter normal“. */
    { const woche = min => { const kp = {}; for (let i = 27; i >= 0; i--) kp[vor(i)] = { rp: 50, hh: HH({ 20: i <= 6 ? min : 60 }) }; return kp; };
      await laden(page, daten(woche(180))); await unter(page, 'belastung');
      gleich('Verhältnis 2,00: „zu viel auf einmal“', [await kachel(page, 'vh'), await text(page, '#v-gewicht .gwk[data-v="vh"] .gw-s')], ['2,00', 'zu viel auf einmal']);
      await laden(page, daten(woche(30))); await unter(page, 'belastung');
      gleich('Verhältnis 0,57: heute ohne „unter normal“, der Tag läuft noch (v338)', [await kachel(page, 'vh'), await page.$$eval('#v-gewicht .gwk[data-v="vh"] .gw-s', l => l.length)], ['0,57', 0]); }
    /* Mit Erholung: 20 Nächte HRV immer 50 (Abweichung 0 → Mindestbreite 0,05), heute 48: HRV (ln 48 − ln 50) ÷ 0,05 = −0,040822 ÷ 0,05 = −0,8164;
       kein Ruhepuls und kein Schlaf gemessen: Die HRV zählt allein → 75 − 12,25 = 62,75 → 63 %, gut erholt.
       Faktor stufenlos: 0,85 + (63 − 50) ÷ 25 · 0,2 = 0,954, geteilt durch den gewohnten (nur sechs Tage davor mit Erholung → der einer normalen Nacht, 75 %: 1,05).
       Ziel 63,5 · 0,954 ÷ 1,05 = 57,7 → 58 → 50–70; heute 71 → 1 über dem Ziel (bis v334 mit 43 %: 55, 45–65). */
    { const kp = last(7); for (let i = 20; i >= 0; i--) kp[vor(i)].nv = i ? 50 : 48;
      await laden(page, daten(kp));
      const d = await heuteDoc(page);
      gleich('Ziel mit Erholung 63 % (Faktor stufenlos 0,954 gegen gewohnt 1,05): Mitte 58, 50–70, 1 darüber', [await held(), await leiste(), d && d.koerper.belastung.ziel_prozent], [['71', '1 darüber'], ['50', '70'], 58]);
      await bereich(page, 'heute'); await page.waitForTimeout(100);
      gleich('… die Erholung dazu zeigt auf Heute 63 %', await page.$$eval('#v-heute .tr-k', l => l.map(k => k.dataset.v + ' ' + k.querySelector('b').textContent).filter(x => /^erholung/.test(x))), ['erholung 63%']); }
    /* Sehr gut erholt (v331): 20 Nächte HRV 50, heute 55: ln 1,1 ÷ 0,05 = 1,9062 → 75 + 28,6 → höchstens 100 %. Faktor ab 92 % 1,2; Ziel 63,5 · 1,2 ÷ 1,05 = 72,6 → 73 → 65–85 */
    { const kp = last(7); for (let i = 20; i >= 0; i--) kp[vor(i)].nv = i ? 50 : 55;
      await laden(page, daten(kp)); const d = await heuteDoc(page);
      gleich('Ziel mit Erholung 100 %: Mitte 73, 65–85, im Ziel', [await held(), await leiste(), d && d.koerper.belastung.ziel_prozent], [['71', 'im Ziel'], ['65', '85'], 73]); }
    /* Bestes 1RM nur aus Einheiten bis zu dem Tag (v331): 14 Tage davor je 60 min (TRIMP 90,215) und zehn Sätze 60 × 15 → 1RM 90 → je 2 · 15 · 60 ÷ 90 ÷ 7,5 = 2,6667 → 26,67 → 116,88 → 65,4 → 65 %.
       Heute eine schwere Einheit 200 × 5 (1RM 233,3) ändert die Tage davor nicht: Ziel 65 (zählte sie rückwirkend: je 1,029 → 100,5 → 59,9 → 60) */
    { const kp = {}, log = { [TK]: { a: [[200, 5]] } }; for (let i = 14; i >= 0; i--) { kp[vor(i)] = { rp: 50, hh: HH({ 20: 60 }) }; if (i) log[vor(i)] = { a: Array(10).fill([60, 15]) }; }
      await laden(page, daten(kp, { K: { ex: { a: { n: 'Bankdrücken' } }, log, plans: {}, meta: {}, live: null } })); const d = await heuteDoc(page);
      gleich('Eine schwere Einheit von heute ändert die Tage davor nicht: Ziel 65', d && d.koerper.belastung.ziel_prozent, 65); }
    /* Grenzen des Ziels: 28 Tage je 180 min → TRIMP 270,64 → 100 · (1 − e^(−2,4604)) = 91,5 → 91 %; Schnitt 91 → Ziel höchstens 90 → 80–100, im Ziel.
       28 Tage je 10 min bei 102,5: x = 52,5 ÷ 140 = 0,375 → 0,375 · 0,64 · e^(0,72) = 0,24 · 2,054433 = 0,493064 je min → 4,93 → 4,4 → 4 %; Schnitt 4 → Ziel mindestens 20 → 10–30, noch 6. */
    { const kp = {}; for (let i = 28; i >= 0; i--) kp[vor(i)] = { rp: 50, hh: HH({ 20: 180 }) };
      await laden(page, daten(kp));
      gleich('Ziel höchstens 90 (Schnitt 91): 80–100, im Ziel', [await held(), await leiste()], [['91', 'im Ziel'], ['80', '100']]);
      for (let i = 28; i >= 0; i--) kp[vor(i)] = { rp: 50, hh: HH({ 12: 10 }) };
      await laden(page, daten(kp));
      gleich('Ziel mindestens 20 (Schnitt 4): 10–30, noch 6 bis zum Ziel', [await held(), await leiste()], [['4', 'noch 6'], ['10', '30']]); }
    /* Ab 7 Tagen mit Werten: sechs Tage davor → kein Ziel, keine Leiste; sieben → Mitte 56 (Schnitt aus sieben Tagen mit 56 %) → 45–65, heute 71 → 6 über dem Ziel */
    { const kp = {}; for (let i = 6; i >= 0; i--) kp[vor(i)] = { rp: 50, hh: HH({ 20: i ? 60 : 90 }) };
      await laden(page, daten(kp));
      gleich('Ziel: mit sechs Tagen davor noch keins', [await held(), await leiste()], [['71', 'Ziel ab 7 Tagen mit Werten'], []]);
      kp[vor(7)] = { rp: 50, hh: HH({ 20: 60 }) };
      await laden(page, daten(kp));
      gleich('… mit sieben Tagen davor: 45–65, 6 über dem Ziel', [await held(), await leiste()], [['71', '6 darüber'], ['45', '65']]); }

    /* f) Belastung von heute live aus den Pulsmessungen (Antwort der iPhone-App auf die Anfrage „stress“): Zeit je Stufe = Zeit bis zur nächsten Messung, höchstens 10 min;
          die letzte Messung zählt 1 min. 8:00 Puls 142, 8:30 Puls 60: 10 min (nicht 30) bei 140–145, 1 min bei 60–65 (unter der Schwelle).
          Ruhepuls 50, Pulsmax 190: 10 · 1,503582 = 15,04 → 100 · (1 − e^(−0,13669)) = 12,8 → 13 % (mit 30 min: 34 %). */
    await laden(page, daten({ [TK]: { rp: 50 } }));
    await bereich(page, 'heute'); await page.waitForTimeout(150);
    await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stress', hr: [[a, 142], [a + 30 * 6e4, 60]], hv: [], st: [] }), new Date(2026, 11, 9, 8, 0).getTime());
    await page.waitForTimeout(200);
    gleich('Belastung live: eine Lücke von 30 min zählt höchstens 10 min in der Stufe: 13 %', await zahl(), '13');
    gleich('Belastung: keine Fehler', fehler, []);
    await browser.close();
  }

  /* ================= 3. Stress: Grenzen je Messung, Basis aus 60 Tagen, Dokument für den Server =================
     Regel (Kommentare über stBasis und stViertel): je Pulsmessung r = (Puls − Ruhe) ÷ (Pulsmax − Ruhe), Wert = (r − 0,03) ÷ 0,45 · 100, zwischen 0 und 100, gerundet.
     Rechnung seit v342 (PLAN-BELASTUNG.md, „Stress: große Analyse und Fassung zum Bauen“). Ruhe = Median des Ruhepulses der Nächte der letzten 60 Tage samt heute (ab 7 Nächten).
     Nächte: heute und die 6 Tage davor Ruhepuls 50 und HRV 50; an den Tagen 53–60 zurück Ruhepuls 60; am 61. Tag zurück 40 (zählt nicht).
       Im Fenster 7 × 50 und 8 × 60 → Median (8. von 15) = 60. Pulsmax 190 (kein Geburtstag) → halbe Reserve 65: Puls-Teil = (Puls − 60) ÷ 65; ohne HRV zählt er allein.
       Ohne frühere Tage gilt die Startskala: unter 0,45 v = 50 · (x + 0,1) ÷ 0,55, darüber v = 50 + 50 · (x − 0,45) ÷ 0,35.
     Je Stunde und Viertel ein Block aus drei gleichen Messungen, 75 min auseinander (was 65 min her ist, zählt nur noch 2^−13):
       1:00 86 → 0,4 → 45,5 → 45 · 2:15 104 → 0,676923 → 82,4 → 82 · 3:30 70 → 0,153846 → 23 · 4:45 77 → 0,261538 → 32,9 → 33 (gering, genau die Grenze) · 6:00 78 → 0,276923 → 34 (mittel, genau
       die Grenze) · 7:15 96 → 0,553846 → 64,8 → 65 · 8:30 97 → 0,569231 → 67 (hoch, genau die Grenze) · 9:45 130 → über 100 → 100 · 11:00 60 → 0 → 9
     Ø (45 + 82 + 23 + 33 + 34 + 65 + 67 + 100 + 9) ÷ 9 = 50,9 → 51; je Stufe drei Blöcke = 45 min = 33 %. */
  if (will('stress')) {
    const basis = ab => { const kp = {}; for (let i = 0; i <= 6; i++) kp[vor(i)] = { nq: 50, nv: 50 }; for (let i = ab; i < ab + 8; i++) kp[vor(i)] = { nq: 60 }; if (ab === 53) kp[vor(61)] = { nq: 40 }; return kp; };
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelle, daten: daten(basis(53)) });
    const um = (h, m) => new Date(2026, 11, 9, h, m).getTime();
    const tagHr = () => [].concat(...[86, 104, 70, 77, 78, 96, 97, 130, 60].map((x, k) => [0, 5, 10].map(i => [um(1, k * 75 + i), x])));
    const antwort = async (hr, hv) => { await page.evaluate(o => window.TrackHuelle.nacht({ tag: 'stress', hr: o.hr, hv: o.hv, st: [] }), { hr, hv }); await page.waitForTimeout(200); };
    await antwort(tagHr(), []);
    const sz = (await gespeichert(page)).T.kp[TK];
    gleich('Stress gespeichert: Ø 51, wach 51, im Schlaf keiner, höchster 100, niedrigster 9; je Stufe 45 min; Regel seit v342', [sz.sz, sz.sm, sz.sv], [[51, 51, null, 100, 9], [45, 45, 45], 3]);
    await bereich(page, 'heute'); await page.waitForTimeout(100);
    gleich('Heute, Karte Stress: jetzt 9 gering; höchster 100, niedrigster 9, Ø 51', [await text(page, '#v-heute .st-card .st-z b'), await text(page, '#v-heute .st-card .st-z span'), await page.$$eval('#v-heute .st-card .st-zl b', l => l.map(b => b.textContent))], ['9', 'gering', ['100', '9', '51']]);
    await page.click('#v-heute .st-card'); await page.waitForTimeout(300);
    gleich('Blatt Stress: Zeit je Stufe je 33 %', await page.$$eval('#an-body .st-zz b', l => l.map(b => b.textContent)), ['33%', '33%', '33%']);
    await blaetterZu(page);
    { const d = await heuteDoc(page);
      gleich('Server track-heute: stress mit höchstem 100 und niedrigstem 9, dazu was die Skala heißt und wie viele Tage sie kennt', d && d.koerper.stress, { schnitt: 51, wach: 51, im_schlaf: null, hoechster: 100, niedrigster: 9, minuten_gering_mittel_hoch: [45, 45, 45], skala: '0 ruhigster Schlaf, 50 normal wach, 100 höchste Werte ohne Training (eigene 30 Tage)', skala_tage: 0, sonst_um_diese_zeit: null }); }
    /* HRV ein Drittel: Puls 86 um 8:00 (0,4). Ohne RMSSD der Nächte gilt SDNN × 1,7 gegen 50: SDNN 25 um 7:58 → 1,7 · log10(2) = 0,511751 → x = 0,266667 + 0,170584 = 0,437250 → 48,8 → 49.
       Geglättet: 50 um 7:53 (0) und 25 um 7:58 → 0,511751 ÷ 2 = 0,255876 → x = 0,351959 → 41,1 → 41. 30 min alt (7:30): Gewicht ⅓ · 30 ÷ 45 = 0,222222 → 0,424834 → 47,7 → 48.
       Daneben 60 min alt (7:00): zählt nicht → 45. */
    const mitHrv = async l => { await laden(page, daten(basis(53))); await bereich(page, 'heute'); await page.waitForTimeout(100); await antwort([[um(8, 0), 86]], l); return (await gespeichert(page)).T.kp[TK].sz[0]; };
    gleich('Stress, HRV: halbe HRV → 49; davor eine normale → 41; 30 min alt → 48', [await mitHrv([[um(7, 58), 25]]), await mitHrv([[um(7, 53), 50], [um(7, 58), 25]]), await mitHrv([[um(7, 30), 25]])], [49, 41, 48]);
    gleich('… daneben: HRV 60 min alt zählt nicht → 45', await mitHrv([[um(7, 0), 25]]), 45);
    /* Grenze der Basis: nur die drei Messungen um 8:00 (Puls 86). Mit dem 60. Tag zurück im Fenster: Ruhe 60 → 45 (wie oben).
       Daneben: die acht Nächte mit Ruhepuls 60 einen Tag früher (54–61 zurück) → im Fenster 7 × 50 und 7 × 60 → Median 55 → 31 ÷ 67,5 = 0,459259 → 51,3 → 51.
       (Basis nur aus 30 Tagen: Ruhe 50 → 36 ÷ 70 → 59.) */
    await laden(page, daten(basis(53))); await bereich(page, 'heute'); await page.waitForTimeout(100);
    await antwort([[um(8, 0), 86], [um(8, 5), 86], [um(8, 10), 86]], []);
    gleich('Stress, Basis an der Grenze: Nächte bis 60 Tage zurück zählen (Ruhe 60) → 45', (await gespeichert(page)).T.kp[TK].sz, [45, 45, null, 45, 45]);
    await laden(page, daten(basis(54))); await bereich(page, 'heute'); await page.waitForTimeout(100);
    await antwort([[um(8, 0), 86], [um(8, 5), 86], [um(8, 10), 86]], []);
    gleich('… daneben: die Nacht 61 Tage zurück zählt nicht (Ruhe 55) → 51', (await gespeichert(page)).T.kp[TK].sz, [51, 51, null, 51, 51]);
    /* Basis erst ab 7 Nächten: heute Ruhepuls 50, die fünf Nächte davor 60 → sechs Nächte, es gilt die letzte Nacht (50): 36 ÷ 70 = 0,514286 → 59,2 → 59.
       Daneben: sechs Nächte davor mit 60 → sieben Nächte, Median 60 → 45. */
    const wenige = n => { const kp = { [TK]: { nq: 50 } }; for (let i = 1; i <= n; i++) kp[vor(i)] = { nq: 60 }; return kp; };
    const einzel = async (kp, hr, st, vo) => { await laden(page, daten(kp, vo ? { T: { runs: {}, hk: {}, vo, kp } } : undefined)); await bereich(page, 'heute'); await page.waitForTimeout(100);
      await page.evaluate(o => window.TrackHuelle.nacht({ tag: 'stress', hr: o.hr, hv: [], st: o.st }), { hr, st: st || [] }); await page.waitForTimeout(200); const x = (await gespeichert(page)).T.kp[TK]; return [x.sz, x.sm]; };
    const q = (h, m, puls) => [0, 5, 10].map(d => [um(h, m + d), puls]);
    gleich('Stress, Basis mit sechs Nächten: es gilt der Ruhepuls der letzten Nacht (50) → 59', (await einzel(wenige(5), q(8, 0, 86)))[0], [59, 59, null, 59, 59]);
    gleich('… daneben sieben Nächte: Median 60 → 45', (await einzel(wenige(6), q(8, 0, 86)))[0], [45, 45, null, 45, 45]);
    /* Schritte: Das Gehen selbst wird abgezogen: 2 · 0,07 × Schritte je Minute ÷ (VO2max − 3,5) vom Puls-Teil, VO2max ohne Wert 45. 8:00 Puls 86 → 45. 9:15, 9:18, 9:21 Puls 105 → 0,692308; um 9:14
       ein Stück mit 1000 Schritten (100 je Minute) → 0,337349 weg → 0,354959 → 41,4 → 41: Ø 43. Dieselben Schritte von Uhr und iPhone (zweimal 1000) → halbe Summe = 1000 → dasselbe.
       Mit VO2max 56 → 0,266667 weg → 0,425641 → 47,8 → 48: Ø 46,5 → 47. Ohne Schritte 84,6 → 85: Ø 65. */
    const weg = q(8, 0, 86).concat([15, 18, 21].map(m => [um(9, m), 105]));
    gleich('Stress: Gehen (100 Schritte je Minute) wird abgezogen, die Messungen bleiben (Ø 43, höchster 45)', await einzel(basis(53), weg, [[um(9, 14), 1000]]), [[43, 43, null, 45, 41], [0, 30, 0]]);
    gleich('… dieselben Schritte von Uhr und iPhone zählen einmal', await einzel(basis(53), weg, [[um(9, 14), 1000], [um(9, 14) + 1, 1000]]), [[43, 43, null, 45, 41], [0, 30, 0]]);
    gleich('… mit VO2max 56 kostet dasselbe Gehen weniger → Ø 47', (await einzel(basis(53), weg, [[um(9, 14), 1000]], { [vor(3)]: 56 }))[0], [47, 47, null, 48, 45]);
    gleich('… Gegenfall ohne Schritte: nichts abgezogen (Ø 65)', await einzel(basis(53), weg), [[65, 65, null, 85, 45], [0, 15, 15]]);
    /* Hoher Puls ohne Training zählt (v341). 8:00 Puls 130 → 100; 9:15 und 10:30 Puls 104 → 82; 11:45 Puls 86 → 45: Ø 309 ÷ 4 = 77,25 → 77. */
    gleich('Stress: hoher Puls ohne Training und die Zeit danach zählen (Ø 77)', await einzel(basis(53), q(8, 0, 130).concat(q(9, 15, 104), q(10, 30, 104), q(11, 45, 86))), [[77, 77, null, 100, 45], [0, 15, 45]]);
    /* Training, das nur die Uhr kennt. a) ab 10 Minuten durchgehend über 60 % der Reserve (Puls 140 → 0,615 der ganzen): 9:15 bis 9:25 fällt heraus, es bleiben 8:00 und 10:30 mit 45.
       Daneben nur 5 Minuten (9:15, 9:20; 9:25 Puls 86): zählt; 9:25 halb und halb (1,230769 + 0,4) ÷ 2 = 0,815385 → 100 → Ø (45 + 100 + 45) ÷ 3 = 63; mittel 30, hoch 15. */
    gleich('Training nur von der Uhr: 10 Minuten durchgehend über 60 % der Reserve fallen heraus', await einzel(basis(53), q(8, 0, 86).concat(q(9, 15, 140), q(10, 30, 86))), [[45, 45, null, 45, 45], [0, 30, 0]]);
    gleich('… daneben 5 Minuten: zählen (Ø 63, höchster 100)', await einzel(basis(53), q(8, 0, 86).concat([[um(9, 15), 140], [um(9, 20), 140], [um(9, 25), 86]], q(10, 30, 86))), [[63, 63, null, 100, 45], [0, 30, 15]]);
    /* b) dicht gemessen (alle 5 s) von 9:15:00 bis 9:25:00 mit Puls 100 (0,3077 der ganzen Reserve), dann 9:28 Puls 86: Die 10 Minuten fallen heraus, die Viertelstunde zählt noch 5 → alles 45, mittel 20.
       Daneben 5 s kürzer (595 s): zählt; Puls 100 → 0,615385 → 73,6 → 74; um 9:28 (185 s später) 0,4 + 0,215385 · 2^(−185/300) = 0,540466 → 62,9 → 63: Viertelstunde (120 · 74 + 63) ÷ 121 = 73,9
       → Ø (45 + 73,9) ÷ 2 = 59,5 → 59; mittel 15, hoch 15. Daneben 10 Minuten dicht, aber in Ruhe (Puls 70 → 0,153846 → 23, unter 20 % der Reserve): zählt; um 9:28
       0,4 − 0,246154 · 2^(−180/300) = 0,237596 → 30,7 → 31 → Ø (45 + 23,1) ÷ 2 = 34; gering 15, mittel 15. */
    const dicht = (n, puls) => q(8, 0, 86).concat(Array.from({ length: n }, (_, i) => [um(9, 15) + i * 5000, puls]), [[um(9, 28), 86]]);
    gleich('Training nur von der Uhr: 10 Minuten dicht gemessen fallen heraus, der Rest der Viertelstunde zählt', await einzel(basis(53), dicht(121, 100)), [[45, 45, null, 45, 45], [0, 20, 0]]);
    gleich('… daneben 5 s kürzer: zählt (Ø 59)', await einzel(basis(53), dicht(120, 100)), [[59, 59, null, 74, 45], [0, 15, 15]]);
    gleich('… daneben dicht gemessen in Ruhe (Puls 70): kein Training (Ø 34)', await einzel(basis(53), dicht(121, 70)), [[34, 34, null, 45, 23], [15, 15, 0]]);
    /* c) Grenzen (Prüfer 24.12.): Über 5 Std am Stück dicht gemessen ist kein Training, sondern eine Uhr, die immer dicht misst. 1:00 bis 6:01 alle 10 s Puls 100 → zählt, 74, 21 Viertelstunden;
       genau 5 Std fallen heraus, es bleibt 8:00 mit 45. Drei hohe Messungen mit 15 min Abstand sind nicht „durchgehend“ → zählen (100, 45 min); mit 10 min Abstand fallen sie heraus. */
    const lang = n => Array.from({ length: n }, (_, i) => [um(1, 0) + i * 1e4, 100]);
    gleich('Training nur von der Uhr: über 5 Std dicht zählt mit, genau 5 Std nicht', [await einzel(basis(53), lang(1807)), await einzel(basis(53), lang(1801).concat([[um(8, 0), 86]]))], [[[74, 74, null, 74, 74], [0, 0, 315]], [[45, 45, null, 45, 45], [0, 15, 0]]]);
    gleich('… drei hohe Messungen mit 15 min Abstand zählen, mit 10 min Abstand nicht', [await einzel(basis(53), [[um(8, 0), 140], [um(8, 15), 140], [um(8, 30), 140]]), await einzel(basis(53), [[um(8, 0), 140], [um(8, 10), 140], [um(8, 20), 140], [um(10, 30), 86]])], [[[100, 100, null, 100, 100], [0, 0, 45]], [[45, 45, null, 45, 45], [0, 15, 0]]]);
    gleich('Stress: keine Fehler', fehler, []);
    await browser.close();
  }

  /* ================= 3a. Stress gegen eine zweite Rechnung (tests/stressref.js) =================
     Dreimal 31 erfundene Tage mit fester Saat: Puls alle 2 bis 6 min, Nacht 23:10 bis 7:05, RMSSD alle 5 min nachts und mit Lücken am Tag, SDNN dazu und in den Lücken allein, Schritte, an jedem dritten
     Tag Training mit dichtem Puls. Die iPhone-App hier antwortet auf jede Frage aus diesen Messungen, auch auf das Nachholen der 30 Tage davor. Verglichen werden je Viertelstunde der Rohwert aller
     30 Tage und von heute, Ø, höchster, niedrigster und Minuten je Stufe auf der gelernten Skala, die drei Werte „sonst um diese Zeit“ an vier Uhrzeiten und der jüngste Wert. */
  if (will('stressref')) {
    const R = require('./stressref'), M = 6e4, m0 = i => new Date(2026, 11, 9 - i).getTime(), naechte = {}; for (let i = 0; i <= 40; i++) naechte[vor(i)] = { nq: 50, nz: 64, nv: 70, na: m0(i) - 50 * M, nb: m0(i) + 425 * M };
    await Promise.all([11, 23, 47].map(async saat => {
      let s = saat; const z = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, alle = { hr: [], hv: [], hz: [], st: [] }, zt = {}, meta = {};
      for (let i = 30; i >= 0; i--) { const a = m0(i), bis = i ? 1440 : 14 * 60 + 20, tr = i % 3 === 1 ? [a + 17 * 60 * M, a + (17 * 60 + 40 + Math.floor(z() * 30)) * M] : null, laune = (z() - 0.5) * 16, frei = t => !tr || t < tr[0] - M || t > tr[1] + M;   // eine Minute Abstand: Was die Uhr binnen 20 s danach misst, zählt sie noch zum Training (stVonUhr)
        if (tr) { zt[i] = [tr]; meta[vor(i)] = { dur: 2400, plan: null, zt: [tr] }; for (let t = tr[0]; t <= tr[1]; t += 5e3) alle.hr.push([t, Math.round(125 + 30 * z())]); }
        const lu = (9 + Math.floor(z() * 8)) * 60, gang = (8 + Math.floor(z() * 10)) * 60;
        for (let m = z() * 4; m < bis; m += 2 + z() * 4) { const t = Math.round(a + m * M), nachts = m < 425 || m >= 1390; if (frei(t)) alle.hr.push([t, Math.round((nachts ? 50 + z() * 7 : 72 + laune + 12 * Math.sin(m / 90) + z() * 14 + (m > gang && m < gang + 30 ? 25 : 0)) * 10) / 10]); }
        for (let m = 2; m < bis; m += 5) { const t = a + m * M, nachts = m < 425 || m >= 1390, wert = nachts ? 45 + z() * 60 : 18 + z() * 34; if (!frei(t)) continue; const luecke = m >= lu && m < lu + 200; if (!luecke && (nachts || z() < 0.6)) { alle.hz.push([t, Math.round(wert)]); alle.hv.push([t, Math.round(wert * 0.8 + 18)]); } else if (luecke && z() < 0.5) alle.hv.push([t, Math.round(30 + z() * 40)]); }
        for (let m = gang; m < Math.min(bis, gang + 30); m += 10) { const n = Math.round(600 + z() * 500); alle.st.push([a + m * M, n]); if (z() < 0.5) alle.st.push([a + m * M + 7e3, n]); } }
      for (const k in alle) alle[k].sort((a, b) => a[0] - b[0]);
      const skript = '(' + (A => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => { window.__post.push(o); if (o.art !== 'nacht' || !/^(stress|sn)/.test(o.tag)) return; const l = {}; for (const k in A) l[k] = A[k].filter(q => q[0] >= o.a && q[0] < o.b); setTimeout(() => window.TrackHuelle.nacht(Object.assign({ tag: o.tag }, l)), 1); } } } }; }) + ')(' + JSON.stringify(alle) + ')';
      const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 14, 20), skript, daten: daten(naechte, { K: { ex: { a: { n: 'Bankdrücken' } }, log: Object.fromEntries(Object.keys(meta).map(k => [k, { a: [[60, 8]] }])), plans: {}, meta, live: null }, T: { runs: {}, hk: {}, vo: { [vor(200)]: 52 }, kp: naechte } }) });
      await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await page.waitForTimeout(200); await page.clock.runFor(6e3);
      for (let i = 0; i < 80; i++) { await page.clock.runFor(50); await page.waitForTimeout(25); if (Object.values((await gespeichert(page)).T.kp).filter(y => y && y.sv >= 3 && y.s0 && y.sz).length >= 31) break; } await page.waitForTimeout(100);
      const kp = (await gespeichert(page)).T.kp, B = { ruhe: 50, max: 190, nz: 64, nv: 70, vo: 52 }, schlaf = i => [[m0(i) - 50 * M, m0(i) + 425 * M], [m0(i - 1) - 50 * M, m0(i - 1) + 425 * M]], tag = i => { const a = m0(i), l = {}; for (const k in alle) l[k] = alle[k].filter(q => q[0] >= a && q[0] < m0(i - 1)); return R.roh(l, B, { tr: zt[i] || [], schlaf: i ? schlaf(i) : [schlaf(0)[0]] }); };
      const ref = {}; for (let i = 0; i <= 30; i++) ref[i] = tag(i); const sx = i => R.viertel(ref[i], m0(i)), ab = (x, y) => x.length === y.length ? Math.max(...x.map((v, k) => v === null || y[k] === null ? (v === y[k] ? 0 : 999) : Math.abs(v - y[k]))) : 999;
      const tage = []; for (let i = 1; i <= 30; i++) tage.push({ sx: sx(i), m0: m0(i), schlaf: schlaf(i) }); const pu = R.punkte(tage), karte = R.skala(pu), h = R.tag(ref[0], karte, []), y = kp[TK];
      gleich('Saat ' + saat + ': Rohwerte aller 30 Tage und von heute wie in der zweiten Rechnung (Abweichung höchstens 1 ÷ 100 durch Runden); fertig sind alle außer gestern', [Math.max(...tage.map((d, k) => ab(d.sx, kp[vor(k + 1)].sx || []))) <= 1, ab(sx(0), y.sx) <= 1, tage.map((_, k) => kp[vor(k + 1)].sv).join('')], [true, true, '3' + '4'.repeat(29)]);
      const nah = (a, b, d) => a.length === b.length && a.every((v, k) => v === b[k] || (v !== null && b[k] !== null && Math.abs(v - b[k]) <= d));
      p.ok('Saat ' + saat + ': heute Ø, wach, Schlaf, höchster, niedrigster und Minuten auf der gelernten Skala', nah(y.sz, h.sz, 1) && nah(y.sm, h.sm, 6), JSON.stringify([y.sz, h.sz, y.sm, h.sm, pu]));
      const g = R.tag(ref[2], karte, zt[2] || []); p.ok('Saat ' + saat + ': ein früherer Tag steht auf derselben Skala', nah(kp[vor(2)].sz.slice(0, 3), g.sz.slice(0, 3), 2), JSON.stringify([kp[vor(2)].sz, g.sz]));
      const sonst = k => { const l = []; tage.forEach(d => { const w = d.sx.slice(k - 2, k + 3).filter(x => x !== null && x !== undefined); if (w.length) l.push(R.mittel(w) / 100); }); return Math.round(karte(R.anteil(l, 0.5))); };
      await bereich(page, 'heute'); await page.click('#v-heute .st-card'); await page.waitForTimeout(250); const pts = await page.evaluate(() => JSON.parse(document.querySelector('#an-body .st-tag svg').dataset.pts).map(q => q[2])), such = k => { const re = new RegExp('^' + String(Math.floor(k / 4)).padStart(2, '0') + ':'); const t = pts.find(x => re.test(x) && Math.floor(+x.slice(3, 5) / 15) === k % 4); return t ? +(t.match(/sonst (\d+)/) || [])[1] : null; };
      const st = [12, 33, 41, 52].map(k => [such(k), sonst(k)]); p.ok('Saat ' + saat + ': „sonst um diese Zeit“ um 3:00, 8:15, 10:15 und 13:00', st.every(q => q[0] != null && Math.abs(q[0] - q[1]) <= 1), JSON.stringify(st));
      gleich('Saat ' + saat + ': jüngster Wert auf der Karte', Math.abs(+(await text(page, '#v-heute .st-card .st-z b')) - h.letzte) <= 1, true); gleich('Saat ' + saat + ': keine Fehler', fehler, []); await browser.close(); }));
  }

  /* ================= 3b. Ein Maximal- und ein Ruhepuls für Zonen, Belastung und Stress (sein Wort 21.12., Audit T9-6) =================
     Sieben Nächte mit Ruhewert 50 (nq), Ruhepuls aus Health (T.rp) 60, Maximalpuls eingestellt 200, kein Geburtstag.
     Stress um 8:00, Puls 86: 36 ÷ 75 = 0,48 → 50 + 50 · 0,03 ÷ 0,35 = 54,3 → 54 (mit der Formel 190: 36 ÷ 70 → 59).
     Belastung und Stress nehmen dieselben Werte (Dokument track-tag: Basis Ruhepuls 50, Pulsmax 200; bis v322 190).
     Zonen: Ruhe 50, Max 200 → Zone 2 von 50 + 0,6 · 150 = 140 bis 50 + 0,7 · 150 = 155 (bis v322 mit T.rp 60: 144 bis 158).
     Ohne eingestellten Maximalpuls und ohne Geburtstag: 190 für alle, auch die Zonen (bis v322 dort mindestens 185) → Zone 2 von 134 bis 148. */
  if (will('puls')) {
    const kp = {}; for (let i = 0; i <= 6; i++) kp[vor(i)] = { nq: 50 };
    const runs = { r1: { d: vor(1), m: 5000, s: 1800, hr: 140, a: 'z2', dv: 3, hz: [130].concat(Array(20).fill(60)) } };
    const mit = cmax => daten(kp, { T: { runs, hk: {}, vo: {}, kp, rp: 60 }, E: cmax ? { cMax: cmax } : {} });
    const { browser, page, fehler } = await oeffnen({ url, uhr: new Date(2026, 11, 9, 12, 0), skript: huelle, daten: mit(200) });
    await page.evaluate(a => window.TrackHuelle.nacht({ tag: 'stress', hr: [[a, 86]], hv: [], st: [] }), new Date(2026, 11, 9, 8, 0).getTime()); await page.waitForTimeout(200);
    gleich('Stress mit dem eingestellten Maximalpuls 200 und dem Ruhepuls der Nächte 50 → 54', (await gespeichert(page)).T.kp[TK].sz, [54, 54, null, 54, 54]);
    await page.evaluate(() => { window.TrackHuelle.info({ app: '4.4', server: { t: 0, s: 0 }, kalender: 'aus' }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.__post.length = 0; window.TrackHuelle.hochladen(); });
    await page.waitForTimeout(150);
    gleich('Belastung und Stress: dieselbe Basis (Ruhepuls 50, Pulsmax 200)', await page.evaluate(k => { const m = window.__post.filter(x => x.art === 'server').pop(), d = m && m.docs['track-tag-' + k]; return d ? (({ ruhepuls, pulsmax }) => [ruhepuls, pulsmax])(JSON.parse(d).basis) : null; }, TK), [50, 200]);
    const zonenText = async () => { await bereich(page, 'training'); const b = await page.$('#v-training .subtabs [data-v="cardio"]'); if (b) await b.click(); await page.waitForTimeout(100);
      await page.click('#gear'); await page.waitForTimeout(150); const t = await text(page, '#es-body'); await blaetterZu(page); return [(t.match(/Ruhepuls \((\d+)\)/) || [])[1], (t.match(/Zone 2 liegt damit bei (\d+) bis (\d+)/) || []).slice(1).join('–')]; };
    gleich('Zonen: derselbe Ruhepuls (50), Zone 2 von 140 bis 155', await zonenText(), ['50', '140–155']);
    await laden(page, mit(0));
    gleich('ohne eingestellten Maximalpuls und ohne Geburtstag: 190 auch für die Zonen, Zone 2 von 134 bis 148', await zonenText(), ['50', '134–148']);
    gleich('Puls: keine Fehler', fehler, []);
    await browser.close();
  }

  /* ================= 4. Server track-heute: „diese Woche ab Montag“, „7 Tage“ =================
     Heute ist Mittwoch, der 9.12.2026; die Woche beginnt am Montag, 7.12.
     Läufe: Montag 7.12. 5,0 km in 25:00, Sonntag 6.12. 3,0 km in 15:00 → diese Woche 5 km (der Sonntag gehört zur Vorwoche), im Dezember 8 km.
     Gym: Einheiten am Montag 7.12. und am Sonntag 6.12. → diese Woche 1.
     Körper: die letzten 7 Tage sind 3.12. bis 9.12. Werte am 2.12. (zählt nicht), am 3.12. (7:00 Std, HRV 45, Ruhepuls 55) und am 9.12. (7:30 Std = 7,5; HRV 50; Ruhepuls 50). */
  if (will('server')) {
    const kp = { '2026-12-02': { sl: 400, hv: 40, rp: 60 }, '2026-12-03': { sl: 420, hv: 45, rp: 55 }, [TK]: { sl: 450, hv: 50, rp: 50 } };
    const d0 = daten(kp, { K: { ex: { a: { n: 'Bankdrücken' } }, log: { '2026-12-07': { a: [[60, 8]] }, '2026-12-06': { a: [[60, 8]] } }, plans: {}, meta: { '2026-12-07': { dur: 1800, plan: null }, '2026-12-06': { dur: 1800, plan: null } }, live: null } });
    d0.T.runs = { r1: { d: '2026-12-07', m: 5000, s: 1500, a: 'z2' }, r2: { d: '2026-12-06', m: 3000, s: 900, a: 'z2' } };
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, skript: huelle, daten: d0 });
    const d = await heuteDoc(page);
    gleich('Server track-heute: Laufen diese Woche 5 km (Montag zählt, Sonntag nicht), im Monat 8 km', d && [d.laufen.diese_woche_km, d.laufen.monat_km], [5, 8]);
    gleich('Server track-heute: Gym diese Woche 1 Einheit (Montag zählt, Sonntag nicht)', d && d.gym.diese_woche, 1);
    gleich('Server track-heute: Körper der letzten 7 Tage (3.12. zählt, 2.12. nicht)', d && d.koerper.tage, [['2026-12-03', 7, 45, 55], [TK, 7.5, 50, 50]]);
    gleich('Server: keine Fehler', fehler, []);
    await browser.close();
  }

  /* ================= 5. Cardio: Urteil zum Lauf, Prognose, gleiche Runde, Vergleich, Höchstpuls =================
     Regeln (PLAN-CARDIO.md, Kommentare über lFazit, zGrenzen, hzSpitze, vdot, bestForm, lGleich, lEin, bestzeiten, driftVon).
     Zonen nach der Pulsreserve: Ruhepuls 60 (keiner aus Health), Höchstpuls 190 (ohne Geburtstag, seit 21.12. derselbe wie für Belastung und Stress; bis v322 mindestens 185)
     → Zone 2 von 60 + 130 · 0,6 = 138 bis unter 60 + 130 · 0,7 = 151.
     hz = [tiefster Puls, Sekunden je Schlag …]: hz140(a, b) = a Sekunden bei Puls 140 (Zone 2) und b Sekunden bei Puls 152 (Zone 3; bis v322 150, das liegt jetzt in Zone 2). */
  if (will('cardio')) {
    const hz140 = (a, b, oben) => [140, a].concat(Array(11).fill(0), [b]).concat(oben ? Array(47).fill(0).concat([oben]) : []);   // b bei Puls 152, oben: Sekunden bei Puls 200
    /* E.cArt: Die Seite Cardio zeigt die Läufe der gewählten Art; gewählt ist die Art des Laufs a */
    const cd = runs => ({ S: { routines: [], running: null }, LY: {}, T: { runs, hk: {}, vo: {}, kp: {} }, E: { cArt: (runs.a && runs.a.a) || 'z2' } });
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, skript: huelle, daten: cd({ a: { d: '2026-12-08', m: 5000, s: 1800, hr: 142, a: 'z2', dv: 3, dr: 5, hz: hz140(900, 100) } }) });
    const cardio = async () => { await bereich(page, 'training'); const b = await page.$('#v-training .subtabs [data-v="cardio"]'); if (b) await b.click(); await page.waitForTimeout(100); };
    /* Seite des Laufs öffnen (die Zeile steht vorn oder in der Klappzeile „Läufe“); → [Farbe, Kopf, Satz] des Fazits */
    const lauf1 = async id => { await blaetterZu(page); await cardio(); const q = '#v-training [data-t="lauf"][data-id="' + id + '"]';
      if (!(await page.$(q))) { await page.click('#v-training [data-fold="laeufe"]'); await page.waitForTimeout(100); }
      await page.click(q); await page.waitForTimeout(250); };
    const fazit = async id => { await lauf1(id); return page.$eval('#an-body .l-fazit', e => [e.querySelector('b').className, e.querySelector('b').textContent, (e.querySelector('span') || {}).textContent || '']); };
    const fazitMit = async runs => { await laden(page, cd(runs)); return fazit('a'); };
    const z2 = w => ({ a: Object.assign({ d: '2026-12-08', m: 5000, s: 1800, hr: 142, a: 'z2', dv: 3 }, w) });   // dv 3: Details der Uhr sind geholt (sonst verwirft das Laden hz, dr, km, rt)
    /* Zone 2, Grenze Drift 5 %: genau 5,0 → „Zu schnell für Grundlage“; 4,9 → „Saubere Grundlage“ (900 von 1000 s in Zone 2 = 90 %) */
    gleich('Zone 2 mit Drift 5,0 %: zu schnell für Grundlage', await fazit('a'), ['down', 'Zu schnell für Grundlage', 'Pulsdrift 5,0 %: langsamer laufen, bis sie unter 5 % bleibt']);
    gleich('… daneben Drift 4,9 %: saubere Grundlage', await fazitMit(z2({ dr: 4.9, hz: hz140(900, 100) })), ['up', 'Saubere Grundlage', '90 % in Zone 2, Drift 4,9 %']);
    /* Grenze 70 % in Zone 2: 700 von 1000 s = 70 % → sauber; 690 von 1000 = 69 % → „Teils über Zone 2“ */
    gleich('Zone 2 mit genau 70 % der Zeit in Zone 2: saubere Grundlage', await fazitMit(z2({ hz: hz140(700, 300) })), ['up', 'Saubere Grundlage', '70 % in Zone 2']);
    gleich('… daneben 69 %: teils über Zone 2', await fazitMit(z2({ hz: hz140(690, 310) })), ['down', 'Teils über Zone 2', '69 % in Zone 2']);
    /* Höchstpuls: der höchste Puls, der mindestens 30 s gehalten wurde, mindestens die Formel (190). 20 s bei Puls 200 zählen nicht: Zonen wie oben, 700 von 1020 s = 68,6 → 69 % in Zone 2.
       30 s bei 200 zählen: Höchstpuls 200 → Zone 2 von 60 + 140 · 0,6 = 144 bis unter 158 → nur die 300 s bei Puls 152: 300 ÷ 1030 = 29,1 → 29 %.
       Der Rest liegt jetzt vor allem darunter (700 s bei 140 gegen 30 s bei 200) → „Teils unter Zone 2“ (seit dem Audit 21.12., T1e-1). */
    gleich('Höchstpuls: 20 s bei 200 verschieben die Zonen nicht (69 % in Zone 2)', await fazitMit(z2({ hz: hz140(700, 300, 20) })), ['down', 'Teils über Zone 2', '69 % in Zone 2']);
    gleich('… 30 s bei 200 gelten als Höchstpuls: Zone 2 liegt höher, nur noch 29 %, der Rest vor allem darunter', await fazitMit(z2({ hz: hz140(700, 300, 30) })), ['down', 'Teils unter Zone 2', '29 % in Zone 2']);
    /* Langer Lauf, km-Zeiten 5:00, 5:00, 5:05, 5:05: zweite Hälfte 5 s/km langsamer → noch gleichmäßig; 5:06, 5:06 → 6 s → eingebrochen; 4:54, 4:54 → 6 s schneller */
    const ll = k => ({ a: { d: '2026-12-08', m: 4000, s: k.reduce((x, y) => x + y, 0), hr: 150, a: 'll', dv: 3, km: k.map(t => [t, 150]) } });
    gleich('Langer Lauf, zweite Hälfte 5 s/km langsamer: gleichmäßig durchgezogen', await fazitMit(ll([300, 300, 305, 305])), ['up', 'Gleichmäßig durchgezogen', 'Zweite Hälfte 0:05 /km langsamer']);
    gleich('… daneben 6 s/km langsamer: hinten raus eingebrochen', await fazitMit(ll([300, 300, 306, 306])), ['down', 'Hinten raus eingebrochen', 'Zweite Hälfte 0:06 /km langsamer']);
    gleich('… 6 s/km schneller: hinten raus schneller', await fazitMit(ll([300, 300, 294, 294])), ['up', 'Hinten raus schneller', 'Zweite Hälfte 0:06 /km schneller']);
    /* Tempo, km-Zeiten 4:52 und 5:08: Schnitt 5:00, Abweichung ±8 s → sauber; 4:51 und 5:09: ±9 s → schwankt */
    const tp = k => ({ a: { d: '2026-12-08', m: 2000, s: k[0] + k[1], hr: 165, a: 'tp', dv: 3, km: k.map(t => [t, 165]) } });
    gleich('Tempo, km-Zeiten ±8 s: sauber gehalten', await fazitMit(tp([292, 308])), ['up', 'Tempo sauber gehalten', 'km-Zeiten nur ±8 s auseinander']);
    gleich('… daneben ±9 s: Tempo schwankt', await fazitMit(tp([291, 309])), ['down', 'Tempo schwankt', 'km-Zeiten ±9 s auseinander']);

    /* Prognose nach Daniels und Gilbert: VDOT = (−4,6 + 0,182258 · v + 0,000104 · v²) ÷ (0,8 + 0,1894393 · e^(−0,012778 · t) + 0,2989558 · e^(−0,1932605 · t)), v in m/min, t in min.
       Lauf A: 5 km in 19:57 → v = 250,627, t = 19,95: (−4,6 + 45,6787 + 6,5327) ÷ (0,8 + 0,146812 + 0,006325) = 47,6114 ÷ 0,953137 = 49,95 (Tabelle von Daniels: VDOT 50 = 19:57).
         Dieselbe Form über 10 km: 41:22 (2481,6 s; Tabelle VDOT 50: 41:21), Halbmarathon (21 097,5 m) 1:31:36 (6696 s).
       Lauf B: 5 km in 25:00 → VDOT 38,31 → 10 km 51:53, Halbmarathon 1:55:04 (6903,6 s über 21 097,5 m; über 21 097 m wären es 1:55:03).
       Beste Leistung der letzten 56 Tage mit heute: A am 15.10. (55 Tage zurück) zählt → 10 km 41:22. Daneben: A am 14.10. (56 Tage zurück) zählt nicht mehr → aus B: 51:53. */
    const form = async runs => { await laden(page, cd(runs)); await cardio(); const kopf = await text(page, '#v-training [data-fold="cardioForm"]'); await page.click('#v-training [data-fold="cardioForm"]'); await page.waitForTimeout(100);
      return [kopf.replace(/^Form\s*/, ''), (await text(page, '#v-training .nach .figs')).replace(/\s+/g, ' ')]; };
    const B = { d: '2026-12-08', m: 5000, s: 1500, hr: 150, a: 'z2' };
    gleich('Prognose aus dem besten Lauf der letzten 56 Tage (5 km in 19:57 vor 55 Tagen): 5 km 19:57, 10 km 41:22, Halbmarathon 1:31:36', await form({ a: { d: '2026-10-15', m: 5000, s: 1197, hr: 180, a: 'tp' }, b: B }),
      ['10 km 41:22', '19:57 5 km 41:22 10 km 1:31:36 21,1 km']);
    await page.click('#v-training [data-fold="cardioForm"]'); await page.waitForTimeout(60);
    gleich('… daneben: derselbe Lauf vor 56 Tagen zählt nicht mehr, Prognose aus 5 km in 25:00: 10 km 51:53, Halbmarathon 1:55:04', await form({ a: { d: '2026-10-14', m: 5000, s: 1197, hr: 180, a: 'tp' }, b: B }),
      ['10 km 51:53', '25:00 5 km 51:53 10 km 1:55:04 21,1 km']);
    await page.click('#v-training [data-fold="cardioForm"]'); await page.waitForTimeout(60);
    /* Wettkampf heute über 10 km gegen die Prognose aus A (41:21,6): in 41:00 → 21,6 s darunter → „0:22 unter“; in 42:00 → 38,4 s darüber → „0:38 über“ */
    const wk = s => ({ v: { d: '2026-10-15', m: 5000, s: 1197, hr: 180, a: 'tp' }, a: { d: TK, m: 10000, s, hr: 175, a: 'wk' } });
    gleich('Wettkampf 10 km in 41:00: schneller als vorhergesagt', await fazitMit(wk(2460)), ['up', 'Schneller als vorhergesagt', '0:22 unter der Prognose von 41:22']);
    gleich('… in 42:00: langsamer als vorhergesagt', await fazitMit(wk(2520)), ['down', 'Langsamer als vorhergesagt', '0:38 über der Prognose von 41:22']);

    /* Gleiche Runde: früherer Lauf mit derselben Strecke (Start, Mitte, Ziel gleich) und bis 8 % anderer Länge. Heute 5,00 km in 25:00, Puls 150; am 1.12. 5,40 km (genau 8 %) in 26:00,
       Puls 148 → gleiche Runde. Seit v331: über 2 % anderer Länge zählt die Pace: 1500 ÷ 5 = 300 gegen 1560 ÷ 5,4 = 288,9 s/km → 0:11 /km langsamer (bis v329 „1:00 schneller“ für den langsameren Lauf).
       5,10 km (genau 2 %) → Zeit: 1:00 schneller; 5,11 km → Pace: 305,3 → 0:05 /km schneller. Daneben: 5,45 km (9 %) und andere Art → keine gleiche Runde. */
    const rt = [[50.1, 8.6, 0, 100], [50.105, 8.6, 750, 100], [50.1, 8.6, 1500, 100]];
    const runde = m => ({ q: { d: '2026-12-01', m, s: 1560, hr: 148, a: 'z2', dv: 3, rt }, a: { d: '2026-12-08', m: 5000, s: 1500, hr: 150, a: 'z2', dv: 3, rt } });
    const gleicheRunde = async runs => { await laden(page, cd(runs)); await lauf1('a'); return page.evaluate(() => { const k = [...document.querySelectorAll('#an-body .l-fazit')].slice(1).map(e => e.innerText.replace(/\s+/g, ' ').trim()); return [/Gleiche Runde/.test(document.querySelector('#an-body').innerText), k.join(' | ')]; }); };
    gleich('Gleiche Runde bei 8 % anderer Länge: nach der Pace 0:11 /km langsamer, Puls +2', await gleicheRunde(runde(5400)), [true, '0:11 /km langsamer als am 1. Dezember 2026, Puls +2 /min']);
    gleich('… bei 2 % nach der Zeit: 1:00 schneller', await gleicheRunde(runde(5100)), [true, '1:00 schneller als am 1. Dezember 2026, Puls +2 /min']);
    gleich('… knapp darüber nach der Pace: 0:05 /km schneller', await gleicheRunde(runde(5111)), [true, '0:05 /km schneller als am 1. Dezember 2026, Puls +2 /min']);
    gleich('… andere Art auf derselben Runde: kein Vergleich', await gleicheRunde((x => { x.q.a = 'tp'; return x; })(runde(5000))), [false, '']);
    gleich('… daneben 9 % anders: keine gleiche Runde', await gleicheRunde(runde(5450)), [false, '']);

    /* Vergleich mit dem Schnitt der letzten fünf Läufe derselben Art: sechs frühere Zone-2-Läufe über 5 km mit Pace 6:40, 5:00, 5:00, 5:00, 5:10, 5:10 (älteste zuerst).
       Die letzten fünf: (300 + 300 + 300 + 310 + 310) ÷ 5 = 304 s/km. Heute 5:00 → −4 s (mit den letzten zwei: −10 s; mit allen sechs: −20 s). Distanz gleich: ±0,0. */
    { const runs = {}; [2000, 1500, 1500, 1500, 1550, 1550].forEach((sek, i) => { runs['v' + i] = { d: '2026-12-0' + (i + 1), m: 5000, s: sek, a: 'z2' }; }); runs.a = { d: '2026-12-08', m: 5000, s: 1500, a: 'z2' };
      await laden(page, cd(runs)); await lauf1('a');
      gleich('Seite des Laufs: Pace 5:00 /km, 4 s schneller als der Schnitt der letzten fünf (5:04)', await page.$$eval('#an-body .l-gross .l-z, #an-body .l-glas > div', l => l.map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(x => /^(Pace|Distanz)/.test(x))), ['Distanz 5,0km ±0,0', 'Pace 5:00/km −4 s']); }

    /* Bestzeiten ohne Werte der Uhr: Ein ganzer Lauf zählt für 5 km, wenn er höchstens 5 % länger ist. 5,25 km (genau 5 %) in 26:15 → 5 km in 1575 ÷ 5250 · 5000 = 1500 s = 25:00.
       Daneben: 5,30 km → zählt nicht, keine Bestzeit. */
    await laden(page, cd({ a: { d: '2026-12-08', m: 5250, s: 1575, a: 'z2' } })); await cardio();
    gleich('Bestzeit 5 km aus einem Lauf über 5,25 km (5 % länger): 25:00', (await text(page, '#v-training [data-fold="cardioBest"]')).replace(/\s+/g, ' '), 'Bestzeiten 1 Strecke 5 km 25:00');
    await laden(page, cd({ a: { d: '2026-12-08', m: 5300, s: 1575, a: 'z2' } })); await cardio();
    gleich('… daneben 5,30 km: zählt nicht für 5 km, keine Bestzeiten', !!(await page.$('#v-training [data-fold="cardioBest"]')), false);

    /* Pulsdrift aus den Rohwerten der Uhr (alle 10 s): 40 min mit 25 m je 10 s (6 km). Puls: die ersten 5 min 120, bis Minute 22:30 140, danach 150.
       Die ersten 5 min (30 Werte) zählen nicht; es bleiben 210 Werte, je Hälfte 105: erste Hälfte Puls 140, zweite 150, Strecke gleich.
       Drift = (Meter je Schlag erste − zweite) ÷ erste = 1 − 140 ÷ 150 = 6,67 → 6,7 %. (Ohne die ersten 10 min: 5,6 %; mit den ersten 5 min: 9,2 %.) */
    { const id = 'AAAAAAAA-0000-4000-8000-000000000001';
      await laden(page, cd({ a: { d: '2026-12-01', m: 6000, s: 2400, hr: 143, a: 'z2', h: id } }));
      await page.evaluate(id => window.TrackHuelle.laufDetails([{ id, z: 10, sp: new Array(240).fill(25), pu: new Array(30).fill(120).concat(new Array(105).fill(140), new Array(105).fill(150)) }]), id);
      await page.waitForTimeout(150);
      gleich('Pulsdrift aus den Rohwerten: gespeichert 6,7 %', (await gespeichert(page)).T.runs.a.dr, 6.7);
      gleich('… und das Urteil dazu', await fazit('a'), ['down', 'Zu schnell für Grundlage', 'Pulsdrift 6,7 %: langsamer laufen, bis sie unter 5 % bleibt']); }
    await blaetterZu(page);
    gleich('Cardio: keine Fehler', fehler, []);
    await browser.close();
  }

  /* ================= 6. Schlaf: Score je Teil, Stufen, Bedarf, Bilanz, Baustelle, Schlafenszeit =================
     Regeln seit v335 (seine Freigabe 23.12.; ersetzt die sechs Teile von v323, die Sollwerte sind neu gerechnet): Score = 100 minus drei Abzüge, je auf ganze Punkte gerundet, nie unter 0.
     Dauer: 2 Punkte je Prozent, das zum Bedarf fehlt. Wach erkannt: 0 bis 10 min, 20 Punkte ab 40. Rhythmus: 0 bis 24 min neben den 7 Tagen davor (ab 3 Nächten), 20 ab 72; früher
     eingeschlafen zählt nicht. Stufen (seit dem großen Bau 21.12. wie die Erholung): ab 90 optimal, ab 60 gut, ab 30 mäßig.
     Bedarf: 8:00; ab sechs ausgeruhten freien Nächten der 60 Tage davor ihr Median auf 15 min, 7 bis 9 Std (ausgeruht: in den vier Nächten davor fehlten im Schnitt höchstens 30 min).
     Bilanz: Summe (Schlaf − Bedarf, höchstens +60) der Nächte der letzten 7 Tage, ab 3 Nächten. Bedarf heute = Bedarf + ein Viertel der Schuld (höchstens 60 min).
     Schlafenszeit = Ø Aufwachen der Nächte gleicher Art (Werktag oder frei, 28 Tage, ab 3) − Bedarf heute ÷ Effizienz (Ø 14 Tage).
     Satz der Nacht: der größte Abzug, ab 5 Punkten. Hebel: der Teil mit dem höchsten Abzug im Schnitt der 30 Tage, ab 14 Nächten und 3 Punkten. */
  if (will('schlaf')) {
    /* Nacht i Tage zurück mit Phasen: Einschlafen um h:mi am Abend davor (h < 12: nach Mitternacht), Spanne = Schlaf + wach */
    const ph = (i, h, mi, w) => { const a = new Date(2026, 11, (h < 12 ? 9 : 8) - i, h, mi).getTime(); return Object.assign({ na: a, nb: a + (w.pr + w.pk + w.pt + w.pw) * 6e4, sl: w.pr + w.pk + w.pt }, w); };
    /* a) Elf Nächte, alle 23:30 bis 06:30 mit 6:40 Schlaf und 20 min wach. Tagespuls gestern 60, Puls im Schlaf heute 56.
          Dauer 400 ÷ 480: 16,67 % fehlen → 33,3 → 33 · Wach (20 − 10) ÷ 30 · 20 = 6,7 → 7 · Rhythmus ±0 → 0. 100 − 40 = 60, gerade noch „gut“ (bis v334: 84).
          Daneben 6:39: 16,875 % → 33,75 → 34 → 59, „mäßig“. Bilanz 7 · −80 = −9:20. Bedarf heute 480 + 60 = 9:00. */
    const elf = heute => { const kp = {}; for (let i = 10; i >= 1; i--) kp[vor(i)] = ph(i, 23, 30, { pw: 20, pr: 64, pk: 300, pt: 36 }); kp[TK] = Object.assign(ph(0, 23, 30, heute), { nh: 56 }); kp[vor(1)].ht = 60; return kp; };
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, skript: huelle, daten: daten(elf({ pw: 20, pr: 64, pk: 300, pt: 36 })) });
    const score = async () => { await unter(page, 'nacht'); return [await text(page, '#v-gewicht .sb-breit .sb-bz b'), await text(page, '#v-gewicht .sb-breit .gw-s')]; };
    gleich('Schlafscore 60, gut: genau an der Grenze', await score(), ['60', 'gut']);
    gleich('Kacheln: Bilanz −9:20, Bedarf heute 9:00, Herzfrequenzabfall 7 % (6,7, die Kachel zeigt ganze Prozent)', [await kachel(page, 'bil'), await kachel(page, 'bedarf'), await kachel(page, 'hfa')], ['−9:20Std', '9:00Std', '7%']);
    const saetze = () => page.$$eval('#v-gewicht .sb-satz', l => l.map(x => x.innerText.replace(/\s+/g, ' ').trim()));
    gleich('elf Nächte: nur der Satz der Nacht (23:30 − 1:20 = 22:10), noch kein Hebel', await saetze(), ['Diese Nacht Um 22:10 statt 23:30 einschlafen: +33 Punkte.']);
    await page.click('#v-gewicht .gwk[data-v="score"]'); await page.waitForTimeout(350);
    gleich('Blatt Schlafscore, „Diese Nacht“: Abzug je Teil, die Summe stimmt', await page.evaluate(() => [...document.querySelectorAll('#sl-body .sl-best .sl-bz')].map(z => z.innerText.replace(/\s+/g, ' ').trim()).slice(-3)),
      ['Dauer 6:40 von 8:00 Std −33', 'Wach erkannt 20 min −7', 'Rhythmus ±0 min 0']);
    await blaetterZu(page);
    /* Phasen und Pulsabfall ändern nichts mehr: kaum Tief und REM, Puls im Schlaf wie am Tag → weiter 60 */
    { const d0 = elf({ pw: 20, pr: 20, pk: 370, pt: 10 }); d0[TK].nh = 60; await laden(page, daten(d0));
      gleich('Gegenfall: wenig Tief und REM, kein Pulsabfall → unverändert 60', await score(), ['60', 'gut']); }
    const mit = async (pw, pk) => { await laden(page, daten(elf({ pw, pr: 64, pk, pt: 36 }))); return score(); };
    gleich('… daneben 6:39 geschlafen: 59, mäßig', await mit(20, 299), ['59', 'mäßig']);
    /* Wach, Dauer bleibt 6:40 (33): 10 min → 0 → 67; 11 → 0,67 → 1 → 66 (Aufwachen 9 min früher: Rhythmus 0); 40 → 20 → 47; 60 → 20 → 47 (30 bzw. 40 min später auf: Ø 10 und 20 → 0) */
    gleich('Wach erkannt: bis 10 min nichts, 11 min 1 Punkt, ab 40 min 20, mehr nie', [await mit(10, 300), await mit(11, 300), await mit(40, 300), await mit(60, 300)].map(q => q[0]), ['67', '66', '47', '47']);
    /* 8:00 und mehr mit 10 min wach: 100; 8:30 bringt nicht mehr. Aufwachen 70 bzw. 100 min später: Ø 35 → 4,6 → 5 und Ø 50 → 10,8 → 11 */
    gleich('mehr als der Bedarf bringt nichts, spätes Aufwachen kostet: 8:00 → 95, 8:30 → 89', [await mit(10, 380), await mit(10, 410)], [['95', 'optimal'], ['89', 'gut']]);
    /* Rhythmus: gleiche Dauer (6:40) und 20 min wach, die ganze Nacht 48 min später → (48 − 24) ÷ 48 · 20 = 10 → 50. Eine Stunde früher eingeschlafen, gleich aufgewacht: 7:40 Schlaf →
       4,17 % · 2 = 8,3 → 8, wach 7, Rhythmus 0 (±30 min, zählt nicht) → 85. Bis v334 hätte das Punkte gekostet: Die App bestrafte ihren eigenen Rat. */
    { const d0 = elf({ pw: 20, pr: 64, pk: 300, pt: 36 }), x = d0[TK]; x.na += 48 * 6e4; x.nb += 48 * 6e4; await laden(page, daten(d0));
      gleich('ganze Nacht 48 min später: 10 Punkte weniger → 50', await score(), ['50', 'mäßig']);
      const d1 = elf({ pw: 20, pr: 64, pk: 360, pt: 36 }), y = d1[TK]; y.na -= 60 * 6e4; y.nb -= 60 * 6e4; await laden(page, daten(d1));
      gleich('eine Stunde früher eingeschlafen, gleich aufgewacht: kein Abzug beim Rhythmus → 85', await score(), ['85', 'gut']);
      await page.click('#v-gewicht .gwk[data-v="score"]'); await page.waitForTimeout(350);
      gleich('… im Blatt steht, warum', await page.evaluate(() => [...document.querySelectorAll('#sl-body .sl-best .sl-bz')].pop().innerText.replace(/\s+/g, ' ').trim()), 'Rhythmus ±30 min · früher eingeschlafen zählt nicht 0');
      await blaetterZu(page); }
    /* Nie unter 0: 3:20 Schlaf (58,3 % fehlen → 117) */
    gleich('sehr kurze Nacht: 0, nicht darunter; der Satz nennt, was fehlte', [await mit(20, 100), (await saetze())[0]], [['0', 'schwach'], 'Diese Nacht Es fehlten 4:40 Std: −117 Punkte. Heute Abend früher schlafen.']);

    /* b) Bedarf (mehr dazu in tests/schlaf.js, 4). 30 Nächte je 10:00: ausgeruht, frei Median 600 → höchstens 9:00. Werktags 8:00, frei 6:40: ausgeruht (Sa davor 480; So davor
          (3 · 480 + 400) ÷ 4 = 460), Median 400 → 405 → mindestens 7:00. Alle 7:29: 31 min fehlen → nicht ausgeruht → 8:00; alle 7:30 → 7:30. */
    const lang = (w, f) => { const kp = {}; for (let i = 29; i >= 0; i--) kp[vor(i)] = nacht(i, { sl: [0, 6].includes(new Date(2026, 11, 9 - i).getDay()) ? f : w }); return kp; };
    const eigen = async (w, f) => { await laden(page, daten(lang(w, f))); await unter(page, 'nacht'); await page.click('#v-gewicht .gwk[data-v="bedarf"]'); await page.waitForTimeout(250); const t = await text(page, '#sl-body .sl-bz:first-child b'); await blaetterZu(page); return t; };
    gleich('Bedarf höchstens 9:00, mindestens 7:00; 31 min Mangel zählen nicht (8:00), 30 schon (7:30)', [await eigen(600, 600), await eigen(480, 400), await eigen(449, 449), await eigen(450, 450)], ['9:00', '7:00', '8:00', '7:30']);
    const bedarf = async () => { await unter(page, 'nacht'); return [await kachel(page, 'bedarf'), !!(await page.$('#v-gewicht .gwk[data-v="bil"]'))]; };

    /* c) Bilanz ab drei Nächten in 7 Tagen: heute, gestern und vor 6 Tagen je 7:30. Bilanz 3 · −30 = −1:30, Bedarf heute 480 + 22,5 → 503 = 8:23.
          Daneben: die dritte Nacht 7 statt 6 Tage zurück → nur zwei im Fenster → keine Bilanz, 8:00. */
    const drei = d => { const kp = {}; [0, 1, d].forEach(i => { kp[vor(i)] = nacht(i, { sl: 450 }); }); return kp; };
    await laden(page, daten(drei(6))); await unter(page, 'nacht');
    gleich('Bilanz aus drei Nächten in 7 Tagen: −1:30, Bedarf heute 8:23', [await kachel(page, 'bil'), await kachel(page, 'bedarf')], ['−1:30Std', '8:23Std']);
    await laden(page, daten(drei(7)));
    gleich('… daneben: die dritte Nacht liegt 7 Tage zurück → keine Bilanz, Bedarf heute 8:00', await bedarf(), ['8:00Std', false]);
    /* Mehr als der Bedarf zählt je Nacht höchstens +60: die Nacht vor 6 Tagen mit 10:00 (+120) → −30 − 30 + 60 = 0 */
    { const kp = drei(6); kp[vor(6)] = nacht(6, { sl: 600 }); await laden(page, daten(kp)); await unter(page, 'nacht');
      gleich('Bilanz: eine lange Nacht (+2:00) gleicht höchstens 1:00 aus → ±0:00', await kachel(page, 'bil'), '±0:00Std'); }

    /* d0) Die Nacht fehlt noch, die Uhr entscheidet (v331): Freitag, 11.12., letzte Nacht Donnerstag. 14 Nächte (27.11. bis 10.12.) mit 7:30 Schlaf und 20 min wach (450 ÷ 470 = 95,74 %, je Nacht gerundet 96 → 450 ÷ 0,96 = 468,75 min), auf um 6:30, am Wochenende 9:00. Seit v335: Bedarf 480 (nur vier ausgeruhte freie Nächte), Bilanz 7 · −30, heute 480 + 52,5 → 533, ÷ 0,96 = 555 min.
       Ab 5 Uhr ist die kommende Nacht die zum Samstag: 9:00 − 9:15 = 23:45. Um 4:30 hat er noch nicht geschlafen, es geht um den Freitagmorgen: 6:30 − 9:15 = 21:15. */
    { const kp = {}; for (let i = 1; i <= 14; i++) { const d = new Date(2026, 11, 11 - i), frei = [0, 6].includes(d.getDay()), b = new Date(2026, 11, 11 - i, frei ? 9 : 6, frei ? 0 : 30).getTime(); kp[key(d)] = { na: b - 470 * 6e4, nb: b, sl: 450, pw: 20, pr: 100, pk: 260, pt: 90 }; }
      const um = []; for (const [h, m] of [[6, 0], [4, 30]]) { const x = await oeffnen({ url, uhr: new Date(2026, 11, 11, h, m), skript: huelle, daten: daten(kp) }); await unter(x.page, 'nacht'); const k = await text(x.page, '#v-gewicht .gwk[data-v="bedarf"] .gw-s'); await x.page.click('#v-gewicht .gwk[data-v="bedarf"]'); await x.page.waitForTimeout(300); um.push(k + ' ' + (await text(x.page, '#sl-body .sub')).split('Aufwachen ')[1]); alleFehler.push(...x.fehler); await x.browser.close(); }
      /* seit der Nacht 23./24.12. steht um 4:30 „jetzt schlafen“ statt der vergangenen 21:15; welcher Morgen zählt, sagt die Zeile im Blatt */
      gleich('Schlafenszeit ohne die Nacht von heute: um 6:00 zählt der Samstag (23:45), um 4:30 der Freitag', um, ['einschlafen 23:45 am Wochenende Ø 09:00', 'jetzt schlafen werktags Ø 06:30']); }
    /* d) Schlafenszeit. 14 Nächte (26.11. bis 9.12.). Vor Werktagen (10): 23:00 bis 07:00, Schlaf 6:24 (REM 96, Kern 192, Tief 96), wach 96 → Effizienz 384 ÷ 480 = 80 %.
          Vor freien Tagen (Aufwachen Sa/So: 28., 29.11., 5., 6.12.): 00:00 bis 09:00, Schlaf 7:12 (108, 216, 108), wach 108 → 80 %.
          Bedarf 480 (Mangel, keine ausgeruhte Nacht). Bilanz 3.–9.12.: 5 · (384 − 480) + 2 · (432 − 480) = −576 → −9:36. Bedarf heute 480 + 60 = 9:00.
          Morgen ist Donnerstag (Werktag): Aufwachen Ø 07:00. Im Bett nötig 540 ÷ 0,8 = 675 min → 07:00 − 11:15 = 19:45.
          Score heute: Dauer 20 % fehlen → 40 · Wach 96 min → 20 · Rhythmus: Einschlafen 23:00 gegen Ø 23:17 (früher, zählt nicht), Aufwachen 7:00 gegen Ø 7:34 → Ø 17 → 0. 100 − 60 = 40, „mäßig“. */
    { const kp = {}; for (let i = 13; i >= 0; i--) { const frei = [0, 6].includes(new Date(2026, 11, 9 - i).getDay()); kp[vor(i)] = frei ? ph(i, 0, 0, { pw: 108, pr: 108, pk: 216, pt: 108 }) : ph(i, 23, 0, { pw: 96, pr: 96, pk: 192, pt: 96 }); }
      await laden(page, daten(kp)); await unter(page, 'nacht');
      gleich('Schlafenszeit für heute Abend: ins Bett 19:45 (Aufwachen werktags 07:00, Bedarf heute 9:00, Effizienz 80 %)', [await kachel(page, 'bedarf'), await text(page, '#v-gewicht .gwk[data-v="bedarf"] .gw-s'), await kachel(page, 'bil')], ['9:00Std', 'einschlafen 19:45', '−9:36Std']);
      gleich('… Schlafscore dieser Nacht 40, mäßig', await score(), ['40', 'mäßig']);
      const d = await heuteDoc(page), sl = d && d.koerper.schlaf;
      gleich('Server track-heute: schlaf mit Score, Bilanz, Bedarf heute und Schlafenszeit', sl && [sl.nacht, sl.score, sl.stufe, sl.bilanz_min_7_tage, sl.bedarf_heute_h, sl.ins_bett], [TK, 40, 'mäßig', -576, 9, '19:45']); }

    /* e) Hebel ab 14 Nächten und 3 Punkten im Schnitt. 14 Nächte je 8:00 mit 14 min wach: 2,67 → 3 Punkte → „Oft lange wach“; mit 13 min: 2 → kein großer Hebel; nur 13 Nächte → kein Satz.
          Der Satz der Nacht ist davon unabhängig (3 Punkte sind unter 5: „Nichts zu verbessern.“). */
    const viele = (n, pw, pk = 370) => { const kp = {}; for (let i = n - 1; i >= 0; i--) kp[vor(i)] = ph(i, 23, 30, { pw, pr: 60, pk, pt: 50 }); return kp; };
    const nimm = async (...a) => { await laden(page, daten(viele(...a))); await unter(page, 'nacht'); return [await text(page, '#v-gewicht .sb-breit .sb-bz b'), ...(await saetze())]; };
    gleich('Hebel ab 14 Nächten und 3 Punkten: oft lange wach', await nimm(14, 14), ['97', 'Diese Nacht Nichts zu verbessern.', '30 Tage Oft lange wach. Ø 14 min wach erkannt. Erst ins Bett, wenn du müde bist; Zimmer dunkel, ruhig und kühl.']);
    gleich('… daneben 2 Punkte im Schnitt: kein großer Hebel', await nimm(14, 13), ['98', 'Diese Nacht Nichts zu verbessern.', '30 Tage Kein großer Hebel. Dein Schlaf passt.']);
    gleich('… daneben nur 13 Nächte: kein Hebel', await nimm(13, 14), ['97', 'Diese Nacht Nichts zu verbessern.']);
    gleich('Schlaf: keine Fehler', fehler, []);
    await browser.close();
  }

  /* ================= 7. Aufgabe mit Wiederholung überlebt das Laden =================
     Planer und Finanzen sind ausgebaut, ihre Daten bleiben (PLAN-AUSBAU.md). Eine Aufgabe mit Wiederholung (r) und nächstem Termin (nx) muss nach dem Laden und dem nächsten
     Speichern unverändert im Speicher stehen. */
  if (will('ausbau')) {
    const N = { folders: {}, notes: {}, tasks: { a: { t: 'Blumen gießen', f: '', d: TK, done: null, c: 1, n: 'jede Woche', r: 'w1', nx: '2026-12-16' }, b: { t: 'Ohne Wiederholung', f: '', d: null, done: null, c: 2, n: '', r: '', nx: '' } } };
    const { browser, page, fehler } = await oeffnen({ url, uhr: MI, daten: daten({}, { N }) });
    /* ein Gewicht eintragen: Die App schreibt dabei den ganzen Stand neu, so wie sie ihn geladen hat; danach neu laden */
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-w="add"]'); await page.fill('#w-val', '80,0'); await page.click('#w-save'); await page.waitForTimeout(150);
    gleich('… das Gewicht ist gespeichert (die App hat den Stand neu geschrieben)', (await gespeichert(page)).W.entries[TK], 80);
    await page.reload(); await page.waitForTimeout(250);
    const n = (await gespeichert(page)).N.tasks;
    gleich('Aufgabe mit Wiederholung: r und nx stehen nach dem Laden unverändert im Speicher', [n.a, n.b && [n.b.t, n.b.r, n.b.nx]], [{ t: 'Blumen gießen', f: '', d: TK, done: null, c: 1, n: 'jede Woche', r: 'w1', nx: '2026-12-16' }, ['Ohne Wiederholung', '', '']]);
    gleich('Ausbau: keine Fehler', fehler, []);
    await browser.close();
  }

  await p.ende(null, alleFehler);
});
