// Track.-Alter (v265): Rechnung aus Studienwerten (aus index.html gelesen und ohne Seite geprüft) und die Ansicht unter Gesundheit → Alter mit Blatt, Einstellungen, Server.
// Die Uhr steht fest: Donnerstag, 10.12.2026, 20 Uhr.
const { oeffnen, bereich, gespeichert, pruefer, lauf, einstellungen } = require('./lib');

const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const UHR = new Date(2026, 11, 10, 20, 0), TK = '2026-12-10';
const pad = n => String(n).padStart(2, '0'), keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }, addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayNum = k => { const p = k.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 86400000; }, isKey = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k);

/* 200 Tage gleichbleibend: Ruhepuls 55, 9.000 Schritte, 30 Trainingsminuten, 6:50 h Schlaf um 23:00–6:00 (jede Nacht gleich), VO2max 50 jede Woche, Gym Mo und Do je 60 min */
function tage(f) {
  const kp = {}, vo = {}, log = {}, meta = {};
  for (let i = 0; i < 200; i++) { const dt = new Date(2026, 11, 10 - i, 12), d = keyOf(dt), b = dt.getTime() - 12 * 36e5;
    kp[d] = Object.assign({ rp: 55, sc: 9000, ex: 30, sl: 410, na: b - 1 * 36e5, nb: b + 6 * 36e5 }, f ? f(i) : {});
    if (i % 7 === 0) vo[d] = 50; if (dt.getDay() === 1 || dt.getDay() === 4) { log[d] = { x1: [[80, 8]] }; meta[d] = { dur: 3600 }; } }
  return { kp, vo, log, meta };
}
const daten = (t, E) => ({ S: { routines: [], running: null }, LY: {}, N: { folders: {}, tasks: {}, notes: {} }, T: { runs: {}, kp: t.kp, vo: t.vo }, K: { ex: { x1: { n: 'Bankdrücken' } }, log: t.log, meta: t.meta }, E: E || {} });

lauf(async () => {
  const p = pruefer('Track.-Alter'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const nah = (l, ist, soll, e = 0.01) => p.ok(l, typeof ist === 'number' && Math.abs(ist - soll) <= e, 'ist ' + ist + ', soll ' + soll);

  /* 1. Rechnung ohne Seite */
  {
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
    const st = ['nNick', 'slDazu', 'slVoll', 'kDauer', 'clamp', 'schnitt'].map(n => (new RegExp('^const ' + n + ' = .*$', 'm').exec(src) || [''])[0]).join('\n') + '\n' + src.slice(src.indexOf('/* ---------- Gesundheit: Track.-Alter'), src.indexOf('/* Ansicht „Alter“'));
    const mk = (E, t) => new Function('E', 'T', 'K', 'kDay', 'svGymTage', 'isKey', 'keyOf', 'addDays', 'parseKey', 'dayNum', 'slMin', 'const todayKey = () => "' + TK + '", NAM = {}, kg = String, slHM = String;' + st + '; return { alRechne, alWerte, alVerlauf, alStand, alWoche, alRhythmus, AL_TEILE, AL_NORM, AL_G, AL_SP };')(
      E, { kp: t.kp, vo: t.vo }, { log: t.log, meta: t.meta, uhr: {} }, d => Object.keys(t.log[d] || {}), () => Object.keys(t.log).sort(), isKey, keyOf, addDays, parseKey, dayNum,
      x => { const ph = ['pr', 'pk', 'pt'].every(k => typeof x[k] === 'number') ? x.pr + x.pk + x.pt : 0; return Math.round(ph || x.sl || (x.nb - x.na) / 6e4); });   // slMin wie in der App (seit dem Audit 21.12. rechnet das Alter mit dem Hauptschlaf)
    const r = mk({ geb: '2001-03-15', sex: 'm' }, tage()), q = k => r.AL_TEILE.find(x => x.k === k), a25 = { j: 25, sex: 'm' };
    /* v347: Rechnung neu (PLAN-BELASTUNG.md, „Alter“). Sollwerte von Hand, nicht aus dem Code. Zuerst Apples Tabelle: Mediane nach Alter und Geschlecht, Apples eigenes Beispiel (Frau 30: VO2max 38 → −2,9; Ruhepuls-Median 67,5) */
    const m = (j, sex) => ({ j, sex: sex || 'm' }), j = (k, x, a) => q(k).j(x, a || m(30));
    [[20, 39.4, 29.7], [30, 37.0, 28.6], [40, 34.7, 27.6], [50, 32.3, 26.6], [60, 29.9, 25.6], [70, 27.5, 24.6]].forEach(([a, mm, w]) => { nah('VO2max-Median der Uhr, Mann ' + a, q('vo').nul(m(a)), mm, 0.1); nah('… Frau ' + a, q('vo').nul(m(a, 'w')), w, 0.1); });
    [[30, 64.1, 67.5], [60, 61.8, 63.8], [70, 58.5, 62.3]].forEach(([a, mm, w]) => { nah('Ruhepuls-Median der Uhr, Mann ' + a, q('rp').nul(m(a)), mm, 0.1); nah('… Frau ' + a, q('rp').nul(m(a, 'w')), w, 0.15); });
    nah('Apples Beispiel: Frau 30, VO2max 38 → −2,9 Jahre', j('vo', 38, m(30, 'w')), -2.9, 0.05);
    nah('VO2max: Apples Grenze 13 darüber → −4', j('vo', 37.06 + 13, m(30)), -4, 0.02); nah('… weiter zählt nichts', j('vo', 70), -4, 1e-9); nah('… 13 darunter → +4', j('vo', 20), 4, 1e-9);
    nah('Ruhepuls: 10 Schläge über dem Median = 10 · ln 1,09 = 0,86', j('rp', 74.1), 0.8618, 0.005);
    nah('Schritte 7.000 zählen 0', j('sc', 7000), 0); nah('Schritte 2.000: −10 · ln 0,53 = 6,35', j('sc', 2000), 6.3488, 0.001); nah('Schritte 4.500 (Mitte): 10 · ln(0,765 ÷ 0,53) = 3,67', j('sc', 4500), 3.67, 0.005);
    nah('Schritte unter 60: 10.900 → 10 · ln(0,47 ÷ 0,55) = −1,57', j('sc', 10900), -1.5719, 0.001); nah('… darüber flach', j('sc', 15000), -1.5719, 0.001); nah('Schritte ab 60: über 7.000 nichts mehr', j('sc', 12000, m(65)), 0);
    nah('Trainingsminuten 150 zählen 0', j('ex', 150), 0); nah('… mehr auch nicht (400)', j('ex', 400), 0); nah('… 0 Minuten: −10 · ln 0,745 = 2,94', j('ex', 0), 2.9437, 0.001);
    nah('Kraft ab 40 min zählt 0', j('kr', 250), 0); nah('… keine: −10 · ln 0,85 = 1,63', j('kr', 0), 1.6252, 0.001);
    nah('Schlaf 6:30 gemessen = 7 h erfragt, zählt 0', j('sl', 390), 0); nah('Schlaf 8:30 gemessen zählt 0', j('sl', 510), 0); nah('Schlaf 5:30: 10 · ln 1,06', j('sl', 330), 0.5827, 0.001); nah('Schlaf 9:30: 10 · ln 1,13', j('sl', 570), 1.2222, 0.001);
    nah('Rhythmus ± 60 min zählt 0', j('ry', 60), 0); nah('… ± 120: 10 · ln 1,22 = 1,99', j('ry', 120), 1.9885, 0.001); nah('… unter ± 20 nichts mehr', j('ry', 5), -1.3257, 0.001); nah('… über ± 180 nichts mehr', j('ry', 400), 3.977, 0.001);
    /* genau Empfehlung = genau das eigene Alter: der einheitliche Nullpunkt; für Mann und Frau, 20 bis 75 */
    p.ok('Nullpunkt: Bei Empfehlung und Median ist jeder Teil 0, in jedem Alter', [20, 35, 50, 59, 60, 75].every(a => ['m', 'w'].every(s => r.AL_TEILE.every(x => Math.abs(x.j(x.nul(m(a, s)), m(a, s))) < 1e-9))));
    p.ok('Grenzen: [älteste, jüngste] schließen jeden Wert ein', r.AL_TEILE.every(x => { const g = x.g(m(30)), lo = x.j(g[0], m(30)), hi = x.j(g[1], m(30)); return lo > 0 && hi <= 0; }));
    /* Schlafmitte im Wechsel 1:30 und 3:30 → Standardabweichung 60 min (bei 30 Nächten 61,0); jede Nacht gleich → 0; 13 Nächte reichen nicht */
    { const w = mk({ geb: '2001-03-15', sex: 'm' }, tage(i => { const b = new Date(2026, 11, 10 - i, 0).getTime(), v = i % 2 ? 36e5 : -36e5; return { na: b - 36e5 + v, nb: b + 6 * 36e5 + v }; })), n = c => Array.from({ length: c }, (x, i) => keyOf(addDays(parseKey(TK), i - c + 1)));
      nah('Rhythmus: Schlafmitte schwankt um ± 1 Stunde', w.alRhythmus(n(30)), 61.0, 0.1); nah('… jede Nacht gleich: 0', r.alRhythmus(n(30)), 0, 1e-6); gleich('… 13 Nächte reichen nicht', w.alRhythmus(n(13)), null); }
    const a = r.alRechne(TK), an = k => a.teile.find(x => x.k === k);
    p.ok('Alter: sieben Teile, echtes Alter 25,7', a && a.teile.length === 7 && Math.abs(a.echt - 25.74) < 0.01, JSON.stringify(a && a.teile.map(x => x.k)) + ' ' + (a && a.echt));
    nah('Alter = echt + Summe der Teile', a.alter, a.echt + a.teile.reduce((s, x) => s + x.j, 0), 1e-9);
    /* Von Hand: VO2max 50 gegen 38,08 → −3,668; Ruhepuls 55 gegen 64,1 · halb → −0,392; Schritte 9.000 (HR 0,49046) · halb → −0,388; 210 min → 0; Gym 120 min → 0; Schlaf 6:50 → 0; Rhythmus 0 → −1,3257 · halb = −0,663 */
    nah('Summe von Hand', a.jahre, -3.668 - 0.392 - 0.388 - 0.663, 0.02);
    gleich('Gewichte: VO2max voll; Ruhepuls, Schritte, Minuten, Rhythmus halb; Kraft und Schlaf drei Viertel', r.AL_G, { vo: 1, rp: 0.5, sc: 0.5, ex: 0.5, kr: 0.75, sl: 0.75, ry: 0.5 });
    nah('Ruhepuls zählt neben VO2max halb', an('rp').j, q('rp').j(55, m(a.echt)) * 0.5, 1e-9);
    { const o = tage(); o.vo = {}; const b = mk({ geb: '2001-03-15', sex: 'm' }, o).alRechne(TK); nah('… ohne VO2max voll', b.teile.find(x => x.k === 'rp').j, q('rp').j(55, m(b.echt)), 1e-9); }
    nah('Spanne: 5 · 4 ÷ 13 und 0,5 zusammen = 1,62', a.spanne, 1.618, 0.001);
    /* 60 Tage: Was davor war, zählt nicht; der letzte VO2max bis 180 Tage davor springt ein, ein älterer nicht */
    { const b = mk({ geb: '2001-03-15', sex: 'm' }, tage(i => i >= 60 ? { rp: 90, sc: 2000 } : {})).alRechne(TK); nah('60 Tage: Werte davor zählen nicht', b.jahre, a.jahre, 1e-9);
      const c = mk({ geb: '2001-03-15', sex: 'm' }, tage(i => i === 59 ? { sc: 60 * 9000 } : {})).alWerte(TK).sc; nah('… der 60. Tag zählt noch', c, 9000 + 9000 * 59 / 60, 1e-6);
      const v = n => { const o = tage(); o.vo = { [keyOf(addDays(parseKey(TK), -n))]: 44 }; return mk({ geb: '2001-03-15', sex: 'm' }, o).alWerte(TK).vo; }; gleich('VO2max: 239 Tage alt gilt noch, 240 nicht', [v(59), v(239), v(240)], [44, 44, undefined]); }
    { const seit = n => { const t = tage(), ab = keyOf(addDays(parseKey(TK), -(n - 1))); for (const d in t.log) if (d < ab) { delete t.log[d]; delete t.meta[d]; } t.log[ab] = { x1: [[80, 8]] }; t.meta[ab] = { dur: 3600 }; const w = mk({ geb: '2001-03-15', sex: 'm' }, t).alRechne(TK); return w.teile.some(x => x.k === 'kr') + ' ' + w.fehlt.includes('kr'); };
      gleich('Krafttraining zählt ab dem 14. Tag seit der ersten Einheit, am 13. steht es unter „Fehlt noch“', [seit(14), seit(13)], ['true false', 'false true']); }
    /* vorläufig: seit wann es Werte der Uhr gibt */
    { const ab = n => mk({ geb: '2001-03-15', sex: 'm' }, tage(i => i >= n ? { rp: null, na: null, nb: null, sl: null, ex: null, sc: null } : {})).alRechne(TK).tage; gleich('Tage mit der Uhr: 43, 59, höchstens 60', [ab(43), ab(59), ab(120)], [43, 59, 60]); }
    /* neu jeden Montag: Donnerstag, 10.12. → Stand vom Sonntag, 6.12.; Verlauf nur Sonntage, ohne Wochen, in denen ein Teil noch fehlte (VO2max erst seit 30 Tagen) */
    gleich('Stand der letzten vollen Woche', r.alWoche(), '2026-12-06'); nah('… das Alter ist das vom Sonntag', r.alStand().alter, r.alRechne('2026-12-06').alter, 1e-9);
    { const o = tage(); for (const d in o.vo) if (d < '2026-11-10') delete o.vo[d]; const l = mk({ geb: '2001-03-15', sex: 'm' }, o).alVerlauf(12); gleich('Verlauf beginnt, wenn alle Teile da sind', [l[0].d >= '2026-11-10', l[l.length - 1].d, l.length < 5], [true, '2026-12-06', true]); gleich('… sonst alle 13 Wochen', r.alVerlauf(12).length, 13); }
    gleich('ohne Geburtstag kein Alter', mk({}, tage()).alRechne(TK), null);
    gleich('unter 18 kein Alter', mk({ geb: '2010-01-01' }, tage()).alRechne(TK), null);
    const wenig = tage(i => i > 10 ? { rp: null, sc: null, ex: null, sl: null, na: null, nb: null } : {}); wenig.vo = {}; wenig.log = {};
    gleich('mit weniger als drei Teilen kein Alter', mk({ geb: '2001-03-15' }, wenig).alRechne(TK), null);
  }

  /* 2. Ansicht: ohne Geburtstag ein Knopf in die Einstellungen; dort Geburtstag und Geschlecht */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: UHR, skript: huelle, daten: daten(tage()) });
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await page.waitForTimeout(150);
    gleich('ohne Geburtstag: Hinweis mit Knopf', await page.$eval('#v-gewicht .empty', e => e.innerText.includes('Geburtstag') && !!e.querySelector('[data-g="algeb"]')), true);
    await page.click('#v-gewicht [data-g="algeb"]'); await page.waitForTimeout(250);
    gleich('Knopf öffnet Einstellungen → Gesundheit', await page.$eval('#es-title', e => e.textContent), 'Gesundheit');
    /* Sein Bild 17.12.: Im kurzen Feld rechts in der Zeile stand das Datum links, rechts blieb das Feld leer. Mittig; am iPhone richtet die eigene Regel für den Wert das Datum aus
       (der Test-Browser kennt sie nicht, darum auch im Code geprüft). Gegenfall: Das breite Datumsfeld im Blatt Gewicht bleibt linksbündig wie ein Textfeld. */
    gleich('Geburtstag: Datum im kurzen Feld mittig', await page.$eval('#es-geb', e => getComputedStyle(e).textAlign), 'center');
    p.ok('Geburtstag: mittig auch am iPhone (Regel für den Wert des Datums)', /\.es-geb input::-webkit-date-and-time-value\{text-align:center\}/.test(require('fs').readFileSync(require('path').resolve(__dirname, '..', 'index.html'), 'utf8')));
    gleich('Gegenfall: breites Datumsfeld bleibt linksbündig', await page.$eval('#w-date', e => getComputedStyle(e).textAlign), 'start');
    await page.fill('#es-geb', '2001-03-15'); await page.dispatchEvent('#es-geb', 'change');
    await page.click('#es-body [data-h="sex"][data-v="w"]');
    gleich('gespeichert: Geburtstag und Geschlecht', await gespeichert(page).then(d => [d.E.geb, d.E.sex]), ['2001-03-15', 'w']);
    await page.click('#es-body [data-h="sex"][data-v="m"]');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    const z = await page.$eval('#v-gewicht .al', e => e.innerText.replace(/\s+/g, ' '));
    p.ok('Ring mit Zahl, „Biologisches Alter“ und „Jahre jünger“', /\d+,\d Biologisches Alter \d+,\d Jahre (jünger|älter)/i.test(z), z);
    gleich('Ring: Canvas da', await page.$$eval('#v-gewicht .al canvas', l => l.length), 1);
    gleich('kein Tempo mehr, dafür der Verlauf in Jahren mit Ablesen', await page.evaluate(() => [/Tempo/.test(document.querySelector('#v-gewicht').innerText), document.querySelectorAll('#v-gewicht .w-graph svg.scrub').length, JSON.parse(document.querySelector('#v-gewicht .w-graph svg.scrub').dataset.pts).length]), [false, 1, 27]);   // 26 Wochen zurück und die letzte
    const zeilen = await page.$$eval('#v-gewicht .al-l [data-g="alteil"]', l => l.map(b => b.dataset.v)), bal = await page.$$eval('#v-gewicht .al-l [data-g="alteil"]', l => Object.fromEntries(l.map(b => [b.dataset.v, [b.querySelector('b').textContent, parseFloat(b.querySelector('.alb em').style.left), b.querySelector('.alb i').className]])));
    gleich('sieben Teile, die stärksten Verjünger oben', [zeilen.length, zeilen.slice(0, 2)], [7, ['vo', 'ry']]);
    /* gemeinsame Skala ±4 Jahre, Mitte 50 %, rechts jünger: VO2max −3,67 → 50 + 3,67 ÷ 4 · 50 = 95,9 %; Training 0 → genau Mitte */
    p.ok('Balken: VO2max rechts bei 95,9 %, Trainingsminuten in der Mitte', bal.vo[0] === '−3,7' && Math.abs(bal.vo[1] - 95.9) < 0.3 && bal.vo[2] === 'gut' && bal.ex[0] === '0,0' && bal.ex[1] === 50, JSON.stringify(bal));
    p.ok('was am meisten bringt: 1.000 Schritte (0,2) vor einem VO2max an der Grenze (0,3 bis zur Grenze)', /Am meisten bringt gerade: (VO2max|Schritte)\. .* jünger\./.test(await page.$eval('#v-gewicht .al-he', e => e.innerText.replace(/\s+/g, ' '))), await page.$eval('#v-gewicht .al-he', e => e.innerText));
    await page.click('#v-gewicht .al-l [data-v="sc"]'); await page.waitForTimeout(250);
    p.ok('Blatt eines Teils: Name und Quelle', await page.evaluate(() => document.querySelector('#al-title').textContent === 'Schritte' && document.querySelector('#al-body').innerText.includes('Ding 2025') && /Zählt 0 bei 7\.000 am Tag\. Höchstens 0,8 Jahre jünger \(10\.900 am Tag\), höchstens 3,2 Jahre älter \(2\.000 am Tag\)\. 1\.000 mehr am Tag machen dich rund 0,\d Jahre jünger/.test(document.querySelector('#al-body').innerText)), await page.$eval('#al-body', e => e.innerText));
    p.ok('Blatt: zählt halb', await page.$eval('#al-body', e => e.innerText.includes('halb')));
    await page.click('#al-close'); await page.waitForTimeout(300);
    p.ok('Wolke ist ein echter Knopf ohne tabindex (v282: sonst blauer Fokusrahmen am iPhone nach dem Tippen)', await page.$eval('#v-gewicht .al', e => e.tagName === 'BUTTON' && !e.hasAttribute('tabindex') && getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(e).borderTopWidth === '0px'));
    await page.click('#v-gewicht .al'); await page.waitForTimeout(250);
    p.ok('Tipp auf den Ring: „Wie gerechnet“ mit Nullpunkt, 60 Tagen und Genauigkeit', await page.evaluate(() => { const t = document.querySelector('#al-body').innerText; return document.querySelector('#al-title').textContent === 'Wie gerechnet' && /Nullpunkt/.test(t) && /60 Tage/.test(t) && /± 1,6 Jahre/.test(t) && !/vorläufig/i.test(t); }));
    await page.click('#al-close'); await page.waitForTimeout(300);
    /* Server: track-heute mit track_alter, track-koerper mit Schritten */
    await page.evaluate(() => { window.TrackHuelle.info({ app: '3.9', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); });
    await page.evaluate(() => window.TrackHuelle.hochladen()); await page.waitForTimeout(400);
    const docs = await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && { h: JSON.parse(m.docs['track-heute']), k: JSON.parse(m.docs['track-koerper']) }; });
    p.ok('Server: track-heute.track_alter mit sieben Teilen und Nullpunkt, ohne Tempo', !!docs && docs.h.track_alter && docs.h.track_alter.teile.length === 7 && docs.h.track_alter.teile.find(x => x.teil === 'Schritte').null_bei === 7000 && !('tempo' in docs.h.track_alter) && !('vorlaeufig_tage_von_60' in docs.h.track_alter), JSON.stringify(docs && docs.h.track_alter));
    const zl = docs && docs.k.tage.find(x => x[0] === TK);
    gleich('Server: track-koerper hat Schritte und Trainingsminuten', zl && zl.slice(18, 20), [9000, 30]);   // feste Plätze 18 und 19 (bis v297 von hinten gezählt; seit v298 hängt nacht_ruhepuls dahinter, die alten Spalten bleiben an ihrem Platz)
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 3. Health 3.9: Schritte und Trainingsminuten je Tag kommen an und bleiben */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: UHR, skript: huelle, daten: daten({ kp: {}, vo: {}, log: {}, meta: {} }) });
    await page.evaluate(() => window.TrackHuelle.form({ kp: [{ d: '2026-12-09', sc: 8123, ex: 41 }, { d: '2026-12-08', sc: -5, ex: 5000 }] })); await page.waitForTimeout(200);
    gleich('Schritte und Minuten gespeichert, Unsinn nicht', (await gespeichert(page)).T.kp, { '2026-12-09': { sc: 8123, ex: 41 } });
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 4. Hell, 320 px: nichts ragt hinaus */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: UHR, skript: huelle, daten: daten(tage(), { geb: '2001-03-15', sex: 'm' }), hell: true, breite: 320 });
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await page.waitForTimeout(200);
    gleich('320 px: nichts breiter als die Seite', await page.evaluate(() => [...document.querySelectorAll('#v-gewicht *')].filter(e => e.getBoundingClientRect().right > innerWidth + 0.5).map(e => e.tagName + '.' + (e.getAttribute('class') || '') + ':' + Math.round(e.getBoundingClientRect().right) + '/' + (e.closest('[class]') || {}).className)), []);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* v347: Fortschritt zeigt den Abstand zum echten Alter (bis v346 das Tempo), je volle Woche (Mo–So); die Zahl ändert sich erst montags und ist dieselbe wie unter Gesundheit */
  {
    const t = tage(i => i < 20 ? { sc: 3000, rp: 70 } : {}), wert = async uhr => { const { browser, page, fehler } = await oeffnen({ uhr, skript: huelle, daten: daten(t, { geb: '2001-03-15', sex: 'm' }) });
      await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="fort"]'); await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const b = document.querySelector('#v-training [data-t="feb"][data-v="al"]'); return b ? { n: b.querySelector('span').textContent, z: b.querySelector('b').firstChild.textContent.trim() } : null; });
      await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await page.waitForTimeout(150); const g = await page.$eval('#v-gewicht .al-d', e => e.textContent);
      await browser.close(); return Object.assign({ fehler, g }, r); };
    const [mi, so, mo] = await Promise.all([new Date(2026, 11, 9, 20, 0), new Date(2026, 11, 13, 20, 0), new Date(2026, 11, 14, 20, 0)].map(wert));
    gleich('Fortschritt: Zeile heißt „Biologisches Alter“', mi.n, 'Biologisches Alter');
    p.ok('… Wert in Jahren, dieselbe Zahl wie unter Gesundheit → Alter', /^−\d,\d J$/.test(mi.z) && mi.g === mi.z.replace('−', '').replace(' J', '') + ' Jahre jünger', mi.z + ' / ' + mi.g);
    gleich('… Mittwoch und Sonntag derselben Woche: dieselbe Zahl (letzte volle Woche)', [so.z, so.g], [mi.z, mi.g]);
    p.ok('… Montag: die neue Woche zählt (Zahl anders, weil die schlechten Tage weiterlaufen)', mo.z !== so.z && mo.g !== so.g, mi.z + ' / ' + so.z + ' / ' + mo.z);
    gleich('keine Fehler', [].concat(mi.fehler, so.fehler, mo.fehler), []);
  }
  /* v347: seit 43 Tagen mit der Uhr: „vorläufig“; älter als das echte Alter: rote Balken nach links */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: UHR, skript: huelle, daten: daten((() => { const t = tage(i => i >= 47 ? { rp: null, na: null, nb: null, sl: null, ex: null, sc: null } : { rp: 80, sc: 3000, ex: 5 }); for (const d in t.vo) t.vo[d] = 30; t.log = {}; t.meta = {}; return t; })(), { geb: '2001-03-15', sex: 'm' }) });
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await page.waitForTimeout(200);
    const r = await page.evaluate(() => ({ vor: (document.querySelector('#v-gewicht').innerText.match(/vorläufig, Tag \d+ von 60/) || [''])[0], alt: /älter$/.test(document.querySelector('#v-gewicht .al-d').textContent), li: [...document.querySelectorAll('#v-gewicht [data-g="alteil"]')].filter(b => ['vo', 'rp', 'sc', 'ex'].includes(b.dataset.v)).every(b => parseFloat(b.querySelector('.alb em').style.left) < 50 && !b.querySelector('.alb i').className && b.querySelector('b').className === 'aus'), fehlt: /Fehlt noch: Krafttraining\./.test(document.querySelector('#v-gewicht').innerText) }));
    gleich('43 Tage bis zum letzten Sonntag: vorläufig; schlechte Werte links; Kraft fehlt', [r, fehler], [{ vor: 'vorläufig, Tag 43 von 60', alt: true, li: true, fehlt: true }, []]); await browser.close();
  }

  /* Audit 20./21.12., Teil 1c. Uhr wie oben (Do 10.12.2026, 20 Uhr).
     T1c-1: Fortschritt → Alter (bis v346 Alterungstempo): Die Wochen werden nur für den gewählten Zeitraum gerechnet (Zeitraum ÷ 7 + 2); die Kachel „Beginn“ zeigte deshalb je Zeitraum eine andere
            Woche als „Beginn“. Sie entfällt beim Alterungstempo. Gegenfall: Ruhepuls behält „Beginn“ (der allererste Wert, in jedem Zeitraum derselbe).
     T1c-5: Vorzeichen erst nach dem Runden. Mann, 36,5 Jahre, ohne VO2max (Ruhepuls zählt voll): Median 64,56; an 11 von 20 Tagen 65, sonst 64 → Schnitt 64,55 → −0,01 → „0,0“ (bis v320 „−0,0“),
            Summe −0,01 → „genau dein Alter“. Gegenfall: Ruhepuls 55 (Prüfungen oben) behält sein Minus.
     T1c-6: Schlafdauer im Alter = Hauptschlaf wie auf Heute und der Schlaf-Seite (REM 90 + Kern 250 + Tief 80 = 7:00 h), nicht aller Schlaf des Tages samt Mittagsschlaf (sl 480 = 8:00 h). */
  {
    const auf = async (t, E) => { const o = await oeffnen({ uhr: UHR, daten: daten(t, E || { geb: '1990-06-15', sex: 'm' }) }); return o; };
    const blatt = async (page, k, z) => { await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await page.waitForTimeout(100);
      await page.click('#v-training [data-t="fzr"][data-v="' + z + '"]'); await page.waitForTimeout(100); await page.click('#v-training [data-t="feb"][data-v="' + k + '"]'); await page.waitForTimeout(250);
      return page.evaluate(() => [...document.querySelectorAll('#an-body .figs .fig')].map(f => f.innerText.replace(/\s+/g, ' ')).filter(f => /Beginn/.test(f)).length); };
    let o = await auf(tage(i => i < 40 ? { rp: 50 } : {}));
    await bereich(o.page, 'training'); await o.page.click('#v-training .subtabs [data-v="fort"]'); await o.page.waitForTimeout(150);
    gleich('Alter im Fortschritt: keine Kachel „Beginn“ (4 W, 3 M, 6 M); Gegenfall Ruhepuls: „Beginn“ bleibt', [await blatt(o.page, 'al', '4w'), await blatt(o.page, 'al', '3m'), await blatt(o.page, 'al', '6m'), await blatt(o.page, 'rp', '4w'), o.fehler], [0, 0, 0, 1, []]);
    await o.browser.close();
    { const t = tage(i => Object.assign({ rp: i % 20 < 11 ? 65 : 64, sc: 7000, ex: 22, sl: 390 }, i >= 5 ? { na: null, nb: null } : {})); t.vo = {}; t.log = {}; t.meta = {}; o = await auf(t); }   // ohne VO2max und Gym: nur die vier Teile
    await bereich(o.page, 'gewicht'); await o.page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await o.page.waitForTimeout(200);
    const t5 = await o.page.evaluate(() => ({ kopf: document.querySelector('#v-gewicht .al-d').textContent, teile: [...document.querySelectorAll('#v-gewicht [data-g="alteil"]')].map(b => b.dataset.v + ' ' + b.querySelector('b').textContent.trim()).filter(x => /^(rp|ex) /.test(x)).sort() }));
    gleich('kein Vorzeichen vor „0,0“ (Ruhepuls −0,01) und bei 0,0 Jahren „genau dein Alter“', [t5.teile, t5.kopf, o.fehler], [['ex 0,0', 'rp 0,0'], 'genau dein Alter', []]);
    await o.browser.close();
    o = await auf(tage(() => ({ sl: 480, pr: 90, pk: 250, pt: 80, pw: 20 })));
    await bereich(o.page, 'gewicht'); await o.page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await o.page.waitForTimeout(200);
    /* T1c-3 und T1c-2 (Gewicht): Wiegungen vor 21, 14, 7, 0 Tagen 81,0 · 81,1 · 81,0 · 81,1 → +0,02 kg je Woche, angezeigt „0,0 kg/Woche“: ohne Farbe, auch mit Ziel (bisher grün).
       Gegenfall: 82,0 · 81,6 · 81,2 · 80,8 zum Ziel 78 hin → grün (Klasse up). Erste Wiegung am 5.3.2025 → „Seit 5. März 2025“ (bisher ohne Jahr). */
    { const gew = async w => { const d = daten(tage()); d.W = { goal: 78, goalFrom: 86, entries: Object.assign({ '2025-03-05': 86 }, Object.fromEntries(w.map((v, i) => [keyOf(addDays(parseKey(TK), -21 + 7 * i)), v]))) };
        const q = await oeffnen({ uhr: UHR, daten: d }); await bereich(q.page, 'gewicht'); const sub = await q.page.$('#v-gewicht [data-g="sub"][data-v="gewicht"]'); if (sub) { await sub.click(); await q.page.waitForTimeout(150); }
        const r = await q.page.evaluate(() => { const sp = document.querySelector('#v-gewicht .w-hero .sub span'); return [sp.textContent, sp.className, /Seit 5\. März 2025/.test(document.querySelector('#v-gewicht').innerText)]; }); await q.browser.close(); return r.concat([q.fehler.length]); };
      gleich('Gewicht: „0,0 kg/Woche“ ohne Farbe trotz Ziel; „Seit 5. März 2025“ mit Jahr', await gew([81, 81.1, 81, 81.1]), ['0,0 kg/Woche', '', true, 0]);
      gleich('Gegenfall: −0,4 kg/Woche zum Ziel hin bleibt grün', await gew([82, 81.6, 81.2, 80.8]), ['−0,4 kg/Woche', 'up', true, 0]); }
    gleich('Schlafdauer im Alter = Hauptschlaf 7:00 h, nicht 8:00 h samt Mittagsschlaf', [await o.page.evaluate(() => document.querySelector('#v-gewicht [data-g="alteil"][data-v="sl"] small').textContent), o.fehler], ['7:00 Std', []]);
    await o.browser.close();
  }

  p.ende();
});
