// Aufbau der Ansichten: Wochenleiste in jedem Bereich (öffnet den Kalender des Bereichs), Monat/Jahr und Pfeile
// in zwei Reihen (der Nutzer mag nichts Eingequetschtes), Erklärungen nur auf Tipp, nichts ragt seitlich hinaus.
const { oeffnen, text, bereich, cardio, cardioBlatt, pruefer, lauf, blaetterZu } = require('./lib');
const { beispiel } = require('./daten');

lauf(async () => {
  const P = pruefer('Aufbau');
  for (const breite of [390, 320]) {
    const { browser, page, fehler } = await oeffnen({ breite, daten: beispiel() });
    const lage = sel => page.evaluate(q => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { oben: Math.round(r.top), links: Math.round(r.left), rechts: Math.round(r.right), unten: Math.round(r.bottom) }; }, sel);
    const passt = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    const b = ' (' + breite + ' px)';

    // Wochenleiste in Gym und Cardio; ein Tipp auf einen Tag öffnet den Kalender dieses Bereichs
    // Gewicht seit v270 ohne (sein Wort 12.12.: „bei Finanzen und Gewicht den Kalender rausnehmen“); Planer und Finanzen sind ausgebaut (19.12.)
    await bereich(page, 'gewicht'); await page.waitForTimeout(200); P.ok('Gewicht: keine Wochenleiste (v270)' + b, !(await page.$('#v-gewicht .wk')));
    /* Heute seit 18.12. ohne Wochenleiste (sein Wort: „aus der Übersicht Kalender weg“); das Kalender-Zeichen neben dem Zahnrad ist mit den Terminen ausgebaut (19.12.) */
    await bereich(page, 'heute'); await page.waitForTimeout(200);
    P.ok('Heute: keine Wochenleiste, kein Kalender-Zeichen mehr' + b, !(await page.$('#v-heute .wk')) && !(await page.$('#kalknopf')));
    // Cardio seit dem großen Umbau (25.12.) im Blatt „Alle Läufe“, nicht mehr auf der Seite; dort gilt alles wie bisher
    const gym = async () => { await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); await page.waitForTimeout(80); };
    await cardio(page); P.ok('Cardio, die Seite: keine Wochenleiste, kein Monat (beides steht im Blatt „Alle Läufe“)' + b, !(await page.$('#v-training .wk')) && !(await page.$('#v-training .mnav')) && await passt());
    const bereiche = [[() => cardioBlatt(page), '#an-body', 'Läufe'], [gym, '#v-training', 'Gym']];
    for (const [hin, v, titel] of bereiche) {
      await hin(); await page.waitForTimeout(200);
      P.ok(titel + ': Wochenleiste da' + b, await page.isVisible(v + ' .wk'));
      P.ok(titel + ': nichts ragt seitlich hinaus' + b, await passt() && await page.evaluate(q => [...document.querySelectorAll(q + ' *')].every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= -0.5 && r.right <= innerWidth + 0.5); }), v));
      await page.click(v + ' .wk .wd.now'); await page.waitForTimeout(200);
      P.ok(titel + ': Tipp auf heute öffnet den Kalender' + b, (await text(page, '#cs-title')) === titel, await text(page, '#cs-title'));
      await blaetterZu(page);
    }

    // Zeitraum (v341, seine Wahl A vom 24.12.): „Monat | Jahr“ rechts in der Zeile des Monats, den es umschaltet; der Titel steht frei zwischen den Pfeilen. Die Reiter darüber sind immer voll breit
    for (const [hin, v] of bereiche) {
      await hin(); await page.waitForTimeout(200);
      const titel = (await text(page, '#v-training .subtabs [aria-pressed="true"]')) + b;
      const seg = await lage(v + ' .seg2'), nav = await lage(v + ' .mnav'), t = await lage(v + ' .mnav b'), l = await lage(v + ' .mnav button:first-child'), r = await lage(v + ' .mnav [data-m="next"]'), rt = await page.$$eval('#v-training .subtabs button', x => x.map(b => Math.round(b.getBoundingClientRect().width)));
      P.ok(titel + ': Monat/Jahr steht rechts in der Zeile des Monats, neben dem Pfeil', !!seg && !!nav && seg.oben >= nav.oben && seg.unten <= nav.unten && seg.rechts === nav.rechts && seg.links - r.rechts >= 4, JSON.stringify({ seg, nav, r }));
      P.ok(titel + ': die drei Reiter sind gleich breit und füllen die Zeile', rt.length === 3 && Math.max(...rt) - Math.min(...rt) <= 1 && rt.reduce((x, y) => x + y, 0) >= (nav.rechts - nav.links) * 0.9, JSON.stringify(rt));
      P.ok(titel + ': Titel hat Luft zu beiden Pfeilen', !!t && t.links - l.rechts >= 0 && r.links - t.rechts >= 0 && t.rechts <= seg.links, JSON.stringify({ l, t, r }));
    }
    await page.click('#v-training [data-t="mode"][data-v="year"]');
    P.ok('Jahr gewählt' + b, /^\d{4}$/.test(await text(page, '#v-training .mnav b')));
    await page.click('#v-training [data-t="mode"][data-v="month"]');

    // Oben steht der Name des Bereichs (v80), hier „Training“; sein Punkt trägt seit v102 die Kennfarbe des Bereichs (Training grün), der Name selbst nicht. Auf Heute steht „Track.“ mit blauem Punkt.
    const kennfarbe = v => page.evaluate(n => { const t = document.createElement('i'); t.style.color = 'var(' + n + ')'; document.body.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return c; }, v);
    /* Seit 22.12. (sein Wort: „lieber so ein Blau“): der Punkt in jedem Bereich im Blau, mit dem die Signatur beginnt; der Name weiß. Bis v332 trug er den ganzen Verlauf */
    const farben = await page.evaluate(() => ({ punkt: getComputedStyle(document.querySelector('.mark .dot')).color, name: getComputedStyle(document.querySelector('.mark')).color }));
    P.ok('Titel oben: „Training.“, der Punkt im Blau des Logos' + b, farben.punkt === 'rgb(59, 130, 246)' && (await text(page, '.mark')) === 'Training.', JSON.stringify(farben) + ' ' + await text(page, '.mark'));
    /* Leiste unten (v92): eine Kapsel, die schwebt (Abstand links, rechts und unten, voll gerundet). Der gewählte Bereich liegt als Kapsel darin und ist nicht blau.
       Ganz nach unten gescrollt steht die Fußzeile über der Leiste, nichts bleibt dahinter verborgen. */
    const leiste = await page.evaluate(() => { const l = document.querySelector('.tabs-in'), r = l.getBoundingClientRect(), c = getComputedStyle(l), t = document.querySelector('.tab[aria-current="page"]'), ct = getComputedStyle(t);
      const sc = document.querySelector('#scroll'); sc.scrollTop = sc.scrollHeight; const fuss = document.querySelector('.view:not([hidden])').lastElementChild.getBoundingClientRect();   // seit v106 ohne Fußzeile: das letzte Teil des Bereichs
      /* Die Markierung ist seit v102 eine Linse hinter den Knöpfen (.tabs-in::before), die zum gewählten Bereich gleitet: ihr linker Rand (5 px Rand der Leiste + Verschiebung) liegt auf dem des Knopfs */
      const lin = getComputedStyle(l, '::before'), tx = new DOMMatrixReadOnly(lin.transform).m41;
      return { links: r.left, rechts: innerWidth - r.right, unten: innerHeight - r.bottom, rund: parseFloat(c.borderRadius) >= r.height / 2, fest: getComputedStyle(l.parentElement).position, gewaehlt: lin.backgroundColor, ring: /gradient/.test(lin.maskImage || lin.webkitMaskImage || ''), linse: Math.abs(r.left + 5 + tx - t.getBoundingClientRect().left) < 1.5 && Math.abs(parseFloat(lin.width) * new DOMMatrixReadOnly(lin.transform).a - t.getBoundingClientRect().width) < 1.5, farbe: ct.color, blau: getComputedStyle(document.querySelector('#gear')).color, frei: fuss.bottom <= r.top }; });
    /* Seit 18.12. (seine Wahl 1) ohne Linse: der gewählte Bereich ist nur hell und fett, nicht blau */
    P.ok('Leiste unten schwebt als Kapsel, der gewählte Bereich ohne Glas und nicht blau, das letzte Teil des Bereichs bleibt erreichbar' + b, leiste.links >= 10 && leiste.rechts >= 10 && leiste.unten >= 6 && leiste.rund && leiste.fest === 'fixed' && leiste.farbe !== leiste.blau && leiste.frei, JSON.stringify(leiste));
    /* Glas und Licht (v102): Hinter der Seite liegt ein weiches Licht in der Kennfarbe des Bereichs (body[data-v]); die Kopfzeile zeichnet dasselbe Bild und deckt, was unter ihr durchscrollt
       (schwarzer Grund, unten über eine Maske ausgeblendet). Karten sind durchscheinend und tragen statt eines Rands eine feine Kante. Seit v118 (seine zwei Bilder: Dock von iOS neben einer Kachel der App, „Farbverlauf rausnehmen, 1 zu 1 wie bei dem Apple-Bild“) sind sie einfarbig wie das Dock:
       Weiß mit 6,7 % Deckkraft ergibt auf Schwarz 17 von 255 (0,067 × 255 = 17,1; Dock #111 = 17), kein Verlauf über die Fläche (background-image none). Kein Rand, auch kein durchsichtiger (sonst läge der Streifen zu weit innen).
       Seit v124 eine Mischung auf sein Wort (zu einem Bild der Fassung vor v113: „ich fand es in der Version besser, also mehr so, aber Mischung aus beiden“):
       (1) genau eine feine Linie rundum (kein Versatz, keine Weichzeichnung, 0,68 px breit = zwei Bildpunkte am iPhone);
       (2) vier weiche Schichten Licht, je zwei oben und unten, nur senkrecht versetzt, Weichzeichnung höchstens 12 px, oben heller als unten. Damit vom Licht an den Seiten nichts ankommt, ist ihr Loch
           um mindestens das 1,25-Fache der Weichzeichnung aufgeweitet (gemessen mit 14 px bei 11 px: An der Seite bleibt nach der Linie die Fläche bei 17 von 255).
       Zwei Stufen: Karten tragen das volle Licht (hellste Schicht 17 % Weiß), Bedienteile wie der Umschalter die leise Stufe (10 %).
       Die Version steht seit v106 in den Einstellungen hinter dem Zahnrad, nicht mehr unter jeder Seite. */
    const glas = await page.evaluate(() => { const bo = getComputedStyle(document.body), to = getComputedStyle(document.querySelector('.top')), ka = getComputedStyle(document.querySelector('#v-training .wochen'));   // seit v152 die Karte des Plans, seit 29.12. die Fläche seiner Wochen: Übungen und Einheiten stehen im Blatt „Plan“
      return { v: document.body.dataset.v, licht: /radial-gradient/.test(bo.backgroundImage), gleich: bo.backgroundImage === to.backgroundImage, deckt: to.backgroundColor, maske: /calc\(100% - 18px\)/.test(to.maskImage || to.webkitMaskImage || ''),
        licht2: ['#v-training .wochen'].map(q => Math.max(...[...getComputedStyle(document.querySelector(q)).boxShadow.matchAll(/rgba\(255, 255, 255, ([\d.]+)\)/g)].map(m => +m[1]))).join(' '), karte: ka.backgroundImage, flach: ka.backgroundColor, rand: ['.entries', '.row', '.fig', '.seg2', '.chip', '.ghost', '.card', 'input[type="text"]'].map(q => document.querySelector(q)).filter(Boolean).map(e => parseFloat(getComputedStyle(e).borderTopWidth) + parseFloat(getComputedStyle(e).borderLeftWidth)).join(' '), kante: (() => { /* v124: eine feine Linie rundum, dazu weiches Licht oben und unten, das die Seiten nicht erreicht; seit v128 oben und unten genau gleich stark (sein Wort: „exakt symmetrisch“) */
          /* Glas (31.12., „Bau 1“; löst „ohne Kante“ aus Look B ab, der nie veröffentlicht war): oben und unten ein feiner Strich mit weichem Auslauf nach innen, oben heller als unten, an den Seiten höchstens 4 %, außen nur haarfein dunkel */
          const t = ka.boxShadow.split(/,(?![^(]*\))/).map(x => { const f = (/rgba\(([^)]+)\)/.exec(x) || ['', '0,0,0,0'])[1].split(',').map(Number), m = /(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px (-?[\d.]+)px/.exec(x.replace(/(rgba?|color)\([^)]*\)/g, '')); return m && { innen: /inset/.test(x), hell: f[0] === 255, a: f[3], x: +m[1], y: +m[2], w: +m[3], s: +m[4] }; });
          if (t.length !== 6 || t.some(m => !m)) return false; const ob = t.filter(m => m.innen && m.y > 0), un = t.filter(m => m.innen && m.y < 0), rund = t.filter(m => m.innen && !m.y), au = t.filter(m => !m.innen);
          return t.every(m => !m.x) && ob.length === 2 && un.length === 2 && Math.min(...ob.map(m => m.a)) > Math.max(...un.map(m => m.a)) && rund.length === 1 && rund[0].a <= .04 && au.length === 1 && !au[0].hell && au[0].s <= 1 && au[0].w === 0; })(), zeile: !document.querySelector('.app .foot') && !!document.querySelector('#esheet .foot .ver') }; });
    P.ok('Hinter der Seite das eine Licht (31.12.), die Kopfzeile trägt dasselbe und deckt; Karten als Glasscheibe (kein Verlauf über die Fläche), Kante oben heller als unten, an den Seiten fast nichts; Bedienteile tragen die leise Stufe; die Version steht seit v106 in den Einstellungen, nicht mehr unter jeder Seite' + b,
      glas.v === 'training' && glas.licht && glas.gleich && glas.deckt === 'rgb(10, 10, 11)' && glas.maske && /^rgba\(255, 255, 255, 0\.08[56]\)$/.test(glas.flach) && glas.karte === 'none' && /^[0 ]+$/.test(glas.rand) && glas.kante && glas.licht2 === '0.22' && glas.zeile, JSON.stringify(glas));
    /* Edler statt flach (v102): Der Hauptknopf trägt einen Verlauf mit Licht von oben, von v104 bis v113 ohne Schein nach außen, seit v114 mit einem kleinen Schein rundum ohne Versatz (sein Wort: der alte Schein „sah cooler aus, war mir aber zu extrem und unsymmetrisch“); der grüne Haken bleibt ohne; Liniengraphen haben unter der Linie dieselbe Linie noch einmal breit und blass (Schein ohne CSS-Filter);
       Balken seit v159 mit voller Fläche ohne Verlauf (sein Wort: „sieht total alt aus“). Geprüft im Cardio-Teil, der Liniengraph und im Jahr Balken zeigt; der Knopf seit v159 am Blatt „Lauf“ (Cardio hat keinen großen Knopf mehr). */
    await cardioBlatt(page);   // Liniengraph und Balken stehen seit 25.12. im Blatt „Alle Läufe“
    const edel = await page.evaluate(() => { const k = getComputedStyle(document.querySelector('#t-save')), v = document.querySelector('#an-body');
      const teile = s => s === 'none' ? [] : s.split(/,(?![^(]*\))/), innen = s => s !== 'none' && teile(s).every(t => /inset/.test(t)), chk = document.createElement('div');
      chk.className = 'lt-r'; chk.innerHTML = '<button class="chk"></button>'; document.body.appendChild(chk); const gruen = innen(getComputedStyle(chk.firstChild).boxShadow); chk.remove();
      return { knopf: /linear-gradient/.test(k.backgroundImage) && innen(k.boxShadow) && gruen,   /* seit 17.12. (DESIGN.md, sein Ja): kein Schein nach außen, nur die helle Kante innen */ schein: v.querySelectorAll('.g-glow').length, linien: v.querySelectorAll('.g-trend').length,
        /* seit v202 kommt der Schein aus dem Filter #g-schein an der Linie selbst, die breite zweite Linie ist seit v206 ganz weg */
        gleich: [...v.querySelectorAll('.g-trend')].every(g => /g-schein/.test(getComputedStyle(g).filter)) }; });
    await page.click('#an-body [data-t="mode"][data-v="year"]');
    edel.balken = await page.evaluate(() => { const r = document.querySelector('#an-body path.g-pos'); return r ? getComputedStyle(r).fill : ''; });
    await gym();
    P.ok('Hauptknopf mit Verlauf, ohne Schein nach außen (DESIGN.md), grüner Haken ohne Schein; Linie mit Schein darunter, Balken voll ohne Verlauf' + b, edel.knopf && edel.linien >= 1 && edel.schein === 0 && edel.gleich && (edel.balken === '' || /^rgb/.test(edel.balken))   /* am Jahresanfang gibt es noch keinen Balken */, JSON.stringify(edel));
    /* Wochenleiste (v103): „heute“ liegt in einer kleinen Linse aus Glas (Fläche und feine Kante), die anderen Tage nicht */
    const linse = await page.evaluate(() => [...document.querySelectorAll('#v-training .wk .wd')].map(w => { const c = getComputedStyle(w); return (w.classList.contains('now') ? 'H' : 'x') + (getComputedStyle(w, '::before').content !== 'none' && c.backgroundColor === 'rgba(0, 0, 0, 0)' ? '1' : '0'); }).join(' '));   // seit dem Glas: der Ring in ::before, keine Fläche
    P.ok('Wochenleiste: nur „heute“ trägt den Ring' + b, (linse.match(/H1/g) || []).length === 1 && !/x1|H0/.test(linse), linse);
    /* Der Punkt im Titel folgt dem Bereich in der Farbe (Gewicht lila, Heute blau wie das Plus; Training grün steht oben); der Ring in der Leiste folgt in der Lage (Mitte auf der Mitte des Knopfs) und trägt seit dem Glas keine Bereichsfarbe */
    const folgt = [];
    for (const v of ['gewicht', 'heute']) { await bereich(page, v);   // seit Bausitzung 2 in jedem Bereich derselbe Punkt des Logos
      folgt.push(await page.evaluate(() => getComputedStyle(document.querySelector('.mark .dot')).color === 'rgb(59, 130, 246)' && getComputedStyle(document.querySelector('.tabs-in'), '::before').display === 'none')); }   // seit 18.12. keine Linse mehr
    await bereich(page, 'training');
    P.ok('Punkt im Titel in jedem Bereich der Punkt des Logos, keine Linse in der Leiste' + b, folgt.length === 2 && folgt.every(Boolean), folgt.join(' '));
    /* Balken je Monat (v92): im laufenden Jahr trägt nur der laufende Monat die volle Farbe; ein Jahr zurück alle */
    await page.evaluate(() => { document.querySelector('#scroll').scrollTop = 0; }); await page.click('#v-training [data-t="mode"][data-v="year"]');
    const balken = () => page.evaluate(() => [...document.querySelectorAll('#v-training path.g-pos')].map(e => e.classList.contains('jetzt') ? 'J' : '-').join(''));
    const heuer = await balken(); await page.click('#v-training .mnav [data-m="prev"]'); const davor = await balken(); await page.click('#v-training .mnav [data-m="next"]'); await page.click('#v-training [data-t="mode"][data-v="month"]');
    P.ok('Balken: im laufenden Jahr höchstens einer hervorgehoben (der laufende Monat, wenn er einen Wert hat), im Jahr davor alle' + b, (heuer.match(/J/g) || []).length <= 1 && /^-*J?$/.test(heuer) && !/-/.test(davor), heuer + ' · ' + davor);
    /* Achsenzahlen aller Grafiken (v166): gedämpfte Farbe und 11 px, wie die Regel „.chart text“ sie setzt. Eine Grafik der Finanzen lag bis v165 nicht in .chart:
       Ihre Zahlen waren schwarz (im dunklen Modus unsichtbar) und 14 px groß. Eine Grafik außerhalb von .chart fällt hier auf. */
    const titel = [], achsen = []; let achsenZahl = 0;
    for (const v of ['heute', 'gewicht', 'training', 'laeufe']) { if (v === 'laeufe') await cardioBlatt(page); else { await bereich(page, v); titel.push(await text(page, '.mark')); }   // seit 25.12. auch das Blatt „Alle Läufe“
      const a = await page.evaluate(v => { const m = document.createElement('i'); m.style.color = 'var(--muted)'; document.body.appendChild(m); const soll = getComputedStyle(m).color; m.remove();
        const t = [...document.querySelectorAll((v === 'laeufe' ? '#an-body' : '#v-' + v) + ' svg text')].filter(x => !x.closest('.g-scrub'));
        return { n: t.length, falsch: [...new Set(t.map(x => getComputedStyle(x)).filter(c => c.fill !== soll || c.fontSize !== '11px').map(c => v + ' ' + c.fill + ' ' + c.fontSize))] }; }, v);
      achsenZahl += a.n; achsen.push(...a.falsch); if (v === 'laeufe') { P.ok('… auch im Graphen des Blatts „Alle Läufe“' + b, a.n > 0, String(a.n)); await gym(); } }
    P.ok('Achsenzahlen aller Grafiken (Gewicht, Training): gedämpfte Farbe, 11 px' + b, achsenZahl > 0 && !achsen.length, achsenZahl + ' Texte · ' + achsen.join(' | '));
    P.ok('Titel je Bereich: Stride., Gesundheit., Training. (Name seit 21.12.)' + b, titel.join(' ') === 'Stride. Gesundheit. Training.', titel.join(' '));
    // „Monat | Jahr“ steht klein rechts in der Zeile des Monats (v341, seine Wahl A), unter der Wochenleiste; die Tippfläche ist mindestens 28 px hoch (wie die übrigen Umschalter)
    const mj = await page.evaluate(() => { const v = document.querySelector('#v-training'), s = v.querySelector('.seg2.mini'), t = v.querySelector('.subtabs'), w = v.querySelector('.wk'), b = s && s.querySelector('button'); if (!s || !t || !w) return null;
      const r = s.getBoundingClientRect(), tr = t.getBoundingClientRect(), nach = getComputedStyle(b, '::after'), h = b.getBoundingClientRect().height - parseFloat(nach.top) - parseFloat(nach.bottom);
return { inZeile: !!s.closest('.mnav'), unterLeiste: r.top >= w.getBoundingClientRect().bottom - 1, inSeite: r.right <= innerWidth - 15, tipp: Math.round(h) }; });
    P.ok('Training: Monat/Jahr klein in der Zeile des Monats, unter der Wochenleiste' + b, !!mj && mj.inZeile && mj.unterLeiste && mj.inSeite && mj.tipp >= 28, JSON.stringify(mj));

    // Seit v131 keine Reihe mit Schnell-Knöpfen mehr, seit v132 keine Notizen auf Heute (sein Wunsch): im Browser ohne Kalender also kein Plus auf Heute
    await bereich(page, 'heute');
    const hq = await page.evaluate(() => ({ reihe: !!document.querySelector('#v-heute .quick, #v-heute .chip[data-h="q"]'), plus: [...document.querySelectorAll('#v-heute .sec [data-h="q"]')].map(b => b.dataset.v).join(), ganz: [...document.querySelectorAll('#v-heute [data-h="q"]')].map(b => b.dataset.v).join() }));
    P.ok('Heute: keine Schnell-Knöpfe und keine Notizen (seit v131/v132)' + b, !hq.reihe && hq.ganz === '', JSON.stringify(hq));
    await bereich(page, 'training');

    // Erklärung im Gym: erst nach Tipp auf das „i“ sichtbar. Sie gehört zur Kachel „Tempo“ (bis v271 „Verbesserung“), die es nur in einem Monat mit Einheiten gibt:
    // Am 1. und 2. des Monats liegt die jüngste Einheit der Beispieldaten (vor zwei Tagen) im Vormonat.
    if (!(await page.$('#v-training [data-info="k-tempo"]'))) await page.click('#v-training .mnav button:first-child');
    P.ok('Erklärung ist zuerst verborgen' + b, !(await page.isVisible('#info-k-tempo')));
    await page.click('#v-training [data-info="k-tempo"]');
    P.ok('Tipp auf „i“ zeigt sie' + b, await page.isVisible('#info-k-tempo'));
    await page.click('#v-training [data-info="k-tempo"]');
    P.ok('zweiter Tipp verbirgt sie wieder' + b, !(await page.isVisible('#info-k-tempo')));
    await browser.close();
    fehler.forEach(f => P.ok(f + b, false));
    // Leere Seiten: Symbol in der Kennfarbe des Bereichs (Heute blau wie das Zahnrad, die anderen jeweils eigen)
    const leer = await oeffnen({ breite });
    const farbe = async v => { await bereich(leer.page, v); await leer.page.waitForTimeout(150); return leer.page.evaluate(q => getComputedStyle(document.querySelector(q + ' .empty .e-ic')).color, '#v-' + v); };   // seit v182 trägt das Zeichen die Farbe (Glas), nicht mehr die Fläche   // Entwurf „Aurora“: Das Symbol ist gefüllt, die Kennfarbe ist die erste Farbe seines Verlaufs (bis v160 die Farbe des Zeichens)
    const lf = { heute: await farbe('heute'), gewicht: await farbe('gewicht'), training: await farbe('training'), plus: await leer.page.evaluate(() => getComputedStyle(document.querySelector('#gear')).color) };
    P.ok('leere Seiten tragen die Farbe ihres Bereichs' + b, lf.heute === lf.plus && new Set([lf.heute, lf.gewicht, lf.training]).size === 3, JSON.stringify(lf));
    await leer.browser.close();
    leer.fehler.forEach(f => P.ok(f + b, false));
  }
  /* Milchglas kommt und geht überall gleich (v145, sein Wort: „GENAU diesen Unschärfe-Modus will ich überall in gleicher Qualität“): Die Unschärfe selbst wächst und nimmt ab,
     hinter dem Blatt (0 → 16 px in 0,34 s; bis v161 6 px) und im Hinweis unten (0 → 24 px); das Blatt selbst ist seit v277 deckend, ohne Milchglas; beim Schließen hinter dem Blatt wieder auf 0. Nach 0,1 s steht sie dazwischen. */
  {
    const g = await oeffnen({ bewegung: true, daten: beispiel() }), q = g.page;
    const blur = (sel, pseudo, t) => q.evaluate(([sel, pseudo, t]) => { const e = document.querySelector(sel), as = document.getAnimations().filter(a => a.effect.target === e && (a.effect.pseudoElement || null) === pseudo);
      as.forEach(a => { a.pause(); a.currentTime = t; }); const v = parseFloat(/blur\(([\d.]+)px\)/.exec(getComputedStyle(e, pseudo).backdropFilter)[1]); const n = as.map(a => a.animationName).join(); as.forEach(a => a.finish()); return n + ':' + Math.round(v * 10) / 10; }, [sel, pseudo, t]);
    await q.click('#gear');
    const auf = [await blur('#esheet', '::backdrop', 0), await blur('#esheet', '::backdrop', 100), await q.evaluate(() => document.querySelector('#esheet').getAnimations().map(a => a.animationName).join() + ':' + (getComputedStyle(document.querySelector('#esheet')).backdropFilter || 'none'))];
    const aufOk = auf[0] === 'glasAn:0' && /^glasAn:(\d|\.)+$/.test(auf[1]) && +auf[1].split(':')[1] > 1 && +auf[1].split(':')[1] < 16 && auf[2] === 'sheet:none';
    await q.click('#es-close').catch(() => q.keyboard.press('Escape'));
    const zu = await blur('#esheet', '::backdrop', 75);
    P.ok('Milchglas: hinter dem Blatt wächst die Unschärfe (0 → 16 px), das Blatt selbst deckend ohne Milchglas; beim Schließen nimmt sie ab (nach der halben Zeit 8 px)', aufOk && zu === 'glasAus:8', auf.join() + ' / ' + zu);
    await q.waitForTimeout(300);
    const hinweis = await q.evaluate(() => { const t = document.querySelector('.toast'); t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; const a = t.getAnimations()[0]; a.pause(); a.currentTime = 100;
      const v = parseFloat(/blur\(([\d.]+)px\)/.exec(getComputedStyle(t).backdropFilter)[1]); a.finish(); t.hidden = true; return a.animationName + ':' + (v > 5 && v < 24); });
    P.ok('Milchglas: auch im Hinweis unten wächst die Unschärfe (toastAn)', hinweis === 'toastAn:true', hinweis);
    await g.browser.close();
    g.fehler.forEach(f => P.ok(f, false));
  }
  /* P10 (VoiceOver-Durchgang): kein Knopf, Schalter, Verweis oder Feld ohne Namen (Text, aria-label, Beschriftung); ein Name nur aus Zeichen („+“, „…“) zählt nicht.
     Geprüft in allen Bereichen und Reitern, in den Blättern (auch P1–P10: Übung wählen, Plan erstellen, Einrichten, Alle Daten löschen; der Kalender je Art), in jeder Ebene des Blatts ansheet
     und auf jeder Seite der Einstellungen, mit nachgestellter iPhone-App. */
  {
    const fs = require('fs'), os = require('os'), path = require('path'), { APP } = require('./lib');
    const KOPIE = path.join(os.tmpdir(), 'track-aufbau-' + process.pid + '.html');
    { const s = fs.readFileSync(APP.replace('file://', ''), 'utf8'), i = s.lastIndexOf('})();'); fs.writeFileSync(KOPIE, s.slice(0, i) + 'window.__ev = s => eval(s);\n' + s.slice(i)); }
    const g = await oeffnen({ url: 'file://' + KOPIE, daten: beispiel(), skript: () => { window.webkit = { messageHandlers: { track: { postMessage: () => {} } } }; } }), q = g.page;
    await q.evaluate(() => { window.TrackHuelle.info({ app: '4.1', health: 'an', server: { t: 0, s: 0 }, live: true, sicherung: { t: Date.now() } }); localStorage.setItem('takt.v1.kaputt', '{'); });
    const ohne = () => q.evaluate(() => [...document.querySelectorAll('button, [role="button"], [role="switch"], a[href], input:not([type=hidden]):not([type=file]), select, textarea')]
      .filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden' && !b.closest('[aria-hidden="true"]'))
      .filter(b => { const n = (b.getAttribute('aria-label') || '').trim() || (b.getAttribute('aria-labelledby') ? 'x' : '') || (b.innerText || '').trim() || (b.labels && b.labels.length ? [...b.labels].map(l => l.innerText).join('').trim() : '') || (b.getAttribute('placeholder') || '').trim() || (b.getAttribute('title') || '').trim();
        return !/[A-Za-zÄÖÜäöü0-9]/.test(n); }).map(b => (b.closest('dialog') ? '#' + b.closest('dialog').id + ' ' : '') + b.outerHTML.slice(0, 140)));
    const funde = new Set(); let n = 0;
    const sieh = async w => { n += await q.evaluate(() => document.querySelectorAll('button').length); (await ohne()).forEach(x => funde.add(w + ': ' + x)); };
    for (const v of ['heute', 'gewicht', 'training']) {
      await bereich(q, v); await q.waitForTimeout(120); await sieh(v);
      for (const r of await q.$$eval('#v-' + v + ' .subtabs button', l => l.map(b => b.dataset.v))) { await q.click('#v-' + v + ' .subtabs [data-v="' + r + '"]'); await q.waitForTimeout(120); await sieh(v + '/' + r); }
    }
    /* Der Kalender zeigt seit dem Ausbau (19.12.) je Art nur noch Gym, Läufe oder Gewicht eines Monats; die Blätter von Planer und Finanzen (Ausgabe, Notiz, Fällig, Wochenplan, Termin) gibt es nicht mehr */
    const blaetter = ['openW("entry")', 'openT(null)', 'openCal("gym",todayKey())', 'openCal("cardio",todayKey())', 'openCal("weight",todayKey())', 'openUW({})', 'openK(todayKey())', 'openO()', 'openP(kPlans()[0].id)',
      'openEin()', 'openG()', 'openX(kExs()[0].id)', 'openUB(kExs()[0].id)', 'openL()', 'openSchlaf()', 'openZ({titel:"x",wert:1,liste:[1,2]})', 'openE();openWeg()', 'openE();openWeg();wegSchritt=2;paintWeg()',
      /* Ebenen im Blatt ansheet (Prüfung P10): Gym Kraft, Fortschritt je Wert; die Blätter aus P6–P8 (andere Spuren) kommen beim Zusammenführen dazu */
      'kEb="kraft";renderTraining()',
      ...['laeufe', 'wochen', 'best'].map(k => 'cEb="' + k + '";renderTraining();if(!$("#ansheet").open||$("#an-body").innerText.length<40)throw new Error("kein Blatt ' + k + '")'),   // Cardio (25.12.)
      ...['gym', 'vo', 'eff', 'rp'].map(k => 'fEb="' + k + '";renderTraining();if(!$("#ansheet").open)throw new Error("keine Ebene ' + k + '")'),
      'fEb="al";renderTraining()'];   // Biologisches Alter (je volle Woche): mit diesen Beispieldaten ohne Wert, dann bleibt die Liste stehen
    /* Werte aus Health, damit jede Ebene des Fortschritts da ist (VO2max, Ruhepuls, HRV, biologisches Alter) */
    await q.evaluate(() => window.__ev('{ const vo = {}, kp = {}; for (let i = 0; i < 200; i += 4) { const d = keyOf(addDays(parseKey(todayKey()), -i)); vo[d] = 45 + (i % 7) / 3; kp[d] = { rp: 52 + i % 5, hv: 60 + i % 9 }; } tdoc.patch({ vo, kp }); setE({ geb: "1995-05-01" }); }'));
    for (const b of blaetter) { await blaetterZu(q); try { await q.evaluate(b => window.__ev(b), b); await q.waitForTimeout(120); await sieh(b); } catch (e) { funde.add(b + ': ' + String(e.message).split('\n')[0]); } }
    await blaetterZu(q);
    for (const k of ['', 'darst', 'ber', 'heute', 'gym', 'gstat', 'gger', 'cardio', 'gewicht', 'widget', 'ueber', 'kaputt']) {
      await q.evaluate(k => window.__ev('eBereich="";eSeite=' + JSON.stringify(k) + ';paintE();if(!edlg.open)openDlg(edlg)'), k); await q.waitForTimeout(60); await sieh('Einstellungen ' + (k || 'erste Seite'));
    }
    P.ok('VoiceOver: kein Bedienteil ohne Namen (' + n + ' Knöpfe angesehen)', funde.size === 0 && n > 800, [...funde].join('\n            '));
    g.fehler.forEach(f => P.ok(f, false));
    await g.browser.close(); fs.unlinkSync(KOPIE);
  }
  await P.ende();
});
