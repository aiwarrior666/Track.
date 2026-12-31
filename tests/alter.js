// Track.-Alter (v265): Rechnung aus Studienwerten (aus index.html gelesen und ohne Seite geprüft) und die Ansicht unter Gesundheit → Alter mit Blatt, Einstellungen, Server.
// Die Uhr steht fest: Donnerstag, 10.12.2026, 20 Uhr.
const { oeffnen, bereich, gespeichert, pruefer, lauf, einstellungen } = require('./lib');

const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const UHR = new Date(2026, 11, 10, 20, 0), TK = '2026-12-10';
const pad = n => String(n).padStart(2, '0'), keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }, addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayNum = k => { const p = k.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 86400000; }, isKey = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k);

/* 214 Tage (genug für 26 Wochen Verlauf) gleichbleibend: Ruhepuls 55, 9.000 Schritte, 30 Ring-Minuten (an Gym-Tagen 90, der Ring zählt das Gym mit), 6:50 h Schlaf um 23:00–6:00 (jede Nacht gleich), VO2max 50 jede Woche, Gym Mo und Do je 60 min */
function tage(f) {
  const kp = {}, vo = {}, log = {}, meta = {};
  for (let i = 0; i < 214; i++) { const dt = new Date(2026, 11, 10 - i, 12), d = keyOf(dt), b = dt.getTime() - 12 * 36e5;
    kp[d] = Object.assign({ rp: 55, sc: 9000, ex: dt.getDay() === 1 || dt.getDay() === 4 ? 90 : 30, sl: 410, na: b - 1 * 36e5, nb: b + 6 * 36e5 }, f ? f(i) : {});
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
    const st = ['nNick', 'slDazu', 'slOffen', 'slVoll', 'kDauer', 'clamp', 'schnitt', 'erMed'].map(n => (new RegExp('^const ' + n + ' = .*$', 'm').exec(src) || [''])[0]).join('\n') + '\n' + src.slice(src.indexOf('/* ---------- Gesundheit: Track.-Alter'), src.indexOf('/* Ansicht „Alter“'));
    const mk = (E, t, jetzt) => new Function('E', 'T', 'K', 'kDay', 'svGymTage', 'isKey', 'keyOf', 'addDays', 'parseKey', 'dayNum', 'slMin', 'Date', 'const istAn = k => !(E.weg && E.weg[k]); const todayKey = () => "' + (jetzt ? jetzt[0] : TK) + '", NAM = {}, kg = v => (Math.round(v * 10) / 10).toFixed(1).replace(".", ","), slHM = String;' + st + '; return { alRechne, alWerte, alVerlauf, alStand, alWoche, alNeuIn, alRate, alDaten, alSpanne, alTx, alRhythmus, AL_TEILE, AL_NORM, AL_G, AL_SP };')(
      E, { kp: t.kp, vo: t.vo, runs: t.runs }, { log: t.log, meta: t.meta, uhr: {} }, d => Object.keys(t.log[d] || {}), () => Object.keys(t.log).sort(), isKey, keyOf, addDays, parseKey, dayNum,
      x => { const ph = ['pr', 'pk', 'pt'].every(k => typeof x[k] === 'number') ? x.pr + x.pk + x.pt : 0; return Math.round(ph || x.sl || (x.nb - x.na) / 6e4); }, class extends Date { constructor(...a) { if (a.length) super(...a); else { super(); if (jetzt) { const k = jetzt[0].split('-').map(Number); this.setTime(new Date(k[0], k[1] - 1, k[2], ...jetzt[1]).getTime()); } } } });   // slMin wie in der App (seit dem Audit 21.12. rechnet das Alter mit dem Hauptschlaf)
    const r = mk({ geb: '2001-03-15', sex: 'm' }, tage()), q = k => r.AL_TEILE.find(x => x.k === k), a25 = { j: 25, sex: 'm' };
    /* v347: Rechnung neu (PLAN-BELASTUNG.md, „Alter“). Sollwerte von Hand, nicht aus dem Code. Zuerst Apples Tabelle: Mediane nach Alter und Geschlecht, Apples eigenes Beispiel (Frau 30: VO2max 38 → −2,9; Ruhepuls-Median 67,5) */
    const m = (j, sex) => ({ j, sex: sex || 'm' }), j = (k, x, a) => q(k).j(x, a || m(30));
    [[20, 39.4, 29.7], [30, 37.0, 28.6], [40, 34.7, 27.6], [50, 32.3, 26.6], [60, 29.9, 25.6], [70, 27.5, 24.6]].forEach(([a, mm, w]) => { nah('VO2max-Median der Uhr, Mann ' + a, q('vo').nul(m(a)), mm, 0.1); nah('… Frau ' + a, q('vo').nul(m(a, 'w')), w, 0.1); });
    [[30, 64.1, 67.5], [60, 61.8, 63.8], [70, 58.5, 62.3]].forEach(([a, mm, w]) => { nah('Ruhepuls-Median der Uhr, Mann ' + a, q('rp').nul(m(a)), mm, 0.1); nah('… Frau ' + a, q('rp').nul(m(a, 'w')), w, 0.15); });
    nah('Apples Beispiel: Frau 30, VO2max 38 → −2,9 Jahre', j('vo', 38, m(30, 'w')), -2.9, 0.05);
    nah('VO2max: Apples Grenze 13 darüber → −4', j('vo', 37.06 + 13, m(30)), -4, 0.02); nah('… weiter zählt nichts', j('vo', 70), -4, 1e-9); nah('… 13 darunter → +4', j('vo', 20), 4, 1e-9);
    /* v358 (System-Audit): Apples Kurve gegen den Median 64,1: 5 darüber 0,76, 10 darüber 1,79, ab 16 darüber 3; 5 darunter −0,52, ab 10 darunter −1. Bis v357 gerade 0,86 je 10 */
    nah('Ruhepuls: 10 Schläge über dem Median 1,79 Jahre', j('rp', 74.1), 1.79, 1e-6); nah('… 16 und mehr: 3', j('rp', 95), 3, 1e-6); nah('… 5 darunter −0,52', j('rp', 59.1), -0.52, 1e-6); nah('… ab 10 darunter −1, mehr bringt nichts', j('rp', 40), -1, 1e-6); nah('… Mitte dazwischen (7,5 darüber) 1,275', j('rp', 71.6), 1.275, 1e-6);
    nah('Schritte 7.000 zählen 0', j('sc', 7000), 0); nah('Schritte 2.000: −10 · ln 0,53 = 6,35', j('sc', 2000), 6.3488, 0.001); nah('Schritte 4.500 (Mitte): 10 · ln(0,765 ÷ 0,53) = 3,67', j('sc', 4500), 3.67, 0.005);
    nah('Schritte unter 60: 10.000 → 10 · ln(0,47 ÷ 0,55) = −1,57 (v353, bis dahin erst bei 10.900)', j('sc', 10000), -1.5719, 0.001); nah('… 8.500 (Mitte): 10 · ln(1 − 0,1455 ÷ 2) = −0,755', j('sc', 8500), -0.7551, 0.001); nah('… darüber flach', j('sc', 15000), -1.5719, 0.001); nah('Schritte ab 65: über 7.000 nichts mehr', j('sc', 12000, m(65)), 0); nah('… mit 60 die Hälfte: 10 · ln(1 − 0,1455 ÷ 2) = −0,755 (kein Sprung am Geburtstag)', j('sc', 12000, m(60)), -0.7551, 0.001); nah('… mit 55 noch ganz', j('sc', 12000, m(55)), -1.5719, 0.001);
    nah('Trainingsminuten 150 zählen 0', j('ex', 150), 0); nah('… mehr auch nicht (400)', j('ex', 400), 0); nah('… 0 Minuten: −10 · ln 0,745 = 2,94', j('ex', 0), 2.9437, 0.001);
    nah('Kraft ab 40 min zählt 0', j('kr', 250), 0); nah('… keine: −10 · ln 0,85 = 1,63', j('kr', 0), 1.6252, 0.001);
    nah('Schlaf 6:30 gemessen = 7 h erfragt, zählt 0', j('sl', 390), 0); nah('Schlaf 8:30 gemessen zählt 0', j('sl', 510), 0); nah('Schlaf 5:30: 10 · ln 1,06', j('sl', 330), 0.5827, 0.001); nah('Schlaf 9:30: 10 · ln 1,13', j('sl', 570), 1.2222, 0.001); nah('Schlaf: Grenze unten 5:00 (1,5 h · ln 1,06), 4:15 zählt nicht mehr', j('sl', 255), 0.874, 0.001); nah('… oben 10:00 (1,5 h · ln 1,13), 11:00 nicht mehr', j('sl', 660), 1.8333, 0.001);
    nah('Rhythmus ± 60 min zählt 0', j('ry', 60), 0); nah('… ± 120: 10 · ln 1,22 = 1,99', j('ry', 120), 1.9885, 0.001); nah('… unter ± 20 nichts mehr', j('ry', 5), -1.3257, 0.001); nah('… über ± 180 nichts mehr', j('ry', 400), 3.977, 0.001);
    /* genau Empfehlung = genau das eigene Alter: der einheitliche Nullpunkt; für Mann und Frau, 20 bis 75 */
    p.ok('Nullpunkt: Bei Empfehlung und Median ist jeder Teil 0, in jedem Alter', [20, 35, 50, 59, 60, 75].every(a => ['m', 'w'].every(s => r.AL_TEILE.every(x => Math.abs(x.j(x.nul(m(a, s)), m(a, s))) < 1e-9))));
    /* Grenzen: Kein Wert, auch weit draußen, liegt über der ältesten oder unter der jüngsten; für Mann und Frau, 20 bis 80 */
    p.ok('Grenzen halten in jeder Lage', [20, 45, 60, 80].every(a => ['m', 'w'].every(s => r.AL_TEILE.every(x => [0.2, 0.5, 0.8, 1, 1.2, 1.6, 2.5].every(f => { const n = x.nul(m(a, s)), v = n * f, g = x.g(m(a, s), v), y = x.j(v, m(a, s)); return y <= x.j(g[0], m(a, s)) + 1e-9 && y >= x.j(g[1], m(a, s)) - 1e-9; })))));
    /* Rhythmus: typische Woche = Schnitt der Standardabweichungen aller 7-Tage-Fenster (höchstens 180) ohne das höchste Achtel. Schlafmitte im Wechsel ± 60 min: je Fenster 4 gegen 3 Nächte → √((7 · 60² − 7 · 8,571²) ÷ 6)
       = 64,1. Eine Nacht um 8 Std verschoben (7 von 54 Fenstern) fällt heraus (54 ÷ 8 = 7); zehn Tage in einer anderen Zeitzone (12 Fenster, 5 bleiben, höchstens 180): unter + 13 min;
       jeden siebten Tag 3 Std später zählt: 180 · √(1/7) = 68,0 */
    { const b0 = i => new Date(2026, 11, 10 - i, 0).getTime(), mit = v => mk({ geb: '2001-03-15', sex: 'm' }, tage(i => ({ na: b0(i) - 36e5 + v(i) * 6e4, nb: b0(i) + 6 * 36e5 + v(i) * 6e4 }))), n = (c, x) => Array.from({ length: c }, (_, i) => keyOf(addDays(parseKey(TK), i - c + 1 - (x || 0)))), w = i => i % 2 ? 60 : -60;
      nah('Rhythmus: Wechsel um ± 1 Stunde', mit(w).alRhythmus(n(60)), 64.14, 0.05); nah('… jede Nacht gleich: 0', r.alRhythmus(n(60)), 0, 1e-6); gleich('… 13 Nächte reichen nicht', [mit(w).alRhythmus(n(13)), mit(w).alRhythmus(n(14)) != null], [null, true]);
      nah('… dazu eine Nacht um 8 Std verschoben: dasselbe', mit(i => w(i) + (i === 20 ? 480 : 0)).alRhythmus(n(60)), 64.14, 0.05); { const x = mit(i => w(i) + (i >= 20 && i < 30 ? 360 : 0)).alRhythmus(n(60)); p.ok('… dazu zehn Tage Fernreise: höchstens 13 min mehr', x >= 64.1 && x <= 77.2, String(x)); }
      nah('… jeden siebten Tag 3 Std später zählt', mit(i => i % 7 === 3 ? 180 : 0).alRhythmus(n(60)), 68.03, 0.05);
      /* Von Woche zu Woche ruhig (zweiter Prüfer 24.12.: Der Median kippte): jeden zweiten Samstag 4 Std später; fünf Nachtdienste jede dritte, eine ganze Nachtwoche jede vierte Woche. Zwölf Wochen, jeder Wochentag */
      const lauf = v => { const q = mit(v); return Array.from({ length: 84 }, (_, x) => q.alRhythmus(n(60, x))); }, ruhe = l => Math.max(...l.slice(7).map((x, i) => Math.abs(x - l[i])));
      const sa = lauf(i => (i % 14 === 5 ? 240 : 0) + (i % 2 ? 25 : -25)), dienst = lauf(i => i % 21 < 5 ? 510 : 0), nacht = lauf(i => i % 28 < 7 ? 540 : 0);
      p.ok('… jeden zweiten Samstag spät: höchstens 5 min Unterschied zur Vorwoche', ruhe(sa) <= 5, String(ruhe(sa))); p.ok('… Nachtdienste: höchstens 27 min zur Vorwoche (0,45 Jahre; der Median sprang um 2,6)', ruhe(dienst) <= 27 && ruhe(nacht) <= 27, ruhe(dienst) + ' / ' + ruhe(nacht));
      { const mi = l => l.reduce((s, x) => s + x, 0) / l.length; p.ok('… beide Schichten gelten im Schnitt als unregelmäßig (über 60)', mi(dienst) > 60 && mi(nacht) > 60, mi(dienst) + ' / ' + mi(nacht)); }
      p.ok('… Uhr nur an drei Nächten je Woche: Es gibt einen Wert', mk({ geb: '2001-03-15', sex: 'm' }, tage(i => [0, 2, 4].includes(i % 7) ? {} : { na: null, nb: null, sl: null })).alRhythmus(n(60)) != null); }
    const a = r.alRechne(TK), an = k => a.teile.find(x => x.k === k);
    p.ok('Alter: sieben Teile, echtes Alter 25,7', a && a.teile.length === 7 && Math.abs(a.echt - 25.74) < 0.01, JSON.stringify(a && a.teile.map(x => x.k)) + ' ' + (a && a.echt));
    nah('Alter = echt + Summe der Teile', a.alter, a.echt + a.teile.reduce((s, x) => s + x.j, 0), 1e-9);
    /* Von Hand (v353): VO2max 50 gegen 38,08 → −3,668; Ruhepuls 55 gegen 64,1 (v358: 9,1 darunter → −0,52 − 0,48 · 4,1 ÷ 5 = −0,9136) · ¾ → −0,685; Schritte 9.000 (1 − 0,1455 · ⅔ = 0,9030) · halb → −0,510; Ausdauer 210 min → 0; Gym 120 min → 0; Schlaf 6:50 → 0;
       Rhythmus 0 → −1,3257 · ¾ = −0,994 */
    nah('Summe von Hand', a.jahre, -3.668 - 0.685 - 0.510 - 0.994, 0.02);
    gleich('Gewichte (v353): VO2max voll; Ruhepuls, Kraft, Rhythmus drei Viertel; Schritte, Ausdauer, Schlafdauer halb', r.AL_G, { vo: 1, rp: 0.75, sc: 0.5, ex: 0.5, kr: 0.75, sl: 0.5, ry: 0.75 });
    nah('Ruhepuls zählt neben VO2max zu drei Vierteln', an('rp').j, q('rp').j(55, m(a.echt)) * 0.75, 1e-9);
    /* v353: Der Ring der Uhr zählt das Gym mit, die 150 Minuten gelten aber für Ausdauer. Je Tag Ring minus Gym, nie unter 0; ohne Gym-Bereich nichts abziehen. 60 Tage bis Do 10.12.: 17 Gym-Tage (Mo, Do) */
    { const ex = (f, E) => mk(Object.assign({ geb: '2001-03-15', sex: 'm' }, E), tage(f)).alRechne(TK).teile.find(x => x.k === 'ex'), mo = i => [1, 4].includes(new Date(2026, 11, 10 - i, 12).getDay()), g = Array.from({ length: 60 }, (_, i) => mo(i)).filter(Boolean).length;
      nah('Ausdauer: Gym-Tage Ring 90 − Gym 60 = 30, sonst 30 → 210 je Woche', ex().x, 210, 1e-9); { const n = ex(i => ({ ex: mo(i) ? 60 : 0 })); nah('… nur Gym: 0 Minuten Ausdauer', n.x, 0, 1e-9); nah('… macht 0,5 · 2,9437 = +1,47 älter (bis v352 zählte das Gym als Ausdauer: 0)', n.j, 1.4719, 0.001); }
      nah('… Ring kleiner als das Gym (Uhr abgelegt): der Tag zählt 0, nie abgezogen', ex(i => ({ ex: mo(i) ? 20 : 30 })).x, 30 * (60 - g) / 60 * 7, 1e-6); nah('… Gym ausgeschaltet: nichts abziehen', ex(i => ({ ex: mo(i) ? 60 : 0 }), { weg: { kraft: 1 } }).x, 60 * g / 60 * 7, 1e-6);
      /* v360: nie weniger als die Läufe des Tages. Gym-Tage Ring 70 − Gym 60 = 10, Lauf 40 → 40; sonst Ring 30. Gegenfälle: Lauf 5 min ändert nichts, Cardio ausgeschaltet zählt nur der Ring */
      { const lf = (min, E) => { const t = tage(i => mo(i) ? { ex: 70 } : {}); t.runs = {}; for (let i = 0; i < 60; i++) if (mo(i)) t.runs['r' + i] = { d: keyOf(addDays(parseKey(TK), -i)), m: 5000, s: min * 60 }; t.runs.weg = null; return mk(Object.assign({ geb: '2001-03-15', sex: 'm' }, E), t).alRechne(TK).teile.find(x => x.k === 'ex').x; }, soll = v => ((60 - g) * 30 + g * v) / 60 * 7;
        nah('… Lauf 40 min am Gym-Tag zählt ganz', lf(40), soll(40), 1e-6); nah('… Gegenfall: Lauf 5 min, Ring minus Gym ist mehr', lf(5), soll(10), 1e-6); nah('… Gegenfall: Cardio ausgeschaltet, nur der Ring', lf(40, { weg: { cardio: 1 } }), soll(10), 1e-6); nah('… eine Minute mehr Lauf ist nie ein Sprung', lf(11) - lf(10), g / 60 * 7, 1e-6); }
      /* Prüfer 31.12.: ein Lauf an einem Tag ganz ohne Uhr zählt auch (vorher fiel der Tag weg, das Wochenziel zählte ihn). Jeder zweite Tag ohne Uhr (30), an 10 davon ein Lauf von 60 min: (30 × 40 + 10 × 60) ÷ 40 Tage × 7 = 315. Gegenfall Cardio aus: 30 × 40 ÷ 30 × 7 = 280 */
      { const ol = E => { const t = tage(i => i % 2 ? { rp: null, na: null, nb: null, sl: null, ex: null } : { ex: 40 + (mo(i) ? 60 : 0) }); t.runs = {}; for (let i = 1; i < 60; i += 6) t.runs['r' + i] = { d: keyOf(addDays(parseKey(TK), -i)), m: 10000, s: 3600 }; return mk(Object.assign({ geb: '2001-03-15', sex: 'm' }, E), t).alRechne(TK).teile.find(x => x.k === 'ex').x; };
        nah('… Lauf an einem Tag ohne Uhr zählt', ol(), 315, 1e-6); nah('… Gegenfall: Cardio aus, Tage ohne Uhr bleiben draußen', ol({ weg: { cardio: 1 } }), 280, 1e-6); }
      nah('… Tage ohne Uhr zählen nicht als 0', ex(i => i % 2 ? { rp: null, na: null, nb: null, sl: null, ex: null } : { ex: 40 + (mo(i) ? 60 : 0) }).x, 280, 1e-9); }
    /* v353: Die Zeilen ergeben genau die Zahl darüber. 400 erfundene Menschen; je Zeile höchstens eine Zehntelstelle neben dem gerundeten Wert, 0 bleibt 0 */
    { let z = 7, fund = 0, schief = 0; const zu = (a, b) => { z = (z * 16807) % 2147483647; return a + (b - a) * z / 2147483647; };
      for (let n = 0; n < 400; n++) { const w = { rp: Math.round(zu(45, 85)), sc: Math.round(zu(2000, 13000)), ex: Math.round(zu(0, 70)), sl: 410 }, v = zu(28, 55), t = tage(i => i < 60 ? w : {}); for (const d in t.vo) t.vo[d] = v; const b = mk({ geb: '1990-06-15', sex: n % 2 ? 'w' : 'm' }, t).alRechne(TK), su = b.teile.reduce((s, x) => s + Math.round(x.z * 10), 0), roh = b.teile.reduce((s, x) => s + Math.round(x.j * 10), 0);
        if (roh !== Math.round(b.jahre * 10)) schief++; if (su !== Math.round(b.jahre * 10) || b.teile.some(x => Math.abs(x.z - x.j) > 0.15 || (x.j === 0 && x.z !== 0))) fund++; }
      p.ok('Zeilen ergeben die Summe, auch wo das Runden sonst danebenläge', fund === 0 && schief > 40, fund + ' Funde, ' + schief + ' Fälle, in denen einfaches Runden nicht aufgeht'); }
    { const o = tage(); o.vo = {}; const b = mk({ geb: '2001-03-15', sex: 'm' }, o).alRechne(TK); nah('… ohne VO2max voll', b.teile.find(x => x.k === 'rp').j, q('rp').j(55, m(b.echt)), 1e-9); }
    nah('Spanne (v353, 19 von 20 Fällen): 1,96 · √((5 · 4 ÷ 13)² + 0,5²) = 3,17', a.spanne, 3.171, 0.001);
    /* 60 Tage: Was davor war, zählt nicht; der letzte VO2max bis 180 Tage davor springt ein, ein älterer nicht */
    { const b = mk({ geb: '2001-03-15', sex: 'm' }, tage(i => i >= 60 ? { rp: 90, sc: 2000 } : {})).alRechne(TK); nah('60 Tage: Werte davor zählen nicht', b.jahre, a.jahre, 1e-9);
      const c = mk({ geb: '2001-03-15', sex: 'm' }, tage(i => i === 59 ? { sc: 60 * 9000 } : {})).alWerte(TK).sc; nah('… der 60. Tag zählt noch', c, 9000 + 9000 * 59 / 60, 1e-6);
      const v = n => { const o = tage(); o.vo = { [keyOf(addDays(parseKey(TK), -n))]: 44 }; return mk({ geb: '2001-03-15', sex: 'm' }, o).alWerte(TK).vo; }; gleich('VO2max: 239 Tage alt gilt noch, 240 nicht', [v(59), v(239), v(240)], [44, 44, undefined]); }
    /* Kraft: nie = 0 Minuten (+1,2), wenig besser als nie, am Anfang auf 14 Tage verteilt, Gym ausgeschaltet zählt nicht (Prüfer 24.12.: Wer 25 min trainierte, war älter als jemand, der es nie tat) */
    { const gym = (tg, min) => { const t = tage(); t.log = {}; t.meta = {}; tg.forEach(i => { const d = keyOf(addDays(parseKey(TK), -i)); t.log[d] = { x1: [[80, 8]] }; t.meta[d] = { dur: min * 60 }; }); return t; }, kr = (t, E) => { const a = mk(Object.assign({ geb: '2001-03-15', sex: 'm' }, E), t).alRechne(TK), q = a.teile.find(x => x.k === 'kr'); return [q ? Math.round(q.x * 10) / 10 : null, q ? Math.round(q.j * 100) / 100 : null, a.fehlt.includes('kr')]; };
      gleich('nie Gym: 0 min, 0,75 · 1,6252 = +1,22', kr(gym([], 0)), [0, 1.22, false]); gleich('erste Einheit heute, 45 min: 45 ÷ 14 · 7 = 22,5', kr(gym([0], 45))[0], 22.5); gleich('25 min je Woche seit Langem: 25 · 9 ÷ 60 · 7', kr(gym([2, 9, 16, 23, 30, 37, 44, 51, 58, 65, 72], 25))[0], 26.3);
      p.ok('… und besser als nie', kr(gym([2, 9, 16, 23, 30, 37, 44, 51, 58, 65, 72], 25))[1] < 1.22); { /* erste Einheit am Donnerstag: Bis Montag steht die Woche (nie, +1,22), ab Montag zählt sie; der Verlauf bleibt gerade. 60 Tage Pause nach echtem Training sind gemessene 0 Minuten und zählen als Teil */
        const q = mk({ geb: '2001-03-15', sex: 'm' }, gym([0], 45)), s = q.alStand(), v = q.alVerlauf(10).map(x => x.v); gleich('erste Einheit mitten in der Woche: Die Zahl bleibt bis Montag', [s.teile.find(x => x.k === 'kr').x, Math.abs(s.jahre - mk({ geb: '2001-03-15', sex: 'm' }, gym([], 0)).alStand().jahre) < 1e-9, Math.max(...v) - Math.min(...v) < 0.05], [0, true, true]);
        const o = gym([70, 73, 77], 60); for (const d in o.kp) o.kp[d] = { sc: 9000 }; o.vo = { [keyOf(addDays(parseKey(TK), -100))]: 45 }; const p0 = mk({ geb: '2001-03-15', sex: 'm' }, o).alRechne(TK); gleich('Gym-Pause: Alter bleibt (Schritte, VO2max, Kraft 0)', p0 && p0.teile.map(x => x.k + ' ' + Math.round(x.x)), ['vo 45', 'sc 9000', 'kr 0']);
        const o2 = gym([], 0); for (const d in o2.kp) o2.kp[d] = { sc: 9000 }; o2.vo = o.vo; gleich('… nie Gym ist kein gemessener Teil', mk({ geb: '2001-03-15', sex: 'm' }, o2).alRechne(TK), null); }
      gleich('Gym ausgeschaltet: zählt nicht und fehlt nicht', kr(gym([], 0), { weg: { kraft: 1 } }), [null, null, false]); }
    /* vorläufig: Tage mit Werten; ohne Uhr zählen Schritte oder Schlaf */
    { const ab = (n, k) => { const a = mk({ geb: '2001-03-15', sex: 'm' }, tage(i => Object.assign(i >= n ? { rp: null, na: null, nb: null, sl: null, ex: null, sc: null } : {}, k))).alRechne(TK); return [a.tage, a.vorl]; };
      gleich('43 Tage: vorläufig; 57: nicht mehr (drei Tage Luft)', [ab(43), ab(56), ab(57), ab(120)], [[43, true], [56, true], [57, false], [60, false]]);
      gleich('ohne Ruhepuls zählen Schritte und Schlaf', ab(120, { rp: null }), [60, false]);
      const pau = (von, bis) => { const a = mk({ geb: '2001-03-15', sex: 'm' }, tage(i => i >= von && i <= bis ? { rp: null } : {})).alRechne(TK); return [a.tage, a.vorl]; }; gleich('Pause der Uhr am Rand oder in der Mitte: beide Male nicht vorläufig', [pau(54, 59), pau(30, 35)], [[54, false], [54, false]]); gleich('Uhr seit 58 Tagen weg: Es zählen die Tage mit Schritten', pau(0, 57), [60, false]);
      const l = mk({ geb: '2001-03-15', sex: 'm' }, tage(i => i % 3 ? { rp: null } : {})).alRechne(TK); gleich('nur jeden dritten Tag Werte: vorläufig', [l.tage, l.vorl], [20, true]); }
    /* nach dem Kalender: am 18. Geburtstag genau 18 (bis v347 bei der Hälfte der Geburtstage 17,999), am Tag davor nicht; Schalttag */
    { const an18 = (g, t) => { const o = tage(), a = mk({ geb: g, sex: 'm' }, o).alRechne(t); return a && a.echt; }; gleich('18. Geburtstag: ab diesem Tag', [an18('2008-12-10', TK), an18('2008-12-11', TK)], [18, null]); nah('… halbes Jahr später 18,5', an18('2008-06-11', TK), 18.5, 0.003); gleich('… Schalttag', Math.floor(mk({ geb: '2004-02-29', sex: 'm' }, tage()).alRechne(TK).echt), 22); }
    /* neu jeden Sonntag um 12 Uhr (v357, sein Wort 29.12.; bis v356 montags): Donnerstag, 10.12. → gerechnet am Sonntag, 6.12., mit den Tagen bis Samstag, 5.12.; Verlauf nur Sonntage, ohne Wochen, in denen ein Teil noch fehlte (VO2max erst seit 30 Tagen) */
    gleich('Stand bis zum Samstag vor dem letzten Sonntag', [r.alWoche(), r.alNeuIn()], ['2026-12-05', 3]); nah('… das Alter ist das von diesem Samstag', r.alStand().alter, r.alRechne('2026-12-05').alter, 1e-9);
    { const w = (d, ...h) => { const x = mk({ geb: '2001-03-15', sex: 'm' }, tage(), [d, h]); return [x.alWoche(), x.alNeuIn()]; };
      gleich('Sonntag 11:59 noch die alte Woche, 12:00 die neue, Montag und Samstag dieselbe', [w('2026-12-13', 11, 59), w('2026-12-13', 12, 0), w('2026-12-14', 0, 5), w('2026-12-19', 23, 0)], [['2026-12-05', 0], ['2026-12-12', 7], ['2026-12-12', 6], ['2026-12-12', 1]]);
      gleich('Zeitumstellung (So 25.10. und 29.3.) und Jahreswechsel: derselbe Samstag', [w('2026-10-25', 12, 0), w('2027-03-28', 12, 0), w('2027-01-01', 9, 0)], [['2026-10-24', 7], ['2027-03-27', 7], ['2026-12-26', 2]]); }
    gleich('Verlauf: Punkte sind Sonntage, mit echtem Alter und StrideAge', (l => [l.length, l[l.length - 1].d, Math.abs(l[0].e + l[0].v - l[0].b) < 1e-9])(r.alVerlauf(8)), [9, '2026-12-06', true]);
    /* Alterungsrate (v358, System-Audit; v357 war eine für immer gedämpfte Gerade): letztes gegen erstes Fünftel der Sonntage (höchstens 65, ohne die ersten fünf), 1 + Wochen dazwischen ÷ 52 · Unterschied des Abstands.
       Von Hand: 600 Tage gleiche Werte → 1,0. VO2max sinkt gleichmäßig um 3,25 im Jahr = 1 Jahr Abstand je Jahr (4 ÷ 13 · 3,25), der Nullpunkt sinkt mit dem Alter um 14,4 ÷ 60,5 = 0,238 mit, also 3,488:
       52 Wochen dazwischen → 1 + 364 ÷ 365,25 = 2,00. Steigt er genauso: 0,00 */
    { const lang = (n, vo) => { const t = tage(), T2 = { kp: {}, vo: {}, log: {}, meta: {} }; for (let i = 0; i < n; i++) { const dt = new Date(2026, 11, 10 - i, 12), d = keyOf(dt), b = dt.getTime() - 12 * 36e5; T2.kp[d] = Object.assign({}, t.kp[TK], { ex: 90, na: b - 36e5, nb: b + 6 * 36e5 }); T2.vo[d] = vo(i); if (dt.getDay() === 1) { T2.log[d] = { x1: [[80, 8]] }; T2.meta[d] = { dur: 3600 }; } } return mk({ geb: '2001-03-15', sex: 'm' }, T2).alRate(); };
      const jahr = 365.25, mit = f => i => 44 + (f * 3.25 + 14.4 / 60.5) * i / jahr, gerade = lang(600, mit(0)), alt = lang(600, mit(1)), jung = lang(600, mit(-1));
      gleich('Alterungsrate: Jahr voll, alles gleich → 1,0x', [gerade.w, gerade.x.toFixed(2)], [52, '1.00']); nah('… VO2max fällt um 1 Jahr je Jahr → 2,0 (bis v357 für immer 1,6)', alt.x, 2, 0.03); nah('… steigt er so → 0,0', jung.x, 0, 0.03);
      nah('… die Zahl ist genau der Unterschied in der Kurve', alt.x, 1 + (alt.jetzt - alt.vor) - 364 / 365.25, 0.01);
      /* Jahreszeit: VO2max schwankt übers Jahr um ± 1,5, sonst gleich → 1,0, in jedem Monat (hier vier Lagen; bis v357 0,7 bis 1,3) */
      { const l = [0, 91, 183, 274].map(p => lang(600, i => mit(0)(i) + 1.5 * Math.cos(2 * Math.PI * (i + p) / jahr)).x); p.ok('… Jahreszeit ist keine Alterung', l.every(x => Math.abs(x - 1) < 0.05), l.map(x => x.toFixed(2)).join(' ')); }
      /* Vor dem vollen Jahr anteilig, nie hochgerechnet: 1 + w ÷ 52 · w · 7 ÷ 365,25. Die erste Zahl mit zehn Sonntagen */
      const halb = lang(260, mit(1)), wenig = lang(70, mit(1)), extrem = lang(600, i => 44 - 16 * i / jahr);
      p.ok('… im ersten Jahr anteilig', halb.w > 15 && halb.w < 40, JSON.stringify(halb)); nah('… 1 + w² · 7 ÷ (52 · 365,25)', halb.x, 1 + halb.w * halb.w * 7 / (52 * 365.25), 0.03);
      gleich('… unter zehn Sonntagen keine Zahl, sondern wie viele noch fehlen (70 Tage: acht Sonntage ab dem 14. Tag)', [wenig.x, wenig.n], [null, 2]); gleich('… nie unter −1 (16 Punkte VO2max mehr in einem Jahr: rechnerisch rund −4)', extrem.x, -1); }
    /* v358: ohne gewähltes Geschlecht der Schnitt aus Mann und Frau (bis v357 Mann): VO2max mit 25 (38,25 + 29,13) ÷ 2, Ruhepuls (64,1 + 67,4) ÷ 2 */
    { const m = s => { const a = mk(Object.assign({ geb: '2001-03-15' }, s ? { sex: s } : {}), tage()).alRechne(TK); return k => a.teile.find(x => x.k === k).nul; }, o = m(''), h = m('m'), f = m('w'); nah('ohne Geschlecht: VO2max gegen den Schnitt aus beiden', o('vo'), (h('vo') + f('vo')) / 2, 1e-9); nah('… Ruhepuls ebenso', o('rp'), (h('rp') + f('rp')) / 2, 1e-9); p.ok('… Gegenfall: Mann und Frau unterscheiden sich', h('vo') - f('vo') > 5, h('vo') + ' / ' + f('vo')); }
    gleich('Schreibweise der Rate: 0,7x · −0,2x · kein −0,0x', [r.alTx(0.7), r.alTx(-0.2), r.alTx(-0.04)], ['0,7x', '−0,2x', '0,0x']);
    /* Sicherheit: Tage mit der Uhr und Nächte von 60, VO2max-Werte von 4 (mehr zählen nicht mehr); ± wächst, wenn etwas fehlt */
    { const d = (f, g) => { const t = tage(f); if (g) g(t); const x = mk({ geb: '2001-03-15', sex: 'm' }, t); return x.alDaten('2026-12-05'); }, voll = d(), teil = d(i => i > 34 ? { rp: null, na: null, nb: null, sl: null } : {}), ohne = d(null, t => { t.vo = {}; });
      gleich('Sicherheit: alles da → hoch, 60 · 60 · 4', [voll.wort, voll.l.map(q => q[0])], ['hoch', [60, 60, 4]]); gleich('… 30 von 60 Tagen → gut (½, ½ und voll = 0,67)', [teil.wort, teil.l.map(q => q[0]), teil.g.toFixed(2)], ['gut', [30, 30, 4], '0.67']); gleich('… ohne VO2max höchstens „mittel“ (v358: der wichtigste Teil fehlt; bis v357 „gut“ neben ± 4 Jahren)', [ohne.wort, ohne.l[2][0], ohne.g.toFixed(2)], ['mittel', 0, '0.60']);
      nah('± mit allem 3,2', r.alSpanne([], 60), 3.17, 0.01); nah('± ohne VO2max 4,4: 1,96 · √(0,5² + 2,2²)', r.alSpanne(['vo'], 60), 4.42, 0.01); p.ok('± mit 14 Tagen etwas größer', r.alSpanne([], 14) > r.alSpanne([], 60) && r.alSpanne([], 14) < 3.5); }
    /* Verlauf: Jede Woche rechnet mit den Teilen von heute; kommt einer dazu oder fällt weg, springt nichts, und nichts verschwindet */
    { const v = (f, n) => { const o = tage(); f(o); const l = mk({ geb: '2001-03-15', sex: 'm' }, o).alVerlauf(n || 20).map(x => x.v); return [l.length, Math.max(...l.slice(1).map((x, i) => Math.abs(x - l[i]))) < 0.05]; }, vor = n => keyOf(addDays(parseKey(TK), -n));
      gleich('Verlauf gerade: erster VO2max vor 20 Tagen', v(o => { for (const d in o.vo) if (d < vor(20)) delete o.vo[d]; }), [21, true]); gleich('… letzter VO2max vor 246 Tagen, läuft gerade ab', v(o => { o.vo = { [vor(246)]: 50 }; }), [21, true]);
      gleich('… erste Gym-Einheit vor 18 Tagen', v(o => { o.log = { [vor(18)]: { x1: [[80, 8]] } }; o.meta = { [vor(18)]: { dur: 2700 } }; }), [21, true]); gleich('… Uhr seit 50 Tagen weg', v(o => { for (const d in o.kp) if (d > vor(50)) ['rp', 'na', 'nb', 'sl', 'ex'].forEach(k => delete o.kp[d][k]); }), [21, true]);
      const besser = tage(i => ({ sc: i < 30 ? 10000 : 5000 })), l = mk({ geb: '2001-03-15', sex: 'm' }, besser).alVerlauf(20).map(x => x.v); p.ok('… Gegenfall: Echte Änderung ist zu sehen (über 1 Jahr)', l[0] - l[l.length - 1] > 1, l[0] + ' → ' + l[l.length - 1]); }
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
    const z = await page.$eval('#v-gewicht .hero', e => e.innerText.replace(/\s+/g, ' '));
    p.ok('Kopf: „StrideAge“, die Zahl und „Jahre jünger“', /^StrideAge \d+,\d \d+,\d Jahre (jünger|älter)$/i.test(z), z);
    gleich('keine Kugel mehr', await page.$$eval('#v-gewicht canvas', l => l.length), 0);
    gleich('ein Verlauf mit Ablesen: 28 Sonntage (v358: bis zu 52 Wochen) und die drei Abschnitte 30, 35, 40', await page.evaluate(() => { const l = JSON.parse(document.querySelector('#v-gewicht .w-graph svg.scrub').dataset.pts); return [document.querySelectorAll('#v-gewicht .w-graph svg.scrub').length, l.length, l.slice(-3).map(q => q[2].split(' · ')[0])]; }), [1, 31, ['mit 30', 'mit 35', 'mit 40']]);
    /* 214 Tage Beispiel: gleiche Werte → rund 1, noch kein volles Jahr → grau */
    gleich('Reihenfolge: Zahl, Verlauf, Alterungsrate, Sicherheit, Teile', await page.evaluate(() => { const y = q => document.querySelector('#v-gewicht ' + q).getBoundingClientRect().top; const l = [y('.hero'), y('.w-graph'), y('.al-rt'), y('.al-si'), y('.alq')]; return l.every((v, i) => !i || v > l[i - 1]); }), true);
    { const t = await page.evaluate(() => [document.querySelector('.al-rt').innerText.replace(/\s+/g, ' '), document.querySelector('.al-si').innerText.replace(/\s+/g, ' '), document.querySelectorAll('.al-sk i.an').length, parseFloat((document.querySelector('.al-rl em') || { style: {} }).style.left)]);
      p.ok('Alterungsrate rund 1,0x, „normal“ und „19 von 52 Wochen“ (28 Sonntage, ohne die ersten fünf 23, je Seite 4), Punkt an der Stelle der Zahl', /^Alterungsrate (0,9|1,0|1,1)x normal 19 von 52 Wochen$/.test(t[0]) && Math.abs(t[3] - (parseFloat(t[0].split(' ')[1].replace(',', '.')) + 1) * 25) < 1.4, JSON.stringify(t)); gleich('… darunter seine Wahl C: 26 Striche je zwei Wochen, 9 davon voll, alle im Kasten', await page.evaluate(() => { const k = document.querySelector('.al-rt').getBoundingClientRect(), l = [...document.querySelectorAll('.al-rj i')].map(e => e.getBoundingClientRect()); return [l.length, document.querySelectorAll('.al-rj i.an').length, l.every(r => r.width > 3 && r.left > k.left && r.right < k.right)]; }), [26, 9, true]);
      gleich('Sicherheit: hoch, ± 3 Jahre, 60 · 60 · 4, alle 20 Felder, neu am Sonntag', [t[1].replace(/(\d)von/g, '$1 von'), t[2]], ['Sicherheit: hoch ± 3 Jahre 60 von 60 Tage mit der Uhr 60 von 60 Nächte 4 von 4 VO2max-Werte Neu jeden Sonntag, 12 Uhr in 3 Tagen', 20]); }
    { const w = await page.evaluate(() => { const h = document.querySelector('#v-gewicht .hero').innerText.match(/\d+,\d/g).map(x => +x.replace(',', '.')), g = [...document.querySelectorAll('#v-gewicht .w-graph text.al-n')].map(e => e.textContent), z = s => +s.replace(',', '.'); return [h, g]; });
      const alt = w[1].filter(t => /^\d+,\d$/.test(t)).map(t => +t.replace(',', '.')); p.ok('im Verlauf steht dieselbe Zahl wie oben, und Alter minus Abstand ergibt sie', alt.includes(w[0][0]) && alt.some(x => Math.abs(x - w[0][1] - w[0][0]) < 0.001), JSON.stringify(w)); }
    const zeilen = await page.$$eval('#v-gewicht .al-l [data-g="alteil"]', l => l.map(b => b.dataset.v)), bal = await page.$$eval('#v-gewicht .al-l [data-g="alteil"]', l => Object.fromEntries(l.map(b => [b.dataset.v, [b.querySelector('b').textContent, parseFloat(b.querySelector('.alb em').style.left), b.querySelector('.alb i').className]])));
    gleich('sieben Teile, die stärksten Verjünger oben', [zeilen.length, zeilen.slice(0, 2)], [7, ['vo', 'ry']]);
    /* gemeinsame Skala ±4 Jahre, Mitte 50 %, rechts jünger: VO2max −3,67 → 50 + 3,67 ÷ 4 · 50 = 95,9 %; Training 0 → genau Mitte */
    p.ok('Balken: VO2max rechts bei 95,9 %, Trainingsminuten in der Mitte', bal.vo[0] === '−3,7' && Math.abs(bal.vo[1] - 95.9) < 0.3 && bal.vo[2] === 'gut' && bal.ex[0] === '0,0' && bal.ex[1] === 50, JSON.stringify(bal));
    /* Am meisten: VO2max 50 → 51: 0,31 Jahre (Grenze erst bei 51,1), Schritte 9.000 → 10.000: 0,28. Bahnen: VO2max 0 bis 100 %; Schritte +3,17 bis −0,79 → 10,3 bis 59,8 %; Training +1,47 bis 0 → 31,6 bis 50 % */
    gleich('was am meisten bringt: VO2max, 0,3 Jahre', await page.$eval('#v-gewicht .al-he', e => e.innerText.replace(/\s+/g, ' ')), 'Am meisten bringt gerade: VO2max. 1 Punkt mehr macht dich rund 0,3 Jahre jünger.');
    gleich('leise Bahn reicht je Teil bis zu seinen Grenzen', await page.$$eval('#v-gewicht .alb', l => Object.fromEntries(l.map(e => { const u = e.querySelector('u').style, a = parseFloat(u.left); return [e.closest('button').dataset.v, [Math.round(a), Math.round(a + parseFloat(u.width))]]; }).filter(q => ['vo', 'sc', 'ex', 'kr'].includes(q[0])).sort())), { ex: [32, 50], kr: [35, 50], sc: [10, 60], vo: [0, 100] });
    await page.click('#v-gewicht .al-l [data-v="sc"]'); await page.waitForTimeout(250);
    p.ok('Blatt eines Teils: Name und Quelle', await page.evaluate(() => document.querySelector('#al-title').textContent === 'Schritte' && document.querySelector('#al-body').innerText.includes('Ding 2025')));
    { const satz = async k => { await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await page.click('#v-gewicht .al-l [data-v="' + k + '"]'); await page.waitForTimeout(120); return page.$eval('#al-body .al-q', e => e.innerText); }, l = {}; for (const k of ['vo', 'rp', 'sc', 'ex', 'kr', 'sl', 'ry']) l[k] = await satz(k);
      gleich('Blatt jedes Teils: Nullpunkt, Grenzen und was mehr bringt', l, { vo: 'Zählt 0 bei 38,1 ml/kg/min. Höchstens 4,0 Jahre jünger (51,1 ml/kg/min), höchstens 4,0 Jahre älter (25,1 ml/kg/min). 1 Punkt mehr macht dich rund 0,3 Jahre jünger.', rp: 'Zählt 0 bei 64 /min. Höchstens 0,8 Jahre jünger (54 /min), höchstens 2,3 Jahre älter (80 /min). 2 Schläge weniger machen dich rund 0,1 Jahre jünger.',
        sc: 'Zählt 0 bei 7.000 am Tag. Höchstens 0,8 Jahre jünger (10.000 am Tag), höchstens 3,2 Jahre älter (2.000 am Tag). 1.000 mehr am Tag machen dich rund 0,3 Jahre jünger.', ex: 'Zählt 0 ab 150 min/Woche. Höchstens 1,5 Jahre älter (0 min/Woche).', kr: 'Zählt 0 ab 40 min/Woche. Höchstens 1,2 Jahre älter (0 min/Woche).',
        sl: 'Zählt 0 von 6:30 bis 8:30 Std. Höchstens 0,4 Jahre älter (5:00 Std).', ry: 'Zählt 0 bei ± 60 min. Höchstens 1,0 Jahre jünger (± 20 min), höchstens 3,0 Jahre älter (± 180 min).' }); await satz('sc'); }
    p.ok('Blatt: zählt halb', await page.$eval('#al-body', e => e.innerText.includes('halb')));
    /* v353: Quellen richtig angegeben (am Abstract nachgelesen) und der Grund für das Gewicht */
    { const txt = async k => { await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await page.click('#v-gewicht .al-l [data-v="' + k + '"]'); await page.waitForTimeout(120); return page.$eval('#al-body', e => e.innerText); }, sc = await txt('sc'), sl = await txt('sl'), kr = await txt('kr'), ry = await txt('ry'), rp = await txt('rp');
      gleich('Quellen: Schritte aus 14 Studien und bis 10.000; Schlaf 13 % je Stunde über 7; Kraft über 120 min; Rhythmus mehr als eine Studie', [/14 Studien/.test(sc) && !/57/.test(sc) && /10\.000/.test(sc), /je Stunde mehr als 7 um 13 %/.test(sl) && !/über 9 um 13/.test(sl), /120 Minuten/.test(kr) && !/ist offen/.test(kr), /Windred/.test(ry) && !/nur eine Studie/.test(ry)], [true, true, true, true]);
      gleich('Gewicht mit Grund', [/Zählt halb, weil regelmäßige Zeiten mehr aussagen/.test(sl), /Zählt zu drei Vierteln/.test(ry), /Zählt zu drei Vierteln, weil es sich mit anderen Teilen überschneidet/.test(rp)], [true, true, true]); await txt('sc'); }
    await page.click('#al-close'); await page.waitForTimeout(300);
    p.ok('Alterungsrate und Sicherheit sind echte Knöpfe ohne tabindex (v282: sonst blauer Fokusrahmen am iPhone nach dem Tippen)', await page.$$eval('#v-gewicht .al-rt, #v-gewicht .al-si', l => l.length === 2 && l.every(e => e.tagName === 'BUTTON' && !e.hasAttribute('tabindex') && getComputedStyle(e).borderTopWidth === '0px' && e.getBoundingClientRect().height >= 44)));
    await page.click('#v-gewicht .al-si'); await page.waitForTimeout(250);
    p.ok('Tipp auf „Sicherheit“: „Wie gerechnet“ mit Nullpunkt, 60 Tagen, Sonntag, Alterungsrate und Genauigkeit', await page.evaluate(() => { const t = document.querySelector('#al-body').innerText; return document.querySelector('#al-title').textContent === 'Wie gerechnet' && /Nullpunkt/.test(t) && /60 Tage bis Samstag, neu jeden Sonntag um 12 Uhr/.test(t) && /Alterungsrate/.test(t) && /keine Vorhersage/.test(t) && /± 3 Jahre/.test(t) && /19 von 20/.test(t) && /Verlauf ist verlässlicher/.test(t) && !/vorläufig/i.test(t); }));
    gleich('Zeile „Wie gerechnet“ ohne ± (steht bei Sicherheit)', await page.$eval('#v-gewicht .al-l > li > [data-g="alwie"]', e => e.innerText.trim()), 'Wie gerechnet');
    await page.click('#al-close'); await page.waitForTimeout(300);
    /* Server: track-heute mit track_alter, track-koerper mit Schritten */
    await page.evaluate(() => { window.TrackHuelle.info({ app: '3.9', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); });
    await page.evaluate(() => window.TrackHuelle.hochladen()); await page.waitForTimeout(400);
    const docs = await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && { h: JSON.parse(m.docs['track-heute']), k: JSON.parse(m.docs['track-koerper']) }; });
    p.ok('Server: track-heute.track_alter mit sieben Teilen und Nullpunkt, Sicherheit und Alterungsrate', !!docs && docs.h.track_alter && docs.h.track_alter.teile.length === 7 && docs.h.track_alter.teile.find(x => x.teil === 'Schritte').null_bei === 7000 && docs.h.track_alter.sicherheit === 'hoch' && Math.abs(docs.h.track_alter.alterungsrate - 1) <= 0.1 && !('vorlaeufig_tage_von_60' in docs.h.track_alter), JSON.stringify(docs && docs.h.track_alter));
    const zl = docs && docs.k.tage.find(x => x[0] === TK);
    gleich('Server: track-koerper hat Schritte und Ring-Minuten samt Gym, wie Health', zl && zl.slice(18, 20), [9000, 90]);   // feste Plätze 18 und 19 (bis v297 von hinten gezählt; seit v298 hängt nacht_ruhepuls dahinter, die alten Spalten bleiben an ihrem Platz)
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
  /* v347: Fortschritt zeigt den Abstand zum echten Alter (bis v346 das Tempo); die Zahl ändert sich nur sonntags um 12 Uhr (v357) und ist dieselbe wie unter Gesundheit */
  {
    const t = tage(i => i < 20 ? { sc: 3000, rp: 70 } : {}), wert = async uhr => { const { browser, page, fehler } = await oeffnen({ uhr, skript: huelle, daten: daten(t, { geb: '2001-03-15', sex: 'm' }) });
      await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="fort"]'); await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const b = document.querySelector('#v-training [data-t="feb"][data-v="al"]'); return b ? { n: b.querySelector('span').textContent, z: b.querySelector('b').firstChild.textContent.trim() } : null; });
      await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await page.waitForTimeout(150); const g = await page.$eval('#v-gewicht .al-d', e => e.textContent);
      await browser.close(); return Object.assign({ fehler, g }, r); };
    const [mi, so, mo] = await Promise.all([new Date(2026, 11, 9, 20, 0), new Date(2026, 11, 13, 11, 50), new Date(2026, 11, 13, 12, 10)].map(wert));
    gleich('Fortschritt: Zeile heißt „StrideAge“', mi.n, 'StrideAge');
    p.ok('… Wert in Jahren, dieselbe Zahl wie unter Gesundheit → Alter', /^−\d,\d J$/.test(mi.z) && mi.g === mi.z.replace('−', '').replace(' J', '') + ' Jahre jünger', mi.z + ' / ' + mi.g);
    gleich('… Mittwoch und Sonntag vor 12 Uhr: dieselbe Zahl', [so.z, so.g], [mi.z, mi.g]);
    p.ok('… Sonntag nach 12 Uhr: die neue Woche zählt (Zahl anders, weil die schlechten Tage weiterlaufen)', mo.z !== so.z && mo.g !== so.g, mi.z + ' / ' + so.z + ' / ' + mo.z);
    gleich('keine Fehler', [].concat(mi.fehler, so.fehler, mo.fehler), []);
  }
  /* v347: seit 43 Tagen mit der Uhr: „vorläufig“; älter als das echte Alter: rote Balken nach links */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: UHR, skript: huelle, daten: daten((() => { const t = tage(i => i >= 47 ? { rp: null, na: null, nb: null, sl: null, ex: null, sc: null } : { rp: 80, sc: 3000, ex: 5 }); for (const d in t.vo) t.vo[d] = 30; t.log = {}; t.meta = {}; return t; })(), { geb: '2001-03-15', sex: 'm' }) });
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await page.waitForTimeout(200);
    const r = await page.evaluate(() => ({ vor: document.querySelector('#v-gewicht .al-si').innerText.replace(/\s+/g, ' ').replace(/(\d)von/g, '$1 von').replace(/ Neu .*/, '') + ' | ' + document.querySelector('#v-gewicht .al-rt').innerText.replace(/\s+/g, ' '), alt: /älter$/.test(document.querySelector('#v-gewicht .al-d').textContent), li: [...document.querySelectorAll('#v-gewicht [data-g="alteil"]')].filter(b => ['vo', 'rp', 'sc', 'ex'].includes(b.dataset.v)).every(b => parseFloat(b.querySelector('.alb em').style.left) < 50 && !b.querySelector('.alb i').className && /^rgb\((255, 69, 58|255, 214, 10)\)$/.test(getComputedStyle(b.querySelector('b')).color)), kraft: document.querySelector('#v-gewicht [data-v="kr"] small').textContent, fehlt: /Fehlt noch/.test(document.querySelector('#v-gewicht').innerText) }));
    gleich('42 Tage bis zum letzten Samstag: Sicherheit nur gut, Rate noch nicht (fünf Sonntage da, zehn nötig); schlechte Werte links; Kraft 0 min', [r, fehler], [{ vor: 'Sicherheit: gut ± 3 Jahre 42 von 60 Tage mit der Uhr 42 von 60 Nächte 4 von 4 VO2max-Werte | Alterungsrate noch 5 Wochen', alt: true, li: true, kraft: '0 min/Woche', fehlt: false }, []]); await browser.close();
  }

  /* Großer Umbau (25.12., „immer so, wie es gerade ist: rot, gelb, grün oder Signatur“): Satz unter der Zahl, StrideAge im Verlauf, Zeile im Fortschritt und ihre Zahl tragen die Farbe der Stufe. Rot ab 3 Jahre älter, gelb älter,
     grün ab dem echten Alter, Signatur (Verlauf) ab 3 Jahre jünger; gelesen wird die Zahl, die dasteht. Ist er älter, steht StrideAge im Verlauf oben, sonst unten */
  {
    const ALLES = { rot: 'rgb(255, 69, 58)', gelb: 'rgb(255, 214, 10)', gruen: 'rgb(48, 209, 88)', signatur: 'rgba(0, 0, 0, 0)' }, soll = j => j >= 3 ? 'rot' : j > 0 ? 'gelb' : j > -3 ? 'gruen' : 'signatur', funde = [], stufen = new Set();
    for (const [vo, rp, sc, ex] of [[50, 55, 9000, 30], [39, 62, 7000, 20], [36, 64, 6000, 10], [42, 62, 8000, 20], [40, 60, 8500, 25], [30, 80, 3000, 5]]) {
      const t = tage(() => ({ rp, sc, ex })); for (const d in t.vo) t.vo[d] = vo; if (ex < 30) { t.log = {}; t.meta = {}; }
      const { browser, page, fehler } = await oeffnen({ uhr: UHR, skript: huelle, daten: daten(t, { geb: '2001-03-15', sex: 'm' }) }), farbe = sel => page.$eval(sel, e => { const c = getComputedStyle(e); return c.color + (/gradient/.test(c.backgroundImage) ? '*' : ''); });
      await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await page.waitForTimeout(200);
      const satz = await page.$eval('#v-gewicht .al-d', e => e.textContent), m = /^(\d+,\d) Jahre (älter|jünger)$/.exec(satz), j = m ? parseFloat(m[1].replace(',', '.')) * (m[2] === 'älter' ? 1 : -1) : 0, s = soll(j), f1 = await farbe('#v-gewicht .al-d'); stufen.add(s); if (process.env.ZEIG) console.log(satz, s);
      /* im Verlauf: Beschriftung „StrideAge“ in der Farbe der Stufe (Signatur: helles Indigo) und auf der richtigen Seite der grauen Linie */
      const vl = await page.evaluate(() => { const t = [...document.querySelectorAll('#v-gewicht .w-graph text.al-n')], a = t.find(e => e.textContent === 'StrideAge'), b = t.find(e => e.textContent === 'dein Alter'); return [getComputedStyle(a).fill, a.getBoundingClientRect().top < b.getBoundingClientRect().top]; }), vok = vl[0] === (s === 'signatur' ? 'rgb(129, 140, 248)' : ALLES[s]) && vl[1] === j > 0;
      await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="fort"]'); await page.waitForTimeout(200); const f2 = await farbe('#v-training .f-z[data-v="al"] .f-al');
      const erw = ALLES[s] + (s === 'signatur' ? '*' : ''); if (f1 !== erw || f2 !== erw || !vok || fehler.length) funde.push([satz, s, f1, f2, vl, fehler.join()].join(' / ')); await browser.close(); }
    gleich('StrideAge in den Farben der Stufe (alle vier gesehen), auch im Verlauf', [funde, [...stufen].sort()], [[], ['gelb', 'gruen', 'rot', 'signatur']]);
  }

  /* Jenseits der Grenze: Der Rat nennt die größte Baustelle und sagt, ab wann es zählt (bis v347 schwieg er dort). VO2max 19 bei Median 33,4 (45 Jahre): Grenze 20,4; 950 Schritte: von 2.000 auf 3.000 HR 1 → 0,906 → 0,49; 0 auf 30 min Training HR 1 → 0,92 → 0,42.
     Zu langer Schlaf: eigene Grenze, Rat „weniger“ */
  {
    const seite = async (t, E) => { const o = await oeffnen({ uhr: UHR, skript: huelle, daten: daten(t, E) }); await bereich(o.page, 'gewicht'); await o.page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await o.page.waitForTimeout(150); return o; };
    { const t = tage(() => ({ sc: 950, ex: 0, rp: 64 })); for (const d in t.vo) t.vo[d] = 19; const o = await seite(t, { geb: '1981-10-01', sex: 'm' }); await o.page.click('#v-gewicht .alq [data-v="vo"]'); await o.page.waitForTimeout(150);
      gleich('weit unter der Grenze: Schritte, mit der Schwelle', [await o.page.$eval('#v-gewicht .al-he', e => e.innerText.replace(/\s+/g, ' ')), (await o.page.$eval('#al-body .al-q', e => e.innerText)).replace(/^.*älter \([^)]*\)\. /, '')], ['Am meisten bringt gerade: Schritte. Bis 2.000 am Tag ändert sich nichts, danach machen dich 1.000 mehr am Tag rund 0,5 Jahre jünger.', 'Bis 20,5 ml/kg/min ändert sich nichts, danach macht dich 1 Punkt mehr rund 0,3 Jahre jünger.']); gleich('keine Fehler', o.fehler, []); await o.browser.close(); }
    { const t = tage(i => ({ sl: 580, nb: new Date(2026, 11, 10 - i, 0).getTime() + 8.7 * 36e5 })), o = await seite(t, { geb: '1990-06-15', sex: 'm' }); await o.page.click('#v-gewicht .alq [data-v="sl"]'); await o.page.waitForTimeout(150);
      const r = await o.page.evaluate(() => { const b = document.querySelector('#v-gewicht .alq [data-v="sl"] .alb'), u = b.querySelector('u').style, x = parseFloat(b.querySelector('em').style.left); return [x >= parseFloat(u.left) && x <= parseFloat(u.left) + parseFloat(u.width), document.querySelector('#al-body .al-q').innerText]; });
      gleich('zu langer Schlaf (9:40): Punkt auf der Bahn, passender Satz', r, [true, 'Zählt 0 von 6:30 bis 8:30 Std. Höchstens 0,9 Jahre älter (10:00 Std). 30 min weniger machen dich rund 0,3 Jahre jünger.']); gleich('keine Fehler', o.fehler, []); await o.browser.close(); }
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
    { const t = tage(i => Object.assign({ rp: i % 20 < 11 ? 65 : 64, sc: 7000, ex: 22, sl: 390 }, i >= 5 ? { na: null, nb: null } : {})); t.vo = {}; t.log = {}; t.meta = {}; o = await auf(t, { geb: '1990-06-15', sex: 'm', weg: { kraft: 1 } }); }   // ohne VO2max, Gym ausgeschaltet: nur die vier Teile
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

  /* Die App ist sonntags um 12 Uhr offen: Die Seite zeigt die neue Woche von selbst, ohne Tippen. Schlechte letzte 20 Tage, damit sich die Zahl ändert. Gegenfall: 11:57 bis 11:59 bleibt alles */
  { const t = tage(i => i < 20 ? { sc: 3000, rp: 70 } : {}); for (let i = 1; i <= 3; i++) { const dt = new Date(2026, 11, 10 + i, 12), b = dt.getTime() - 12 * 36e5; t.kp[keyOf(dt)] = Object.assign({}, t.kp[TK], { na: b - 36e5, nb: b + 6 * 36e5 }); }
    const x = await oeffnen({ uhr: new Date(2026, 11, 13, 11, 57), skript: huelle, daten: daten(t, { geb: '2001-03-15', sex: 'm' }) }); await bereich(x.page, 'gewicht'); await x.page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await x.page.waitForTimeout(150);
    const lies = () => x.page.evaluate(() => [document.querySelector('#v-gewicht .hero .num').textContent, document.querySelector('#v-gewicht .al-so').innerText.replace(/\s+/g, ' ').replace(/^.*12 Uhr /, '')]);
    const a = await lies(); await x.page.clock.runFor(9e4); const b = await lies(); await x.page.clock.runFor(15e4); const c = await lies();
    gleich('Sonntag 11:57 bis 11:59 unverändert, „heute“', [b, a[1]], [a, 'heute']); p.ok('… nach 12 Uhr steht ohne Tippen die neue Zahl da, „in 7 Tagen“', c[0] !== a[0] && c[1] === 'in 7 Tagen', JSON.stringify([a, c])); gleich('… ohne Fehler', x.fehler, []); await x.browser.close(); }

  /* Seit v357 ohne Kugel: Die Seite steht still, nichts zeichnet im Hintergrund weiter (Akku). Bilder in einer halben Sekunde */
  { const x = await oeffnen({ uhr: UHR, bewegung: true, daten: daten(tage(), { geb: '2001-03-15', sex: 'm' }), skript: () => { window.__raf = 0; const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { window.__raf++; return r(f); }; } });
    await bereich(x.page, 'gewicht'); await x.page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await x.page.waitForTimeout(900); const n = await x.page.evaluate(async () => { const a = window.__raf; await new Promise(r => setTimeout(r, 500)); return window.__raf - a; });
    p.ok('die Seite Alter steht still, wenn nichts passiert', n <= 4, n); x.fehler.forEach(f => p.ok(f, false)); await x.browser.close(); }

  /* Blick nach vorn (v357, sein Wort 29.12.: „es muss halt für jeden passen“): Leute von 18 bis 95, jünger, älter, sich nähernd; bei 390 und 320 px. Abschnitte sind die nächsten drei runden Alter in
     Fünferschritten, der erste mindestens 2,6 Jahre voraus. Nichts überlappt, nichts ragt hinaus. Nach vorn bleibt der Abstand (v358; bis v357 lief er mit der Rate weiter, das traf
     in der Simulation schlechter): Zahl = Abschnitt + Abstand, mit und ohne Rate */
  {
    const leute = { 'jung und fit, 26': [2000, 'm', 44, 50, 58, 9000, 440], 'Mitte 41': [1985, 'w', 30, 30, 66, 7500, 440], 'wird älter, 58': [1968, 'm', 30, 24, 78, 3500, 440], 'gerade 18': [2008, 'm', 45, 45, 60, 8000, 100], '95': [1931, 'w', 18, 18, 70, 2500, 440], 'wird jünger, 34': [1992, 'm', 28, 45, 75, 6000, 440], 'zwei Wochen Uhr, 29': [1997, 'w', 33, 34, 64, 8000, 40] };
    const bau = ([jahr, sex, vo0, vo1, rp, sc, n]) => { const kp = {}, vo = {}, log = {}, meta = {}; for (let i = 0; i < n; i++) { const dt = new Date(2026, 11, 10 - i, 12), d = keyOf(dt), b = dt.getTime() - 12 * 36e5; kp[d] = { rp: rp + Math.round(2 * Math.sin(i)), sc, ex: 60, sl: 430, na: b - 36e5, nb: b + 6.3 * 36e5 };
      if (i % 6 === 0) vo[d] = Math.round((vo1 + (vo0 - vo1) * i / n + Math.sin(i) * 0.5) * 10) / 10; if (dt.getDay() === 1) { log[d] = { x1: [[80, 8]] }; meta[d] = { dur: 3600 }; } } return daten({ kp, vo, log, meta }, { geb: jahr + '-08-01', sex }); };
    const funde = [], raten = {}; await Promise.all(Object.keys(leute).map(async name => { for (const breite of [390, 320]) {
      const x = await oeffnen({ uhr: UHR, skript: huelle, daten: bau(leute[name]), breite }); await bereich(x.page, 'gewicht'); await x.page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await x.page.waitForTimeout(250);
      const q = await x.page.evaluate(() => { const k = document.querySelector('#v-gewicht .w-graph'); if (!k) return null; const kb = k.getBoundingClientRect(), t = [...k.querySelectorAll('text')].map(e => [e.textContent, e.getBoundingClientRect()]), o = []; t.forEach((a, i) => t.slice(i + 1).forEach(b => { if (a[1].left < b[1].right - 1 && b[1].left < a[1].right - 1 && a[1].top < b[1].bottom - 3 && b[1].top < a[1].bottom - 3) o.push(a[0] + ' × ' + b[0]); }));
        const z = s => +s.replace(',', '.').replace('−', '-'), pts = JSON.parse(k.querySelector('svg').dataset.pts), kopf = document.querySelector('#v-gewicht .hero').innerText, rt = document.querySelector('#v-gewicht .al-rt').innerText;
        return { o, raus: t.filter(a => a[1].left < kb.left || a[1].right > kb.right - 1 || a[1].top < kb.top || a[1].bottom > kb.bottom).map(a => a[0]), breit: document.documentElement.scrollWidth > innerWidth, vor: pts.slice(-3).map(a => a[2].match(/mit (\d+) · StrideAge ([\d,]+)/).slice(1).map(z)), alter: z(pts[pts.length - 4][2].match(/Alter ([\d,]+)$/)[1]), jahre: z(kopf.match(/(\d+,\d) Jahre/)[1]) * (/älter/.test(kopf) ? 1 : -1), rate: (m => m ? z(m[1]) : null)(rt.match(/(−?\d,\d)x/)), satz: /wenn der Abstand bleibt/.test(k.textContent) }; });
      if (!q) { funde.push(name + ': kein Verlauf'); await x.browser.close(); continue; }
      raten[name] = q.rate; const s0 = q.vor[0][0], ab = q.vor.map(v => Math.round((v[1] - v[0]) * 10) / 10), soll = (s0 % 5 === 0 && s0 - q.alter >= 2.55 && s0 - q.alter < 7.65 && q.vor[1][0] === s0 + 5 && q.vor[2][0] === s0 + 10);
      const richtig = ab.every(v => Math.abs(v - q.jahre) < 0.16);
      if (q.o.length || q.raus.length || q.breit || !soll || !richtig || !q.satz || x.fehler.length) funde.push(name + ' ' + breite + ': ' + JSON.stringify([q, ab, x.fehler])); await x.browser.close(); } }));
    gleich('Blick nach vorn: sieben Leute, 390 und 320 px, Abschnitte, Zahlen und Beschriftung stimmen', funde, []);
    p.ok('… dabei waren Rate unter 1, über 1, schon nach 100 Tagen eine und noch keine', raten['wird jünger, 34'] < 0.7 && raten['wird älter, 58'] > 1.3 && raten['gerade 18'] !== null && raten['zwei Wochen Uhr, 29'] === null, JSON.stringify(raten));
  }
  p.ende();
});
