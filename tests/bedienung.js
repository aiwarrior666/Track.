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
    await page.click('#v-gewicht [data-w="range"][data-r="28"]'); gleich('… selbst gewählt gilt auch 4 W als Wahl (sonst weicht die App auf einen längeren Zeitraum aus)', [await an(page), (await gespeichert(page)).E.wzr], ['4 W', '28']);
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

  /* ---------- Cardio und Fortschritt ---------- */
  const lauf1 = (id, d, m, sek, a, x) => ({ [id]: Object.assign({ d, m, s: sek, hr: 140, a, k: 'out' }, x) });
  const cardio = async (page, art) => { await seite(page, 'training', 'cardio'); if (await page.$('#v-training [data-t="mode"][data-v="month"][aria-pressed="false"]')) await page.click('#v-training [data-t="mode"][data-v="month"]'); if (art) { await page.click('#v-training .c-art-w .pull-k'); await page.click('#v-training .c-art-w [data-t="art"][data-v="' + art + '"]'); await page.waitForTimeout(80); } };
  teil('ziel', async () => {
    const { browser, page, fehler } = await auf(d => { d.E.cZiel = 30; d.T.runs = Object.assign({}, lauf1('a', vor(1), 14000, 4700, 'z2'), lauf1('b', vor(3), 12000, 4000, 'll'), lauf1('c', vor(5), 7000, 2000, 'tp')); }); await cardio(page, 'z2');
    gleich('Ziel je Monat zählt alle Läufe (14 + 12 + 7 = 33 von 30 km)', (await text(page, '#v-training .soll-t')).trim(), 'Ziel 30 km · alle Läufe 33 km erreicht'.replace('km erreicht', 'kmerreicht').replace('kmerreicht', 'km erreicht')); gleich('keine Fehler', fehler, []); await browser.close();
    const y = await auf(d => { d.E.cZiel = 30; d.T.runs = lauf1('a', vor(1), 14000, 4700, 'z2'); }); await cardio(y.page, 'z2'); gleich('Gegenfall: nur diese Art gelaufen, dann ohne Zusatz', (await text(y.page, '#v-training .soll-t')).trim(), 'Ziel 30 km noch 16 km'); await y.browser.close();
  });
  const oeffneLauf = async (page, id) => { await cardio(page, 'z2'); await page.evaluate(() => { const f = document.querySelector('#v-training [data-fold="laeufe"]'); if (f.getAttribute('aria-expanded') !== 'true') f.click(); }); await page.waitForTimeout(250); await page.click('#v-training [data-t="lauf"][data-id="' + id + '"]'); await page.waitForTimeout(300); };
  teil('lauf', async () => {
    const { browser, page, fehler } = await auf(d => { d.T.runs.r0.h = 'AAAA-1'; }), vorher = B.daten.T.runs.r0, r = async () => (await gespeichert(page)).T.runs.r0;
    await oeffneLauf(page, 'r0'); await page.click('#an-body [data-t="edit"]'); await page.waitForTimeout(350);
    gleich('„Lauf ändern“ beginnt mit den Feldern, Tastatur bleibt zu', [await page.$eval('#t-km', e => Math.round(e.getBoundingClientRect().top - e.closest('dialog').getBoundingClientRect().top) < 160), await page.evaluate(() => document.activeElement.id)], [true, 'tsheet'].map((v, i) => i ? v : v));
    await page.fill('#t-hr', '150'); await page.click('#t-save'); await page.waitForTimeout(350); let n = await r();
    gleich('Puls berichtigt: Karte, Kurven, Abschnitte und Bestzeiten bleiben, der Lauf gilt als von Hand geändert', [n.hr, !!n.rt, !!n.ku, !!n.km, n.be && n.be[5000], n.h == null, n.hq], [150, true, true, true, vorher.be[5000], true, 'h']);
    gleich('… danach steht wieder die Seite des Laufs da', [await page.$eval('#ansheet', e => e.open), /150/.test(await text(page, '#an-body .l-klein'))], [true, true]);
    await page.click('#an-body [data-t="edit"]'); await page.waitForTimeout(350); await page.evaluate(k => { const x = document.querySelector('#t-date'); x.value = k; }, vor(1)); await page.click('#t-save'); await page.waitForTimeout(350); n = await r();
    gleich('Tag berichtigt: Karte bleibt, die alten Uhrzeiten gehen', [n.d, !!n.rt, n.t0 == null], [vor(1), true, true]);
    await page.click('#an-body [data-t="edit"]'); await page.waitForTimeout(350); await page.fill('#t-km', '5,5'); await page.click('#t-save'); await page.waitForTimeout(350); n = await r();
    gleich('Andere Strecke: Karte und Kurven passen nicht mehr, der Hinweis sagt es', [n.m, n.rt == null, await page.$eval('#toast', e => !e.hidden && e.firstElementChild.textContent)], [5500, true, 'Karte und Kurven entfernt']);
    await page.click('#toast button'); await page.waitForTimeout(250); n = await r(); gleich('… Rückgängig holt alles zurück', [n.m, !!n.rt], [vorher.m, true]);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('eingabe', async () => {
    const { browser, page, fehler } = await auf(); await cardio(page); const ein = async (km, min) => { await page.evaluate(() => document.querySelector('#v-training [data-fold="laeufe"]').getAttribute('aria-expanded') === 'true' || document.querySelector('#v-training [data-fold="laeufe"]').click()); await page.waitForTimeout(230); await page.click('#v-training [data-t="add"]'); await page.waitForTimeout(150); await page.fill('#t-km', km); await page.fill('#t-min', min); await page.click('#t-save'); await page.waitForTimeout(200); const f = await page.$eval('#t-err', e => e.hidden ? '' : e.textContent); await blaetterZu(page); return f; };
    const zahl = async () => { const l = (await gespeichert(page)).T.runs; return Object.keys(l).filter(k => l[k]).length; }, n0 = await zahl();
    gleich('52 km in 25 min: abgelehnt, nichts gespeichert', [/passen nicht zusammen: 0:29 \/km/.test(await ein('52', '25')), await zahl()], [true, n0]);
    gleich('0,52 km in 30 min ebenso', [/passen nicht zusammen/.test(await ein('0,52', '30')), await zahl()], [true, n0]);
    gleich('Gegenfall: 5,2 km in 25 min geht', [await ein('5,2', '25'), await zahl()], ['', n0 + 1]);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('fortschritt', async () => {
    /* Zone 2 wird besser (gleiche Zeit, Puls sinkt), danach vier Intervall-Läufe mit viel höherem Puls */
    const { browser, page, fehler } = await auf(d => { const r = d.T.runs = {}; for (let i = 0; i < 6; i++) r['z' + i] = { d: vor(70 - i * 8), m: 6000, s: 2100, hr: 150 - i * 2, a: 'z2', k: 'out' }; for (let i = 0; i < 4; i++) r['i' + i] = { d: vor(20 - i * 4), m: 6000, s: 2000, hr: 176 - i, a: 'is', k: 'out' };
      d.T.vo = { [vor(205)]: 48, [vor(200)]: 49 }; });
    await seite(page, 'training', 'fort'); const zeile = k => page.$eval('#v-training .f-z[data-v="' + k + '"]', e => { const r = e.getBoundingClientRect(), b = e.querySelector('b').getBoundingClientRect(); return [e.querySelector('small') ? e.querySelector('small').className : '', Math.round(r.right - b.right)]; });
    gleich('Laufeffizienz aus lockeren Läufen: besser, grün', (await zeile('eff'))[0], 'up');
    gleich('Wert ohne Kurve bleibt rechts in seiner Spalte', (await zeile('vo'))[1], (await zeile('eff'))[1]);
    await page.click('#v-training .f-z[data-v="vo"]'); await page.waitForTimeout(250); const t = await text(page, '#an-body');
    gleich('Keine Messung im Zeitraum: sagt es und nennt die letzte', [/zuletzt am 24\. Mai 2026/.test(t), /zu wenige Werte/.test(t), !!(await page.$('#an-body svg[role="img"]'))], [true, true, false]);
    await page.click('#an-body [data-t="fzr"][data-v="1j"]'); await page.waitForTimeout(150); gleich('… mit 1 J steht der Verlauf da', !!(await page.$('#an-body svg[role="img"]')), true);
    await page.reload(); await page.waitForTimeout(250); await seite(page, 'training', 'fort'); gleich('Zeitraum bleibt nach dem Neustart', await page.$eval('#v-training .f-zr [aria-pressed="true"]', e => e.textContent), '1 J');
    gleich('keine Fehler', fehler, []); await browser.close();
    /* nur harte Läufe: dann zählen sie */
    const y = await auf(d => { const r = d.T.runs = {}; for (let i = 0; i < 4; i++) r['i' + i] = { d: vor(20 - i * 4), m: 6000, s: 2000, hr: 176 - i, a: 'is', k: 'out' }; }); await seite(y.page, 'training', 'fort'); gleich('Gegenfall: nur Intervalle, dann stehen sie da', !!(await y.page.$('#v-training .f-z[data-v="eff"]')), true); await y.browser.close();
    /* zwei Messungen an zwei Tagen hintereinander: Datum bleibt im Kasten */
    const z = await auf(d => { d.T.vo = { [vor(1)]: 48, [TK]: 49 }; }); await seite(z.page, 'training', 'fort'); await z.page.click('#v-training .f-z[data-v="vo"]'); await z.page.waitForTimeout(250);
    gleich('Zwei Werte an zwei Tagen: beide Daten stehen im Kasten', await z.page.$eval('#an-body .w-graph svg', s => { const k = s.closest('.w-graph').getBoundingClientRect(); return [...s.querySelectorAll('text.g-ax[text-anchor]')].map(t => t.textContent).concat(String([...s.querySelectorAll('text')].every(t => t.getBoundingClientRect().right <= k.right + 1))); }), ['9. Dez', 'heute', 'true']); await z.browser.close();
  });
  teil('laeufe', async () => {
    const { browser, page, fehler } = await auf(d => { const r = d.T.runs; for (let i = 0; i < 6; i++) r['o' + i] = { d: vor(45 + i * 6), m: 7000, s: 2400 + i * 9, hr: 142, a: 'z2', k: 'out' }; r.hand = { d: vor(60), m: 5000, s: 1500, hr: 170, a: 'wk', k: 'out' }; }); await cardio(page, 'z2');
    const letzter = () => page.$eval('#v-training [data-n="Letzte Läufe"] svg[role="img"]', e => JSON.parse(e.dataset.pts).pop()[2].split(' · ')[0]), achse = () => page.$$eval('#v-training [data-n="Letzte Läufe"] svg[role="img"] .g-tick', l => l.length);
    gleich('„Letzte Läufe“: vier Daten mit Strichen wie die anderen Graphen', await achse(), 4);
    await page.click('#v-training .mnav [data-m="prev"]'); await page.waitForTimeout(100); gleich('… im November endet der Graph im November', /Nov\./.test(await letzter()), true);
    /* Pokal: 5 km in 25:00 von Hand sind schneller als 28:10 aus der Uhr */
    await page.click('#v-training .mnav b'); await page.waitForTimeout(100); await oeffneLauf(page, 'r0'); gleich('Bestleistung: kein Pokal, wenn ein Lauf von Hand schneller war', await page.$$eval('#an-body .a-liste .kv', l => l.filter(k => /5 km/.test(k.textContent) && k.querySelector('.pokal')).length), 0);
    /* Kalender: Tipp auf den Lauf öffnet seine Seite */
    await blaetterZu(page); await cardio(page, 'z2'); await page.click('#v-training .wk .wd[data-d="' + vor(2) + '"]'); await page.waitForTimeout(250); await page.click('#cs-day [data-c="run"]'); await page.waitForTimeout(250); gleich('Kalender: Tipp auf den Lauf zeigt seine Seite', await page.$eval('#ansheet', e => e.open && !!e.querySelector('.l-seite')), true); await blaetterZu(page);
    gleich('Menüs haben einen Namen', await page.$$eval('#v-training .c-art-z .pull-k', l => l.map(b => b.getAttribute('aria-label'))), ['Art: Zone 2', 'Nächster Lauf: offen']);
    /* Jahr 2025 -> Monat bleibt in 2025 */
    await page.click('#v-training [data-t="mode"][data-v="year"]'); await page.click('#v-training .mnav [data-m="prev"]'); await page.click('#v-training [data-t="mode"][data-v="month"]'); await page.waitForTimeout(100); gleich('Vom Jahr 2025 in den Monat: bleibt in 2025', await text(page, '#v-training .mnav b'), 'Dezember 2025');
    gleich('keine Fehler', fehler, []); await browser.close();
    const y = await auf(d => { d.T.runs = lauf1('q', vor(1), 6000, 2100, 'z2', { hr: null }); }); await oeffneLauf(y.page, 'q'); gleich('Lauf von Hand ohne Puls: kein leerer Fazit-Kasten', !!(await y.page.$('#an-body .l-fazit')), false); await y.browser.close();
    const e = await auf(null, um(14, 55), { breite: 320 }); await cardio(e.page, 'z2'); await e.page.click('#v-training [data-fold="cardioBest"]'); await e.page.waitForTimeout(250); gleich('Bestzeiten bei 320 px: nichts bricht mitten im Wert', await e.page.$$eval('#v-training .be-l .kv > span', l => l.every(x => x.getBoundingClientRect().height < 26)), true); await e.browser.close();
  });

  /* ---------- Gym ---------- */
  const gym = async page => { await seite(page, 'training', 'kraft'); }, K = async page => (await gespeichert(page)).K;
  const starten = async (page, name) => { await gym(page); await page.locator('#v-training .row', { hasText: name }).first().click(); await page.waitForTimeout(300); };
  const haken = async page => { await page.click('#l-items [data-la="done"]'); await page.waitForTimeout(500); };   // 500: der Schutz gegen den Doppeltipp ist vorbei
  const plan2 = d => { d.K.plans.p2.items.push({ id: 'e1', sets: 2 }); d.K.res = 0; };
  teil('nachtragen', async () => {
    const { browser, page, fehler } = await auf(plan2); await gym(page); const oben = () => text(page, '#v-training h2.sec'); const v0 = await oben();
    await page.click('#v-training .wk .wd[data-d="' + vor(1) + '"]'); await page.waitForTimeout(250); await page.click('#cs-day [data-c="add"]'); await page.waitForTimeout(250);
    gleich('Nachtragen: Wahl der Einheit, vorgewählt „Frei“, ohne Übungen', [await page.$$eval('#k-pl .chip', l => l.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))), await page.$$eval('#k-items .kx', l => l.length)], [['Beine', 'Oberkörper', 'Frei*'], 0]);
    await page.click('#k-pl [data-v="p1"]'); await page.waitForTimeout(80); const w = await page.$$eval('#k-items .kx', l => l.map(k => [k.querySelector('b').textContent, k.querySelectorAll('input[data-f="r"]').length, k.querySelector('input[data-f="r"]').value]));
    gleich('… Einheit gewählt: ihre Übungen mit den Sätzen vom letzten Mal', w, [['Bankdrücken', 3, '9'], ['Klimmzüge', 2, '10'], ['Schulterdrücken', 2, '9']]);
    await page.click('#k-pl [data-v="p2"]'); await page.waitForTimeout(80); gleich('… andere Einheit: unberührt vorbelegt wird ausgetauscht', await page.$$eval('#k-items .kx b', l => l.map(b => b.textContent)), ['Kniebeuge', 'Bankdrücken']);
    await page.fill('#k-w-0-0', '80'); await page.fill('#k-r-0-0', '8'); await page.click('#k-pl [data-v="p1"]'); await page.waitForTimeout(80); gleich('… nach einer Eingabe bleibt das Eingetragene stehen', await page.$$eval('#k-items .kx b', l => l.map(b => b.textContent)), ['Kniebeuge', 'Bankdrücken']);
    await page.click('#k-pl [data-v="p2"]'); await page.click('#k-save'); await page.waitForTimeout(350); await blaetterZu(page); let k = await K(page);
    gleich('… gespeichert mit Einheit', [k.meta[vor(1)].plan, Object.keys(k.log[vor(1)]).length], ['p2', 2]); await gym(page); const s = await text(page, '#v-training');
    gleich('… zählt in der Runde und steht als „Zuletzt“', [v0 !== await oben(), /Zuletzt Beine · gestern/.test(s)], [true, true]);
    /* nachträglich zuordnen und wieder lösen */
    await page.reload(); await page.waitForTimeout(250); await gym(page); await page.click('#v-training .wk .wd[data-d="' + vor(1) + '"]'); await page.waitForTimeout(250); await page.click('#cs-day [data-c="day"]'); await page.waitForTimeout(250); await page.click('#rs-edit'); await page.waitForTimeout(300);
    await page.click('#k-pl [data-v="p1"]'); gleich('Einheit ändern: Wahl einer anderen ändert keine Übung', await page.$$eval('#k-items .kx', l => l.length), 2); await page.click('#k-save'); await page.waitForTimeout(300); gleich('… gespeichert', (await K(page)).meta[vor(1)].plan, 'p1');
    gleich('keine Fehler', fehler, []); await browser.close();
    /* Gegenfall: ohne Plan keine Zeile; frei nachgetragen heißt „Zuletzt Training“ */
    const y = await auf(d => { d.K.plans = {}; }); await gym(y.page); await y.page.click('#v-training .wk .wd[data-d="' + vor(1) + '"]'); await y.page.waitForTimeout(250); await y.page.click('#cs-day [data-c="add"]'); await y.page.waitForTimeout(250); gleich('Gegenfall: ohne Plan keine Wahl der Einheit', await y.page.$eval('#k-pl-f', e => e.hidden), true); await y.browser.close();
  });
  teil('dropsatz', async () => {
    /* Der Plan von Beine setzt bei Bankdrücken einen Dropsatz. Ein Tag aus „Oberkörper“ (ohne) wird Beine zugeordnet: sein letzter Satz bleibt ein normaler */
    const { browser, page, fehler } = await auf(d => { plan2(d); d.K.plans.p2.items[1].dr = 1; d.K.drAlt = vor(100); }); await gym(page); await page.click('#v-training .wk .wd[data-d="' + vor(3) + '"]'); await page.waitForTimeout(250); await page.click('#cs-day [data-c="day"]'); await page.waitForTimeout(250); await page.click('#rs-edit'); await page.waitForTimeout(300);
    await page.click('#k-pl [data-v="p2"]'); await page.click('#k-save'); await page.waitForTimeout(300); const m = (await K(page)).meta[vor(3)]; gleich('Andere Einheit zugeordnet: Dropsätze des Tages bleiben, wie sie waren (keiner)', [m.plan, m.dr, m.dur], ['p2', [], 3600]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('zweimal', async () => {
    /* ohne frühere Trainings: beide Einheiten derselben Runde (mit einem früheren Oberkörper wäre die Runde nach Beine voll, und Oberkörper begänne eine neue: Teil „zweiunit“) */
    const { browser, page, fehler } = await auf(d => { plan2(d); d.K.log = {}; d.K.meta = {}; }); await starten(page, 'Beine'); await page.click('#l-items [data-la="num"][data-f="w"]'); await page.keyboard.type('60'); await page.keyboard.press('Enter'); await page.waitForTimeout(300); await page.click('#l-items [data-la="num"][data-f="r"]'); await page.keyboard.type('8'); await page.keyboard.press('Enter'); await page.waitForTimeout(100); await haken(page); await page.click('#lform button[type="submit"]'); await page.waitForTimeout(350); await blaetterZu(page);
    await starten(page, 'Oberkörper'); await page.click('#l-items [data-la="num"][data-f="w"]'); await page.keyboard.type('70'); await page.keyboard.press('Enter'); await page.waitForTimeout(300); await page.click('#l-items [data-la="num"][data-f="r"]'); await page.keyboard.type('9'); await page.keyboard.press('Enter'); await page.waitForTimeout(100); await haken(page); await page.click('#lform button[type="submit"]'); await page.waitForTimeout(350); await blaetterZu(page); const m = (await K(page)).meta[TK];
    gleich('Zwei Einheiten an einem Tag: der Tag heißt nach der letzten, die erste zählt mit', [m.plan, m.pl], ['p1', ['p2']]); await gym(page); gleich('… beide sind abgehakt', /2 von 2 Einheiten/.test(await text(page, '#v-training h2.sec')), true);
    await page.reload(); await page.waitForTimeout(250); gleich('… auch nach dem Neuladen', (await K(page)).meta[TK].pl, ['p2']); await page.evaluate(() => { window.TrackHuelle.info({ app: '4.5', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.__post = []; window.TrackHuelle.hochladen(); }); await page.waitForTimeout(150);
    gleich('… am Server stehen beide Namen', /"Oberkörper \+ Beine"/.test(await page.evaluate(() => window.__post.find(o => o.art === 'server').docs['track-gym'])), true); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('training', async () => {
    const { browser, page, fehler } = await auf(d => { plan2(d); d.K.plans.p1.items[0].su = 1; }); await starten(page, 'Oberkörper'); const sup = () => page.evaluate(() => JSON.parse(localStorage.getItem('takt.v1')).K.live.items.map(i => i.sets.filter(s => s.done).length));
    await page.click('#l-items [data-la="done"]'); await page.waitForTimeout(120); await page.click('#l-items [data-la="done"]'); await page.waitForTimeout(100); gleich('Doppeltipp auf den Haken im Supersatz: nur eine Übung abgehakt', await sup(), [1, 0, 0]);
    await page.waitForTimeout(500); await page.click('#l-items [data-la="done"]'); await page.waitForTimeout(100); gleich('Gegenfall: eine halbe Sekunde später zählt der nächste Haken', await sup(), [1, 1, 0]);
    /* Verwerfen bleibt nicht scharf */
    await page.click('#l-del'); const scharf = await text(page, '#l-del'); await page.click('#lx-tabs, #l-tabs .lx-tab >> nth=2'); await page.waitForTimeout(80); gleich('„Wirklich verwerfen?“ gilt nur bis zum nächsten anderen Tipp', [scharf, await text(page, '#l-del')], ['Wirklich verwerfen? Noch einmal tippen.', 'Training verwerfen']);
    /* Übung entfernen: Rückgängig, das Training bleibt offen */
    const n = async () => (await K(page)).live.items.length; await page.click('#l-items [data-la="menu"]'); await page.click('#l-items [data-la="rm"]'); await page.click('#l-items [data-la="rm"]'); await page.waitForTimeout(100); const weg = await n();
    await page.click('#toast button'); await page.waitForTimeout(350); gleich('Übung entfernt: Rückgängig holt sie zurück, das Training steht wieder da', [weg, await n(), await page.$eval('#lsheet', e => e.open)], [2, 3, true]);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('austauschen', async () => {
    const { browser, page, fehler } = await auf(plan2); await starten(page, 'Oberkörper'); await haken(page); await page.click('#l-items [data-la="menu"]'); gleich('Nach dem ersten Satz steht „Austauschen“ noch im Menü', !!(await page.$('#l-items [data-la="tausch"]')), true);
    await page.click('#l-items [data-la="tausch"]'); await page.waitForTimeout(300); await page.click('#uw-list [data-uw] >> nth=0'); await page.waitForTimeout(150); await page.click('#uw-heute'); await page.waitForTimeout(300);
    const l = (await K(page)).live.items; gleich('… der erledigte Satz bleibt bei der alten Übung, die neue bekommt die zwei offenen', [l.length, l[0].id, l[0].sets.length, l[0].sets[0].done, l[1].id !== 'e1', l[1].sets.length, l[1].sets.some(s => s.done)], [4, 'e1', 1, true, true, 2, false]);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('mitternacht', async () => {
    const bau = min => d => { plan2(d); d.K.log[TK] = { e1: [[70, 9]] }; const e = new Date(2026, 11, 11, 0, 2).getTime(); d.K.meta[TK] = { dur: 300, plan: 'p1', zt: [[e - 3e5, e]] }; }, fall = async uhr => { const x = await auf(bau(), uhr); await gym(x.page); await x.page.evaluate(k => document.querySelector('#v-training .wk .wd[data-d="' + k + '"]').click(), TK); await x.page.waitForTimeout(250); await x.page.click('#cs-day [data-c="day"]'); await x.page.waitForTimeout(250); const da = !!(await x.page.$('#rs-weiter')); let an = null; if (da) { await x.page.click('#rs-weiter'); await x.page.waitForTimeout(350); const L = (await K(x.page)).live; an = L && L.date; } await x.browser.close(); return [da, an, x.fehler.length]; };
    gleich('Nach Mitternacht aus Versehen beendet: „Weiter trainieren“ geht noch', await fall(new Date(2026, 11, 11, 0, 5)), [true, TK, 0]); gleich('Gegenfall: am nächsten Morgen nicht mehr', await fall(new Date(2026, 11, 11, 8, 0)), [false, null, 0]);
  });

  /* ---------- Heute und Einstellungen ---------- */
  const bogen = page => page.$$eval('#v-heute .tr-k', l => l.map(k => k.dataset.v + ' ' + k.querySelector('b').textContent.trim() + (k.querySelector('.tr-s') ? ' ' + k.querySelector('.tr-s').textContent : '')));
  const ohneNacht = d => { const x = d.T.kp[TK]; ['na', 'nb', 'nv', 'nq', 'nf', 'pw', 'pr', 'pk', 'pt', 'no', 'nr', 'nt', 'nh', 'wz', 'sl'].forEach(k => delete x[k]); };
  teil('heute', async () => {
    const fall = async uhr => { const x = await auf(ohneNacht, uhr, { ohneStress: true }); await seite(x.page, 'heute'); const r = [await bogen(x.page), (await text(x.page, '#v-heute')).split('Schlaf ').length - 1]; await x.browser.close(); return r; };
    const a = await fall(um(8, 0)), b = await fall(um(14, 55)), c = await fall(um(1, 0));
    gleich('Nacht von heute fehlt: kein Schlafscore von gestern, sondern „–“ und warum', [a[0].slice(1), b[0].slice(1)], [['erholung – noch nicht da', 'schlaf – noch nicht da'], ['erholung – keine Nacht', 'schlaf – keine Nacht']]);
    gleich('Nachts um eins gilt der Abend noch zu gestern: Schlafscore und Erholung stehen da', c[0].filter(t => /^(schlaf|erholung) \d+% /.test(t)).length, 2); gleich('Schlafdauer steht nur einmal da', a[1], 1);
    const y = await auf(); await seite(y.page, 'heute'); gleich('Gegenfall: mit der Nacht von heute alle drei Zahlen', (await bogen(y.page)).every(t => /\d+%/.test(t)), true);
    gleich('Kachel Schlaf hat einen lesbaren Namen', /^Schlaf \d:\d\d Std, normal, öffnen$/.test(await y.page.getAttribute('#v-heute .gwk[data-v="sl"]', 'aria-label')), true); await y.browser.close();
    /* laufendes Training: Abstand zu den Bögen */
    const z = await auf(d => { d.K.live = { plan: 'p1', start: um(14, 30).getTime(), last: null, date: TK, items: [{ id: 'e1', sets: [{ w: '70', r: '9', done: false }] }] }; }); await blaetterZu(z.page); await seite(z.page, 'heute'); gleich('Laufendes Training: 12 px bis zu den Bögen', await z.page.evaluate(() => Math.round(document.querySelector('#v-heute .tr').getBoundingClientRect().top - document.querySelector('#v-heute .rows').getBoundingClientRect().bottom)), 12); await z.browser.close();
  });
  const einst = async (page, v) => { await seite(page, 'heute'); await page.click('#gear'); await page.waitForTimeout(150); if (v) { await page.click('#es-body [data-h="seite"][data-v="' + v + '"]'); await page.waitForTimeout(250); } };
  teil('einstellungen', async () => {
    const { browser, page, fehler } = await auf(d => { d.E.lay = { heute: { o: [], h: ['div-tr'] } }; }); await einst(page, 'heute'); const schalter = () => page.$$eval('#es-body [data-h="ov"]', l => l.map(b => b.innerText.trim() + ' ' + b.getAttribute('aria-checked')));
    gleich('Bögen über „Seite anpassen“ weg: Schalter zeigen „aus“, „Schlaf“ heißt Schlafscore', await schalter(), ['Erholung false', 'Belastung false', 'Schlafscore false', 'Gewicht true', 'Training true']);
    await page.click('#es-body [data-h="ov"][data-v="erholung"]'); await page.waitForTimeout(350); gleich('… Einschalten holt die Bögen zurück', [(await schalter()).slice(0, 3), !!(await page.$('#v-heute .tr'))], [['Erholung true', 'Belastung true', 'Schlafscore true'], true]);
    await page.click('#es-body [data-h="ov"][data-v="schlaf"]'); await page.waitForTimeout(100); gleich('Gegenfall: ausschalten blendet nur diesen Bogen aus', (await bogen(page)).map(t => t.split(' ')[0]), ['belastung', 'erholung']);
    await page.click('#es-body [data-h="anpassen"]'); await page.waitForTimeout(350); gleich('„Seite anpassen“ aus den Einstellungen', await page.evaluate(() => document.body.classList.contains('bearb') && !document.querySelector('#esheet').open), true);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('geburtstag', async () => {
    const { browser, page, fehler } = await auf(); await seite(page, 'gewicht'); await page.click('#gear'); await page.waitForTimeout(200); const setz = v => page.evaluate(v => { const e = document.querySelector('#es-geb'); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, v), stand = async () => [(await gespeichert(page)).E.geb, await page.$eval('#es-geb', e => e.value)];
    const raus = () => page.evaluate(() => document.querySelector('#es-geb').dispatchEvent(new FocusEvent('focusout', { bubbles: true })));
    await setz('0001-05-17'); gleich('Beim Tippen steht kurz das Jahr 0001 da: nichts gelöscht, das Feld bleibt, kein Hinweis', [await stand(), await page.$eval('#toast', e => e.hidden)], [['1990-01-01', '0001-05-17'], true]);
    await setz('2027-01-01'); gleich('Geburtstag in der Zukunft: der alte bleibt gespeichert', await stand(), ['1990-01-01', '2027-01-01']); await raus(); gleich('… beim Verlassen steht er wieder da, mit Hinweis', [await stand(), await page.$eval('#toast', e => e.firstElementChild.textContent)], [['1990-01-01', '1990-01-01'], 'Das Datum liegt in der Zukunft']);
    await setz('1991-02-03'); gleich('Gegenfall: ein gültiger Tag gilt', await stand(), ['1991-02-03', '1991-02-03']); await setz(''); gleich('Gegenfall: leeres Feld löscht', (await stand())[0], undefined); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('sichern', async () => {
    const { browser, page, fehler } = await auf(null, um(14, 55), { skript: undefined, still: true }); await seite(page, 'heute'); const da = page.waitForEvent('download'); await page.click('#bk-due'); await da; await page.waitForTimeout(200);
    gleich('„Jetzt sichern“ auf Heute bestätigt', await page.$eval('#toast', e => !e.hidden && e.firstElementChild.textContent), 'Sicherung gespeichert'); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('einrichten', async () => {
    const leer = async plan => { const x = await oeffnen({ url, uhr: um(9), daten: { S: { routines: [], running: null }, LY: {}, E: {}, K: { ex: { a: { n: 'Kniebeuge' } }, log: {}, meta: {}, plans: plan ? { p: { n: 'Beine', items: [{ id: 'a', sets: 3 }] } } : {} } } }); const t = await text(x.page, '#v-heute .empty'); let an = null; if (plan) { await x.page.click('#v-heute [data-h="rat"]').catch(() => {}); await x.page.waitForTimeout(300); an = await x.page.$eval('#lsheet', e => e.open); } await x.browser.close(); return [t.split(' ').slice(0, 2).join(' '), an, x.fehler.length]; };
    gleich('Heute mit fertigem Plan, noch nie trainiert: „Alles bereit“ und Starten', await leer(true), ['Alles bereit', true, 0]); gleich('Gegenfall: leeres Gerät heißt willkommen', (await leer(false))[0], 'Willkommen Fortschritt');
  });

  teil('server', async () => {
    /* Kommt am Server nichts mehr an, steht es auf Heute (PLAN-SERVER.md: seit dem 21.12. fiel es niemandem auf) */
    const std = 36e5, fall = async (ls, info, lern) => { const x = await auf(null, um(14, 55), { still: true }); await x.page.evaluate(l => Object.keys(l).forEach(k => localStorage.setItem(k, l[k])), ls); await x.page.evaluate(([i, l]) => { window.TrackHuelle.info(Object.assign({ app: '4.5', health: 'an' }, i)); if (l) window.TrackHuelle.lernplan(l); }, [info, lern]); await x.page.waitForTimeout(150); await seite(x.page, 'heute');
      return Object.assign(x, { t: await x.page.$$eval('#v-heute [data-h="svhin"]', l => l.map(b => b.innerText.replace(/\s+/g, ' ').trim()).join()) }); };
    const an = { verbunden: true, status: 404 }, aus = { verbunden: false, status: 0 }, t = n => um(14, 55).getTime() - n * std;
    const a = await fall({ 'takt.svs': vor(3) }, { server: { t: t(74), s: 200 } }, aus); gleich('Schlüssel weg, war einmal verbunden: Hinweis auf Heute', a.t, 'Server nicht mehr verbunden Ansehen');
    await a.page.click('#v-heute [data-h="svhin"]'); await a.page.waitForTimeout(350); gleich('… Tipp öffnet die Seite Server, der Hinweis ist für heute weg', [await a.page.$eval('#es-lps', e => e.textContent), await a.page.$$eval('#v-heute [data-h="svhin"]', l => l.length)], ['Nicht verbunden', 0]); gleich('keine Fehler', a.fehler, []); await a.browser.close();
    const b = await fall({ 'takt.svs': vor(1), 'takt.svv': vor(2) }, { server: { t: t(74), s: 1 } }, an); gleich('Verbunden, aber seit drei Tagen kommt trotz neuer Versuche nichts an', b.t, 'Server: seit 3 Tagen nichts mehr Ansehen'); await b.browser.close();
    /* Zurück in der App, bevor die neue Auskunft da ist: Der Hinweis blitzt nicht auf */
    const c = await fall({ 'takt.svs': vor(3) }, { server: { t: t(74), s: 200 } }, an), dort = () => c.page.$$eval('#v-heute [data-h="svhin"]', l => l.length); await c.page.evaluate(k => { localStorage.setItem('takt.svs', k); document.dispatchEvent(new Event('visibilitychange')); }, vor(1)); await c.page.waitForTimeout(100); const vorher = await dort();
    await c.page.evaluate(x => window.TrackHuelle.info({ app: '4.5', health: 'an', server: { t: x, s: 200 } }), t(18)); await c.page.waitForTimeout(100); gleich('Zurück in der App, die alte Auskunft gilt noch: kein kurzer falscher Hinweis, danach auch nicht', [vorher, await dort()], [0, 0]); await c.browser.close();
    for (const [n, ls, i, l] of [['nie verbunden', {}, { server: { t: 0, s: 0 } }, aus], ['App drei Tage nicht geöffnet', { 'takt.svs': vor(3) }, { server: { t: t(74), s: 200 } }, an], ['nach drei Tagen Pause das erste Mal wieder geschickt', { 'takt.svs': TK, 'takt.svv': TK }, { server: { t: t(74), s: 200 } }, an], ['gestern hochgeladen', { 'takt.svs': TK }, { server: { t: t(20), s: 200 } }, an], ['eben erst verbunden', { 'takt.svs': TK }, { server: { t: 0, s: 0 } }, an]]) { const x = await fall(ls, i, l); gleich('Gegenfall: ' + n + ', kein Hinweis', [x.t, x.fehler], ['', []]); await x.browser.close(); }
  });
  /* ---------- Funde des Nutzer-Rundgangs (Nacht 23./24.12., zweite Runde) ---------- */
  teil('nachwiegen', async () => {
    const { browser, page, fehler } = await auf(d => { delete d.W.entries[vor(4)]; d.W.entries[TK] = 70.2; }); await seite(page, 'gewicht', 'gewicht'); const w = async () => { const e = (await gespeichert(page)).W.entries; return [e[TK], e[vor(4)]]; };
    const dat = k => page.evaluate(k => { const i = document.querySelector('#w-date'); i.value = k; i.dispatchEvent(new Event('change', { bubbles: true })); }, k);
    await page.click('#v-gewicht button.ghost.center[data-w="add"]'); await page.waitForTimeout(150); await dat(vor(4)); await page.fill('#w-val', '69,9'); await page.click('#w-save'); await page.waitForTimeout(300);
    gleich('Heutigen Eintrag geöffnet, anderes Datum und andere Zahl: zweiter Eintrag, der von heute bleibt', await w(), [70.2, 69.9]);
    await page.click('#v-gewicht button.ghost.center[data-w="add"]'); await page.waitForTimeout(150); await dat(vor(5)); await page.click('#w-save'); await page.waitForTimeout(300); gleich('Gegenfall: nur das Datum geändert verschiebt', [(await w())[0], (await gespeichert(page)).W.entries[vor(5)]], [undefined, 70.2].map(x => x === undefined ? null : x));
    gleich('… mit „Rückgängig“', await page.$eval('#toast', e => !e.hidden && e.firstElementChild.textContent), 'Eintrag verschoben'); await page.click('#toast button'); await page.waitForTimeout(200); gleich('… und wieder da', (await w())[0], 70.2);
    await page.click('#v-gewicht [data-w="liste"]'); await page.waitForTimeout(300); await page.click('#ansheet [data-w="nach"]'); await page.waitForTimeout(200); gleich('Liste: „Eintrag nachtragen“ schlägt den jüngsten Tag ohne Eintrag vor', [await page.$eval('#w-date', e => e.value) < TK, await text(page, '#ws-title')], [true, 'Gewicht eintragen']);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('berichtigt', async () => {
    const { browser, page, fehler } = await auf(d => { d.K.res = 0; }); await starten(page, 'Oberkörper'); const saetze = async () => (await K(page)).live.items[0].sets.map(s => s.w + (s.done ? '*' : ''));
    const zahl = async (f, v) => { await page.click('#l-items [data-la="num"][data-f="' + f + '"]'); await page.waitForTimeout(120); await page.keyboard.type(v); await page.keyboard.press('Enter'); await page.waitForTimeout(150); };
    await zahl('w', '700'); await haken(page); await page.click('#l-items .lt-r[data-s="0"]'); await page.waitForTimeout(80); await zahl('w', '70'); const b = await saetze(); gleich('Gewicht eines erledigten Satzes berichtigt: die offenen ziehen mit', [b[0], b.slice(1).every(x => parseFloat(x) <= 75)], ['70*', true]);
    await page.click('#l-items .lt-r.act [data-la="done"]'); await page.waitForTimeout(500); gleich('… Haken danach zurückgenommen: die falsche Zahl kommt nicht zurück', (await saetze()).every(x => parseFloat(x) <= 75), true); gleich('keine Fehler', fehler, []); await browser.close();
    /* Haken ohne Wiederholungen öffnet das Zahlenblatt; Übung ohne Verlauf nennt ihr Ziel */
    const y = await auf(d => { d.K.ex.neu = { n: 'Beinpresse neu' }; d.K.plans.p2.items = [{ id: 'neu', sets: 2 }]; }); await starten(y.page, 'Beine'); gleich('Übung ohne Verlauf: das Ziel steht da', /Ziel: 8–12 Wdh je Satz/.test(await text(y.page, '#l-items')), true);
    await y.page.click('#l-items [data-la="done"]'); await y.page.waitForTimeout(200); gleich('Haken ohne Wiederholungen: gleich das Zahlenblatt, nichts abgehakt', [await y.page.$eval('#zsheet', e => e.open), (await K(y.page)).live.items[0].sets[0].done], [true, false]); gleich('keine Fehler', y.fehler, []); await y.browser.close();
  });
  teil('hinweis', async () => {
    /* „Rückgängig“ überlebt das Blatt; Trainings behalten den Namen ihrer gelöschten Einheit */
    const { browser, page, fehler } = await auf(); await gym(page); await page.click('#v-training [data-k="ordnen"]'); await page.waitForTimeout(300); await page.evaluate(() => [...document.querySelectorAll('#osheet button')].find(b => /Oberkörper/.test(b.innerText)).click()); await page.waitForTimeout(300);
    await page.click('#p-del'); await page.click('#p-del'); await page.waitForTimeout(300); await blaetterZu(page); await page.waitForTimeout(1200); gleich('Einheit gelöscht, Blatt zu: „Rückgängig“ steht noch da', await page.$eval('#toast', e => !e.hidden && !e.closest('dialog') && e.getBoundingClientRect().height > 20), true);
    const k = await K(page); gleich('… die Trainings behalten den Namen', [Object.keys(k.meta).filter(d => k.meta[d].plan === 'p1' && k.meta[d].n === 'Oberkörper').length > 3, /Zuletzt Oberkörper/.test(await text(page, '#v-training'))], [true, true]);
    await page.click('#toast button'); await page.waitForTimeout(250); gleich('… Rückgängig holt sie zurück', !!(await K(page)).plans.p1, true);
    await page.click('#v-training .k-zul'); await page.waitForTimeout(350); gleich('Tipp auf „Zuletzt …“ öffnet den Rückblick', [await page.$eval('#rsheet', e => e.open), /^Oberkörper/.test(await text(page, '#rs-title'))], [true, true]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('vergessen', async () => {
    const { browser, page, fehler } = await auf(plan2); await starten(page, 'Oberkörper'); await page.click('#l-tabs .lx-tab >> nth=1'); await page.waitForTimeout(80); await page.click('#l-items [data-la="menu"]'); await page.click('#l-items [data-la="tausch"]'); await page.waitForTimeout(250); await page.click('#uw-list [data-uw] >> nth=0'); await page.waitForTimeout(120); await page.click('#uw-heute'); await page.waitForTimeout(250);
    const vorher = (await K(page)).live.items.map(i => i.id); await page.click('#l-tabs .lx-tab >> nth=0'); await page.waitForTimeout(80); await haken(page); await page.click('#lform button[type="submit"]'); await page.waitForTimeout(350); await blaetterZu(page);
    await gym(page); await page.locator('#v-training .row', { hasText: 'Oberkörper' }).first().click(); await page.waitForTimeout(350); gleich('Gleich nach dem Ende dieselbe Einheit getippt: Rückblick statt eines neuen Trainings', [await page.$eval('#rsheet', e => e.open), !!(await K(page)).live, !!(await page.$('#rs-weiter'))], [true, false, true]);
    await page.click('#rs-weiter'); await page.waitForTimeout(350); gleich('Weiter trainieren: die nur heute getauschte Übung steht an ihrer Stelle, die alte kommt nicht zurück', (await K(page)).live.items.map(i => i.id), vorher); gleich('keine Fehler', fehler, []); await browser.close();
    /* Gegenfall: vier Stunden später beginnt ein neues Training */
    const e = um(10, 0).getTime(), y = await auf(d => { plan2(d); d.K.log[TK] = { e1: [[70, 9]] }; d.K.meta[TK] = { dur: 3600, plan: 'p1', zt: [[e - 36e5, e]] }; }); await starten(y.page, 'Oberkörper'); gleich('Gegenfall: Stunden später beginnt ein neues Training', [!!(await K(y.page)).live, await y.page.$eval('#rsheet', x => x.open)], [true, false]); await y.browser.close();
  });
  teil('morgens', async () => {
    const ohne = d => { ohneNacht(d); ['hh', 'hx', 'bl', 'ex', 'sc'].forEach(k => delete d.T.kp[TK][k]); for (const id in d.T.runs) if (d.T.runs[id].d === TK) delete d.T.runs[id]; }, x = await auf(ohne, um(7, 10), { ohneStress: true }); await seite(x.page, 'heute'); gleich('Morgens vor der Antwort von Health: drei Bögen, Belastung zuerst', (await bogen(x.page)).map(t => t.split(' ')[0]), ['belastung', 'erholung', 'schlaf']); gleich('keine Fehler', x.fehler, []); await x.browser.close();
    const bed = async uhr => { const y = await auf(null, uhr); await seite(y.page, 'gewicht', 'nacht'); const t = await y.page.$eval('#v-gewicht .gwk[data-v="bedarf"] .gw-s', e => e.textContent).catch(() => ''); await y.browser.close(); return t; };
    gleich('Schlafbedarf spätabends: „jetzt schlafen“ statt einer vergangenen Uhrzeit; Gegenfall am Nachmittag die Uhrzeit', [await bed(um(22, 40)), /^einschlafen \d\d:\d\d$/.test(await bed(um(15, 0)))], ['jetzt schlafen', true]);
  });
  /* ---------- Funde der zwei Code-Prüfer (Nacht 23./24.12.) ---------- */
  const tagAendern = async (page, k) => { await gym(page); await page.evaluate(k => document.querySelector('#v-training .wk .wd[data-d="' + k + '"]').click(), k); await page.waitForTimeout(250); await page.click('#cs-day [data-c="day"]'); await page.waitForTimeout(250); await page.click('#rs-edit'); await page.waitForTimeout(300); };
  teil('zweiunit', async () => {
    const zwei = d => { plan2(d); d.K.log[vor(1)] = { e1: [[70, 9]], e3: [[90, 5]] }; d.K.meta[vor(1)] = { dur: 7200, plan: 'p1', pl: ['p2'] }; }; const m = async p => { const x = (await K(p)).meta[vor(1)]; return [x.plan, x.pl]; };
    const { browser, page, fehler } = await auf(zwei); await tagAendern(page, vor(1)); gleich('Tag mit zwei Einheiten: das Blatt nennt beide', await text(page, '#lbl-k-pl'), 'Einheit · auch Beine'); await page.click('#k-pl [data-v="p2"]'); await page.click('#k-save'); await page.waitForTimeout(300); gleich('Die andere der beiden gewählt: beide bleiben, nur der Name wechselt', await m(page), ['p2', ['p1']]);
    await blaetterZu(page); await tagAendern(page, vor(1)); await page.click('#k-pl [data-v=""]'); await page.click('#k-save'); await page.waitForTimeout(300); gleich('„Frei“ löst beide', await m(page), [null, undefined].map(x => x === undefined ? null : x)); gleich('keine Fehler', fehler, []); await browser.close();
    /* Runde: Di Oberkörper, Do erst Beine (voll), dann Oberkörper (neue Runde): wie an getrennten Tagen „1 von 2“ */
    const y = await auf(d => { plan2(d); const e = um(12, 0).getTime(); for (const k in d.K.meta) if (k > vor(4)) { delete d.K.meta[k]; delete d.K.log[k]; } d.K.log[vor(2)] = { e1: [[70, 9]] }; d.K.meta[vor(2)] = { dur: 3600, plan: 'p1' }; d.K.log[TK] = { e1: [[70, 9]], e3: [[90, 5]] }; d.K.meta[TK] = { dur: 7200, plan: 'p1', pl: ['p2'], zt: [[e - 9e6, e]] }; }); await gym(y.page); gleich('Runde: die zweite Einheit des Tages beginnt eine neue', /1 von 2 Einheiten/.test(await text(y.page, '#v-training h2.sec')), true); await y.browser.close();
    /* Tag mit eigenem Namen (Import) behält ihn */
    const z = await auf(d => { plan2(d); d.K.log[vor(2)] = { e2: [[0, 9]] }; d.K.meta[vor(2)] = { dur: 1800, plan: null, n: 'Push A' }; d.K.log[vor(1)] = { e3: [[90, 5]] }; d.K.meta[vor(1)] = { dur: 1800, plan: 'p2' }; }); await tagAendern(z.page, vor(1)); await z.page.evaluate(k => { const i = document.querySelector('#k-date'); i.value = k; i.dispatchEvent(new Event('change', { bubbles: true })); }, vor(2)); await z.page.click('#k-save'); await z.page.waitForTimeout(300); const q = (await K(z.page)).meta[vor(2)]; gleich('Einheit auf einen Tag mit eigenem Namen verschoben: der Name bleibt, sie zählt mit', [q.n, q.plan, q.pl], ['Push A', null, ['p2']]); await z.browser.close();
    /* „Frei“ nachgetragen: der vorbelegte Dropsatz bleibt einer */
    const f = await auf(d => { plan2(d); d.K.plans.p1.items[0].dr = 1; d.K.drAlt = vor(100); }); await gym(f.page); await f.page.click('#v-training .wk .wd[data-d="' + vor(1) + '"]'); await f.page.waitForTimeout(250); await f.page.click('#cs-day [data-c="add"]'); await f.page.waitForTimeout(250); await f.page.click('#k-pl [data-v="p1"]'); await f.page.waitForTimeout(80); const kn = await f.page.$$eval('#k-items .kx', l => l.length);
    await f.page.fill('#k-r-0-0', '10'); await f.page.click('#k-pl [data-v=""]'); await f.page.click('#k-save'); await f.page.waitForTimeout(300); const g = (await K(f.page)).meta[vor(1)]; gleich('Vorbelegt und dann „Frei“: der Dropsatz steht am Tag', [kn, g && g.plan, g && g.dr], [3, null, ['e1']]); gleich('keine Fehler', f.fehler, []); await f.browser.close();
  });
  teil('wach', async () => {
    const { browser, page, fehler } = await auf(plan2, um(14, 55), { skript: () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: () => 0 } } }; window.__w = 0; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__w++; return { released: false, addEventListener() {}, release() { window.__w--; this.released = true; return Promise.resolve(); } }; } } }); } });
    await starten(page, 'Oberkörper'); const an = await page.evaluate(() => window.__w); await page.click('#l-items [data-la="menu"]'); await page.click('#l-items [data-la="rm"]'); await page.click('#l-items [data-la="rm"]'); await page.waitForTimeout(100); await page.click('#toast button'); await page.waitForTimeout(500);
    gleich('Übung entfernt · Rückgängig: der Bildschirm bleibt weiter an', [an, await page.evaluate(() => window.__w)], [1, 1]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('kleines', async () => {
    const { browser, page, fehler } = await auf(d => { d.W.entries = { [vor(60)]: 71, [vor(45)]: 70.5, [vor(40)]: 70 }; }); const tit = () => text(page, '#v-training .mnav b');
    await seite(page, 'training', 'cardio'); for (let i = 0; i < 12; i++) await page.click('#v-training .mnav [data-m="prev"]'); const a = await tit(); await page.click('#v-training [data-t="mode"][data-v="month"]'); await page.waitForTimeout(80); gleich('Tipp auf das schon gewählte „Monat“ ändert nichts', [a, await tit()], ['Dezember 2025', 'Dezember 2025']);
    await seite(page, 'gewicht', 'gewicht'); const zr = () => page.$eval('#v-gewicht [data-w="range"][aria-pressed="true"]', b => b.textContent), v = await zr(); await page.click('#v-gewicht [data-w="range"][data-r="28"]'); await page.waitForTimeout(100); gleich('Gewicht ohne Wahl: der kleinste Zeitraum mit Werten; „4 W“ getippt gilt und sagt, dass dort zu wenig steht', [v, await zr(), /In diesem Zeitraum gibt es zu wenige Einträge/.test(await text(page, '#v-gewicht'))], ['3 M', '4 W', true]);
    gleich('keine Fehler', fehler, []); await browser.close();
    /* Morgen-Abfrage: nur berührt ist keine Antwort */
    const y = await auf(d => { d.E.mga = 1; delete d.T.mg; }, um(8, 0)); await y.page.waitForTimeout(900); if (await y.page.$('#mgsheet[open]')) { const f0 = await text(y.page, '#mg-f'), b = await y.page.$('#mg-body .mg-b'), r = await b.boundingBox(); await y.page.mouse.click(r.x + r.width * .55, r.y + r.height / 2); await y.page.click('#mg-close'); await y.page.waitForTimeout(300); await y.page.click('#v-heute [data-mg="auf"], #v-heute .tr-k[data-v="schlaf"]'); await y.page.waitForTimeout(300); gleich('Morgen-Abfrage: Regler nur berührt und geschlossen, die erste Frage steht wieder da', await text(y.page, '#mg-f'), f0); } else gleich('Morgen-Abfrage geht auf', false, true); await y.browser.close();
    /* Ausgeblendete Vitalwerte heißen auch mit Datum Vitalwerte */
    const z = await auf(d => { ohneNacht(d); d.E.lay = { heute: { o: [], h: ['sec-h-erh'] } }; }, um(8, 0), { ohneStress: true }); await seite(z.page, 'heute'); await z.page.click('#gear'); await z.page.waitForTimeout(200); await z.page.click('#es-body [data-h="seite"][data-v="heute"]'); await z.page.waitForTimeout(250); await z.page.click('#es-body [data-h="anpassen"]'); await z.page.waitForTimeout(400); gleich('Seite anpassen: das Ausgeblendete heißt „Vitalwerte“', /Vitalwerte/.test(await z.page.evaluate(() => document.body.innerText)) && !/Nacht zum/.test(await z.page.evaluate(() => [...document.querySelectorAll('#v-heute .bb-aus, #v-heute [data-bb], .bb-weg')].map(e => e.innerText).join(' '))), true); await z.browser.close();
  });
  /* ---------- Plan, Übungen, leichte Woche und Zahlen-Abgleich (Nacht 23./24.12., dritte Runde) ---------- */
  const planBlatt = async page => { await gym(page); await page.click('#v-training [data-k="ordnen"]'); await page.waitForTimeout(300); }, einhBlatt = async (page, n) => { await planBlatt(page); await page.evaluate(n => [...document.querySelectorAll('#osheet .o-go')].find(b => b.innerText.includes(n)).click(), n); await page.waitForTimeout(300); };
  teil('archiv', async () => {
    const { browser, page, fehler } = await auf(d => { d.K.plans.p8 = { n: 'Alt A', items: [{ id: 'e1', sets: 3 }], a: 1, o: 8 }; d.K.plans.p9 = { n: 'Alt B', items: [{ id: 'e3', sets: 3 }], a: 1, o: 9 }; }, undefined, { breite: 320 }); await planBlatt(page); await page.evaluate(() => [...document.querySelectorAll('#osheet button')].find(b => /^Archiv/.test(b.innerText.trim())).click()); await page.waitForTimeout(400);
    const hol = () => page.evaluate(() => { const b = [...document.querySelectorAll('#arsheet button')].find(b => /Zurückholen/.test(b.innerText)), r = b.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); t.closest('button').click(); return t.closest('button') === b; });
    const a = await hol(); await page.waitForTimeout(400); const b = await hol(); await page.waitForTimeout(400); const k = await K(page); gleich('Archiv: zweimal „Zurückholen“ hintereinander holt beide zurück, der Hinweis liegt nicht über der Zeile', [a, b, !!k.plans.p8.a, !!k.plans.p9.a], [true, true, false, false]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('planblatt', async () => {
    const { browser, page, fehler } = await auf(d => { d.K.plans.p1.items[0].su = 1; }); await planBlatt(page); await page.click('#osheet .sec-a'); await page.waitForTimeout(300); await page.fill('#p-name', 'Arme'); await page.press('#p-name', 'Enter'); await page.waitForTimeout(80); gleich('Neue Einheit: „Fertig“ auf der Tastatur meldet noch nichts', await page.$eval('#p-err', e => e.hidden), true);
    await page.click('#p-save, #pform button[type="submit"]'); await page.waitForTimeout(80); const m = await text(page, '#p-err'); await page.click('#pform [data-pa="add"]'); await page.waitForTimeout(250); await page.click('#uw-list [data-uw="ex"] >> nth=0'); await page.waitForTimeout(300); gleich('… die rote Meldung geht mit der ersten Übung weg', [m, await page.$eval('#p-err', e => e.hidden)], ['Füge mindestens eine Übung hinzu.', true]);
    await page.fill('#p-name', 'beine '); await page.click('#pform button[type="submit"]'); await page.waitForTimeout(100); gleich('Name doppelt: Meldung, nichts gespeichert', [await text(page, '#p-err'), Object.keys((await K(page)).plans).length], ['„beine“ gibt es schon in deinem Plan.', 2]); await page.fill('#p-name', 'Beine zwei'); await page.click('#pform button[type="submit"]'); await page.waitForTimeout(300); gleich('Gegenfall: anderer Name speichert', Object.keys((await K(page)).plans).length, 3); gleich('keine Fehler', fehler, []); await browser.close();
    /* Umordnen löst den Supersatz, wenn die Partnerin nicht mehr folgt; ziehen sich andere, bleibt er */
    const zieh = async (von, nach) => { const x = await auf(d => { d.K.plans.p1.items[0].su = 1; }); await einhBlatt(x.page, 'Oberkörper'); const g = await x.page.$$('#p-items .prow .griff'), a = await g[von].boundingBox(), b = await g[nach].boundingBox(); await x.page.mouse.move(a.x + 8, a.y + a.height / 2); await x.page.mouse.down(); await x.page.mouse.move(a.x + 8, a.y + a.height / 2 + (b.y > a.y ? 12 : -12), { steps: 3 }); await x.page.mouse.move(b.x + 8, b.y + b.height / 2 + (b.y > a.y ? 8 : -8), { steps: 8 }); await x.page.waitForTimeout(80); await x.page.mouse.up(); await x.page.waitForTimeout(350); await x.page.click('#pform button[type="submit"]'); await x.page.waitForTimeout(300); const l = (await K(x.page)).plans.p1.items; await x.browser.close(); return l.map(i => i.id + (i.su ? '+' : '')); };
    const vorher = B.daten.K.plans.p1.items.map(i => i.id); gleich('Dritte Übung zwischen das Paar gezogen: Supersatz gelöst statt neu verkuppelt', await zieh(2, 1), [vorher[0], vorher[2], vorher[1]]);
  });
  teil('uebungwahl', async () => {
    const { browser, page, fehler } = await auf(); await einhBlatt(page, 'Oberkörper'); await page.click('#pform [data-pa="add"]'); await page.waitForTimeout(250); await page.click('#uw-f [data-uw="mus"] >> nth=1'); await page.waitForTimeout(100); const mus = await text(page, '#uw-f [aria-pressed="true"]'); await page.fill('#uw-q', 'kniebeug'); await page.waitForTimeout(150);
    gleich('Filter verdeckt die Treffer: es steht da, wie viele es ohne ihn sind', /Mit diesem Filter nichts gefunden\. Ohne Filter \d+/.test(await text(page, '#uw-list')), true); await page.click('#uw-list [data-uw="ohnef"]'); await page.waitForTimeout(150); gleich('… Tipp darauf zeigt sie', [mus.length > 0, /Kniebeuge/.test(await text(page, '#uw-list')), await text(page, '#uw-f [aria-pressed="true"]')], [true, true, 'Alle']);
    const such = async q => { await page.fill('#uw-q', q); await page.waitForTimeout(120); return page.$$eval('#uw-list [data-uw="kat"] .l > span, #uw-list [data-uw="ex"] .l > span', l => l.slice(0, 2).map(e => e.textContent)); };
    gleich('Übliche Wörter finden etwas: Beinstrecker, Überzüge; „T-Bar“ zeigt T-Bar zuerst', [/Beinstreck/.test((await such('beinstrecker')).join()), (await such('überzüge')).length > 0, /T-Bar/.test((await such('t-bar'))[0])], [true, true, true]); gleich('Gegenfall: Unsinn findet weiter nichts', [(await such('xyzabc')).length, /Nichts gefunden/.test(await text(page, '#uw-list'))], [0, true]); gleich('keine Fehler', fehler, []); await browser.close();
    const y = await auf(d => { d.K.plans.p2.items.push({ id: 'e1', sets: 2 }); }); await planBlatt(y.page); await y.page.evaluate(() => [...document.querySelectorAll('#osheet .exz')].find(b => /Bankdrücken/.test(b.innerText)).click()); await y.page.waitForTimeout(300); await y.page.click('#xs-mehr'); await y.page.waitForTimeout(300); await y.page.click('#ub-del'); gleich('Übung löschen nennt die Einheiten im Plan', /Sie steht im Plan \(Beine, Oberkörper\)/.test(await text(y.page, '#ub-err')), true); await y.page.click('#ub-title, #ubsheet h2'); gleich('… und ist nach jedem anderen Tipp entschärft', [await text(y.page, '#ub-del'), await y.page.$eval('#ub-err', e => e.hidden)], ['Übung löschen', true]); await y.browser.close();
  });
  teil('generator', async () => {
    const { browser, page, fehler } = await auf(); await planBlatt(page); await page.evaluate(() => [...document.querySelectorAll('#osheet button')].find(b => /Plan erstellen/.test(b.innerText)).click()); await page.waitForTimeout(350); gleich('Ort heißt nach dem, was der Plan benutzt', /Körper und Band/.test(await text(page, '#g-body')) && !/Nur Körper/.test(await text(page, '#g-body')), true);
    await page.click('#g-los'); await page.waitForTimeout(400); const erste = () => page.$eval('#g-body [data-gv="0-0"] .l > span', e => e.textContent), a = await erste(); await page.click('#g-body [data-gv="0-0"]'); await page.waitForTimeout(300); await page.click('#uw-list [data-uw="kat"], #uw-list [data-uw="ex"] >> nth=0'); await page.waitForTimeout(350); const b = await erste();
    await page.click('#gs-close'); await page.waitForTimeout(250); gleich('Getauscht, dann ✕: einmal Nachfrage, das Blatt bleibt', [a !== b, await page.$eval('#gsheet', e => e.open && !e.classList.contains('zu')), /Noch nicht übernommen/.test(await text(page, '#toast'))], [true, true, true]);
    gleich('… der Hinweis liegt im obersten Blatt und über der Fußzeile', await page.evaluate(() => { const t = document.querySelector('#toast'), r = t.getBoundingClientRect(), k = document.querySelector('#g-ok').getBoundingClientRect(); return [t.closest('dialog').id, r.bottom <= k.top || r.top >= k.bottom, document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2).closest('button').id]; }), ['gsheet', true, 'g-ok']);
    await page.click('#g-zur'); await page.waitForTimeout(200); await page.click('#g-los'); await page.waitForTimeout(300); gleich('„Zurück“ und „Plan zeigen“ ohne andere Antwort: der getauschte Plan steht wieder da', await erste(), b); await page.click('#gs-close'); await page.waitForTimeout(400); gleich('Zweites ✕ schließt', await page.$eval('#gsheet', e => e.open), false); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('leicht', async () => {
    /* „00:00 · Leichte Woche“ im Kopf des Trainings gebaut und wieder herausgenommen: Der Bauplan sagt „nur die Uhr“ (tests/entlastung.js) */
    const y = await auf(plan2); await starten(y.page, 'Oberkörper'); await y.page.click('#l-tabs .lx-tab >> nth=1'); await y.page.waitForTimeout(80); await y.page.click('#l-items [data-la="menu"]'); await y.page.click('#l-items [data-la="tausch"]'); await y.page.waitForTimeout(250); await y.page.click('#uw-list [data-uw] >> nth=0'); await y.page.waitForTimeout(120); const p0 = JSON.stringify((await K(y.page)).plans.p1); await y.page.click('#uw-plan'); await y.page.waitForTimeout(350);
    gleich('„Auch im Plan“ bestätigt mit „Rückgängig“', [await y.page.$eval('#toast', e => !e.hidden && e.firstElementChild.textContent), JSON.stringify((await K(y.page)).plans.p1) !== p0], ['Im Plan ausgetauscht', true]); await y.page.click('#toast button'); await y.page.waitForTimeout(400); gleich('… das Plan und Training zurückholt', [JSON.stringify((await K(y.page)).plans.p1) === p0, await y.page.$eval('#lsheet', e => e.open)], [true, true]); gleich('keine Fehler', y.fehler, []); await y.browser.close();
  });
  teil('zahlen', async () => {
    /* Dauer von der Uhr zählt überall */
    const { browser, page, fehler } = await auf(d => { for (const k in d.K.meta) d.K.meta[k].dur = 0; d.K.meta[vor(3)].dur = 3600; d.K.uhr = {}; for (const k in d.K.log) if (k !== vor(3)) d.K.uhr[k] = { s: 3720, hr: 120 }; d.E.kz = ['n', 'dur', 'avg']; }); await gym(page); const t = await text(page, '#v-training'), n = Object.keys(B.daten.K.log).filter(k => k.slice(0, 7) === '2026-12').length;
    gleich('Trainingszeit zählt auch Einheiten mit der Zeit der Uhr', [n > 1, new RegExp((s => Math.floor(s / 3600) + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0'))(3600 + (n - 1) * 3720)).test(t) || !/Trainingszeit/.test(t)], [true, true]); await page.click('#v-training .wk .wd[data-d="' + vor(3) + '"]'); await page.waitForTimeout(200); gleich('keine Fehler', fehler, []); await browser.close();
    /* Prognose nicht langsamer als die frische Bestzeit im Lauf */
    const y = await auf(d => { d.T.runs = { r1: { d: vor(3), m: 10000, s: 3600, hr: 150, a: 'z2', dv: 3, be: { 5000: 1500 } } }; }); await seite(y.page, 'training', 'cardio'); await y.page.evaluate(() => { const b = [...document.querySelectorAll('#v-training [data-fold]')].find(b => /^Form/.test(b.innerText.trim())); if (b && b.getAttribute('aria-expanded') === 'false') b.click(); }); await y.page.waitForTimeout(120); const f = await text(y.page, '#v-training'); gleich('Prognose über 5 km aus der Bestzeit im Lauf (25:00)', /5 km 25:00/.test(f.slice(f.indexOf('Form'))), true); gleich('keine Fehler', y.fehler, []); await y.browser.close();
    /* Gewicht: so wie es dasteht erreicht */
    const z = await auf(d => { d.W.entries = { [vor(1)]: 75.04, [TK]: 75.04 }; d.W.goal = 75; d.W.goalFrom = 80; }); await seite(z.page, 'gewicht', 'gewicht'); gleich('Schnitt 75,0 bei Ziel 75,0 heißt erreicht', /Ziel 75,0 kg erreicht/.test(await text(z.page, '#v-gewicht')), true); await z.browser.close();
    const w = await auf(d => { d.W.entries = { [vor(1)]: 75.2, [TK]: 75.2 }; d.W.goal = 75; d.W.goalFrom = 80; }); await seite(w.page, 'gewicht', 'gewicht'); gleich('Gegenfall: 75,2 ist es nicht', /erreicht/.test(await text(w.page, '#v-gewicht')), false); await w.browser.close();
  });
  /* ---------- Robustheit (Nacht 23./24.12., vierte Runde) ---------- */
  teil('vergessenesTraining', async () => {
    /* abends drei Sätze, beendet am Morgen: Dauer und Trainingszeit enden beim letzten Satz */
    const st = um(18, 30).getTime() - 864e5, le = st + 24e5, live = d => { plan2(d); d.K.live = { plan: 'p1', start: st, last: le, date: vor(1), items: [{ id: 'e1', sets: [{ w: '70', r: '9', done: true }, { w: '70', r: '9', done: false }] }] }; };
    const { browser, page, fehler } = await auf(live, um(6, 30)); await page.waitForTimeout(300); if (!await page.$eval('#lsheet', e => e.open)) { await gym(page); await page.click('[data-k="live"]'); await page.waitForTimeout(300); } await page.click('#lform button[type="submit"]'); await page.waitForTimeout(350); const m = (await K(page)).meta[vor(1)]; gleich('Training vergessen zu beenden: 40 min bis zum letzten Satz, nicht die ganze Nacht', [m.dur, m.zt], [2400, [[st, le]]]); gleich('keine Fehler', fehler, []); await browser.close();
    const y = await auf(d => { plan2(d); const s = um(14, 0).getTime(); d.K.live = { plan: 'p1', start: s, last: s + 27e5, date: TK, items: [{ id: 'e1', sets: [{ w: '70', r: '9', done: true }] }] }; }, um(14, 55)); if (!await y.page.$eval('#lsheet', e => e.open)) { await gym(y.page); await y.page.click('[data-k="live"]'); await y.page.waitForTimeout(300); } await y.page.click('#lform button[type="submit"]'); await y.page.waitForTimeout(350); const d = (await K(y.page)).meta[TK].dur; gleich('Gegenfall: zehn Minuten nach dem letzten Satz beendet zählt bis jetzt', d >= 3300 && d < 3310, true); await y.browser.close();
  });
  teil('halberLauf', async () => {
    const { browser, page, fehler } = await auf(); await seite(page, 'training', 'cardio'); const neu = async () => { await page.click('#v-training .wk .wd[data-d="' + vor(1) + '"]'); await page.waitForTimeout(250); await page.click('#cs-day [data-c="add"]'); }; await neu(); await page.waitForTimeout(300); const offen = () => page.$eval('#tsheet', e => e.open && !e.classList.contains('zu')); await page.fill('#t-km', '5,2'); await page.click('#ts-close'); await page.waitForTimeout(200); gleich('Halb getippter Lauf: das erste Schließen fragt nach', [await offen(), /Noch nicht gespeichert/.test(await text(page, '#t-err'))], [true, true]); await page.click('#ts-close'); await page.waitForTimeout(300); gleich('… das zweite verwirft', await offen(), false);
    await blaetterZu(page); await neu(); await page.waitForTimeout(300); await page.click('#ts-close'); await page.waitForTimeout(300); gleich('Gegenfall: nichts getippt schließt sofort', await offen(), false); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('ueberNacht', async () => {
    const { browser, page, fehler } = await auf(d => { d.W.entries[TK] = 70.2; }, um(23, 50)); const uhr = t => page.clock.setSystemTime(t); await seite(page, 'gewicht', 'gewicht'); await page.click('#v-gewicht [data-w="add"] >> nth=-1'); await page.waitForTimeout(200); await uhr(um(7, 5).getTime() + 864e5); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await page.waitForTimeout(100); await page.fill('#w-val', '69,9'); await page.click('#w-save'); await page.waitForTimeout(300);
    const e = (await gespeichert(page)).W.entries; gleich('Blatt Gewicht über Mitternacht offen: der Wert vom Morgen gehört zum neuen Tag, der von gestern bleibt', [e[TK], e['2026-12-11']], [70.2, 69.9]); gleich('keine Fehler', fehler, []); await browser.close();
    /* vor Mitternacht getippt, danach gespeichert: bleibt beim alten Tag (Lauf und Gewicht) */
    const v = await auf(null, um(23, 58)); await seite(v.page, 'training', 'cardio'); await v.page.click('#v-training .wk .wd[data-d="' + TK + '"]'); await v.page.waitForTimeout(250); await v.page.click('#cs-day [data-c="add"]'); await v.page.waitForTimeout(250); await v.page.fill('#t-km', '5'); await v.page.fill('#t-min', '25'); await v.page.clock.setSystemTime(um(0, 1).getTime() + 864e5); await v.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await v.page.waitForTimeout(100); await v.page.click('#tform button[type="submit"]'); await v.page.waitForTimeout(300); gleich('Lauf um 23:58 getippt, um 0:01 gespeichert: gehört zum alten Tag', Object.values((await gespeichert(v.page)).T.runs).filter(r => r && r.m === 5000 && r.s === 1500).map(r => r.d), [TK]); await v.browser.close();
    const y = await auf(null, um(23, 50)); await seite(y.page, 'gewicht', 'gewicht'); await y.page.click('#v-gewicht [data-w="add"] >> nth=-1'); await y.page.waitForTimeout(200); await y.page.evaluate(k => { const i = document.querySelector('#w-date'); i.value = k; i.dispatchEvent(new Event('change', { bubbles: true })); }, vor(1)); await y.page.fill('#w-val', '71,5'); await y.page.clock.setSystemTime(um(7, 5).getTime() + 864e5); await y.page.click('#w-save'); await y.page.waitForTimeout(300); gleich('Gegenfall: selbst gewählter Tag bleibt', (await gespeichert(y.page)).W.entries[vor(1)], 71.5); await y.browser.close();
  });
  teil('speicherVoll', async () => {
    const { browser, page, fehler } = await auf(); const voll = an => page.evaluate(an => { if (an) { window.__si = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'takt.v1') throw new DOMException('voll', 'QuotaExceededError'); return window.__si.call(this, k, v); }; } else Storage.prototype.setItem = window.__si; }, an);
    const wiegen = async kg => { await seite(page, 'gewicht', 'gewicht'); await page.click('#v-gewicht [data-w="add"] >> nth=-1'); await page.waitForTimeout(150); await page.fill('#w-val', kg); await page.click('#w-save'); await page.waitForTimeout(300); };
    await voll(true); await wiegen('69,1'); await seite(page, 'heute'); const da = () => page.$$eval('#v-heute .remind', l => l.some(b => /Nicht gespeichert/.test(b.innerText))); const a = await da(); await voll(false); await wiegen('69,2'); await seite(page, 'heute'); gleich('Speicher voll: Heute sagt es, bis ein Speichern gelingt', [a, await da()], [true, false]);
    /* Rückgängig nimmt den Stand der Seite, wenn das letzte Speichern scheiterte */
    await voll(true); await wiegen('68,8'); await voll(false); await gym(page); await page.click('#v-training .wk .wd[data-d="' + vor(3) + '"]'); await page.waitForTimeout(250); await page.click('#cs-day [data-c="day"]'); await page.waitForTimeout(250); await page.click('#rs-edit'); await page.waitForTimeout(250); await page.click('#k-del'); await page.waitForTimeout(300); await page.click('#toast button'); await page.waitForTimeout(300); const s = await gespeichert(page); gleich('Rückgängig verliert nicht, was vorher nicht zu speichern war', [s.W.entries[TK], !!s.K.log[vor(3)]], [68.8, true]); await seite(page, 'heute'); gleich('… und die Zeile auf Heute ist danach weg', await da(), false);
    await voll(true); await wiegen('68,7'); await gym(page); await page.click('#v-training [data-k="ordnen"]'); await page.waitForTimeout(300); await page.click('#osheet .o-go'); await page.waitForTimeout(300); await page.evaluate(() => { document.querySelector('#toast').hidden = true; }); await page.click('#p-del'); await page.waitForTimeout(150); gleich('Nur scharf gestellt, nichts gelöscht: kein „Gelöscht · Rückgängig“', await page.evaluate(() => { const t = document.querySelector('#toast'); return !t.hidden && /Gelöscht/.test(t.innerText); }), false); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('unlesbar', async () => {
    const x = await oeffnen({ url, uhr: um(9), skript: () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: () => 0 } } }; try { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('takt.v1', '{"S":{"routines":[' + 'kaputt'.repeat(50)); } } catch (e) {} const si = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'takt.v1.kaputt') throw new DOMException('voll', 'QuotaExceededError'); return si.call(this, k, v); }; } }); const p = x.page; const roh = () => p.evaluate(() => localStorage.getItem('takt.v1').slice(0, 24));
    const t = await text(p, '#v-heute'); await seite(p, 'gewicht'); const b = await p.$('#v-gewicht [data-w="add"]'); if (b) { await b.click(); await p.waitForTimeout(200); await p.fill('#w-val', '70'); await p.click('#w-save'); await p.waitForTimeout(300); } gleich('Unlesbarer Stand ohne Platz für die Kopie: Heute sagt es, und der erste Eintrag überschreibt ihn nicht', [/Dein Stand ließ sich nicht lesen/.test(t), await roh()], [true, '{"S":{"routines":[kaputt'.slice(0, 24)]);
    /* was währenddessen aus dem Widget kommt, gilt nicht als erledigt; nach dem Verwerfen wird das Eingetragene gespeichert */
    const ein = await p.evaluate(() => { window.__post = []; try { return window.TrackHuelle.eingang([{ id: 'q1', art: 'notiz', x: 'Milch', t: Date.now() - 1000 }]) || []; } catch (e) { return String(e); } }); gleich('… ein Auftrag aus dem Widget wird nicht bestätigt', Array.isArray(ein) ? ein.length : ein, 0);
    await blaetterZu(p); await seite(p, 'heute'); await p.click('#verl'); await p.waitForTimeout(300); await p.click('#es-body [data-h="kputWeg"]'); await p.click('#es-body [data-h="kputWeg"]'); await p.waitForTimeout(300); gleich('… verworfen: der Eintrag von eben ist gespeichert', ((await gespeichert(p)).W || {}).entries, { [TK]: 70 }); await x.browser.close();
  });
  teil('finger', async () => {
    const { browser, page, fehler } = await auf(plan2, um(14, 55), { finger: true }); await gym(page); const r = await page.locator('#v-training .row', { hasText: 'Oberkörper' }).first().boundingBox(); await page.touchscreen.tap(r.x + 60, r.y + 20); await page.waitForTimeout(90); await page.touchscreen.tap(r.x + 66, r.y + 24); await page.waitForTimeout(400); gleich('Doppeltipp auf „Starten“: das Training ist offen, sonst nichts', await page.$$eval('dialog[open]', l => l.map(d => d.id)), ['lsheet']);
    /* schnell danach woanders hin zählt sofort: Zahlenblatt öffnen, gleich eine Zahl wählen */
    const n = await page.locator('#l-items [data-la="num"][data-f="r"]').first().boundingBox(); await page.touchscreen.tap(n.x + 20, n.y + 15); await page.waitForTimeout(120); const c = await page.evaluate(() => { const r = document.querySelector('#z-x').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.touchscreen.tap(c[0], c[1]); await page.waitForTimeout(400); gleich('… ein schneller Tipp an anderer Stelle im neuen Blatt zählt', await page.$eval('#zsheet', e => e.open), false);
    await page.waitForTimeout(300); const h = await page.locator('#l-items [data-la="hist"]').boundingBox(); await page.touchscreen.tap(h.x + 40, h.y + 20); await page.waitForTimeout(400); gleich('Gegenfall: ein späterer Tipp öffnet den Verlauf', (await page.$$eval('dialog[open]', l => l.map(d => d.id))).includes('xsheet'), true); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('namen', async () => {
    const { browser, page, fehler } = await auf(plan2); await gym(page); gleich('Woche: der Name sagt, wo etwas eingetragen ist', [/Montag, 7\., eingetragen, Kalender/.test(await page.getAttribute('#v-training .wk .wd[data-d="' + vor(3) + '"]', 'aria-label')), /eingetragen/.test(await page.getAttribute('#v-training .wk .wd[data-d="' + vor(2) + '"]', 'aria-label'))], [true, false]);
    await starten(page, 'Oberkörper'); gleich('Leiste und Haken heißen verständlich', [await page.getAttribute('.tab[data-view="training"]', 'aria-label'), await page.getAttribute('#l-items [data-la="done"]', 'aria-label')], ['Training, läuft gerade', 'Satz 1 abhaken']); gleich('keine Fehler', fehler, []); await browser.close();
    /* Hinweis auf der Seite verdeckt den Knopf nicht */
    const y = await auf(d => { d.W.entries[TK] = 70.2; }); await seite(y.page, 'gewicht', 'gewicht'); await y.page.click('#v-gewicht button.ghost.center[data-w="add"]'); await y.page.waitForTimeout(200); await y.page.click('#w-del'); await y.page.waitForTimeout(500); gleich('„Gelöscht · Rückgängig“ verdeckt „Heute eintragen“ nicht', await y.page.evaluate(() => { const t = document.querySelector('#toast').getBoundingClientRect(), b = [...document.querySelectorAll('#v-gewicht button')].find(b => /Heute eintragen/.test(b.innerText)).getBoundingClientRect(); return t.height > 0 && (t.bottom <= b.top || t.top >= b.bottom); }), true); await y.browser.close();
  });
  /* ---------- Weiter trainieren und Verwandtes (Schlussprüfung der Nacht 23./24.12.) ---------- */
  teil('weiter', async () => {
    const plan3 = d => { d.K.plans = { p1: { n: 'Push', items: [{ id: 'e1', sets: 3, su: 1 }, { id: 'e3', sets: 2 }, { id: 'e4', sets: 2 }], o: 1 }, p2: { n: 'Pull', items: [{ id: 'e3', sets: 2 }], o: 2 } }; d.K.res = 0; }, live = async p => (await K(p)).live.items.map(i => i.id + (i.su ? '+' : '')), ende = async p => { await p.click('#lform button[type="submit"]'); await p.waitForTimeout(350); }, weg = async (p, i) => { await p.click('#l-tabs .lx-tab >> nth=' + i); await p.waitForTimeout(80); await p.click('#l-items [data-la="menu"]'); await p.click('#l-items [data-la="rm"]'); await p.click('#l-items [data-la="rm"]'); await p.waitForTimeout(150); };
    /* Supersatz e1+e3, e4: e3 entfernt, beendet, weiter → kein neuer Supersatz e1+e4 */
    const a = await auf(plan3); await starten(a.page, 'Push'); await weg(a.page, 1); await a.page.click('#l-tabs .lx-tab >> nth=0'); await a.page.waitForTimeout(80); await haken(a.page); await ende(a.page); await a.page.click('#rs-weiter'); await a.page.waitForTimeout(350); gleich('Übung im Supersatz entfernt, beendet, weiter: kein Supersatz, den es nie gab', await live(a.page), ['e1', 'e4']);
    /* ohne neuen Satz beendet, fünf Stunden später: Dauer bleibt */
    const d0 = (await K(a.page)).meta[TK]; await a.page.clock.setSystemTime(um(19, 58)); await ende(a.page); const d1 = (await K(a.page)).meta[TK]; gleich('Weiter trainiert ohne neuen Satz: Dauer und Zeiten bleiben', [d1.dur, d1.zt], [d0.dur, d0.zt]); gleich('keine Fehler', a.fehler, []); await a.browser.close();
    /* die Folge gehört zur Einheit: im Blatt eine andere gewählt, weiter → nichts von Push */
    const b = await auf(plan3); await starten(b.page, 'Push'); await weg(b.page, 2); await b.page.click('#l-tabs .lx-tab >> nth=0'); await b.page.waitForTimeout(80); await haken(b.page); await ende(b.page); await b.page.click('#rs-edit'); await b.page.waitForTimeout(300); await b.page.click('#k-pl [data-v="p2"]'); await b.page.click('#k-save'); await b.page.waitForTimeout(300); gleich('Einheit im Blatt geändert: die gemerkte Folge ist weg', (await K(b.page)).wl || null, null);
    await blaetterZu(b.page); await gym(b.page); await b.page.click('#v-training .k-zul'); await b.page.waitForTimeout(300); await b.page.click('#rs-weiter'); await b.page.waitForTimeout(350); gleich('… Weiter trainieren nimmt die Übungen der neuen Einheit', await live(b.page), ['e3', 'e1']); await b.browser.close();
    /* zweite Einheit am Tag mit Tausch „Nur heute“: auch sie kommt richtig zurück */
    const e0 = um(12, 0).getTime(), c = await auf(d => { plan3(d); d.K.plans.p2.items = [{ id: 'e3', sets: 2 }, { id: 'e4', sets: 2 }]; d.K.log[TK] = { e1: [[70, 9]] }; d.K.meta[TK] = { dur: 3600, plan: 'p1', zt: [[e0 - 36e5, e0]] }; }); await starten(c.page, 'Pull'); await weg(c.page, 1); await haken(c.page); await ende(c.page); await c.page.click('#rs-weiter'); await c.page.waitForTimeout(350); gleich('Zweite Einheit am Tag: das Entfernte kommt auch dort nicht zurück', await live(c.page), ['e3', 'e1']); gleich('keine Fehler', c.fehler, []); await c.browser.close();
  });
  teil('verknuepft', async () => {
    const { browser, page, fehler } = await auf(d => { d.K.ex.eig = { n: 'Fenstermaschine', c: 'latzug_weit_obergriff' }; }); const kat = await page.evaluate(() => String(document.getElementById('katalog').textContent).split('\n').map(z => z.trim()).find(z => /^[^#].*Latzug weit mit Obergriff/.test(z)).split(/[|;\t]/)[0]); await browser.close();
    const y = await auf(d => { d.K.ex.eig = { n: 'Fenstermaschine', c: kat }; }); await einhBlatt(y.page, 'Oberkörper'); await y.page.click('#pform [data-pa="add"]'); await y.page.waitForTimeout(250); await y.page.fill('#uw-q', 'latzug weit mit'); await y.page.waitForTimeout(150); gleich('Eigener Name, mit dem Katalog verknüpft: die Suche nach dem Katalognamen findet ihn', /Fenstermaschine/.test(await text(y.page, '#uw-list')), true); gleich('keine Fehler', y.fehler, []); await y.browser.close();
  });
  teil('hinweisfolge', async () => {
    /* mit Bewegung: ein Hinweis ohne Knopf steht noch, dann wird gelöscht → „Rückgängig“ ist da */
    const { browser, page, fehler } = await auf(null, um(14, 55), { bewegung: true }); await seite(page, 'heute'); await gym(page); await page.click('#v-training .wk .wd[data-d="' + vor(3) + '"]'); await page.waitForTimeout(500); await page.click('#cs-day [data-c="day"]'); await page.waitForTimeout(500); await page.click('#rs-edit'); await page.waitForTimeout(500); await page.evaluate(() => window.TrackHuelle.symbolFehler()); await page.waitForTimeout(100); await page.click('#k-del'); await page.waitForTimeout(600); gleich('Gelöscht, während noch ein Hinweis stand: „Rückgängig“ ist da', await page.$eval('#toast', e => !e.hidden && getComputedStyle(e.querySelector('button')).display !== 'none'), true); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('kraftEinmal', async () => {
    /* Fortschritt: über die ganze Zeit sind Kraftstand und Veränderung dieselbe Zahl, sie steht nur einmal; im kurzen Zeitraum stehen beide da */
    const { browser, page, fehler } = await auf(); await seite(page, 'training', 'fort'); const z = () => page.$eval('#v-training .f-z[data-v="gym"] b', b => [b.firstChild.textContent.trim(), (b.querySelector('small') || {}).textContent || '']), blatt = async () => { await page.click('#v-training .f-z[data-v="gym"]'); await page.waitForTimeout(250); const t = await text(page, '#an-body .w-hero .sub'); await blaetterZu(page); return t; };
    await page.click('#v-training .f-zr [data-v="alle"]'); await page.waitForTimeout(150); const a = await z(); gleich('Fortschritt, Alles: Kraft steht einmal da', [/%$/.test(a[0]), a[1]], [true, '']); gleich('… im Blatt „seit …“ ohne die Zahl noch einmal', /^seit /.test(await blatt()), true);
    await page.click('#v-training .f-zr [data-v="4w"]'); await page.waitForTimeout(150); const b = await z(); gleich('Gegenfall, 4 Wochen: Stand und Veränderung', [b[0] === a[0], b[1] !== '' && b[1] !== b[0]], [true, true]); gleich('… im Blatt mit der Veränderung', (await blatt()).replace(/\s/g, '').startsWith((b[1] + 'seit').replace(/\s/g, '')), true);; gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* ---------- Funde der drei frischen Durchgänge am Ende der Nacht 23./24.12. ---------- */
  const tagAuf = async (page, k) => { await gym(page); await page.click('#v-training .wk .wd[data-d="' + TK + '"]'); await page.waitForTimeout(250); if (k !== TK) { await page.click('#cs-body .cd[data-d="' + k + '"]'); await page.waitForTimeout(100); } };
  const aendern = async (page, k) => { await tagAuf(page, k); await page.click('#cs-day [data-c="day"]'); await page.waitForTimeout(250); await page.click('#rs-edit'); await page.waitForTimeout(250); };
  const kDatum = (page, k) => page.evaluate(k => { const d = document.querySelector('#k-date'); d.value = k; d.dispatchEvent(new Event('change', { bubbles: true })); }, k);
  teil('zusammen', async () => {
    const { browser, page, fehler } = await auf(); const L0 = B.daten.K.log, a = vor(3), b = vor(7), hin = () => page.$eval('#k-schon', x => x.hidden ? '' : x.textContent);
    await aendern(page, a); const h0 = await hin(); await kDatum(page, vor(2)); const h1 = await hin(); await kDatum(page, b); gleich('Einheit auf einen belegten Tag: Das Blatt sagt, dass die Sätze dazukommen (auf einen freien nicht)', [h0, h1, /^Am 3\. Dez\.? steht schon Oberkörper\. Diese Sätze kommen dazu\.$|^Am 3\. Dez\.? steht schon .+\. Diese Sätze kommen dazu\.$/.test(await hin())], ['', '', true]);
    await page.click('#k-save'); await page.waitForTimeout(350); let k = await K(page); gleich('… zusammengelegt, mit „Rückgängig“', [k.log[a] && Object.values(k.log[a]).some(Boolean) || false, await page.$eval('#toast', x => x.hidden ? '' : x.innerText.replace(/\s+/g, ' ').trim())], [false, 'Zusammengelegt Rückgängig']);
    await page.click('#toast button'); await page.waitForTimeout(300); k = await K(page); gleich('… Rückgängig: beide Tage wie vorher', [k.log[a], k.log[b]], [L0[a], L0[b]]);
    /* Gegenfall: auf einen freien Tag kein Hinweis */
    await aendern(page, a); await kDatum(page, vor(2)); await page.click('#k-save'); await page.waitForTimeout(350); gleich('Gegenfall: auf einen freien Tag verschoben, ohne „Zusammengelegt“', await page.$eval('#toast', x => !x.hidden && /Zusammen/.test(x.innerText)), false);
    /* Fehler im Blatt: Übung und Satz stehen dabei, das Feld ist im Bild und aktiv; Tippen nimmt die Meldung weg */
    await aendern(page, b); const f = await page.$$eval('#k-items input[data-f="r"]', l => l[l.length - 1].id); await page.fill('#' + f, '7x'); await page.evaluate(() => { document.querySelector('#ksheet').scrollTop = 0; }); await page.click('#k-save'); await page.waitForTimeout(150);
    gleich('Falsche Zahl weit unten: Meldung nennt Übung und Satz, das Feld ist aktiv und zu sehen', [/^.+, Satz \d: 1 bis 1\.000 ganze Wiederholungen\.$/.test(await text(page, '#k-err')), await page.evaluate(() => document.activeElement.id), await page.$eval('#' + f, x => { const r = x.getBoundingClientRect(); return r.top > 0 && r.bottom < document.querySelector('#kform .fuss').getBoundingClientRect().top; })], [true, f, true]);
    await page.fill('#' + f, '7'); gleich('… berichtigt: Meldung weg', await page.$eval('#k-err', x => x.hidden), true);
    /* im Kalender gelöscht und zurückgeholt: der Kalender bleibt */
    await blaetterZu(page); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('weiterVorschlag', async () => {
    /* offene Sätze wie vor dem Beenden: eigene Wiederholungen, eigenes Gewicht, ohne Empfehlung, Zusatzgewicht bei Klimmzügen, Schritt nach oben mitten im Training, ein Satz mehr */
    const offen = async p => (await K(p)).live.items.map(i => i.id + ' ' + i.sets.map(s => s.w + '×' + s.r + (s.done ? '*' : '')).join(' ')), zahl = async (p, f, n) => { await p.click('#l-items [data-la="num"][data-f="' + f + '"]'); await p.waitForTimeout(150); await p.keyboard.type(n); await p.keyboard.press('Enter'); await p.waitForTimeout(300); };
    const fall = async (name, aend, tun) => { const x = await auf(d => { d.K.res = 0; d.K.plans.p1.items[0].sets = 4; if (aend) aend(d); }), p = x.page; await starten(p, 'Oberkörper'); await tun(p); const a = await offen(p); await p.click('#lform button[type="submit"]'); await p.waitForTimeout(350); await p.click('#rs-weiter'); await p.waitForTimeout(400); gleich('Weiter trainieren, ' + name + ': die offenen Sätze stehen da wie vor dem Beenden', await offen(p), a); return [x, p]; };
    let [x, p] = await fall('weniger Wdh geschafft', null, async p => { await zahl(p, 'r', '6'); await haken(p); }); gleich('… samt der Zeile „Empfehlung“', /Empfehlung/.test(await text(p, '#l-items')), true); gleich('keine Fehler', x.fehler, []); await x.browser.close();
    [x, p] = await fall('eigenes Gewicht', null, async p => { await zahl(p, 'w', '60'); await haken(p); }); gleich('… 60 kg bleiben', /^e1 60×\d+\* 60×/.test((await offen(p))[0]), true);
    /* anderer Schritt im weitergeführten Training: das letzte Mal ist nicht die Einheit von eben */
    await x.browser.close();
    [x, p] = await fall('ohne Empfehlung', d => { d.K.emp = 0; }, async p => { await zahl(p, 'w', '60'); await haken(p); }); await x.browser.close();
    [x, p] = await fall('Klimmzüge mit Zusatzgewicht und ein Satz mehr', null, async p => { await p.click('#l-tabs .lx-tab >> nth=1'); await p.waitForTimeout(100); await p.click('#l-items [data-la="menu"]'); await p.waitForTimeout(80); await p.click('#l-items [data-la="addset"]'); await p.waitForTimeout(80); await p.click('#l-tabs .lx-tab >> nth=1'); await p.waitForTimeout(100); await zahl(p, 'w', '5'); await haken(p); }); await x.browser.close();
    [x, p] = await fall('Schritt nach oben mitten im Training', d => { Object.keys(d.K.log).forEach(k => { if (d.K.log[k].e1) d.K.log[k].e1 = [[20, 9], [20, 8]]; }); d.K.ex.e1.st = 5; }, async p => { await zahl(p, 'r', '16'); await haken(p); await haken(p); }); await x.browser.close();
  });
  teil('ohneGewicht', async () => {
    const { browser, page, fehler } = await auf(d => { d.K.log = {}; d.K.meta = {}; d.K.res = 0; }); await starten(page, 'Oberkörper'); const z = () => page.$eval('#zsheet', x => x.open ? x.querySelector('#zs-title').textContent : ''), wdh = async n => { await page.click('#l-items [data-la="num"][data-f="r"]'); await page.keyboard.type(n); await page.keyboard.press('Enter'); await page.waitForTimeout(300); };
    await wdh('8'); await haken(page); gleich('Haken ohne Gewicht bei der Langhantel: fragt nach dem Gewicht, nichts abgehakt', [await z(), (await K(page)).live.items[0].sets[0].done], ['Gewicht · Satz 1', false]);
    await page.keyboard.type('60'); await page.keyboard.press('Enter'); await page.waitForTimeout(300); await haken(page); let q = (await K(page)).live.items[0].sets; gleich('… eingetragen: der Haken zählt', [q[0].w, q[0].r, q[0].done], ['60', '8', true]);
    /* Gegenfälle: Klimmzüge brauchen keins; wer es ausdrücklich ohne will, hakt noch einmal */
    await page.click('#l-tabs .lx-tab >> nth=1'); await page.waitForTimeout(500); await wdh('8'); await haken(page); gleich('Gegenfall: Klimmzüge ohne Gewicht gehen sofort', [await z(), (await K(page)).live.items[1].sets[0].done], ['', true]); gleich('keine Fehler', fehler, []); await browser.close();
    const y = await auf(d => { d.K.log = {}; d.K.meta = {}; d.K.res = 0; }); await starten(y.page, 'Beine'); await y.page.click('#l-items [data-la="num"][data-f="r"]'); await y.page.keyboard.type('8'); await y.page.keyboard.press('Enter'); await y.page.waitForTimeout(300); await haken(y.page); await y.page.click('#z-x'); await y.page.waitForTimeout(300); await haken(y.page); gleich('Gegenfall: ein zweiter Haken gilt auch ohne Gewicht', (await K(y.page)).live.items[0].sets[0].done, true); await y.browser.close();
  });
  teil('satzBerichtigt', async () => {
    const zahl = async (p, f, n) => { await p.click('#l-items [data-la="num"][data-f="' + f + '"]'); await p.waitForTimeout(150); await p.keyboard.type(n); await p.keyboard.press('Enter'); await p.waitForTimeout(300); }, st = async p => (await K(p)).live.items[0].sets.map(q => q.w + '×' + q.r + (q.done ? '*' : '')).slice(0, 2);
    const { browser, page, fehler } = await auf(d => { d.K.res = 0; }); await starten(page, 'Oberkörper'); await haken(page); await page.click('#l-items [data-la="sel"][data-s="0"]'); await page.waitForTimeout(100); await zahl(page, 'r', '7'); await zahl(page, 'w', '65'); let s = await st(page); gleich('Erledigten Satz berichtigt, erst Wdh, dann kg: beides trifft denselben Satz', s[0], '65×7*');
    await haken(page); const s2 = await st(page); await haken(page); gleich('… der nächste Haken bestätigt ihn nur, der übernächste gilt dem nächsten Satz', [s2.map(t => t.endsWith('*')), (await st(page)).map(t => t.endsWith('*'))], [[true, false], [true, true]]);
    /* Gegenfall: ohne Berichtigung nimmt der Haken einen gewählten Satz zurück */
    await page.click('#l-items [data-la="sel"][data-s="0"]'); await page.waitForTimeout(100); await haken(page); gleich('Gegenfall: nur angetippt, dann nimmt der Haken ihn zurück', (await st(page))[0].endsWith('*'), false); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('nachtsTrainiert', async () => {
    const rat = async (aend, uhr) => { const x = await auf(d => { ohneNacht(d); d.K.meta[vor(1)] = { dur: 3000, plan: 'p1' }; if (aend) aend(d); }, uhr, { ohneStress: true }); await seite(x.page, 'heute'); const r = await x.page.$$eval('#v-heute .rt', l => l.length); await x.browser.close(); return r; };
    gleich('Abends trainiert, kurz nach Mitternacht: kein „Bereit für hartes Training“; Gegenfälle ohne Training und am Morgen', [await rat(d => { d.K.log[vor(1)] = { e1: [[70, 9]] }; }, um(0, 30)), await rat(null, um(0, 30)), await rat(d => { d.K.log[vor(1)] = { e1: [[70, 9]] }; }, um(8, 0))], [0, 1, 1]);
  });
  teil('kalenderBleibt', async () => {
    const { browser, page, fehler } = await auf(); await tagAuf(page, vor(3)); await page.click('#cs-day [data-c="day"]'); await page.waitForTimeout(250); await page.click('#rs-edit'); await page.waitForTimeout(250); await page.click('#k-del'); await page.waitForTimeout(350); const da = () => page.$eval('#csheet', x => x.open && !x.classList.contains('zu')), a = [await da(), /Kein Training/.test(await text(page, '#cs-day'))];
    await page.click('#toast button'); await page.waitForTimeout(350); gleich('Im Kalender gelöscht, Rückgängig: der Kalender bleibt und zeigt die Einheit wieder', [a, await da(), /Kein Training/.test(await text(page, '#cs-day'))], [[true, true], true, false]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('nameZieht', async () => {
    const { browser, page, fehler } = await auf(d => { d.K.meta[vor(3)] = { dur: 3000, plan: null, n: 'Push' }; d.K.meta[vor(7)] = { dur: 1800, plan: null }; }); await aendern(page, vor(3)); await kDatum(page, vor(7)); await page.click('#k-save'); await page.waitForTimeout(350); gleich('Training einer gelöschten Einheit auf einen belegten Tag: der Name zieht mit', (await K(page)).meta[vor(7)].n, 'Push'); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('laufVoll', async () => {
    /* Speicher voll, dann macht ein geänderter Lauf Platz: Rückgängig nimmt nur den Lauf zurück, nicht das Gewicht davor */
    const { browser, page, fehler } = await auf(), m0 = B.daten.T.runs.r0.m;
    await page.evaluate(() => { window.__voll = 1; const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.__voll && k === 'takt.v1') throw new DOMException('voll', 'QuotaExceededError'); return o.call(this, k, v); }; });
    await seite(page, 'gewicht', 'gewicht'); await page.click('#v-gewicht [data-w="add"] >> nth=-1'); await page.waitForTimeout(150); await page.fill('#w-val', '68,8'); await page.click('#w-save'); await page.waitForTimeout(300);
    await oeffneLauf(page, 'r0'); await page.click('#an-body [data-t="edit"]'); await page.waitForTimeout(350); await page.fill('#t-km', '5,5'); await page.evaluate(() => { window.__voll = 0; }); await page.click('#t-save'); await page.waitForTimeout(350); await page.click('#toast button'); await page.waitForTimeout(300); const g = await gespeichert(page); gleich('Lauf geändert und zurückgenommen, davor war der Speicher voll: das Gewicht bleibt', [g.W.entries[TK], g.T.runs.r0.m], [68.8, m0]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('einBogen', async () => {
    const { browser, page, fehler } = await auf(d => { d.E = Object.assign({}, d.E, { aus: { belastung: 1, schlaf: 1 } }); }); await seite(page, 'heute'); gleich('Belastung und Schlafscore ausgeschaltet: die Erholung steht allein da, in der Mitte', [(await bogen(page)).map(t => t.split(' ')[0]), await page.evaluate(() => { const t = document.querySelector('#v-heute .tr').getBoundingClientRect(), k = document.querySelector('#v-heute .tr-k').getBoundingClientRect(); return Math.abs((t.left + t.right) / 2 - (k.left + k.right) / 2) < 2; })], [['erholung'], true]); gleich('keine Fehler', fehler, []); await browser.close();
    const y = await auf(d => { d.T.kp = { [TK]: Object.assign({}, d.T.kp[TK]) }; }); await seite(y.page, 'heute'); gleich('Gegenfall: fehlen nur Daten, steht kein einzelner Bogen da', (await bogen(y.page)).length !== 1, true); await y.browser.close();
  });
  teil('alteNacht', async () => {
    const { browser, page, fehler } = await auf(d => { Object.keys(d.T.kp).filter(k => k > vor(8)).forEach(k => delete d.T.kp[k]); }, um(14, 55), { ohneStress: true, still: true }); await seite(page, 'gewicht', 'nacht'); const t = await text(page, '#v-gewicht'); gleich('Seit acht Tagen keine Nacht: keine Uhrzeit für heute Abend', [/einschlafen \d|Heute um/.test(t), /Schlafbedarf/.test(t)], [false, true]); gleich('keine Fehler', fehler, []); await browser.close();
    const y = await auf(); await seite(y.page, 'gewicht', 'nacht'); gleich('Gegenfall: mit der letzten Nacht steht sie da', /einschlafen \d|jetzt schlafen/.test(await text(y.page, '#v-gewicht')), true); await y.browser.close();
    const z = await auf(ohneNacht, um(8, 0), { ohneStress: true, still: true }); await seite(z.page, 'gewicht', 'erholung'); const s1 = await text(z.page, '#v-gewicht'); gleich('Nacht von heute fehlt: Die Seite Erholung sagt es, ohne Rat fürs Training', [/Die Nacht von heute ist noch nicht da\./.test(s1), /hartes Training|normal trainieren|locker/.test(s1)], [true, false]); await z.browser.close();
  });
  teil('suche', async () => {
    const { browser, page, fehler } = await auf(); await starten(page, 'Beine'); await page.click('#l-tabs .addx'); await page.waitForTimeout(250);
    const such = async q => { await page.fill('#uw-q', q); await page.waitForTimeout(80); return page.evaluate(() => [[...document.querySelectorAll('#uw-list h2.sec')].map(e => e.textContent).join('+'), [...document.querySelectorAll('#uw-list [data-uw="kat"] .l > span:first-child, #uw-list [data-uw="ex"] .l > span:first-child')].map(e => e.textContent).slice(0, 6).join('|'), !!document.querySelector('#uw-list [data-uw="neu"]')]); };
    const r = []; for (const [q, m] of [['Latziehen', /Latzug/], ['Rudern am Kabel', /^Rudern Kabel/], ['Kurzhantelrudern', /^Rudern Kurzhantel/], ['Schulterpresse', /Schulterdrücken/], ['Lunges', /Ausfallschritt/], ['Pullups', /Klimmz/], ['Bankdrüken', /^Bankdrücken/], ['kreuzhebn', /^Kreuzheben/], ['klimzug', /^Klimmzüge/]]) { const x = await such(q); if (!m.test(x[1]) || !x[2]) r.push(q + ': ' + x[1]); } gleich('Andere Namen, zusammengesetzte Wörter und Tippfehler finden die Übung, „neu anlegen“ bleibt', r, []);
    gleich('… unter „Meintest du“', (await such('Latziehen'))[0], 'Meintest du'); gleich('Gegenfall: genaue Treffer wie bisher, nichts Ähnliches dazu', [(await such('latzug'))[0], (await such('xyzq')).slice(0, 2)], ['Katalog', ['', '']]);
    /* Filter lässt einen Treffer übrig: der Weg zu allen steht darunter */
    await page.fill('#uw-q', ''); await page.click('#uw-f [data-v="schultern"]'); const f = await such('bankdrücken kurz'); gleich('Filter verdeckt Treffer: „Ohne Filter“ steht darunter', [f[1] !== '', !!(await page.$('#uw-list [data-uw="ohnef"]'))], [true, true]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('planBleibt', async () => {
    const { browser, page, fehler } = await auf(d => { d.K.ex.frei = { n: 'Seitheben Kabel eigen' }; }); await planBlatt(page); await page.evaluate(() => { const f = [...document.querySelectorAll('#osheet button')].find(b => /Seitheben Kabel eigen/.test(b.innerText)) || [...document.querySelectorAll('#osheet [data-fold]')][0]; if (f && f.dataset.fold) f.click(); }); await page.waitForTimeout(250);
    await page.evaluate(() => [...document.querySelectorAll('#osheet button')].find(b => /Oberkörper/.test(b.innerText)).click()); await page.waitForTimeout(300); if (await page.$('dialog[open] #p-del')) { await page.click('#p-del'); await page.waitForTimeout(600); await page.click('#p-del'); await page.waitForTimeout(350); gleich('Einheit im Blatt „Plan“ gelöscht', !!(await K(page)).plans.p1, false); await page.click('#toast button'); await page.waitForTimeout(350); gleich('… Rückgängig: Das Blatt „Plan“ bleibt offen und zeigt sie wieder', [!!(await K(page)).plans.p1, await page.$eval('#osheet', e => e.open && !e.classList.contains('zu') && /Oberkörper/.test(e.innerText))], [true, true]); } else gleich('Blatt der Einheit offen', false, true);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('eingelesenZeile', async () => {
    const { browser, page, fehler } = await auf(); await seite(page, 'heute'); await page.click('#gear'); await page.waitForTimeout(300); const zeile = () => page.evaluate(() => ([...document.querySelectorAll('#es-body [data-h="seite"]')].map(e => e.innerText.replace(/\s+/g, ' ')).find(t => /Darstellung/.test(t)) || '')), a = await zeile();
    const d = klon(B.daten), datei = JSON.stringify(Object.assign({ app: 'takt', v: 1, exported: new Date(2026, 11, 9).toISOString(), routines: [] }, d, { E: Object.assign({}, d.E, { akz: 'graphit' }) })); await page.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(datei) }); await page.waitForTimeout(500);
    gleich('Sicherung eingelesen: Die Einstellungen zeigen sofort die neue Farbe', [/Blau/.test(a), /Graphit/.test(await zeile()), await page.$eval('#esheet', e => e.open)], [true, true, true]); gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('schrift', async () => {
    /* Zahlen in der Zahlenschrift, Wörter in der des Texts (DESIGN.md) */
    const { browser, page, fehler } = await auf(); await seite(page, 'training', 'cardio'); const f = await page.$$eval('#v-training b.fold .wo', l => l.map(e => [e.textContent, /Mono/i.test(getComputedStyle(e).fontFamily), /Mono/i.test(getComputedStyle(e.closest('b')).fontFamily)]));
    gleich('Wörter in Werten stehen in der Textschrift, die Zahl daneben weiter in der Zahlenschrift', f.map(q => q.slice(1)).concat([[f.some(q => q[0] === 'Effizienz'), f.some(q => q[0] === 'locker')]]), f.map(() => [false, true]).concat([[true, true]])); gleich('keine Fehler', fehler, []); await browser.close();
  });

  await Promise.all([0, 1, 2].map(async () => { while (teile.length) { const [n, f] = teile.shift(); try { await f(); } catch (e) { p.ok('Teil ' + n + ' läuft durch', false, String(e.message).split('\n')[0]); } } }));
  await p.ende(null, []);
});
