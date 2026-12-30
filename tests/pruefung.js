// Funde der Prüfung durch ChatGPT (19.12., sein PDF; am Code nachgeprüft): Speichern, das scheitert, darf nichts bestätigen; Einlesen ganz oder gar nicht;
// Plus/Minus beim Gewicht mit zwei Stellen; Kraft im Fortschritt in Prozent; Satz der Erholung mit derselben Grenze wie der Punkt; Kachel Training öffnet die zuletzt
// gelaufene Art; „mäßig erholt“ hell lesbar. Jeder Teil hat einen Gegenfall, in dem sich nichts ändern darf.
const fs = require('fs'), os = require('os'), path = require('path');
const { APP, oeffnen, text, bereich, gespeichert, pruefer, lauf, tag } = require('./lib');

/* Kopie der App mit window.__ev (eval im Script) wie in tests/ebenen.js */
const KOPIE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'track-pruef-')), 'index.html');
{ let s = fs.readFileSync(APP.replace('file://', ''), 'utf8'); const i = s.lastIndexOf('})();'); fs.writeFileSync(KOPIE, s.slice(0, i) + 'window.__ev = s => eval(s);\n' + s.slice(i)); }
/* iPhone-Hülle nachgestellt; window.__voll = true lässt jedes Schreiben von takt.v1 scheitern (wie ein voller Speicher), window.__rest = n erst nach n gelungenen */
const huelle = () => {
  window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } };
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (k === 'takt.v1' && (window.__voll || (typeof window.__rest === 'number' && window.__rest-- <= 0))) throw new Error('QuotaExceededError');
    return set.call(this, k, v);
  };
};
/* Testdaten brauchen alle Gruppen, sonst liest die App den Stand nicht */
const voll = d => Object.assign({ S: { routines: [], running: null }, LY: {}, W: {}, MF: {}, MY: {}, T: {}, K: {}, N: { folders: {}, tasks: {}, notes: {} } }, d);
const notizen = d => Object.values((d.N || {}).notes || {}).filter(Boolean).map(n => n.x);

lauf(async () => {
  const P = pruefer('Prüfung von außen');

  /* 1. Eingang (Widget, Kurzbefehl): Scheitert das Speichern, bestätigt die App nichts; die iPhone-App schickt den Auftrag wieder, dann steht die Notiz genau einmal da */
  { const o = await oeffnen({ skript: huelle, daten: voll({ N: { folders: {}, tasks: {}, notes: { alt: { x: 'Alte Notiz', f: '', c: 1, m: 1 } } } }) }), p = o.page;
    const auftrag = [{ id: 'n-milch', art: 'notiz', x: 'Milch kaufen', t: Date.now() - 1000 }];
    await p.evaluate(() => { window.__voll = true; });
    const ids1 = await p.evaluate(l => window.TrackHuelle.eingang(l), auftrag);
    P.ok('Speicher voll: Eingang bestätigt nichts (iPhone-App behält den Auftrag)', Array.isArray(ids1) && ids1.length === 0, JSON.stringify(ids1));
    await p.evaluate(() => { window.__voll = false; });
    const ids2 = await p.evaluate(l => window.TrackHuelle.eingang(l), auftrag);
    P.ok('… derselbe Auftrag noch einmal: jetzt bestätigt', JSON.stringify(ids2) === '["n-milch"]', JSON.stringify(ids2));
    await p.reload(); await p.waitForTimeout(300);
    const l = notizen(await gespeichert(p));
    P.ok('… nach dem Neustart steht die Notiz genau einmal da, die alte bleibt', l.filter(x => x === 'Milch kaufen').length === 1 && l.includes('Alte Notiz'), JSON.stringify(l));
    const ids3 = await p.evaluate(l => window.TrackHuelle.eingang(l), auftrag);
    P.ok('Gegenfall: ein schon übernommener Auftrag kommt noch einmal: bestätigt, keine Kopie', JSON.stringify(ids3) === '["n-milch"]' && notizen(await gespeichert(p)).filter(x => x === 'Milch kaufen').length === 1);
    /* Gegenfall ohne Fehler: eine Ausgabe wie bisher sofort übernommen und bestätigt */
    const ids4 = await p.evaluate(() => window.TrackHuelle.eingang([{ id: 'a-1', art: 'ausgabe', a: 450, n: 'Bäcker', t: Date.now() - 500 }]));
    const d = await gespeichert(p), tx = Object.values(d.MY || {}).map(y => (y.tx || {})['a-1']).find(Boolean);
    P.ok('Gegenfall: Ausgabe ohne Speicherfehler sofort übernommen und bestätigt', JSON.stringify(ids4) === '["a-1"]' && tx && tx.a === 450, JSON.stringify(ids4));
    P.ok('keine Seitenfehler (Eingang)', !o.fehler.length, o.fehler.join(' | '));
    await o.browser.close(); }

  /* 2. Sicherung einlesen: scheitert ein Speichern mittendrin, bleibt der Stand von vorher (auch nach dem Neustart) und die Meldung sagt es */
  { const datei = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'track-sich-')), 'sicherung.json');
    fs.writeFileSync(datei, JSON.stringify({ app: 'takt', exported: new Date().toISOString(), W: { entries: { [tag(2)]: 79.5, [tag(1)]: 79.4 } },
      N: { notes: { neu1: { x: 'Aus der Sicherung', f: '', c: 2, m: 2 } } }, K: { ex: { e1: { n: 'Kniebeuge' } }, log: {}, plans: {} } }));
    const o = await oeffnen({ skript: huelle, url: 'file://' + KOPIE, daten: voll({ W: { entries: { [tag(3)]: 81 } }, N: { folders: {}, tasks: {}, notes: { alt: { x: 'Alte Notiz', f: '', c: 1, m: 1 } } } }) }), p = o.page;
    const vorher = JSON.stringify(await gespeichert(p));
    await p.evaluate(() => { window.__voll = true; });   // Speicher voll: bis v305 lag nach dem Neustart ein halber Stand da, wenn ein späteres Speichern scheiterte (jetzt nur ein Speichern)
    await p.setInputFiles('#bk-file', datei); await p.waitForTimeout(500);
    await p.evaluate(() => { window.__voll = false; });
    const msg = await p.evaluate(() => window.__ev('bkMsg'));
    P.ok('Speicher voll beim Einlesen: Meldung sagt es, nicht „eingelesen“', /ging nicht/.test(msg) && !/eingelesen/.test(msg), msg);
    await p.reload(); await p.waitForTimeout(300);
    { const d = await gespeichert(p), v = JSON.parse(vorher);
      P.ok('… nach dem Neustart gilt der Stand von vorher, kein halbes Einlesen (Gewichte, Notizen, Übungen wie vorher)', JSON.stringify(d.W) === JSON.stringify(v.W) && JSON.stringify(d.N.notes) === JSON.stringify(v.N.notes) && JSON.stringify((d.K || {}).ex || {}) === JSON.stringify((v.K || {}).ex || {}), JSON.stringify([d.W, notizen(d)])); }
    /* Gegenfall: ohne Fehler wie bisher eingelesen */
    await p.setInputFiles('#bk-file', datei); await p.waitForTimeout(500);
    const msg2 = await p.evaluate(() => window.__ev('bkMsg')), d2 = await gespeichert(p);
    P.ok('Gegenfall: ohne Fehler eingelesen, Gewichte und Notiz der Datei da, Altes bleibt', /^Sicherung eingelesen/.test(msg2) && d2.W.entries[tag(1)] === 79.4 && d2.W.entries[tag(3)] === 81
      && notizen(d2).includes('Aus der Sicherung') && notizen(d2).includes('Alte Notiz'), msg2);
    P.ok('keine Seitenfehler (Einlesen)', !o.fehler.length, o.fehler.join(' | '));
    await o.browser.close(); }

  /* 3. Plus/Minus im Gewichtsblatt behalten zwei Stellen (Waage: 80,94) */
  { const o = await oeffnen({ daten: voll({ W: { entries: { [tag(0)]: 80.94 } } }) }), p = o.page;
    await bereich(p, 'gewicht'); await p.evaluate(() => { const b = document.querySelector('#v-gewicht .subtabs [data-v="gewicht"]'); if (b) b.click(); });
    await p.waitForTimeout(200); await p.click('#v-gewicht [data-w="add"]'); await p.waitForTimeout(200);
    const v0 = await p.inputValue('#w-val'); await p.click('#w-inc'); const v1 = await p.inputValue('#w-val'); await p.click('#w-dec'); const v2 = await p.inputValue('#w-val');
    P.ok('Gewicht 80,94: Plus 81,04, Minus wieder 80,94 (bis v305: 81,0 und 80,9)', v0 === '80,94' && v1 === '81,04' && v2 === '80,94', [v0, v1, v2].join(' → '));
    await p.fill('#w-val', '80,5'); await p.click('#w-inc'); const v3 = await p.inputValue('#w-val');
    P.ok('Gegenfall: 80,5 und Plus gibt 80,6', v3 === '80,6', v3);
    await o.browser.close(); }

  /* 4.–5. Rechnungen über __ev: Kraft im Fortschritt als Veränderung in Prozent; Satz der Erholung ab 5 Punkten */
  { const o = await oeffnen({ url: 'file://' + KOPIE }), p = o.page;
    await p.evaluate(() => window.__ev("kKraftReihe = () => [{ d: '2026-12-01', v: 0 }, { d: '2026-12-10', v: 0.1 }]"));   // Kraft braucht sonst Einheiten
    const dv = await p.evaluate(() => window.__ev("fWerte().find(q => q.k === 'gym').dv(105.1, 123.1)"));
    P.ok('Kraft von +5,1 % auf +23,1 %: Veränderung +17,1 % (bis v305: +18,0 % für 18 Prozentpunkte)', dv === '+17,1 %', dv);
    const dv0 = await p.evaluate(() => window.__ev("fWerte().find(q => q.k === 'gym').dv(100, 110)"));
    P.ok('Gegenfall: vom Einstieg (100) auf +10 %: +10,0 %', dv0 === '+10,0 %', dv0);
    /* Seit v335 nennt der Satz Punkte statt Breiten (vorher: ab 2 Breiten): ein Teil zählt halb, 15 · 0,6 ÷ 2 = 4,5 bleibt still, 15 · 0,7 ÷ 2 = 5,25 wird genannt (Grenze 5) */
    const satz = z => p.evaluate(x => window.__ev('erWarum(' + JSON.stringify(x) + ')'), { p: 75, kern: [{ q: { k: 'hrv', n: 'HRV' }, z }, { q: { k: 'nq', n: 'Ruhepuls' }, z: 0 }], wo: 0, at: 0, koerper: 75, fs1: 1, fd: 1, halb: false, ohne: '' });
    const saetze = [await satz(0.6), await satz(0.7), await satz(-0.6), await satz(-0.7)];
    P.ok('Satz der Erholung: unter 5 Punkten „Alles normal“, darüber beim Namen, in beide Richtungen', JSON.stringify(saetze) === JSON.stringify(['Alles normal', 'Am meisten hilft die HRV', 'Alles normal', 'Am meisten kostet die HRV'].map(t => t + ' · bereit für hartes Training')), JSON.stringify(saetze));
    await o.browser.close(); }

  /* 6. Kachel Training auf Heute öffnet die Art, die zuletzt lief */
  for (const [name, daten, soll] of [
    ['nur Gym diese Woche', voll({ K: { ex: { e1: { n: 'Bank' } }, plans: {}, log: { [tag(0)]: { e1: [[80, 8]] } } }, T: { runs: { r1: { d: tag(20), m: 5000, s: 1800, a: 'z2' } } } }), 'kraft'],
    ['Gegenfall: Lauf nach dem Gym', voll({ K: { ex: { e1: { n: 'Bank' } }, plans: {}, log: { [tag(2)]: { e1: [[80, 8]] } } }, T: { runs: { r1: { d: tag(0), m: 5000, s: 1800, a: 'z2' } } } }), 'cardio']]) {
    const o = await oeffnen({ daten }), p = o.page;
    await bereich(p, 'heute'); await p.click('#v-heute .hk-training'); await p.waitForTimeout(300);
    const sub = await p.evaluate(() => { const b = document.querySelector('#v-training .subtabs [aria-pressed="true"]'); return b ? b.dataset.v : ''; });
    P.ok('Kachel Training, ' + name + ': öffnet ' + (soll === 'kraft' ? 'Gym' : 'Cardio'), sub === soll, sub);
    await o.browser.close(); }

  /* 7. „mäßig erholt“: hell mindestens 4,5:1 auf Weiß, dunkel bleibt das helle Orange */
  for (const hell of [false]) {   // hell seit 21.12. ausgebaut
    const o = await oeffnen({ hell }), p = o.page;
    const farbe = await p.evaluate(() => { /* Audit 21.12. (T9-1): der Aufbau der App von heute (.card.er-kopf.er-s1 > .er-kt > b, index.html, Seite Erholung). Bis dahin baute die Prüfung den alten Kopf (.er/.er-k) nach,
         für den es seit v307 keine Regel mehr gibt: Sie maß nur die Schriftfarbe der Seite und blieb grün, auch wenn die Korrektur fehlte. */
      document.body.insertAdjacentHTML('beforeend', '<div class="card er-kopf er-s1" id="__er"><span class="er-kt"><b>mäßig erholt</b><span>x</span></span></div>');
      const c = getComputedStyle(document.querySelector('#__er .er-kt b')).color; document.querySelector('#__er').remove(); return c; });
    const rgb = (farbe.match(/[\d.]+/g) || []).slice(0, 3).map(Number).map(v => /^color\(/.test(farbe) ? v * 255 : v), lum = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const L = 0.2126 * lum(rgb[0]) + 0.7152 * lum(rgb[1]) + 0.0722 * lum(rgb[2]), kontrast = hell ? 1.05 / (L + 0.05) : (L + 0.05) / 0.05;
    P.ok('„mäßig erholt“ ' + (hell ? 'hell auf Weiß mindestens 4,5:1 (bis v305 rund 2,9:1)' : 'Gegenfall dunkel: unverändert hell (gegen Schwarz über 7:1)'), hell ? kontrast >= 4.5 : kontrast >= 7, farbe + ' · ' + kontrast.toFixed(2) + ':1');
    await o.browser.close(); }
  /* Audit 20./21.12., Teil 3 (Daten). Scheitert ein Speichern, wird kein Merker gesetzt (REVIEW.md, „Speichern und Bestätigen“).
     T3-2: Gewicht der Waage aus Health bei vollem Speicher: Die Kennung darf nicht als übernommen gemerkt werden, sonst kommt das Gewicht nie wieder.
           Gegenfall: Geht das Speichern, bleibt es bei „jede Kennung nur einmal“ (gelöscht kommt es nicht wieder: tests/huelle.js).
     T3-3: Einlesen scheitert: „letzte Sicherung“ (takt.backup) und die Ruhe von Sicherung und Health-Abgleich (takt.sRuh, takt.hgwRuh) bleiben, wie sie waren.
           Gegenfall: Gelingt das Einlesen, gilt der Stand der Datei als letzte Sicherung und die Ruhe endet (wie bisher). */
  { const o = await oeffnen({ skript: huelle, daten: { S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: { [tag(3)]: 80 } } } }), p = o.page;
    const waage = () => p.evaluate(d => window.TrackHuelle.gewichte([{ id: 'WAAGE-1', d, kg: 79.4 }]), tag(1)).then(() => p.waitForTimeout(250));
    await p.evaluate(() => { window.__voll = true; }); await waage(); await waage();   // zweimal (zweiter Durchgang, zweit4-2: die zweite Lieferung setzte den Merker doch)
    const m1 = await p.evaluate(() => localStorage.getItem('takt.hgw') || '');
    await p.evaluate(() => { window.__voll = false; }); await p.reload(); await p.waitForTimeout(300); await waage();
    const w = (await gespeichert(p)).W.entries[tag(1)], m2 = await p.evaluate(() => localStorage.getItem('takt.hgw') || '');
    P.ok('Gewicht der Waage, Speichern scheitert (zweimal geliefert): Kennung nicht gemerkt; nach dem Neustart wird das Gewicht übernommen', !/WAAGE-1/.test(m1) && w === 79.4 && /WAAGE-1/.test(m2), JSON.stringify([m1, w, m2]));
    await o.browser.close(); }
  { const o = await oeffnen({ daten: { S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: { [tag(3)]: 80 } } } }), p = o.page;
    const lies = async kg => { await p.setInputFiles('#bk-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'takt', v: 1, exported: new Date(Date.now() - 3600e3).toISOString(), W: { entries: { [tag(1)]: kg } } })) }); await p.waitForTimeout(400);
      return p.evaluate(() => [localStorage.getItem('takt.backup'), localStorage.getItem('takt.sRuh'), localStorage.getItem('takt.hgwRuh')]); };
    await p.evaluate(() => { localStorage.setItem('takt.backup', '1000'); localStorage.setItem('takt.sRuh', '1'); localStorage.setItem('takt.hgwRuh', '1'); }); await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'takt.v1' && window.__voll) throw new Error('QuotaExceededError'); return set.call(this, k, v); }; window.__voll = true; });
    const m = await lies(77.7);
    P.ok('Einlesen scheitert: takt.backup, takt.sRuh und takt.hgwRuh bleiben', JSON.stringify(m) === '["1000","1","1"]', JSON.stringify(m));
    await p.evaluate(() => { window.__voll = false; }); const g = await lies(77.7);
    P.ok('Gegenfall: Einlesen gelingt → Stand der Datei gilt als letzte Sicherung, die Ruhe endet', +g[0] > 1000 && g[1] === null && g[2] === null && (await gespeichert(p)).W.entries[tag(1)] === 77.7, JSON.stringify(g));
    await o.browser.close(); }
  /* T3-1, seine Entscheidung 21.12.: Einlesen ersetzt eigene Einträge, die in der Datei stehen, ganz (Lauf, Tag im Gym, Dauer der Einheit, Übung, Plan); Tageswerte aus Health mischt es weiter.
     Gerät: Lauf r1 aus Health (Kennung, Puls je Schlag), Tag mit Bankdrücken und Curls, Einheit mit Plan; Tageswerte Ruhepuls 50, Stress und Pulsstufen.
     Datei: Lauf r1 von Hand berichtigt (ohne Kennung und Puls), am Tag nur Bankdrücken 62 × 8, Dauer 40 min ohne Plan; Ruhepuls 52.
     Bis v322 blieben Kennung, Puls und die Curls vom Gerät stehen (Felder gemischt). Gegenfall: Stress und Pulsstufen des Tages bleiben; ein Lauf nur auf dem Gerät bleibt. */
  { const d = tag(2), T0 = { runs: { r1: { d, m: 6000, s: 2400, hr: 140, a: 'z2', h: 'AAAAAAAA-0000-4000-8000-000000000001', dv: 3, hz: [130, 600, 600] }, r2: { d: tag(3), m: 3000, s: 1200, hr: 150, a: 'z2' } },
      hk: {}, vo: {}, kp: { [d]: { rp: 50, sz: [30, 30, null, 60, 10], sm: [600, 300, 0], hh: [0, 0, 10] } } };
    const K0 = { ex: { a: { n: 'Bankdrücken' }, b: { n: 'Curls' } }, log: { [d]: { a: [[60, 8]], b: [[20, 10]] } }, plans: { p1: { n: 'Push', items: [{ id: 'a', sets: 3 }, { id: 'b', sets: 2 }], o: 1 } }, meta: { [d]: { dur: 1800, plan: 'p1' } }, live: null };
    const o = await oeffnen({ daten: { S: { routines: [], running: null }, LY: {}, T: T0, K: K0 } }), p = o.page;
    const datei = { app: 'takt', v: 1, exported: new Date(Date.now() - 3600e3).toISOString(), T: { runs: { r1: { d, m: 6100, s: 2400, hr: null, a: 'z2' } }, kp: { [d]: { rp: 52 } } },
      K: { ex: { a: { n: 'Bankdrücken' } }, log: { [d]: { a: [[62, 8]] } }, plans: { p1: { n: 'Push', items: [{ id: 'a', sets: 4 }], o: 1 } }, meta: { [d]: { dur: 2400 } } } };
    await p.setInputFiles('#bk-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(datei)) }); await p.waitForTimeout(400);
    await p.reload(); await p.waitForTimeout(300);
    const g = await gespeichert(p), r1 = g.T.runs.r1, x = g.T.kp[d];
    P.ok('Lauf aus der Datei ersetzt den des Geräts ganz: ohne Kennung und Puls, Strecke der Datei', r1 && r1.m === 6100 && !r1.h && !r1.hz && !r1.dv && r1.hr == null, JSON.stringify(r1));
    P.ok('Tag im Gym ganz aus der Datei: nur Bankdrücken 62 × 8, keine Curls', JSON.stringify(g.K.log[d]) === JSON.stringify({ a: [[62, 8]] }), JSON.stringify(g.K.log[d]));
    P.ok('Einheit ganz aus der Datei (40 min ohne Plan); Übungsliste des Plans aus der Datei (nur Bankdrücken × 4)', g.K.meta[d].dur === 2400 && !g.K.meta[d].plan && JSON.stringify(g.K.plans.p1.items) === JSON.stringify([{ id: 'a', sets: 4 }]), JSON.stringify([g.K.meta[d], g.K.plans.p1]));
    P.ok('Gegenfall: Tageswerte aus Health gemischt, das Gerät gilt (v331, 6-5: Ruhepuls, Stress und Pulsstufen vom Gerät; Lücken füllt die Datei, geprüft in oberflaeche.js); Lauf nur auf dem Gerät bleibt', x.rp === 50 && JSON.stringify(x.sz) === JSON.stringify([30, 30, null, 60, 10]) && JSON.stringify(x.hh) === JSON.stringify([0, 0, 10]) && g.T.runs.r2 && g.T.runs.r2.m === 3000, JSON.stringify([x, g.T.runs.r2]));
    P.ok('keine Seitenfehler (Einlesen ersetzt)', !o.fehler.length, o.fehler.join(' | '));
    await o.browser.close(); }
  /* T3-6: Eine Einheit des Plans fasst 20 Übungen (normK). Die 21. fiel beim Speichern still weg; jetzt sagt das Blatt es, und nichts wird gespeichert. Gegenfall: 20 Übungen speichern wie bisher. */
  { const K = { ex: {}, log: {}, plans: { p1: { n: 'Riesig', items: [], o: 1 } }, meta: {}, live: null };
    for (let i = 1; i <= 22; i++) K.ex['x' + i] = { n: 'Uebung ' + String(i).padStart(2, '0') }; for (let i = 1; i <= 19; i++) K.plans.p1.items.push({ id: 'x' + i, sets: 3 });
    const o = await oeffnen({ daten: { S: { routines: [], running: null }, LY: {}, K } }), p = o.page;
    await bereich(p, 'training'); await p.waitForTimeout(250); await p.click('#v-training [data-k="plan"]'); await p.waitForTimeout(250);
    const dazu = async n => { await p.click('dialog[open] [data-pa="add"]'); await p.waitForTimeout(250); const z = await p.evaluateHandle(n => [...document.querySelectorAll('dialog[open] button')].find(b => new RegExp('Uebung ' + n).test(b.innerText)), n); await z.asElement().click(); await p.waitForTimeout(250); };
    const sichern = async () => { await p.click('#pform button[type="submit"]'); await p.waitForTimeout(250); return [await p.evaluate(() => { const e = document.querySelector('#p-err'); return e && !e.hidden ? e.textContent : ''; }), (await gespeichert(p)).K.plans.p1.items.length]; };
    await dazu(20); const g = await sichern();
    P.ok('Gegenfall: 20 Übungen in einer Einheit werden gespeichert, keine Meldung', g[0] === '' && g[1] === 20, JSON.stringify(g));
    await p.click('#v-training [data-k="plan"]'); await p.waitForTimeout(250); await dazu(21); const f = await sichern();
    P.ok('21 Übungen: das Blatt meldet es, gespeichert bleiben die 20 von vorher', /höchstens 20/.test(f[0]) && f[1] === 20 && (await p.evaluate(() => document.querySelector('#psheet').open)), JSON.stringify(f));
    P.ok('keine Fehler (Einheit mit 21 Übungen)', !o.fehler.length, o.fehler.join());
    await o.browser.close(); }
  await P.ende();
});
