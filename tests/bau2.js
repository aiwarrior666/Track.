// Bausitzung 2 (Auftrag 21.12. abends, sein Video und seine Bilder; Tafeln 1–10): je gebautem Punkt seine Prüfung.
// Mit ALT=<ordner mit index.html> läuft dieselbe Reihe gegen einen älteren Stand (muss dort rot sein).
const { tag, oeffnen, bereich, cardioBlatt, pruefer, lauf } = require('./lib');
const URL = process.env.ALT ? 'file://' + process.env.ALT.replace(/\/$/, '') + '/index.html' : undefined;

/* Hülle wie die iPhone-App; Stress antwortet erst nach o.warte ms (so lange „lädt“ die Karte) */
const huelle = warte => '(' + (w => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => { const x = JSON.parse(JSON.stringify(o)); window.__post.push(x);
  if (x.art === 'nacht' && /^stress/.test(x.tag)) setTimeout(() => { const m0 = new Date(); m0.setHours(0, 0, 0, 0); const hr = [], st = Math.max(6e4, (Date.now() - m0.getTime()) / 40); for (let t = m0.getTime() + 6e4; t < Date.now(); t += st) hr.push([Math.round(t), 60 + Math.round(t / 3e5) % 9]);   // unabhängig von der Uhrzeit (auch kurz nach Mitternacht)
    window.TrackHuelle.nacht({ tag: x.tag, hr, hv: [], hz: [], st: [] }); }, w); } } } }; }) + ')(' + warte + ')';

/* 90 Tage aus Health (Nacht, Phasen, Puls je Stufe für die Belastung), Gewicht, VO2max, Läufe, Gym */
function daten() {
  const kp = {}, vo = {}, runs = {}, log = {}, meta = {}, we = {};
  for (let i = 0; i < 90; i++) { const k = tag(i), m = new Date(k + 'T00:00:00').getTime();
    kp[k] = { sl: i % 6 === 3 ? 335 : 470 + (i * 37) % 60, na: m - 15 * 6e4, nb: m + 7.6 * 36e5, nv: Math.round(62 + 8 * Math.sin(i / 5) + (i % 13 === 4 ? -34 : 0)), nh: 50 + i % 4, no: 95 + (i % 3) * 0.6, nr: 14 + (i % 3) * 0.3, nt: 34.5 + (i % 5) * 0.1,
      pw: i % 6 === 3 ? 48 : 15, pr: 90, pk: 240, pt: 75 - i % 9, rp: 53 + Math.round(1.6 * Math.sin(i / 8)) + (i % 19 === 3 ? 6 : 0), hv: 55 + i % 6, sc: 8000 + (i * 911) % 4000, ex: 30 + i % 40, wz: 2, lt: 30, en: 2700 + (i * 53) % 400,
      hh: Array.from({ length: 30 }, (_, j) => j < 3 ? 0 : j < 9 ? 120 : j < 14 ? 40 : j < 20 ? (i % 3 === 1 ? 6 + (i % 4) * 3 : 1) : j < 24 ? (i % 3 === 1 ? 4 + i % 5 : 0) : 0) };
    if (i % 7 === 0) vo[k] = 47 + i * 0.01;
    if (i % 7 === 2) runs['r' + i] = { d: k, m: 5000 + i * 10, s: 1650 + i, hr: 150, a: 'z2', h: 'H-' + i, dv: 2, dr: 3, sl: 1.1, bk: 240, vo: 8.4, pw: 260, st: 4800 };
    if (i % 3 === 1) { log[k] = { e1: [[70 + Math.floor((90 - i) / 15) * 2.5, 8], [70, 7]] }; meta[k] = { dur: 3600, plan: 'p1' }; }
    if (i % 2 === 0) we[k] = Math.round((90.2 + i * 0.012 + ((i * 13) % 7) * 0.08) * 10) / 10; }
  return { S: { routines: [], running: null }, LY: {}, W: { entries: we, goal: 92, goalFrom: 91 }, T: { runs, kp, vo, rp: 54 }, E: { geb: '2001-03-15', sex: 'm' },
    K: { ex: { e1: { n: 'Bankdrücken' } }, plans: { p1: { n: 'Oberkörper', items: [{ id: 'e1', sets: 2 }] } }, log, meta, live: null } };
}
const kurz = (page, ms) => page.waitForTimeout(ms || 250);
const auf = async (o = {}) => { const x = await oeffnen(Object.assign({ daten: daten(), skript: huelle(o.warte || 5), url: URL }, o)); await x.page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await kurz(x.page, 300); return x; };

lauf(async () => {
  const p = pruefer('Bausitzung 2' + (URL ? ' (ALT)' : ''));

  /* 1. Ruckeln beim Öffnen (sein Video 21.12.): Solange der Stress lädt, steht die Karte schon in voller Höhe; die Vitalwerte darunter springen nicht, wenn er da ist.
        Bis v328 stand eine Zeile „Stress wird geladen …“, die Vitalwerte sprangen beim Laden um rund 94 px nach unten. */
  {
    const { browser, page, fehler } = await auf({ warte: 1500 });
    const y = () => page.evaluate(() => { const v = document.querySelector('#v-heute .vw'); return v ? Math.round(v.getBoundingClientRect().top) : null; });
    const a = await y(); await kurz(page, 2200); const b = await y();
    p.ok('1. Vitalwerte springen nicht, wenn der Stress geladen ist', a != null && a === b, 'beim Laden ' + a + ', danach ' + b);
    p.ok('1. danach steht der Stress in der Karte', await page.evaluate(() => !!document.querySelector('#v-heute .st-card.st-kB svg path.st-l')));
    if (fehler.length) p.ok('1. ohne Seitenfehler', false, fehler.join(' | '));
    await browser.close();
  }

  /* 2. Farbsystem (Tafeln 5A, 8, 9, 10): je Familie eine Farbe; Titelpunkt blau (Anfang des Signatur-Verlaufs, sein Wort 22.12.) auf jeder Seite; Belastung Blau, nicht mehr Orange */
  {
    const { browser, page, fehler } = await auf();
    const pg = sel => page.evaluate(q => { const e = document.querySelector(q); return e ? getComputedStyle(e).getPropertyValue('--pg').trim() : null; }, sel);
    const fam = { nv: '#FF375F', no: '#22D3EE', nr: '#22D3EE', nt: '#F97316', sl: '#8B5CF6' };
    for (const k in fam) p.ok('2. Kachel ' + k + ' auf Heute in ihrer Familie ' + fam[k], (await pg('#v-heute .gwk[data-v="' + k + '"]')) === fam[k], await pg('#v-heute .gwk[data-v="' + k + '"]'));
    for (const b of ['heute', 'gewicht', 'training']) { await bereich(page, b); await kurz(page);
      const d = await page.evaluate(() => getComputedStyle(document.querySelector('.mark .dot')).color);
      p.ok('2. Titelpunkt blau (' + b + ')', d === 'rgb(59, 130, 246)', d); }
    await bereich(page, 'heute'); await kurz(page);
    /* Farbe des Werts am Bogen (--t1, auch bei 0 % gesetzt) und das Blau der Leiste auf der Seite Belastung */
    const bel = await page.evaluate(() => getComputedStyle(document.querySelector('#v-heute .tr-k[data-v="belastung"]')).getPropertyValue('--t1').trim());
    const blau = c => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c || ''); return !!m && parseInt(m[3], 16) > parseInt(m[1], 16) + 60; };
    p.ok('2. Bogen der Belastung blau (kein Orange mehr)', blau(bel), bel);
    if (fehler.length) p.ok('2. ohne Seitenfehler', false, fehler.join(' | '));
    await browser.close();
  }

  /* 4. Vitalwerte auf Heute (6B, Punkt 2 des Auftrags): Gewicht und Training im selben Raster; jede Kachel öffnet sofort ihr Blatt (bis v328: Sprung zur Seite Erholung);
        Punkt mit Schein, ohne Ring */
  {
    const { browser, page, fehler } = await auf();
    p.ok('4. Gewicht und Training im Raster der Vitalwerte', await page.evaluate(() => !!document.querySelector('#v-heute .vw .gw-raster .hk-gewicht') && !!document.querySelector('#v-heute .vw .gw-raster .hk-training') && !document.querySelector('#v-heute .ovs')));
    await page.click('#v-heute .vw .gwk[data-v="nv"]'); await kurz(page, 600);
    p.ok('4. Tipp auf HRV öffnet sofort das Blatt HRV, Heute bleibt', await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return !!d && d.id === 'ngsheet' && /HRV/.test(d.querySelector('h2').textContent) && document.body.dataset.v === 'heute'; }));
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await kurz(page);
    await page.click('#v-heute .vw .gwk[data-v="sl"]'); await kurz(page, 600);
    p.ok('4. Tipp auf Schlaf öffnet das Blatt Schlaf', await page.evaluate(() => (document.querySelector('dialog[open]') || {}).id === 'slsheet'));
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await kurz(page);
    const pk = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#v-heute .vw .gwk[data-v="nv"] .nw-n'), '::before'); return [s.boxShadow, s.filter]; });
    p.ok('4. Punkt mit Schein, ohne Ring', pk[0] === 'none' && /drop-shadow/.test(pk[1]), pk.join(' | '));
    if (fehler.length) p.ok('4. ohne Seitenfehler', false, fehler.join(' | '));
    await browser.close();
  }

  /* 5. Bögen (seine Wahl 1A): überall der Dreiviertel-Bogen; die Seite Belastung bekommt oben die Kopf-Karte wie die Erholung (Bogen links, Wort und Satz rechts) */
  {
    const { browser, page, fehler } = await auf();
    const dreiviertel = sel => page.evaluate(q => { const b = document.querySelector(q); return !!b && /^188\.5 /.test(b.getAttribute('stroke-dasharray') || ''); }, sel);
    await bereich(page, 'gewicht'); await page.click('#v-gewicht .subtabs [data-v="erholung"]'); await kurz(page, 400);
    p.ok('5. Kopf der Erholung: Dreiviertel-Bogen (kein voller Ring)', await dreiviertel('#v-gewicht .er-kopf .er-ring .tr-bg'));
    await page.click('#v-gewicht .subtabs [data-v="belastung"]'); await kurz(page, 400);
    p.ok('5. Kopf der Belastung: Karte mit Dreiviertel-Bogen, Wort und Satz', await dreiviertel('#v-gewicht .bl-hero.er-kopf .er-ring .tr-bg') && await page.evaluate(() => { const k = document.querySelector('#v-gewicht .bl-hero .er-kt'); return !!k && !!k.querySelector('b').textContent && !!k.querySelector('.sub').textContent; }));
    p.ok('5. keine Leiste mehr auf der Seite Belastung', await page.evaluate(() => !document.querySelector('#v-gewicht .bl-ls')));
    if (fehler.length) p.ok('5. ohne Seitenfehler', false, fehler.join(' | '));
    await browser.close();
  }

  /* 6. Zeitraum (2A), Achsen (3C), Reiter (4B) */
  {
    const { browser, page, fehler } = await auf();
    await bereich(page, 'gewicht'); await page.click('#v-gewicht .subtabs [data-v="gewicht"]'); await kurz(page, 400);
    p.ok('6. Gewicht: derselbe Schalter wie im Fortschritt (4 W, 3 M, 6 M, 1 J, Alles), keine Chips', await page.evaluate(() => [...document.querySelectorAll('#v-gewicht .a-range .seg2 button')].map(b => b.textContent).join(',') === '4 W,3 M,6 M,1 J,Alles' && !document.querySelector('#v-gewicht .a-range .chip')));
    await page.click('#v-gewicht .a-range [data-r="182"]'); await kurz(page);
    p.ok('6. Gewicht: 6 M lässt sich wählen', await page.evaluate(() => document.querySelector('#v-gewicht .a-range [data-r="182"]').getAttribute('aria-pressed') === 'true'));
    const spalte = sel => page.evaluate(q => { const s = document.querySelector(q); if (!s) return 'kein Graph';
      const W = s.viewBox.baseVal.width, ys = [...s.querySelectorAll('text.g-ax:not([text-anchor])')], ds = [...s.querySelectorAll('text.g-ax[text-anchor]')].filter(t => !/^Ziel/.test(t.textContent)), l = s.querySelector('.g-trend');
      const ok = [...s.querySelectorAll('.g-grid')].every(g => +g.getAttribute('x1') === 0 && +g.getAttribute('x2') === W) && ys.length && ys.every(t => +t.getAttribute('x') === 16) && ds.length && ds.every(t => +t.getAttribute('x') >= 16 && +t.getAttribute('x') <= W - 16) && l.getPointAtLength(0).x < 0.5 && W - l.getPointAtLength(l.getTotalLength()).x <= 3;
      const bx = ds.map(t => t.getBBox()), frei = bx.every((b, i) => !i || b.x >= bx[i - 1].x + bx[i - 1].width);
      return ok && frei ? 'ok' : JSON.stringify({ W, y: ys.map(t => t.getAttribute('x')), d: ds.map(t => t.getAttribute('x')), frei }); }, sel);
    p.ok('6. Gewicht: Linien und Kurve von Kante zu Kante, Werte und Datum 16 davor, Datum ohne Überlappung (25.12., B)', (await spalte('#v-gewicht .a-graph svg')) === 'ok', await spalte('#v-gewicht .a-graph svg'));
    await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="fort"]'); await kurz(page, 400);
    for (const k of ['eff', 'gym', 'rp']) { await page.click('#v-training [data-t="feb"][data-v="' + k + '"]'); await kurz(page, 700);
      p.ok('6. Fortschritt ' + k + ': von Kante zu Kante, Datum frei (25.12., B)', (await spalte('#an-body .a-graph svg')) === 'ok', await spalte('#an-body .a-graph svg'));
      await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await kurz(page); }
    for (const b of ['gewicht', 'training']) { await bereich(page, b); await kurz(page);
      p.ok('6. Reiter ' + b + ': Symbol und Wort je Reiter (4B)', await page.evaluate(v => { const l = [...document.querySelectorAll('#v-' + v + ' .subtabs button')]; return l.length >= 3 && l.every(x => x.querySelector('svg.rt-sy') && x.querySelector('.rt-w').textContent); }, b)); }
    if (fehler.length) p.ok('6. ohne Seitenfehler', false, fehler.join(' | '));
    await browser.close();
  }

  /* 7. Jede Kachel hat eine tiefere Ebene (Punkt 2 des Auftrags): Werte des Tages auf der Seite Belastung öffnen ihr Blatt mit Kurve des Zeitraums; Schlafscore auf der Erholung sofort sein Blatt */
  {
    const { browser, page, fehler } = await auf();
    await bereich(page, 'gewicht'); await page.click('#v-gewicht .subtabs [data-v="belastung"]'); await kurz(page, 400);
    const ks = await page.$$eval('#v-gewicht .gw-raster .gwk', l => l.map(b => b.tagName + ':' + b.dataset.v + ':' + (b.dataset.g || '')));
    p.ok('7. Werte des Tages sind Knöpfe zum Blatt', ks.length >= 2 && ks.every(k => /^BUTTON:[a-z]+:blw$/.test(k)), ks.join(' '));
    for (const k of ['ex', 'sc']) {
      await page.click('#v-gewicht .gwk[data-v="' + k + '"]'); await kurz(page, 600);
      const r = await page.evaluate(() => { const d = document.querySelector('#ansheet'); return [d.open, document.querySelector('#an-title').textContent, !!d.querySelector('#an-body svg.nk .g-trend'), d.querySelectorAll('#an-body .fig').length, /\d\.\d{1,2}(?!\d)/.test(d.querySelector('#an-body .hero').textContent)]; });
      p.ok('7. Blatt ' + k + ': offen, Titel, Kurve des Zeitraums, Höchster und Tiefster, deutsche Zahlen', r[0] && !!r[1] && r[2] && r[3] === 2 && !r[4], JSON.stringify(r));
      await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await kurz(page); }
    const ax = await (async () => { await page.click('#v-gewicht .gwk[data-v="sc"]'); await kurz(page, 600); const t = await page.$$eval('#an-body svg.nk text.g-ax', l => l.filter(e => e.getAttribute('x') === '16').map(e => e.textContent)); await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); return t; })();
    p.ok('7. Schritte: höchstens 8 Werte an der Achse, keiner doppelt', ax.length >= 2 && ax.length <= 8 && new Set(ax).size === ax.length, ax.join(' '));
    await page.click('#v-gewicht .subtabs [data-v="erholung"]'); await kurz(page, 400);
    await page.click('#v-gewicht .gwk[data-v="score"]'); await kurz(page, 600);
    p.ok('7. Schlafscore auf der Erholung öffnet sofort sein Blatt', await page.evaluate(() => (document.querySelector('dialog[open]') || {}).id === 'slsheet' && /Schlafscore/.test(document.querySelector('#slsheet').textContent)));
    if (fehler.length) p.ok('7. ohne Seitenfehler', false, fehler.join(' | '));
    await browser.close();
  }

  /* 8. Einfache deutsche Namen (sein Wort 22.12.: „Schlafscore, Erholung und Stress“; in v329 bis v332 StrideSleep. usw.), nirgends mehr „Stride…“ als Name eines Werts
        und in keinem sichtbaren Text der Name einer anderen App */
  {
    const { browser, page, fehler } = await auf();
    await bereich(page, 'heute'); await kurz(page);
    p.ok('8. Bögen auf Heute heißen Belastung, Erholung, Schlafscore', (await page.$$eval('#v-heute .tr-n', l => l.map(e => e.textContent))).join(' ') === 'Belastung Erholung Schlafscore', (await page.$$eval('#v-heute .tr-n', l => l.map(e => e.textContent))).join(' '));
    p.ok('8. Abschnitt Stress heißt Stress', await page.evaluate(() => [...document.querySelectorAll('#v-heute h2.sec')].some(h => h.textContent === 'Stress')));
    const sichtbar = async ort => { const t = await page.evaluate(() => document.body.innerText); const m = t.match(/.{0,40}(Whoop|WHOOP|Bevel|Oura|Garmin|Strava|Stride(?:Age|Recovery|Load|Sleep|Stress)).{0,40}/); return m ? ort + ': „' + m[0] + '“' : ''; };
    const funde = [];
    for (const [b, v] of [['heute'], ['gewicht', 'alter'], ['gewicht', 'erholung'], ['gewicht', 'belastung'], ['gewicht', 'nacht'], ['gewicht', 'gewicht'], ['training', 'kraft'], ['training', 'cardio'], ['training', 'fort']]) {
      await bereich(page, b); await kurz(page); if (v) { await page.click('#v-' + b + ' .subtabs [data-v="' + v + '"]'); await kurz(page, 350); }
      const f = await sichtbar(b + (v ? '/' + v : '')); if (f) funde.push(f); }
    await bereich(page, 'gewicht'); await page.click('#v-gewicht .subtabs [data-v="alter"]'); await kurz(page, 300);
    await page.click('#v-gewicht [data-g="alwie"]'); await kurz(page, 500); const fa = await sichtbar('Blatt Alter'); if (fa) funde.push(fa);
    const blatt = async (ort, auf) => { await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await auf(); await kurz(page, 400); const offen = await page.evaluate(() => !!document.querySelector('dialog[open]:not(.zu)')), f = await sichtbar(ort); if (!offen) funde.push(ort + ': nicht offen'); if (f) funde.push(f); };
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await page.click('#v-gewicht .subtabs [data-v="belastung"]'); await kurz(page, 300);
    /* Cardio seit dem großen Umbau (25.12.): der größte Teil steht in Blättern */
    for (const [n, w] of [['Wochen', 'wochen'], ['Alle Läufe', 'laeufe'], ['Bestzeiten', 'best']]) await blatt('Blatt ' + n, () => cardioBlatt(page, w));
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await bereich(page, 'gewicht'); await page.click('#v-gewicht .subtabs [data-v="belastung"]'); await kurz(page, 300);
    await blatt('Blatt Stress', () => page.click('#v-gewicht [data-g="stress"]')); await blatt('Blatt Belastungswert', () => page.click('#v-gewicht [data-g="blw"][data-v="sc"]'));
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await bereich(page, 'heute'); await page.click('#gear'); await kurz(page, 400);
    const seiten = await page.evaluate(() => [...document.querySelectorAll('#es-body [data-h="seite"]')].map(b => b.dataset.v));
    for (const q of seiten) { await page.evaluate(q => document.querySelector('#es-body [data-h="seite"][data-v="' + q + '"]').click(), q); await kurz(page, 250); const f = await sichtbar('Einstellungen/' + q); if (f) funde.push(f); await page.click('#es-zur'); await kurz(page, 250); }
    if (seiten.length < 5) funde.push('nur ' + seiten.length + ' Seiten in den Einstellungen');
    p.ok('8. kein Name einer anderen App in sichtbarem Text (Seiten, Blätter Alter, Stress und Werte, Blätter von Cardio, Einstellungen)', !funde.length, funde.join(' | '));
    if (fehler.length) p.ok('8. ohne Seitenfehler', false, fehler.join(' | '));
    await browser.close();
  }

  /* 9. Funde des unabhängigen Prüfers (Bausitzung 2): Tippflächen der Reiter bei 320 px ohne Überlappung; Leisten der Erholungs-Kachel auf Heute (ohne Bögen) sichtbar */
  {
    const { browser, page, fehler } = await auf({ breite: 320 });
    await bereich(page, 'gewicht'); await kurz(page, 300);
    const tipp = await page.evaluate(() => [...document.querySelectorAll('#v-gewicht .subtabs button')].map(b => { const r = b.getBoundingClientRect(), cy = r.top + r.height / 2;
      return [r.left + 3, r.left + r.width / 2, r.right - 3].every(x => document.elementFromPoint(x, cy).closest('button') === b) ? 'ok' : b.dataset.v; }));
    p.ok('9. Reiter bei 320 px: jeder Punkt eines Reiters trifft ihn selbst, nicht den Nachbarn', tipp.every(t => t === 'ok'), tipp.join(' '));
    await browser.close();
    const d = daten(); d.E.aus = { belastung: 1, schlaf: 1 };
    const z = await oeffnen({ daten: d, skript: huelle(5), url: URL, uhr: new Date(new Date().setHours(14, 55, 0, 0)) });   // feste Uhrzeit: Von 4 bis 12 Uhr verdeckt die Morgen-Abfrage die Erholung (24.12., vormittags rot)
    await z.page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await kurz(z.page, 400);
    const bg = await z.page.evaluate(() => [...document.querySelectorAll('#v-heute .er-r .nw-b i')].map(i => getComputedStyle(i).backgroundColor));
    p.ok('9. Erholungs-Kachel ohne Bögen: Leisten in der Farbe ihrer Familie (nicht durchsichtig)', bg.length > 0 && bg.every(c => c !== 'rgba(0, 0, 0, 0)'), bg.join(' '));
    if (fehler.length || z.fehler.length) p.ok('9. ohne Seitenfehler', false, fehler.concat(z.fehler).join(' | '));
    await z.browser.close();
  }

  await p.ende();
});
