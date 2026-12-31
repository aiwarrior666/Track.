// v332: Karte „Training heute“ auf Heute (1B) und ein Graph für alles (6A: überall derselbe Zeitraum-Schalter; seit v333 im Kasten statt randlos). Seine Wahl vom 22.12.
// Werte von Hand: 400 Tage, HRV 60, in den letzten 28 Tagen 50; Schlaf 420 min, in den letzten 28 Nächten 450; Schritte 10.000, vor 200 Tagen 20.000.
const { tag, oeffnen, text, bereich, gespeichert, blaetterZu, pruefer, lauf } = require('./lib');
const URL = process.env.ALT ? 'file://' + process.env.ALT.replace(/\/$/, '') + '/index.html' : undefined;
const kurz = (p, ms) => p.waitForTimeout(ms || 250);
const N = 400;
function kp() { const o = {}; for (let i = 0; i < N; i++) { const k = tag(i), m = new Date(k + 'T00:00:00').getTime(), sl = i < 28 ? 450 : 420;
  o[k] = { sl, na: m - 36e5, nb: m - 36e5 + (sl + 20) * 6e4, pw: 20, pr: 90, pt: 80, pk: sl - 170, nv: (i < 28 ? 50 : 60) + i % 3 - 1, nh: 52 + i % 3, no: 96, nr: 14 + i % 2 * .2, wz: 1, sc: i === 200 ? 20000 : 10000, ex: 30, hv: 55, rp: 54, hh: Array.from({ length: 30 }, (_, j) => j < 3 ? 0 : j < 9 ? 120 : j < 14 ? 40 : 0) }; } return o; }
const gym = (letzte, mehr) => { const log = {}, meta = {}; for (const [i, pl] of letzte) { log[tag(i)] = { [pl === 'p1' ? 'e1' : 'e2']: [[70, 8]] }; meta[tag(i)] = { dur: 3000, plan: pl }; }
  return Object.assign({ ex: { e1: { n: 'Bankdrücken' }, e2: { n: 'Kniebeuge' } }, plans: { p1: { n: 'Ober <b>', items: [{ id: 'e1', sets: 2 }] }, p2: { n: 'Unter', items: [{ id: 'e2', sets: 2 }] } }, log, meta, live: null }, mehr); };
const D = (K, E, k) => ({ S: { routines: [], running: null }, LY: {}, W: { entries: {} }, T: { runs: {}, kp: k || kp() }, K, E: E || {} });
/* Runde: beide Einheiten vor 60 und 59 Tagen, die neue Runde beginnt mit p1 vor 2 Tagen: offen ist p2, zuletzt vor 59 Tagen */
const OFFEN = [[60, 'p1'], [59, 'p2'], [2, 'p1']];

lauf(async () => {
  const P = pruefer('Graphen und Karte „Training heute“');
  /* ---- 1B ---- */
  const o = await oeffnen({ url: URL, daten: D(gym(OFFEN)) }), p = o.page;
  const neu = async d => { await p.evaluate(x => localStorage.setItem('takt.v1', JSON.stringify(x)), d); await p.reload(); await kurz(p, 350); await blaetterZu(p); await bereich(p, 'heute'); await kurz(p); };
  await neu(D(gym(OFFEN))); const rt = () => text(p, '#v-heute .rt');
  const t0 = (await rt()).replace(/\s+/g, ' ');
  P.ok('Karte: Rat aus der Erholung, offene Einheit, zuletzt, Starten', /^(Heute locker oder Pause|Normal trainieren|Bereit für hartes Training) ?Offen: Unter · zuletzt vor 59 Tagen ?Starten$/.test(t0), t0);
  P.ok('Karte steht im Kasten der Erholung, direkt unter der Zahl', await p.evaluate(() => { const r = document.querySelector('#v-heute .tr-h > .rt'), v = r && r.previousElementSibling; return !!v && v.dataset.v === 'erholung'; }));
  const mass = async () => p.evaluate(() => { const g = document.querySelector('#v-heute .rt-go').getBoundingClientRect(), k = document.querySelector('#v-heute .rt').getBoundingClientRect(), da = y => { const e = document.elementFromPoint(g.left + g.width / 2, y); return !!e && !!e.closest('.rt-go'); }; let h = 0; for (let y = g.top - 20; y < g.bottom + 20; y++) if (da(y)) h++;
    return { h, breit: k.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth }; });
  for (const w of [390, 320]) { await p.setViewportSize({ width: w, height: 844 }); await kurz(p); const m = await mass(); P.ok('Starten: mindestens 44 px zum Tippen, nichts ragt hinaus (' + w + ' px)', m.h >= 44 && m.breit, JSON.stringify(m)); }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click('#v-heute .rt-t'); await kurz(p); P.ok('Tipp auf den Text führt ins Gym, nichts gestartet', await p.evaluate(() => !document.querySelector('#v-training').hidden) && !(await gespeichert(p)).K.live);
  await bereich(p, 'heute'); await p.click('#v-heute .rt-go'); await kurz(p, 400);
  P.ok('Starten beginnt genau diese Einheit', ((await gespeichert(p)).K.live || {}).plan === 'p2', JSON.stringify((await gespeichert(p)).K.live));
  await blaetterZu(p); await bereich(p, 'heute'); await kurz(p); P.ok('während des Trainings keine Karte', !(await p.$('#v-heute .rt')));
  const da = async (n, d, soll, re) => { await neu(d); const t = (await p.$('#v-heute .rt')) ? (await rt()).replace(/\s+/g, ' ') : ''; P.ok(n, !!t === soll && (!re || re.test(t)), t || '(keine Karte)'); };
  await da('heute schon trainiert: keine Karte', D(gym(OFFEN.concat([[0, 'p1']]))), false);
  await da('Runde voll (die offene übersprungen, zählt wie trainiert): keine Karte', D(gym(OFFEN, { sk: { [tag(0)]: { p2: true } } })), false);
  await da('ohne bisheriges Training: keine Karte', D(gym([])), false);
  await da('Gym ausgeschaltet: keine Karte', D(gym(OFFEN), { weg: { kraft: 1 } }), false);
  await da('Erholung ohne Daten: Name der Einheit statt Rat, Nutzertext geschützt', D(gym([[60, 'p1'], [59, 'p2'], [2, 'p2']]), {}, {}), true, /^Ober <b> ?Offen · zuletzt vor 60 Tagen ?Starten$/);
  /* anordnen: eigener Schlüssel, die gespeicherte Reihenfolge davor bleibt */
  await neu(D(gym(OFFEN))); const reihe = () => p.$$eval('#v-heute .blk', l => l.map(e => e.dataset.bk || e.dataset.blk || e.className.split(' ')[0]));
  P.ok('Karte ist ein eigener Block (ausblenden)', (await p.$('#v-heute .rt.blk')) !== null, (await reihe()).join(' '));

  /* ---- 6A ---- */
  await neu(D(gym(OFFEN))); const NAMEN = '4 W,3 M,6 M,1 J,Alles';
  const kn = wo => p.$$eval(wo + ' .f-zr button', l => l.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join());
  const ordnung = wo => p.evaluate(w => { const d = document.querySelector(w), z = d.querySelector('.a-range'), g = z && z.nextElementSibling, r = g && g.getBoundingClientRect(), b = d.closest('dialog').getBoundingClientRect(); return !!g && g.classList.contains('w-graph') && !g.closest('.card') && /^rgba\(255, 255, 255, 0\.08[56]\)$/.test(getComputedStyle(g).backgroundColor) && Math.abs(r.left - z.getBoundingClientRect().left) <= 1 && Math.abs(r.right - z.getBoundingClientRect().right) <= 1 && r.left - b.left >= 14 && b.right - r.right >= 14;   /* Kasten aus Glas (31.12.; bis v358 Ebene 3), bündig mit dem Schalter */ }, wo);
  const pkt = wo => p.$$eval(wo + ' svg.scrub', l => { const s = l[l.length - 1]; return JSON.parse(s.dataset.pts).map(q => q[2]); });
  await bereich(p, 'gewicht'); await p.click('#v-gewicht .subtabs [data-v="erholung"]'); await kurz(p); await p.click('#v-gewicht .gwk[data-g="kurve"][data-v="nv"]'); await kurz(p, 400);
  P.ok('HRV: Schalter, zuerst 4 W, im Kasten direkt darunter', (await kn('#ng-body')) === NAMEN.replace('4 W', '4 W*') && await ordnung('#ng-body'), await kn('#ng-body'));
  let l = await pkt('#ng-body'); P.ok('HRV 4 W: 28 Nächte', l.length === 28, String(l.length));
  await p.click('#ng-body [data-slr="91"]'); await kurz(p); l = await pkt('#ng-body');
  /* 13 Wochen: die letzten vier im Schnitt 50, davor 60 (i % 3 − 1 hebt sich bis auf 1/7 auf) */
  P.ok('HRV 3 M: 13 Punkte je Woche im Schnitt, die letzten vier 50, davor 60', l.length === 13 && l.every((t, i) => t.includes('Ø ' + (i > 8 ? 50 : 60) + ' ')), l.join(' | '));
  P.ok('gespeichert: E.slr 91', (await gespeichert(p)).E.slr === 91);
  await p.click('#ng-body [data-slr="365"]'); await kurz(p); l = await pkt('#ng-body'); P.ok('HRV 1 J: 52 Wochen', l.length === 52, String(l.length));
  await p.click('#ng-body [data-slr="9999"]'); await kurz(p); l = await pkt('#ng-body'); P.ok('HRV Alles: 400 Nächte in 58 Wochen', l.length === 58 && /^\d+\.\d+\.–/.test(l[0]), l.length + ' ' + l[0]);
  await blaetterZu(p); await p.click('#v-gewicht .subtabs [data-v="belastung"]'); await kurz(p);
  const m0 = Date.now(); await p.click('#v-gewicht .gwk[data-v="sc"]'); await kurz(p, 400); const ms = Date.now() - m0;
  P.ok('Schritte: derselbe Zeitraum wie in der HRV (Alles), im Kasten', (await kn('#an-body')) === NAMEN + '*' && await ordnung('#an-body'), await kn('#an-body'));
  const sc = (await text(p, '#an-body')).replace(/\s+/g, ' '); P.ok('Schritte Alles: Höchster ist der Tag, nicht der Wochenschnitt; Ø (399 × 10.000 + 20.000) / 400 = 10.025', /Ø gesamt 10\.025/.test(sc) && /20\.000/.test(sc), sc);
  await p.click('#an-body [data-slr="28"]'); await kurz(p); P.ok('4 W: das Feld fällt weg (Voreinstellung)', !('slr' in (await gespeichert(p)).E) && /Ø 4 Wochen 10\.000/.test((await text(p, '#an-body')).replace(/\s+/g, ' ')));
  await blaetterZu(p); await p.click('#v-gewicht .subtabs [data-v="nacht"]'); await kurz(p); await p.click('#v-gewicht .n-hero'); await kurz(p, 400); await p.click('#sl-body .sl-v[data-slm="pt"]'); await kurz(p, 400);
  P.ok('Schlaf, Ebene: Schalter unter der Zahl, Graph im Kasten', (await kn('#sl-body')) === NAMEN.replace('4 W', '4 W*') && await ordnung('#sl-body') && await p.evaluate(() => { const y = s => document.querySelector('#sl-body ' + s).getBoundingClientRect(); return y('.sl-hero').bottom <= y('.a-range').top; }));
  await p.click('#sl-body [data-slr="9999"]'); await kurz(p); P.ok('Alles: „Ø gesamt“, kein Vergleich mit davor', (await text(p, '#sl-body .sl-hero + .sl-hero .date')) === 'Ø gesamt' && !/davor/.test(await text(p, '#sl-body')), await text(p, '#sl-body .sl-zwei'));
  for (const w of [390, 320]) { await p.setViewportSize({ width: w, height: 844 }); await kurz(p); P.ok('Schalter bleibt im Blatt (' + w + ' px)', await p.evaluate(() => { const b = document.querySelector('#slsheet').getBoundingClientRect(); return [...document.querySelectorAll('#sl-body .f-zr button')].every(k => { const r = k.getBoundingClientRect(); return r.left >= b.left + 8 && r.right <= b.right - 8; }); })); }
  await p.setViewportSize({ width: 390, height: 844 });
  /* neu laden, sichern: gültige Werte bleiben, falsche fallen weg */
  await p.reload(); await kurz(p, 350); P.ok('nach dem Neuladen noch „Alles“', (await gespeichert(p)).E.slr === 9999);
  for (const [v, soll] of [[91, 91], [180, 180], [365, 365], [90, undefined], ['91', undefined]]) { await neu(D(gym(OFFEN), { slr: v })); const e = (await gespeichert(p)).E.slr; P.ok('Zeitraum ' + JSON.stringify(v) + (soll ? ' bleibt' : ' fällt weg'), e === soll, String(e)); }
  /* Übung: Zeitraum wie im Fortschritt (3 M), „Alles“ zeigt auch die alte Einheit; im leeren Zeitraum Hinweis, Schalter bleibt */
  await neu(D(gym([[300, 'p1'], [200, 'p1'], [60, 'p1'], [40, 'p1']]))); await bereich(p, 'training'); await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.click('#osheet [data-o="uebungen"]'); await kurz(p); await p.click('#osheet [data-k="ex"][data-id="e1"]'); await kurz(p, 400);
  P.ok('Übung: 3 M mit zwei Einheiten, im Kasten', (await kn('#x-stats')) === NAMEN.replace('3 M', '3 M*') && await ordnung('#x-stats') && (await pkt('#x-stats')).length === 2, await kn('#x-stats'));
  await p.click('#x-stats [data-x="zr"][data-v="alle"]'); await kurz(p); P.ok('Übung, Alles: vier Einheiten', (await pkt('#x-stats')).length === 4);
  await p.click('#x-stats .f-zr button:first-child'); await kurz(p); P.ok('Übung, 4 W ohne Einheit: Hinweis, Schalter bleibt', !(await p.$('#x-stats svg.scrub')) && /zu wenige Einheiten/.test(await text(p, '#x-stats')) && (await p.$$('#x-stats .f-zr button')).length === 5);
  P.ok('keine Seitenfehler', !o.fehler.length, o.fehler.join(' | ')); P.ok('Schritte mit 400 Tagen öffnen in unter 2 s', ms < 2000, ms + ' ms');
  await P.ende(o.browser);
});
