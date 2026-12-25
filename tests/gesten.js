// Wischgesten und Graphen: Blatt nach unten wegziehen, zwischen Monaten wischen, Wert im Graphen ablesen.
// Die Berührungen sind echte Touch-Ereignisse des Test-Browsers. Ob es sich auf dem iPhone gut anfühlt, zeigt das nicht.
const { oeffnen, text, bereich, cardioBlatt, wischen, pruefer, lauf, monat, tag, gespeichert } = require('./lib');
const { beispiel } = require('./daten');

const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const name = ym => MON[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4);

lauf(async () => {
  /* Seit dem Ausbau von Planer und Finanzen (19.12.) liefen die Prüfungen zur großen Zahl und zum Wischen zwischen Monaten an Gewicht und Cardio, seit dem großen Umbau (25.12.) an Gewicht und Gym:
     Der Monat von Cardio steht jetzt im Blatt „Alle Läufe“, eine Seite mit Monat und großer Zahl ist nur noch Gym. Was davon auch im Blatt gelten muss, prüft der Abschnitt „Blatt ‚Alle Läufe‘“ weiter unten.
     Gym: eine Einheit von heute (der laufende Monat hat an jedem Tag Einheiten, auch am Monatsersten), im Vormonat eine an jedem Tag bis zum 28.: So läuft die Zahl über viele Werte. */
  const daten = beispiel(); daten.T.runs.heute = { d: tag(0), m: 4000, s: 1380, hr: 150, k: 'out' };
  daten.K.log[tag(0)] = { e1: [[70, 8]] }; for (let t = 1; t <= 28; t++) { const k = monat(1) + '-' + String(t).padStart(2, '0'); if (!daten.K.log[k]) daten.K.log[k] = { e1: [[65, 8]] }; }
  const P = pruefer('Gesten'), { browser, ctx, page, fehler } = await oeffnen({ finger: true, bewegung: true, daten });
  const titel = () => text(page, '#v-training .mnav b');
  const offen = sel => page.evaluate(q => document.querySelector(q).open, sel);
  const de1 = n => n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), wert = t => +t.replace(/\./g, '').replace(',', '.');

  // --- Wechsel des Bereichs (v105, sein „ganz kurzer Mikro-Reset, als würde es neu laden“): nichts blendet ein, weder beim Tipp noch 0,7 s später, wenn die Klasse neu geht.
  //     Gemessen wird Bild für Bild eine Sekunde lang: Der Bereich und sein erstes Teil bleiben die ganze Zeit voll sichtbar. Bis v104 fiel der Bereich nach 0,7 s auf rund 0,4.
  //     Seit v163 blendet der Bereich beim Wechsel einmal kurz über (0,2 s, wie in iOS; v161 und v162: Teile stiegen auf). Gemessen wird deshalb ab 0,3 s:
  //     Ein zweites Einblenden, auch 0,7 s nach dem Tipp, darf es weiter nicht geben. Seine Teile blenden nie für sich ein (erstes Teil von Anfang an voll deckend).
  const ruhig = (sel, ab = 0) => page.evaluate(([q, ab]) => new Promise(fertig => { const v = document.querySelector(q), t0 = performance.now(); let min = 1;
    const lies = () => { const t = performance.now() - t0; min = Math.min(min, t < ab ? 1 : +getComputedStyle(v).opacity, +getComputedStyle(v.firstElementChild).opacity); if (t < ab + 1000) requestAnimationFrame(lies); else fertig(min); };
    lies(); }), [sel, ab]);
  await page.click('.tab[data-view="gewicht"]'); const minG = await ruhig('#v-gewicht', 300);
  await page.click('.tab[data-view="training"]'); const minP = await ruhig('#v-training', 300);
  P.ok('Bereich wechseln: der Bereich blendet einmal kurz über, seine Teile nie für sich, und danach blendet nichts ein zweites Mal ein, auch nicht 0,7 s später', minG === 1 && minP === 1, minG + ' · ' + minP);

  // --- Linse in der Leiste ziehen (Entwurf „Aurora“): vom gewählten Bereich seitlich über die Leiste ziehen, beim Loslassen öffnet der Bereich unter dem Finger.
  //     Seit dem Ausbau drei Bereiche (Heute, Gesundheit, Training): Die Mitte jedes Knopfs wird gemessen (bis dahin fünf Bereiche mit festen Plätzen).
  const sicht = () => page.evaluate(() => document.body.dataset.v);
  const tm = await page.evaluate(() => { const o = {}; document.querySelectorAll('.tab').forEach(b => { const r = b.getBoundingClientRect(); o[b.dataset.view] = { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; }); return o; });
  await page.click('.tab[data-view="gewicht"]');
  await wischen(ctx, page, tm.gewicht.x, tm.gewicht.y, tm.training.x, tm.training.y);
  P.ok('Linse von Gesundheit nach Training gezogen: Training ist offen, die Linse liegt wieder genau unter dem Knopf', (await sicht()) === 'training' && await page.evaluate(() => { const l = document.querySelector('.tabs-in'); return !l.classList.contains('zieht') && l.style.getPropertyValue('--i') === '2'; }), await sicht());
  await wischen(ctx, page, tm.training.x, tm.training.y, tm.training.x - 4, tm.training.y);
  P.ok('4 px Zug bleibt ein Tipp: Es wechselt nichts', (await sicht()) === 'training');
  await wischen(ctx, page, tm.training.x, tm.training.y, tm.gewicht.x, tm.training.y - 140);
  P.ok('nach oben aus der Leiste gezogen (mehr als 60 px über ihr): Es wechselt nichts, die Linse geht zurück', (await sicht()) === 'training' && await page.evaluate(() => document.querySelector('.tabs-in').style.getPropertyValue('--i') === '2'));

  // --- Große Zahl zählt beim Wechsel des Bereichs hoch (Entwurf „Aurora“, zaehl()): Bild für Bild mitgelesen. Sie beginnt bei 70 % ihres Werts, steigt nur und endet genau beim
  //     Schnitt der letzten sieben Tage: hier unabhängig aus den gespeicherten Einträgen gerechnet (Mittel der Einträge von heute bis vor sechs Tagen, auf 0,1 kg).
  await page.click('.tab[data-view="heute"]'); await page.waitForTimeout(800);
  const schnitt = async () => { const e = (await gespeichert(page)).W.entries, w = [0, 1, 2, 3, 4, 5, 6].map(i => e[tag(i)]).filter(x => typeof x === 'number'); return de1(w.reduce((a, b) => a + b, 0) / w.length); };
  const sollG = await schnitt();
  const lesen = (v, tipp) => page.evaluate(([v, q]) => new Promise(fertig => {
    const wert = t => +t.replace(/\./g, '').replace(',', '.').replace('−', '-'), alt = wert(document.querySelector(v + ' .hero h1 .num').textContent);
    document.querySelector(q).click();
    const n = document.querySelector(v + ' .hero h1 .num'), texte = [], t0 = performance.now();   // gelesen wird ab dem ersten Bild nach dem Tipp
    const lies = () => { if (texte[texte.length - 1] !== n.textContent) texte.push(n.textContent); if (performance.now() - t0 < 900) requestAnimationFrame(lies); else fertig({ alt, texte, w: texte.map(wert), ende: texte[texte.length - 1] }); };
    requestAnimationFrame(lies); }), [v, tipp]);
  const zaehlt = await lesen('#v-gewicht', '.tab[data-view="gewicht"]'), zEnde = zaehlt.w[zaehlt.w.length - 1];
  P.ok('große Zahl zählt hoch: beginnt bei 70 % ihres Werts, steigt nur, endet genau beim Schnitt der letzten sieben Tage', zaehlt.texte.length > 3 && zaehlt.w[0] >= 0.7 * zEnde - 0.1 && zaehlt.w[0] < 0.85 * zEnde &&   /* das erste gelesene Bild liegt kurz nach dem Start bei 70 % */ zaehlt.w.every((w, i) => i === 0 || w >= zaehlt.w[i - 1]) && zaehlt.ende === sollG && /^\d+,\d$/.test(sollG) && wert(sollG) > 0,
    JSON.stringify([sollG, zaehlt.texte.slice(0, 3), zaehlt.texte.length]));
  // --- … und nach einem Eintrag: Das Gewicht von heute 6 kg höher hebt den Schnitt um genau 1,0 (sechs Einträge in den sieben Tagen; gerechnet wird mit dem Wert, der vorher dastand).
  //     Die Zahl beginnt beim alten Wert, steigt nur und endet 1,0 darüber, beim neu gerechneten Schnitt.
  await page.waitForTimeout(300);
  const vorEintrag = wert(sollG), heuteKg = (await gespeichert(page)).W.entries[tag(0)];
  await page.click('#v-gewicht [data-w="add"]'); await page.fill('#w-val', de1(heuteKg + 6));
  const nachEintrag = await page.evaluate(() => new Promise(fertig => {
    const wert = t => +t.replace(/\./g, '').replace(',', '.').replace('−', '-');
    document.querySelector('#w-save').click();
    const w = [], t0 = performance.now();
    const lies = () => { const x = wert(document.querySelector('#v-gewicht .hero h1 .num').textContent); if (w[w.length - 1] !== x) w.push(x); if (performance.now() - t0 < 900) requestAnimationFrame(lies); else fertig(w); };
    requestAnimationFrame(lies); }));
  P.ok('nach einem 6 kg höheren Gewicht für heute rollt der Schnitt vom alten Wert auf genau 1,0 mehr', nachEintrag.length > 3 && nachEintrag[0] === vorEintrag && nachEintrag.every((w, i) => i === 0 || w >= nachEintrag[i - 1]) && nachEintrag[nachEintrag.length - 1] === vorEintrag + 1 && (await schnitt()) === de1(vorEintrag + 1), JSON.stringify([vorEintrag, nachEintrag.slice(0, 3), nachEintrag[nachEintrag.length - 1]]));

  // --- Große Zahl rollt vom alten auf den neuen Wert, wenn sich die Ansicht ändert (hier: Tipp auf „Monat davor“ im Gym, dann zurück; bis v349 in Cardio). Sie beginnt beim alten Wert (kein Aufblitzen des neuen),
  //     bewegt sich Bild für Bild nur in eine Richtung und endet beim neuen; zurückgeblättert endet sie wieder genau bei den Einheiten des laufenden Monats
  //     (unabhängig aus den gespeicherten Trainings gezählt).
  await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); await page.waitForTimeout(800);
  const einheiten = async n => String(Object.keys((await gespeichert(page)).K.log).filter(k => k.slice(0, 7) === monat(n)).length);
  const kmM = await einheiten(0), kmV = await einheiten(1);
  const hin = await lesen('#v-training', '#v-training .mnav [data-m="prev"]'), hEnde = hin.w[hin.w.length - 1], ri = Math.sign(hEnde - hin.alt);
  P.ok('große Zahl rollt beim Monatswechsel: beginnt beim alten Wert, läuft nur in eine Richtung zum neuen', hin.alt === wert(kmM) && wert(kmM) > 0 && hEnde !== hin.alt && hin.w.length > 3 && hin.w[0] === hin.alt && hin.w.every((w, i) => i === 0 || (w - hin.w[i - 1]) * ri >= 0) && hin.ende === kmV, JSON.stringify([kmM, kmV, hin.alt, hin.w.slice(0, 4), hEnde, hin.w.length]));
  const her = await lesen('#v-training', '#v-training .mnav [data-m="next"]');
  P.ok('zurückgeblättert: beginnt beim Wert des Vormonats und endet genau bei den Einheiten des Monats', her.w[0] === hEnde && her.ende === kmM, JSON.stringify([her.w[0], her.ende]));

  // --- Zwischen Monaten wischen (Gym) ---
  await page.waitForTimeout(300);
  P.ok('Start: laufender Monat', (await titel()) === name(monat(0)));
  // gewischt wird auf Höhe der großen Zahl: Auf einem Graphen liest ein Zug Werte ab statt zu blättern (wie im Gewicht). Die Höhe wird gemessen.
  const zy = await page.evaluate(() => { const r = document.querySelector('#v-training .hero h1').getBoundingClientRect(); return Math.round(r.top + r.height / 2); });
  await wischen(ctx, page, 300, zy, 80, zy + 5);
  P.ok('nach links im laufenden Monat: bleibt (kein Monat in der Zukunft)', (await titel()) === name(monat(0)));
  await wischen(ctx, page, 80, zy, 300, zy + 5);
  P.ok('nach rechts: Vormonat', (await titel()) === name(monat(1)));
  // Nach dem Schieben des Monats (0,28 s) geht die Klasse go-p wieder: Danach darf nichts ein zweites Mal einblenden (bis v104 tat es das, wie nach dem Wechsel des Bereichs)
  const minM = await ruhig('#v-training');
  P.ok('nach dem Wischen blendet der Bereich nicht ein zweites Mal ein', minM === 1, String(minM));
  await wischen(ctx, page, 300, zy, 80, zy + 5);
  P.ok('nach links: wieder der laufende Monat', (await titel()) === name(monat(0)));
  await wischen(ctx, page, 200, 300, 215, 600);
  P.ok('senkrecht scrollen wechselt den Monat nicht', (await titel()) === name(monat(0)));
  await wischen(ctx, page, 5, 330, 250, 335);
  P.ok('vom linken Rand: wechselt nicht (dort wischt iOS zurück)', (await titel()) === name(monat(0)));
  await page.evaluate(() => { document.querySelector('#scroll').scrollTop = 0; });

  // --- Die große Zahl zählt beim Blättern kurz hoch (Vormonat und laufender Monat haben verschiedene Werte) ---
  const zahl = () => text(page, '#v-training .hero .num');
  const ziel = await zahl();
  await page.click('#v-training .mnav [data-m="prev"]'); await page.waitForTimeout(700); const vor = await zahl();
  await page.click('#v-training .mnav [data-m="next"]'); await page.waitForTimeout(110); const mitten = await zahl();
  await page.waitForTimeout(600);
  P.ok('beim Blättern läuft die Zahl: unterwegs ein Zwischenwert', vor !== ziel && mitten !== ziel && mitten !== vor, JSON.stringify({ vor, mitten, ziel }));
  P.ok('am Ende steht genau der richtige Wert', (await zahl()) === ziel);
  /* Blatt „Alle Läufe“ (25.12.): Zahl und Monat stimmen auch hier mit den gespeicherten Läufen überein; Wischen über die große Zahl blättert wie bis v349 auf der Seite */
  {
    await cardioBlatt(page); await page.waitForTimeout(500);
    const gelaufen = async n => de1(Object.values((await gespeichert(page)).T.runs).filter(r => r && r.d.slice(0, 7) === monat(n)).reduce((a, r) => a + r.m, 0) / 1000);
    const km = await gelaufen(0), kmDavor = await gelaufen(1), lies = async () => [await text(page, '#an-body .mnav b'), await text(page, '#an-body .hero .num')];
    P.ok('Blatt „Alle Läufe“: laufender Monat mit seinen Kilometern', wert(km) > 0 && JSON.stringify(await lies()) === JSON.stringify([name(monat(0)), km]), JSON.stringify([await lies(), km]));
    await page.click('#an-body .mnav [data-m="prev"]'); await page.waitForTimeout(700); const l1 = await lies();
    await page.click('#an-body .mnav [data-m="next"]'); await page.waitForTimeout(700); const l2 = await lies();
    P.ok('… Pfeil zum Vormonat und zurück: Monat und Kilometer stimmen', JSON.stringify([l1, l2]) === JSON.stringify([[name(monat(1)), kmDavor], [name(monat(0)), km]]), JSON.stringify([l1, l2]));
    const hy = await page.evaluate(() => { const r = document.querySelector('#an-body .hero h1').getBoundingClientRect(); return Math.round(r.top + r.height / 2); });
    await wischen(ctx, page, 300, hy, 80, hy + 5); const s0 = await lies(); await wischen(ctx, page, 80, hy, 300, hy + 5); await page.waitForTimeout(500); const s1 = await lies();
    P.ok('… Wischen: im laufenden Monat nach links bleibt er, nach rechts kommt der Vormonat', JSON.stringify([s0[0], s1]) === JSON.stringify([name(monat(0)), [name(monat(1)), kmDavor]]), JSON.stringify([s0, s1]));
    await page.click('#an-close'); await page.waitForTimeout(400); await page.click('#v-training .subtabs [data-v="kraft"]'); await page.waitForTimeout(300);
  }
  await page.evaluate(() => { document.querySelector('#scroll').scrollTop = 300; }); await page.waitForTimeout(350);
  // Kopfzeile (v94): keine Linie mehr, sie läuft nach unten weich aus (seit der Ebenen-Regel 23.12. nur noch über die Maske, das Licht im Grund ist weg) und lässt Tipps auf den Inhalt darunter durch
  P.ok('Kopfzeile läuft weich aus und fängt keine Tipps ab', await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.top')); return /gradient/.test(c.maskImage || c.webkitMaskImage || '') && c.pointerEvents === 'none' && getComputedStyle(document.querySelector('#gear')).pointerEvents === 'auto'; }));
  await page.evaluate(() => { document.querySelector('#scroll').scrollTop = 0; }); await page.waitForTimeout(350);

  // --- Blatt nach unten wegziehen (Blatt „Gewicht eintragen“; bis zum Ausbau am Blatt der Ausgabe) ---
  await bereich(page, 'gewicht'); await page.waitForTimeout(300);
  await page.click('#v-gewicht [data-w="add"]'); await page.waitForTimeout(400);
  const oben = await page.evaluate(() => Math.round(document.querySelector('#wsheet').getBoundingClientRect().top));
  await wischen(ctx, page, 195, oben + 30, 197, oben + 70, 400);
  P.ok('kurzer, langsamer Zug: Blatt bleibt offen', await offen('#wsheet'));
  P.ok('und steht wieder an seinem Platz', (await page.evaluate(() => Math.round(document.querySelector('#wsheet').getBoundingClientRect().top))) === oben);
  await wischen(ctx, page, 195, oben + 30, 197, oben + 330, 200);
  P.ok('langer Zug nach unten: Blatt ist zu', !(await offen('#wsheet')));
  await page.click('#v-gewicht [data-w="add"]'); await page.waitForTimeout(400);
  P.ok('Blatt öffnet danach wieder normal', (await offen('#wsheet')) && (await page.evaluate(() => Math.round(document.querySelector('#wsheet').getBoundingClientRect().top))) === oben);
  await wischen(ctx, page, 195, oben + 300, 197, oben + 100, 200);
  P.ok('Zug nach oben schließt nicht', await offen('#wsheet'));
  await page.click('#ws-close');

  // Im gescrollten Blatt scrollt der Zug nach unten, er schließt nicht (Blatt der Übung ist lang)
  await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); await page.click('#v-training h2.sec [data-k="ordnen"]'); await page.click('#osheet [data-k="ex"]'); await page.waitForTimeout(400);
  await page.evaluate(() => { document.querySelector('#xsheet').scrollTop = 200; });
  await wischen(ctx, page, 195, 300, 197, 640, 200);
  P.ok('gescrolltes Blatt: Zug nach unten schließt nicht', await offen('#xsheet'));
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));   // seit v152 liegt darunter das Blatt „Plan“

  // --- Graph ablesen (Gewicht) ---
  await bereich(page, 'gewicht'); await page.waitForTimeout(300);
  const g = await page.evaluate(() => { const r = document.querySelector('#v-gewicht svg.scrub').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await page.touchscreen.tap(g.x + g.w * 0.3, g.y + g.h * 0.5); await page.waitForTimeout(150);
  const schild = await page.evaluate(() => (document.querySelector('#v-gewicht .g-scrub text') || {}).textContent || '');
  P.ok('Tipp in den Graphen zeigt Datum, Gewicht und Schnitt', /kg · Schnitt \d/.test(schild), schild);
  const imBild = await page.evaluate(() => { const s = document.querySelector('#v-gewicht svg.scrub').getBoundingClientRect(), r = document.querySelector('#v-gewicht .g-scrub rect').getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1; });
  P.ok('das Schild liegt ganz im Graphen', imBild);
  /* Linie (v91): eine weiche Kurve, die durch jeden echten Wert geht (jedes Kurvenstück endet auf dem nächsten Punkt aus data-pts) und dazwischen nicht überschwingt
     (die Stützpunkte liegen zwischen den beiden Werten). Die Fläche darunter trägt den Verlauf (seit Bausitzung 2 in der Farbe der Familie Körper, gf…f), auf der Linie sitzen keine festen Punkte mehr. */
  const linie = await page.evaluate(() => { const s = document.querySelector('#v-gewicht svg.scrub'), pts = JSON.parse(s.dataset.pts), d = s.querySelector('.g-trend').getAttribute('d'), teile = d.split(' C');
    const seg = teile.slice(1).map(t => t.trim().split(' ').map(Number)), y0 = Number(teile[0].split(' ')[1]);
    const durch = seg.every((a, i) => Math.abs(a[4] - pts[i + 1][0]) < 0.11 && Math.abs(a[5] - pts[i + 1][1]) < 0.11);
    const ruhig = seg.every((a, i) => { const von = i ? seg[i - 1][5] : y0, lo = Math.min(von, a[5]) - 0.11, hi = Math.max(von, a[5]) + 0.11; return a[1] >= lo && a[1] <= hi && a[3] >= lo && a[3] <= hi; });
    return { n: seg.length, pts: pts.length, durch, ruhig, flaeche: getComputedStyle(s.querySelector('.g-area')).fill, punkte: s.querySelectorAll('.g-pos').length }; });
  P.ok('Linie: Kurve durch jeden echten Wert, ohne Überschwingen; Fläche mit Verlauf; keine festen Punkte', linie.n === linie.pts - 1 && linie.durch && linie.ruhig && /g-fade|gf\d+f/.test(linie.flaeche) && linie.punkte === 0, JSON.stringify(linie));
  // Zug über den Graphen: Der Marker geht mit und wird dabei nur verschoben (ein Marker aus drei Teilen), das Schild nennt den Wert unter dem Finger
  await wischen(ctx, page, g.x + g.w * 0.2, g.y + g.h * 0.5, g.x + g.w * 0.7, g.y + g.h * 0.5, 300);
  const zug = await page.evaluate(() => { const m = document.querySelectorAll('#v-gewicht .g-scrub'); return { n: m.length, teile: m[0] ? m[0].children.length : 0, text: m[0] ? m[0].querySelector('text').textContent : '' }; });
  P.ok('Zug über den Graphen: ein Marker, der mitgeht', zug.n === 1 && zug.teile === 3 && zug.text !== schild && /Schnitt/.test(zug.text), JSON.stringify(zug) + ' · vorher ' + schild);
  await page.touchscreen.tap(g.x + 3, g.y + g.h * 0.5); await page.waitForTimeout(150);
  P.ok('am linken Rand: Schild bleibt im Bild', await page.evaluate(() => { const s = document.querySelector('#v-gewicht svg.scrub').getBoundingClientRect(), r = document.querySelector('#v-gewicht .g-scrub rect').getBoundingClientRect(); return r.left >= s.left - 1; }));
  await page.touchscreen.tap(g.x + g.w - 8, g.y + g.h * 0.5); await page.waitForTimeout(200);
  P.ok('am rechten Rand: letzter Messwert und ganzer Marker sichtbar', await page.evaluate(() => {
    const s = document.querySelector('#v-gewicht svg.scrub'), m = s.querySelector('.g-scrub'), [x, y, text] = JSON.parse(s.dataset.pts).pop();
    const e = s.querySelector('.g-end').getPointAtLength(0);
    if (!m) return false;
    const r = m.querySelector('circle').getBoundingClientRect();
    return Math.hypot(e.x - x, e.y - y) < .1 && m.querySelector('.sz').textContent + ' · ' + m.querySelector('.sw').textContent === text && r.right + 1 <= s.getBoundingClientRect().right;
  }));
  await page.touchscreen.tap(195, g.y - 60); await page.waitForTimeout(150);
  P.ok('Tipp daneben blendet es aus', !(await page.$('.g-scrub')));

  // Balken (Cardio, Jahr; bis zum Ausbau an den Finanzen)
  await cardioBlatt(page); await page.click('#an-body [data-t="mode"][data-v="year"]'); await page.waitForTimeout(200);   // seit 25.12. im Blatt „Alle Läufe“
  const balken = await page.evaluate(() => JSON.parse(document.querySelector('#an-body svg.scrub.balken').dataset.pts).map(p => p[2]).join(' | '));
  P.ok('Balken tragen Monat und Kilometer', /[A-Z][a-zä]+ · [\d.]+,\d km/.test(balken), balken);
  await page.click('#an-body [data-t="mode"][data-v="month"]');
  /* Blatt „Plan“ (v126): eine Einheit mit dem Finger am Griff über die andere ziehen. Die Beispieldaten haben zwei Einheiten (Oberkörper, Beine);
     die zweite Zeile wird über die Mitte der ersten gezogen → Reihenfolge getauscht und gespeichert, das Blatt bleibt offen (der Griff zieht es nicht weg). */
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); await page.waitForTimeout(200);
  const oVor = await page.$$eval('#v-training .rows.one .name', l => l.map(x => x.textContent).join(' | '));
  await page.click('#v-training h2.sec [data-k="ordnen"]'); await page.waitForTimeout(500);
  const og = await page.evaluate(() => { const l = [...document.querySelectorAll('#o-items .prow')], a = l[1].querySelector('.griff').getBoundingClientRect(), z = l[0].getBoundingClientRect(); return { x: a.left + a.width / 2, y: a.top + a.height / 2, zy: z.top + 6 }; });
  await wischen(ctx, page, og.x, og.y, og.x, og.zy, 400);
  const oNach = await page.$$eval('#v-training .rows.one .name', l => l.map(x => x.textContent).join(' | '));
  P.ok('Einheit mit dem Finger am Griff nach oben gezogen: Reihenfolge getauscht, das Blatt „Plan“ bleibt offen', oVor.split(' | ').length === 2 && oNach === oVor.split(' | ').reverse().join(' | ') && await offen('#osheet') && (await page.$$eval('#o-items .prow b', l => l.map(x => x.firstChild.textContent).join(' | '))) === oNach, oVor + ' → ' + oNach);
  /* Scharfstellen (v162): Der Inhalt eines Blatts kommt unscharf und wird scharf (im Script beim Öffnen, von blur(10px), 0,34 s nach 0,03 s), beim Schließen wird er unscharf.
     Geprüft wird, was läuft, und der Zustand danach: kein Filter, volle Deckkraft. Mit „Bewegung reduzieren“ läuft am Inhalt nichts. */
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  await bereich(page, 'gewicht'); await page.waitForTimeout(700);
  const lauf = () => page.evaluate(() => { const f = document.querySelector('dialog[open]:not(.zu) > *') || document.querySelector('dialog[open] > *'); return f ? f.getAnimations().map(a => a.animationName || a.effect.getKeyframes()[0].filter).join(',') : 'kein Blatt'; });
  await page.click('#v-gewicht [data-w="add"]'); const kommt = await lauf();
  await page.waitForTimeout(600);
  const steht = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('dialog[open] > *')); return s.filter + ' ' + s.opacity; });
  P.ok('Blatt öffnet: Inhalt wird scharf, danach ohne Filter und voll deckend', kommt === 'blur(10px)' && steht === 'none 1', kommt + ' · ' + steht);
  await page.click('dialog[open] .x'); const geht = await page.evaluate(() => { const f = document.querySelector('dialog.zu > *'); return f ? f.getAnimations().map(a => a.animationName).join(',') : 'kein Blatt'; });
  await page.waitForTimeout(400);
  P.ok('Blatt schließt: Inhalt wird unscharf, das Blatt ist danach zu', geht === 'unscharf' && !(await page.$('dialog[open]')), geht);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.click('#v-gewicht [data-w="add"]'); const still = await lauf();
  P.ok('„Bewegung reduzieren“: am Inhalt des Blatts läuft nichts', still === '', still);
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  /* Audit 20./21.12. (T4-2): Wischen zwischen den Zeiträumen wirkt auch auf der freien Fläche unter kurzem Inhalt (Gym, Jahr ohne Einheiten: Dort liegt nicht die Ansicht unter dem
     Finger, sondern der Rahmen der Seite; bis v320 geschah nichts). Gegenfall: Ist ein Blatt offen, wechselt das Wischen auf dieser Fläche nichts. */
  {
    const n = await oeffnen({ daten: beispiel(), finger: true, bewegung: true }), pg = n.page;
    await bereich(pg, 'training'); if (await pg.$('#v-training [data-t="sub"][data-v="kraft"]')) await pg.click('#v-training [data-t="sub"][data-v="kraft"]'); await pg.waitForTimeout(300);
    await pg.click('#v-training [data-t="mode"][data-v="year"]'); await pg.waitForTimeout(400); await pg.click('.view:not([hidden]) .mnav [data-m="prev"]'); await pg.waitForTimeout(450);
    await pg.evaluate(() => { document.querySelector('#scroll').scrollTop = 0; });
    const nav = () => pg.evaluate(() => (document.querySelector('.view:not([hidden]) .mnav') || {}).innerText.replace(/\s+/g, ' ').trim());
    const m = await pg.evaluate(() => { const v = document.querySelector('.view:not([hidden])'), l = document.querySelector('.tabs-in'); return [Math.round(v.getBoundingClientRect().bottom), Math.round(l.getBoundingClientRect().top)]; });
    const y = Math.round((m[0] + m[1]) / 2), frei = await pg.evaluate(y => !document.elementFromPoint(300, y).closest('.view'), y), a = await nav();
    await wischen(n.ctx, pg, 300, y, 110, y + 5); await pg.waitForTimeout(600); const b = await nav();
    P.ok('Wischen auf der freien Fläche unter kurzem Inhalt wechselt das Jahr', m[1] - m[0] > 80 && frei && a !== b, JSON.stringify([m, frei, a, b]));
    await pg.click('#gear'); await pg.waitForTimeout(300); await wischen(n.ctx, pg, 300, 60, 110, 65); await pg.waitForTimeout(500);
    await pg.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await pg.waitForTimeout(200);
    P.ok('Gegenfall: mit offenem Blatt wechselt das Wischen nichts', (await nav()) === b, await nav());
    await n.browser.close(); fehler.push(...n.fehler);
  }
  await P.ende(browser, fehler);
});
