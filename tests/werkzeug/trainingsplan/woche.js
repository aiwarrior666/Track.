// Prototyp des gemeinsamen Wochenplaners für Gym und Laufen (Regeln und Quellen: PLAN-TRAINING.md). Nicht in der App.
// Eingabe: { tage: [Minuten Mo … So, 0 = frei], ziel: 'm' Muskeln | 'b' beides | 'l' Laufen, beine: 'weniger'|'normal'|'mehr' }
// Bausteine: gym mit bein 2 (schwer), 1 (leicht, 24 h), 0 · lauf mit hart, lang. Woche als Kreis: nach Sonntag kommt Montag.
const MENGE = { m: { 2: [2, 1], 3: [3, 1], 4: [3, 1], 5: [4, 1], 6: [4, 2] }, b: { 2: [2, 2], 3: [2, 2], 4: [2, 2], 5: [3, 2], 6: [3, 3] }, l: { 2: [2, 2], 3: [2, 2], 4: [2, 3], 5: [2, 3], 6: [2, 4] } };
const G = (n, bein, ober, min) => ({ art: 'gym', n, bein, ober, min }), L = (n, hart, lang, min) => ({ art: 'lauf', n, hart, lang, min });
/* Aufteilungen je Zahl der Gym-Tage, die beste zuerst. Die Beine liegen möglichst auf einem Tag, damit die Läufe Platz haben */
const SPLIT = {
  2: b => b === 'weniger' ? [[G('Oberkörper', 0, 1, 75), G('Beine und Oberkörper', 2, 1, 75)]] : [[G('Ganzkörper A', 2, 1, 75), G('Ganzkörper B', 2, 1, 75)], [G('Ganzkörper A', 2, 1, 75), G('Ganzkörper B, Beine leicht', 1, 1, 75)], [G('Oberkörper', 0, 1, 75), G('Beine und Oberkörper', 2, 1, 75)]],
  3: b => [...(b === 'mehr' ? [[G('Ganzkörper A', 2, 1, 75), G('Oberkörper', 0, 1, 75), G('Beine', 2, 0, 75)]] : []), [G('Torso A', 0, 1, 75), G('Beine und Arme', 2, 0, 75), G('Torso B', 0, 1, 75)]],
  4: b => [...(b === 'weniger' ? [] : [[G('Oberkörper A', 0, 1, 75), G('Beine A', 2, 0, 75), G('Oberkörper B', 0, 1, 75), G('Beine B', 2, 0, 75)], [G('Oberkörper A', 0, 1, 75), G('Beine A', 2, 0, 75), G('Oberkörper B', 0, 1, 75), G('Beine B, leicht', 1, 0, 75)]]), [G('Torso A', 0, 1, 75), G('Beine und Arme', 2, 0, 75), G('Torso B', 0, 1, 75), G('Schultern und Arme', 0, 1, 45)]]
};
/* Läufe: höchstens ein harter bis drei Läufe, zwei ab vier; der längste ist immer locker */
const LAUF = n => [[], [L('Locker', 0, 1, 45)], [L('Intervalle', 1, 0, 40), L('Zone 2 lang', 0, 1, 60)], [L('Intervalle', 1, 0, 40), L('Zone 2 lang', 0, 1, 60), L('Locker', 0, 0, 40)], [L('Intervalle', 1, 0, 40), L('Schwelle', 1, 0, 45), L('Zone 2 lang', 0, 1, 70), L('Locker', 0, 0, 40)]][n];
const nach = (a, b) => (b - a + 7) % 7;   // Tage von a bis b im Kreis
/* Harte Regeln: jede gibt einen Satz zurück, wenn sie verletzt ist. x = [{…Baustein, d: Tag}] */
const REGELN = [
  ['bein-hart', x => x.some(g => g.bein === 2 && x.some(l => l.hart && nach(g.d, l.d) < 2)), 'harter Lauf weniger als 48 Stunden nach schweren Beinen'],
  ['bein1-hart', x => x.some(g => g.bein === 1 && x.some(l => l.hart && nach(g.d, l.d) < 1)), 'harter Lauf am Tag der leichten Beine'],
  ['bein-lang', x => x.some(g => g.bein === 2 && x.some(l => l.lang && nach(g.d, l.d) < 1)), 'langer Lauf am Tag der schweren Beine'],
  ['hart-hart', x => x.some((a, i) => a.hart && x.some((b, j) => i < j && b.hart && Math.min(nach(a.d, b.d), nach(b.d, a.d)) < 2)), 'zwei harte Läufe ohne Tag dazwischen'],
  ['bein-bein', x => x.some((a, i) => a.bein && x.some((b, j) => i < j && b.bein && Math.min(nach(a.d, b.d), nach(b.d, a.d)) < 2)), 'zweimal Beine ohne Tag dazwischen'],
  ['zwei-gym', x => x.some((a, i) => x.some((b, j) => i < j && a.art === b.art && a.d === b.d)), 'zweimal dieselbe Sportart an einem Tag'],
  ['zeit', (x, e) => e.tage.some((m, d) => x.filter(s => s.d === d).reduce((s, q) => s + q.min, 0) > Math.max(m, 0)), 'mehr Minuten, als der Tag hat']
];
/* Weiche Kosten: klein ist besser */
function kosten(x, e) {
  let k = 0; const da = d => x.filter(s => s.d === d);
  for (let d = 0; d < 7; d++) { const h = da(d), m = da((d + 1) % 7); if (h.length > 1) k += 6; if (h.some(s => s.hart || s.bein === 2) && m.some(s => s.hart || s.bein === 2)) k += 4; if (h.length && m.length) k += 1; if (h.some(s => s.ober) && m.some(s => s.ober)) k += 3; }
  x.forEach(l => { if (!l.lang) return; const r = Math.max(...e.tage); k += (r - e.tage[l.d]) / 30; x.forEach(g => { if (g.bein === 2 && nach(g.d, l.d) === 1) k += 5; if (g.bein === 2 && nach(l.d, g.d) === 1) k += 3; if (g.hart && nach(g.d, l.d) === 1) k += 1; }); });
  if (x.some(s => s.art === 'lauf' && !s.lang && !s.hart) && x.some(a => a.hart && x.some(b => b.art === 'lauf' && !b.hart && !b.lang && nach(a.d, b.d) === 1))) k -= 0.5;
  k += x.reduce((s, q) => s + (q.soll - q.min) / 5, 0);   // gekürzte Einheiten kosten: Lange Einheiten gehen an lange Tage
  if (e.bisher) k += x.filter(s => e.bisher.some(b => b.n === s.n && b.d !== s.d)).length * 1.5;   // eine Woche, die passt, wird nicht umgeworfen
  return k;
}
const verletzt = (x, e) => REGELN.filter(r => r[1](x, e)).map(r => r[0]);
function legen(bau, e) {
  const frei = e.tage.map((m, d) => m > 0 ? d : -1).filter(d => d >= 0); let best = null;
  const mind = Math.min(45, ...e.tage.filter(m => m > 0));   // Einheiten schrumpfen auf den Tag, nie unter 30 (Gym) und 25 (Lauf)
  const passt = (s, d, rest) => { const u = s.art === 'gym' ? 30 : 25; return rest >= u ? Math.min(s.min, rest) : 0; };
  const geh = (i, x, rest) => {
    if (i === bau.length) { const k = kosten(x, e); if (!best || k < best.k - 1e-9) best = { k, x: x.map(q => ({ ...q })) }; return; }
    for (const d of frei) { const b = bau[i], platz = rest[d], m = passt(b, d, platz); if (!m) continue; const y = [...x, { ...b, d, min: m, soll: b.min }]; if (verletzt(y, e).length) continue; rest[d] -= m; geh(i + 1, y, rest); rest[d] += m; }
  };
  /* Zuerst an jedem Tag Platz für zwei: Gym kürzt sich, damit ein lockerer Lauf mit hineinpasst, nur wenn die Tage nicht reichen */
  geh(0, [], e.tage.slice()); return best;
}
/* Baut die Woche. Geht es nicht auf, wird in fester Reihenfolge nachgegeben und jeder Schritt gesagt */
function woche(e) {
  const n = Math.min(6, e.tage.filter(m => m > 0).length); if (n < 2) return { fehler: 'Mindestens zwei Tage wählen.' };
  const [g, l] = MENGE[e.ziel][n], hinweise = [], stufen = [];
  for (const [gg, ll] of [[g, l], [g, l - 1], [Math.max(2, g - 1), l], [Math.max(2, g - 1), l - 1], [2, 1], [2, 0]]) if (ll >= 0 && !stufen.some(s => s[0] === gg && s[1] === ll)) stufen.push([gg, ll]);
  for (const [gg, ll] of stufen) for (const sp of SPLIT[gg](e.beine)) for (const kurz of [0, 1]) {
    const bau = [...sp.map(s => kurz ? { ...s, min: Math.min(s.min, 40) } : s), ...LAUF(ll)].sort((a, b) => (b.bein || 0) - (a.bein || 0) || (b.hart || 0) - (a.hart || 0) || (b.lang || 0) - (a.lang || 0));
    const r = legen(bau, e); if (!r) continue;
    const eng = e.tage.filter(m => m > 0).length < g + l;   // weniger Tage als Einheiten: Es fehlt Zeit, sonst Abstand
    if (gg !== g) hinweise.push((g - gg > 1 ? 'Zwei Gym-Tage' : 'Ein Gym-Tag') + ' weniger: ' + (eng ? 'Dafür fehlt ein Tag.' : 'Deine Tage liegen zu eng beieinander.')); if (ll !== l) hinweise.push((l - ll > 1 ? 'Zwei Läufe' : 'Ein Lauf') + ' weniger: ' + (eng ? 'Dafür fehlt ein Tag oder mehr Zeit an einem Gym-Tag.' : 'Deine Tage liegen zu eng beieinander.')); if (kurz) hinweise.push('Gym auf 40 Minuten gekürzt, damit der Lauf am selben Tag passt.');
    return { plan: r.x.sort((a, b) => a.d - b.d || (a.art === 'gym' ? -1 : 1)), kosten: r.k, gym: gg, lauf: ll, soll: [g, l], hinweise };
  }
  return { fehler: 'Keine Woche ohne Regelbruch möglich.' };
}
module.exports = { woche, REGELN, nach, MENGE };
