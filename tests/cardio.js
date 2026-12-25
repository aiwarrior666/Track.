// Cardio (v159): Arten der Läufe (Zone 2, Intervall/Schwelle) mit eigener Seite, Frage nach der Art, Vergleich nur innerhalb der Art; Balken wie in iOS; aufgeräumt.
// Seit dem großen Umbau (25.12., seine Wahl B): Die Seite zeigt diese Woche, einen Filter und je Lauf eine Karte (Abschnitt „Die neue Seite“ am Ende). Was bis v349 die Seite war (Art, Nächster Lauf,
// Wochenleiste, Monat und Jahr, Kacheln, Graph, „Letzter Lauf“, „Läufe“), steht unverändert im Blatt „Alle Läufe“ (#an-body): Dieselben Prüfungen laufen jetzt dort. Wochen und Bestzeiten sind eigene Blätter.
const { oeffnen, text, bereich, cardio, cardioBlatt, gespeichert, pruefer, lauf, blaetterZu } = require('./lib');

lauf(async () => {
  const P = pruefer('Cardio');
  /* Uhr fest auf Fr, 20.11.2026. Läufe im November: z1 Zone 2 (5.), i1 Intervall/Schwelle (8.), z2 Zone 2 (12.), o1 ohne Art (18.).
     i1 5 km in 25:00 = 5:00 /km, o1 5 km in 24:00 = 4:48 /km. Wird o1 Intervall/Schwelle, ist i1 sein Vergleich: 12 s pro km schneller (nicht z2 vom 12., der dazwischen liegt). */
  const runs = { z1: { d: '2026-11-05', m: 6000, s: 2400, hr: 140, a: 'z2' }, i1: { d: '2026-11-08', m: 5000, s: 1500, hr: null, a: 'is' },
    z2: { d: '2026-11-12', m: 7000, s: 2700, hr: 141, a: 'z2' }, o1: { d: '2026-11-18', m: 5000, s: 1440, hr: null } };
  const o = await oeffnen({ uhr: new Date('2026-11-20T12:00:00'), ohneArt: true, reserve: true, daten: { S: { routines: [], running: null }, LY: {}, T: { runs } } }), page = o.page;
  await cardio(page);
  const frage = () => text(page, '#t-ov .l-resv:not(.weg)');
  P.ok('Lauf ohne Art: Die Frage liegt über Cardio, mit dem Lauf und den fünf Arten (seit 18.12.)', (await frage()) === 'Mi., 18. Nov. · 5,0 km · 24:00 Welcher Lauf? Zone 2 Langer Lauf Tempo Intervall Wettkampf Später', await frage());
  P.ok('kein großer Knopf „Lauf eintragen“ mehr (die Zeile unten tut es)', !(await page.$('#v-training .primary')));
  await page.click('#t-ov .l-resv-x'); await page.waitForTimeout(60);
  P.ok('„Später“: Die Frage ist weg, eine Zeile holt sie zurück', (await frage()) === '' && (await text(page, '#v-training .c-ohne')) === '1 Lauf ohne Art · zuordnen', await text(page, '#v-training .c-ohne'));
  await cardioBlatt(page);
  P.ok('Blatt „Alle Läufe“: Art als Menü (seit 18.12. fünf Arten, seit 25.12. dazu „Alle“), Zone 2 gewählt; daneben „Nächster Lauf“ offen', (await text(page, '#an-body .c-art-w .pull-k')) === 'Zone 2' && (await page.$$('#an-body .c-art-w [data-t="art"]')).length === 6 && /^Nächster Lauf · bis \d+,\d km offen$/.test(await text(page, '#an-body .c-next')));
  // Zone 2: nur z1 und z2, 13 km
  P.enthaelt('Blatt „Alle Läufe“, Zone 2: nur ihre zwei Läufe (6 + 7 = 13 km)', await text(page, '#an-body .hero'), ['13,0', '2 Läufe']);
  await page.click('#an-close'); await page.waitForTimeout(60);
  await page.click('#v-training .c-ohne'); await page.waitForTimeout(60);
  P.ok('… ein Tipp auf die Zeile fragt wieder', (await frage()).includes('Welcher Lauf?'));
  await page.click('#t-ov [data-v="is"]'); await page.waitForTimeout(80);
  const g = await gespeichert(page), weg = !(await page.$('#v-training .c-ohne')) && (await frage()) === '', karteO = await text(page, '#v-training .c-lk[data-id="o1"] .c-lt>span:first-child');
  await cardioBlatt(page);
  P.ok('Wahl „Intervall“: am Lauf gespeichert, seine Karte und das Blatt „Alle Läufe“ wechseln dorthin, die Zeile ist weg', g.T.runs.o1.a === 'is' && g.E.cArt === 'is' && (await text(page, '#an-body .c-art-w .pull-k')) === 'Intervall' && /^Intervall /.test(karteO) && weg, JSON.stringify([g.T.runs.o1, g.E.cArt, karteO]));
  P.enthaelt('Blatt, Intervall/Schwelle: i1 und o1 (10 km), Vergleich mit i1: 12 s pro km schneller', await text(page, '#an-body'), ['10,0', '2 Läufe', '12 s']);
  P.ok('Messwert im Graphen: bei Intervall/Schwelle steht Pace vorn', (await text(page, '#an-body [data-t="metric"][aria-pressed="true"]')) === 'Pace');
  // Neuer Lauf über die Zeile in „Läufe“ (seit v213 ohne Plus oben): Art vorgewählt wie das Blatt
  await page.click('#an-body [data-t="add"]'); await page.waitForTimeout(80);
  P.ok('Blatt „Lauf eintragen“: Art vorgewählt wie die Seite, fünf Arten zur Wahl', (await text(page, '#t-art [aria-pressed="true"]')) === 'Intervall' && (await page.$$('#t-art .chip')).length === 5);
  await page.click('#t-art [data-v="z2"]'); await page.fill('#t-km', '5'); await page.fill('#t-min', '30');
  await page.click('#t-save'); await page.waitForTimeout(150);
  const g2 = await gespeichert(page), neu = Object.values(g2.T.runs).find(r => r && r.d === '2026-11-20');
  P.ok('gespeichert mit der gewählten Art, das Blatt dahinter steht noch und folgt (Zone 2)', neu && neu.a === 'z2' && g2.E.cArt == null && (await page.$eval('#ansheet', d => d.open)) && (await text(page, '#an-body .c-art-w .pull-k')) === 'Zone 2', JSON.stringify(neu));
  // Balken im Jahr: oben gerundet, volle Fläche; Ablesen wählt den Balken, ohne Linie und Punkt
  await page.click('#an-body [data-t="mode"][data-v="year"]'); await page.waitForTimeout(80);
  const svg = await page.$('#an-body [data-blk="div-card-chart"] svg.scrub.balken'), b = svg && await svg.boundingBox();
  P.ok('Jahr: Balken als Pfad (oben gerundet), der laufende Monat voll', !!svg && (await page.$$eval('#an-body path.g-pos.jetzt', l => l.length)) === 1);
  if (b) { await page.mouse.click(b.x + b.width * 0.69, b.y + b.height * 0.5); await page.waitForTimeout(80); }
  const ab = await page.evaluate(() => { const s = document.querySelector('#an-body svg.balken'), l = s.querySelector('.g-scrub line'); return { wahl: s.classList.contains('wahl'), sel: s.querySelectorAll('.g-pos.sel').length, linie: l ? getComputedStyle(l).display : '', schild: (s.querySelector('.g-scrub text') || {}).textContent }; });
  P.ok('Ablesen: ein Balken gewählt, keine Linie, Schild mit dem Wert (November: 6 + 7 + 5 = 18 km)', ab.wahl && ab.sel === 1 && ab.linie === 'none' && ab.schild === '18,0 kmNovember', JSON.stringify(ab));
  /* Vergleich unter der großen Zahl (v176): November bis heute 6 km, Oktober bis zum 20. 4 km (der Lauf am 25. zählt nicht) → „2,0 km mehr als bis zum 20. Oktober“ */
  const v = await oeffnen({ uhr: new Date('2026-11-20T12:00:00'), daten: { S: { routines: [], running: null }, LY: {}, T: { runs: { a: { d: '2026-10-03', m: 4000, s: 1500, hr: 140, a: 'z2' }, b: { d: '2026-10-25', m: 9000, s: 3300, hr: 140, a: 'z2' }, c: { d: '2026-11-05', m: 6000, s: 2300, hr: 140, a: 'z2' } } } } });
  await cardioBlatt(v.page);
  const vglC = await v.page.evaluate(() => { const p = [...document.querySelectorAll('#an-body .hero .sub')].pop(); return p.textContent + '|' + !!p.querySelector('.up'); });
  P.ok('Cardio: „2,0 km mehr als bis zum 20. Oktober“, der Betrag grün', vglC === '2,0 km mehr als bis zum 20. Oktober|true', vglC);
  await v.browser.close();
  /* ---- v229: Details aus Health (iPhone-App ab 2.8). Die Hülle ist nachgestellt und liefert Strecke und Puls in Abschnitten von 10 s; gerechnet wird in der App. ----
     Lauf B (17.11., Intervall/Schwelle): 10 min Einlaufen mit 9 km/h (25 m je Abschnitt), 6 × (3 min Belastung, 2 min Gehen mit 6 km/h), 10 min Auslaufen.
       Belastungen 1 bis 5 mit 42 m je Abschnitt (15,12 km/h, 756 m), die sechste mit 39,9 m (14,36 km/h, 718 m): Ø (5 × 756 + 718) / 1080 s = 15,0 km/h, letzte zur ersten −5,0 %.
     Lauf A (10.11.) genauso mit 40 m je Abschnitt: 14,4 km/h, B ist also 0,6 km/h schneller.
     Lauf Z (18.11., Zone 2): 40 min mit 9 km/h, Puls erst 140, ab der Mitte 147. Ohne die ersten fünf Minuten sind die Hälften je 105 Abschnitte: Schläge 90 × 140 + 15 × 147 = 14805 gegen 105 × 147 = 15435,
       Drift seit 18.12. nach Friel (erste − zweite) / erste = 1 − 14805 / 15435 = 4,1 % (bis dahin 15435 / 14805 − 1 = 4,3 %). Lauf Z0 (11.11.): Puls durchgehend 138, Drift 0.
     Zonen mit Ruhepuls 46 und Maximalpuls 190 (gemessen höchstens 170, ohne Geburtstag gilt 190; seit 21.12. derselbe für Belastung und Stress, bis v322 hier mindestens 185
     mit Ruhepuls 50): Grenzen 132,4, 146,8, 161,2, 175,6. Z: 20 min in Zone 2 (140), 20 min in Zone 3 (147) = 50 %; Z0: 100 %. */
  {
    const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: q => window.__post.push(JSON.parse(JSON.stringify(q))) } } }; };
    const U = n => 'AAAAAAAA-0000-4000-8000-00000000000' + n, wdh = (v, n) => new Array(n).fill(v);
    const iv = (schnell, letzte) => [].concat(wdh(25, 60), ...[0, 1, 2, 3, 4, 5].map(k => wdh(k === 5 ? letzte : schnell, 18).concat(wdh(100 / 6, 12))), wdh(25, 60));
    const ivPuls = [].concat(wdh(130, 60), ...[0, 1, 2, 3, 4, 5].map(() => wdh(170, 18).concat(wdh(150, 12))), wdh(135, 60));
    const sum = a => Math.round(a.reduce((x, y) => x + y, 0));
    const spA = iv(40, 40), spB = iv(42, 39.9);
    const runs = { a: { d: '2026-11-10', m: sum(spA), s: 3000, hr: 150, a: 'is', h: U(1) }, b: { d: '2026-11-17', m: sum(spB), s: 3000, hr: 152, a: 'is', h: U(2) },
      z: { d: '2026-11-18', m: 6000, s: 2400, hr: 143, a: 'z2', h: U(3) }, z0: { d: '2026-11-11', m: 6000, s: 2400, hr: 138, a: 'z2', h: U(4) }, hand: { d: '2026-11-03', m: 5000, s: 1800, hr: null, a: 'z2' } };
    const h = await oeffnen({ uhr: new Date('2026-11-20T12:00:00'), skript: huelle, daten: { S: { routines: [], running: null }, LY: {}, T: { runs }, E: { cArt: 'is' } } }), hp = h.page;
    const posts = () => hp.evaluate(() => window.__post.filter(q => q.art === 'laufDetails'));
    /* Prüfung 8.12.: Solange die Hülle details nicht meldet (iOS hat nach den Laufwerten noch nicht gefragt, oder Fassung 2.8), wird nicht gefragt: Sonst kämen Strecke und Puls, die Laufwerte aber nie mehr */
    await hp.evaluate(() => window.TrackHuelle.info({ app: '2.8', health: 'an' })); await hp.waitForTimeout(60);
    P.ok('ohne „details“ in der Auskunft fragt die App nicht', (await posts()).length === 0);
    await hp.evaluate(() => window.TrackHuelle.info({ app: '2.9', health: 'an', details: true })); await hp.waitForTimeout(60);
    let ps = await posts();
    P.ok('Health verbunden: Die App fragt einmal nach den Details der Läufe aus Health, die jüngsten zuerst; der Lauf von Hand ist nicht dabei', ps.length === 1 && ps[0].ids.join() === [U(3), U(2), U(4), U(1)].join(), JSON.stringify(ps));
    const n = await hp.evaluate(l => window.TrackHuelle.laufDetails(l), [
      { id: U(2), z: 10, sp: spB, pu: ivPuls }, { id: U(1), z: 10, sp: spA, pu: ivPuls },
      { id: U(3), z: 10, sp: wdh(25, 240), pu: wdh(140, 120).concat(wdh(147, 120)), sl: 1.1, bk: 250, vo: 9.2, pw: 230, st: 6600, hm: 35 }, { id: U(4), z: 10, sp: wdh(25, 240), pu: wdh(138, 240) }, { id: 'FREMD', z: 10, sp: [1] }]);
    await hp.evaluate(() => window.TrackHuelle.form({ vo: [['2026-10-01', 47.5], ['2026-11-15', 48.2]], rp: 46 })); await hp.waitForTimeout(80);
    let g = await gespeichert(hp); const B = g.T.runs.b, Z = g.T.runs.z;
    P.ok('Antwort: vier Läufe bekommen Details, die fremde Kennung nichts; danach fragt die App nicht noch einmal', n === 4 && (await posts()).length === 1 && Object.keys(g.T.runs).length === 5, n + ' ' + JSON.stringify(await posts()));
    P.ok('Intervalle erkannt: sechs Belastungen zu 3 Minuten, die erste 756 m mit Puls bis 170 und 2 Minuten Pause, die letzte 718 m ohne Pause danach',
      B.dv === 2 && B.iv.length === 6 && B.iv[0].join() === '756,180,170,120' && B.iv[5].join() === '718,180,170,0', JSON.stringify(B.iv));
    P.ok('Verlauf: 300 Abschnitte werden 75 Punkte zu 40 s; Einlaufen 9,0 km/h, Belastung 15,1 km/h', B.ku.z === 40 && B.ku.v.length === 75 && B.ku.v[0] === 90 && B.ku.v[16] === 151, JSON.stringify(B.ku).slice(0, 160));
    P.ok('Zone-2-Lauf: keine Belastungen (ein Tempo), Drift 4,1 %, Puls-Verteilung 140 und 147 je 20 Minuten, Laufwerte der Uhr gespeichert',
      !Z.iv && Z.dr === 4.1 && Z.hz[0] === 140 && Z.hz[1] === 1200 && Z.hz[8] === 1200 && Z.hz.length === 9 && Z.sl === 1.1 && Z.bk === 250 && Z.vo === 9.2 && Z.pw === 230 && Z.st === 6600 && Z.hm === 35, JSON.stringify(Z));
    P.ok('VO2max je Tag und Ruhepuls gespeichert', g.T.vo['2026-11-15'] === 48.2 && g.T.rp === 46, JSON.stringify([g.T.vo, g.T.rp]));
    /* Seite Intervall/Schwelle */
    await cardioBlatt(hp);
    const tv = () => text(hp, '#an-body');
    P.enthaelt('Intervall/Schwelle: Kachel „Im Intervall“ (bis v329 „Belastung“) statt Effizienz (Ø beider Läufe 14,7 km/h), Graph zeigt von selbst die Intervalle', await tv(), ['14,7km/h Im Intervall', 'Letzte Läufe Intervalle']);
    P.ok('… als Kurve der zwei Läufe', !!(await hp.$('#an-body svg[aria-label="Intervalle der letzten 2 Läufe"]')));
    P.enthaelt('Klappzeile „Letzter Lauf“: rechts der Vergleich der Belastung', await text(hp, '#an-body [data-fold="letzterLauf"]'), ['50:00 +0,6 km/h']);
    await hp.click('#an-body [data-fold="letzterLauf"]'); await hp.waitForTimeout(60);
    P.enthaelt('… aufgeklappt: Tempo der Belastungen mit „6 × 3:00“, Balken je Belastung, Abfall zur letzten', (await text(hp, '#an-body .kvs')), ['6 × 3:00 15,0km/h +0,6 km/h', 'Letzter zum ersten −5,0%']);
    P.ok('… sechs Balken; beim Ablesen steht die Belastung mit Dauer, Tempo und Puls', (await hp.$$eval('#an-body .kvs svg[aria-label="Tempo je Abschnitt"] path.g-pos', l => l.length)) === 6 &&
      (await hp.$eval('#an-body .kvs svg[aria-label="Tempo je Abschnitt"]', e => JSON.parse(e.dataset.pts)[5][2])) === 'Intervall 6 · 3:00 · 14,4 km/h · Puls bis 170');
    P.enthaelt('Liste: Der Lauf zeigt das Tempo der Belastungen statt der Pace', await text(hp, '#an-body [data-id="b"]'), ['15,0 km/h', '6 × 3:00 · +0,6 km/h']);
    /* Wochen: seit 25.12. die Karte auf der Seite (diese Woche) und das Blatt „Wochen“ (Schnitt der letzten vollen Wochen, höchstens vier, ab dem ersten Lauf; acht Wochen als Balken) */
    await cardio(hp);
    P.ok('Karte „Diese Woche“: 8,7 hart und 6,0 locker', (await text(hp, '#v-training .c-wk')) === 'Diese Woche 14,7 km' && (await text(hp, '#v-training .c-wl')) === 'locker 6,0 hart 8,7', await text(hp, '#v-training .c-wo'));
    await cardioBlatt(hp, 'wochen');
    P.ok('Blatt „Wochen“: zwei volle Wochen seit dem ersten Lauf (5 und 14,5 km), 11 von 19,5 km locker; die laufende Woche zählt nicht als ganze', (await text(hp, '#an-body .figs .fig')) === '9,8km Ø der letzten 2 Wochen | 56% davon locker', await text(hp, '#an-body .figs .fig'));
    P.ok('… acht Wochen, beim Ablesen die Woche ab Montag mit dem harten Anteil', (await hp.$eval('#an-body svg[aria-label^="Kilometer je Woche"]', e => JSON.parse(e.dataset.pts).pop()[2])) === 'ab Mo., 16. Nov. · 14,7 km · 8,7 hart' &&
      (await hp.$$eval('#an-body svg[aria-label^="Kilometer je Woche"] text[text-anchor="middle"]', l => l.map(t => t.textContent).join(' '))) === '28. 5. 12. 19. 26. 2. 9. 16.');
    /* Bis v349 eine Klappzeile „Form“ mit VO2max und Prognose; seit 25.12. die Prognose im Blatt „Bestzeiten“, die VO2max im Fortschritt */
    await cardioBlatt(hp, 'best'); P.ok('Blatt „Bestzeiten“: die Prognose für drei Strecken', /^\d+:\d\d 5 km \| \d+:\d\d 10 km \| \d:\d\d:\d\d Halbmarathon$/.test(await text(hp, '#an-body .figs .fig')), await text(hp, '#an-body .figs .fig'));
    await blaetterZu(hp); await hp.click('#v-training .subtabs [data-v="fort"]'); await hp.waitForTimeout(100);
    P.enthaelt('VO2max der Uhr im Fortschritt', await text(hp, '#v-training .f-z[data-v="vo"]'), ['VO', '48,2']); await cardio(hp);
    /* Blatt des Laufs: Details oben, Tastatur bleibt zu; nur die Art ändern lässt Kennung und Details stehen, eine andere Strecke nimmt sie weg */
    await hp.click('#v-training [data-id="b"]'); await hp.waitForTimeout(100); await hp.click('#an-body [data-t="edit"]'); await hp.waitForTimeout(150);
    /* Seit der Nacht 23./24.12. stehen Kurven, Zonen und Laufwerte nur noch auf der Seite des Laufs; das Blatt beginnt mit den Feldern, danach steht die Seite wieder da */
    P.ok('Blatt „Lauf ändern“: beginnt mit den Feldern, kein Feld hat den Fokus', !(await hp.$('#tsheet svg[role="img"]')) && (await hp.evaluate(() => document.activeElement.id)) !== 't-km');
    await hp.click('#t-save'); await hp.waitForTimeout(120); g = await gespeichert(hp); await blaetterZu(hp);
    P.ok('unverändert gespeichert: Kennung und Details bleiben', g.T.runs.b.h === U(2) && g.T.runs.b.dv === 2 && g.T.runs.b.iv.length === 6, JSON.stringify(g.T.runs.b).slice(0, 120));
    /* Seite Zone 2 */
    await cardioBlatt(hp); await hp.click('#an-body .c-art-w .pull-k'); await hp.click('#an-body .c-art-w [data-t="art"][data-v="z2"]'); await hp.waitForTimeout(80);   // seit 18.12. ein Menü
    P.enthaelt('Zone 2, „Letzter Lauf“ (offen): Anteil in Zone 2 und Pulsdrift je mit Vergleich zum Lauf davor', await text(hp, '#an-body .kvs'), ['In Zone 2 50% −50', 'Pulsdrift 4,1% +4,1', 'Z3 20:00 Z2 20:00 Z1 0:00']);
    P.ok('… mehr Zone 2 wäre grün, mehr Drift ist rot', (await hp.$$eval('#an-body .kvs .delta.down', l => l.length)) >= 2);
    const menue = await hp.$$eval('#an-body .pull-m [data-t="metric"]', l => l.map(b => b.textContent).join('|'));
    P.ok('Auswahl im Graphen: nur Messwerte mit zwei Läufen (Schrittwerte hat nur einer)', menue === 'Effizienz|Pace|In Zone 2|Pulsdrift', menue);
    await hp.click('#an-body [data-blk="div-card-chart"] .pull-k'); await hp.click('#an-body [data-blk="div-card-chart"] .pull-m [data-v="dr"]'); await hp.waitForTimeout(80);
    P.ok('Pulsdrift gewählt: gemerkt, Kurve mit gedrehter Achse (weniger Drift steht oben)', (await gespeichert(hp)).E.cMet === 'dr' && (await hp.$eval('#an-body svg[aria-label="Pulsdrift der letzten 2 Läufe"]', e => { const q = JSON.parse(e.dataset.pts); return q[0][1] < q[1][1] && q[1][2]; })) === 'Mi., 18. Nov. · 4,1 %');
    await hp.click('#an-body [data-id="z"]'); await hp.waitForTimeout(100);
    P.enthaelt('Seite des Zone-2-Laufs: Zonen und die Laufwerte der Uhr (6600 Schritte in 40 min = 165)', await text(hp, '#an-body'), ['Z2 20:00', '4,1% Pulsdrift', '165 Schritte/min', '1,10m Schrittlänge', '250ms Bodenkontakt', '9,2cm Vertikal', '230W Leistung', 'Anstieg']); await hp.click('#an-body [data-t="edit"]'); await hp.waitForTimeout(150);
    await hp.fill('#t-km', '6,5'); await hp.click('#t-save'); await hp.waitForTimeout(120); g = await gespeichert(hp); await blaetterZu(hp);
    P.ok('Strecke von Hand geändert: Kennung und Details sind weg, der Lauf bleibt', g.T.runs.z.m === 6500 && !g.T.runs.z.h && !g.T.runs.z.dv && !g.T.runs.z.hz && !g.T.runs.z.sl, JSON.stringify(g.T.runs.z));
    /* Einstellungen: Maximalpuls; mit 200 liegen die Grenzen bei 138,4 und 153,8, der Lauf Z0 (Puls 138) fällt aus Zone 2 */
    await hp.click('#gear'); await hp.waitForTimeout(80);
    P.enthaelt('Einstellungen → Cardio: Maximalpuls geschätzt (ohne Geburtstag 190, gemessen nur 170), Zone 2 von 132 bis 147', await text(hp, '#es-body'), ['Maximalpuls 190 · geschätzt', 'Ruhepuls (46)', 'Zone 2 liegt damit bei 132 bis 147']);
    await hp.click('#es-body [data-h="cMax"]'); await hp.keyboard.type('200'); await hp.keyboard.press('Enter'); await hp.waitForTimeout(100);
    P.enthaelt('Maximalpuls 200 gewählt: gespeichert, Zone 2 von 138 bis 154', await text(hp, '#es-body'), ['Maximalpuls 200', 'Zone 2 liegt damit bei 138 bis 154']);
    P.ok('… E.cMax', (await gespeichert(hp)).E.cMax === 200);
    /* Neu laden: Die Details überstehen normT(); nach einer zweiten Auskunft wird nur nach dem geänderten Lauf nicht mehr gefragt (er ist jetzt von Hand) */
    const vor = JSON.stringify((await gespeichert(hp)).T); await hp.reload(); await hp.waitForTimeout(300);
    await hp.evaluate(() => window.TrackHuelle.info({ app: '2.9', health: 'an', details: true })); await hp.waitForTimeout(60);
    P.ok('nach dem Neuladen dieselben Daten, keine neue Frage (alle Läufe aus Health haben Details)', JSON.stringify((await gespeichert(hp)).T) === vor && (await posts()).length === 0, JSON.stringify(await posts()));
    /* Prüfung 8.12.: Ein frischer Lauf (heute), zu dem Health erst den Puls hat, wird nicht als fertig gemerkt; die nächste Auskunft (App kommt zurück) fragt wieder, dazwischen nicht.
       Ein Lauf mit dv 1 (von v229 geholt, womöglich ohne Laufwerte) wird einmal neu geholt. Drift −0,04 (Puls 139,06 gegen 139) wird 0 und steht nie als „-0,0“ da; die Achse der Drift zeigt „0,0“. */
    const heute = new Date('2026-11-20T08:00:00').getTime();
    await hp.evaluate(([t, id]) => window.TrackHuelle.laeufe([{ id, t, s: 2400, m: 6000, hr: 139 }]), [heute, U(5)]); await hp.waitForTimeout(60);
    ps = await posts();
    P.ok('neuer Lauf aus Health: gleich nach seinen Details gefragt', ps.length === 1 && ps[0].ids.join() === U(5), JSON.stringify(ps));
    await hp.evaluate(l => window.TrackHuelle.laufDetails(l), [{ id: U(5), z: 10, sp: [], pu: wdh(139, 240) }]);
    g = await gespeichert(hp); const frisch = Object.values(g.T.runs).find(r => r && r.h === U(5));
    P.ok('… nur der Puls da: er steht sofort am Lauf, gilt aber als unvollständig (dv 1, seit v339), keine zweite Frage vor der nächsten Auskunft', frisch && frisch.dv === 1 && !!frisch.hz && (await posts()).length === 1, JSON.stringify(frisch));
    await hp.evaluate(() => window.TrackHuelle.info({ app: '2.9', health: 'an', details: true })); await hp.waitForTimeout(60);
    ps = await posts();
    P.ok('… die nächste Auskunft fragt wieder', ps.length === 2 && ps[1].ids.join() === U(5), JSON.stringify(ps));
    await hp.evaluate(l => window.TrackHuelle.laufDetails(l), [{ id: U(5), z: 10, sp: wdh(25, 240), pu: wdh(139.06, 135).concat(wdh(139, 105)) }]); await hp.waitForTimeout(60);
    g = await gespeichert(hp); const fertig = Object.values(g.T.runs).find(r => r && r.h === U(5));
    P.ok('… jetzt mit Strecke: gemerkt (dv 2), Drift 0 ohne Vorzeichen', fertig.dv === 2 && fertig.ku.v.length === 80 && Object.is(fertig.dr, 0), JSON.stringify([fertig.dv, fertig.dr]));
    await hp.evaluate(() => { const d = JSON.parse(localStorage.getItem('takt.v1')); d.T.runs.a.dv = 1; for (const k in d.T.runs) if (d.T.runs[k] && !d.T.runs[k].a) d.T.runs[k].a = 'z2'; localStorage.setItem('takt.v1', JSON.stringify(d)); }); await hp.reload(); await hp.waitForTimeout(300);
    await hp.evaluate(() => window.TrackHuelle.info({ app: '2.9', health: 'an', details: true })); await hp.waitForTimeout(60);
    ps = await posts();
    P.ok('Lauf mit dv 1 (aus v229): wird einmal neu geholt', ps.length === 1 && ps[0].ids.join() === U(1), JSON.stringify(ps));
    await cardioBlatt(hp);
    const achse = await hp.$$eval('#an-body svg[aria-label^="Pulsdrift der letzten"] text', l => l.map(t => t.textContent).join(' '));
    P.ok('Achse der Pulsdrift (gedreht): „0,0“, kein „-0,0“', / 0,0 /.test(' ' + achse + ' ') && achse.indexOf('-0') < 0, achse);
    P.ok('keine Seitenfehler mit Details', !h.fehler.length, h.fehler.join(' | '));
    await h.browser.close();
  }
  /* Prognose (Probe aus der Tabelle von Jack Daniels: VDOT 50 sind 5 km in 19:57 und 10 km in 41:21) und Wochen über den Jahreswechsel:
     Fr, 1.1.2027; die Woche beginnt am Mo, 28.12.2026. Lauf am 29.12. (5 km in 19:57) und am 1.1. (3 km) = 8,0 km diese Woche. 320 px breit. */
  {
    const w = await oeffnen({ uhr: new Date('2027-01-01T12:00:00'), breite: 320, daten: { S: { routines: [], running: null }, LY: {}, T: { runs: { a: { d: '2026-12-29', m: 5000, s: 1197, hr: 180, a: 'is' }, b: { d: '2027-01-01', m: 3000, s: 1200, hr: 130, a: 'z2' } } } } }), wp = w.page;
    const drin = sel => wp.evaluate(q => { const r = document.documentElement.scrollWidth <= 320 && document.querySelector('#scroll').scrollWidth <= document.querySelector('#scroll').clientWidth, l = [...document.querySelectorAll(q + ' *')].filter(e => e.getClientRects().length); return r && l.length > 10 && l.every(e => { const x = e.getBoundingClientRect(); return x.right <= 320.5 && x.left >= -0.5; }); }, sel);
    await cardio(wp);
    P.ok('Karte „Diese Woche“ über den Jahreswechsel: 5 km hart am Dienstag, 29.12., und 3 km locker heute, Freitag, 1.1.', (await text(wp, '#v-training .c-wk')) === 'Diese Woche 8,0 km' && (await text(wp, '#v-training .c-wl')) === 'locker 3,0 hart 5,0' && (await wp.$$eval('#v-training .c-wb>span', l => l.map(s => [...s.querySelectorAll('i')].map(i => i.className).join() + (s.className ? '*' : '')).join('|'))) === '|h|||l*||', await text(wp, '#v-training .c-wo'));
    const breit = [await drin('#v-training')];
    await cardioBlatt(wp, 'wochen'); breit.push(await drin('#an-body'));
    P.enthaelt('Blatt „Wochen“ über den Jahreswechsel: 5 + 3 km in der Woche ab 28.12., 3 von 8 km locker', await text(wp, '#an-body .figs') + ' ' + await wp.$eval('#an-body svg[aria-label^="Kilometer je Woche"]', e => JSON.parse(e.dataset.pts).pop()[2]), ['8,0km diese Woche', '38% davon locker', 'ab 28. Dez. 2026 · 8,0 km · 5,0 hart']);
    await cardioBlatt(wp, 'best'); breit.push(await drin('#an-body'));
    const pr = await text(wp, '#an-body .figs');
    P.ok('Prognose aus dem besten Lauf (5 km in 19:57): 5 km wieder 19:57, 10 km 41:2x, Halbmarathon 1:31:xx', /^19:57 5 km 41:2\d 10 km 1:31:\d\d Halbmarathon$/.test(pr), pr);
    await cardioBlatt(wp); breit.push(await drin('#an-body')); await wp.click('#an-body [data-t="mode"][data-v="year"]'); await wp.waitForTimeout(80); breit.push(await drin('#an-body'));
    P.ok('320 px: nichts ragt seitlich hinaus (Seite, Blätter Wochen, Bestzeiten, Alle Läufe im Monat und im Jahr)', breit.length === 5 && breit.every(Boolean), breit.join());
    P.ok('keine Seitenfehler', !w.fehler.length, w.fehler.join(' | '));
    await w.browser.close();
  }
  /* Audit 11.12.: Der Schritt „Cardio neu beginnen“ (v231) ist ausgebaut. Auch im echten Browser (o.historie, nicht ferngesteuert) bleiben alte Läufe nach dem Start
     und nach dem Neuladen stehen, wie auf einem neuen Gerät nach dem Einlesen der Sicherung. */
  {
    const n = await oeffnen({ historie: true, uhr: new Date('2026-12-12T12:00:00'),
      daten: { S: { routines: [], running: null }, LY: {}, T: { vo: { '2026-11-01': 47 }, runs: { alt: { d: '2026-12-06', m: 5000, s: 1500, hr: 150, a: 'is' }, uralt: { d: '2026-03-02', m: 8000, s: 3000, hr: 140, a: 'z2' }, neu: { d: '2026-12-10', m: 6000, s: 1900, hr: 145, a: 'z2' } } } } });
    const np = n.page;
    await np.reload(); await np.waitForSelector('#v-heute');
    const g = await gespeichert(np);
    P.ok('Läufe vor dem 7.12. bleiben (kein Lösch-Schritt mehr), auch nach dem Neuladen', Object.keys(g.T.runs).filter(k => g.T.runs[k]).sort().join() === 'alt,neu,uralt', JSON.stringify(g.T.runs));
    P.ok('… kein Merker und keine Kopie', await np.evaluate(() => !localStorage.getItem('takt.laufNeu') && !localStorage.getItem('takt.laufAlt')));
    await n.browser.close();
  }
  /* ---- Cardio neu, Scheibe 1 (18.12.): Strecke aus Health (iPhone-App ab 4.2 meldet route), km-Abschnitte, Bestleistungen, Drift nach Friel ----
     Lauf R (1.12., Kennung U1, schon mit Details dv 2): 6 min mit 25 m je 10 s (9 km/h, Puls 150), 1 min Stehen (0 m, Puls 120), dann 30 min mit 50/3 m je 10 s (6 km/h, Puls 140) und 5 min Stehen (Puls 100).
       Strecke 900 + 3000 = 3900 m. km 1: 900 m in 360 s + Stehen (zählt nicht) + 100 m zu 6 km/h (60 s) = 420 s, Puls (36 × 150 + 6 × 140) / 42 = 148,6; km 2 und 3: je 600 s; Rest 900 m = 540 s, Puls 140 (Stehen zählt nicht).
       Bestleistung 1 km: ab Beginn 360 + 60 + 60 = 480 s (Stehen zählt hier mit, echte Zeit). Kein 5-km-Wert (3,9 km). Lauf S (2.12., U2): ohne Strecke im Lauf (Laufband): rt leer, rv 1 → dv 3 ohne rt. */
  {
    const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: q => window.__post.push(JSON.parse(JSON.stringify(q))) } } }; };
    const U = n => 'BBBBBBBB-0000-4000-8000-00000000000' + n, wdh = (v, n) => new Array(n).fill(v);
    const sp = [].concat(wdh(25, 36), wdh(0, 6), wdh(50 / 3, 180), wdh(0, 30)), pu = [].concat(wdh(150, 36), wdh(120, 6), wdh(140, 180), wdh(100, 30));
    const rt = [[50.11, 8.68, 0, 100], [50.112, 8.682, 600, 104], [50.115, 8.685, 2520, 98]];
    const runs = { r: { d: '2026-12-01', m: 3900, s: 2520, hr: 140, a: 'z2', h: U(1), dv: 2 }, s: { d: '2026-12-02', m: 3000, s: 1200, hr: 150, a: 'z2', h: U(2), dv: 2 } };
    /* Ruhepuls 55: Mit dem Maximalpuls 190 (seit 21.12., bis dahin 185) liegt Zone 2 bei 136 bis 149,5; Puls 150 bleibt wie bisher knapp darüber (6 von 42 min: 71 % in Zone 2) */
    const h = await oeffnen({ uhr: new Date('2026-12-05T12:00:00'), skript: huelle, daten: { S: { routines: [], running: null }, LY: {}, T: { runs, rp: 55 } } }), hp = h.page;
    const posts = () => hp.evaluate(() => window.__post.filter(q => q.art === 'laufDetails'));
    await hp.evaluate(() => window.TrackHuelle.info({ app: '4.1', health: 'an', details: true })); await hp.waitForTimeout(60);
    P.ok('Gegenfall: iPhone-App ohne Strecke (4.1) fragt Läufe mit Details nicht noch einmal', (await posts()).length === 0, JSON.stringify(await posts()));
    await hp.evaluate(() => window.TrackHuelle.info({ app: '4.2', health: 'an', details: true, route: true })); await hp.waitForTimeout(60);
    P.ok('iPhone-App mit Strecke (4.2): beide Läufe werden einmal neu geholt', JSON.stringify((await posts()).map(q => q.ids)) === JSON.stringify([[U(2), U(1)]]), JSON.stringify(await posts()));
    await hp.evaluate(a => window.TrackHuelle.laufDetails([{ id: a[0], z: 10, sp: a[2], pu: a[3], rt: a[4], rv: 1 }, { id: a[1], z: 10, sp: new Array(120).fill(25), pu: new Array(120).fill(150), rt: [], rv: 1 },
      { id: 'X', z: 10, sp: [1], rt: [[200, 8, 0, 0], [50, 8, 1, 1]], rv: 1 }]), [U(1), U(2), sp, pu, rt]); await hp.waitForTimeout(80);
    let g = await gespeichert(hp), R = g.T.runs.r, S = g.T.runs.s;
    P.ok('Lauf R: dv 3, Strecke mit drei Punkten gespeichert', R.dv === 3 && JSON.stringify(R.rt) === JSON.stringify(rt), JSON.stringify(R));
    P.ok('km-Abschnitte: 420 (Stehen zählt nicht), 600, 600 s, Rest 900 m in 540 s; Puls je km ohne Stehen', JSON.stringify(R.km) === JSON.stringify([[420, 149], [600, 140], [600, 140], [540, 140, 900]]), JSON.stringify(R.km));
    P.ok('Bestleistung: 1 km in 480 s, kein 5-km-Wert', JSON.stringify(R.be) === JSON.stringify({ 1000: 480 }), JSON.stringify(R.be));
    P.ok('Lauf S ohne Strecke (Laufband): dv 3, keine Strecke; danach fragt die App nicht mehr', S.dv === 3 && !S.rt && (await posts()).length === 1, JSON.stringify(S));
    await hp.reload(); await hp.waitForTimeout(300);
    g = await gespeichert(hp);
    P.ok('nach dem Neuladen: Strecke, km und Bestleistung unverändert (normT)', JSON.stringify(g.T.runs.r.rt) === JSON.stringify(rt) && g.T.runs.r.km.length === 4 && g.T.runs.r.be[1000] === 480);
    /* Ungültiges fällt beim Laden einzeln weg: Strecke mit Breite 200, km mit Rest an falscher Stelle */
    await hp.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); o.T.runs.r.rt[1][0] = 200; o.T.runs.r.km[0].push(500); localStorage.setItem('takt.v1', JSON.stringify(o)); });
    await hp.reload(); await hp.waitForTimeout(300); g = await gespeichert(hp);
    /* Prüfer 19.12., Fund 5: ein Rest von 999,6 m wird nicht zu 1000 m (sonst verwarf normT alle Abschnitte) */
    await hp.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); o.T.runs.k = { d: '2026-12-03', m: 3000, s: 1000, hr: 150, a: 'z2', h: 'BBBBBBBB-0000-4000-8000-000000000003', dv: 2 }; localStorage.setItem('takt.v1', JSON.stringify(o)); });
    await hp.reload(); await hp.waitForTimeout(300); await hp.evaluate(() => window.TrackHuelle.info({ app: '4.2', health: 'an', details: true, route: true })); await hp.waitForTimeout(80);
    await hp.evaluate(() => window.TrackHuelle.laufDetails([{ id: 'BBBBBBBB-0000-4000-8000-000000000003', z: 10, sp: new Array(100).fill(29.996), pu: new Array(100).fill(150), rv: 1 }])); await hp.waitForTimeout(100);
    { const k = (await gespeichert(hp)).T.runs.k; P.ok('Rest 999,6 m: als 999 m gespeichert, die zwei vollen km bleiben', k.km && k.km.length === 3 && k.km[2][2] === 999, JSON.stringify(k.km)); }
    /* Fund 6: ein Lauf ohne Strecke, für den die iPhone-App kein Bild hat, zeigt keine leere Kartenfläche */
    await cardio(hp);
    await hp.evaluate(() => { window.__post = []; });
    await hp.click('#v-training [data-t="lauf"][data-id="k"]'); await hp.waitForTimeout(150);
    const kk = await hp.evaluate(() => window.__post.filter(q => q.art === 'karte').map(q => q.key));
    await hp.evaluate(k => window.TrackHuelle.karte({ key: k }), kk[0]); await hp.waitForTimeout(100);
    P.ok('Lauf ohne Strecke, App ohne Bild: keine leere Kartenfläche, die Zahlen stehen groß', kk.length === 1 && !(await hp.$('#an-body .k-flaeche')) && !!(await hp.$('#an-body .l-gross')), JSON.stringify(kk));
    await hp.click('#an-close'); await hp.waitForTimeout(300);
    P.ok('ungültige Strecke und km fallen weg, der Lauf und seine Bestleistung bleiben', !g.T.runs.r.rt && !g.T.runs.r.km && g.T.runs.r.be[1000] === 480 && g.T.runs.r.m === 3900, JSON.stringify(g.T.runs.r));
    /* Scheibe 2 und 4: Seite des Laufs. Zeile → Seite mit Zahlen, Abschnitten, Zusatz Zone 2; die Karte wird bei der iPhone-App angefragt, ihre Antwort ersetzt die Linie; „Lauf ändern“ öffnet das Blatt */
    await hp.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); o.T.runs.r.rt = [[50.11, 8.68, 0, 100], [50.112, 8.682, 600, 104], [50.115, 8.685, 2520, 98]]; o.T.runs.r.km = [[420, 149], [600, 140], [600, 140], [540, 140, 900]]; localStorage.setItem('takt.v1', JSON.stringify(o)); });
    await hp.reload(); await hp.waitForTimeout(300); await hp.evaluate(() => { window.__post = []; window.TrackHuelle.info({ app: '4.2', health: 'an', details: true, route: true }); });
    await cardio(hp);
    await hp.click('#v-training .c-lk[data-id="r"]'); await hp.waitForTimeout(150);   // seit 25.12. von der Laufkarte
    P.enthaelt('Seite des Laufs (eigenes Design): Art und Tag, Fazit, Zahlen, Abschnitte gegen den Schnitt im Lauf (36:00 auf 3,9 km = 9:14 /km, Rest nach Metern) mit Rest 0,90 km', await text(hp, '#an-body'), ['Zone 2', '1. Dezember 2026', 'Saubere Grundlage', '71 % in Zone 2, Drift 2,7 %', 'Distanz 3,9km', 'Pace 10:46/km', 'Zeit 42:00', 'Abschnitte', 'gegen Ø 9:14', '1 7:00 −134 s 149', '0,90 10:00 +46 s 140', 'Lauf ändern']);
    const karte = await hp.evaluate(() => window.__post.filter(q => q.art === 'karte'));
    /* v331, 4-16: Die Zahlenleiste liegt auf der Karte; die ganze Strecke liegt darüber, und die iPhone-App bekommt das verdeckte Maß */
    { const frei = await hp.evaluate(() => { const l = document.querySelector('#an-body .l-glas').getBoundingClientRect(), w = document.querySelector('#an-body .k-ov path.k-unter').getBoundingClientRect(); return [w.bottom <= l.top + 1, Math.round(w.bottom), Math.round(l.top)]; });
      P.ok('Strecke ganz über der Zahlenleiste, „unten“ geht an die iPhone-App', frei[0] && karte[0].unten === 100, JSON.stringify([frei, karte[0].unten])); }
    /* v331, 7-6: Ein junger Lauf mit Strecke, aber ohne Ort, wird je Start einmal neu gefragt; mit Ort oder älter als 14 Tage nicht */
    { const id = n => 'CCCCCCCC-0000-4000-8000-00000000000' + n, neu = async () => { await hp.reload(); await hp.waitForTimeout(300); await hp.evaluate(() => { window.__post = []; window.TrackHuelle.info({ app: '4.2', health: 'an', details: true, route: true }); }); await hp.waitForTimeout(80); return hp.evaluate(() => window.__post.filter(q => q.art === 'laufDetails').map(q => q.ids).flat().filter(x => x[0] === 'C')); };
      await hp.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')), t = new Date(), k = n => { const d = new Date(t); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }, rt = [[50.11, 8.68, 0, 100], [50.112, 8.682, 600, 104]];
        const l = (n, tage, mehr) => { o.T.runs['o' + n] = Object.assign({ d: k(tage), m: 3000, s: 1000, hr: 150, a: 'z2', h: 'CCCCCCCC-0000-4000-8000-00000000000' + n, dv: 3, rt }, mehr); };
        l(1, 3, {}); l(2, 4, { ort: 'Mainz' }); l(3, 20, {}); localStorage.setItem('takt.v1', JSON.stringify(o)); });
      const erst = await neu(); await hp.evaluate(i => window.TrackHuelle.laufDetails([{ id: i, z: 10, sp: new Array(100).fill(30), pu: new Array(100).fill(150), rt: [[50.11, 8.68, 0, 100], [50.112, 8.682, 600, 104]], rv: 1 }]), id(1)); await hp.waitForTimeout(80);
      await hp.evaluate(() => window.TrackHuelle.info({ app: '4.2', health: 'an', details: true, route: true })); await hp.waitForTimeout(80);
      const zwei = await hp.evaluate(() => window.__post.filter(q => q.art === 'laufDetails').map(q => q.ids).flat().filter(x => x[0] === 'C')), start2 = await neu();
      await hp.evaluate(i => window.TrackHuelle.laufDetails([{ id: i, z: 10, sp: new Array(100).fill(30), pu: new Array(100).fill(150), rt: [[50.11, 8.68, 0, 100], [50.112, 8.682, 600, 104]], rv: 1, ort: 'Frankfurt' }]), id(1)); await hp.waitForTimeout(100);
      const ort = (await gespeichert(hp)).T.runs.o1.ort, start3 = await neu();
      P.ok('Ort fehlt: je Start einmal gefragt, kommt er, steht er da und es wird nicht mehr gefragt', JSON.stringify([erst, zwei, start2, ort, start3]) === JSON.stringify([[id(1)], [id(1)], [id(1)], 'Frankfurt', []]), JSON.stringify([erst, zwei, start2, ort, start3]));
      await hp.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); ['o1', 'o2', 'o3'].forEach(k => { delete o.T.runs[k]; }); localStorage.setItem('takt.v1', JSON.stringify(o)); });
      await hp.reload(); await hp.waitForTimeout(300); await hp.evaluate(() => { window.__post = []; window.TrackHuelle.info({ app: '4.2', health: 'an', details: true, route: true }); });
      await cardio(hp); await hp.click('#v-training .c-lk[data-id="r"]'); await hp.waitForTimeout(150); }
    P.ok('Karte bei der iPhone-App angefragt (ohne Strecke im Bild), mit Strecke und Größe; bis zur Antwort steht die eigene Strecke', karte.length === 1 && karte[0].rt.length === 3 && karte[0].w === 390 && karte[0].h === 300 && karte[0].stil === 'ohne' && !!(await hp.$('#an-body .k-ov path.k-unter')) && !(await hp.$('#an-body img.k-bild')), JSON.stringify(karte).slice(0, 200));
    await hp.evaluate(k => window.TrackHuelle.karte({ key: k, bild: 'data:image/jpeg;base64,AAAA', xy: [[10, 20], [100, 120], [300, 200]] }), karte[0].key); await hp.waitForTimeout(60);
    P.ok('Antwort: Apple-Maps-Bild unter der Strecke, die Strecke liegt an den Stellen aus der App (Start 10/20)', !!(await hp.$('#an-body .k-flaeche img.k-bild')) && (await hp.$eval('#an-body .k-ov .k-start', c => c.getAttribute('cx') + '/' + c.getAttribute('cy'))) === '10.0/20.0');
    await hp.click('#an-body [data-t="lfarbe"][data-v="hoehe"]'); await hp.waitForTimeout(100);
    P.ok('Färbung „Höhe“: Strecke und Kurve wechseln, das Bild bleibt', !!(await hp.$('#an-body .k-ov.k-hoehe')) && !!(await hp.$('#an-body img.k-bild')) && (await hp.$eval('#an-body [data-t="lfarbe"][aria-pressed="true"]', b => b.dataset.v)) === 'hoehe');
    /* v331: die Klasse der Färbung entsteht erst beim Zeichnen ('k-' + Art); beim Aufräumen des CSS wären ihre Farben fast als „ungenutzt“ gelöscht worden, ohne dass eine Prüfung es merkt */
    { const f = {}; for (const k of ['puls', 'hoehe', 'tempo']) f[k] = await hp.evaluate(k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'k-ov k-' + k); s.innerHTML = [0, 1, 2, 3, 4].map(i => '<path class="s' + i + '"/>').join(''); document.querySelector('#an-body').appendChild(s); const l = [...s.children].map(p => getComputedStyle(p).stroke); s.remove(); return new Set(l.filter(x => x !== 'none')).size; }, k);
      P.ok('Strecke nach Tempo, Puls und Höhe: je fünf verschiedene Farben', Object.values(f).every(n => n === 5), JSON.stringify(f)); }
    const kb = await hp.$eval('#an-body svg.l-k', s => { const r = s.getBoundingClientRect(); return [r.left + r.width * 0.5, r.top + r.height / 2]; });
    await hp.mouse.click(kb[0], kb[1]); await hp.waitForTimeout(150);
    P.ok('Finger auf der Kurve: der Punkt auf der Karte steht auf der Strecke', (await hp.$eval('#an-body .k-mark', c => Math.round(+c.getAttribute('cx')))) === 100, await hp.$eval('#an-body .k-mark', c => c.getAttribute('cx') + ' ' + !!document.querySelector('#an-body .g-scrub') + ' ' + document.querySelector('#an-body svg.l-k').dataset.lk));
    await hp.evaluate(k => window.TrackHuelle.karte({ key: k, bild: 'javascript:alert(1)' }), karte[0].key);
    P.ok('Gegenfall: fremde Inhalte als Bild werden nicht übernommen', (await hp.$eval('#an-body img.k-bild', i => i.getAttribute('src'))) === 'data:image/jpeg;base64,AAAA');
    await hp.click('#an-body [data-t="karte"]'); await hp.waitForTimeout(60);
    P.ok('Tipp auf die Karte: Vollbild bei der iPhone-App', (await hp.evaluate(() => window.__post.filter(q => q.art === 'karteVoll').length)) === 1);
    await hp.click('#an-body [data-t="edit"]'); await hp.waitForTimeout(200);
    P.ok('„Lauf ändern“: Seite zu, Blatt „Lauf ändern“ offen', await hp.evaluate(() => document.querySelector('#tsheet').open && !document.querySelector('#ansheet').open));
    P.ok('keine Fehler (Strecke)', !h.fehler.length, h.fehler.join());
    await h.browser.close();
  }
  /* ---- Durchgang 20.12.: Das Menü „Nächster Lauf“ (rechts im Kopf) klappte nach rechts auf und ragte bei 390 px um 155 px über den Bildschirmrand („Zone…“, „Lange…“).
     Es klappt jetzt nach links auf wie das Menü im Kopf einer Karte (v287). Gegenfall: Das Menü der Art links bleibt, wie es war (klappt nach rechts, linke Kante am Knopf). */
  for (const breite of [390, 320]) {
    const h = await oeffnen({ uhr: new Date('2026-12-05T18:00:00'), breite, daten: { S: { routines: [], running: null }, LY: {}, T: { runs: { a: { d: '2026-12-01', m: 5000, s: 1800, hr: 140, a: 'z2' } } } } }), hp = h.page;
    await cardioBlatt(hp);
    const im = sel => hp.$$eval(sel + ' .pull-m button', l => l.map(b => b.getBoundingClientRect()).every(r => r.left >= 0 && r.right <= innerWidth));
    await hp.click('#an-body .c-next .pull-k'); await hp.waitForTimeout(80);
    P.ok(breite + ' px: Menü „Nächster Lauf“ ganz im Bild (alle sechs Einträge)', (await hp.$$('#an-body .c-next .pull-m button')).length === 6 && await im('#an-body .c-next'));
    await hp.click('#an-body .c-next .pull-k'); await hp.waitForTimeout(80);
    await hp.click('#an-body .c-art-w .pull-k'); await hp.waitForTimeout(80);
    P.ok(breite + ' px, Gegenfall: Menü der Art im Bild, linke Kante 6 px vor dem Knopf wie bisher', await im('#an-body .c-art-w') && await hp.evaluate(() => Math.round(document.querySelector('#an-body .c-art-w .pull-m').getBoundingClientRect().left - document.querySelector('#an-body .c-art-w .pull').getBoundingClientRect().left)) === -6);
    P.ok('keine Fehler (Menüs)', !h.fehler.length, h.fehler.join());
    await h.browser.close();
  }
  /* ---- Cardio neu, Scheibe 3 (18.12.): „Nächster Lauf“. Vorher Langer Lauf gewählt (gespeichert), der Lauf von der Uhr bekommt die Art, die Wahl ist danach wieder offen.
     Gegenfall: Ein Lauf von vor drei Tagen, der jetzt erst ankommt, bekommt sie nicht (er war nicht gemeint) */
  {
    const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: q => window.__post.push(JSON.parse(JSON.stringify(q))) } } }; };
    const h = await oeffnen({ uhr: new Date('2026-12-05T18:00:00'), skript: huelle, daten: { S: { routines: [], running: null }, LY: {}, T: { runs: { a: { d: '2026-12-01', m: 5000, s: 1800, hr: 140, a: 'z2' } } } } }), hp = h.page;
    await cardioBlatt(hp);
    await hp.click('#an-body .c-next .pull-k'); await hp.click('#an-body .c-next [data-t="naechst"][data-v="ll"]'); await hp.waitForTimeout(100);
    P.ok('Nächster Lauf: Langer Lauf gewählt und gespeichert (E.lNext)', (await gespeichert(hp)).E.lNext === 'll' && (await text(hp, '#an-body .c-next .pull-k')) === 'Langer Lauf');
    await hp.evaluate(() => window.TrackHuelle.laeufe([{ id: 'CCCCCCCC-0000-4000-8000-000000000009', t: new Date('2026-12-02T08:00:00').getTime(), m: 6000, s: 2100, hr: 140 }])); await hp.waitForTimeout(100);
    let g = await gespeichert(hp), alt = Object.values(g.T.runs).find(r => r && r.d === '2026-12-02');
    P.ok('Gegenfall: ein älterer Lauf bekommt die Art nicht, die Wahl bleibt', alt && !alt.a && g.E.lNext === 'll', JSON.stringify([alt, g.E.lNext]));
    await hp.evaluate(() => window.TrackHuelle.laeufe([{ id: 'CCCCCCCC-0000-4000-8000-000000000010', t: new Date('2026-12-05T17:00:00').getTime(), m: 16000, s: 5700, hr: 142 }])); await hp.waitForTimeout(100);
    g = await gespeichert(hp); const neu = Object.values(g.T.runs).find(r => r && r.d === '2026-12-05');
    P.ok('Lauf von heute: als Langer Lauf gespeichert, ohne Frage; die Wahl ist wieder offen', neu && neu.a === 'll' && !g.E.lNext, JSON.stringify([neu, g.E.lNext]));
    /* Prüfer 19.12., Fund 2: kommen zwei neue Läufe in einer Lieferung (gestern Abend und heute), bekommt nur der jüngste die Art */
    P.ok('… auch im offenen Blatt steht „Nächster Lauf“ wieder auf offen', (await text(hp, '#an-body .c-next .pull-k')) === 'offen', await text(hp, '#an-body .c-next'));
    await hp.click('#an-body .c-next .pull-k'); await hp.click('#an-body .c-next [data-t="naechst"][data-v="tp"]'); await hp.waitForTimeout(100);
    await hp.evaluate(() => window.TrackHuelle.laeufe([{ id: 'CCCCCCCC-0000-4000-8000-000000000011', t: new Date('2026-12-04T19:00:00').getTime(), m: 7000, s: 2400, hr: 141 }, { id: 'CCCCCCCC-0000-4000-8000-000000000012', t: new Date('2026-12-05T07:00:00').getTime(), m: 8000, s: 2400, hr: 160 }])); await hp.waitForTimeout(100);
    g = await gespeichert(hp); { const g4 = Object.values(g.T.runs).find(r => r && r.d === '2026-12-04'), g5 = Object.values(g.T.runs).find(r => r && r.m === 8000);
      P.ok('zwei Läufe in einer Lieferung: nur der jüngste wird Tempo, der von gestern bleibt ohne Art', g5 && g5.a === 'tp' && g4 && !g4.a && !g.E.lNext, JSON.stringify([g4, g5, g.E.lNext])); }
    /* Fund 7: ein Zone-2-Lauf ohne Werte der Uhr bekommt kein grünes Urteil („Saubere Grundlage“) */
    await hp.click('#an-body .c-art-w .pull-k'); await hp.click('#an-body .c-art-w [data-t="art"][data-v="z2"]'); await hp.waitForTimeout(80);
    await hp.click('#an-body [data-t="lauf"][data-id="a"]'); await hp.waitForTimeout(150);
    P.ok('Zone 2 ohne Zonen und Drift: kein Urteil, die Art steht schon als Marke darüber', !(await hp.$('#an-body .l-fazit')) && (await text(hp, '#an-body .l-chip')) === 'Zone 2', await text(hp, '#an-body .l-kopf'));
    await hp.click('#an-close'); await hp.waitForTimeout(300);
    /* Scheibe 5: Bestzeiten über alle Läufe. Ohne Werte der Uhr zählt ein ganzer Lauf mit seiner Strecke (5 km in 30:00; 6 km sind über 5 % zu lang für 5 km), sonst nichts */
    await cardio(hp);
    P.ok('Bestzeiten: Zeile auf der Seite mit 5 km in 30:00', (await text(hp, '#v-training [data-t="ceb"][data-v="best"]')) === 'Bestzeiten 5 km 30:00', await text(hp, '#v-training [data-t="ceb"][data-v="best"]'));
    await cardioBlatt(hp, 'best');
    P.ok('… im Blatt eine Strecke mit Pace und Tag, ein Tipp öffnet den Lauf', (await text(hp, '#an-body .be-l .kv')) === '5 km 30:00 6:00 /km · Di., 1. Dez.', await text(hp, '#an-body .be-l .kv'));
    await hp.click('#an-body [data-t="lauf"][data-id="a"]'); await hp.waitForTimeout(200);
    P.ok('… Lauf geöffnet', (await hp.evaluate(() => document.querySelector('#ansheet').open && !!document.querySelector('#an-body .l-seite'))) && (await text(hp, '#an-title')) === 'Lauf');
    P.ok('keine Fehler (Nächster Lauf)', !h.fehler.length, h.fehler.join());
    await h.browser.close();
  }
  /* Audit 20./21.12., Teil 1e. Uhr So 20.12.2026. Ohne Ruhepuls (60) und mit Maximalpuls 190 (seit 21.12.; bis dahin 185) beginnt Zone 2 bei 138 und endet unter 151.
     T1e-1: Lauf mit Puls durchweg 128 (ganz unter Zone 2) hieß „Teils über Zone 2“; richtig „Teils unter Zone 2“. Gegenfall: Puls durchweg 152 (Zone 3) bleibt „Teils über Zone 2“.
     T1e-6: Unterschied, der gerundet null ist (5 m kürzer, 0,33 s je km langsamer, Effizienz −0,0009 gegen den Lauf davor): „±0,0“, „±0 s“, „±0,00“ ohne Farbe (bisher „−0,0“ rot).
     T1e-7: zwei Läufe am selben Tag stehen nach ihrer Uhrzeit (der Abendlauf oben, weil die Liste den neuesten zuerst zeigt), nicht nach ihrer zufälligen Kennung. */
  {
    const U = (t, h) => new Date(2026, 11, t, h, 0).getTime();
    const runs = { near1: { d: '2026-12-01', m: 6005, s: 2400, hr: 140, a: 'z2' }, near2: { d: '2026-12-02', m: 6000, s: 2400, hr: 140, a: 'z2' },
      unter: { d: '2026-12-10', m: 6000, s: 2400, hr: 128, a: 'z2', h: 'AAAAAAAA-0000-4000-8000-000000000001', dv: 2, hz: [128, 2400] }, ueber: { d: '2026-12-12', m: 6000, s: 2400, hr: 152, a: 'z2', h: 'AAAAAAAA-0000-4000-8000-000000000002', dv: 2, hz: [152, 2400] },
      a_abend: { d: '2026-12-15', m: 5000, s: 1800, hr: 140, a: 'z2', h: 'AAAAAAAA-0000-4000-8000-000000000003', dv: 3, t0: U(15, 19), t1: U(15, 19) + 18e5 }, b_morgen: { d: '2026-12-15', m: 5000, s: 1800, hr: 140, a: 'z2', h: 'AAAAAAAA-0000-4000-8000-000000000004', dv: 3, t0: U(15, 7), t1: U(15, 7) + 18e5 } };   // Uhrzeiten bleiben nur an Läufen aus Health (dv)
    const q = await oeffnen({ uhr: new Date(2026, 11, 20, 12, 0), daten: { S: { routines: [], running: null }, LY: {}, T: { runs } } }), pg = q.page;
    await cardioBlatt(pg); const nachTag = sel => pg.$$eval(sel + ' [data-t="lauf"]', l => l.map(e => e.dataset.id).filter(id => /abend|morgen/.test(id)).join()), reihe = [await nachTag('#an-body'), await nachTag('#v-training')];   // Liste im Blatt und Laufkarten auf der Seite
    P.ok('zwei Läufe am selben Tag nach der Uhrzeit: Abend vor Morgen (neuester zuerst), im Blatt und auf den Karten', reihe.every(x => x === 'a_abend,b_morgen'), reihe.join(' | '));
    const seite = async id => { await cardioBlatt(pg); await pg.click('#an-body [data-t="lauf"][data-id="' + id + '"]'); await pg.waitForTimeout(150); };
    await seite('near2');
    const kl = await pg.evaluate(() => [...document.querySelectorAll('#an-body .l-gross .l-z, #an-body .l-klein .l-z, #an-body .l-glas > div')].map(e => { const sm = e.querySelector(':scope > small'); return sm ? e.querySelector('span').textContent + ' ' + sm.textContent + ' [' + sm.className + ']' : ''; }).filter(Boolean).join(' | '));
    P.ok('gerundete Null im Vergleich: „±“ und ohne Farbe', kl === 'Distanz ±0,0 [] | Pace ±0 s [] | Ø Puls ±0 [] | m/Schlag ±0,00 []', kl);
    await seite('unter'); const f1 = (await text(pg, '#an-body .l-fazit b'));
    await seite('ueber'); const f2 = (await text(pg, '#an-body .l-fazit b'));
    P.ok('Lauf ganz unter Zone 2: „Unter Zone 2“ (bis v338 „Teils unter“); Gegenfall darüber: „Über Zone 2“', f1 === 'Unter Zone 2' && f2 === 'Über Zone 2', f1 + ' / ' + f2);
    await q.browser.close();
    /* Zweiter Durchgang (zweit1-2): Reihenfolge widerspruchsfrei, auch wenn nur manche Läufe eines Tages eine Uhrzeit haben. Drei Läufe am 15.12.: a 10:00, c 08:00 (aus Health),
       b ohne Uhrzeit (von Hand). Sortiert: mit Uhrzeit nach der Uhrzeit, ohne Uhrzeit danach: c, a, b; die Liste zeigt den neuesten zuerst: b, a, c. Gleich bei jeder Reihenfolge
       der gespeicherten Läufe. Bis dahin war der Vergleich nicht transitiv (c < a nach Uhrzeit, a < b < c nach Kennung) und die Liste hing von der Reihenfolge ab. */
    const liste = async keys => { const L = { a: { d: '2026-12-15', m: 5000, s: 1800, hr: 140, a: 'z2', h: 'AAAAAAAA-0000-4000-8000-000000000005', dv: 3, t0: U(15, 10), t1: U(15, 10) + 18e5 },
        b: { d: '2026-12-15', m: 4000, s: 1500, hr: 140, a: 'z2' }, c: { d: '2026-12-15', m: 6000, s: 2100, hr: 140, a: 'z2', h: 'AAAAAAAA-0000-4000-8000-000000000006', dv: 3, t0: U(15, 8), t1: U(15, 8) + 18e5 } };
      const r = {}; keys.forEach(k => { r[k] = L[k]; });
      const o = await oeffnen({ uhr: new Date(2026, 11, 20, 12, 0), daten: { S: { routines: [], running: null }, LY: {}, T: { runs: r } } }), g = o.page;
      await cardioBlatt(g); const z = [];
      for (const sel of ['#an-body', '#v-training']) z.push(await g.$$eval(sel + ' [data-t="lauf"]', l => l.map(e => e.dataset.id).join(''))); await o.browser.close(); return z.join(); };   // Blatt und Laufkarten
    /* Zweiter Durchgang (zweit4-3): „Gleiche Runde“ vergleicht mit dem früheren Lauf nach der Uhrzeit, nicht nach der Kennung. Morgens 07:00 (30:00) und abends 19:00 (28:20)
       dieselbe Runde; die Kennung des Abendlaufs ist kleiner. Erwartet: Morgenlauf ohne Vergleich, Abendlauf „1:40 schneller als …“. Bis dahin umgekehrt. */
    { const rt = [[52.5, 13.4, 0, 40], [52.51, 13.41, 900, 42], [52.5, 13.4, 1800, 40]], run = (h, sek, t0) => ({ d: '2026-12-15', m: 5000, s: sek, hr: 140, a: 'z2', h, dv: 3, rt, t0, t1: t0 + sek * 1000 });
      const o = await oeffnen({ uhr: new Date(2026, 11, 20, 12, 0), daten: { S: { routines: [], running: null }, LY: {}, T: { runs: { a_abend: run('AAAAAAAA-0000-4000-8000-000000000007', 1700, U(15, 19)), b_morgen: run('AAAAAAAA-0000-4000-8000-000000000008', 1800, U(15, 7)) } } } }), g = o.page;
      const seite = async id => { await cardio(g); await g.click('#v-training .c-lk[data-id="' + id + '"]'); await g.waitForTimeout(200);
        return g.evaluate(() => { const h = [...document.querySelectorAll('#an-body h2.sec, #an-body .sec')].find(e => /Gleiche Runde/.test(e.textContent)); return h ? h.nextElementSibling.innerText.replace(/\s+/g, ' ') : 'keine'; }); };
      const mo = await seite('b_morgen'), ab = await seite('a_abend'); await o.browser.close();
      P.ok('gleiche Runde: Morgenlauf ohne Vergleich, Abendlauf 1:40 schneller als der Morgen', mo === 'keine' && /1:40 schneller/.test(ab), mo + ' | ' + ab); }
    const r1 = await liste(['a', 'b', 'c']), r2 = await liste(['c', 'b', 'a']), r3 = await liste(['b', 'c', 'a']);
    P.ok('drei Läufe eines Tages, nur zwei mit Uhrzeit: immer b, a, c (neuester zuerst), gleich bei jeder Reihenfolge', [r1, r2, r3].every(r => r === 'bac,bac'), [r1, r2, r3].join(' '));
    P.ok('keine Fehler (Audit 1e)', !q.fehler.length, q.fehler.join());
  }
  /* ================= Die neue Seite (großer Umbau 25.12., seine Wahl B): Karte „Diese Woche“, Filter, höchstens vier Laufkarten, Zeilen „Alle Läufe“, „Bestzeiten“, „Lauf eintragen“; Blätter Wochen, Alle Läufe, Bestzeiten =================
     Uhr fest auf Do, 26.11.2026, 12 Uhr; die Woche geht von Mo, 23.11., bis So, 29.11. Hart sind Tempo, Intervall und Wettkampf (LART_HART), alles andere locker.
       vor    So, 22.11.  9,0 km Zone 2                → Vorwoche, zählt nicht
       mo1    Mo, 23.11.  5,0 km Zone 2                → locker 5,0
       mo2    Mo, 23.11.  3,0 km Intervall             → hart 3,0, derselbe Tag
       ma     Mi, 25.11.  2,0 km Zone 2                → locker 2,0
       mi     Mi, 25.11. 10,0 km Langer Lauf mit GPS   → locker 10,0, mit ma zusammen 12,0 (zwei lockere an einem Tag; der höchste Tag: volle Höhe, 60 px)
       kurz   Do, 26.11.  0,4 km Zone 2 in 1:40        → locker 0,4: unter zehn Minuten, zählt bei den Kilometern
       tempo  Do, 26.11.  4,0 km Tempo ohne Puls       → hart 4,0
     Zusammen locker 17,4, hart 7,0, 24,4 km. Die Sollwerte rechnet der Test aus den Daten. */
  {
    const HART = ['tp', 'is', 'wk'], z1 = v => v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    /* Runde mit fünf Punkten, breiter als hoch, dazu ein Lauf mit nur zwei Punkten (zu wenig für eine Linie) */
    const rt = [[50.11, 8.66, 0, 100], [50.115, 8.69, 700, 104], [50.108, 8.71, 1400, 98], [50.104, 8.68, 2300, 99], [50.11, 8.66, 3300, 100]];
    const runs = { vor: { d: '2026-11-22', m: 9000, s: 3300, hr: 141, a: 'z2' }, mo1: { d: '2026-11-23', m: 5000, s: 1800, hr: 140, a: 'z2' }, mo2: { d: '2026-11-23', m: 3000, s: 900, hr: 170, a: 'is' },
      ma: { d: '2026-11-25', m: 2000, s: 760, hr: 142, a: 'z2' }, mi: { d: '2026-11-25', m: 10000, s: 3600, hr: 145, a: 'll', h: 'AAAAAAAA-0000-4000-8000-000000000011', dv: 3, rt }, kurz: { d: '2026-11-26', m: 400, s: 100, hr: 150, a: 'z2' }, tempo: { d: '2026-11-26', m: 4000, s: 1080, hr: null, a: 'tp' } };
    /* Woche von Hand aus den Läufen: [locker, hart] je Tag ab Montag; der erste Tag ist der Montag der Woche, in der jetzt liegt */
    const woche = (jetzt, l) => { const mo = new Date(jetzt); mo.setHours(12, 0, 0, 0); mo.setDate(mo.getDate() - (mo.getDay() + 6) % 7);
      return [0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Date(mo); d.setDate(d.getDate() + i); const t = Object.values(l).filter(r => r.d === key(d)), km = f => t.filter(f).reduce((a, r) => a + r.m, 0) / 1000; return [km(r => !HART.includes(r.a)), km(r => HART.includes(r.a))]; }); };
    /* Was auf der Karte steht: Summe, Legende, je Tag die Balken [Klasse, Höhe], der Tag „heute“ */
    const karte = p => p.evaluate(() => { const c = document.querySelector('#v-training .c-wo'), t = q => { const e = c.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; };
      return { kopf: t('.c-wk'), leg: t('.c-wl'), name: c.getAttribute('aria-label'), tage: [...c.querySelectorAll('.c-wb>span')].map(s => s.innerText.trim()).join(' '), heute: [...c.querySelectorAll('.c-wb>span')].findIndex(s => s.classList.contains('now')),
        b: [...c.querySelectorAll('.c-wb>span')].map(s => [...s.querySelectorAll('i')].map(i => [i.className, Math.round(i.getBoundingClientRect().height)])), unten: [...c.querySelectorAll('.c-wb>span')].every(s => { const r = s.getBoundingClientRect(); return [...s.querySelectorAll('i')].every(i => i.getBoundingClientRect().top >= r.top - 0.5); }) }; });
    const summe = (w, k) => w.reduce((a, q) => a + q[k], 0);
    /* Prüft die Karte gegen die von Hand gerechnete Woche: Zahlen, Legende, Namen und Höhe der Balken im Verhältnis der Kilometer (höchster Tag 60 px, nichts unter 6 px, unten locker, oben hart) */
    const kartePasst = (k, w, heute) => { const l = summe(w, 0), h = summe(w, 1), mx = Math.max(5, ...w.map(q => q[0] + q[1])), f = [];
      if (k.kopf !== 'Diese Woche ' + z1(l + h) + ' km') f.push('Kopf: ' + k.kopf);
      if (k.leg !== [l ? 'locker ' + z1(l) : '', h ? 'hart ' + z1(h) : ''].filter(Boolean).join(' ')) f.push('Legende: ' + k.leg);
      if (k.name !== 'Diese Woche ' + z1(l + h) + ' Kilometer, Wochen öffnen') f.push('Name: ' + k.name);
      if (k.tage !== 'Mo Di Mi Do Fr Sa So' || k.heute !== heute) f.push('Tage: ' + k.tage + ', heute ' + k.heute);
      w.forEach((q, i) => { const soll = q[0] || q[1] ? [q[1] ? ['h', q[1]] : 0, q[0] ? ['l', q[0]] : 0].filter(Boolean).map(x => [x[0], Math.max(6, x[1] / mx * 60)]) : [['', 6]];
        if (k.b[i].length !== soll.length || k.b[i].some((x, j) => x[0] !== soll[j][0] || Math.abs(x[1] - soll[j][1]) > 1)) f.push('Tag ' + i + ': ' + JSON.stringify(k.b[i]) + ' statt ' + JSON.stringify(soll)); });
      if (!k.unten) f.push('ein Balken ragt oben aus seinem Tag'); return f.join(' · '); };
    const DO = new Date(2026, 10, 26, 12), start = (l, o = {}) => oeffnen(Object.assign({ uhr: DO, daten: { S: { routines: [], running: null }, LY: {}, T: { runs: l, rp: 55 } } }, o));
    const wahr = f => f === '';
    const o = await start(runs), p = o.page; await cardio(p);
    { const w = woche(DO, runs), k = await karte(p), f = kartePasst(k, w, 3);
      P.ok('Diese Woche: 24,4 km, locker 17,4, hart 7,0; Montag zählt, der Sonntag davor nicht; je Tag die richtigen Balken, heute ist Donnerstag', wahr(f) && z1(summe(w, 0)) === '17,4' && z1(summe(w, 1)) === '7,0', f + ' ' + JSON.stringify(w));
      await cardioBlatt(p, 'wochen'); const letzte = await p.$eval('#an-body svg[aria-label^="Kilometer je Woche"]', e => JSON.parse(e.dataset.pts).pop()[2]);
      P.ok('… das Blatt „Wochen“ nennt für diese Woche dieselbe Summe und denselben harten Anteil', letzte === 'ab Mo., 23. Nov. · 24,4 km · 7,0 hart', letzte); await p.click('#an-close'); await p.waitForTimeout(100); }
    P.ok('kein Trainingsplan: nichts Geplantes auf der Karte', !(await p.$('#v-training .c-wo .p')) && !/geplant/.test(await text(p, '#v-training .c-wo')));

    /* Karten: höchstens vier, neueste zuerst; am selben Tag wie in der Liste (ohne Uhrzeit nach Kennung, tempo nach kurz: tempo zuerst). „Alle Läufe“ zählt alle sieben */
    const ids = () => p.$$eval('#v-training .c-lk', l => l.map(e => e.dataset.id).join()), chips = () => p.$$eval('#v-training [data-t="cfi"]', l => l.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' '));
    const filter = async v => { await p.click('#v-training [data-t="cfi"][data-v="' + v + '"]'); await p.waitForTimeout(60); return ids(); };
    P.ok('vier Karten, neueste zuerst; „Alle Läufe 7“ führt zum Rest', (await ids()) === 'tempo,kurz,mi,ma' && (await chips()) === 'Alle* Locker Hart' && (await text(p, '#v-training [data-t="ceb"][data-v="laeufe"]')) === 'Alle Läufe 7', await ids() + ' · ' + await chips());
    const hart = await filter('h'), c1 = await chips(), locker = await filter('l'), c2 = await chips(), alle = await filter('alle');
    P.ok('Filter: Hart nur Tempo und Intervall, Locker nur die übrigen, Alle wieder wie vorher; genau einer ist gewählt', hart === 'tempo,mo2' && c1 === 'Alle Locker Hart*' && locker === 'kurz,mi,ma,mo1' && c2 === 'Alle Locker* Hart' && alle === 'tempo,kurz,mi,ma', [hart, locker, alle].join(' | '));
    { await filter('h'); const wo = await karte(p); P.ok('… der Filter ändert nur die Karten, nicht die Woche und nicht „Alle Läufe“', wahr(kartePasst(wo, woche(DO, runs), 3)) && (await text(p, '#v-training [data-t="ceb"][data-v="laeufe"]')) === 'Alle Läufe 7', JSON.stringify(wo.kopf));
      await cardioBlatt(p); await p.click('#an-close'); await p.waitForTimeout(100); P.ok('… und bleibt gewählt, wenn ein Blatt auf- und zugeht', (await ids()) === 'tempo,mo2' && (await chips()) === 'Alle Locker Hart*', await ids()); await filter('alle'); }

    /* Inhalt der Karten: Art, Tag, Kilometer, Pace, Puls (ohne Puls die Dauer), Urteil; links die Strecke oder ohne GPS das Zeichen */
    const lk = id => p.evaluate(id => { const c = document.querySelector('#v-training .c-lk[data-id="' + id + '"]'), z = c.querySelector('.c-ls'), s = c.querySelector('.c-lb svg'), d = c.querySelector('.c-lb path');
      const zahlen = s.classList.contains('i') ? [] : d.getAttribute('d').match(/-?[\d.]+/g).map(Number).concat(['cx', 'cy'].map(a => +c.querySelector('.c-lb circle').getAttribute(a)));
      return { kopf: c.querySelector('.c-lt>span:first-child').innerText.replace(/\s+/g, ' ').trim(), zahlen: [...c.querySelectorAll('.c-lz>span')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).join(' | '), urteil: z ? z.textContent : '', farbe: z ? z.className.replace('c-ls', '').trim() : '', gps: !s.classList.contains('i'), punkte: (zahlen.length - 2) / 2, imKasten: zahlen.every(v => v >= 0 && v <= 88), name: c.getAttribute('aria-label') }; }, id);
    const lt = await lk('tempo'), lk0 = await lk('kurz'), lm = await lk('mi');
    P.ok('Karte Lauf ohne Puls und ohne GPS: Dauer statt Puls, Zeichen statt Strecke, kein Urteil', lt.kopf === 'Tempo Heute' && lt.zahlen === '4,0 km | 4:30 /km | 18:00 Dauer' && !lt.gps && lt.urteil === '', JSON.stringify(lt));
    P.ok('Karte Lauf unter zehn Minuten: zählt nur bei den Kilometern, kein Vergleich', lk0.kopf === 'Zone 2 Heute' && lk0.zahlen === '0,4 km | 4:10 /km | 150 Puls' && lk0.urteil === 'Zählt nur bei den Kilometern' && lk0.farbe === '', JSON.stringify(lk0));
    P.ok('Karte Lauf mit GPS: die Strecke als Linie mit allen fünf Punkten, ganz im Kasten von 88 × 88', lm.kopf === 'Langer Lauf Gestern' && lm.zahlen === '10,0 km | 6:00 /km | 145 Puls' && lm.gps && lm.punkte === 5 && lm.imKasten, JSON.stringify(lm));
    P.ok('… vorgelesen: Art, Tag, Strecke', /^Langer Lauf .*10,00? km, öffnen$/.test(lm.name), lm.name);
    /* Vergleich auf der Karte: Effizienz gegen den letzten Lauf derselben Art. mo1 5000 m in 30 min mit Puls 140 → 5000 / (30 × 140) = 1,1905; vor 9000 m in 55 min mit Puls 141 → 9000 / (55 × 141) = 1,1605 → +2,6 % */
    await filter('l'); { const e = (5000 / (30 * 140)) / (9000 / (55 * 141)) - 1, m1 = await lk('mo1'); P.ok('Karte mit Vergleich: Effizienz ' + '+' + z1(e * 100) + ' % zum letzten Mal, grün; der kurze Lauf dazwischen zählt nicht mit', m1.urteil === 'Effizienz +' + z1(e * 100) + ' % zum letzten Mal' && m1.farbe === 'up' && z1(e * 100) === '2,6', JSON.stringify(m1)); }
    await filter('alle');
    /* Blätter: jedes öffnet mit seinem Titel, das Kreuz, Escape und ein Tipp daneben schließen es; danach steht die Seite wie vorher */
    { const auf = () => p.evaluate(() => { const d = document.querySelector('#ansheet'); return d.open && !d.classList.contains('zu') ? document.querySelector('#an-title').textContent : ''; }), r = [], vorher = await p.$eval('#v-training', e => e.innerHTML);
      const zu = { Kreuz: () => p.click('#an-close'), Escape: () => p.keyboard.press('Escape'), daneben: () => p.mouse.click(195, 12) };
      for (const [sel, titel] of [['.c-wo', 'Wochen'], ['[data-t="ceb"][data-v="laeufe"]', 'Alle Läufe'], ['[data-t="ceb"][data-v="best"]', 'Bestzeiten']]) for (const wie in zu) {
        await p.click('#v-training ' + sel); await p.waitForTimeout(120); const a = await auf(), n = (await text(p, '#an-body')).length; await p.waitForTimeout(800);   // ein Tipp daneben zählt bis 0,8 s nach einem Fokus nicht
        await zu[wie](); await p.waitForTimeout(250); r.push(a === titel && n > 40 && (await auf()) === '' ? '' : titel + ' mit ' + wie + ': ' + a + '/' + n + '/' + await auf()); }
      P.ok('Blätter Wochen, Alle Läufe, Bestzeiten: öffnen mit Titel und Inhalt, schließen mit Kreuz, Escape und Tipp daneben; die Seite ist danach dieselbe', r.length === 9 && r.every(x => !x) && (await p.$eval('#v-training', e => e.innerHTML)) === vorher, r.filter(Boolean).join(' | ')); }
    /* Kalender im Blatt „Alle Läufe“: liegt über dem Blatt, zeigt den Tag mit seinen zwei Läufen; geschlossen steht das Blatt noch da. (Tipp auf den Lauf im Kalender: tests/bedienung.js, Teil „laeufe“) */
    await cardioBlatt(p); await p.click('#an-body .wk .wd[data-d="2026-11-23"]'); await p.waitForTimeout(150);
    { const vorn = () => p.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight * 0.6), d = e && e.closest('dialog'); return d ? d.id : ''; }), k = [await vorn(), await text(p, '#cs-title'), (await p.$$eval('#cs-day [data-c="run"]', l => l.map(e => e.dataset.id).sort().join()))];
      await p.click('#cs-close'); await p.waitForTimeout(200);
      P.ok('Kalender im Blatt „Alle Läufe“: liegt oben, zeigt beide Läufe vom Montag; nach dem Schließen steht das Blatt noch da', k.join('|') === 'csheet|Läufe|mo1,mo2' && (await vorn()) === 'ansheet' && (await text(p, '#an-title')) === 'Alle Läufe', k.join('|') + ' → ' + await vorn()); }
    /* Lauf aus dem Blatt und zurück: das Kreuz führt an dieselbe Stelle im Blatt, erst das zweite schließt es. Von der Laufkarte aus geöffnet schließt schon das erste */
    { const titel = () => p.evaluate(() => { const d = document.querySelector('#ansheet'); return d.open ? document.querySelector('#an-title').textContent : 'zu'; });
      await p.evaluate(() => { document.querySelector('#ansheet').scrollTop = 260; }); const s0 = await p.$eval('#ansheet', d => Math.round(d.scrollTop));
      await p.click('#an-body [data-t="lauf"][data-id="mo1"]'); await p.waitForTimeout(150); const s1 = await p.$eval('#ansheet', d => Math.round(d.scrollTop)), t1 = await titel(), lauf1 = await text(p, '#an-body .l-chip');
      await p.click('#an-close'); await p.waitForTimeout(150); const t2 = await titel(), s2 = await p.$eval('#ansheet', d => Math.round(d.scrollTop)); await p.click('#an-close'); await p.waitForTimeout(150); const t3 = await titel();
      P.ok('Lauf aus „Alle Läufe“: seine Seite beginnt oben, das Kreuz führt zurück an dieselbe Stelle, das zweite schließt', s0 > 100 && s1 === 0 && t1 === 'Lauf' && lauf1 === 'Zone 2' && t2 === 'Alle Läufe' && Math.abs(s2 - s0) <= 2 && t3 === 'zu', JSON.stringify([s0, s1, t1, lauf1, t2, s2, t3]));
      await cardioBlatt(p, 'best'); await p.click('#an-body .be-l .kv-go'); await p.waitForTimeout(150); const b1 = await titel(); await p.click('#an-close'); await p.waitForTimeout(150); const b2 = await titel(); await p.click('#an-close'); await p.waitForTimeout(150);
      await p.click('#v-training .c-lk[data-id="mi"]'); await p.waitForTimeout(150); const k1 = await titel(); await p.click('#an-close'); await p.waitForTimeout(150);
      P.ok('… ebenso aus „Bestzeiten“; Gegenfall: von der Laufkarte geöffnet schließt das erste Kreuz', [b1, b2, k1, await titel()].join() === 'Lauf,Bestzeiten,Lauf,zu', [b1, b2, k1, await titel()].join());
      /* „Lauf ändern“ dazwischen (ohne Änderung wieder zu): die Seite des Laufs steht wieder da, und von ihr führt das Kreuz weiter ins Blatt, aus dem er kam */
      await cardioBlatt(p); await p.click('#an-body [data-t="lauf"][data-id="mo1"]'); await p.waitForTimeout(150); await p.click('#an-body [data-t="edit"]'); await p.waitForTimeout(200); await p.click('#ts-close'); await p.waitForTimeout(250); const e1 = await titel();
      await p.click('#an-close'); await p.waitForTimeout(250); const e2 = await titel();
      P.ok('… auch nach „Lauf ändern“ führt das Kreuz zurück ins Blatt „Alle Läufe“', e1 === 'Lauf' && e2 === 'Alle Läufe', e1 + ' → ' + e2); await blaetterZu(p); }
    P.ok('keine Fehler (neue Seite)', !o.fehler.length, o.fehler.join()); await o.browser.close();

    /* Sonntag und Montag: Am So, 29.11., zählt ein Lauf von heute noch zu dieser Woche (letzte Spalte); am Mo, 30.11., beginnt sie neu und leer: sieben graue Marken, 0,0 km, keine Legende.
       Die Läufe stehen weiter auf den Karten. */
    { const l = Object.assign({ so: { d: '2026-11-29', m: 6000, s: 2100, hr: 140, a: 'z2' } }, runs);
      for (const [name, jetzt, heute, km] of [['Sonntag', new Date(2026, 10, 29, 23, 30), 6, '30,4'], ['Montag', new Date(2026, 10, 30, 0, 30), 0, '0,0']]) {
        const x = await start(l, { uhr: jetzt }); await cardio(x.page); const w = woche(jetzt, l), k = await karte(x.page), f = kartePasst(k, w, heute);
        P.ok('Diese Woche am ' + name + ' (' + key(jetzt) + '): ' + km + ' km' + (km === '0,0' ? ', leer ohne Legende' : ''), wahr(f) && z1(summe(w, 0) + summe(w, 1)) === km && (km !== '0,0' || k.b.every(q => q.length === 1 && q[0][0] === '')) && (await x.page.$$eval('#v-training .c-lk', q => q.map(e => e.dataset.id).join())) === 'so,tempo,kurz,mi', f + ' ' + JSON.stringify(k));
        if (x.fehler.length) P.ok('keine Fehler (' + name + ')', false, x.fehler.join()); await x.browser.close(); } }
    /* Wenig da: nur ein lockerer kurzer Lauf vor neun Wochen (0,4 km). Woche leer, eine Karte, „Hart“ sagt, was fehlt; keine Bestzeit und keine Prognose, also keine Zeile „Bestzeiten“;
       das Blatt „Wochen“ ist nicht leer, sondern sagt, was dort stehen wird. Gar kein Lauf: der Empfang mit dem Knopf, keine Karte */
    { const x = await start({ alt: { d: '2026-09-20', m: 400, s: 100, hr: 150, a: 'z2' } }), q = x.page; await cardio(q);
      const k = await karte(q), a = await q.$$eval('#v-training .c-lk', l => l.map(e => e.dataset.id).join()); await q.click('#v-training [data-t="cfi"][data-v="h"]'); await q.waitForTimeout(60); const h = await text(q, '#v-training .c-ll');
      P.ok('ein einziger alter, kurzer Lauf: Woche leer, eine Karte; „Hart“ sagt, was fehlt; ohne Bestzeit und Prognose keine Zeile „Bestzeiten“', wahr(kartePasst(k, woche(DO, {}), 3)) && a === 'alt' && /Noch kein harter Lauf: Tempo, Intervall oder Wettkampf\.$/.test(h) && !(await q.$('#v-training .c-lk')) && !(await q.$('#v-training [data-t="ceb"][data-v="best"]')) && (await text(q, '#v-training [data-t="ceb"][data-v="laeufe"]')) === 'Alle Läufe 1', h);
      await cardioBlatt(q, 'wochen'); P.ok('… das Blatt „Wochen“ sagt, wo der alte Lauf steht, statt leer zu sein', /Kein Lauf in den letzten acht Wochen/.test(await text(q, '#an-body')) && !(await q.$('#an-body svg[aria-label^="Kilometer je Woche"]')), await text(q, '#an-body'));
      if (x.fehler.length) P.ok('keine Fehler (alter Lauf)', false, x.fehler.join()); await x.browser.close();
      const y = await start({ hart: { d: '2026-11-24', m: 5000, s: 1500, hr: 170, a: 'wk' } }); await cardio(y.page); await y.page.click('#v-training [data-t="cfi"][data-v="l"]'); await y.page.waitForTimeout(60);
      P.ok('nur ein Wettkampf: „Locker“ sagt, dass noch keiner da ist; der Wettkampf zählt als hart', /Noch kein lockerer Lauf\.$/.test(await text(y.page, '#v-training .c-ll')) && (await text(y.page, '#v-training .c-wl')) === 'hart 5,0', await text(y.page, '#v-training .c-wl')); await y.browser.close();
      const n = await start({}); await cardio(n.page); P.ok('gar kein Lauf: Empfang mit dem Knopf „Lauf eintragen“, keine Karte, kein Filter', (await text(n.page, '#v-training .empty h2')) === 'Noch kein Lauf' && !!(await n.page.$('#v-training .primary[data-t="add"]')) && !(await n.page.$('#v-training .c-wo, #v-training [data-t="cfi"]')), await text(n.page, '#v-training')); await n.browser.close(); }
    /* 320 und 390 px: nichts ragt seitlich hinaus, kein Text der Karten ist höher als seine Zeile, jede Tippfläche mindestens 44 × 44 (21 px von der Mitte in alle vier Richtungen trifft noch das Teil).
       Dazu die drei Blätter: nichts ragt hinaus. Das Urteil auf der Karte steht ganz da, nicht mit „…“ abgeschnitten (gemessen am Text gegen seine Breite) */
    const gekuerzt = [];
    for (const breite of [320, 390]) { const x = await start(runs, { breite }), q = x.page; await cardio(q);
      const m = await q.evaluate(() => { const v = document.querySelector('#v-training'), r = e => e.getBoundingClientRect(), klein = [], raus = [...v.querySelectorAll('*')].filter(e => e.getClientRects().length && (r(e).right > innerWidth + 0.5 || r(e).left < -0.5)).map(e => e.className);
        const zeilen = [...v.querySelectorAll('.c-lt>span:first-child, .c-lz b, .c-wk')].filter(e => r(e).height > 1.7 * parseFloat(getComputedStyle(e).fontSize)).map(e => e.className + ' ' + e.textContent);
        [...v.querySelectorAll('.c-wo, .c-lk, [data-t="cfi"], [data-t="ceb"], [data-t="add"]')].forEach(e => { e.scrollIntoView({ block: 'center' }); const b = r(e), x = b.left + b.width / 2, y = b.top + b.height / 2;
          if (![[0, 0], [-21, 0], [21, 0], [0, -21], [0, 21]].every(([dx, dy]) => { const t = document.elementFromPoint(x + dx, y + dy); return t && (t === e || e.contains(t)); })) klein.push((e.textContent || '').slice(0, 20) + ' ' + Math.round(b.width) + '×' + Math.round(b.height)); });
        return { raus, zeilen, klein, scroll: document.querySelector('#scroll').scrollWidth - document.querySelector('#scroll').clientWidth }; });
      P.ok(breite + ' px, die Seite: nichts ragt hinaus, keine Zahl bricht um, jede Tippfläche ≥ 44', !m.raus.length && !m.zeilen.length && !m.klein.length && m.scroll <= 0, JSON.stringify(m));
      for (const v of ['alle', 'l', 'h']) { await q.click('#v-training [data-t="cfi"][data-v="' + v + '"]'); await q.waitForTimeout(60); (await q.$$eval('#v-training .c-ls', l => l.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent))).forEach(t => { const z = breite + ' px: ' + t; if (!gekuerzt.includes(z)) gekuerzt.push(z); }); }
      const aus = []; for (const was of ['wochen', 'laeufe', 'best']) { await cardioBlatt(q, was); aus.push(...await q.evaluate(w => { const d = document.querySelector('#ansheet').getBoundingClientRect(); return [...document.querySelectorAll('#an-body *')].filter(e => e.getClientRects().length && (e.getBoundingClientRect().right > d.right + 0.5 || e.getBoundingClientRect().left < d.left - 0.5)).map(e => w + ' ' + (e.className.baseVal || e.className)); }, was)); }
      P.ok(breite + ' px, die drei Blätter: nichts ragt hinaus', !aus.length, aus.slice(0, 5).join(' | ')); if (x.fehler.length) P.ok('keine Fehler (' + breite + ' px)', false, x.fehler.join()); await x.browser.close(); }
    P.ok('Laufkarten: Das Urteil steht ganz da, bei 320 und 390 px nichts abgeschnitten', !gekuerzt.length, gekuerzt.join(' | '));
  }
  /* Funde des frischen Prüfers vom 25.12., je einmal falsch gewesen. Uhr: Do, 10.12.2026 */
  {
    const R = (d, m, a, q) => Object.assign({ d, m, s: Math.round(m * 0.36), hr: 140 }, a ? { a } : {}, q), runs = { t1: R('2026-12-02', 6000, 'tp'), t2: R('2026-12-05', 7000, 'tp'), i1: R('2026-12-07', 6500, 'is'), o1: R('2026-12-08', 5000), alt: R('2026-10-12', 9000, 'z2') };
    const basis = o => Object.assign({ S: { routines: [], running: null }, LY: {}, T: { runs: JSON.parse(JSON.stringify(runs)) }, K: { ex: { u: { n: 'Rudern' } }, plans: { p: { n: 'Torso', items: [{ id: 'u', sets: 3 }] } }, log: { '2026-10-06': { u: [[50, 10]] }, '2026-12-03': { u: [[55, 10]] } }, meta: {}, live: null } }, o), x = await oeffnen({ uhr: new Date(2026, 11, 10, 15), ohneArt: true, daten: basis() }), q = x.page, warte = () => q.waitForTimeout(220);
    await cardioBlatt(q, 'alle'); const karten = () => q.$$eval('#an-body .c-lk', l => l.map(e => e.dataset.id).join());
    P.ok('„Alle Läufe“ zeigt alle Läufe des Monats, auch den ohne Art, jüngster zuerst; Summe 24,5 km', (await karten()) === 'o1,i1,t2,t1' && /24,5/.test(await text(q, '#an-body')) && (await text(q, '#an-body .c-art-w .pull-k')) === 'Alle', await karten());
    await q.click('#an-body .mnav [data-m="prev"]'); await q.click('#an-body .mnav [data-m="prev"]'); await warte(); P.ok('… zwei Monate zurück: der Lauf vom Oktober', (await karten()) === 'alt', await karten());
    await q.click('#an-body [data-t="lauf"][data-id="alt"]'); await warte(); await q.click('#an-body [data-t="edit"]'); await warte(); await q.click('#ts-close'); await warte(); await q.click('#an-close'); await warte();
    P.ok('Lauf ändern und schließen, dann das X des Laufs: zurück in „Alle Läufe“', (await q.isVisible('#ansheet[open]')) && (await text(q, '#an-title')) === 'Alle Läufe', await text(q, '#an-title'));
    await q.evaluate(() => { document.querySelector('#ansheet').scrollTop = 0; }); await q.click('#an-body .wk .wd[data-d="2026-12-08"]'); await warte(); await q.click('#csheet [data-c="run"]'); await warte();
    P.ok('Tag in der Wochenleiste, Lauf im Kalender: Er liegt oben, nicht hinter dem Kalender', (await text(q, '#an-title')) === 'Lauf' && await q.evaluate(() => { const b = document.querySelector('#an-title').getBoundingClientRect(), t = document.elementFromPoint(b.left + 5, b.top + 5); return !!t && !!t.closest('#ansheet'); }), await text(q, '#an-title'));
    await blaetterZu(q); await cardio(q); await q.click('#v-training [data-t="add"]'); await warte(); await q.fill('#t-km', '4,2'); await q.fill('#t-min', '25'); await q.fill('#t-date', '2026-10-20'); await q.click('#tform [type="submit"]'); await warte();
    P.ok('älteren Lauf eingetragen: „Alle Läufe“ öffnet in seinem Monat', (await text(q, '#an-title')) === 'Alle Läufe' && (await q.$$('#an-body .c-lk')).length === 2, await text(q, '#an-body .mnav')); 
    await q.click('#an-close'); await warte(); await q.click('#v-training .subtabs [data-v="kraft"]'); await warte(); const gm = await text(q, '#v-training .mnav b'); await cardioBlatt(q, 'alle'); await q.click('#an-body .mnav [data-m="prev"]'); await q.click('#an-body [data-t="mode"][data-v="year"]'); await q.click('#an-close'); await warte(); await q.click('#v-training .subtabs [data-v="kraft"]'); await warte();
    P.ok('Blättern im Blatt „Alle Läufe“ stellt den Monat im Gym nicht um', (await text(q, '#v-training .mnav b')) === gm && /Dezember 2026/.test(gm), gm + ' → ' + await text(q, '#v-training .mnav b')); x.fehler.forEach(f => P.ok(f, false)); await x.browser.close();

    /* Fortschritt: eine einzige Messung der VO2max steht da; zwei alte Nächte verdrängen den Ruhepuls am Tag nicht, vier frische schon */
    const tk = n => { const d = new Date(2026, 11, 10 - n, 12); return d.toLocaleDateString('sv'); }, kp = f => { const o = {}; for (let i = 0; i < 90; i++) o[tk(i)] = Object.assign({ rp: 57 }, f(i)); return o; }, na = i => ({ nq: 49, na: new Date(2026, 11, 9 - i, 23).getTime(), nb: new Date(2026, 11, 10 - i, 7).getTime() });
    for (const [n, f, soll] of [['zwei alte Nächte', i => i === 80 || i === 81 ? na(i) : {}, 'Ruhepuls am Tag 57'], ['fünf frische Nächte', i => i < 5 ? na(i) : {}, 'Ruhepuls 49']]) {
      const y = await oeffnen({ uhr: new Date(2026, 11, 10, 15), daten: basis({ T: { runs, vo: { '2026-12-01': 48.2 }, kp: kp(f) } }) }), w = y.page; await bereich(w, 'training'); await w.click('#v-training .subtabs [data-v="fort"]'); await w.waitForTimeout(120); const z = await text(w, '#v-training .f-liste .kv');
      P.ok('Fortschritt, ' + n + ': ' + soll + '; VO2max 48,2 aus einer Messung', z.includes(soll) && z.includes('VO2max 48,2'), z); y.fehler.forEach(e => P.ok(e, false)); await y.browser.close(); }
  }
  await P.ende(o.browser, o.fehler);
});
