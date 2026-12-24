// Bedienung: Wege, die in der Nacht 23./24.12.2026 beim Benutzen auffielen (vier Durchgänge wie ein Nutzer), je mit Gegenfall. Feste Uhr: Donnerstag, 10.12.2026.
// Am Stand davor (ALT=<ordner mit index.html>) rot. NUR=gewicht,tag für einzelne Teile.
process.env.TZ = 'Europe/Berlin';
const { oeffnen, text: roh, bereich, gespeichert, blaetterZu, pruefer, lauf } = require('./lib');
const B = require('./beispiel');

const url = process.env.ALT ? 'file://' + require('path').resolve(process.env.ALT, 'index.html') : undefined;
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const klon = o => JSON.parse(JSON.stringify(o)), pad = n => String(n).padStart(2, '0');
const TK = '2026-12-10', um = (h, m) => new Date(2026, 11, 10, h, m || 0), vor = i => { const d = new Date(2026, 11, 10 - i, 12); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const text = async (page, sel) => (await roh(page, sel)).replace(/(\d)\s%/g, '$1%');
/* Beispieldaten samt nachgestellter iPhone-App; stress: Pulsmessungen von heute mitliefern */
const auf = async (aend, uhr = um(14, 55), o = {}) => { const d = klon(B.daten); if (aend) aend(d); const x = await oeffnen(Object.assign({ url, uhr, skript: huelle, daten: d }, o));
  if (!o.still) { await x.page.evaluate(N => { window.TrackHuelle.info({ app: '4.5', health: 'an' }); Object.keys(N).forEach(k => window.TrackHuelle.nacht(N[k])); }, o.ohneStress ? { [B.TK]: B.naechte[B.TK] } : B.naechte); await x.page.waitForTimeout(150); } return x; };
const seite = async (page, v, u) => { await blaetterZu(page); await bereich(page, v); if (u) await page.click('#v-' + v + ' .subtabs [data-v="' + u + '"]'); await page.waitForTimeout(100); };

lauf(async () => {
  const p = pruefer('Bedienung'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const nur = process.env.NUR ? process.env.NUR.split(',') : null, teile = [], teil = (n, f) => { if (!nur || nur.includes(n)) teile.push([n, f]); };

  /* ---------- Gewicht ---------- */
  const eintrag = async (page, k) => { await seite(page, 'gewicht', 'gewicht'); await page.click('#v-gewicht [data-w="liste"]'); await page.waitForTimeout(250); await page.click('#an-body [data-w="edit"][data-k="' + k + '"]'); await page.waitForTimeout(200); };
  const datum = (page, k) => page.evaluate(k => { const d = document.querySelector('#w-date'); d.value = k; d.dispatchEvent(new Event('change', { bubbles: true })); }, k);
  teil('gewicht', async () => {
    const { browser, page, fehler } = await auf(); const W0 = B.daten.W.entries, a = vor(6), b = vor(5), c = vor(12);
    await eintrag(page, a); await datum(page, b);
    gleich('Datum eines Eintrags ändern: Zahl und Titel bleiben, Löschen ist weg', [await page.$eval('#w-val', x => x.value), await text(page, '#ws-title'), await page.$eval('#w-del', x => x.hidden)], [String(W0[a]).replace('.', ',') + (Number.isInteger(W0[a]) ? ',0' : ''), 'Eintrag ändern', true]);
    await page.click('#w-save'); await page.waitForTimeout(250); let w = (await gespeichert(page)).W.entries;
    gleich('… gespeichert: verschoben, kein zweiter Eintrag', [w[a] == null, w[b], Object.keys(w).filter(k => w[k] != null).length], [true, W0[a], Object.keys(W0).length]);
    await page.reload(); await page.waitForTimeout(250); w = (await gespeichert(page)).W.entries; gleich('… auch nach dem Neuladen', [w[a] == null, w[b]], [true, W0[a]]);
    /* auf einen belegten Tag: ersetzt ihn, mit Rückgängig */
    await eintrag(page, b); await datum(page, c); await page.click('#w-save'); await page.waitForTimeout(250); w = (await gespeichert(page)).W.entries;
    gleich('Auf einen belegten Tag verschoben: ersetzt, Hinweis da', [w[c], w[b] == null, await page.$eval('#toast', x => !x.hidden)], [W0[a], true, true]);
    await page.click('#toast button'); await page.waitForTimeout(200); w = (await gespeichert(page)).W.entries; gleich('… Rückgängig bringt beide zurück', [w[c], w[b]], [W0[c], W0[a]]);
    /* Gegenfälle: nur die Zahl ändern; neuer Eintrag mit anderem Datum */
    await eintrag(page, c); await page.fill('#w-val', '68,4'); await page.click('#w-save'); await page.waitForTimeout(250); w = (await gespeichert(page)).W.entries; gleich('Gegenfall: nur die Zahl ändern lässt den Tag', w[c], 68.4);
    await seite(page, 'gewicht', 'gewicht'); await page.evaluate(() => { const q = JSON.parse(localStorage.getItem('takt.v1')); q.W.entries['2026-12-10'] = null; localStorage.setItem('takt.v1', JSON.stringify(q)); }); await page.reload(); await page.waitForTimeout(250); await seite(page, 'gewicht', 'gewicht');
    await page.click('#v-gewicht [data-w="add"]'); await page.waitForTimeout(150); await page.fill('#w-val', '70,9'); await datum(page, vor(2)); await page.click('#w-save'); await page.waitForTimeout(200); w = (await gespeichert(page)).W.entries;
    gleich('Gegenfall: ein neuer Eintrag für vorgestern löscht nichts', [w[vor(2)], w[b]], [70.9, W0[a]]);
    /* Fehleingabe: Meldung und das Feld ist wieder aktiv */
    await page.click('#v-gewicht [data-w="add"]'); await page.waitForTimeout(150); await page.fill('#w-val', '5'); await page.click('#w-save'); gleich('Falsche Zahl: Meldung, und das Feld hat den Fokus', [await page.$eval('#w-err', x => !x.hidden), await page.evaluate(() => document.activeElement.id)], [true, 'w-val']);
    await page.fill('#w-val', ''); gleich('Ohne Zahl sind − und + gesperrt', await page.$eval('#w-inc', x => x.disabled), true); await page.fill('#w-val', '70'); gleich('… mit Zahl nicht', await page.$eval('#w-inc', x => x.disabled), false); await blaetterZu(page);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('zeitraum', async () => {
    const { browser, page, fehler } = await auf(); await seite(page, 'gewicht', 'gewicht'); await page.click('#v-gewicht [data-w="range"][data-r="90"]'); await page.waitForTimeout(100); await page.reload(); await page.waitForTimeout(250); await seite(page, 'gewicht', 'gewicht');
    const an = pg => pg.$eval('#v-gewicht [data-w="range"][aria-pressed="true"]', x => x.textContent); gleich('Zeitraum beim Gewicht bleibt nach dem Neustart', await an(page), '3 M');
    await page.click('#v-gewicht [data-w="range"][data-r="28"]'); gleich('… 4 W ist der Normalfall und steht nicht im Speicher', [await an(page), 'wzr' in (await gespeichert(page)).E], ['4 W', false]);
    gleich('keine Fehler', fehler, []); await browser.close();
    /* vier Monate nicht gewogen: der Verlauf steht trotzdem da, oben steht, wie alt die Zahl ist */
    const y = await auf(d => { const w = {}; for (let i = 120; i < 200; i += 10) w[vor(i)] = 80 - i / 100; d.W.entries = w; }); await seite(y.page, 'gewicht', 'gewicht');
    gleich('Lange nicht gewogen: Verlauf statt Leerzeile, oben „zuletzt vor 120 Tagen“', [!!(await y.page.$('#v-gewicht .w-graph svg')), await text(y.page, '#v-gewicht .w-hero .date'), await an(y.page)], [true, 'Gewicht · zuletzt vor 120 Tagen', '6 M']); await y.browser.close();
  });

  /* ---------- Der laufende Tag ---------- */
  teil('tag', async () => {
    const { browser, page, fehler } = await auf(d => { const x = d.T.kp[TK]; x.sc = 240; x.ka = 90; x.kb = 500; delete x.ex; for (let i = 1; i < 40; i++) { const y = d.T.kp[vor(i)]; y.ka = 600 + i % 5 * 20; y.kb = 1700; } }, um(8, 0)); await seite(page, 'gewicht', 'belastung');
    const wort = k => page.$eval('#v-gewicht .gwk[data-g="blw"][data-v="' + k + '"]', e => (e.querySelector('.gw-s') || {}).textContent || '');
    gleich('Morgens um acht: Schritte, Energie, Trainingsdauer ohne „unter normal“', [await wort('sc'), await wort('en'), await wort('ex')], ['', '', '']);
    await page.click('#v-gewicht .gwk[data-v="sc"]'); await page.waitForTimeout(250); const t = await text(page, '#an-body .figs'); gleich('Blatt Schritte: heute ist nicht der tiefste Tag', /Tiefster · 10\\. Dez/.test(t), false);
    gleich('keine Fehler', fehler, []); await browser.close();
    const y = await auf(d => { d.T.kp[TK].sc = 30000; }); await seite(y.page, 'gewicht', 'belastung'); gleich('Gegenfall: heute schon mehr als üblich steht da', await y.page.$eval('#v-gewicht .gwk[data-v="sc"] .gw-s', e => e.textContent), 'über normal'); await y.browser.close();
    /* Trainingstage je 60 min, heute 0: Schnitt je Tag mit Training bleibt 60 */
    const z = await auf(d => { for (const k in d.T.kp) delete d.T.kp[k].ex; for (let i = 2; i < 22; i += 2) d.T.kp[vor(i)].ex = 60; }); await seite(z.page, 'gewicht', 'belastung'); await z.page.click('#v-gewicht .gwk[data-v="ex"]'); await z.page.waitForTimeout(250);
    gleich('Blatt Trainingsdauer: Ø je Tag mit Training ohne die Null von heute', /Ø je Tag mit Training 60 min/.test(await text(z.page, '#an-body .hero .sub')), true); await z.browser.close();
    /* erster Tag: Hinweis und Abstand statt Kacheln direkt unter dem Schalter */
    const e = await auf(d => { d.T.kp = { [TK]: { ex: 20 } }; }); await seite(e.page, 'gewicht', 'belastung'); await e.page.click('#v-gewicht .gwk[data-v="ex"]'); await e.page.waitForTimeout(250);
    gleich('Blatt mit einem einzigen Wert: Hinweis steht dazwischen', /zu wenige Werte/.test(await text(e.page, '#an-body')), true); await e.browser.close();
    const l = await auf(null, um(14, 55), { ohneStress: true }); await seite(l.page, 'gewicht', 'belastung'); await l.page.evaluate(() => window.TrackHuelle.nacht({ tag: 'stress', hr: [], hv: [], hz: [], st: [] })); await l.page.waitForTimeout(150);
    gleich('Heute noch kein Puls: „Heute noch keine Messung“ statt ewig „wird geladen“', /Heute noch keine Messung/.test(await text(l.page, '#v-gewicht')) && !/wird geladen/.test(await text(l.page, '#v-gewicht')), true); await l.browser.close();
  });

  /* ---------- Nächte und Monate: zurück zu heute ---------- */
  teil('zurueck', async () => {
    const { browser, page, fehler } = await auf(); await seite(page, 'gewicht', 'nacht'); for (let i = 0; i < 4; i++) await page.click('#v-gewicht [data-g="prev"]'); const da = await text(page, '#v-gewicht .mnav b'); await page.click('#v-gewicht .mnav b'); await page.waitForTimeout(100);
    gleich('Tipp auf „Nacht zum …“ springt zur letzten Nacht', [/^Nacht zum/.test(da), await text(page, '#v-gewicht .mnav b')], [true, 'Letzte Nacht']);
    gleich('Gegenfall: bei der letzten Nacht ist der Titel kein Knopf', await page.$eval('#v-gewicht .mnav b', e => e.hasAttribute('role')), false);
    await seite(page, 'training', 'kraft'); if (await page.$('#v-training [data-t="mode"][data-v="month"]')) await page.click('#v-training [data-t="mode"][data-v="month"]'); for (let i = 0; i < 3; i++) await page.click('#v-training .mnav [data-m="prev"]'); const m = await text(page, '#v-training .mnav b'); await page.click('#v-training .mnav b'); await page.waitForTimeout(100);
    gleich('ebenso der Monat im Gym', [m, await text(page, '#v-training .mnav b')], ['September 2026', 'Dezember 2026']);
    await page.click('#v-training [data-t="mode"][data-v="year"]'); await page.click('#v-training .mnav [data-m="prev"]'); await page.click('#v-training .mnav b'); await page.waitForTimeout(100); gleich('… und das Jahr', await text(page, '#v-training .mnav b'), '2026');
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('gesundheit', async () => {
    const { browser, page, fehler } = await auf(); await seite(page, 'gewicht', 'alter'); await page.click('#v-gewicht .al-tp'); await page.waitForTimeout(200); gleich('Tipp auf Tempo erklärt es', await text(page, '#al-title'), 'Wie gerechnet');
    await seite(page, 'gewicht', 'nacht'); await page.click('#v-gewicht .gwk[data-v="bedarf"]'); await page.waitForTimeout(250); gleich('Schlafbedarf: der Deckel des Ausgleichs steht da', /ein Viertel der Schlafschuld, höchstens 1 Std/.test(await text(page, '#sl-body')), true);
    await blaetterZu(page); await page.click('#v-gewicht .gwk[data-v="pk"]'); await page.waitForTimeout(250); const s = await text(page, '#sl-body'); gleich('Kein Unterschied heißt „wie in den 4 Wochen davor“', [/wie in den 4 Wochen davor/.test(s), /±0 min zu/.test(s), /Am meisten Kern in einer Nacht/.test(s)], [true, false, true]);
    gleich('… Punkt beim Ablesen in der Farbe der Linie', await page.$eval('#sl-body svg.sl-svg', e => e.style.getPropertyValue('--sf')), 'var(--ph2)');
    gleich('keine Fehler', fehler, []); await browser.close();
    /* 23 Uhr, Schlafenszeit vorbei: nicht mehr „Heute um 21:02“; Gegenfall nachmittags */
    const tipp = async h => { const x = await auf(null, h); await seite(x.page, 'gewicht', 'nacht'); const t = await text(x.page, '#v-gewicht .sb-breit'); await x.browser.close(); return [/Heute um \d\d:\d\d einschlafen/.test(t), /Am besten jetzt schlafen/.test(t)]; };
    gleich('Schlafenszeit schon vorbei: „Am besten jetzt schlafen“', [await tipp(um(23, 30)), await tipp(um(15, 0))], [[false, true], [true, false]]);
    /* Die Nacht von heute fehlt: Vitalwerte sagen, von wann sie sind */
    const y = await auf(d => { delete d.T.kp[TK].na; delete d.T.kp[TK].nb; }, um(14, 55), { still: true }); await seite(y.page, 'heute'); gleich('Vitalwerte einer früheren Nacht tragen ihr Datum', /Vitalwerte\s*Nacht zum Mi\., 9\. Dez\./.test(await text(y.page, '#v-heute')), true); await y.browser.close();
    const z = await auf(); await seite(z.page, 'heute'); gleich('Gegenfall: bei der letzten Nacht nicht', /Vitalwerte\s*Nacht zum/.test(await text(z.page, '#v-heute')), false); await z.browser.close();
  });

  await Promise.all([0, 1, 2].map(async () => { while (teile.length) { const [n, f] = teile.shift(); try { await f(); } catch (e) { p.ok('Teil ' + n + ' läuft durch', false, String(e.message).split('\n')[0]); } } }));
  await p.ende(null, []);
});
