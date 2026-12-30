// Zweite, unabhängig geschriebene Rechnung der Belastung (v344), nach PLAN-BELASTUNG.md, „Belastung: große Analyse und Fassung zum Bauen“, nicht nach dem Code der App:
// aus einzelnen Messungen Minute für Minute statt über Stufen. tests/belastung.js vergleicht beide an erfundenen Tagen. Keine eigene Reihe.
const MIN = 6e4, STD = 60 * MIN, median = l => { const s = l.slice().sort((a, b) => a - b), n = s.length; return n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const jeMinute = (puls, m) => { const mitte = Math.floor(puls / 5) * 5 + 2.5, x = Math.min(1, Math.max(0, (mitte - m.ruhe) / (m.max - m.ruhe))), [a, b] = m.frau ? [0.86, 1.67] : [0.64, 1.92]; return { x, t: x * a * Math.exp(b * x) }; };
/* v358: Anteil, mit dem eine Minute zählt: 0 bis 5 % der Reserve unter der Grenze, 1 ab 5 % darüber, dazwischen gerade */
const rampe = (x, grenze) => x <= grenze - 0.05 ? 0 : x >= grenze + 0.05 ? 1 : (x - grenze + 0.05) * 10;
/* hr [[ms, Puls]], z { tr, schlaf } je [[von, bis]], m { ruhe, max, frau }, ring: Trainingsminuten der Uhr oder null → { tr, al } Punkte des Herzens im Training und im Alltag.
   v358: Mit ring zählen im Alltag nur so viele Minuten, wie die Uhr Trainingsminuten hat, ohne die schon im Training gezählten, die höchsten Pulse zuerst, ab 30 %; ohne ring wie bisher ab 40 % */
function herz(hr, z, m, ring = null) {
  const p = { tr: 0, al: 0 }, alltag = []; let imTr = 0;
  hr.forEach((q, i) => {
    const im = z.tr.filter(w => w[0] <= q[0] && q[0] <= w[1])[0], ende = i + 1 < hr.length ? Math.min(hr[i + 1][0], q[0] + 10 * MIN) : q[0] + MIN, r = jeMinute(q[1], m);
    if (im) { const g = rampe(r.x, 0.3), n = (Math.min(ende, Math.max(im[1], q[0] + MIN)) - q[0]) / MIN; p.tr += g * r.t * n; if (g > 0) imTr += n; return; }
    const danach = z.tr.some(w => q[0] > w[1] && q[0] - w[1] < 2 * STD), schlaeft = z.schlaf.some(w => q[0] >= w[0] && q[0] < w[1]);
    if (!danach && !schlaeft) alltag.push([r.x, r.t, (ende - q[0]) / MIN]);
  });
  if (ring == null) alltag.forEach(([x, t, n]) => { p.al += rampe(x, 0.4) * t * n; });
  else { let rest = Math.max(0, ring - imTr); alltag.sort((a, b) => b[0] - a[0]).forEach(([x, t, n]) => { const g = rampe(x, 0.3), k = g > 0 ? Math.min(rest, n) : 0; p.al += g * t * k; rest -= k; }); }
  return p;
}
/* saetze [{ kg, wdh, best }] → Punkte der Muskeln */
const muskeln = l => l.reduce((s, q) => s + (q.best > 0 && q.kg > 0 ? Math.min(8, Math.max(1, q.wdh * (q.kg / q.best) / 7.5 * 5)) : 5), 0);
const prozent = t => (1 - Math.exp(-t / 110)) * 100;
/* v358. tage: vergangene Tage, der jüngste zuerst, { t Summe, art }; erh: Erholung heute und Liste der letzten 60 Nächte, oder null → { lo, hi } oder null.
   So viel wie sonst (Median der letzten acht gleichen Trainings), bei schwacher Erholung weniger: 1,5 % je Punkt, der mehr als 15 unter dem eigenen Median liegt, höchstens 40 % */
function ziel(tage, art, erh) {
  const l = tage.slice(0, 42).filter(d => d.art === art).slice(0, 8); if (l.length < 3) return null;
  const unter = erh && erh.davor.length >= 7 ? Math.max(0, median(erh.davor) - 15 - erh.heute) : 0, mitte = median(l.map(d => d.t)) * (1 - Math.min(40, 1.5 * unter) / 100);
  const auf5 = t => 5 * Math.round(prozent(t) / 5), lo = Math.min(90, Math.max(5, auf5(mitte * 0.8))); return { lo, hi: Math.min(100, Math.max(lo + 10, auf5(mitte * 1.2))) };
}
/* summen: je Tag die Punkte oder null, heute zuerst; heuteTraining: zählt heute schon mit? → Prozent der üblichen Woche (Median der acht davor, bis v357 vier) oder null */
function woche(summen, heuteTraining) {
  const s = summen.slice(heuteTraining ? 0 : 1), w = Array.from({ length: 9 }, (_, k) => k).map(k => { const l = s.slice(7 * k, 7 * k + 7).filter(v => v != null); return l.length >= 5 ? l.reduce((a, v) => a + v, 0) / l.length * 7 : null; });
  const davor = w.slice(1).filter(v => v != null); return w[0] == null || davor.length < 2 || median(davor) < 20 ? null : Math.round(100 * w[0] / median(davor));
}
module.exports = { herz, muskeln, prozent, ziel, woche, median, jeMinute, rampe };
