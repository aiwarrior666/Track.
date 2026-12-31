// Kacheln, Bögen, Blätter der Werte und Farben (v331, Audit v329, E2): 35 von 60 absichtlich eingebauten Fehlern fielen keiner Reihe auf, etwa „jede Kachel öffnet HRV“,
// „Rot und Grün der Bögen vertauscht“, „Ø 20 % zu hoch“. Gemessen wird, was auf dem Schirm steht (Länge, Lage, berechnete Farbe), gegen Handrechnung und die feste Tabelle der Familien.
// Mit ALT=<ordner mit index.html> läuft dieselbe Reihe gegen einen anderen Stand.
const { tag, oeffnen, text, bereich, cardioBlatt, pruefer, lauf } = require('./lib');
const URL = process.env.ALT ? 'file://' + process.env.ALT.replace(/\/$/, '') + '/index.html' : undefined;
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(o) } } }; };
const kurz = (page, ms) => page.waitForTimeout(ms || 250);
const N0 = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

/* Familien: [Farbe, kräftiger, heller]; steht so in DESIGN.md. Ändert er eine Farbe, hier mit ändern. */
const FAM = { herz: ['#FF375F', '#FF0436', '#F691A6'], atmung: ['#22D3EE', '#00C0DD', '#7AD9E8'], schlaf: ['#8B5CF6', '#6420FF', '#C5B0F3'], belastung: ['#0A84FF', '#006BD6', '#68ADF3'],
  gewicht: ['#C9D3E3', '#A9BBD8', '#E4E9F1'], koerper: ['#F97316', '#DC5A00', '#EFA571'], erholung: ['#30D158', '#11BD3C', '#80D394'], training: ['#3E9BFF', '#0A74F5', '#8CC4FF'] };
/* Schlafphasen in den Farben von Apple Health (sein Wort 29.12., am offiziellen Bild gemessen): wach, REM, Kern, Tief */
const PHASEN = ['#FF826B', '#00C0E8', '#0088FF', '#3634A3'];
const rgb = h => 'rgb(' + [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')';

/* 70 Tage. Trainingsminuten 30, vor 3 Tagen 90, vor 10 Tagen 12, vor 25 Tagen 120; Schritte 10.000, vor 3 Tagen 4.000, vor 20 Tagen 16.000.
   Ruhepuls am Tag wandert, damit der Graph im Fortschritt oben, Mitte und unten hat. Nächte wechseln stark, damit die Kappen rot, gelb, grün und „optimal“ zeigen. */
const EX = i => i === 3 ? 90 : i === 10 ? 12 : i === 25 ? 120 : 30, SC = i => i === 3 ? 4000 : i === 20 ? 16000 : 10000;
/* Feste Uhrzeit (24.12.): Mit der echten galt die erfundene Nacht zwischen rund 5 und 7 Uhr als „noch unterwegs“, und die Zahl stand auf „–“ */
const UHR = () => { const d = new Date(); d.setHours(14, 55, 0, 0); return d; };
function daten(gut) {   // gut: lauter gute Nächte (Schlafscore „optimal“)
  const kp = {}, we = {}, log = {}, meta = {}, vo = {};
  for (let i = 0; i < 70; i++) {
    const k = tag(i), m = new Date(k + 'T00:00:00').getTime(), art = gut ? 3 : i < 12 ? i % 4 : 2, min = [250, 330, 440, 480][art];   // Schlaf 4:10, 5:30, 7:20, 8:00
    kp[k] = { sl: min, na: m - 30 * 6e4, nb: m - 30 * 6e4 + (min + 15 + (3 - art) * 25) * 6e4, pw: 15 + (3 - art) * 25, pr: Math.round(min * [0.1, 0.15, 0.2, 0.24][art]), pt: Math.round(min * [0.08, 0.12, 0.16, 0.2][art]), pk: 0,
      nv: [30, 50, 58, 80][art] + i % 3, nh: [66, 57, 54, 47][art] + i % 2, no: 96 + (i % 3) * 0.4, nr: 14 + (i % 3) * 0.3, nt: 34.5 + (i % 5) * 0.1, wz: 3 - art, hv: 55, rp: 52 + Math.round(4 * Math.sin(i / 9)), ex: EX(i), sc: SC(i),
      hh: Array.from({ length: 30 }, (_, j) => j < 3 ? 0 : j < 9 ? 120 : j < 14 ? 40 : j < 20 ? (i % 3 === 1 ? 8 : 1) : 0) };
    kp[k].pk = min - kp[k].pr - kp[k].pt;
    we[k] = Math.round((90 + i * 0.02 + (i % 4) * 0.1) * 10) / 10;
    if (i % 3 === 1) { log[k] = { e1: [[70, 8], [70, 7]] }; meta[k] = { dur: 3600, plan: 'p1' }; }
    if (i % 7 === 0) vo[k] = 47;
  }
  return { S: { routines: [], running: null }, LY: {}, W: { entries: we }, T: { runs: {}, kp, vo, rp: 54 }, E: { geb: '2001-03-15', sex: 'm' },
    K: { ex: { e1: { n: 'Bankdrücken' } }, plans: { p1: { n: 'Oberkörper', items: [{ id: 'e1', sets: 2 }] } }, log, meta, live: null } };
}
/* Kappen, wie sie gezeichnet sind (v357, bis v356 Bögen): Zahl, Höhe des Balkens von heute und Stelle der Kappe (beide in Prozent von 60), Farbe von Kappe und Balken, die sechs Tage davor (Höhe, Farbe), Zahl der Balken */
const KAPPEN = b => {
  const k = b.querySelector('.kp'), n = (e, a) => +e.getAttribute(a), f = e => getComputedStyle(e).fill, proz = h => Math.round(h / 60 * 1000) / 10, body = k.querySelector('.kp-b.heute'), kp = k.querySelector('.kp-k.heute');
  const vor = [...k.querySelectorAll('.kp-b:not(.heute)')].map(e => { const c = [...k.querySelectorAll('.kp-k')].find(q => q.getAttribute('x') === e.getAttribute('x')); return e.classList.contains('leer') ? null : [proz(n(e, 'height')), c ? f(c) : '']; });
  return { p: +(/\d+/.exec(k.querySelector('b').textContent) || [NaN])[0], text: k.querySelector('b').textContent, hoch: body && proz(n(body, 'height')), kappe: kp && proz(60 - n(kp, 'y')), a: kp && f(kp), z: body && f(body), vor, n: k.querySelectorAll('.kp-b').length, kreise: k.querySelectorAll('circle, path').length };
};
/* Kreis auf Heute, wie er am Bildschirm steht (v360, seine Wahl B 31.12.): Zahl, Durchmesser samt Strich in Prozent des Rands (gemessen, nicht aus dem Attribut), Farbe, Mitte auf Mitte, Zahl außerhalb des Rands */
const KREIS = b => {
  const k = b.querySelector('.kp'), t = k.querySelector('b'), R = k.querySelector('.ks-r'), i = k.querySelector('.ks-k'), m = e => { const r = e.getBoundingClientRect(), f = e.ownerSVGElement.getBoundingClientRect().width / e.ownerSVGElement.viewBox.baseVal.width; return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: +e.getAttribute('r') * 2 * f, s: +e.getAttribute('stroke-width') * f }; }, a = m(R), c = i && m(i), z = document.createRange(); z.selectNodeContents(t); const q = z.getBoundingClientRect();
  return { p: +(/\d+/.exec(t.textContent) || [NaN])[0], text: t.textContent, d: c && Math.round((c.d + c.s) / a.d * 1000) / 10, strich: c && Math.round(c.s * 10) / 10, f: i && getComputedStyle(i).stroke, g: i && getComputedStyle(i).fill, mitte: !c || Math.hypot(a.x - c.x, a.y - c.y) < 0.6, frei: q.right <= a.x - a.d / 2, balken: k.querySelectorAll('rect, path, text').length };
};

lauf(async () => {
  const p = pruefer('Kacheln, Kappen, Blätter' + (URL ? ' (ALT)' : ''));
  const { browser, page, fehler } = await oeffnen({ uhr: UHR(), daten: daten(), skript: huelle, url: URL });
  await page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await kurz(page, 400);
  const zuB = () => page.evaluate(() => { const d = document.querySelector('dialog[open]:not(.zu)'); if (d) d.close(); });
  const nah = (a, b, t) => Math.abs(a - b) <= t;

  /* 1. Jede Kachel auf Heute öffnet ihr eigenes Blatt */
  {
    const soll = { nv: 'HRV', nq: 'Ruhepuls', no: 'SpO₂', nr: 'Atemfrequenz', nt: 'Temperatur', sl: 'Schlaf' }, ist = {};
    const ks = await page.evaluate(() => [...document.querySelectorAll('#v-heute .gwk[data-h="vwk"]')].map(b => b.dataset.v));
    for (const k of ks) { await page.evaluate(k => document.querySelector('#v-heute .gwk[data-v="' + k + '"]').click(), k); await kurz(page, 200);
      ist[k] = await page.evaluate(() => { const d = document.querySelector('dialog[open]:not(.zu)'); return d ? d.innerText.trim().split('\n')[0].trim() : ''; }); await zuB(); await kurz(page, 60); }
    p.ok('Kachel auf Heute öffnet das Blatt ihres Werts', ks.length >= 5 && ks.every(k => ist[k] === soll[k]), JSON.stringify(ist));
    const fam = { nv: 'herz', no: 'atmung', nr: 'atmung', nt: 'koerper', sl: 'schlaf', gewicht: 'gewicht', training: 'training' };
    const pg = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#v-heute .gwk')].map(b => [b.dataset.v, getComputedStyle(b).getPropertyValue('--pg').trim().toUpperCase()])));
    p.ok('… und trägt die Farbe ihrer Familie', Object.keys(fam).every(k => pg[k] === FAM[fam[k]][0]), JSON.stringify(pg));
  }

  {
    const kl = await page.evaluate(() => ['herz', 'atmung', 'schlaf', 'belastung', 'koerper'].map(f => { const e = document.createElement('i'); e.className = 'c-' + f; document.body.appendChild(e); const v = getComputedStyle(e).getPropertyValue('--pg').trim().toUpperCase(); e.remove(); return [f, v]; }));
    p.ok('Farbklassen der Zeilen (c-herz …) tragen dieselben Familien', kl.every(q => q[1] === FAM[q[0]][0]), JSON.stringify(kl));
    const go = await page.evaluate(() => ['gewicht', 'training'].map(k => { const b = document.querySelector('#v-heute .gwk[data-v="' + k + '"]'); return b ? b.querySelector('b').innerText.replace(/\s+/g, ' ') + (b.querySelector('svg') ? ' Kurve' : '') : ''; }));
    p.ok('Gewicht und Training auf Heute: Zahl mit Einheit, Gewicht mit Kurve', /^\d+,\d ?kg Kurve$/.test(go[0]) && /^\d+ ?Einheit(en)?/.test(go[1]), JSON.stringify(go));
    /* Regel 7 in der Kurve der Nächte: oben kräftiger, unten heller */
    await page.evaluate(() => document.querySelector('#v-heute .gwk[data-v="nv"]').click()); await kurz(page, 300);
    const st = await page.evaluate(() => { const l = [...document.querySelectorAll('dialog[open]:not(.zu) svg linearGradient')].filter(g => g.children.length === 4); return l.length ? [...l[l.length - 1].children].map(c => getComputedStyle(c).stopColor) : null; }); await zuB();
    p.ok('Kurve HRV der Nächte: oben kräftiger, im Bereich Familie Herz, unten heller', !!st && st.join() === [1, 0, 0, 2].map(i => rgb(FAM.herz[i])).join(), JSON.stringify(st));
    const x = await oeffnen({ uhr: UHR(), daten: daten(true), skript: huelle, url: URL }); await x.page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await kurz(x.page, 400);
    const b = await x.page.evaluate(B => { const e = document.querySelector('#v-heute .tr-k[data-v="schlaf"]'); return e ? [eval(B)(e), e.innerText.replace(/\s+/g, ' ')] : null; }, '(' + KREIS + ')');
    p.ok('ab 90 „optimal“: Kreis im Signatur-Verlauf', !!b && b[0].p >= 90 && /optimal/.test(b[1]) && /#ks-sig/.test(b[0].f) && /#ks-sig/.test(b[0].g) && nah(b[0].d, b[0].p, 0.4), JSON.stringify(b));
    p.ok('… Verläufe für Kreis und Kappen gibt es je einmal, von Blau nach Violett', await x.page.evaluate(() => ['ks', 'kp'].every(n => { const g = document.querySelectorAll('#' + n + '-sig'); return g.length === 1 && [...g[0].children].map(c => c.getAttribute('stop-color').toUpperCase()).join() === (n === 'ks' ? '#3B82F6,#6366F1,#8B5CF6' : '#3B82F6,#8B5CF6'); })));
    await x.browser.close();
  }

  /* 2. Heute (v360): ein Kreis, dessen Durchmesser die Zahl ist (100 = der Rand), die Zahl daneben, kein Balken, kein Prozent. Köpfe von Erholung und Belastung (v357): Kappen, Balken und Kappe von heute so hoch wie die Zahl, sieben Balken. Farbe nach 30/60/90, Belastung immer im Blau der Familie;
        die sechs Balken davor sind die Zahlen der sechs Nächte davor */
  {
    const farbe = v => v >= 90 ? null : rgb(v >= 60 ? '#30D158' : v >= 30 ? '#FFD60A' : '#FF453A'), gleichF = (f, v, art) => art === 'belastung' ? f === rgb(FAM.belastung[0]) : farbe(v) ? f === farbe(v) : /#k[ps]-sig/.test(f);
    const pruef = (q, art) => q.n === 7 && q.kreise === 0 && q.text === String(q.p) && nah(q.hoch, Math.max(q.p, 6.7), 0.3) && nah(q.kappe, Math.max(q.p, 6.7), 0.3) && gleichF(q.a, q.p, art) && gleichF(q.z, q.p, art) && q.vor.every(v => !v || gleichF(v[1], v[0], art));
    const h = await page.evaluate(B => { const f = eval(B); return [...document.querySelectorAll('#v-heute .tr-k')].map(b => [b.dataset.v, f(b), b.innerText]); }, '(' + KREIS + ')'), pruefK = (q, art, gross) => q.balken === 0 && q.mitte && q.frei && q.text === String(q.p) && nah(q.d, Math.max(q.p, gross ? 4.2 : 6.8), 0.3) && (q.p < 12 || nah(q.strich, gross ? 3 : 2.8, 0.15)) && gleichF(q.f, q.p, art) && gleichF(q.g, q.p, art);
    p.ok('Heute: Erholung, Schlaf, Belastung in dieser Folge, Durchmesser des Kreises = Zahl, Mitte auf Mitte, Zahl frei daneben, Farbe nach der Stufe, ohne Prozent', h.map(q => q[0]).join() === 'erholung,schlaf,belastung' && h.every((q, i) => pruefK(q[1], q[0], !i)) && !h.some(q => /%/.test(q[2])), JSON.stringify(h));
    const bel = h.find(q => q[0] === 'belastung');
    p.ok('… darunter steht ein Wort (v358: Ziel nur, wenn trainiert ist oder der Plan heute etwas vorhat), kein Band und keine Linie im Bild', !!bel && /(Ziel \d+–\d+|kein Training|trainiert|viel Bewegung)$/.test(bel[2].trim()), JSON.stringify(bel));
    await bereich(page, 'gewicht'); await page.click('#v-gewicht .subtabs button[data-v="erholung"]'); await kurz(page, 300);
    const seite = B => page.evaluate(B => { const s = document.querySelector('#v-gewicht .er-kopf'); return s && s.querySelector('.kp') ? eval(B)(s) : null; }, '(' + B + ')');
    const alle = [], erh = await seite(KAPPEN);
    for (let i = 0; i < 11; i++) { alle.push(await seite(KAPPEN)); await page.evaluate(() => { const b = document.querySelector('#v-gewicht [data-g="prev"]'); if (b) b.click(); }); await kurz(page, 60); }
    const da = alle.filter(Boolean), stufen = new Set(da.map(q => q.p >= 90 ? 3 : q.p >= 60 ? 2 : q.p >= 30 ? 1 : 0));
    p.ok('Erholung, elf Nächte: Balken und Kappe stimmen mit der Zahl, mindestens drei Stufen dabei', da.length === 11 && da.every(q => pruef(q, 'erholung')) && stufen.size >= 3 && erh.p === h.find(q => q[0] === 'erholung')[1].p, JSON.stringify([...stufen]) + JSON.stringify(da.filter(q => !pruef(q, 'erholung'))));
    /* Die Balken davor sind wirklich die Nächte davor: Nacht i zeigt an Stelle 5 − j die Zahl der Nacht i + 1 + j */
    p.ok('… die sechs Balken davor sind die Zahlen der sechs Nächte davor', [0, 1, 2, 3, 4].every(i => [0, 1, 2, 3, 4, 5].every(j => { const v = da[i].vor[5 - j], n = da[i + 1 + j]; return !n || (v && nah(v[0], Math.max(n.p, 6.7), 0.3)); })), JSON.stringify([da[0].vor, da.map(q => q.p)]));
    await page.click('#v-gewicht .subtabs button[data-v="belastung"]'); await kurz(page, 300); const b2 = await seite(KAPPEN);
    p.ok('Kopf der Belastung: Kappen, dieselbe Zahl und Farbe wie der Kreis auf Heute', !!b2 && pruef(b2, 'belastung') && b2.p === bel[1].p && b2.a === bel[1].f, JSON.stringify(b2));
  }

  /* 3. Blatt eines Werts gegen die Handrechnung: 4 Wochen (seit 6A, vorher 30 Tage). Minuten: 25 × 30 + 90 + 12 + 120 = 972 / 28 = 34,7 → 35. Schritte: 26 × 10.000 + 4.000 + 16.000 = 280.000 / 28 = 10.000 */
  {
    const blatt = async k => { await page.click('#v-gewicht [data-g="blw"][data-v="' + k + '"]'); await kurz(page, 300);
      const o = await page.evaluate(() => { const d = document.querySelector('dialog[open]:not(.zu)'); return { t: d.innerText.replace(/\s*\n\s*/g, '|').replace(/\u00a0/g, ' '), punkte: (d.querySelector('svg.scrub, .nk-card svg').dataset.pts || '').length, f: [...d.querySelectorAll('.figs > *')].map(e => e.innerText.replace(/\s*\n\s*/g, '|').replace(/\u00a0/g, ' ')) }; }); await zuB(); await kurz(page, 60); return o; };
    const kd = i => { const [, m, d] = tag(i).split('-'); return +d + '. ' + ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'][m - 1]; };
    const ex = await blatt('ex'), sc = await blatt('sc');
    p.ok('Blatt Trainingsdauer: Ø 35 min, Höchster 120 min und Tiefster 12 min an ihren Tagen', /Ø je Tag mit Training 35 min/.test(ex.t) && ex.f.length === 2 && /^120\s?min/.test(ex.f[0]) && ex.f[0].includes('Höchster · ' + kd(25)) && /^12\s?min/.test(ex.f[1]) && ex.f[1].includes('Tiefster · ' + kd(10)), JSON.stringify(ex));
    p.ok('Blatt Schritte: Ø 10.000, Höchster 16.000, Tiefster 4.000', /Ø 4 Wochen 10\.000/.test(sc.t) && sc.f[0].includes('16.000') && sc.f[0].includes('Höchster · ' + kd(20)) && sc.f[1].includes('4.000') && sc.f[1].includes('Tiefster · ' + kd(3)), JSON.stringify(sc));
  }

  /* 4. Farben der Reiter und Graphen */
  {
    const strich = async (v, k) => { await page.click(v + ' .subtabs button[data-v="' + k + '"]'); await kurz(page, 350); return page.evaluate(([v, k]) => getComputedStyle(document.querySelector(v + ' .subtabs button[data-v="' + k + '"]'), '::before').backgroundColor, [v, k]); };
    const soll = { erholung: 'erholung', belastung: 'belastung', nacht: 'schlaf', gewicht: 'gewicht' }, ist = {};
    for (const k in soll) ist[k] = await strich('#v-gewicht', k);
    p.ok('Reiter in Gesundheit: Strich in der Farbe der Familie', Object.keys(soll).every(k => ist[k] === rgb(FAM[soll[k]][0])), JSON.stringify(ist));
    const stopps = sel => page.evaluate(sel => { const s = document.querySelector(sel), g = s && s.querySelector('linearGradient'); return g ? [...g.children].map(c => [+c.getAttribute('offset'), getComputedStyle(c).stopColor]) : null; }, sel);
    const gw = await stopps('#v-gewicht svg.scrub');   // der Reiter Gewicht ist zuletzt offen
    p.ok('Graph Gewicht in Silber (seit v333, vorher Körper)', !!gw && gw.length > 0 && gw.every(q => q[1] === rgb(FAM.gewicht[0])), JSON.stringify(gw));
    await bereich(page, 'training'); const tr = {}; for (const k of ['kraft', 'cardio']) tr[k] = await strich('#v-training', k);
    p.ok('Reiter in Training: beide in der Farbe Training', tr.kraft === rgb(FAM.training[0]) && tr.cardio === tr.kraft, JSON.stringify(tr));
    /* Regel 7 im Fortschritt, Ruhepuls: oben kräftiger, in der Mitte (die mittleren 60 % der Höhen) die Familie, unten heller */
    await page.click('#v-training .subtabs button[data-v="fort"]'); await kurz(page, 300); await page.click('#v-training [data-t="feb"][data-v="rp"]'); await kurz(page, 300);
    const rp = await stopps('#an-body .f-g svg'), mitte = await page.evaluate(() => { const s = document.querySelector('#an-body .f-g svg'), ys = JSON.parse(s.dataset.pts || s.dataset.s || '[]').map(q => q[1]).sort((a, b) => a - b); return ys.length ? [ys[Math.floor(ys.length * .2)] / 168, ys[Math.ceil(ys.length * .8) - 1] / 168] : null; });
    p.ok('Graph Ruhepuls: oben kräftiger, Mitte Familie Herz, unten heller', !!rp && rp.length === 4 && rp.map(q => q[1]).join() === [1, 0, 0, 2].map(i => rgb(FAM.herz[i])).join(), JSON.stringify(rp));
    /* Großer Umbau (25.12.): Die VO2max gehört zum Herz (bis v349 in der Farbe des Trainings); jeder Wert im Fortschritt und die Schlafphasen in ihren Farben */
    const fz = await page.$$eval('#v-training .f-z', l => Object.fromEntries(l.map(b => [b.dataset.v, getComputedStyle(b.querySelector('svg.f-sp path')).stroke])));
    p.ok('Fortschritt: VO2max und Ruhepuls in der Farbe Herz, Kraft in der Farbe Training', fz.vo === rgb(FAM.herz[0]) && fz.rp === fz.vo && fz.gym === rgb(FAM.training[0]), JSON.stringify(fz));
    await zuB(); await page.click('#v-training [data-t="feb"][data-v="vo"]'); await kurz(page, 300); const vof = await page.evaluate(() => { const l = document.querySelector('#an-body .f-g svg'); return [...l.querySelectorAll('linearGradient stop')].map(c => getComputedStyle(c).stopColor); });
    p.ok('… im Blatt VO2max nur Farben der Familie Herz', vof.length > 0 && vof.every(c => FAM.herz.map(rgb).includes(c)), vof.join());
    await zuB(); await bereich(page, 'gewicht'); await page.click('#v-gewicht .subtabs [data-v="nacht"]'); await kurz(page, 300);
    const ph = await page.evaluate(() => { const w = document.createElement('i'); document.body.appendChild(w); const v = [0, 1, 2, 3].map(n => { w.style.color = 'var(--ph' + n + ')'; return getComputedStyle(w).color; }); w.remove(); const l = [...document.querySelectorAll('#v-gewicht .ph-bar i')].map(i => [/--ph(\d)/.exec(i.getAttribute('style') || '')[1], getComputedStyle(i).backgroundColor]); return { v, l }; });
    p.ok('Schlafphasen: wach Orange, REM Hellblau, Kern Blau, Tief Dunkelblau, auch in der Leiste der Nacht', ph.v.join() === PHASEN.map(rgb).join() && new Set(ph.l.map(q => q[0])).size === 4 && ph.l.every(q => q[1] === rgb(PHASEN[+q[0]])), JSON.stringify(ph));
    p.ok('… die Mitte sind die mittleren 60 % der Werte', !!mitte && !!rp && nah(rp[1][0], mitte[0] + 2 / 168, .01) && nah(rp[2][0], mitte[1] - 2 / 168, .01), JSON.stringify([rp, mitte]));
    await zuB();
  }
  p.ok('keine Fehler', !fehler.length, fehler.join(' | '));
  await browser.close();

  /* 5. Zahlen der Achse (seit 25.12. im Graphen, B): jede steht knapp über ihrer Linie, keine berührt eine andere Zahl oder Linie, sie liegt über der Kurve (nach ihr gezeichnet) und trägt einen Rand in der
     Farbe des Kastens; 16 Abstand zur Kante. Auch bei langen Zahlen (Schritte mit fünf Stellen) */
  {
    const x = await oeffnen({ uhr: UHR(), daten: daten(), skript: huelle, url: URL, breite: 320 }); await x.page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await kurz(x.page, 300);
    const mess = () => x.page.evaluate(() => { const o = []; [...document.querySelectorAll('svg')].filter(s => s.getBoundingClientRect().width > 200 && s.querySelector('.g-grid') && s.querySelector('text.g-ax')).forEach(s => {
      const z = [...s.querySelectorAll('text.g-ax[x="16"]')].filter(t => !t.getAttribute('text-anchor')), li = [...s.querySelectorAll('.g-grid')].map(l => +l.getAttribute('y1')), kurve = s.querySelector('.g-trend,.sl-gl');
      z.forEach(t => { const y = +t.getAttribute('y'), eigen = Math.min(...li.map(v => Math.abs(v - 5 - y))), st = getComputedStyle(t), kreuzt = li.some(v => v > y - 8.5 && v < y + 1), nachbar = z.some(q => q !== t && Math.abs(+q.getAttribute('y') - y) < 11);
        o.push([t.textContent, eigen < 0.11 && !kreuzt && !nachbar && st.paintOrder.indexOf('stroke') === 0 && parseFloat(st.strokeWidth) >= 3 && !!(kurve.compareDocumentPosition(t) & 4) ? 0 : -1]); }); }); return o; });
    const alle = []; await bereich(x.page, 'gewicht');
    await x.page.click('#v-gewicht .subtabs button[data-v="gewicht"]'); await kurz(x.page, 300); alle.push(...await mess());
    await x.page.click('#v-gewicht .subtabs button[data-v="belastung"]'); await kurz(x.page, 300); await x.page.click('#v-gewicht [data-g="blw"][data-v="sc"]'); await kurz(x.page, 300); alle.push(...await mess());
    p.ok('Zahlen der Achse stehen frei über ihrer Linie und über der Kurve (320 px)', alle.length >= 6 && alle.every(q => q[1] >= 0), JSON.stringify(alle));
    await x.browser.close();
  }
  /* 6. Alter: Was für die Rechnung fehlt, steht darunter; ist alles da, steht nichts */
  {
    const d = daten(); d.K = { ex: {}, plans: {}, log: {}, meta: {}, live: null }; d.T.vo = {};
    for (const [was, dat] of [['fehlt', d], ['alles', daten()]]) { const x = await oeffnen({ uhr: UHR(), daten: dat, skript: huelle, url: URL }); await x.page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' })); await bereich(x.page, 'gewicht'); await x.page.click('#v-gewicht .subtabs button[data-v="alter"]'); await kurz(x.page, 300);
      const t = await text(x.page, '#v-gewicht'); p.ok('Alter: ' + (was === 'fehlt' ? '„Fehlt noch: … VO2max“ steht da' : 'Gegenfall, alles da: kein „Fehlt noch“'), was === 'fehlt' ? /Fehlt noch: [^.]*VO2max/.test(t) : !/Fehlt noch/.test(t), t.slice(-220)); await x.browser.close(); }
  }
  /* 7. Inhaltsregel (v331): keine Seite stößt an sie, ein fremder Server ist gesperrt. Der Gegenversuch braucht kein Netz: Die Sperre meldet sich als Ereignis, bevor etwas hinausgeht. */
  {
    const mitLauf = daten(); mitLauf.T.runs = { r1: { d: tag(1), m: 5000, s: 1800, hr: 145, a: 'z2' }, r2: { d: tag(4), m: 6000, s: 1900, hr: 165, a: 'tp' } };   // zwei Läufe, damit es die Blätter von Cardio gibt
    const x = await oeffnen({ uhr: UHR(), daten: mitLauf, url: URL, skript: () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(o) } } }; window.__v = []; addEventListener('securitypolicyviolation', e => window.__v.push(e.effectiveDirective + ' ' + e.blockedURI)); } });
    await x.page.evaluate(() => window.TrackHuelle.info({ app: '4.5', health: 'an' }));
    for (const [b, v] of [['heute'], ['gewicht', 'alter'], ['gewicht', 'erholung'], ['gewicht', 'belastung'], ['gewicht', 'nacht'], ['gewicht', 'gewicht'], ['training', 'kraft'], ['training', 'cardio'], ['training', 'fort']]) { await bereich(x.page, b); if (v) await x.page.click('#v-' + b + ' .subtabs [data-v="' + v + '"]'); await kurz(x.page, 100); }
    for (const w of ['wochen', 'best', 'laeufe']) await cardioBlatt(x.page, w);   // seit 25.12. steht der größte Teil von Cardio in Blättern
    const eigen = await x.page.evaluate(() => window.__v.slice());
    p.ok('Inhaltsregel: keine Seite der App stößt an sie', !eigen.length, eigen.join(' | '));
    const fr = await x.page.evaluate(async () => { try { await fetch('https://fremd.invalid/x', { mode: 'no-cors' }); } catch (e) {} new Image().src = 'https://fremd.invalid/b.png'; await new Promise(r => setTimeout(r, 200)); return window.__v; });
    p.ok('… Abruf und Bild von einem fremden Server sind gesperrt', fr.some(q => /^connect-src https:\/\/fremd/.test(q)) && fr.some(q => /^img-src https:\/\/fremd/.test(q)), fr.join(' | '));
    await x.browser.close();
  }
  p.ende();
});
