// Prototyp der Fortschreibung: aus dem, was gelaufen und gehoben wurde, die nächste Woche. Dazu 2000 simulierte Läufer über je 52 Wochen als Prüfung.
/* Stand: { langMax30: längster Lauf der letzten 30 Tage (km), woche: Block-Woche 1–6, rueck: Wochen ohne Laufen } */
function naechste(st) {
  const leicht = st.woche === 6, pause = st.rueck || 0, basis = st.langMax30 || 0;
  /* Rückkehr nach Pause: 2–3 Wochen 75 %, ab 4 Wochen 50 % des alten Stands und zwei Wochen ohne harte Läufe */
  const f = pause >= 4 ? 0.5 : pause >= 2 ? 0.75 : 1, ref = pause >= 2 ? Math.max(3, st.alt * f) : Math.max(3, basis);
  let lang = leicht ? ref * 0.7 : pause >= 2 ? ref : Math.min(ref * 1.08, st.deckelKm || 99);
  if (basis >= 3) lang = Math.min(lang, basis * 1.1);   // gilt immer, auch nach einer Pause: nie mehr als 10 % über dem längsten Lauf der letzten 30 Tage
  return { lang: Math.floor(lang * 10) / 10, hart: !(pause >= 4) && !(st.sperreHart > 0), runden: leicht ? 3 : Math.min(6, 4 + Math.floor((st.block || 0) / 2)), saetze: leicht ? 0.6 : 1, leicht };
}
module.exports = { naechste };
if (require.main === module) {
  let seed = 7; const z = () => (seed = seed * 16807 % 2147483647) / 2147483647; let spruenge = 0, laeufe = 0, max = 0, hartFrueh = 0, wochen = 0, ende = [];
  for (let p = 0; p < 2000; p++) { const log = []; let lang = 3 + z() * 7, w = 1, block = 0, rueck = 0, alt = lang, sperre = 0; log.push([0, lang]); const deckel = 8 + z() * 14, fleiss = 0.6 + z() * 0.4;
    for (let k = 1; k <= 52; k++) { wochen++; const krank = z() < 0.04 ? 1 + Math.floor(z() * 6) : 0; if (krank) { alt = Math.max(...log.filter(q => q[0] > k * 7 - 60).map(q => q[1]), 3); k += krank; rueck = krank; sperre = krank >= 4 ? 2 : 0; }
      const t = k * 7, m30 = Math.max(0, ...log.filter(q => t - q[0] <= 30 && q[0] < t).map(q => q[1])), n = naechste({ langMax30: m30, woche: rueck >= 2 ? 1 : w, block, rueck, alt, deckelKm: deckel, sperreHart: sperre });
      if (z() < fleiss) { laeufe++; if (m30 >= 3 && n.lang > m30 * 1.1 + 1e-9) spruenge++; if (sperre && n.hart) hartFrueh++; log.push([t, n.lang]); max = Math.max(max, n.lang / Math.max(3, m30)); rueck = 0; if (sperre) sperre--; } else rueck++;
      if (rueck >= 2) alt = Math.max(3, alt); else alt = Math.max(...log.filter(q => q[0] > t - 60).map(q => q[1]), 3); w = w === 6 ? (block++, 1) : w + 1; }
    ende.push(Math.max(...log.slice(-6).map(q => q[1])) / deckel); }
  ende.sort((a, b) => a - b); console.log(wochen + ' Wochen, ' + laeufe + ' lange Läufe: ' + spruenge + ' über 110 % des längsten der letzten 30 Tage, ' + hartFrueh + ' harte Läufe in der Sperre; Ziel erreicht (Median) ' + Math.round(ende[1000] * 100) + ' %, unteres Zehntel ' + Math.round(ende[200] * 100) + ' %');
}
