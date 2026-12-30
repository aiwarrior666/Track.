// Seiten anpassen (v257): lange drücken öffnet das Bearbeiten, Blöcke ziehen, „–“ blendet aus, „+“ holt zurück, „Ursprüngliche Anordnung“, „Fertig“.
// Gespeichert in E.lay[seite] = { o, h }; die Karten der Übersicht auf Heute in E.ovReihe und E.aus. Die Uhr steht fest: Donnerstag, 10.12.2026, 10:00.
const { oeffnen, bereich, cardio, gespeichert, pruefer, lauf } = require('./lib');
const { beispiel } = require('./daten');

const MI = new Date(2026, 11, 10, 10, 0);
const pad = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const mitNaechten = d => { d.T.kp = {}; for (let i = 20; i >= 0; i--) d.T.kp[key(new Date(2026, 11, 10 - i))] = { sl: 430, na: new Date(2026, 11, 9 - i, 23, 10).getTime(), nb: new Date(2026, 11, 10 - i, 6, 50).getTime(), nv: 60, no: 95.5, nh: 52, nq: 49, nt: 36.2, nr: 14 }; return d; };   // nq (v298): Ruhepuls der Nacht

lauf(async () => {
  const p = pruefer('Seiten anpassen'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const reihe = (page, sel) => page.$$eval(sel + ' > .blk', l => l.map(b => b.dataset.blk + (b.hidden ? '(weg)' : '')));
  const bearb = page => page.evaluate(() => document.body.classList.contains('bearb'));
  const drueck = async (page, sel, ms, dy) => { const bb = await (await page.$(sel)).boundingBox(), x = bb.x + Math.min(40, bb.width / 2), y = bb.y + Math.min(14, bb.height / 2);
    await page.mouse.move(x, y); await page.mouse.down(); await page.waitForTimeout(ms);
    for (let i = 1; i <= 12 && dy; i++) { await page.mouse.move(x, y + dy * i / 12); await page.waitForTimeout(25); }
    await page.mouse.up(); await page.waitForTimeout(250); };

  /* 1. Gewicht: kurz tippen öffnet nichts, lange drücken das Bearbeiten; ziehen, ausblenden, zurückholen, fertig */
  let ohneT = null;   // Blöcke der Seite Gym ohne gespeicherte Anordnung (Vergleich in 2.)
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: beispiel() });
    await bereich(page, 'gewicht');
    const vorher = await reihe(page, '#v-gewicht');
    gleich('Blöcke der Seite Gewicht (Kopf fest, jeder Teil ein Block)', vorher, ['section-hero', 'div-a-range', 'div-a-graph', 'div-card-a-liste', 'w-add']);
    await drueck(page, '#v-gewicht .a-range', 200, 0);
    p.ok('kurz drücken: kein Bearbeiten', !(await bearb(page)));
    await drueck(page, '#v-gewicht .a-range', 650, 200);
    p.ok('lange drücken: Bearbeiten, Leiste „Fertig“ oben, je Block ein „–“', (await bearb(page)) && await page.isVisible('#bb-bar') && (await page.$$('#v-gewicht .bb-x')).length === 5);   // seit v270 ohne Wochenleiste, seit v333 ohne Klappzeile „Einträge“ (Blatt hinter „Seit …“)
    /* Seine Wahl 1A (21.12., Audit Tafel 1): Das „–“ der Blöcke (seit v333 auch am Graphen, er steht im Kasten) ist 18 px groß, liegt im Seitenrand links oben, ragt höchstens 4 px in den Block
       (bis v322 22 px und bis 16 px hinein, über Buchstaben; an „Plan“ rechts) und ist rundum 44 px breit treffbar */
    gleich('„–“ klein im Seitenrand links oben, verdeckt nichts, 44 px treffbar', await page.$$eval('#v-gewicht > .blk > .bb-x', l => [...new Set(l.map(b => {
      const r = b.getBoundingClientRect(), k = b.parentElement.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      return [Math.round(r.width), r.left >= 0, r.right <= k.left + 4.5, [[-11, 0], [30, 0], [0, -20], [0, 20]].every(d => document.elementFromPoint(x + d[0], y + d[1]) === b)].join();
    }))]), ['18,true,true,true']);
    gleich('gezogen: Zeitraum unter den Graphen, gespeichert', [await reihe(page, '#v-gewicht'), (await gespeichert(page)).E.lay], [['section-hero', 'div-a-graph', 'div-a-range', 'div-card-a-liste', 'w-add'], { gewicht: { o: ['section-hero', 'div-a-graph', 'div-a-range', 'div-card-a-liste', 'w-add'], h: [] } }]);
    await page.click('#v-gewicht .blk[data-blk="w-add"]', { force: true }); await page.waitForTimeout(250);
    p.ok('im Bearbeiten öffnet ein Tipp auf eine Karte nichts', !(await page.$('dialog[open]')));
    await page.click('#v-gewicht .blk[data-blk="w-add"] .bb-x'); await page.waitForTimeout(400);
    gleich('„–“ blendet aus, unten „Ausgeblendet“ mit „+ Eintragen“ und „Ursprüngliche Anordnung“', [(await reihe(page, '#v-gewicht')).filter(k => /weg/.test(k)), await page.$$eval('#v-gewicht .bb-weg button', l => l.map(b => b.textContent.trim())), (await gespeichert(page)).E.lay.gewicht.h],
      [['w-add(weg)'], ['Eintragen', 'Ursprüngliche Anordnung'], ['w-add']]);
    await page.click('#bb-fertig'); await page.waitForTimeout(200);
    p.ok('„Fertig“: kein „–“ mehr, Ausgeblendetes bleibt weg', !(await bearb(page)) && !(await page.$('.bb-x, .bb-weg')) && !(await page.isVisible('#v-gewicht .blk[data-blk="w-add"]')));
    await page.click('#v-gewicht .w-hero'); await page.click('.tab[data-view="training"]'); ohneT = await reihe(page, '#v-training'); await page.click('.tab[data-view="gewicht"]'); await page.waitForTimeout(200);
    gleich('neu gezeichnet: Reihenfolge und Ausgeblendetes bleiben', await reihe(page, '#v-gewicht'), ['section-hero', 'div-a-graph', 'div-a-range', 'div-card-a-liste', 'w-add(weg)']);
    await drueck(page, '#v-gewicht .w-hero', 650, 0);
    await page.click('#v-gewicht .bb-weg [data-bb="zeig"]'); await page.waitForTimeout(300);
    p.ok('„+“ holt zurück', await page.isVisible('#v-gewicht .blk[data-blk="w-add"]') && (await gespeichert(page)).E.lay.gewicht.h.length === 0);
    await page.click('#v-gewicht .bb-weg [data-bb="std"]'); await page.waitForTimeout(300);
    gleich('„Ursprüngliche Anordnung“: wie zu Beginn, nichts mehr gespeichert', [await reihe(page, '#v-gewicht'), (await gespeichert(page)).E.lay || null], [vorher, null]);
    for (const k of ['section-hero', 'div-a-range', 'div-a-graph', 'w-add']) { await page.click('#v-gewicht .blk[data-blk="' + k + '"] .bb-x'); await page.waitForTimeout(260); }
    await page.click('#v-gewicht .blk[data-blk="div-card-a-liste"] .bb-x'); await page.waitForTimeout(300);
    p.ok('der letzte sichtbare Block lässt sich nicht ausblenden (sonst käme nichts zurück)', await page.isVisible('#v-gewicht .blk[data-blk="div-card-a-liste"]') && (await gespeichert(page)).E.lay.gewicht.h.length === 4);
    await page.click('#v-gewicht .bb-weg [data-bb="std"]'); await page.waitForTimeout(300);
    await page.click('.tab[data-view="training"]'); await page.waitForTimeout(150);
    p.ok('Wechsel des Bereichs beendet das Bearbeiten', !(await bearb(page)) && (await page.$$('.bb-x')).length === 0);
    await page.click('.tab[data-view="gewicht"]'); await page.click('#v-gewicht .blk[data-blk="w-add"]'); await page.waitForTimeout(250);
    p.ok('danach öffnet ein Tipp wieder das Blatt', !!(await page.$('dialog[open]')));
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 2. Gespeicherte Anordnung beim Öffnen; ein Block, den es beim Speichern noch nicht gab, bleibt an seinem Platz; Unsinn fällt weg */
  {
    const d = beispiel(); d.E = Object.assign({}, d.E, { lay: { gewicht: { o: ['div-a-graph', 'woche', 'section-hero', 'div-a-range', 'div-card-a-liste', 'div-a-graph', 'X!'], h: ['div-card-a-liste', 'nichts'] }, mars: { o: ['a'] }, finanzen: 5 } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: d });
    await bereich(page, 'gewicht');
    gleich('Graph oben, „Eintragen“ (nicht gespeichert) an seinem Platz nach der Liste, Liste weg', await reihe(page, '#v-gewicht'), ['div-a-graph', 'section-hero', 'div-a-range', 'div-card-a-liste(weg)', 'w-add']);
    gleich('normE: nur bekannte Seiten, gültige Schlüssel, ohne Doppelte', (await gespeichert(page)).E.lay, { gewicht: { o: ['div-a-graph', 'woche', 'section-hero', 'div-a-range', 'div-card-a-liste'], h: ['div-card-a-liste', 'nichts'] } });
    await bereich(page, 'training');   // bis zum Ausbau (19.12.) an den Finanzen geprüft
    p.ok('Gym ohne Anordnung: unverändert (dieselben Blöcke in derselben Reihenfolge wie ohne jede gespeicherte Anordnung, keiner ausgeblendet)', ohneT.length > 1 && !ohneT.some(k => /weg/.test(k)) && JSON.stringify(await reihe(page, '#v-training')) === JSON.stringify(ohneT), JSON.stringify([ohneT, await reihe(page, '#v-training')]));
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 2b. Cardio (großer Umbau 25.12.): Karte „Diese Woche“, Läufe und „Alle Läufe und Bestzeiten“ sind je ein Block mit lesbarem Namen. Eine gespeicherte Anordnung der alten Seite (Graph ausgeblendet,
         Listen zuerst) blendet auf der neuen nichts aus und bringt nichts durcheinander; Ausblenden und Zurückholen gehen wie überall, im Bearbeiten öffnet ein Tipp auf eine Laufkarte nichts */
  {
    const d = beispiel(); d.E = Object.assign({}, d.E, { lay: { cardio: { o: ['div-folds', 'section-hero', 'woche', 'div-card-chart', 'div-figs'], h: ['div-card-chart', 'section-hero'] } } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: d }), v = '#v-training';
    await cardio(page); const grund = ['t-ceb', 'c-laeufe', 'c-mehr', 'tp-ein'];   // tp-ein: Weg zum Trainingsplan
    gleich('Cardio mit einer Anordnung der alten Seite: vier Blöcke in der Grundform, keiner ausgeblendet', await reihe(page, v), grund);
    await drueck(page, v + ' .c-wo', 650, 0); gleich('… Bearbeiten: je Block ein „–“ mit lesbarem Namen', [await bearb(page), await page.$$eval(v + ' .bb-x', l => l.map(b => b.getAttribute('aria-label')))], [true, ['Diese Woche ausblenden', 'Läufe ausblenden', 'Alle Läufe und Bestzeiten ausblenden', 'Trainingsplan ausblenden']]);
    await page.click(v + ' .c-lk', { force: true }); await page.waitForTimeout(250); p.ok('… im Bearbeiten öffnet ein Tipp auf eine Laufkarte nichts', !(await page.$('dialog[open]')));
    await page.click(v + ' .blk[data-blk="t-ceb"] > .bb-x'); await page.waitForTimeout(400);
    gleich('… „–“ an der Woche: weg und gespeichert, unten steht „Diese Woche“ zum Zurückholen', [await reihe(page, v), (await gespeichert(page)).E.lay.cardio.h.includes('t-ceb'), (await page.$$eval(v + ' .bb-weg [data-bb="zeig"]', l => l.map(b => b.textContent.trim())))], [['t-ceb(weg)', 'c-laeufe', 'c-mehr', 'tp-ein'], true, ['Diese Woche']]);
    await page.click(v + ' .bb-weg [data-bb="zeig"]'); await page.waitForTimeout(300); await page.click('#bb-fertig'); await page.waitForTimeout(200);
    await page.click(v + ' [data-t="cfi"][data-v="l"]'); await page.waitForTimeout(100); gleich('… zurückgeholt; nach dem nächsten Zeichnen (Filter) dieselbe Reihenfolge', await reihe(page, v), grund);
    gleich('keine Fehler', fehler, []); await browser.close();
  }

  /* 3. Heute: die Karten der Übersicht teilen Reihenfolge und Ausblenden mit den Einstellungen (E.ovReihe, E.aus). Seit dem Ausbau von Planer und Finanzen (19.12.) gibt es
        Pflichten und die Ansicht „Woche“ nicht mehr; ohne Health ist die Übersicht der einzige Block (mit Health siehe 3b). */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: beispiel() });
    await bereich(page, 'heute');
    const ov = () => page.$$eval('#v-heute .ovs > .hk', l => l.map(b => b.dataset.blk));   // seit 18.12. Kacheln Erholung, Schlaf, Gewicht, Training (hier ohne Nächte: Gewicht, Training)
    gleich('Kacheln der Übersicht als Blöcke', await ov(), ['ov-gewicht', 'ov-training']);
    await drueck(page, '#v-heute .hk-gewicht', 650, 0);
    await page.click('#v-heute .hk-gewicht .bb-x'); await page.waitForTimeout(400);
    gleich('„–“ an Gewicht: E.aus, Kachel weg, „+ Gewicht“ unten', [await ov(), (await gespeichert(page)).E.aus, await page.$$eval('#v-heute .bb-weg [data-bb="zeig"]', l => l.map(b => b.textContent.trim()))], [['ov-training'], { gewicht: 1 }, ['Gewicht']]);
    p.ok('noch im Bearbeiten nach dem Neuzeichnen', (await bearb(page)) && (await page.$$('#v-heute .hk .bb-x')).length === 1);
    await page.click('#v-heute .bb-weg [data-bb="zeig"]'); await page.waitForTimeout(300);
    gleich('„+“ holt sie zurück', [await ov(), (await gespeichert(page)).E.aus], [['ov-gewicht', 'ov-training'], {}]);
    const hoch = await page.evaluate(() => document.querySelector('#v-heute .hk-gewicht').getBoundingClientRect().top - document.querySelector('#v-heute .hk-training').getBoundingClientRect().top - 12);   // im Bearbeiten stehen die Kacheln untereinander
    await drueck(page, '#v-heute .hk-training', 250, hoch);
    gleich('Training vor Gewicht gezogen: E.ovReihe', [await ov(), ((await gespeichert(page)).E.ovReihe || []).slice(0, 2)], [['ov-training', 'ov-gewicht'], ['training', 'gewicht']]);
    p.ok('Hinweis zur Sicherung bleibt fest (kein Block, kein „–“)', await page.evaluate(() => { const r = document.querySelector('#v-heute .reminds'); return !r || (!r.classList.contains('blk') && !r.querySelector('.bb-x')); }));
    p.ok('die ganze Übersicht zählt beim Speichern mit (Prüfung v257)', (L => !L || !L.heute || L.heute.o.indexOf('div-ovs') >= 0)((await gespeichert(page)).E.lay));
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 3b. Heute mit Health (20.12., Ersatz für „Pflichten unter die Übersicht ziehen“ aus der Zeit vor dem Ausbau): Die Bögen oben und die Vitalwerte sind eigene Blöcke.
         Seit Bausitzung 2 (seine Wahl 6B) stehen Gewicht und Training im Raster der Vitalwerte; eine eigene Übersicht (div-ovs) gibt es dann nicht mehr.
         Bögen unter die Vitalwerte ziehen: gespeichert in E.lay.heute, bleibt nach Wechsel und Neuladen, „Ursprüngliche Anordnung“ stellt zurück.
         Blöcke aus Überschrift und Inhalt haben display:contents (keine eigene Höhe): Sie zählen als sichtbar, wenn sie nicht ausgeblendet sind. */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: mitNaechten(beispiel()), hoehe: 1200 });
    await bereich(page, 'heute');
    const zu = () => page.$$eval('#v-heute > .blk', l => l.filter(b => !b.hidden && (b.getBoundingClientRect().height > 0 || getComputedStyle(b).display === 'contents')).map(b => b.dataset.blk));   // alle sichtbaren Blöcke (Prüfer Bausitzung 2: nicht nur zwei)
    gleich('Heute: Bögen oben, Vitalwerte darunter (sichtbare Blöcke)', await zu(), ['div-tr', 'sec-h-stress', 'sec-h-erh', 'hk-zwei']);
    p.ok('Gewicht und Training im Raster der Vitalwerte, keine eigene Übersicht', await page.evaluate(() => !document.querySelector('#v-heute .ovs') && !!document.querySelector('#v-heute .vw .gw-raster .hk-gewicht')));
    const tief = await page.evaluate(() => { const o = document.querySelector('#v-heute .vw').getBoundingClientRect(), t = document.querySelector('#v-heute .tr').getBoundingClientRect(); return o.bottom - t.top - 10; });
    await drueck(page, '#v-heute .tr', 650, tief);
    await page.click('#bb-fertig'); await page.waitForTimeout(200);
    const L = (await gespeichert(page)).E.lay;
    p.ok('Bögen unter die Vitalwerte gezogen: gespeichert', !!(L && L.heute) && L.heute.o.indexOf('div-tr') > L.heute.o.indexOf('sec-h-erh'), JSON.stringify(L));
    await page.click('.tab[data-view="training"]'); await page.click('.tab[data-view="heute"]'); await page.waitForTimeout(150);
    gleich('… bleibt nach dem Wechsel des Bereichs', await zu(), ['sec-h-stress', 'sec-h-erh', 'hk-zwei', 'div-tr']);
    await page.reload(); await page.waitForTimeout(400); await bereich(page, 'heute');
    gleich('… und nach dem Neuladen', await zu(), ['sec-h-stress', 'sec-h-erh', 'hk-zwei', 'div-tr']);
    await drueck(page, '#v-heute .tr', 650, 0);
    await page.click('#v-heute .bb-weg [data-bb="std"]'); await page.waitForTimeout(300);
    await page.click('#bb-fertig'); await page.waitForTimeout(200);
    gleich('„Ursprüngliche Anordnung“: Bögen wieder oben', await zu(), ['div-tr', 'sec-h-stress', 'sec-h-erh', 'hk-zwei']);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 3c. Bausitzung 2 (Prüfer): Vitalwerte, Gewicht, Training und der Kopf der Seite Belastung haben ihre Form geändert, behalten aber ihre Schlüssel (sec-h-erh, ov-…, section-hero);
         eine gespeicherte Anordnung von früher gilt weiter. Am Stand ohne die Schlüssel rot. */
  {
    const d = mitNaechten(beispiel()); d.E = Object.assign({}, d.E, { lay: { heute: { o: [], h: ['sec-h-erh'] } } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: d, hoehe: 1200 });
    await bereich(page, 'heute');
    p.ok('alte Anordnung: ausgeblendete Vitalwerte (sec-h-erh) bleiben ausgeblendet', await page.evaluate(() => { const b = document.querySelector('#v-heute .blk[data-blk="sec-h-erh"]'); return !!b && b.hidden; }));
    await browser.close();
    const d2 = mitNaechten(beispiel()); d2.E = Object.assign({}, d2.E, { lay: { heute: { o: [], h: ['ov-gewicht'] } } });
    const z = await oeffnen({ uhr: MI, skript: huelle, daten: d2, hoehe: 1200 });
    await bereich(z.page, 'heute');
    p.ok('Stand v329: ausgeblendetes Gewicht (ov-gewicht in E.lay) zieht nach E.aus um und bleibt weg', await z.page.evaluate(() => !document.querySelector('#v-heute .hk-gewicht')));
    await drueck(z.page, '#v-heute .hk-training', 650, 0);
    await z.page.click('.bb-weg [data-bk="ov-gewicht"]'); await z.page.waitForTimeout(300);
    p.ok('„+“ holt Gewicht im Raster der Vitalwerte zurück', await z.page.evaluate(() => { const b = document.querySelector('#v-heute .vw .hk-gewicht'); return !!b && !b.hidden; }));
    await z.page.click('#v-heute .hk-gewicht .bb-x'); await z.page.waitForTimeout(400);
    gleich('„–“ im Raster: E.aus', (await gespeichert(z.page)).E.aus, { gewicht: 1 });
    await z.page.click('.bb-weg [data-bk="ov-gewicht"]'); await z.page.waitForTimeout(300);
    p.ok('… und wieder zurück', await z.page.evaluate(() => !!document.querySelector('#v-heute .vw .hk-gewicht')));
    await z.page.click('#v-heute .blk[data-blk="sec-h-erh"] > .bb-x'); await z.page.waitForTimeout(400);
    gleich('Vitalwerte weg: Gewicht und Training stehen für sich', await z.page.$$eval('#v-heute .ovs > .hk', l => l.map(b => b.dataset.blk)), ['ov-gewicht', 'ov-training']);
    gleich('keine Fehler', fehler.concat(z.fehler), []);
    await z.browser.close();
  }

  /* 4. Nacht: jede Zeile der Werte ist ein Block in ihrer Karte */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: mitNaechten(beispiel()) });
    await bereich(page, 'gewicht');
    const nw = () => page.$$eval('#v-gewicht .gw-raster > .gwk[data-g="kurve"]', l => l.map(b => b.dataset.blk + (b.hidden ? '(weg)' : '')));
    gleich('Zeilen als Blöcke (v298: die Kachel Ruhepuls zeigt nq und behält den Schlüssel nw-nh)', [await nw(), await page.$eval('#v-gewicht .gwk[data-g="kurve"][data-blk="nw-nh"]', b => b.dataset.v + ' ' + b.querySelector('b').textContent)], [['nw-nv', 'nw-no', 'nw-nh', 'nw-nt', 'nw-nr'], 'nq 49/min']);
    await drueck(page, '#v-gewicht .gwk[data-g="kurve"][data-v="nv"]', 650, 0);   // seit 18.12. stehen die Kacheln auf der Seite Erholung, ohne die große Schlafzahl
    await page.click('#v-gewicht .gwk[data-g="kurve"][data-v="no"] .bb-x'); await page.waitForTimeout(400);
    await page.click('#bb-fertig');
    gleich('SpO₂ ausgeblendet, gespeichert unter nacht', [await nw(), (await gespeichert(page)).E.lay.nacht.h], [['nw-nv', 'nw-no(weg)', 'nw-nh', 'nw-nt', 'nw-nr'], ['nw-no']]);
    await page.click('#v-gewicht [data-g="sub"][data-v="gewicht"]'); await page.waitForTimeout(150);
    gleich('Gewicht hat eine eigene Anordnung', (await reihe(page, '#v-gewicht')).some(k => /weg/.test(k)), false);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 4a. v331 (Audit v329, 9-1): Schlüssel, die eine Form überlebt haben: Kopf der Belastung (section-hero) und Kachel Schlafscore auf Erholung (nw-score). Eine alte Anordnung mit ihnen gilt weiter. */
  {
    const d = mitNaechten(beispiel()); for (const k in d.T.kp) Object.assign(d.T.kp[k], { rp: d.T.kp[k].rp || 52, ex: 30, sc: 9000, hh: d.T.kp[k].hh || Array.from({ length: 21 }, (_, j) => j === 20 ? 40 : j > 5 && j < 12 ? 60 : 0) });
    d.E = Object.assign({}, d.E, { lay: { belastung: { o: ['sec-div-gw-raster', 'section-hero'], h: [] }, nacht: { o: ['nw-score', 'nw-nv'], h: ['nw-score'] } } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: d });
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="belastung"]'); await page.waitForTimeout(200);
    const kopf = await page.evaluate(() => { const k = document.querySelector('#v-gewicht .bl-hero'), r = document.querySelector('#v-gewicht .blk[data-blk="sec-div-gw-raster"]'); return [k && k.dataset.blk, !!(k && r && r.compareDocumentPosition(k) & 4)]; });
    gleich('Kopf der Belastung heißt weiter section-hero, seine alte Stelle unter den Kacheln gilt', kopf, ['section-hero', true]);
    await page.click('#v-gewicht [data-g="sub"][data-v="erholung"]'); await page.waitForTimeout(200);
    gleich('Schlafscore auf Erholung heißt weiter nw-score, ausgeblendet bleibt er weg', await page.evaluate(() => { const b = document.querySelector('#v-gewicht .gwk[data-g="zuschlaf"]'); return b && [b.dataset.blk, b.hidden]; }), ['nw-score', true]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 4b. v298: Was er vor v298 an der Kachel Ruhepuls umgestellt oder ausgeblendet hat (Schlüssel nw-nh in E.lay), gilt für die Kachel mit dem neuen Wert weiter */
  {
    const d = mitNaechten(beispiel()); d.E = Object.assign({}, d.E, { lay: { nacht: { o: ['nw-nh', 'nw-nv', 'nw-no', 'nw-nt', 'nw-nr'], h: ['nw-nh'] } } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: d });
    await bereich(page, 'gewicht');
    gleich('alte Anordnung gilt weiter: Ruhepuls vorn und ausgeblendet', [await page.$$eval('#v-gewicht .gw-raster > .gwk[data-g="kurve"]', l => l.map(b => b.dataset.blk + (b.hidden ? '(weg)' : ''))), (await gespeichert(page)).E.lay.nacht], [['nw-nh(weg)', 'nw-nv', 'nw-no', 'nw-nt', 'nw-nr'], { o: ['nw-nh', 'nw-nv', 'nw-no', 'nw-nt', 'nw-nr'], h: ['nw-nh'] }]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* Audit 20./21.12. (T4-3): Die Anordnung der Seite Gesundheit → Belastung überlebt das Laden (normE kannte „belastung“ nicht: Ausgeblendetes und Reihenfolge waren nach dem
     nächsten Zeichnen wieder weg). Geprüft am gespeicherten Stand nach dem Laden. Gegenfall: ein unbekannter Name fällt weiter weg. */
  {
    const d = beispiel(); d.E = Object.assign({}, d.E, { lay: { belastung: { o: ['section-hero', 'sec-div-gw-raster', 'sec-div-card-st-card'], h: ['sec-div-card-st-card'] }, unsinn: { o: ['x'], h: [] } } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: d });
    const lay = (await gespeichert(page)).E.lay || {};
    p.ok('Seite anpassen: Anordnung der Seite Belastung bleibt beim Laden gespeichert', JSON.stringify(lay.belastung) === JSON.stringify({ o: ['section-hero', 'sec-div-gw-raster', 'sec-div-card-st-card'], h: ['sec-div-card-st-card'] }) && !('unsinn' in lay) && !fehler.length, JSON.stringify(lay));
    await browser.close();
  }
  p.ende();
});
