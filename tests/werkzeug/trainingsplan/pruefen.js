// Prüft den Wochenplaner an allen Wochen: jede Auswahl an Tagen × Ziel × Beine × Minuten. Eigene Prüfung der Regeln, unabhängig von woche.js.
const { woche } = require('./woche.js'), T = 'Mo Di Mi Do Fr Sa So'.split(' ');
let n = 0, ganz = 0, hin = 0, fehl = 0, bruch = [], ohne = {}, zeit = Date.now(), doppelt = 0;
const std = (a, b) => ((b.d - a.d + 7) % 7) * 24;
for (let m = 1; m < 128; m++) for (const ziel of 'mbl') for (const beine of ['weniger', 'normal', 'mehr']) for (const min of [45, 60, 90]) {
  const tage = T.map((_, d) => m >> d & 1 ? min : 0); if (tage.filter(Boolean).length < 2) continue; n++;
  const r = woche({ tage, ziel, beine }); if (r.fehler) { fehl++; const k = tage.map((q, d) => q ? T[d] : '').filter(Boolean).join(''); ohne[k] = (ohne[k] || 0) + 1; continue; }
  if (r.hinweise.length) hin++; else ganz++;
  const p = r.plan, sag = t => bruch.push(t + ' ' + JSON.stringify({ tage, ziel, beine }));
  p.forEach(a => p.forEach(b => { if (a === b) return; if (a.bein === 2 && b.hart && std(a, b) < 48) sag('bein-hart'); if (a.hart && b.bein === 2 && std(a, b) < 24) sag('hart-bein'); if (a.hart && b.hart && std(a, b) < 48) sag('hart-hart'); if (a.bein && b.bein && std(a, b) < 48) sag('bein-bein'); if (a.bein === 2 && b.lang && a.d === b.d) sag('bein-lang'); if (a.d === b.d && a.art === b.art) sag('doppelt'); }));
  tage.forEach((q, d) => { const s = p.filter(x => x.d === d); if (s.reduce((u, x) => u + x.min, 0) > q) sag('zeit'); if (s.length > 1) doppelt++; });
  if (p.some(x => x.min < 25)) sag('zu kurz');
}
console.log(n + ' Wochen geprüft in ' + ((Date.now() - zeit) / 1000).toFixed(1) + ' s: ' + ganz + ' ganz nach Wunsch, ' + hin + ' mit Hinweis, ' + fehl + ' ohne Lösung, ' + bruch.length + ' Regelbrüche');
if (fehl) console.log('ohne Lösung:', JSON.stringify(ohne)); bruch.slice(0, 5).forEach(b => console.log(b));
const zeig = e => { const r = woche(e); console.log(e.tage.join('/') + ' ' + e.ziel + ' ' + e.beine + ': ' + (r.fehler || r.plan.map(x => T[x.d] + ' ' + x.n + ' ' + x.min).join(' · ') + (r.hinweise.length ? ' | ' + r.hinweise.join(' ') : ''))); };
if (require.main === module) { zeig({ tage: [75, 0, 90, 0, 45, 90, 60], ziel: 'b', beine: 'weniger' }); zeig({ tage: [60, 60, 60, 60, 60, 0, 0], ziel: 'b', beine: 'normal' }); zeig({ tage: [60, 0, 60, 0, 60, 0, 0], ziel: 'm', beine: 'normal' }); zeig({ tage: [60, 0, 60, 60, 0, 60, 90], ziel: 'l', beine: 'normal' }); zeig({ tage: [0, 0, 0, 0, 0, 90, 90], ziel: 'b', beine: 'normal' }); zeig({ tage: [90, 90, 0, 90, 90, 90, 90], ziel: 'm', beine: 'mehr' }); }
process.exit(bruch.length || fehl ? 1 : 0);
