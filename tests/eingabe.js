// Eingaben in den Blättern: Gewicht mit geändertem Datum, Zielgewicht unverändert speichern.
const { oeffnen, text, bereich, gespeichert, pruefer, lauf, tag, einstSeite } = require('./lib');

lauf(async () => {
  const P = pruefer('Eingaben in den Blättern');
  /* Gewicht: zwei Einträge, 76,0 kg vor fünf Tagen und 79,0 kg vor drei Tagen. 7-Tage-Schnitt am letzten Eintrag = (76 + 79) / 2 = 77,5 kg.
     Ziel 75 kg, gesetzt bei 80 kg: noch 77,5 − 75 = 2,5 kg, Fortschritt (80 − 77,5) / (80 − 75) = 50 %. */
  const W = { goal: 75, goalFrom: 80, entries: {} }; W.entries[tag(5)] = 76; W.entries[tag(3)] = 79;
  const { browser, page, fehler } = await oeffnen({ daten: { S: { routines: [], running: null }, LY: {}, W } });
  const kurz = () => page.waitForTimeout(150), wert = sel => page.inputValue(sel);
  /* seit v269 (Design A) ist das Ziel eine Zeile der Liste: rechts der Fortschritt, ohne Fortschritt „noch … kg“ */
  const ziel = () => text(page, '#v-gewicht .a-liste [data-w="goal"]'), gw = async () => (await gespeichert(page)).W;

  // --- Zielgewicht: unverändert speichern lässt den Startwert stehen ---
  await bereich(page, 'gewicht');
  P.enthaelt('Ziel 75 kg: 50 %', await ziel(), ['Ziel 75,0 kg', '50 %']);
  await page.click('#v-gewicht [data-w="goal"]');
  P.ok('Blatt zeigt das Ziel', (await wert('#w-val')) === '75,0');
  await page.click('#w-save'); await kurz();
  P.ok('unverändert gespeichert: Startwert bleibt 80, weiter 50 %', (await gw()).goalFrom === 80 && (await ziel()).includes('50 %'), JSON.stringify(await gw()) + ' · ' + await ziel());
  // Das Feld zeigt eine Nachkommastelle: Ein Ziel von 74,75 steht als „74,8“ da und gilt beim Speichern als gleich
  await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); o.W.goal = 74.75; localStorage.setItem('takt.v1', JSON.stringify(o)); });
  await page.reload(); await page.waitForTimeout(300); await bereich(page, 'gewicht');
  await page.click('#v-gewicht [data-w="goal"]');
  P.ok('Ziel 74,75 steht als „74,8“ im Feld', (await wert('#w-val')) === '74,8');
  await page.click('#w-save'); await kurz();
  P.ok('unverändert gespeichert: Ziel 74,75 und Startwert 80 bleiben', (await gw()).goal === 74.75 && (await gw()).goalFrom === 80, JSON.stringify(await gw()));
  // Neues Ziel 74 kg: Der Startwert ist der heutige Schnitt (77,5). Noch 77,5 − 74 = 3,5 kg, Fortschritt 0 %.
  await page.click('#v-gewicht [data-w="goal"]'); await page.fill('#w-val', '74'); await page.click('#w-save'); await kurz();
  P.ok('geändertes Ziel: Startwert ist der heutige Schnitt 77,5', (await gw()).goal === 74 && (await gw()).goalFrom === 77.5, JSON.stringify(await gw()));
  P.ok('Ziel 74 kg: noch 3,5 kg; ohne Fortschritt steht kein „0 %“ da (v80)', (await ziel()).includes('Ziel 74,0 kg') && (await ziel()).includes('noch 3,5 kg') && !(await ziel()).includes('%'), await ziel());

  // --- Gewicht eintragen: Das Datum steht unter dem Gewicht. Wer erst tippt und dann das Datum umstellt, behält seine Zahl. ---
  await page.click('#v-gewicht [data-w="add"]');
  P.ok('Blatt schlägt den letzten Eintrag vor: 79,0', (await wert('#w-val')) === '79,0' && (await text(page, '#ws-title')) === 'Gewicht eintragen');
  await page.fill('#w-val', '78,4'); await page.fill('#w-date', tag(1));
  P.ok('Datum auf gestern gestellt: 78,4 bleibt stehen', (await wert('#w-val')) === '78,4', await wert('#w-val'));
  await page.click('#w-save'); await kurz();
  let e = (await gw()).entries;
  P.ok('gespeichert: 78,4 kg für gestern, heute nichts', e[tag(1)] === 78.4 && e[tag(0)] == null, JSON.stringify(e));
  // Nichts getippt: Das Blatt zeigt wie bisher den Eintrag des gewählten Tages, ohne Eintrag den letzten (jetzt 78,4 von gestern)
  await page.click('#v-gewicht [data-w="add"]'); await page.fill('#w-date', tag(3));
  P.ok('ohne Tippen: Tag mit Eintrag zeigt dessen Wert und „Eintrag ändern“', (await wert('#w-val')) === '79,0' && (await text(page, '#ws-title')) === 'Eintrag ändern' && await page.isVisible('#w-del'));
  await page.fill('#w-date', tag(2));
  P.ok('ohne Tippen: Tag ohne Eintrag zeigt den letzten Eintrag', (await wert('#w-val')) === '78,4' && (await text(page, '#ws-title')) === 'Gewicht eintragen' && !(await page.isVisible('#w-del')));
  // Getippt und dann auf einen Tag mit Eintrag gestellt: Die getippte Zahl bleibt und ersetzt beim Speichern den alten Eintrag (76,0 vor fünf Tagen)
  await page.fill('#w-val', '77,7'); await page.fill('#w-date', tag(5));
  P.ok('getippt, Tag mit Eintrag: 77,7 bleibt, Titel „Eintrag ändern“', (await wert('#w-val')) === '77,7' && (await text(page, '#ws-title')) === 'Eintrag ändern');
  await page.click('#w-save'); await kurz();
  e = (await gw()).entries;
  P.ok('gespeichert: 77,7 kg vor fünf Tagen, der Tag dazwischen bleibt leer', e[tag(5)] === 77.7 && e[tag(2)] == null && e[tag(3)] === 79, JSON.stringify(e));

  // --- Tastatur: Das erste Feld hat den Fokus schon im selben Schritt wie der Tipp ---
  /* Das iPhone öffnet die Tastatur nur, wenn der Fokus direkt aus dem Tipp kommt. Bis v70 kam er 60 ms später: In der iPhone-App hatte das Feld
     dann den blauen Rand, aber keine Tastatur (Bildschirmfoto des Nutzers, 18.11.). Geprüft wird deshalb ohne Warten, gleich nach dem Klick. */
  const tipp = knopf => page.evaluate(sel => {
    const b = [...document.querySelectorAll(sel)].find(x => x.offsetParent);
    if (!b) return 'kein Knopf';
    b.click();
    const a = document.activeElement;
    return a && a.id + (a.closest('dialog[open]') ? '' : ' (nicht im Blatt)');
  }, knopf);
  const sofort = async (knopf, wo) => {
    await page.keyboard.press('Escape'); await kurz();
    if (wo) { await bereich(page, wo); await kurz(); }
    return tipp(knopf);
  };
  /* Bis zum Ausbau von Planer und Finanzen (19.12.) an den Blättern für Notiz, Ausgabe und Einnahme geprüft; jetzt an „Selbst anlegen“ (leeres Gym), „Übung hinzufügen“ darin und am Ziel */
  P.ok('Gym, „Selbst anlegen“: Der Name der Einheit hat sofort den Fokus', (await sofort('#v-training [data-k="plan"]', 'training')) === 'p-name');
  P.ok('… „Übung hinzufügen“ darin: Die Suche hat sofort den Fokus', (await tipp('#p-add')) === 'uw-q');
  await page.keyboard.press('Escape'); await kurz();
  P.ok('Gewicht eintragen: Feld hat sofort den Fokus', (await sofort('#v-gewicht [data-w="add"]', 'gewicht')) === 'w-val');
  // Feld beim Tippen (v95): kein blauer Rahmen mehr, nur eine feine graue Kante; die Einfügemarke ist blau; das Feld ist stark gerundet
  const feld = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return { umriss: c.outlineStyle, kante: c.boxShadow, rund: parseFloat(c.borderRadius), marke: c.caretColor, blau: getComputedStyle(document.querySelector('#gear')).color }; });   // Blau wie das Plus oben (der Punkt im Titel trägt seit v102 die Farbe des Bereichs)
  P.ok('Feld beim Tippen: kein blauer Rahmen, feine graue Kante, blaue Einfügemarke, stark gerundet', feld.umriss === 'none' && feld.kante !== 'none' && !feld.kante.includes(feld.blau.slice(4, -1)) && feld.rund >= 20 && feld.marke === feld.blau, JSON.stringify(feld));
  P.ok('Ziel ändern: Feld hat sofort den Fokus', (await sofort('#v-gewicht [data-w="goal"]')) === 'w-val');
  await page.keyboard.press('Escape'); await kurz(); await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="cardio"]');   // seit v86 öffnet das Training mit Gym
  P.ok('Lauf eintragen: Strecke hat sofort den Fokus', (await sofort('#v-training [data-t="add"]', 'training')) === 't-km');
  await page.fill('#t-min', '24'); await page.fill('#t-km', '4,2,7'); await page.click('#t-save');
  P.ok('Eine mehrdeutige Strecke wird nicht als 4,2 km gespeichert', await page.isVisible('#t-err') && !Object.keys((await gespeichert(page)).T.runs).length);
  await page.keyboard.press('Escape'); await kurz(); await page.click('#v-training [data-t="add"]');
  await page.fill('#t-km', '4.275'); await page.fill('#t-min', '24'); await page.fill('#t-sec', '-1'); await page.click('#t-save');
  P.ok('Negative Sekunden werden nicht als null übernommen', await page.isVisible('#t-err') && !Object.keys((await gespeichert(page)).T.runs).length);
  await page.fill('#t-sec', '30'); await page.click('#t-save'); await kurz();
  P.ok('Dezimalpunkt bei Strecken bleibt erlaubt', Object.values((await gespeichert(page)).T.runs).some(r => r.m === 4275 && r.s === 1470));
  await page.keyboard.press('Escape'); await kurz();

  await bereich(page, 'gewicht');
  for (const falsch of ['−73', '72,3,4', '7x2']) {
    await page.click('#v-gewicht [data-w="add"]'); await page.fill('#w-val', falsch); await page.click('#w-save');
    P.ok('Fehler statt falschem Gewicht bei ' + falsch, await page.isVisible('#w-err') && (await gw()).entries[tag()] == null);
    await page.keyboard.press('Escape'); await kurz();
  }

  const d = tag(), satz = { a: [[1000, 5], [25, 6]] };
  const g = await oeffnen({ daten: { S: { routines: [] }, K: { ex: { a: { n: 'Test' } }, log: { [d]: satz } } } });
  const einheit = async () => { await g.page.click('#osheet [data-k="day"]'); await g.page.click('#rs-edit'); };   // seit 17.12. erst der Rückblick, der Stift öffnet „Einheit ändern“
  await bereich(g.page, 'training'); await g.page.click('#v-training [data-k="ordnen"]'); await g.page.click('#osheet [data-o="einheiten"]');
  await einheit(); await g.page.click('#k-save'); await kurz();
  P.ok('Gym: aus der Anzeige 1.000 wird beim Speichern nicht 1 kg', (await gespeichert(g.page)).K.log[d].a[0][0] === 1000);
  await einheit(); await g.page.fill('#k-r-0-1', '6x'); await g.page.click('#k-save');
  P.ok('Ein Tippfehler bei Wiederholungen löscht keinen Satz', await g.page.isVisible('#k-err') && (await gespeichert(g.page)).K.log[d].a.length === 2);
  await g.browser.close(); fehler.push(...g.fehler);

  // Vergessenes Training nachtragen (v289, sein Wort 14.12.: „eig. nicht, aber gib Möglichkeit dafür“): Gym → Kalender → Tag ohne Einheit → „+ Einheit eintragen“.
  // Erhalten bleiben muss: die Einheit von vorgestern (50 × 8), auch wenn die neue auf ihren Tag gelegt wird (dann hängt sie sich an).
  {
    const gestern = tag(1), vor = tag(2), frueher = tag(3);
    const n = await oeffnen({ daten: { S: { routines: [] }, K: { ex: { a: { n: 'Test' } }, log: { [vor]: { a: [[50, 8]] } } } } }), q = n.page;
    const log = async () => (await gespeichert(q)).K.log, wahl = async d => { await q.evaluate(k => document.querySelector('#csheet .cd[data-d="' + k + '"]').click(), d); await kurz(); };
    const dazu = () => q.$('#csheet [data-c="add"][data-v="gym"]');
    await bereich(q, 'training'); await q.click('#v-training .wk .wd'); await kurz();
    await wahl(vor);
    P.ok('Nachtragen: an einem Tag mit Einheit steht kein „Einheit eintragen“', !(await dazu()) && !!(await q.$('#csheet [data-c="day"]')));
    await wahl(gestern);
    const knopf = await dazu();
    P.ok('Nachtragen: an einem vergangenen Tag ohne Einheit steht „+ Einheit eintragen“', !!knopf);
    if (knopf) {
      await knopf.click(); await kurz();
      P.ok('Nachtragen: Blatt „Einheit eintragen“ mit dem gewählten Tag', (await q.textContent('#ks-title')) === 'Einheit eintragen' && (await q.inputValue('#k-date')) === gestern);
      await q.click('#k-add'); await kurz(); await q.fill('#uw-q', 'Test'); await q.click('#uw-list [data-uw="ex"][data-id="a"]'); await kurz(); await q.fill('#k-r-0-0', '9'); await q.click('#k-save'); await kurz();
      let l = await log();
      P.ok('Nachtragen: gespeichert am gewählten Tag, vorgestern unverändert', JSON.stringify(l[gestern]) === '{"a":[[50,9]]}' && JSON.stringify(l[vor]) === '{"a":[[50,8]]}', JSON.stringify(l));
      P.ok('Nachtragen: Der Kalender zeigt die neue Einheit sofort', !!(await q.$('#csheet [data-c="day"]')) && !(await dazu()));
      await wahl(frueher); await (await dazu()).click(); await kurz();
      await q.click('#k-add'); await kurz(); await q.fill('#uw-q', 'Test'); await q.click('#uw-list [data-uw="ex"][data-id="a"]'); await kurz(); await q.fill('#k-r-0-0', '7'); await q.fill('#k-date', vor); await q.click('#k-save'); await kurz();
      l = await log();
      P.ok('Nachtragen auf einen Tag mit Einheit: Sätze hängen sich an, nichts wird ersetzt', JSON.stringify(l[vor].a.map(x => x[1])) === '[8,7]' && !l[frueher], JSON.stringify(l));
      await q.reload(); await q.waitForTimeout(300);
      P.ok('Nachtragen: nach dem Neuladen derselbe Stand', JSON.stringify(await log()) === JSON.stringify(l));
    }
    await n.browser.close(); fehler.push(...n.fehler);
  }
  /* Audit 20./21.12. (T4-1, T4-5): „Zahl wählen“ meldet einen Wert außerhalb der Grenze, statt ihn still zu verwerfen.
     Laufendes Training: „1025“ statt „102,5“ → das Blatt bleibt offen, im Titel steht „Höchstens 1.000 kg“, kein Satz verliert sein Gewicht (bis v320 wurden dieser und alle
     folgenden offenen Sätze geleert und abgehakt mit 0 kg gespeichert). Danach „102,5“ → übernommen. Gegenfall: Weitertippen stellt den Titel wieder her.
     Einstellungen → Cardio → Ziel je Monat: „2500“ → „Höchstens 2.000 km“, nichts gespeichert; „150“ → gespeichert. */
  {
    const K = { ex: { a: { n: 'Kniebeuge', st: 2.5 } }, log: { [tag(7)]: { a: [[99, 9], [99, 9], [99, 7]] } }, plans: { p1: { n: 'Beine', items: [{ id: 'a', sets: 3 }], o: 1 } }, meta: { [tag(7)]: { dur: 3000, plan: 'p1' } }, live: null };
    const n = await oeffnen({ daten: { S: { routines: [], running: null }, LY: {}, K } }), pg = n.page;
    await bereich(pg, 'training'); await pg.click('#v-training [data-k="start"][data-id="p1"]'); await pg.waitForTimeout(300);
    const saetze = async () => (await gespeichert(pg)).K.live.items[0].sets.map(q => q.w).join(' '), vor = await saetze();
    /* Seine Wahl 2C (21.12., Audit Tafel 2): schon beim Tippen die Zahl rot, darunter die Grenze kurz und grau („max. 1.000 kg“), der Haken gesperrt; der Titel bleibt.
       Bis v322 erst beim Haken, dann stand die Grenze rot im Titel. */
    const gleich = (l, ist, soll) => P.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + ' soll: ' + JSON.stringify(soll));
    const zz = () => pg.evaluate(() => { const o = document.querySelector('#z-out'), k = document.querySelector('#z-ok'); return [(o.querySelector('.z-zahl') || o).textContent, o.classList.contains('z-rot'), (o.querySelector('.z-hin') || {}).textContent || '', k.getAttribute('aria-disabled') === 'true', document.querySelector('#zs-title').textContent, k.closest('dialog').open]; });
    await pg.click('#l-w'); await pg.waitForTimeout(80); await pg.keyboard.type('1025'); await pg.waitForTimeout(60);
    gleich('Gewicht 1025 getippt: Zahl rot, „max. 1.000 kg“ darunter, Haken gesperrt, Titel bleibt', await zz(), ['1025', true, 'max. 1.000 kg', true, 'Gewicht · Satz 1', true]);
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
    P.ok('… Haken (Enter): Blatt bleibt offen, Sätze unverändert', (await zz())[5] === true && (await saetze()) === vor && vor !== '', vor + ' → ' + await saetze());
    await pg.keyboard.press('Backspace'); await pg.waitForTimeout(60);
    gleich('… Weitertippen (102): wieder normal, Haken frei', await zz(), ['102', false, '', false, 'Gewicht · Satz 1', true]);
    for (let i = 0; i < 3; i++) await pg.keyboard.press('Backspace'); await pg.keyboard.type('102,5'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
    P.ok('… danach 102,5: übernommen, Blatt zu', /^102,5/.test(await saetze()) && !(await pg.evaluate(() => document.querySelector('#z-ok').closest('dialog').open)), await saetze());
    await pg.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
    await n.browser.close(); fehler.push(...n.fehler);
    const m = await oeffnen({ daten: { S: { routines: [], running: null }, LY: {}, T: { runs: { r1: { d: tag(2), m: 5000, s: 1500, hr: 150, a: 'z2' } } } } }), mp = m.page;
    await einstSeite(mp, 'cardio'); await mp.waitForTimeout(100);
    await mp.click('#es-body [data-h="cZiel"]'); await mp.waitForTimeout(100); await mp.keyboard.type('2500'); await mp.keyboard.press('Enter'); await mp.waitForTimeout(150);
    const z2 = [await text(mp, '#z-out .z-hin'), await mp.evaluate(() => document.querySelector('#z-ok').closest('dialog').open), (await gespeichert(mp)).E.cZiel];
    P.ok('Ziel je Monat 2500: Blatt bleibt offen, „max. 2.000 km“ unter der Zahl, nichts gespeichert', z2[0] === 'max. 2.000 km' && z2[1] === true && z2[2] == null, JSON.stringify(z2));
    for (let i = 0; i < 4; i++) await mp.keyboard.press('Backspace'); await mp.keyboard.type('150'); await mp.keyboard.press('Enter'); await mp.waitForTimeout(150);
    P.ok('… danach 150: gespeichert', (await gespeichert(mp)).E.cZiel === 150, String((await gespeichert(mp)).E.cZiel));
    await m.browser.close(); fehler.push(...m.fehler);
  }
  await P.ende(browser, fehler);
});
