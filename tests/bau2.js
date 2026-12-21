// Bausitzung 2 (Auftrag 21.12. abends, sein Video und seine Bilder; Tafeln 1–10): je gebautem Punkt seine Prüfung.
// Mit ALT=<ordner mit index.html> läuft dieselbe Reihe gegen einen älteren Stand (muss dort rot sein).
const { tag, oeffnen, bereich, pruefer, lauf } = require('./lib');
const URL = process.env.ALT ? 'file://' + process.env.ALT.replace(/\/$/, '') + '/index.html' : undefined;

/* Hülle wie die iPhone-App; Stress antwortet erst nach o.warte ms (so lange „lädt“ die Karte) */
const huelle = warte => '(' + (w => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => { const x = JSON.parse(JSON.stringify(o)); window.__post.push(x);
  if (x.art === 'nacht' && /^stress/.test(x.tag)) setTimeout(() => { const m0 = new Date(); m0.setHours(0, 0, 0, 0); const hr = []; for (let t = m0.getTime() + 8 * 36e5; t < Date.now(); t += 3e5) hr.push([t, 60 + (t / 3e5) % 9]);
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

  /* 2. Farbsystem (Tafeln 5A, 8, 9, 10): je Familie eine Farbe; Titelpunkt = Logo-Punkt (Signatur-Verlauf) auf jeder Seite; Belastung Blau, nicht mehr Orange */
  {
    const { browser, page, fehler } = await auf();
    const pg = sel => page.evaluate(q => { const e = document.querySelector(q); return e ? getComputedStyle(e).getPropertyValue('--pg').trim() : null; }, sel);
    const fam = { nv: '#FF375F', no: '#22D3EE', nr: '#22D3EE', nt: '#F97316', sl: '#8B5CF6' };
    for (const k in fam) p.ok('2. Kachel ' + k + ' auf Heute in ihrer Familie ' + fam[k], (await pg('#v-heute .gwk[data-v="' + k + '"]')) === fam[k], await pg('#v-heute .gwk[data-v="' + k + '"]'));
    for (const b of ['heute', 'gewicht', 'training']) { await bereich(page, b); await kurz(page);
      const d = await page.evaluate(() => getComputedStyle(document.querySelector('.mark .dot')).backgroundImage);
      p.ok('2. Titelpunkt im Signatur-Verlauf (' + b + ')', /linear-gradient/.test(d) && /59, 130, 246/.test(d) && /139, 92, 246/.test(d), d); }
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

  await p.ende();
});
