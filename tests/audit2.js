// Korrekturen aus dem System-Audit vom 11.12.2026: je Fund der Fall, an dem er auftrat (die Rechnung steht als Kommentar dabei).
// Einige Rechnungen liegen im Script, ohne dass eine Anzeige sie allein zeigt: Dafür öffnet der Test eine Kopie der App mit window.__ev (eval im Script) im Ordner für Zwischendateien.
const fs = require('fs'), os = require('os'), path = require('path');
const { APP, oeffnen, pruefer, lauf } = require('./lib');
const KOPIE = path.join(os.tmpdir(), 'track-audit2-' + process.pid + '.html');   // je Lauf eigene Datei: grenzen.js startet mehrere Läufe zugleich
{ let s = fs.readFileSync(APP.replace('file://', ''), 'utf8'); const i = s.lastIndexOf('})();'); fs.writeFileSync(KOPIE, s.slice(0, i) + 'window.__ev = s => eval(s);\n' + s.slice(i)); }
const mitEv = async o => { const a = await oeffnen(Object.assign({ url: 'file://' + KOPIE }, o)); a.ev = c => a.page.evaluate(c => window.__ev(c), c); return a; };
const tage = (bis, n, f) => { const o = {}, t = new Date(bis + 'T12:00:00'); for (let i = 0; i < n; i++) { const d = new Date(t); d.setDate(d.getDate() - i); o[d.toLocaleDateString('sv-SE')] = f(); } return o; };

lauf(async () => {
  const P = pruefer('Audit 11.12.');

  /* 1. Gym: Monat ohne Einheit hat keinen Monatswert. Einheiten am 5.11. (80 × 10/9/8) und 25.11. (85 × 10/9/8), heute 11.12. ohne Dezember-Einheit:
        bis v266 stand im Dezember „+3,0 %“ (Stand 30 Tage = nur die Einheit vom 25.11.) gegen November (Schnitt beider) mit Pokal. Jetzt: kein Dezember, Kacheln „–“. */
  {
    const a = await mitEv({ uhr: new Date('2026-12-11T12:00:00'), daten: { S: { routines: [] }, LY: {}, K: { ex: { a: { n: 'Bankdrücken' } }, log: {
      '2026-11-05': { a: [[80, 10], [80, 9], [80, 8]] }, '2026-11-25': { a: [[85, 10], [85, 9], [85, 8]] } } } } });
    /* bis 17.12. über exMonate() (Monatswerte für die Jahresansicht im Blatt der Übung, mit ihr entfernt); dieselbe Regel trägt drinN(): Ein Monat zählt für eine Übung nur mit einer Einheit darin */
    P.ok('Gym: ein Monat zählt nur mit Einheit (November ja, Dezember nein)', (await a.ev('[drinN(kHist("a"), "2026-11"), drinN(kHist("a"), "2026-12")].join()')) === 'true,false', await a.ev('[drinN(kHist("a"), "2026-11"), drinN(kHist("a"), "2026-12")].join()'));
    const t = await a.ev('(() => { const d = document.createElement("div"); d.innerHTML = exMonFigs(kHist("a"), "2026-12"); return d.textContent; })()');
    P.ok('… Dezember-Kacheln ohne Prozent und ohne Pokal (leer; seit v272 Kraft nur in Monaten mit Einheit)', t.indexOf('%') < 0 && t.indexOf('+') < 0, t);
    await a.browser.close();
  }
  /*    Februar leer, Einheiten am 31.1. und 10.3. Bis v271 war der März „nach Pause“ (bis v266 +6,3 % gegen einen Februar aus dem 31.1.).
        Seit v272 zählt Kraft gegen die erste Einheit: März +6,3 % (85 / 80) ist richtig; der leere Februar hat keine Kraft. */
  {
    const a = await mitEv({ uhr: new Date('2027-03-20T12:00:00'), daten: { S: { routines: [] }, LY: {}, K: { ex: { a: { n: 'Bankdrücken' } }, log: {
      '2027-01-31': { a: [[80, 10], [80, 9], [80, 8]] }, '2027-03-10': { a: [[85, 10], [85, 9], [85, 8]] } } } } });
    const k = await a.ev('exKraft(kHist("a"), "2027-03-20")'), feb = await a.ev('(() => { const d = document.createElement("div"); d.innerHTML = exMonFigs(kHist("a"), "2027-02"); return d.textContent; })()');
    P.ok('… März nach leerem Februar: Kraft +6,25 % gegen die erste Einheit, der Februar ohne Kraft', Math.abs(k - 0.0625) < 1e-9 && feb.indexOf('%') < 0, k + ' / ' + feb);
    await a.browser.close();
  }

  /* Prüf-Agent v272: (a) Oktober hat 31 Tage, die einzige Oktober-Einheit am 1.: Kraft des Monats zählt sie (exStand mit ab wie seit v216), bis v272-Entwurf fehlte der Wert.
        (b) Laufender Dezember: a im Dezember trainiert, b nur im November. Seit v273 zeigt die Kachel des laufenden Monats genau die Zahl der Ebene (a und b),
            sein Wort 12.12.: Kachel 4,2 %, Ebene 5,5 %. Fertige Monate rechnen weiter nur über die darin trainierten Übungen. */
  {
    const a = await mitEv({ uhr: new Date('2026-12-12T12:00:00'), daten: { S: { routines: [] }, LY: {}, K: { ex: { a: { n: 'Bankdrücken' }, b: { n: 'Rudern' } }, log: {
      '2026-09-15': { a: [[80, 10]] }, '2026-10-01': { a: [[85, 10]] }, '2026-11-01': { b: [[50, 10]] }, '2026-11-20': { b: [[60, 10]] }, '2026-12-05': { a: [[90, 10]] } } } } });
    const okt = await a.ev('[exKraft(kHist("a"), "2026-10-31", "2026-10-01"), kPeriod("2026-10").kr && kPeriod("2026-10").kr.p]'), dez = await a.ev('[kPeriod("2026-12").kr, kKraft(todayKey())]'), nov = await a.ev('kPeriod("2026-11").kr');
    P.ok('Gym: Einheit am 1. eines Monats mit 31 Tagen zählt in der Kraft des Monats (+6,25 %)', okt.every(v => v != null && Math.abs(v - 0.0625) < 1e-9), JSON.stringify(okt));
    P.ok('Gym: Kraft des laufenden Monats = Zahl der Ebene (a und b)', dez[0] && dez[0].n === 2 && JSON.stringify(dez[0]) === JSON.stringify(dez[1]), JSON.stringify(dez));
    P.ok('Gym: fertiger November nur über die darin trainierte Übung (b +10 %: Schnitt 55 gegen 50)', nov && nov.n === 1 && Math.abs(nov.p - 0.1) < 1e-9, JSON.stringify(nov));
    await a.browser.close();
  }

  /* 2. StrideAge (bis v356 „Biologisches Alter“): 180 Tage gleiche Werte (Ruhepuls 58, Schritte 9000, Schlaf 7 h), VO2max 235 Tage alt (gilt noch als letzter Wert). Gleiche Werte heißen gerader Verlauf
        (bis v346 war es das Tempo 1,0; bis v266 −0,19, weil der Ruhepuls einmal voll, einmal halb zählte). */
  {
    const a = await mitEv({ uhr: new Date('2026-12-11T12:00:00'), daten: { S: { routines: [] }, LY: {}, T: { runs: {}, kp: tage('2026-12-11', 180, () => ({ rp: 58, sc: 9000, sl: 420 })), vo: { '2026-04-20': 50 } }, E: { geb: '1996-05-01', sex: 'm' } } });
    const tp = await a.ev('alVerlauf(8).map(x => x.v)');
    P.ok('StrideAge: gerader Verlauf bei gleichbleibenden Werten und altem VO2max', tp.length === 9 && Math.max(...tp) - Math.min(...tp) < 0.05, JSON.stringify(tp));
    await a.browser.close();
  }

  /* 3. und 4. (Betrag streng über parseEur und im Blatt „Ausgabe“; Buchungen vor E.finAb in der Woche): mit den Finanzen ausgebaut, 19.12. */

  /* 5. Ziel: weniger als 50 m bis zum Monatsziel hieß „noch 0 km“; jetzt „fast erreicht“ */
  {
    const a = await mitEv({});
    const t = await a.ev('zielHTML(99.97, 100, kmZ, true, 0.1)');
    P.ok('Ziel: 30 m vor dem Ziel steht „fast erreicht“ statt „noch 0 km“', /fast erreicht/.test(t) && !/noch 0/.test(t), t.replace(/<[^>]+>/g, ' '));
    P.ok('… 2 km vor dem Ziel weiter „noch 2 km“', /noch 2 km/.test(await a.ev('zielHTML(98, 100, kmZ, true, 0.1)')));
    /* Am Wert entschieden, nicht am Text der Anzeige (Prüfung 11.12., damals mit verborgenen Beträgen: eur0 zeigte •••; „Beträge verbergen“ ist mit den Finanzen ausgebaut,
       die Regel in zielHTML bleibt): Zeigt die Anzeige für jeden Wert dasselbe, steht bei 0 von 2.000 weiter „noch …“, nicht „fast erreicht“ */
    P.ok('… Anzeige ohne Zahl (•••), 0 von 2.000: nicht „fast erreicht“', !/fast erreicht/.test(await a.ev('zielHTML(0, 200000, v => "••• €", true, 100)')) && /noch ••• €/.test(await a.ev('zielHTML(0, 200000, v => "••• €", true, 100)')), (await a.ev('zielHTML(0, 200000, v => "••• €", true, 100)')).replace(/<[^>]+>/g, ' '));
    await a.browser.close();
  }

  /* 6. Sicherung über 1 MB für den Server: Die Einstellungen sagen es (bis v266 still weg, Anzeige „hochgeladen“) */
  {
    const a = await mitEv({ daten: { S: { routines: [] }, LY: {}, N: { notes: Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['n' + i, { x: 'x'.repeat(19000), f: '', c: 1, m: 1 }])) } } });
    await a.ev('(() => { hInfo = { server: { t: Date.now(), s: 200 } }; lp.v = 1; svDocs(true); })()');
    const st = await a.ev('svStatus()');
    P.ok('Server: zu große Sicherung steht in der Zeile „Für Claude“', /zu groß/.test(st), st);
    await a.ev('(() => { localStorage.setItem(SV_G, "1040000"); hInfo = { server: { t: Date.now(), s: 401 } }; })()');
    P.ok('… falscher Schlüssel geht vor der Größe', /Schlüssel falsch/.test(await a.ev('svStatus()')), await a.ev('svStatus()'));
    await a.ev('(() => { hInfo = { server: { t: Date.now(), s: 200 } }; })()');
    P.ok('… knapp über 1 MB steht 1,1 MB (aufgerundet), nicht 1,0', /1,1 MB/.test(await a.ev('svStatus()')), await a.ev('svStatus()'));
    await a.ev('(() => { N.notes = { n0: { x: "kurz", f: "", c: 1, m: 1 } }; svDocs(true); })()');
    P.ok('… wieder klein: Meldung weg', !/zu groß/.test(await a.ev('svStatus()')), await a.ev('svStatus()'));
    await a.browser.close();
  }

  fs.unlinkSync(KOPIE);   // die Kopie blieb bis zum Ausbau bei jedem Lauf im Ordner für Zwischendateien liegen
  await P.ende();
});
