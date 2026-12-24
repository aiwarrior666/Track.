// Zweite, unabhängig geschriebene Rechnung des Stresswerts (v342), nach PLAN-BELASTUNG.md, „Stress: große Analyse und Fassung zum Bauen“, nicht nach dem Code der App:
// überall direkte Summen statt fortlaufender Werte. tests/nachrechnen.js (Teil stressref) vergleicht beide an erfundenen Tagen. Keine eigene Reihe.
const MIN = 6e4, VIERTEL = 15 * MIN, klemm = (v, a, b) => v < a ? a : v > b ? b : v, mittel = l => l.reduce((a, x) => a + x, 0) / l.length, sort = l => l.slice().sort((a, b) => a - b);
const median = l => { const s = sort(l), n = s.length; return n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2; }, anteil = (l, p) => sort(l)[Math.floor(p * (l.length - 1))];
/* m Messungen { hr, hv, hz, st } je [ms, Wert]; b { ruhe, max, nz, nv, vo }; z { tr, schlaf } je [[von, bis]] → [{ t, x, n }] */
function roh(m, b, z) {
  const frei = t => z.tr.every(w => t < w[0] || t > w[1]), schlaeft = t => z.schlaf.some(w => t >= w[0] && t < w[1]), halb = (b.max - b.ruhe) / 2;
  const schritteJeMin = t => { const l = (m.st || []).filter(q => q[0] <= t && q[0] > t - 10 * MIN).map(q => q[1]); return l.length ? Math.min(200, Math.max(Math.max(...l), l.reduce((a, x) => a + x, 0) / 2) / 10) : 0; };
  const puls = m.hr.filter(q => frei(q[0])).map(q => ({ t: q[0], p: (q[1] - b.ruhe) / halb - (schlaeft(q[0]) ? 0 : 2 * 0.07 * schritteJeMin(q[0]) / ((b.vo || 45) - 3.5)) }));
  const rm = b.nz ? (m.hz || []).filter(q => frei(q[0]) && q[1] > 0) : [], sd = b.nv ? (m.hv || []).filter(q => frei(q[0]) && q[1] > 0 && !rm.some(r => Math.abs(r[0] - q[0]) <= 60 * MIN)) : [];
  const hrv = rm.map(q => ({ t: q[0], h: klemm(Math.log10(b.nz / q[1]), -1, 1.2) })).concat(sd.map(q => ({ t: q[0], h: klemm(1.7 * Math.log10(b.nv / q[1]), -1, 1.2) })));
  /* Geglättet nach Zeit: Jede Messung steht für die Zeit seit der davor; diese Zeit zählt nach 5 Minuten halb. Gewicht = 2^(−Alter) − 2^(−Alter der davor), die erste Messung für alles davor */
  const rest = (t, u) => Math.pow(2, -(t - u) / (5 * MIN)), glatt = (l, k, t) => { const w = l.filter(q => q.t <= t).sort((a, b) => a.t - b.t); return w.length ? w.reduce((a, q, i) => a + q[k] * (rest(t, q.t) - (i ? rest(t, w[i - 1].t) : 0)), 0) : null; };
  return puls.map(q => { const vor = hrv.filter(h => h.t <= q.t); let g = 0; if (vor.length) { const alt = (q.t - Math.max(...vor.map(h => h.t))) / MIN; g = alt <= 15 ? 1 / 3 : alt >= 60 ? 0 : (60 - alt) / 45 / 3; }
    /* HRV: ihr Stand bei ihrer jüngsten Messung, danach nur weniger Gewicht */
    return { t: q.t, n: schlaeft(q.t), x: (1 - g) * glatt(puls, 'p', q.t) + (g ? g * glatt(hrv, 'h', Math.max(...vor.map(h => h.t))) : 0) }; });
}
/* Der gewöhnliche wache Zustand (Median, b) liegt seit v349 auf 35 statt 50 */
const skala = ([a, b, c]) => x => klemm(x < b ? 35 * (x - a) / (b - a) : 35 + 65 * (x - b) / (c - b), 0, 100);
/* Rohwert × 100 je Viertelstunde ab m0 */
const viertel = (l, m0) => { const o = []; for (let k = 0; k < 100; k++) { const q = l.filter(y => y.t >= m0 + k * VIERTEL && y.t < m0 + (k + 1) * VIERTEL); o.push(q.length ? Math.round(mittel(q.map(y => y.x)) * 100) : null); } while (o.length && o[o.length - 1] === null) o.pop(); return o; };
/* → { sz: [Ø, Ø wach, Ø im Schlaf, höchster, niedrigster], sm: Minuten je Stufe }; jede Viertelstunde zählt so lang, wie sie außerhalb des Trainings lag */
function tag(l, karte, tr) {
  const v = l.map(y => ({ t: y.t, n: y.n, v: Math.round(karte(y.x)) })), je = {}; v.forEach(y => { const k = Math.floor(y.t / VIERTEL); (je[k] = je[k] || []).push(y); });
  v.forEach(y => { const k = Math.floor(y.t / VIERTEL), a = k * VIERTEL, weg = tr.reduce((s, w) => s + Math.max(0, Math.min(w[1], a + VIERTEL) - Math.max(w[0], a)), 0); y.g = Math.max(MIN, VIERTEL - weg) / je[k].length; });
  const avg = q => { const g = q.reduce((s, y) => s + y.g, 0); return g ? Math.round(q.reduce((s, y) => s + y.v * y.g, 0) / g) : null; }, zeit = f => Math.round(v.filter(f).reduce((s, y) => s + y.g, 0) / MIN);
  return { sz: [avg(v), avg(v.filter(y => !y.n)), avg(v.filter(y => y.n)), Math.max(...v.map(y => y.v)), Math.min(...v.map(y => y.v))], sm: [zeit(y => y.v < 34), zeit(y => y.v >= 34 && y.v < 67), zeit(y => y.v >= 67)], letzte: v[v.length - 1].v };
}
/* Drei Punkte der Skala aus Tagen [{ sx, m0, schlaf }], alle mit mehr als 7 Nächten und Tagen: unten je Nacht die ruhigste Viertelstunde, davon der 20-%-Punkt; Mitte der Median aller wachen;
   oben je Tag der 98-%-Punkt der wachen, davon der 80-%-Punkt */
function punkte(tage) {
  const je = tage.map(d => { const s = [], w = []; d.sx.forEach((x, k) => { if (x === null) return; const t = d.m0 + (k + 0.5) * VIERTEL; (d.schlaf.some(q => t >= q[0] && t < q[1]) ? s : w).push(x / 100); }); return { s, w }; });
  const a = anteil(je.map(d => sort(d.s)[0]), 0.2), b = Math.max(a + 0.2, median([].concat(...je.map(d => d.w)))); return [a, b, Math.max(b + 0.15, anteil(je.map(d => anteil(d.w, 0.98)), 0.8))];
}
module.exports = { roh, skala, viertel, tag, punkte, median, anteil, mittel };
