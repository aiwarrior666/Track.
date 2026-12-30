// Morgen-Abfrage und Schutzregeln für die Uhr (v335, 23.12.; PLAN-BELASTUNG.md, „Erholung: Fassung zum Bauen“). Die Uhr der Seite steht je Fall fest: Mittwoch, 9.12.2026.
// Am Stand davor (ALT=<ordner mit index.html>) rot.
process.env.TZ = 'Europe/Berlin';   // sonst Weltzeit, dort gäbe es keine Zeitumstellung (Teil grenz); gilt für diese Datei und den Browser
const { oeffnen, text: roh, bereich, gespeichert, einstSeite, blaetterZu, pruefer, lauf } = require('./lib');

const url = process.env.ALT ? 'file://' + require('path').resolve(process.env.ALT, 'index.html') : undefined;
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const text = async (page, sel) => (await roh(page, sel)).replace(/(\d)\s%/g, '$1%');
const TK = '2026-12-09', um = (h, m) => new Date(2026, 11, 9, h, m || 0);
const pad = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), vor = i => key(new Date(2026, 11, 9 - i));
/* 30 Nächte bis heute, 23:00 bis 07:10 (8:00 Schlaf, 10 min wach); HRV und Ruhepuls im Wechsel, heute genau in der Mitte: Schlafscore 100, Erholung 75 */
const nacht = (i, std = 8, x) => { const a = new Date(2026, 11, 8 - i, 23, 0).getTime(), m = std * 60, j = i % 3; return Object.assign({ sl: m, na: a, nb: a + (m + 10) * 6e4, pw: 10, pr: m / 4, pk: m / 2, pt: m / 4, nh: 56, nv: i ? [40, 50, 62.5][j] : 50, nq: i ? [50, 52, 54][j] : 52 }, x); };
const naechte = heute => { const kp = {}; for (let i = 30; i >= 1; i--) kp[vor(i)] = nacht(i); kp[TK] = heute || nacht(0); return kp; };
const daten = (kp, mehr = {}) => ({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: {} }, T: Object.assign({ runs: {}, hk: {}, vo: {}, kp }, mehr.T), E: mehr.E || {} });
const bogen = page => page.$$eval('#v-heute .tr-k', l => l.filter(k => k.dataset.v !== 'belastung').map(k => k.querySelector('b').textContent + (k.querySelector('.tr-s') ? ' ' + k.querySelector('.tr-s').textContent : '')));
const auf = async (d, uhr, o = {}) => { const x = await oeffnen(Object.assign({ url, uhr, skript: huelle, daten: d, morgen: true }, o)); if (!o.still) { await x.page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await x.page.waitForTimeout(750); } return x; };
const offen = page => page.evaluate(() => { const d = document.querySelector('#mgsheet'); return !!(d && d.open); });
const tippe = async (page, anteil) => { const r = await (await page.$('#mg-body .mg-s')).boundingBox(); await page.mouse.click(r.x + r.width * anteil, r.y + r.height / 2); await page.waitForTimeout(40); };
const seite = async (page, v) => { await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="' + v + '"]'); await page.waitForTimeout(100); };

lauf(async () => {
  const p = pruefer('Morgen-Abfrage und Schutz der Uhr'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const nur = process.env.NUR ? process.env.NUR.split(',') : null, teile = [];
  const teil = (n, f) => { if (!nur || nur.includes(n)) teile.push(f); };

  /* 1. Der ganze Weg: Blatt kommt von selbst, alles verdeckt, zwei Antworten, dann die Zahlen; gespeichert, nach dem Neuladen keine zweite Frage, Sicherung und Server tragen sie */
  teil('weg', async () => {
    const { browser, page, fehler } = await auf(daten(naechte()), um(8, 30));
    gleich('Blatt kommt von selbst mit der ersten Frage', [await offen(page), await text(page, '#mg-f')], [true, 'Wie hast du geschlafen?']);
    gleich('Regler ohne Zahl und Punkt, „Weiter“ gesperrt', await page.evaluate(() => { const b = document.querySelector('.mg-b'); return [document.querySelector('.mg-z').textContent, getComputedStyle(b.querySelector('em')).display, b.hasAttribute('aria-valuenow'), document.querySelector('[data-mg="ok"]').disabled]; }), ['Tippen oder ziehen', 'none', false, true]);
    gleich('Heute verdeckt: „?“ statt Erholung und Schlafscore', await bogen(page), ['?', '?']);
    await tippe(page, 0); const a = await text(page, '.mg-z'); await tippe(page, 1); const b = await text(page, '.mg-z'); await tippe(page, 0.67);
    gleich('Enden und Mitte: ganz links 1, ganz rechts 10, zwei Drittel 7', [a, b, await text(page, '.mg-z')], ['1', '10', '7']);
    { const r = await (await page.$('.mg-s')).boundingBox(); await page.mouse.move(r.x + r.width * 0.67, r.y + 4); await page.mouse.down(); await page.mouse.move(r.x + r.width * 0.45, r.y + 30, { steps: 4 }); await page.mouse.up(); await page.mouse.move(r.x + r.width, r.y);
      gleich('Ziehen folgt dem Finger, Loslassen hält den Wert (5)', await text(page, '.mg-z'), '5'); }
    await page.keyboard.press('ArrowRight').catch(() => {}); await page.focus('.mg-b'); await page.keyboard.press('ArrowRight');
    p.ok('Pfeiltasten stellen den Regler', ['6', '7'].includes(await text(page, '.mg-z')), await text(page, '.mg-z')); await tippe(page, 0.56);
    p.ok('Tippfläche des Reglers mindestens 44 hoch', (await (await page.$('.mg-b')).boundingBox()).height >= 44);
    await page.click('[data-mg="ok"]'); gleich('zweite Frage, wieder leer', [await text(page, '#mg-f'), await page.$eval('[data-mg="ok"]', x => x.disabled)], ['Wie erholt fühlst du dich?', true]);
    await page.click('#mg-zur'); gleich('zurück: die erste Antwort steht noch (6)', await text(page, '.mg-z'), '6'); await page.click('[data-mg="ok"]');
    await tippe(page, 0.78); await page.click('[data-mg="ok"]'); await page.waitForTimeout(300);
    gleich('gespeichert mit den Zahlen dieses Morgens', (await gespeichert(page)).T.mg, { [TK]: { s: 6, e: 8, sc: 100, er: 75 } });
    gleich('Blatt zu, die Zahlen sind da', [await offen(page), await bogen(page)], [false, ['75 gut', '100 optimal']]);
    await page.reload(); await page.waitForTimeout(250); await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an', server: { t: 0, s: 0 } })); await page.waitForTimeout(750);
    gleich('nach dem Neuladen: keine zweite Frage, Antwort noch da', [await offen(page), (await gespeichert(page)).T.mg[TK].e], [false, 8]);
    await page.evaluate(() => { window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.TrackHuelle.hochladen(); }); await page.waitForTimeout(300);
    const kd = await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && JSON.parse(m.docs['track-koerper']); });
    gleich('Server: Körperwert, Bedarf und beide Antworten in der Zeile von heute', kd && kd.tage.find(z => z[0] === TK).slice(-11, -5), [75, 480, 6, 8, null, null]);
    /* Sicherung im Browser speichern und in ein leeres Profil einlesen */
    { const A = await oeffnen({ url, uhr: um(13), daten: await gespeichert(page) }); await A.page.click('#gear'); await A.page.waitForTimeout(150); const dl = A.page.waitForEvent('download'); await A.page.click('#esheet .act[data-h="export"]'); const sich = require('fs').readFileSync(await (await dl).path(), 'utf8'); await A.browser.close();
      const B = await oeffnen({ url, uhr: um(13) }); await B.page.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(sich) }); await B.page.waitForTimeout(400);
      gleich('Sicherung getrennt eingelesen: die Antworten kommen mit', (await gespeichert(B.page)).T.mg, { [TK]: { s: 6, e: 8, sc: 100, er: 75 } }); fehler.push(...A.fehler, ...B.fehler); await B.browser.close(); }
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 1b. Abend-Frage (v342): von 20 bis 3 Uhr, wenn der Tag mindestens 4 Std Stress hat (16 Viertelstunden), im selben Blatt, einmal am Abend von selbst. Verdeckt nichts. */
  const mitStress = (n = 40, mg, E) => { const kp = naechte(); Object.assign(kp[TK], { sz: [30, 47, 9, 80, 0], sm: [300, 200, 60], sv: 3, sx: Array(n).fill(20) }); return daten(kp, { T: { mg: mg || { [TK]: { s: 6, e: 8 } } }, E: E || {} }); };
  teil('abend', async () => {
    const { browser, page, fehler } = await auf(mitStress(), um(20, 30));
    gleich('Blatt kommt von selbst: eine Frage, keine Punkte für eine zweite, „Fertig“ gesperrt', [await offen(page), await text(page, '#mg-title'), await text(page, '#mg-f'), await page.$$eval('#mg-body .mg-p', l => l.length), await text(page, '[data-mg="ok"]'), await page.$eval('[data-mg="ok"]', b => b.disabled)], [true, 'Guten Abend', 'Wie gestresst warst du heute?', 0, 'Fertig', true]);
    gleich('nichts verdeckt: Erholung und Schlafscore stehen da', (await bogen(page)).includes('?'), false);
    await tippe(page, 0.67); await page.click('[data-mg="ok"]'); await page.waitForTimeout(300);
    gleich('gespeichert neben den Antworten vom Morgen, mit dem Stress wach dieses Tages', [await offen(page), (await gespeichert(page)).T.mg, !!(await page.$('#v-heute .mg-k'))], [false, { [TK]: { s: 6, e: 8, a: 7, aw: 47 } }, false]);
    await page.reload(); await page.waitForTimeout(250); await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an', server: { t: 0, s: 0 } })); await page.waitForTimeout(750); gleich('nach dem Neuladen keine zweite Frage', await offen(page), false);
    await page.evaluate(() => { window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.TrackHuelle.hochladen(); }); await page.waitForTimeout(300);
    gleich('Server: Stress wach und Antwort in der Zeile von heute', await page.evaluate(k => { const m = window.__post.filter(x => x.art === 'server').pop(), d = m && JSON.parse(m.docs['track-koerper']); return d && [d.spalten.slice(-7, -5), d.tage.find(z => z[0] === k).slice(-7, -5)]; }, TK), [['stress_wach', 'gefuehl_stress_1_10'], [47, 7]]);
    const B = await oeffnen({ url, uhr: um(13) }), g = await gespeichert(page); await B.page.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(Object.assign({ app: 'takt', v: 1, exported: um(20).toISOString(), routines: [] }, g))) }); await B.page.waitForTimeout(400);
    const bt = (await gespeichert(B.page)).T; gleich('getrennt eingelesen: Antwort, Rohwerte und Regel kommen mit', [bt.mg[TK], bt.kp[TK].sx.length, bt.kp[TK].sv], [{ s: 6, e: 8, a: 7, aw: 47 }, 40, 3]); await B.browser.close();
    gleich('keine Fehler', fehler.concat(B.fehler), []); await browser.close();
  });
  teil('abendWann', async () => {
    const fall = async (d, uhr, tag = TK) => { const { browser, page, fehler } = await auf(d, uhr); await page.waitForTimeout(300); const r = [await offen(page), !!(await page.$('#v-heute .mg-k'))]; if (r[0]) { await tippe(page, 0); await page.click('[data-mg="ok"]'); await page.waitForTimeout(200); r.push((((await gespeichert(page)).T.mg || {})[tag] || {}).a || null); } await browser.close(); return r.concat(fehler.length); };
    const nein = [false, false, 0], nachts = new Date(2026, 11, 10, 1, 30), spaet = new Date(2026, 11, 10, 3, 0);
    const [a, b, c, d, e, f, g] = await Promise.all([fall(mitStress(), um(19, 59)), fall(mitStress(15), um(21)), fall(mitStress(40, { [TK]: { ax: 1 } }), um(21)), fall(mitStress(40, null, { mgb: 0 }), um(21)), fall(mitStress(), nachts), fall(mitStress(), spaet), fall(mitStress(16), um(20))]);
    gleich('keine Frage: vor 20 Uhr, unter 4 Stunden Messung, schon übersprungen, in den Einstellungen aus, ab 3 Uhr', [a, b, c, d, f], [nein, nein, nein, nein, nein]);
    gleich('Gegenfälle: um 20 Uhr mit genau 4 Stunden; um 1:30 gehört die Antwort zum Tag davor', [g, e], [[true, false, 1, 0].map((x, i) => i === 1 ? true : x), [true, true, 1, 0]]);
    /* schließen: Karte bleibt und führt zurück; Überspringen räumt sie weg; Schalter und Ergebnis nach 30 Abenden */
    const x = await auf(mitStress(), um(21)), p = x.page; await p.click('#mg-close'); await p.waitForTimeout(250); await p.reload(); await p.waitForTimeout(250); await p.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await p.waitForTimeout(800); gleich('geschlossen und App neu gestartet: kommt an diesem Abend nicht noch einmal von selbst', await offen(p), false); const k = await text(p, '#v-heute .mg-k .rt-t b'); await p.click('#v-heute .mg-k .rt-go'); await p.waitForTimeout(200); const w = await text(p, '#mg-f'); await p.click('[data-mg="x"]'); await p.waitForTimeout(250);
    gleich('geschlossen: Karte „Wie war dein Tag?“ führt zurück; Überspringen merkt nur das', [k, w, !!(await p.$('#v-heute .mg-k')), (await gespeichert(p)).T.mg[TK]], ['Wie war dein Tag?', 'Wie gestresst warst du heute?', false, { s: 6, e: 8, ax: 1 }]);
    await einstSeite(p, 'gewicht'); const sch = await p.$('#es-body [data-h="mgb"]'); if (sch) await sch.click(); await p.waitForTimeout(100); gleich('Schalter in den Einstellungen schaltet die Abend-Frage aus', [!!sch, (await gespeichert(p)).E.mgb], [true, 0]); gleich('keine Fehler', x.fehler, []); await x.browser.close();
    const mg = {}; const d30 = mitStress(); for (let i = 1; i <= 29; i++) { mg[vor(i)] = { a: 1 + i % 10, aw: 30 + (i % 10) * 3 }; } d30.T.mg = mg; const y = await auf(d30, um(21)); await y.page.waitForTimeout(300); await tippe(y.page, 0.56); await y.page.click('[data-mg="ok"]'); await y.page.waitForTimeout(250);
    gleich('nach 30 Abenden: das Ergebnis, die Zahl folgt dem Gefühl (gleiche Reihenfolge)', [await text(y.page, '#mg-title'), /30 Abende sind beantwortet/.test(await text(y.page, '#mg-body')), /Zusammenhang (0,9\d|1,00) · 30 Abende/.test(await text(y.page, '#mg-body')), /passt gut/.test(await text(y.page, '#mg-body'))], ['Gefühl und Zahlen', true, true, true]); gleich('keine Fehler', y.fehler, []); await y.browser.close();
  });
  /* 1c. Zweite Frage am Abend, nur an Tagen mit Training (v344, sein Ja 24.12.): im selben Blatt nach der ersten; bis je 30 Antworten da sind */
  teil('abendTraining', async () => {
    const trainiert = (n = 40, mg) => { const d = mitStress(n, mg); d.T.kp[TK].bt = Array(20).fill(0).concat([30]); Object.assign(d.T.kp[TK], { ba: [0], bv: 1, rp: 50 }); return d; }, frage = page => text(page, '#mg-f'), ok = async page => { await page.click('[data-mg="ok"]'); await page.waitForTimeout(250); };
    { const { browser, page, fehler } = await auf(trainiert(), um(20, 30));
      gleich('Tag mit Training: erst der Stress, zwei Punkte, „Weiter“', [await frage(page), await page.$$eval('#mg-body .mg-p i', l => l.length), await text(page, '[data-mg="ok"]')], ['Wie gestresst warst du heute?', 2, 'Weiter']);
      await tippe(page, 0.33); await ok(page); gleich('… dann die Anstrengung mit eigenen Enden, „Fertig“ gesperrt', [await frage(page), await text(page, '#mg-body .mg-e'), await text(page, '[data-mg="ok"]'), await page.$eval('[data-mg="ok"]', b => b.disabled)], ['Wie anstrengend war das Training?', '1 sehr leicht 10 maximal', 'Fertig', true]);
      await tippe(page, 0.78); await ok(page); gleich('beide gespeichert, Karte weg', [(await gespeichert(page)).T.mg[TK], !!(await page.$('#v-heute .mg-k'))], [{ s: 6, e: 8, a: 4, aw: 47, t: 8 }, false]);
      await page.reload(); await page.waitForTimeout(250); gleich('nach dem Neuladen noch da', (await gespeichert(page)).T.mg[TK].t, 8);
      await page.evaluate(() => { window.TrackHuelle.info({ app: '4.5', health: 'an', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.TrackHuelle.hochladen(); }); await page.waitForTimeout(300);
      gleich('Server: Punkte von Herz und Muskeln und die Antwort in der Zeile von heute', await page.evaluate(k => { const m = window.__post.filter(x => x.art === 'server').pop(), d = m && JSON.parse(m.docs['track-koerper']); return d && d.tage.find(z => z[0] === k).slice(-5, -2).map((v, i) => i ? v : v > 40 && v < 50); }, TK), [true, 0, 8]); gleich('keine Fehler', fehler, []); await browser.close(); }
    { const { browser, page, fehler } = await auf(trainiert(), um(21)); await tippe(page, 0.33); await ok(page); await page.click('[data-mg="x"]'); await page.waitForTimeout(250);
      gleich('zweite Frage übersprungen: Die erste Antwort bleibt, keine Karte mehr', [(await gespeichert(page)).T.mg[TK], !!(await page.$('#v-heute .mg-k'))], [{ s: 6, e: 8, a: 4, aw: 47, tx: 1 }, false]); gleich('keine Fehler', fehler, []); await browser.close(); }
    /* „Überspringen“ gilt nur der gezeigten Frage (Prüfer 24.12.): Die zum Training kommt noch */
    { const { browser, page, fehler } = await auf(trainiert(), um(21)); await page.click('[data-mg="x"]'); await page.waitForTimeout(250); const f = await frage(page); await tippe(page, 0.78); await ok(page);
      gleich('erste Frage übersprungen: Die zweite kommt trotzdem und wird gespeichert', [f, (await gespeichert(page)).T.mg[TK], !!(await page.$('#v-heute .mg-k'))], ['Wie anstrengend war das Training?', { s: 6, e: 8, t: 8, ax: 1 }, false]); gleich('keine Fehler', fehler, []); await browser.close(); }
    /* Nachmittags das Ergebnis angesehen: Abends kommt das Blatt trotzdem (Prüfer 24.12.) */
    { const mg = { [TK]: { s: 6, e: 8 } }; for (let i = 1; i <= 30; i++) mg[vor(i)] = { a: 1 + i % 10, aw: 40 }; const { browser, page, fehler } = await auf(trainiert(40, mg), um(16)); await einstSeite(page, 'gewicht'); await page.click('#es-body [data-h="aberg"]'); await page.waitForTimeout(200); const e = await text(page, '#mg-title'); await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
      await page.clock.setFixedTime(um(20, 5)); await page.click('.tab[data-view="training"]'); await page.click('.tab[data-view="heute"]'); await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an', server: { t: 0, s: 0 } })); await page.clock.runFor(900).catch(() => {}); await page.waitForTimeout(900); gleich('Ergebnis nachmittags angesehen, abends kommt die Frage von selbst', [e, await offen(page), await frage(page)], ['Gefühl und Zahlen', true, 'Wie anstrengend war das Training?']); gleich('keine Fehler', fehler, []); await browser.close(); }
    /* Stress schon beantwortet (30 Abende voll), heute trainiert: nur die Frage zum Training; ohne Training keine */
    const voll = heute => { const mg = { [TK]: { s: 6, e: 8 } }; for (let i = 1; i <= 30; i++) mg[vor(i)] = { a: 1 + i % 10, aw: 40 }; if (heute) mg[TK].t = heute; return mg; };
    { const { browser, page, fehler } = await auf(trainiert(40, voll()), um(21)); gleich('30 Abende voll, heute trainiert: nur die Frage zum Training', [await offen(page), await frage(page), await page.$$eval('#mg-body .mg-p', l => l.length), await text(page, '[data-mg="ok"]')], [true, 'Wie anstrengend war das Training?', 0, 'Fertig']);
      await page.click('#mg-close'); await page.waitForTimeout(250); gleich('Karte nennt sie', await text(page, '#v-heute .mg-k small'), 'Eine Frage zum Training'); await einstSeite(page, 'gewicht'); const e = await text(page, '#es-body'); gleich('Einstellungen: Ergebnis zum Stress und der Schalter fürs Training', [/Ergebnis ansehen/.test(e), /Abends nach dem Training fragen/.test(e), /Bisher 30 Abende, 0 Trainings/.test(e)], [true, true, true]);
      await page.click('#es-body [data-h="aberg"]'); await page.waitForTimeout(250); gleich('„Ergebnis ansehen“ zeigt das Ergebnis, auch wenn noch eine Frage offen ist', await text(page, '#mg-title'), 'Gefühl und Zahlen'); gleich('keine Fehler', fehler, []); await browser.close(); }
    { const a = await auf(mitStress(40, voll()), um(21)), b = await auf(trainiert(40, voll(7)), um(21)), c = await auf(trainiert(10, { [TK]: { s: 6, e: 8 } }), um(21)); gleich('Gegenfälle: ohne Training und schon beantwortet keine Frage; wenig Stress-Messungen: nur Training', [await offen(a.page), await offen(b.page), await frage(c.page)], [false, false, 'Wie anstrengend war das Training?']); gleich('keine Fehler', a.fehler.concat(b.fehler, c.fehler), []); await Promise.all([a, b, c].map(x => x.browser.close())); }
  });
  /* 2. Schließen ohne Antwort: bleibt verdeckt, die Karte und die Bögen führen zurück; Überspringen deckt auf und zählt nicht */
  teil('zu', async () => {
    const { browser, page, fehler } = await auf(daten(naechte()), um(8, 30));
    await page.click('#mg-close'); await page.waitForTimeout(250);
    gleich('geschlossen: Karte da, weiter verdeckt, kein Rat', [await offen(page), !!(await page.$('#v-heute .mg-k')), await bogen(page), /trainieren|Training|locker/.test(await text(page, '#v-heute .rt:not(.mg-k)'))], [false, true, ['?', '?'], false]);
    await seite(page, 'erholung'); gleich('Seite Erholung verdeckt, auch der Schlafscore', [await text(page, '#v-gewicht .er-kopf b'), await text(page, '#v-gewicht .gwk[data-g="zuschlaf"] b')], ['? | Erst dein Gefühl', '?']);
    await page.click('#v-gewicht .gwk[data-g="zuschlaf"]'); await page.waitForTimeout(150); gleich('Tipp auf den verdeckten Score öffnet die Fragen', await offen(page), true); await blaetterZu(page);
    await seite(page, 'nacht'); gleich('Seite Schlaf verdeckt', await text(page, '#v-gewicht .sb-breit .sb-bz'), '?');
    await page.click('#v-gewicht [data-g="prev"]'); await page.waitForTimeout(100); gleich('Gegenfall: die Nacht davor ist nicht verdeckt', await text(page, '#v-gewicht .sb-breit .sb-bz b'), '100');
    await bereich(page, 'heute'); await page.click('#v-heute .tr-k[data-v="erholung"]'); await page.waitForTimeout(150); gleich('Tipp auf den Bogen öffnet die Fragen', await offen(page), true);
    await page.click('[data-mg="x"]'); await page.waitForTimeout(250);
    gleich('Übersprungen: aufgedeckt, gemerkt, ohne Antwort', [await bogen(page), (await gespeichert(page)).T.mg], [['75 gut', '100 optimal'], { [TK]: { x: 1 } }]);
    await einstSeite(page, 'gewicht'); p.ok('Einstellungen: übersprungene Tage zählen nicht („Bisher 0“)', /Bisher 0\./.test(await text(page, '#es-body')), await text(page, '#es-body'));
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 3. Wann nicht gefragt wird: ab 12 Uhr, vor 4 Uhr, ohne die Nacht von heute, abgeschaltet, ohne Health, nach 30 Antworten */
  teil('nicht', async () => {
    const dreissig = {}; for (let i = 1; i <= 30; i++) dreissig[vor(i)] = { s: 5, e: 5 }; const ohne = naechte(); delete ohne[TK];
    const fall = async (d, uhr, info) => { const x = await oeffnen({ url, uhr, skript: huelle, daten: d, morgen: true }); await x.page.evaluate(i => window.TrackHuelle.info(i), info || { app: '4.5', health: 'an' }); await x.page.waitForTimeout(750); const r = [await offen(x.page), !!(await x.page.$('#v-heute .mg-k')), (await bogen(x.page)).includes('?')]; await x.browser.close(); return r.concat(x.fehler.length); };
    const nein = [false, false, false, 0], [a, b, c, d, e] = await Promise.all([fall(daten(naechte()), um(12, 0)), fall(daten(ohne), um(8)), fall(daten(naechte(), { E: { mga: 0 } }), um(8)), fall(daten(naechte()), um(8), { app: '4.5', health: 'nein' }), fall(daten(naechte(), { T: { mg: dreissig } }), um(8))]);
    gleich('ab 12 Uhr nicht', a, nein); gleich('ohne die Nacht von heute nicht', b, nein); gleich('abgeschaltet nicht', c, nein); gleich('ohne Health nicht, nichts bleibt verdeckt', d, nein); gleich('nach 30 Antworten nicht mehr', e, nein);
    const x = await auf(daten(naechte()), um(11, 59)); gleich('Gegenfall: um 11:59 noch', await offen(x.page), true); await x.browser.close();
  });
  /* 4. Nach 30 Antworten das Ergebnis: Gefühl für die Erholung folgt den HRV-Nächten genau, für den Schlaf gar nicht (Score immer 100: kein Zusammenhang) */
  teil('ergebnis', async () => {
    const mg = {}, kp = naechte(); for (let i = 1; i <= 29; i++) mg[vor(i)] = { s: 1 + i % 10, e: 5 };
    const { browser, page, fehler } = await auf(daten(kp, { T: { mg } }), um(8)); await tippe(page, 0.5); await page.click('[data-mg="ok"]'); await tippe(page, 0.5); await page.click('[data-mg="ok"]'); await page.waitForTimeout(300);
    gleich('Die 30. Antwort zeigt gleich das Ergebnis', [await offen(page), await text(page, '#mg-title'), Object.keys((await gespeichert(page)).T.mg).length], [true, 'Gefühl und Zahlen', 30]);
    p.ok('… mit einem Satz je Zahl, ohne „NaN“', /Schlafscore Zusammenhang 0,00 · 30 Morgen passt nicht/.test(await text(page, '.mg-erg')) && !/NaN/.test(await text(page, '#mg-body')), await text(page, '.mg-erg'));
    await blaetterZu(page); await einstSeite(page, 'gewicht'); await page.click('#es-body [data-h="mgerg"]'); await page.waitForTimeout(200); gleich('Einstellungen führen wieder zum Ergebnis', await offen(page), true);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 5. Unbrauchbares fällt beim Laden weg */
  teil('norm', async () => {
    const mg = { [vor(1)]: { s: 11, e: 5 }, [vor(2)]: { s: 5.5, e: 5 }, [vor(3)]: { s: 3, e: 4, sc: 80 }, kaputt: { s: 1, e: 1 }, [vor(4)]: { x: 1 }, [vor(5)]: 7 }, kp = naechte(nacht(0, 8, { nu: 5, nw: 'a', nm: -1, sn: 2000 }));
    const { browser, page, fehler } = await oeffnen({ url, uhr: um(13), daten: daten(kp, { T: { mg } }) }); await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="gewicht"]').catch(() => {}); await page.click('#v-gewicht [data-w="add"]'); await page.fill('#w-val', '80,0'); await page.click('#w-save'); await page.waitForTimeout(150);
    const g = (await gespeichert(page)).T, x = g.kp[TK]; gleich('nur gültige Antworten und Nachtwerte bleiben', [g.mg, x.nu, x.nw, x.nm, x.sn], [{ [vor(3)]: { s: 3, e: 4, sc: 80 }, [vor(4)]: { x: 1 } }, undefined, undefined, undefined, undefined]);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* 6. Uhr leer: Die Nacht endet um 03:10, üblich 07:10, danach fehlt der Puls. Keine Zahl, sondern die Frage; „noch geschlafen“ → nur der Körper; Rückgängig; „Ja, wach“ → zählt */
  const kurz = () => naechte(nacht(0, 4)), puls = (page, l) => page.evaluate(([l, m0]) => { window.TrackHuelle.nacht({ tag: 'stress', hr: l.map(m => [m0 + m * 6e4, 55]), hv: [], hz: [], st: [] }); }, [l, new Date(2026, 11, 9).getTime()]);
  const reihe = (a, b, s = 5) => { const l = []; for (let m = a; m <= b; m += s) l.push(m); return l; };
  teil('leer', async () => {
    const { browser, page, fehler } = await auf(daten(kurz()), um(9, 30), { morgen: false });
    gleich('solange die Pulswerte des Tages fehlen: keine Frage auf Verdacht', !!(await page.$('#v-heute .nfr')), false);
    await puls(page, reihe(0, 185).concat(reihe(480, 505))); await page.waitForTimeout(150);
    gleich('Lücke nach 03:10: Frage auf Heute, keine Zahlen', [await text(page, '#v-heute .nfr b'), await bogen(page)], ['Warst du um 03:10 schon wach?', ['– offen', '– offen']]);
    await seite(page, 'nacht'); gleich('dieselbe Frage auf der Seite Schlaf', [!!(await page.$('#v-gewicht .nfr')), await text(page, '#v-gewicht .sb-breit .sb-bz')], [true, '– offen']);
    await page.click('#v-gewicht [data-nfr="nu"]'); await page.waitForTimeout(150);
    gleich('„Noch geschlafen“: der Score entfällt, die Bilanz lässt die Nacht weg', [await text(page, '#v-gewicht .sb-breit .sb-bz'), await text(page, '#v-gewicht .gwk[data-v="bil"] b')], ['– unvollständig', '±0:00Std']);
    await seite(page, 'erholung'); gleich('Erholung: nur der Körper (75), der Satz sagt es', [await text(page, '#v-gewicht .kp b'), await text(page, '#v-gewicht .er-kt > span')], ['75', 'Nacht unvollständig, nur der Körper zählt · bereit für hartes Training | Körper 75']);
    await page.click('#toast button'); await page.waitForTimeout(200); gleich('Rückgängig: die Frage steht wieder da', [!!(await page.$('#v-gewicht .nfr')), (await gespeichert(page)).T.kp[TK].nu], [true, undefined]);
    await page.click('#v-gewicht [data-nfr="nw"]'); await page.waitForTimeout(150); const nb = nacht(0, 4).nb;
    /* 4 von 8 Std → 75 · 0,5 = 37,5 → 38; Score: 50 % → −100 */
    gleich('„Ja, wach“: die Nacht zählt als kurz (38), gemerkt für dieses Ende', [await text(page, '#v-gewicht .kp b'), (await gespeichert(page)).T.kp[TK].nw === nb], ['38', true]);
    await page.evaluate(([d, na, nb]) => window.TrackHuelle.form({ kp: [{ d, na, nb, sl: 480, pr: 120, pk: 240, pt: 120 }] }), [TK, nacht(0).na, nacht(0).nb]); await page.waitForTimeout(200);
    gleich('Liefert die Uhr den Rest der Nacht nach, gilt die volle Nacht', await text(page, '#v-gewicht .kp b'), '75');
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* v358, System-Audit (an v357 rot). a) Die offene Frage überlebt Mitternacht: Bis v357 galt die halbe Nacht ab dem nächsten Tag als echte kurze Nacht (Score 0, Erholung 38) */
  teil('auditFrage', async () => {
    const { browser, page, fehler } = await auf(daten(kurz()), um(9, 30), { morgen: false }); await puls(page, reihe(0, 185).concat(reihe(480, 505))); await page.waitForTimeout(150); await bereich(page, 'gewicht'); await page.waitForTimeout(150);
    const g = await gespeichert(page), nb = nacht(0, 4).nb; gleich('offene Frage: an der Nacht gemerkt', g.T.kp[TK].nx, nb); await browser.close();
    const x = await auf(g, new Date(2026, 11, 10, 13, 0), { morgen: false }); await seite(x.page, 'nacht'); const los = async () => [await text(x.page, '#v-gewicht .sb-breit .sb-bz'), !!(await x.page.$('#v-gewicht .nfr'))];
    if (!(await x.page.$('#v-gewicht .nfr'))) { await x.page.click('#v-gewicht [data-g="prev"]').catch(() => {}); await x.page.waitForTimeout(100); }
    gleich('am nächsten Tag: weiter keine Zahl, die Frage steht noch da; die Bilanz lässt die Nacht weg', [await los(), await text(x.page, '#v-gewicht .gwk[data-v="bil"] b')], [['– offen', true], '±0:00Std']);
    await x.page.click('#v-gewicht [data-nfr="nw"]'); await x.page.waitForTimeout(150); gleich('Gegenfall: „Ja, wach“ am nächsten Tag → sie zählt', (await text(x.page, '#v-gewicht .sb-breit .sb-bz')).startsWith('0'), true); gleich('keine Fehler', fehler.concat(x.fehler), []); await x.browser.close();
    /* b) Uhr erst um 04:00 angelegt, üblich 23:00: Der Puls beginnt mit der Nacht, davor nichts. Bis v357 nie gefragt. Gegenfall: Puls schon seit Mitternacht (spät ins Bett) */
    const spaet = nacht(0, 3, { na: new Date(2026, 11, 9, 4, 0).getTime(), nb: new Date(2026, 11, 9, 7, 10).getTime() }), fall = async l => { const y = await auf(daten(naechte(spaet)), um(9, 30), { morgen: false }); await puls(y.page, l); await y.page.waitForTimeout(150); const r = await text(y.page, '#v-heute .nfr b'); await y.browser.close(); return r; };
    gleich('Uhr spät angelegt: Frage; Gegenfall: Puls lief schon vorher → keine', [await fall(reihe(238, 565)), await fall(reihe(0, 565))], ['Hast du vor 04:00 schon geschlafen?', '']);
  });
  /* c) Der Rat (erRat), überall derselbe */
  teil('auditRat', async () => {
    const mehr = (i, x) => Object.assign({ no: 96 + (i % 3) * 0.2, nr: 14 + (i % 3) * 0.3, nt: 34.5 + (i % 3) * 0.1 }, x), n = heute => { const kp = naechte(nacht(0, 8, mehr(1, heute))); for (let i = 1; i <= 30; i++) Object.assign(kp[vor(i)], mehr(i)); return kp; };
    const plan = { K: { ex: { a: { n: 'Bankdrücken' } }, plans: { p1: { n: 'Tag A', items: [{ id: 'a', sets: 3 }] } }, log: { [vor(3)]: { a: [[60, 8]] } }, meta: { [vor(3)]: { dur: 3600, plan: 'p1' } } } };
    const fall = async (heute, uhr = um(13), d = {}) => { const q = Object.assign(daten(n(heute)), JSON.parse(JSON.stringify(plan))); if (d.f) d.f(q); const x = await auf(q, uhr, { morgen: false }); const h = await text(x.page, '#v-heute .rt'); await seite(x.page, 'erholung'); const r = [await text(x.page, '#v-gewicht .er-kt > span'), h, await x.page.$$eval('#v-gewicht .gwk.aus', l => l.length), await text(x.page, '#v-gewicht .kp b'), await text(x.page, '#v-gewicht .er-rech')]; await x.browser.close(); return r; };
    /* Atmung 16 (Median 14,3; Schwankung 1,52 · 17 · 0,3 ÷ 27 = 0,287, mindestens 0,4 → +4,25 → −18) und Temperatur +1: zwei rote Kacheln, HRV und Puls normal → 57 */
    const [krank, eine, gut] = await Promise.all([fall({ nr: 16, nt: 35.6 }), fall({ nr: 16 }), fall({})]);
    p.ok('zwei auffällige Vitalwerte: „heute locker oder Pause“, auf der Seite und auf Heute, obwohl die Zahl über 30 liegt', /Atemfrequenz und Temperatur auffällig|Temperatur und Atemfrequenz auffällig/.test(krank[0]) && /heute locker oder Pause/.test(krank[0]) && +krank[3] === 57 && krank[2] === 2 && /locker oder Pause/i.test(krank[1]), JSON.stringify(krank));
    p.ok('Gegenfall: einer allein → „normal trainieren“; alles normal → „bereit für hartes Training“', /normal trainieren/.test(eine[0]) && !/Pause/.test(eine[0]) && /bereit für hartes Training/.test(gut[0]) && gut[3] === '75', JSON.stringify([eine, gut]));
    /* Temperatur tiefer ist kein Krankheitszeichen */
    const kalt = await fall({ nr: 16, nt: 33.4 }); p.ok('tiefe Temperatur zählt nicht als Zeichen', !/Pause/.test(kalt[0]), kalt[0]);
    /* Schon gelaufen (30 min Ø 150): kein „bereit für hartes Training“ mehr */
    const lauf1 = await fall({}, um(20), { f: q => { q.T.runs = { r: { d: TK, m: 5000, s: 1800, hr: 150, a: 'is', k: 'out' } }; Object.assign(q.T.kp[TK], { rp: 52, hh: Array.from({ length: 23 }, (_, s) => s === 22 ? 30 : 0) }); } });
    p.ok('nach dem Training kein Rat mehr, weder auf der Seite noch auf Heute', !/bereit|trainieren|Pause/i.test(lauf1[0] + lauf1[1]), JSON.stringify(lauf1));
    /* Die Rechnung darunter geht auf: Körper · Schlaf − Nächte davor = Zahl */
    { const kp = n({}); for (let i = 1; i <= 6; i++) Object.assign(kp[vor(i)], nacht(i, 6), mehr(i)); const x = await auf(daten(kp), um(13), { morgen: false }); await seite(x.page, 'erholung'); const z = await text(x.page, '#v-gewicht .er-rech'), m = /Körper (\d+).*Nächte.davor.−(\d+)/.exec(z), e = +(await text(x.page, '#v-gewicht .kp b')); p.ok('die Rechnung nennt den Abzug für die Nächte davor und geht auf', !!m && +m[1] - +m[2] === e, z + ' = ' + e); await x.browser.close(); }
    /* Vor der 15. Nacht steht, wie viele fehlen */
    { const kp = naechte(); for (let i = 11; i <= 30; i++) delete kp[vor(i)]; const x = await auf(daten(kp), um(13), { morgen: false }); await seite(x.page, 'erholung'); p.ok('nach zehn Nächten: „noch 4“', /Die Erholung kommt nach 14 Nächten, noch 4\./.test(await text(x.page, '#v-gewicht')), (await text(x.page, '#v-gewicht')).slice(0, 200)); await x.browser.close(); }
    /* Das Normal sinkt über Wochen: 28 Nächte mit HRV 40 und Puls 60 gegen 61 bis 120 davor mit 50 und 54 */
    { const kp = {}; for (let i = 120; i >= 0; i--) { const j = i % 3; kp[vor(i)] = nacht(i, 8, i < 28 ? { nv: [38, 40, 42][j], nh: 60 + j - 1, nq: 58 } : { nv: [47, 50, 53][j], nh: 54 + j - 1, nq: 52 }); } const lies = async k => { const x = await auf(daten(k), um(13), { morgen: false }); await seite(x.page, 'erholung'); const t = await text(x.page, '#v-gewicht .er-ab'); await x.browser.close(); return t; };
      gleich('Hinweis, wenn das eigene Normal über Wochen schlechter wird', await lies(kp), 'Dein Normal wird seit Wochen schlechter: Puls der Nacht 60 statt 54, HRV 40 statt 50 ms.'); for (let i = 0; i < 28; i++) Object.assign(kp[vor(i)], { nv: 50, nh: 54, nq: 52 }); gleich('Gegenfall: gleich geblieben → kein Hinweis', await lies(kp), ''); }
  });
  /* d) Schichtdienst: Aufwachen im Wechsel 07:10 und 15:10 → keine Uhrzeit für heute Abend (bis v357 der Schnitt aus beidem). Gegenfall: ± 30 min → Uhrzeit */
  teil('auditSchicht', async () => {
    const fall = async h => { const kp = {}; for (let i = 30; i >= 0; i--) { const s = i % 2 ? h * 36e5 : 0, y = nacht(i); y.na += s; y.nb += s; kp[vor(i)] = y; } const x = await auf(daten(kp), um(18), { morgen: false }); await seite(x.page, 'nacht'); const t = await text(x.page, '#v-gewicht .gwk[data-v="bedarf"]'); await x.browser.close(); return /einschlafen \d/.test(t); };
    gleich('keine Schlafenszeit bei Schichtdienst; Gegenfall bei ± 30 min', [await fall(8), await fall(0.5)], [false, true]);
  });
  /* 7. Gegenfälle der Frage: Puls läuft weiter (wirklich früh wach) · nur 80 min früher · Nacht zu Ende, Puls kommt gleich danach */
  teil('gegen', async () => {
    const fall = async (std, l) => { const x = await auf(daten(naechte(nacht(0, std))), um(8, 30), { morgen: false }); await puls(x.page, l); await x.page.waitForTimeout(150); const r = [!!(await x.page.$('#v-heute .nfr')), (await bogen(x.page))[0]]; await x.browser.close(); return r; };
    const [a, b, c] = await Promise.all([fall(4, reihe(0, 505)), fall(8 - 80 / 60, reihe(0, 345).concat(reihe(480, 505))), fall(6.4, reihe(0, 330))]);
    gleich('früh wach, Puls läuft weiter: keine Frage, die Nacht zählt', a, [false, '38 mäßig']);
    gleich('nur 80 min früher wach: keine Frage', b[0], false); gleich('96 min früher und danach kommt gar nichts mehr (Akku leer): Frage', c[0], true);
  });
  /* 8. Noch unterwegs: kurz nach dem Aufwachen fehlt die HRV, dann nur die halbe Pulskurve; Gegenfall: 90 min nach dem Aufwachen zeigt die App, was da ist */
  teil('weiter', async () => {
    const halb = nacht(0); delete halb.nv;
    const { browser, page, fehler } = await auf(daten(naechte(halb)), um(7, 20), { morgen: false });
    gleich('ohne HRV zehn Minuten nach dem Aufwachen: „unterwegs“ statt einer Zahl', await bogen(page), ['– unterwegs', '– unterwegs']);
    await seite(page, 'erholung'); gleich('Seite Erholung sagt, warum', await text(page, '#v-gewicht .er-kt b'), 'Wird noch übertragen');
    const kurve = bis => page.evaluate(([d, a, n]) => window.TrackHuelle.nacht({ tag: d, hr: Array.from({ length: n }, (_, i) => [a + i * 5 * 6e4, 52]), hv: [[a + 6e6, 50]], hz: [], o2: [], rr: [], ph: [[a, a + 6e5, 2]] }), [TK, halb.na, bis]);
    await page.evaluate(d => window.TrackHuelle.form({ kp: [{ d, nv: 50 }] }), TK); await kurve(60); await page.waitForTimeout(200);
    gleich('HRV da, Puls erst bis zur Mitte der Nacht: weiter unterwegs', await text(page, '#v-gewicht .er-kt b'), 'Wird noch übertragen');
    await kurve(98); await page.waitForTimeout(200); gleich('Puls bis zum Ende: die Zahl steht da (75), HRV-Messungen gezählt', [await text(page, '#v-gewicht .kp b'), (await gespeichert(page)).T.kp[TK].nm], ['75', 1]);
    gleich('keine Fehler', fehler, []); await browser.close();
    const x = await auf(daten(naechte(halb)), um(8, 45), { morgen: false }); await seite(x.page, 'erholung');
    gleich('Gegenfall: nach 95 min ohne HRV zählt der Ruhepuls allein, mit Vermerk', [await text(x.page, '#v-gewicht .kp b'), /ohne HRV/.test(await text(x.page, '#v-gewicht .er-kt'))], ['75', true]); await x.browser.close();
  });
  /* 9. Geteilte Nacht: Hauptschlaf 23:00–03:10, dann über 90 min wach, noch 3 Std Schlaf (sl 420). Vormittags zählt beides; Gegenfall: derselbe Schlaf erst am Nachmittag (Mittagsschlaf) zählt nicht */
  teil('geteilt', async () => {
    const fall = async (uhr, sl) => { const ohne = naechte(); delete ohne[TK]; const x = await auf(daten(ohne), uhr, { morgen: false }); await x.page.evaluate(o => window.TrackHuelle.form({ kp: [o] }), Object.assign({ d: TK }, nacht(0, 4), { sl })); await x.page.waitForTimeout(200); await seite(x.page, 'nacht');
      const r = [await text(x.page, '#v-gewicht .n-hero .num'), await text(x.page, '#v-gewicht .nw-zeit'), (await gespeichert(x.page)).T.kp[TK].sn]; await x.browser.close(); return r; };
    const [a, b, c] = await Promise.all([fall(um(9), 420), fall(um(16), 420), fall(um(9), 255)]);
    gleich('zweiter Schlaf der Nacht zählt mit: 7:00, der Rest steht dahinter', a, ['7:00', '23:00–03:10 · dazu 3:00 Std', 420]);
    gleich('Gegenfall: um 16 Uhr könnte es ein Mittagsschlaf sein → nur der Hauptschlaf', b, ['4:00', '23:00–03:10', undefined]);
    gleich('Gegenfall: 15 min Unterschied sind Rundung, nichts wird gespeichert', c, ['4:00', '23:00–03:10', undefined]);
  });
  /* 10. Grenztage: dieselben 60 Nächte (auf um 07:10 Ortszeit, 7:30 Schlaf, 10 min wach) vor Monats- und Jahresende, Schalttag und Zeitumstellung. v358: Vor jeder freien Nacht fehlen 30 min → sie zählt halb, n = 8 bis 8,5 → 480 − 30 · 8 ÷ 18 = 466,7 → Bedarf 465.
     Geschlafen laut Phasen 451 → 14 ÷ 465 · 200 = 6 → Score 94; Erholung 75 · 0,96989 · (1 − 0,03011 ÷ 2) = 71,6 → 72 (bis v357 Bedarf 7:30, 100 und 75), der Eintrag unter dem richtigen Tag. Die Zeitumstellung verschiebt das Einschlafen nach Ortszeit um eine
     Stunde und kostet nichts (bis v351 im Herbst 3 Punkte) */
  teil('grenz', async () => {
    const fall = async ([j, m, t]) => { const kp = {}; for (let i = 60; i >= 0; i--) { const nb = new Date(j, m - 1, t - i, 7, 10).getTime(), q = i % 3; kp[key(new Date(j, m - 1, t - i))] = nacht(0, 7.5, { nb, na: nb - 460 * 6e4, nv: i ? [40, 50, 62.5][q] : 50, nq: i ? [50, 52, 54][q] : 52 }); }
      const x = await auf(daten(kp), new Date(j, m - 1, t, 9, 0)); const da = await offen(x.page); await tippe(x.page, 0.5); await x.page.click('[data-mg="ok"]'); await tippe(x.page, 0.5); await x.page.click('[data-mg="ok"]'); await x.page.waitForTimeout(250);
      const mg = (await gespeichert(x.page)).T.mg, T = key(new Date(j, m - 1, t)); await seite(x.page, 'erholung'); const r = [da, Object.keys(mg).join() === T, mg[T] && mg[T].sc, mg[T] && mg[T].er, / von 7:45 Std/.test(await text(x.page, '#v-gewicht .er-rech')), x.fehler.length]; await x.browser.close(); return r; };
    for (const g of [[[2026, 12, 31], [2027, 1, 1], [2027, 2, 28], [2027, 3, 1]], [[2028, 2, 29], [2028, 3, 1], [2027, 3, 28], [2026, 10, 25]]]) await Promise.all(g.map(async d => gleich('Grenztag ' + d.join('-') + ': Blatt, Tag, Score, Erholung, Bedarf 7:45', await fall(d), [true, true, 94, 72, true, 0])));
  });
  /* 11. Funde des unabhängigen Prüfers zu v335 (23.12.), je mit Gegenfall; am Stand v335 rot */
  const satz = (page, i = 0) => page.$$eval('#v-gewicht .sb-satz', (l, i) => l[i] ? l[i].innerText.replace(/\s+/g, ' ').trim() : '', i);
  teil('fund1', async () => {
    /* Geteilt 4 + 3 Std: Dauer 420 von 480 → 12,5 % fehlen → −25. v358: Dazwischen lag er über 90 min wach, das steht nicht in pw: Abzug, was der weitere Schlaf gutmacht (100 − 25), höchstens die vollen 20 → 55
       (bis v357 75: 95 min wach gaben mehr Punkte als 85). Ohne zweiten Block 4 Std: −100 → 0 */
    const { browser, page, fehler } = await auf(daten(naechte(nacht(0, 4, { sn: 420 }))), um(13)); await seite(page, 'nacht');
    gleich('Geteilte Nacht: das Ende des ersten Blocks ist keine Aufwachzeit', [await text(page, '#v-gewicht .sb-breit .sb-bz b'), /früher wach/.test(await satz(page))], ['55', false]);
    /* Schlafenszeit für Donnerstag: Aufwachen werktags im Schnitt weiter 07:10, die geteilte Nacht verschiebt ihn nicht. Bilanz 6 · 0 − 60 = −60 → +15 → 495 ÷ 0,98 = 505,1 → 22:45 */
    await page.click('#v-gewicht .gwk[data-v="bedarf"]'); await page.waitForTimeout(250); gleich('… und nicht im Schnitt der Aufwachzeiten', /werktags Ø 07:10/.test(await text(page, '#sl-body .sub')), true); await blaetterZu(page);
    gleich('keine Fehler', fehler, []); await browser.close();
    /* Zwei kurze Blöcke (2:30 bis 01:40, später noch 2 Std): zusammen 4:30 → eine Nacht; Gegenfall ohne sn: ein Nickerchen, keine Nacht */
    const zwei = async sn => { const x = await auf(daten(naechte(nacht(0, 2.5, sn ? { sn } : {}))), um(13)); await seite(x.page, 'nacht'); const r = await text(x.page, '#v-gewicht .n-hero .num'); await x.browser.close(); return r; };
    gleich('Zwei kurze Blöcke sind zusammen eine Nacht (4:30); Gegenfall: ein Nickerchen allein nicht (gestern 8:00)', [await zwei(270), await zwei(0)], ['4:30', '8:00']);
  });
  teil('fund2', async () => {
    /* HRV heute 30 statt um 50 (Schwankung aus den 27 nächsten von 30 Nächten: ln 1,25 · 17 ÷ 27 · 1,52 = 0,21356 → −2,39 → halb −1,20 → 75 − 17,9 = 57). Ältere Uhr: 5 Messungen je Nacht, heute 1. Neue Uhr: 90 gegen 3 → ohne HRV 75.
       Dichte Uhr, eine Nacht mit nur 10 statt 90: zählt trotzdem */
    const uhr = async (h, f) => { const kp = naechte(nacht(0, 8, { nv: 30, nm: h })); for (const d in kp) if (d !== TK) kp[d].nm = f; const x = await auf(daten(kp), um(13)); await seite(x.page, 'erholung'); const r = [await text(x.page, '#v-gewicht .kp b'), /ohne HRV/.test(await text(x.page, '#v-gewicht .er-kt'))]; await x.browser.close(); return r; };
    const [a, b, c] = await Promise.all([uhr(1, 5), uhr(90, 3), uhr(10, 90)]);
    gleich('Ältere Uhr, 1 statt 5 Messungen: die schlechte HRV zählt', a, ['57', false]); gleich('Gegenfall: neue Uhr (90 gegen 3) → ohne HRV', b, ['75', true]); gleich('Eine Nacht mit wenig Messungen ist keine neue Uhr', c, ['57', false]); gleich('v358: nur 9 statt 90 Messungen: eine Handvoll verschiebt die Zahl zufällig, der Ruhepuls zählt allein', await uhr(9, 90), ['75', true]);
  });
  teil('fund3', async () => {
    const kp = naechte(nacht(0, 8, { nv: 30, nq: 60 })), hh = Array(25).fill(0); hh[20] = 60; for (let i = 0; i <= 14; i++) Object.assign(kp[vor(i)], { rp: 50, hh });
    const { browser, page, fehler } = await auf(daten(kp, { E: { tf: 1 } }), um(8, 30)); await page.click('#mg-close'); await page.waitForTimeout(250);
    const ziel = () => page.$eval('#v-heute .tr-k[data-v="belastung"]', k => !!k.querySelector('.tr-s'));   // v358: ohne Trainingsplan kein Ziel, sondern „kein Training“ oder „trainiert“; vor der Antwort nichts
    gleich('Abfrage offen: Heute zeigt kein Ziel der Belastung (es hängt an der Erholung)', await ziel(), false);
    await seite(page, 'belastung'); gleich('… auf der Seite Belastung steht, warum', /Ziel nach deiner Antwort/.test(await text(page, '#v-gewicht .bl-hero')), true);
    const doc = async () => { await page.evaluate(() => { window.TrackHuelle.info({ app: '4.5', health: 'an', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.TrackHuelle.hochladen(); }); await page.waitForTimeout(300); return page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return !!JSON.parse(m.docs['track-heute']).koerper.hinweis; }); };
    gleich('… Claude bekommt den Hinweis, die Zahlen nicht zu nennen', await doc(), true);
    await blaetterZu(page); await bereich(page, 'heute'); await page.click('#v-heute .mg-k .rt-go'); await page.click('[data-mg="x"]'); await page.waitForTimeout(250);
    gleich('Gegenfall: nach dem Überspringen sind Wort da und Hinweis weg', [await ziel(), await doc()], [true, false]);
    gleich('keine Fehler', fehler, []); await browser.close();
  });
  teil('fund5', async () => {
    /* Gerät: „Ja, wach“; die ältere Sicherung derselben Nacht: „Nein“. Gegenfall: Gerät ohne Antwort übernimmt die aus der Datei */
    const lesen = async g => { const n = nacht(0, 4), x = await auf(daten(naechte(Object.assign({}, n, g))), um(13)); await x.page.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(Object.assign({ app: 'takt', version: 1 }, daten(naechte(Object.assign({}, n, { nu: n.nb })))))) }); await x.page.waitForTimeout(400); const k = (await gespeichert(x.page)).T.kp[TK]; await x.browser.close(); return [k.nu === n.nb, k.nw === n.nb]; };
    gleich('Einlesen: die Antwort auf dem Gerät gilt', await lesen({ nw: nacht(0, 4).nb }), [false, true]); gleich('Gegenfall: ohne Antwort auf dem Gerät gilt die der Sicherung', await lesen({}), [true, false]);
  });
  teil('fund6', async () => {
    const { browser, page, fehler } = await auf(daten(kurz()), um(9, 30), { morgen: false }); await puls(page, reihe(0, 185).concat(reihe(480, 565))); await page.waitForTimeout(150); await seite(page, 'nacht');
    gleich('Frage offen: Bilanz und Bedarf ohne diese Nacht', [await text(page, '#v-gewicht .gwk[data-v="bil"] b'), await text(page, '#v-gewicht .gwk[data-v="bedarf"] b')], ['±0:00Std', '8:00Std']);
    await page.click('#v-gewicht [data-nfr="nw"]'); await page.waitForTimeout(150); gleich('Gegenfall: „Ja, wach“ → sie zählt (−4:00, Bedarf 9:00)', [await text(page, '#v-gewicht .gwk[data-v="bil"] b'), await text(page, '#v-gewicht .gwk[data-v="bedarf"] b')], ['−4:00Std', '9:00Std']);
    gleich('keine Fehler', fehler, []); await browser.close();
    /* Unvollständig: weder kürzeste Nacht noch im Schnitt */
    const n = nacht(0, 3.5), y = await auf(daten(naechte(Object.assign(n, { nu: n.nb }))), um(13)); await seite(y.page, 'nacht'); await y.page.click('#v-gewicht .n-hero'); await y.page.waitForTimeout(300); await y.page.click('#sl-body [data-sl="30"]'); await y.page.waitForTimeout(400);
    const b = await text(y.page, '#sl-body'); gleich('Unvollständige Nacht ist nicht die kürzeste und drückt den Schnitt nicht', [/8:00\s*Std\s*Ø Schlaf/.test(b), /8:00\s*Std\s*Kürzeste/.test(b)], [true, true]); await blaetterZu(y.page);
    /* Tipp auf „unvollständig“ ändert die Antwort: mit Rückgängig, VoiceOver sagt es */
    await seite(y.page, 'erholung'); const k = '#v-gewicht .gwk[data-g="zuschlaf"]'; gleich('Kachel „unvollständig“ sagt, was der Tipp tut', /doch schon wach/.test(await y.page.getAttribute(k, 'aria-label')), true);
    await y.page.click(k); await y.page.waitForTimeout(200); await y.page.click('#toast button'); await y.page.waitForTimeout(200); gleich('… und lässt sich zurücknehmen', (await gespeichert(y.page)).T.kp[TK].nu === n.nb, true); await y.browser.close();
  });
  teil('fund9', async () => {
    const wenig = {}; for (let i = 4; i >= 0; i--) wenig[vor(i)] = nacht(i);
    const { browser, page, fehler } = await auf(daten(wenig), um(8, 30)); await page.click('#mg-close'); await page.waitForTimeout(250); await seite(page, 'erholung');
    gleich('Erst vier Nächte: keine leere Karte, die eine Zahl verspricht, aber die Frage', [!!(await page.$('#v-gewicht .er-kopf')), !!(await page.$('#v-gewicht .mg-k'))], [false, true]); gleich('keine Fehler', fehler, []); await browser.close();
    const mg = {}; for (let i = 30; i < 60; i++) mg[vor(i + 40)] = { s: 5, e: 5 }; const y = await auf(daten(wenig, { T: { mg } }), um(13)); await einstSeite(y.page, 'gewicht'); await y.page.click('#es-body [data-h="mgerg"]'); await y.page.waitForTimeout(200);
    gleich('Ergebnis ohne vergleichbare Nächte: ein Satz, keine leere Karte', [!!(await y.page.$('.mg-erg')), /fehlen noch Nächte/.test(await text(y.page, '#mg-body'))], [false, true]); await y.browser.close();
  });
  teil('fund10', async () => {
    const kp = naechte(); kp[vor(1)] = nacht(1, 5); const { browser, page, fehler } = await auf(daten(kp), um(13)); await seite(page, 'nacht'); await page.click('#v-gewicht [data-g="prev"]'); await page.waitForTimeout(100);
    gleich('Frühere Nacht: ohne „Heute Abend früher schlafen“', await satz(page), 'Diese Nacht Es fehlten 3:00 Std: −75 Punkte.'); gleich('keine Fehler', fehler, []); await browser.close();
    /* Ohne HRV um 08:35 „unterwegs“ (85 min nach dem Aufwachen); sechs Minuten später ohne Zutun die Zahl. Die Uhr der Seite läuft vor */
    const halb = nacht(0); delete halb.nv; const y = await auf(daten(naechte(halb)), um(8, 35), { morgen: false }); await seite(y.page, 'erholung'); const a = await text(y.page, '#v-gewicht .er-kt b'); await y.page.clock.runFor(36e4); await y.page.waitForTimeout(100);
    gleich('„Wird noch übertragen“ endet auf der offenen Seite von selbst', [a, await text(y.page, '#v-gewicht .kp b')], ['Wird noch übertragen', '75']); await y.browser.close();
    /* Alter Puls vom Morgen, die Antwort auf die neue Abfrage steht noch aus: keine Frage auf Verdacht */
    const z = await auf(daten(kurz()), um(3, 20), { morgen: false }); await puls(z.page, reihe(0, 185)); await z.page.waitForTimeout(100); await z.page.clock.setFixedTime(um(9, 30)); await seite(z.page, 'erholung');
    gleich('Nach Stunden wieder geöffnet, Puls noch nicht geladen: keine Frage', !!(await z.page.$('#v-gewicht .nfr')), false); await z.browser.close();
  });
  teil('fund11', async () => {
    const { browser, page, fehler } = await auf(daten(naechte()), um(8, 30)); await page.focus('.mg-b'); const z = []; for (const t of ['End', 'Home', 'PageUp', 'PageDown', 'End', 'PageUp']) { await page.keyboard.press(t); z.push(await text(page, '.mg-z')); }
    gleich('Regler: Ende 10, Pos1 1, Bild auf und ab je 2, in den Grenzen', z, ['10', '1', '3', '1', '10', '10']); await page.click('[data-mg="ok"]');
    gleich('nach „Weiter“ steht der Fokus auf dem Regler der zweiten Frage', await page.evaluate(() => document.activeElement.className.includes('mg-b')), true); gleich('keine Fehler', fehler, []); await browser.close();
  });
  /* vier Seiten gleichzeitig: Jeder Teil öffnet seine eigenen */
  await Promise.all([0, 1, 2].map(async () => { while (teile.length) await teile.shift()(); }));
  await p.ende(null, []);
});
