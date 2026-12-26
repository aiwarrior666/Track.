// Track.-Alter (v265): Rechnung aus Studienwerten (aus index.html gelesen und ohne Seite geprüft) und die Ansicht unter Gesundheit → Alter mit Blatt, Einstellungen, Server.
// Die Uhr steht fest: Donnerstag, 10.12.2026, 20 Uhr.
const { oeffnen, bereich, gespeichert, pruefer, lauf, einstellungen } = require('./lib');

const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const UHR = new Date(2026, 11, 10, 20, 0), TK = '2026-12-10';
const pad = n => String(n).padStart(2, '0'), keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }, addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayNum = k => { const p = k.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 86400000; }, isKey = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k);

/* 200 Tage gleichbleibend: Ruhepuls 55, 9.000 Schritte, 30 Ring-Minuten (an Gym-Tagen 90, der Ring zählt das Gym mit), 6:50 h Schlaf um 23:00–6:00 (jede Nacht gleich), VO2max 50 jede Woche, Gym Mo und Do je 60 min */
function tage(f) {
  const kp = {}, vo = {}, log = {}, meta = {};
  for (let i = 0; i < 200; i++) { const dt = new Date(2026, 11, 10 - i, 12), d = keyOf(dt), b = dt.getTime() - 12 * 36e5;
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
    const st = ['nNick', 'slDazu', 'slVoll', 'kDauer', 'clamp', 'schnitt', 'erMed'].map(n => (new RegExp('^const ' + n + ' = .*$', 'm').exec(src) || [''])[0]).join('\n') + '\n' + src.slice(src.indexOf('/* ---------- Gesundheit: Track.-Alter'), src.indexOf('/* Ansicht „Alter“'));
    const mk = (E, t) => new Function('E', 'T', 'K', 'kDay', 'svGymTage', 'isKey', 'keyOf', 'addDays', 'parseKey', 'dayNum', 'slMin', 'const istAn = k => !(E.weg && E.weg[k]); const todayKey = () => "' + TK + '", NAM = {}, kg = String, slHM = String;' + st + '; return { alRechne, alWerte, alVerlauf, alStand, alWoche, alRhythmus, AL_TEILE, AL_NORM, AL_G, AL_SP };')(
      E, { kp: t.kp, vo: t.vo }, { log: t.log, meta: t.meta, uhr: {} }, d => Object.keys(t.log[d] || {}), () => Object.keys(t.log).sort(), isKey, keyOf, addDays, parseKey, dayNum,
      x => { const ph = ['pr', 'pk', 'pt'].every(k => typeof x[k] === 'number') ? x.pr + x.pk + x.pt : 0; return Math.round(ph || x.sl || (x.nb - x.na) / 6e4); });   // slMin wie in der App (seit dem Audit 21.12. rechnet das Alter mit dem Hauptschlaf)
    const r = mk({ geb: '2001-03-15', sex: 'm' }, tage()), q = k => r.AL_TEILE.find(x => x.k === k), a25 = { j: 25, sex: 'm' };
    /* v347: Rechnung neu (PLAN-BELASTUNG.md, „Alter“). Sollwerte von Hand, nicht aus dem Code. Zuerst Apples Tabelle: Mediane nach Alter und Geschlecht, Apples eigenes Beispiel (Frau 30: VO2max 38 → −2,9; Ruhepuls-Median 67,5) */
    const m = (j, sex) => ({ j, sex: sex || 'm' }), j = (k, x, a) => q(k).j(x, a || m(30));
    [[20, 39.4, 29.7], [30, 37.0, 28.6], [40, 34.7, 27.6], [50, 32.3, 26.6], [60, 29.9, 25.6], [70, 27.5, 24.6]].forEach(([a, mm, w]) => { nah('VO2max-Median der Uhr, Mann ' + a, q('vo').nul(m(a)), mm, 0.1); nah('… Frau ' + a, q('vo').nul(m(a, 'w')), w, 0.1); });
    [[30, 64.1, 67.5], [60, 61.8, 63.8], [70, 58.5, 62.3]].forEach(([a, mm, w]) => { nah('Ruhepuls-Median der Uhr, Mann ' + a, q('rp').nul(m(a)), mm, 0.1); nah('… Frau ' + a, q('rp').nul(m(a, 'w')), w, 0.15); });
    nah('Apples Beispiel: Frau 30, VO2max 38 → −2,9 Jahre', j('vo', 38, m(30, 'w')), -2.9, 0.05);
    nah('VO2max: Apples Grenze 13 darüber → −4', j('vo', 37.06 + 13, m(30)), -4, 0.02); nah('… weiter zählt nichts', j('vo', 70), -4, 1e-9); nah('… 13 darunter → +4', j('vo', 20), 4, 1e-9);
    nah('Ruhepuls: 10 Schläge über dem Median = 10 · ln 1,09 = 0,86', j('rp', 74.1), 0.8618, 0.005); nah('… unter 45 zählt nichts mehr, dort beginnt die Kurve der Studie (v353)', j('rp', 38), j('rp', 45), 1e-9); nah('… 46 aber noch', j('rp', 46) - j('rp', 45), 0.0862, 0.001);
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
    /* Von Hand (v353): VO2max 50 gegen 38,08 → −3,668; Ruhepuls 55 gegen 64,1 · ¾ → −0,588; Schritte 9.000 (1 − 0,1455 · ⅔ = 0,9030) · halb → −0,510; Ausdauer 210 min → 0; Gym 120 min → 0; Schlaf 6:50 → 0;
       Rhythmus 0 → −1,3257 · ¾ = −0,994 */
    nah('Summe von Hand', a.jahre, -3.668 - 0.588 - 0.510 - 0.994, 0.02);
    gleich('Gewichte (v353): VO2max voll; Ruhepuls, Kraft, Rhythmus drei Viertel; Schritte, Ausdauer, Schlafdauer halb', r.AL_G, { vo: 1, rp: 0.75, sc: 0.5, ex: 0.5, kr: 0.75, sl: 0.5, ry: 0.75 });
    nah('Ruhepuls zählt neben VO2max zu drei Vierteln', an('rp').j, q('rp').j(55, m(a.echt)) * 0.75, 1e-9);
    /* v353: Der Ring der Uhr zählt das Gym mit, die 150 Minuten gelten aber für Ausdauer. Je Tag Ring minus Gym, nie unter 0; ohne Gym-Bereich nichts abziehen. 60 Tage bis Do 10.12.: 17 Gym-Tage (Mo, Do) */
    { const ex = (f, E) => mk(Object.assign({ geb: '2001-03-15', sex: 'm' }, E), tage(f)).alRechne(TK).teile.find(x => x.k === 'ex'), mo = i => [1, 4].includes(new Date(2026, 11, 10 - i, 12).getDay()), g = Array.from({ length: 60 }, (_, i) => mo(i)).filter(Boolean).length;
      nah('Ausdauer: Gym-Tage Ring 90 − Gym 60 = 30, sonst 30 → 210 je Woche', ex().x, 210, 1e-9); { const n = ex(i => ({ ex: mo(i) ? 60 : 0 })); nah('… nur Gym: 0 Minuten Ausdauer', n.x, 0, 1e-9); nah('… macht 0,5 · 2,9437 = +1,47 älter (bis v352 zählte das Gym als Ausdauer: 0)', n.j, 1.4719, 0.001); }
      nah('… Ring kleiner als das Gym (Uhr abgelegt): der Tag zählt 0, nie abgezogen', ex(i => ({ ex: mo(i) ? 20 : 30 })).x, 30 * (60 - g) / 60 * 7, 1e-6); nah('… Gym ausgeschaltet: nichts abziehen', ex(i => ({ ex: mo(i) ? 60 : 0 }), { weg: { kraft: 1 } }).x, 60 * g / 60 * 7, 1e-6);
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
    /* neu jeden Montag: Donnerstag, 10.12. → Stand vom Sonntag, 6.12.; Verlauf nur Sonntage, ohne Wochen, in denen ein Teil noch fehlte (VO2max erst seit 30 Tagen) */
    gleich('Stand der letzten vollen Woche', r.alWoche(), '2026-12-06'); nah('… das Alter ist das vom Sonntag', r.alStand().alter, r.alRechne('2026-12-06').alter, 1e-9);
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
    const z = await page.$eval('#v-gewicht .al', e => e.innerText.replace(/\s+/g, ' '));
    p.ok('Ring mit Zahl, „Biologisches Alter“ und „Jahre jünger“', /\d+,\d Biologisches Alter \d+,\d Jahre (jünger|älter)/i.test(z), z);
    gleich('Ring: Canvas da', await page.$$eval('#v-gewicht .al canvas', l => l.length), 1);
    gleich('kein Tempo mehr, dafür der Verlauf in Jahren mit Ablesen', await page.evaluate(() => [/Tempo/.test(document.querySelector('#v-gewicht').innerText), document.querySelectorAll('#v-gewicht .w-graph svg.scrub').length, JSON.parse(document.querySelector('#v-gewicht .w-graph svg.scrub').dataset.pts).length]), [false, 1, 27]);   // 26 Wochen zurück und die letzte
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
      gleich('Blatt jedes Teils: Nullpunkt, Grenzen und was mehr bringt', l, { vo: 'Zählt 0 bei 38,1 ml/kg/min. Höchstens 4,0 Jahre jünger (51,1 ml/kg/min), höchstens 4,0 Jahre älter (25,1 ml/kg/min). 1 Punkt mehr macht dich rund 0,3 Jahre jünger.', rp: 'Zählt 0 bei 64 /min. Höchstens 1,2 Jahre jünger (45 /min), höchstens 2,3 Jahre älter (100 /min). 2 Schläge weniger machen dich rund 0,1 Jahre jünger.',
        sc: 'Zählt 0 bei 7.000 am Tag. Höchstens 0,8 Jahre jünger (10.000 am Tag), höchstens 3,2 Jahre älter (2.000 am Tag). 1.000 mehr am Tag machen dich rund 0,3 Jahre jünger.', ex: 'Zählt 0 ab 150 min/Woche. Höchstens 1,5 Jahre älter (0 min/Woche).', kr: 'Zählt 0 ab 40 min/Woche. Höchstens 1,2 Jahre älter (0 min/Woche).',
        sl: 'Zählt 0 von 6:30 bis 8:30 Std. Höchstens 0,4 Jahre älter (5:00 Std).', ry: 'Zählt 0 bei ± 60 min. Höchstens 1,0 Jahre jünger (± 20 min), höchstens 3,0 Jahre älter (± 180 min).' }); await satz('sc'); }
    p.ok('Blatt: zählt halb', await page.$eval('#al-body', e => e.innerText.includes('halb')));
    /* v353: Quellen richtig angegeben (am Abstract nachgelesen) und der Grund für das Gewicht */
    { const txt = async k => { await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await page.click('#v-gewicht .al-l [data-v="' + k + '"]'); await page.waitForTimeout(120); return page.$eval('#al-body', e => e.innerText); }, sc = await txt('sc'), sl = await txt('sl'), kr = await txt('kr'), ry = await txt('ry'), rp = await txt('rp');
      gleich('Quellen: Schritte aus 14 Studien und bis 10.000; Schlaf 13 % je Stunde über 7; Kraft über 120 min; Rhythmus mehr als eine Studie', [/14 Studien/.test(sc) && !/57/.test(sc) && /10\.000/.test(sc), /je Stunde mehr als 7 um 13 %/.test(sl) && !/über 9 um 13/.test(sl), /120 Minuten/.test(kr) && !/ist offen/.test(kr), /Windred/.test(ry) && !/nur eine Studie/.test(ry)], [true, true, true, true]);
      gleich('Gewicht mit Grund', [/Zählt halb, weil regelmäßige Zeiten mehr aussagen/.test(sl), /Zählt zu drei Vierteln/.test(ry), /Zählt zu drei Vierteln, weil es sich mit anderen Teilen überschneidet/.test(rp)], [true, true, true]); await txt('sc'); }
    await page.click('#al-close'); await page.waitForTimeout(300);
    p.ok('Wolke ist ein echter Knopf ohne tabindex (v282: sonst blauer Fokusrahmen am iPhone nach dem Tippen)', await page.$eval('#v-gewicht .al', e => e.tagName === 'BUTTON' && !e.hasAttribute('tabindex') && getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(e).borderTopWidth === '0px'));
    await page.click('#v-gewicht .al'); await page.waitForTimeout(250);
    p.ok('Tipp auf den Ring: „Wie gerechnet“ mit Nullpunkt, 60 Tagen und Genauigkeit', await page.evaluate(() => { const t = document.querySelector('#al-body').innerText; return document.querySelector('#al-title').textContent === 'Wie gerechnet' && /Nullpunkt/.test(t) && /60 Tage/.test(t) && /± 3 Jahre/.test(t) && /19 von 20/.test(t) && /Verlauf ist verlässlicher/.test(t) && !/vorläufig/i.test(t); }));
    gleich('Zeile „Wie gerechnet“: ± 3 J', await page.$eval('#v-gewicht .al-l > li > [data-g="alwie"] b', e => e.textContent.trim()), '± 3 J');
    await page.click('#al-close'); await page.waitForTimeout(300);
    /* Server: track-heute mit track_alter, track-koerper mit Schritten */
    await page.evaluate(() => { window.TrackHuelle.info({ app: '3.9', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 404 }); });
    await page.evaluate(() => window.TrackHuelle.hochladen()); await page.waitForTimeout(400);
    const docs = await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && { h: JSON.parse(m.docs['track-heute']), k: JSON.parse(m.docs['track-koerper']) }; });
    p.ok('Server: track-heute.track_alter mit sieben Teilen und Nullpunkt, ohne Tempo', !!docs && docs.h.track_alter && docs.h.track_alter.teile.length === 7 && docs.h.track_alter.teile.find(x => x.teil === 'Schritte').null_bei === 7000 && !('tempo' in docs.h.track_alter) && !('vorlaeufig_tage_von_60' in docs.h.track_alter), JSON.stringify(docs && docs.h.track_alter));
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
    const r = await page.evaluate(() => ({ vor: (document.querySelector('#v-gewicht').innerText.match(/vorläufig, Werte von \d+ der letzten 60 Tage/) || [''])[0], alt: /älter$/.test(document.querySelector('#v-gewicht .al-d').textContent), li: [...document.querySelectorAll('#v-gewicht [data-g="alteil"]')].filter(b => ['vo', 'rp', 'sc', 'ex'].includes(b.dataset.v)).every(b => parseFloat(b.querySelector('.alb em').style.left) < 50 && !b.querySelector('.alb i').className && /^rgb\((255, 69, 58|255, 214, 10)\)$/.test(getComputedStyle(b.querySelector('b')).color)), kraft: document.querySelector('#v-gewicht [data-v="kr"] small').textContent, fehlt: /Fehlt noch/.test(document.querySelector('#v-gewicht').innerText) }));
    gleich('43 Tage bis zum letzten Sonntag: vorläufig; schlechte Werte links; Kraft 0 min', [r, fehler], [{ vor: 'vorläufig, Werte von 43 der letzten 60 Tage', alt: true, li: true, kraft: '0 min/Woche', fehlt: false }, []]); await browser.close();
  }

  /* Großer Umbau (25.12., „immer so, wie es gerade ist: rot, gelb, grün oder Signatur“): Satz unter der Kugel, Zeile im Fortschritt und ihre Zahl tragen die Farbe der Stufe. Rot ab 3 Jahre älter, gelb älter,
     grün ab dem echten Alter, Signatur (Verlauf) ab 3 Jahre jünger; gelesen wird die Zahl, die dasteht. Die Kugel ist eine gezeichnete Fläche (canvas), keine Jahresringe */
  {
    const ALLES = { rot: 'rgb(255, 69, 58)', gelb: 'rgb(255, 214, 10)', gruen: 'rgb(48, 209, 88)', signatur: 'rgba(0, 0, 0, 0)' }, soll = j => j >= 3 ? 'rot' : j > 0 ? 'gelb' : j > -3 ? 'gruen' : 'signatur', funde = [], stufen = new Set();
    for (const [vo, rp, sc, ex] of [[50, 55, 9000, 30], [39, 62, 7000, 20], [36, 64, 6000, 10], [42, 62, 8000, 20], [40, 60, 8500, 25], [30, 80, 3000, 5]]) {
      const t = tage(() => ({ rp, sc, ex })); for (const d in t.vo) t.vo[d] = vo; if (ex < 30) { t.log = {}; t.meta = {}; }
      const { browser, page, fehler } = await oeffnen({ uhr: UHR, skript: huelle, daten: daten(t, { geb: '2001-03-15', sex: 'm' }) }), farbe = sel => page.$eval(sel, e => { const c = getComputedStyle(e); return c.color + (/gradient/.test(c.backgroundImage) ? '*' : ''); });
      await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await page.waitForTimeout(200);
      const satz = await page.$eval('#v-gewicht .al-d', e => e.textContent), m = /^(\d+,\d) Jahre (älter|jünger)$/.exec(satz), j = m ? parseFloat(m[1].replace(',', '.')) * (m[2] === 'älter' ? 1 : -1) : 0, s = soll(j), f1 = await farbe('#v-gewicht .al-d'); stufen.add(s); if (process.env.ZEIG) console.log(satz, s);
      const kugel = await page.$eval('#v-gewicht .al-cv', c => { const x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < x.length; i += 4) if (x[i] > 20) n++; return c.tagName + (n > 200 ? ' gezeichnet' : ' leer ' + n); });
      const ringe = await page.$$eval('#v-gewicht .al svg', l => l.length);
      await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="fort"]'); await page.waitForTimeout(200); const f2 = await farbe('#v-training .f-z[data-v="al"] .f-al');
      const erw = ALLES[s] + (s === 'signatur' ? '*' : ''); if (f1 !== erw || f2 !== erw || kugel !== 'CANVAS gezeichnet' || ringe || fehler.length) funde.push([satz, s, f1, f2, kugel, ringe, fehler.join()].join(' / ')); await browser.close(); }
    gleich('Alter in den Farben der Stufe (alle vier gesehen), Kugel gezeichnet', [funde, [...stufen].sort()], [[], ['gelb', 'gruen', 'rot', 'signatur']]);
  }

  /* Jenseits der Grenze: Der Rat nennt die größte Baustelle und sagt, ab wann es zählt (bis v347 schwieg er dort). VO2max 19 bei Median 33,4 (45 Jahre): Grenze 20,4; 950 Schritte: von 2.000 auf 3.000 HR 1 → 0,906 → 0,49; 0 auf 30 min Training HR 1 → 0,92 → 0,42.
     Zu langer Schlaf: eigene Grenze, Rat „weniger“ */
  {
    const seite = async (t, E) => { const o = await oeffnen({ uhr: UHR, skript: huelle, daten: daten(t, E) }); await bereich(o.page, 'gewicht'); await o.page.click('#v-gewicht [data-g="sub"][data-v="alter"]'); await o.page.waitForTimeout(150); return o; };
    { const t = tage(() => ({ sc: 950, ex: 0, rp: 64 })); for (const d in t.vo) t.vo[d] = 19; const o = await seite(t, { geb: '1981-10-01', sex: 'm' }); await o.page.click('#v-gewicht .alq [data-v="vo"]'); await o.page.waitForTimeout(150);
      gleich('weit unter der Grenze: Schritte, mit der Schwelle', [await o.page.$eval('#v-gewicht .al-he', e => e.innerText.replace(/\s+/g, ' ')), (await o.page.$eval('#al-body .al-q', e => e.innerText)).replace(/^.*älter \([^)]*\)\. /, '')], ['Am meisten bringt gerade: Schritte. Bis 2.000 am Tag ändert sich nichts, danach machen dich 1.000 mehr am Tag rund 0,5 Jahre jünger.', 'Bis 20,4 ml/kg/min ändert sich nichts, danach macht dich 1 Punkt mehr rund 0,3 Jahre jünger.']); gleich('keine Fehler', o.fehler, []); await o.browser.close(); }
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

  /* Kugel (25.12.): läuft nur, solange sie zu sehen ist. Gezählt werden die Bilder in einer halben Sekunde: sichtbar viele, unter einem Blatt und herausgescrollt fast keine */
  { const x = await oeffnen({ uhr: UHR, bewegung: true, daten: daten(tage(), { geb: '2001-03-15', sex: 'm' }), skript: () => { window.__raf = 0; const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => r(t => { window.__raf++; f(t); }); } }), q = x.page;
    await bereich(q, 'gewicht'); await q.click('#v-gewicht .subtabs [data-v="alter"]'); await q.waitForTimeout(900); const zahl = async () => { const a = await q.evaluate(() => window.__raf); await q.waitForTimeout(800); return (await q.evaluate(() => window.__raf)) - a; };
    const an = await zahl(); await q.click('#gear'); await q.waitForTimeout(700); const zu = await zahl(); await q.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await q.waitForTimeout(700); const wieder = await zahl();
    p.ok('Kugel: sichtbar läuft sie, unter den Einstellungen steht sie, danach läuft sie weiter', an > 8 && zu <= 4 && wieder > 8, JSON.stringify([an, zu, wieder])); x.fehler.forEach(f => p.ok(f, false)); await x.browser.close(); }
  p.ende();
});
