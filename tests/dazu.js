// 30.12.2026, sein „alles einbauen“: Wochenziel, Was dir guttut, Pulserholung, kurze Morgenfrage, Jahr als Striche, Punkte im Kalender blau. Rechnungen in PLAN-BELASTUNG.md, „Neu ab 30.12.“.
// Am Stand davor (ALT=<ordner mit index.html>) rot.
process.env.TZ = 'Europe/Berlin';
const { oeffnen, text, bereich, gespeichert, einstSeite, pruefer, lauf } = require('./lib');
const url = process.env.ALT ? 'file://' + require('path').resolve(process.env.ALT, 'index.html') : undefined;
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const TK = '2026-12-09', um = (h, m) => new Date(2026, 11, 9, h, m || 0), pad = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), vor = i => key(new Date(2026, 11, 9 - i));   // Mittwoch
const nacht = (i, x) => { const a = new Date(2026, 11, 8 - i, 23, 0).getTime(), j = i % 3; return Object.assign({ sl: 480, na: a, nb: a + 490 * 6e4, pw: 10, pr: 120, pk: 240, pt: 120, nh: 56, nv: i ? [40, 50, 62.5][j] : 50, nq: i ? [50, 54, 58][j] : 54, rp: 55 }, x); };
const naechte = (n = 30) => { const kp = {}; for (let i = n; i >= 0; i--) kp[vor(i)] = nacht(i); return kp; };
const daten = (kp, m = {}) => ({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: {} }, T: Object.assign({ runs: {}, hk: {}, vo: {}, kp }, m.T), E: Object.assign({ mgb: 0 }, m.E), ...(m.K ? { K: m.K } : {}) });
const gym = (tage, dur = 2700) => ({ ex: { a: { n: 'Bankdrücken' } }, plans: { p1: { n: 'Tag A', items: [{ id: 'a', sets: 3 }] } }, log: Object.fromEntries(tage.map(d => [d, { a: [[60, 8]] }])), meta: Object.fromEntries(tage.map(d => [d, { dur, plan: 'p1' }])) });
const auf = async (d, uhr, o = {}) => { const x = await oeffnen(Object.assign({ url, uhr, skript: huelle, daten: d, morgen: true }, o)); await x.page.evaluate(() => window.TrackHuelle.info({ app: '4.6', health: 'an', server: { t: 0, s: 0 } })); await x.page.waitForTimeout(250); return x; };
const seite = async (page, v) => { await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="' + v + '"]'); await page.waitForTimeout(120); };
const docs = async page => { await page.evaluate(() => { window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); window.TrackHuelle.hochladen(); }); await page.waitForTimeout(300); return page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && Object.fromEntries(Object.entries(m.docs).map(([k, v]) => [k, JSON.parse(v)])); }); };

lauf(async () => {
  const p = pruefer('Neu ab 30.12.'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));
  const nur = process.env.NUR ? process.env.NUR.split(',') : null, teile = [], teil = (n, f) => { if (!nur || nur.includes(n)) teile.push(f); };
  const kachel = page => page.evaluate(() => { const k = document.querySelector('#v-heute .hk-training'); return k && [[...k.querySelectorAll('.wz > span')].map(z => z.children[0].textContent + ' ' + z.children[1].textContent.replace('von', ' von') + ' · ' + z.querySelectorAll('i.an').length + '/' + z.querySelectorAll('i').length), k.querySelectorAll('.hk-woche i').length]; });

  /* 1. Wochenziel. Mo Gym 45 min und 60 Trainingsminuten → 15 Ausdauer; Di 30, Mi 20 → 65 von 150 (6,5 von 15 Feldern → 6); Kraft 45 von 40 → voll. Der Sonntag davor zählt nicht */
  teil('ziel', async () => {
    const kp = naechte(); Object.assign(kp[vor(2)], { ex: 60, sc: 8000 }); Object.assign(kp[vor(1)], { ex: 30, sc: 8000 }); Object.assign(kp[TK], { ex: 20, sc: 4000 }); Object.assign(kp[vor(3)], { ex: 99, sc: 8000 });
    const x = await auf(daten(kp, { K: gym([vor(2), vor(9)]) }), um(13)); gleich('Ausdauer ohne die Minuten im Gym, nur diese Woche', await kachel(x.page), [['Ausdauer 65 von 150 · 6/15', 'Kraft 45 von 40 · 15/15'], 0]);
    const d = await docs(x.page); gleich('Server: dieselben Zahlen', d && d['track-heute'].koerper.wochenziel_minuten, { ausdauer: { bisher: 65, ziel: 150 }, kraft: { bisher: 45, ziel: 40 } }); gleich('keine Fehler', x.fehler, []); await x.browser.close();
    { const e = await auf(daten(kp, { K: gym([vor(2), vor(9)], 9000) }), um(13), { breite: 320 }); gleich('320 px: Name und Zahl berühren sich nicht, nichts ragt über den Innenrand', await e.page.evaluate(() => { const k = document.querySelector('#v-heute .hk-training').getBoundingClientRect(); return [...document.querySelectorAll('.wz > span')].map(z => { const t = document.createRange(); t.selectNodeContents(z.children[0]); const a = t.getBoundingClientRect(), b = z.children[1].getBoundingClientRect(), u = z.children[2].lastElementChild.getBoundingClientRect(); return b.left - a.right >= 4 && b.right <= k.right - 12 && u.right <= k.right - 12; }); }), [true, true]); await e.browser.close(); }
    const ohne = await auf(daten(naechte(), { K: gym([vor(2), vor(9)]) }), um(13)); gleich('ohne Trainingsminuten der Uhr: weiter Einheiten und die sieben Punkte', await kachel(ohne.page), [[], 7]); await ohne.browser.close();
    const nichts = await auf(daten(naechte(), { T: { runs: { r: { d: vor(1), m: 5000, s: 1800, hr: 150, a: 'z2', k: 'out' } } } }), um(13)); gleich('Gegenfall ohne beides: weiter die sieben Punkte', await kachel(nichts.page), [[], 7]); await nichts.browser.close();
    const mo = await auf(daten((() => { const k = naechte(); Object.assign(k[vor(3)], { ex: 99 }); return k; })(), { K: gym([vor(9)]) }), new Date(2026, 11, 7, 8, 0)); gleich('Montag früh: beide bei null', await kachel(mo.page), [['Ausdauer 0 von 150 · 0/15', 'Kraft 0 von 40 · 0/15'], 0]); await mo.browser.close();
  });

  /* 2. Was dir guttut. 130 Nächte, die Schritte des Tages davor heben HRV und senken den Puls; hier mit eigener Rechnung nachgezählt. Gegenfall: dieselben Schritte, aber ohne Zusammenhang → nichts Eindeutiges */
  let sd = 11; const zu = () => (sd = (sd * 16807) % 2147483647) / 2147483647, glocke = () => zu() + zu() + zu() + zu() + zu() + zu() - 3;
  const reihe = (n, staerke) => { const kp = {}, sc = {}; for (let i = n + 1; i >= 0; i--) sc[i] = Math.round(4000 + 9000 * zu()); for (let i = n - 1; i >= 0; i--) { const k = staerke * (sc[i + 1] - 8500) / 2600 + glocke() * 0.9; kp[vor(i)] = nacht(i, { nv: Math.round(50 * Math.exp(0.12 * k)), nq: Math.round((54 - 2.4 * k) * 10) / 10, sc: sc[i], na: undefined }); const a = new Date(2026, 11, 8 - i, 23, 0).getTime() + Math.round(glocke() * 20) * 6e4; Object.assign(kp[vor(i)], { na: a, nb: a + 490 * 6e4 }); } kp[vor(n)] = { sc: sc[n] }; return kp; };
  teil('gut', async () => {
    const lies = async kp => { const x = await auf(daten(kp), um(13)); await seite(x.page, 'erholung'); const r = await x.page.$$eval('#v-gewicht .gt-l', l => l.map(e => e.children[0].textContent + ' ' + e.children[1].textContent)), n = await x.page.$$eval('#v-gewicht .note', l => (l.map(e => e.textContent).find(t => /Punkte/.test(t)) || '')); const d = await docs(x.page); const s = d && d['track-heute'].koerper.tut_gut; await x.browser.close(); return [r, n, s, x.fehler]; };
    const kp = reihe(130, 0.9), [l, note, sv, f] = await lies(kp);
    const pt = +(/Viele Schritte am Tag davor \+(\d+)/.exec(l.join('|')) || [])[1];
    /* eigene Rechnung: Unterschied des oberen gegen das untere Drittel, aus den Rohwerten: je Nacht z = Mittel aus HRV und Puls gegen Median und übliche Breite der 60 Nächte davor, mal 15 */
    const med = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }, br = (a, m, min) => { const s = a.map(v => Math.abs(v - m)).sort((x, y) => x - y).slice(0, Math.ceil(0.9 * a.length)); return Math.max(min, 1.52 * s.reduce((x, y) => x + y, 0) / s.length); };
    const y = {}; for (let i = 130; i >= 4; i--) { const v = kp[vor(i)]; if (!v || !v.nv) continue; const da = []; for (let q = i + 1; q <= i + 60; q++) if (kp[vor(q)] && kp[vor(q)].nv) da.push(kp[vor(q)]); if (da.length < 14) continue; const h = da.map(q => Math.log(q.nv)), r = da.map(q => q.nq), mh = med(h), mr = med(r), k = z => Math.max(-3, Math.min(3, z)); y[i] = 15 * (k((Math.log(v.nv) - mh) / br(h, mh, 0.05)) + k(-(v.nq - mr) / br(r, mr, 1.5))) / 2; }   // bis Samstag, 5.12.
    const p2 = Object.keys(y).map(i => [kp[vor(+i + 1)].sc, y[i]]).sort((a, b) => a[0] - b[0]), n3 = Math.floor(p2.length / 3), mi = a => a.reduce((s, q) => s + q[1], 0) / a.length, roh = mi(p2.slice(-n3)) - mi(p2.slice(0, n3));
    p.ok('viele Schritte helfen: erkannt, die Punkte wie von Hand (Drittel gegen Drittel ' + roh.toFixed(1) + ', etwas gekürzt)', pt > 5 && Math.abs(pt - roh) < 0.2 * roh + 1.5, JSON.stringify(l)); gleich('sonst steht nichts da', l.length, 1);
    p.ok('der Satz nennt die Nächte und dass es kein Beweis ist', new RegExp('aus ' + p2.length + ' Nächten.*kein Beweis').test(note), note); gleich('Server: derselbe Fund', sv, { naechte: p2.length, punkte_erholung_am_morgen_danach: { 'Viele Schritte am Tag davor': pt } }); gleich('keine Fehler', f, []);
    gleich('Gegenfall ohne Zusammenhang: nichts wird behauptet', (await lies(reihe(130, 0)))[0].map(t => t.replace(/\d+/, 'n')), ['Noch nichts Eindeutiges n Nächte']);
    const wenig = await lies(naechte(40)); gleich('unter 60 Nächten nur, wie viele fehlen (23 mit Erholung bis Samstag)', [wenig[0], wenig[2]], [['Kommt nach 60 Nächten noch 37'], undefined]);
  });

  /* 3. Pulserholung aus Health: gespeichert, bleibt nach dem Neuladen, in der Sicherung, im Fortschritt; Unbrauchbares fällt weg, ein zweites gleiches Mal ändert nichts */
  teil('puls', async () => {
    const x = await auf(daten(naechte()), um(13)), { page } = x, pe = [[vor(20), 28], [vor(12), 31], [vor(5), 33.4], [vor(1), 41]];
    await page.evaluate(l => window.TrackHuelle.form({ pe: l.concat([['kaputt', 30], ['2026-12-01', 900], ['2026-12-02', 'x'], 7]) }), pe); await page.waitForTimeout(150);
    gleich('gespeichert, nur Brauchbares, ganze Schläge', (await gespeichert(page)).T.pe, { [vor(20)]: 28, [vor(12)]: 31, [vor(5)]: 33, [vor(1)]: 41 });
    const vorher = await page.evaluate(() => localStorage.getItem('takt.v1')); await page.evaluate(l => window.TrackHuelle.form({ pe: l }), pe); await page.waitForTimeout(100); gleich('dasselbe noch einmal: nichts ändert sich', await page.evaluate(() => localStorage.getItem('takt.v1')) === vorher, true);
    await page.reload(); await page.waitForTimeout(300); await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="fort"]'); await page.waitForTimeout(100);
    /* Schnitt der letzten drei: (28 + 31 + 33) ÷ 3 = 30,7 und (31 + 33 + 41) ÷ 3 = 35 → +4 */
    gleich('Fortschritt: 35, +4', await page.$eval('#v-training .f-z[data-v="pe"]', b => b.querySelector('b').textContent.trim()), '35+4');
    await page.click('#v-training .f-z[data-v="pe"]'); await page.waitForTimeout(200); p.ok('Tipp öffnet das Blatt mit der Kurve', await page.$eval('dialog[open]', d => /Pulserholung/.test(d.innerText) && !!d.querySelector('svg.scrub')));
    gleich('keine Fehler', x.fehler, []); const s = await gespeichert(page); await x.browser.close();
    const y = await auf(s, um(13)), d = await docs(y.page); gleich('Server: letzter Wert und Spalte je Tag', [d['track-heute'].koerper.pulserholung, d['track-koerper'].tage.find(z => z[0] === vor(1))[d['track-koerper'].spalten.indexOf('pulserholung_schlaege')]], [{ tag: vor(1), schlaege_in_der_ersten_minute: 41 }, 41]); await y.browser.close();
  });

  /* 4. Kurze Morgenfrage nach 30 Antworten: ein Tipp, nichts verdeckt; davor, mittags und nach der Antwort nicht */
  const mg = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [vor(i + 1), { s: 6, e: 6, sc: 80, er: 70 }]));
  teil('kurz', async () => {
    const x = await auf(daten(naechte(), { T: { mg: mg(30) } }), um(8, 30)), { page } = x;
    gleich('Karte mit drei Knöpfen, die Zahlen stehen da', [await page.$$eval('#v-heute .mg-kurz button', l => l.map(b => b.textContent)), await page.$eval('#v-heute .tr-k b', b => b.textContent), !!(await page.$('#mgsheet[open]'))], [['schlapp', 'normal', 'fit'], '75', false]);
    p.ok('Tippflächen mindestens 44 hoch', await page.$$eval('#v-heute .mg-kurz button', l => l.every(b => b.getBoundingClientRect().height >= 44)));
    await page.click('#v-heute .mg-kurz button:last-child'); await page.waitForTimeout(150); gleich('gemerkt mit der Erholung dieses Morgens, die Karte ist weg', [(await gespeichert(page)).T.mg[TK], !!(await page.$('#v-heute .mg-kurz'))], [{ g: 3, er: 75 }, false]);
    await page.click('#toast button'); await page.waitForTimeout(200); gleich('Rückgängig: wieder da', [(await gespeichert(page)).T.mg[TK], !!(await page.$('#v-heute .mg-kurz'))], [undefined, true]); gleich('keine Fehler', x.fehler, []); await x.browser.close();
    const da = async (d, u) => { const y = await auf(d, u); const r = [!!(await y.page.$('#v-heute .mg-kurz')), !!(await y.page.$('#mgsheet[open]'))]; await y.browser.close(); return r; };
    gleich('nicht mittags, nicht ausgeschaltet; mit 29 Antworten weiter das Blatt', [await da(daten(naechte(), { T: { mg: mg(30) } }), um(12, 5)), await da(daten(naechte(), { T: { mg: mg(30) }, E: { mga: 0 } }), um(8, 30)), (await da(daten(naechte(), { T: { mg: mg(29) } }), um(8, 30)))[0]], [[false, false], [false, false], false]);
    /* Ergebnis: ab zehn kurzen Antworten eine eigene Zeile */
    const viel = mg(30); for (let i = 1; i <= 12; i++) viel[vor(i)] = { g: 1 + i % 3 }; for (let i = 31; i <= 42; i++) viel[vor(i)] = { s: 6, e: 6 };
    const z = await auf(daten(naechte(60), { T: { mg: viel } }), um(13)); await einstSeite(z.page, 'gewicht'); await z.page.click('[data-h="mgerg"]'); await z.page.waitForTimeout(250); p.ok('Ergebnis: Zeile „kurze Frage“ mit 12 Morgen', /Erholung, kurze Frage\s*Zusammenhang .* 12 Morgen/.test((await text(z.page, '#mg-body')).replace(/\n/g, ' ')), await text(z.page, '#mg-body')); await z.browser.close();
  });

  /* 5. Jahr: 365 Striche, einer je Tag; blau die Trainingstage, ganz leise vor dem ersten Training und in der Zukunft. Punkte in Wochenleiste und Kalender im Blau des Trainings */
  teil('jahr', async () => {
    const x = await auf(daten(naechte(), { K: gym([vor(1), vor(2), vor(9)]) }), um(13)), { page } = x; await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]').catch(() => {});
    gleich('Punkt der Woche in der Farbe des Trainings', await page.evaluate(() => { const t = document.createElement('i'); t.style.background = 'var(--pf-training)'; document.body.appendChild(t); const s = getComputedStyle(t).backgroundColor; t.remove(); return getComputedStyle(document.querySelector('#v-training .wk u.g')).backgroundColor === s; }), true);
    await page.click('#v-training [data-t="mode"][data-v="year"]'); await page.waitForTimeout(120);
    /* 2026: Trainings am 30.11., 7. und 8.12. Frei seit dem ersten: 1.–6.12. und heute = 7; der Rest (365 − 3 − 7 = 355) davor oder noch nicht dran */
    gleich('3 blau, 7 frei, 355 leise', await page.$eval('#v-training .jt', k => ['path.an', 'path:not([class])', 'path.fern'].map(q => (k.querySelector(q).getAttribute('d').match(/M/g) || []).length)), [3, 7, 355]);
    gleich('Ansage: Tage, nicht Einheiten', await page.$eval('#v-training .jt', k => k.getAttribute('aria-label')), '3 Tage mit Training in 2026');
    p.ok('nichts ragt aus dem Kasten', await page.$eval('#v-training .jt', k => { const a = k.getBoundingClientRect(), b = k.querySelector('path.fern').getBoundingClientRect(); return b.left > a.left && b.right < a.right - 8 && b.bottom < a.bottom; })); gleich('keine Fehler', x.fehler, []); await x.browser.close();
  });
  /* 6. Startseite (seine Wahl B, 30.12.): Erholung führt, Rat im selben Kasten; Werte in einem Kasten mit Linie und Punkt */
  teil('held', async () => {
    const mehr = (i, x) => Object.assign({ no: 96 + (i % 3) * 0.2, nr: 14 + (i % 3) * 0.3, nt: 34.5 + (i % 3) * 0.1 }, x), kp = (heute = {}) => { const k = naechte(); for (let i = 0; i <= 30; i++) Object.assign(k[vor(i)], mehr(i)); Object.assign(k[TK], heute); return k; };
    const puls = { hh: Array.from({ length: 23 }, (_, s) => s === 12 ? 25 : 0), rp: 52 }, plan = gym([vor(3)]), x = await auf(daten(kp(puls), { K: plan }), um(13)), { page } = x;
    const mass = () => page.evaluate(() => { const g = q => { const e = document.querySelector('#v-heute ' + q); return e && !e.closest('[hidden]') ? e.getBoundingClientRect() : null; }, b = g('.tr-h .kp b'), k = g('.tr-h'), r = g('.tr-h > .rt'), z = [...document.querySelectorAll('#v-heute .tr > .tr-k')].map(e => e.getBoundingClientRect()), s = document.querySelector('.tr-h .kp svg').getBoundingClientRect(), l = document.querySelector('.tr-h .kp-b:last-of-type, .tr-h .kp-k.heute').getBoundingClientRect();
      return { gross: b.height > 60, imKasten: !!r && r.bottom <= k.bottom + 1, zwei: z.length === 2 && Math.abs(z[0].top - z[1].top) < 1 && Math.abs(z[0].width - z[1].width) < 1 && z[0].top > k.bottom, rechts: Math.round(k.right - l.right), ueber: b.right > s.left, wort: getComputedStyle(document.querySelector('.tr-h .tr-s')).display }; });
    gleich('Zahl groß, Rat im selben Kasten, zwei gleiche Kacheln darunter, Balken bündig (16), nichts überlappt', await mass(), { gross: true, imKasten: true, zwei: true, rechts: 16, ueber: false, wort: 'none' });
    { const e = await auf(daten(kp(), { K: plan }), um(13)); gleich('nur Schlafscore da (noch kein Puls): die eine Kachel über die ganze Breite', await e.page.evaluate(() => { const z = [...document.querySelectorAll('#v-heute .tr > .tr-k')], t = document.querySelector('#v-heute .tr').getBoundingClientRect(); return [z.length, Math.round(z[0].getBoundingClientRect().width - t.width)]; }), [1, 0]); await e.browser.close(); }
    /* „Training heute“ lässt sich weiter allein ausblenden (alter Schlüssel div-rt) und zurückholen; ohne die Karte steht das Wort */
    const lang = async () => { const r = await (await page.$('#v-heute .st-card, #v-heute .vk')).boundingBox(); await page.mouse.move(r.x + 40, r.y + 14); await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.up(); await page.waitForTimeout(150); };
    await lang(); await page.click('#v-heute .tr-h > .rt > .bb-x'); await page.waitForTimeout(400); await page.click('#bb-fertig'); gleich('ausgeblendet und gemerkt, dafür steht das Wort', [(await gespeichert(page)).E.lay.heute.h, (await mass()).wort !== 'none'], [['div-rt'], true]);
    await page.reload(); await page.waitForTimeout(300); gleich('… bleibt nach dem Neuladen weg', (await mass()).imKasten, false);
    await lang(); await page.click('#v-heute .bb-weg [data-bk="div-rt"]'); await page.waitForTimeout(300); await page.click('#bb-fertig'); gleich('„+“ holt sie zurück', (await mass()).imKasten, true); gleich('keine Fehler', x.fehler, []); await x.browser.close();

    /* Kasten: oben, wie viele auffällig sind; auffällig rot (Zahl und Punkt), sonst weiß; Ausgeblendetes zählt nicht mit. Atmung 18 und SpO₂ 90 liegen weit draußen */
    const krank = kp({ nr: 18, no: 90 }), y = await auf(daten(krank, { K: plan }), um(13)), rot = pg => pg.evaluate(() => { const v = document.querySelector('.view:not([hidden]) .vk'), f = e => getComputedStyle(e), r = f(v.querySelector('.vk-k > span')).color, t = document.createElement('i'); t.style.color = 'var(--danger)'; document.body.appendChild(t); const soll = f(t).color; t.remove();
      return [v.querySelector('.vk-k > span').textContent, r === soll, [...v.querySelectorAll('.gwk')].filter(e => !e.hidden && f(e.querySelector('b')).color === soll).map(e => e.querySelector('.nw-n').textContent), [...v.querySelectorAll('.nw-b em')].filter(e => f(e).backgroundColor === soll).length]; });
    gleich('Heute: zwei auffällig, genau diese rot', await rot(y.page), ['2 auffällig', true, ['Atemfrequenz', 'SpO₂'], 2]);
    p.ok('jeder Punkt liegt im Kasten, Tippfläche je Wert mindestens 44 hoch', await y.page.$$eval('#v-heute .vk .gwk', l => { const k = document.querySelector('#v-heute .vk').getBoundingClientRect(); return l.every(e => { const m = e.querySelector('.nw-b em').getBoundingClientRect(), r = e.getBoundingClientRect(); return m.left >= k.left + 15 && m.right <= k.right - 15 && r.height >= 44; }); }));
    await seite(y.page, 'erholung'); gleich('Erholung: dieselben im Kasten „Werte der Nacht“', (await rot(y.page)).slice(0, 3), ['2 auffällig', true, ['SpO₂', 'Atemfrequenz']]); gleich('keine Fehler', y.fehler, []); await y.browser.close();
    const w = await auf(daten(krank, { K: plan, E: { lay: { heute: { o: [], h: ['vw-nr'] } } } }), um(13)); gleich('Ausgeblendetes zählt oben nicht mit', (await rot(w.page))[0], '1 auffällig'); await w.browser.close();
    const n = await auf(daten(kp(), { K: plan }), um(13), { breite: 320 }); gleich('normaler Tag: „alle normal“; bei 320 px zwei Spalten, nichts ragt hinaus', [(await rot(n.page))[0], await n.page.evaluate(() => { const l = [...document.querySelectorAll('#v-heute .vk .gwk')], k = document.querySelector('#v-heute .vk').getBoundingClientRect(); return [new Set(l.map(e => Math.round(e.getBoundingClientRect().left))).size, l.every(e => [...e.children].every(c => c.getBoundingClientRect().right <= k.right - 15)), document.documentElement.scrollWidth <= 320]; })], ['alle normal', [2, true, true]]); await n.browser.close();
  });
  /* 8. Kreatin (31.12.): Schalter hinter einer Zeile auf der Gym-Seite; gespeichert wird K.kr[Beginn] = letzter Tag, 1 = läuft. Mittwoch, 9.12.; von Hand gezählt: 20.11. bis 9.12. = 20 Tage, 1.11. = 39 */
  teil('kreatin', async () => {
    const plan = gym([vor(3)]), gymS = async pg => { await bereich(pg, 'training'); await pg.click('#v-training .subtabs [data-v="kraft"]'); await pg.waitForTimeout(150); };
    const zeile = pg => pg.evaluate(() => { const b = document.querySelector('#v-training [data-k="kr"]'); return b && [b.querySelector('.l>span').textContent, (b.querySelector('small') || {}).textContent || '', b.querySelector('b').textContent.trim()]; });
    const blatt = pg => pg.evaluate(() => { const g = q => { const e = document.querySelector('#krsheet ' + q); return e && !e.hidden ? e.value || e.textContent : ''; }; return [document.querySelector('#krsheet [data-kr="an"]').getAttribute('aria-checked'), g('#kr-sub'), g('#kr-von'), g('#kr-note').slice(0, 29)]; });
    const kr = async pg => (await gespeichert(pg)).K.kr, datum = async (pg, id, v) => { await pg.fill('#' + id, v); await pg.waitForTimeout(120); }, an = async pg => { await pg.click('#krsheet [data-kr="an"]'); await pg.waitForTimeout(150); };
    const x = await auf(daten({}, { K: plan }), um(13)), { page } = x; await gymS(page);
    const vorher = JSON.stringify((await gespeichert(page)).K); gleich('ohne Angabe: eine Zeile „aus“, nichts gespeichert', [await zeile(page), await kr(page)], [['Kreatin', '', 'aus'], undefined]);
    await page.click('#v-training [data-k="kr"]'); await page.waitForTimeout(400); gleich('Blatt offen: Schalter aus, kein Datum, kein Satz; Öffnen ändert nichts', [await blatt(page), JSON.stringify((await gespeichert(page)).K) === vorher], [['false', '', '', ''], true]);
    await an(page); gleich('an: beginnt heute, Tag 1, Satz zur Waage', [await kr(page), await blatt(page), await zeile(page)], [{ [TK]: 1 }, ['true', 'Tag 1', TK, 'In den ersten vier Wochen zeig'.slice(0, 29)], ['Kreatin', 'seit 9. Dez.', 'Tag 1']]);
    await an(page); gleich('am selben Tag wieder aus: hinterlässt nichts', [await kr(page), await zeile(page), await page.$$eval('#krsheet [data-kr="auf"]', l => l.length)], [{ [TK]: null }, ['Kreatin', '', 'aus'], 0]);
    await an(page); await datum(page, 'kr-von', '2026-11-20'); gleich('Beginn zurückgelegt: Tag 20, das Feld bleibt stehen', [await kr(page), await blatt(page), (await zeile(page))[2]], [{ '2026-11-20': 1, [TK]: null }, ['true', 'Tag 20', '2026-11-20', 'In den ersten vier Wochen zei'], 'Tag 20']);
    await datum(page, 'kr-von', '2026-12-20'); gleich('Gegenfall: ein Beginn in der Zukunft wird gemeldet und ändert nichts', [await kr(page), (await blatt(page))[2], /Zukunft/.test(await text(page, '.toast'))], [{ '2026-11-20': 1, [TK]: null }, '2026-11-20', true]);
    await datum(page, 'kr-von', '2026-11-01'); gleich('nach vier Wochen kein Satz mehr (Tag 39)', (await blatt(page)), ['true', 'Tag 39', '2026-11-01', '']);
    const d = await docs(page); gleich('Server: seit wann in track-heute, Zeiträume in track-gym', [d['track-heute'].gym.kreatin, d['track-gym'].kreatin], [{ seit: '2026-11-01', tag: 39 }, [{ von: '2026-11-01', laeuft: true }]]);
    await page.reload(); await page.waitForTimeout(300); await gymS(page); gleich('nach dem Neuladen gleich', await zeile(page), ['Kreatin', 'seit 1. Nov.', 'Tag 39']);
    await page.click('#v-training [data-k="kr"]'); await page.waitForTimeout(400); await an(page); gleich('aus: heute war der letzte Tag, steht unter „Früher“', [(await kr(page))['2026-11-01'], await zeile(page), (await blatt(page))[3], await page.$$eval('#krsheet [data-kr="auf"]', l => l.map(e => e.textContent))], [TK, ['Kreatin', 'zuletzt bis 9. Dez.', 'aus'], 'Es wirkt noch rund vier Woche', ['1. Nov. bis 9. Dez.39 Tage']]);
    await an(page); gleich('vertippt, wieder an: derselbe Zeitraum läuft weiter', (await kr(page))['2026-11-01'], 1);
    await an(page); await page.click('#krsheet [data-kr="auf"]'); await page.waitForTimeout(150); await datum(page, 'kr-ab', '2026-11-30'); gleich('letzter Tag berichtigt: 30 Tage', [(await kr(page))['2026-11-01'], await page.$eval('#krsheet [data-kr="auf"]', e => e.textContent)], ['2026-11-30', '1. Nov. bis 30. Nov.30 Tage']);
    await datum(page, 'kr-ab', '2026-10-01'); gleich('Gegenfall: Ende vor dem Beginn ändert nichts', [(await kr(page))['2026-11-01'], await page.$eval('#kr-ab', e => e.value)], ['2026-11-30', '2026-11-30']);
    await an(page); await datum(page, 'kr-von', '2026-11-15'); gleich('zweiter Zeitraum: Beginn im ersten wird abgelehnt', [Object.entries(await kr(page)).filter(q => q[1]), (await blatt(page))[2]], [[['2026-11-01', '2026-11-30'], [TK, 1]].sort(), TK]);
    /* getrennt einlesen: Sicherung auf ein leeres Gerät und auf eines, das schon einen überlappenden Zeitraum hat */
    const st = await gespeichert(page), datei = { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(Object.assign({ app: 'takt', v: 1 }, st))) };
    for (const [name, K, soll] of [['leer', { ex: {}, log: {} }, [['2026-11-01', '2026-11-30'], [TK, 1]]], ['überlappend', Object.assign({}, plan, { kr: { '2026-10-20': '2026-11-05' } }), [['2026-10-20', '2026-11-05'], ['2026-11-01', '2026-11-30'], [TK, 1]]]]) {
      const y = await auf(daten({}, { K }), um(13)); await bereich(y.page, 'heute'); await y.page.setInputFiles('#bk-file', datei); await y.page.waitForTimeout(600); await gymS(y.page); gleich('Sicherung eingelesen (' + name + '): alle Zeiträume da', [Object.entries(await kr(y.page)).filter(q => q[1]).sort(), await zeile(y.page)], [soll, ['Kreatin', 'seit 9. Dez.', 'Tag 1']]);
      if (name !== 'leer') { await y.page.click('#v-training [data-k="kr"]'); await y.page.waitForTimeout(400); gleich('… was sich überschneidet, steht als ein Zeitraum da', await y.page.$$eval('#krsheet [data-kr="auf"]', l => l.map(e => e.textContent)), ['20. Okt. bis 30. Nov.42 Tage']);
        await y.page.click('#krsheet [data-kr="auf"]'); await y.page.waitForTimeout(100); await y.page.click('#krsheet [data-kr="weg"]'); await y.page.waitForTimeout(200); gleich('… und wird ganz gelöscht', Object.entries(await kr(y.page)).filter(q => q[1]), [[TK, 1]]);
        await y.page.click('.toast button:not([hidden])'); await y.page.waitForTimeout(300); gleich('„Rückgängig“ holt ihn zurück', Object.entries(await kr(y.page)).filter(q => q[1]).length, 3); }
      gleich('keine Fehler (' + name + ')', y.fehler, []); await y.browser.close(); }
    gleich('keine Fehler', x.fehler, []); await x.browser.close();
    /* Unsinn in den Daten fällt weg, 320 px: nichts ragt hinaus, Tippflächen groß genug */
    const z = await auf(daten({}, { K: Object.assign({}, plan, { kr: { '2026-11-01': '2026-10-01', quatsch: 1, '2026-10-05': 7, '2026-12-01': 1 } }) }), um(13), { breite: 320 }); await gymS(z.page); gleich('Unsinn wird nicht gezeigt', await zeile(z.page), ['Kreatin', 'seit 1. Dez.', 'Tag 9']);
    await z.page.click('#v-training [data-k="kr"]'); await z.page.waitForTimeout(500); p.ok('320 px: alles im Blatt, Schalter und Feld mindestens 44 hoch', await z.page.evaluate(() => { const k = document.querySelector('#krsheet').getBoundingClientRect(); return [...document.querySelectorAll('#krsheet button, #krsheet input, #krsheet .note')].every(e => { const r = e.getBoundingClientRect(); return r.left >= k.left && r.right <= k.right; }) && ['[data-kr="an"]', '#kr-von'].every(q => document.querySelector('#krsheet ' + q).getBoundingClientRect().height >= 44); }));
    gleich('keine Fehler (320 px)', z.fehler, []); await z.browser.close();
  });
  await Promise.all([0, 1, 2].map(async () => { while (teile.length) await teile.shift()(); }));
  await p.ende(null, []);
});
