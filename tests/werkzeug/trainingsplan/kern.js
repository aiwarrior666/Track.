/* ---------- Trainingsplan: Rechnung ---------- */
/* Trainingsplan für Gym und Laufen aus einem Guss (großer Umbau 25.12., sein Auftrag: „beides zusammen ein Trainings-Generator, der aufeinander abgestimmt ist und sich gegenseitig beachtet“;
   Regeln, Belege und Prüfung: PLAN-TRAINING.md). Dieser Abschnitt rechnet nur: Er bekommt einen Stand (tpStand in „Trainingsplan: Anzeige“) und gibt Wochen zurück, er liest und schreibt nichts.
   Tage einer Woche 0 = Montag bis 6 = Sonntag, die Woche heißt nach ihrem Montag. Einheit der Woche:
   { i Kennung, d Tag, a 'g' Gym | 'l' Lauf, m Minuten } · Gym: p Einheit des Plans, n Name, b Beine 2 schwer, 1 leicht, 0 ohne, o 1 = Oberkörper · Lauf: t Art wie in LART oder 'te' (Test), h 1 = hart,
   km, iv [Anzahl, Sekunden, Pause in s], r Minuten, die nach dem Lauf locker auf dem Rad oder im Gehen folgen können · x 1 = übersprungen, v verschobener Tag vorher */
const TP_L = 8;                                                                       // so viele Wochen zurück zählt das Lauftempo
const tpNach = (a, b) => (b - a + 7) % 7, tpTag = (mo, d) => keyOf(addDays(parseKey(mo), d)), tpAb = (t, n) => keyOf(addDays(parseKey(t), -n)), tpDiff = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
const tpRund = (km, n = 1) => Math.floor(km * Math.pow(10, n) + 1e-6) / Math.pow(10, n), tpMed = l => { const s = l.slice().sort((a, b) => a - b), n = s.length; return !n ? null : n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/* Wie viele Einheiten je Woche: [Gym, Läufe] nach Ziel und Zahl der Trainingstage. Höchstens sechs Tage, einer bleibt frei. Mit seinen eigenen Einheiten zählt deren Zahl (tpMenge) */
const TP_MENGE = { m: { 1: [1, 0], 2: [2, 1], 3: [3, 1], 4: [3, 1], 5: [4, 1], 6: [4, 2] }, b: { 1: [1, 0], 2: [2, 1], 3: [2, 2], 4: [2, 2], 5: [3, 2], 6: [3, 3] }, l: { 1: [1, 1], 2: [2, 2], 3: [2, 2], 4: [2, 3], 5: [2, 3], 6: [2, 4] } };
function tpMenge(z, tage, eigene) {
  const n = clamp(tage, 1, 6), [g, l] = TP_MENGE[z][n]; if (!eigene) return [g, l];
  const e = Math.min(eigene, z === 'l' ? 3 : 6, Math.max(1, n));   // seine Einheiten; reicht die Woche nicht für alle, sind die dran, die am längsten warten
  return [e, Math.max(z === 'm' ? (n > e ? 1 : 0) : 1, Math.min(l + Math.max(0, g - e), z === 'l' ? 4 : z === 'b' ? 3 : 2))];
}
/* Aufteilung neuer Einheiten; sobald gelaufen wird, liegen die Beine möglichst auf einem Tag (Abstand zum harten Lauf; Häufigkeit ist fürs Wachsen egal, Pelland 2026). typ: Bausteine des Generators (GEN_EH) */
function tpAufteilung(n, g, laeufe) {
  const w = (g.mu || {}).beine === -1, mehr = (g.mu || {}).beine === 1 || (g.mu || {}).gesaess === 1, U = (typ, name, b, o) => ({ typ, n: name, b, o, neu: 1 });
  if (n <= 1) return [[U('gkA', 'Ganzkörper', 2, 1)]];
  if (n === 2) return w ? [[U('to', 'Oberkörper', 0, 1), U('gkA', 'Ganzkörper', 2, 1)]] : [[U('gkA', 'Ganzkörper A', 2, 1), U('gkB', 'Ganzkörper B', 2, 1)], [U('to', 'Oberkörper', 0, 1), U('gkA', 'Ganzkörper', 2, 1)]];
  const t3 = [U('to', 'Torso A', 0, 1), U('ba', 'Beine und Arme', 2, 0), U('to', 'Torso B', 0, 1)];
  if (n === 3) return mehr || (!laeufe && !w) ? [[U('gkA', 'Ganzkörper A', 2, 1), U('to', 'Oberkörper', 0, 1), U('uk', 'Beine', 2, 0)], t3] : [t3];
  const t4 = t3.concat(U('sa', 'Schultern und Arme', 0, 1)), ou = [U('ok', 'Oberkörper A', 0, 1), U('uk', 'Beine A', 2, 0), U('ok', 'Oberkörper B', 0, 1), U('uk', 'Beine B', 2, 0)];
  if (n === 4) return w ? [t4] : [ou, t4];
  return [t4];
}
/* Was läuft er gerade? l: Läufe { d, m Meter, s Sekunden, a Art, iv, k 1 = unter zehn Minuten }, nach Tag; gerechnet wird mit allem vor dem Tag t.
   lang30: längster Lauf der letzten 30 Tage in km (die Grenze der App, Frandsen 2025) · z2T: Sekunden je km im lockeren Lauf · arb: Minuten Belastung im letzten harten Lauf · pause: Tage seit dem letzten Lauf */
function tpLaufStand(l, t, vd) {
  const vor = l.filter(r => r.d < t && !r.k), in_ = (n, f) => vor.filter(r => r.d >= tpAb(t, n) && (!f || f(r))), mx = a => a.reduce((x, r) => Math.max(x, r.m / 1000), 0), hart = r => r.a === 'is' || r.a === 'tp' || r.a === 'wk';
  const letzter = vor[vor.length - 1], lo = in_(TP_L * 7, r => !hart(r) && r.s >= 600), iv = vor.filter(r => (r.a === 'is' || r.a === 'tp') && r.d >= tpAb(t, 42)).pop();
  let seit = 0; for (let i = vor.length - 1, d = t; i >= 0; i--) { if (tpDiff(vor[i].d, d) > 28) break; d = vor[i].d; seit = tpDiff(d, t); }   // läuft seit so vielen Tagen ohne eine Lücke von vier Wochen
  const wo = [1, 2, 3, 4].map(i => vor.filter(r => r.d >= tpAb(t, 7 * i) && r.d < tpAb(t, 7 * (i - 1)))), n28 = in_(28).length;
  const z2T = lo.length ? tpMed(lo.map(r => r.s / r.m * 1000)) : vd ? 1000 / tpTempo(vd, 0.68) : vor.length ? tpMed(vor.slice(-6).map(r => r.s / r.m * 1000)) * 1.08 : 405;
  return { lang30: mx(in_(30)), lang90: mx(in_(90)), z2T: clamp(z2T, 240, 720), km4: wo.reduce((a, w) => a + w.reduce((b, r) => b + r.m / 1000, 0), 0) / 4, n28, n42: in_(42).length, hart28: in_(28, hart).length,
    arb: iv ? { min: iv.iv && iv.iv.length ? iv.iv.reduce((a, b) => a + b[1], 0) / 60 : 0, a: iv.a, sek: iv.iv && iv.iv.length ? tpMed(iv.iv.map(b => b[1])) : 0, d: iv.d } : null, pause: letzter ? tpDiff(letzter.d, t) : null, seit, n: vor.length };
}
/* Tempo in m/s, bei dem ein Anteil p der besten Sauerstoffaufnahme gebraucht wird (Daniels; vd aus seiner besten Leistung, bestForm) */
function tpTempo(vd, p) { const o = vd * p, a = 0.000104, b = 0.182258, c = -4.6 - o; return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a) / 60; }
/* Ziele des langen Laufs: Minuten, auf die er wächst, und Kilometer, bei denen er stehen bleibt */
const TP_LANG = { fit: [60, 14], 5: [70, 12], 10: [90, 16], hm: [130, 20] };
/* Harte Läufe: Gesteigert wird die Summe der Belastung in Minuten. Intervalle 8 bis 24 (Belastungen ab 2 min, ab 15 min je Einheit wirkt es am besten), Schwelle 12 bis 40.
   Die Form dazu [Anzahl, Sekunden, Pause, Minuten Ein- und Auslaufen]: 4 Minuten, in jedem zweiten Block 3 Minuten; 2 Minuten nur, wo Zeit oder Strecke für mehr nicht reicht */
const TP_IV = [[240, 180], [180, 120], [120, 90]], TP_TP = [[480, 120], [600, 120], [720, 150], [900, 180], [1200, 180]], TP_W = { is: [8, 24], tp: [12, 40] };
const tpArb = v => v[0] * v[1] / 60, tpIvMin = v => (v[3] || 16) + (v[0] * v[1] + (v[0] - 1) * v[2]) / 60;   // Ein- und Auslaufen zusammen 16 Minuten (10 und 6), kurz 12 (8 und 4), wenn die Strecke sonst zu lang würde
/* Kilometer einer harten Einheit: Ein-, Auslaufen und Trab im lockeren Tempo, die Belastung schneller (Intervalle rund ein Drittel, Schwelle rund ein Fünftel) */
const tpIvKm = (v, z2T, art) => (tpIvMin(v) - tpArb(v)) * 60 / (z2T * 1.03) + tpArb(v) * 60 / (z2T * (art === 'is' ? 0.74 : 0.82));
/* Welche harte Einheit ist dran? nr zählt die harten Läufe des Plans, damit sich Intervalle und Schwelle nach dem Ziel abwechseln */
const tpHartArt = (lz, nr) => lz === 'fit' ? 'is' : lz === '5' ? (nr % 2 ? 'tp' : 'is') : lz === '10' ? (nr % 2 ? 'is' : 'tp') : nr % 3 === 2 ? 'is' : 'tp';
/* Nächste harte Einheit: rund 15 % mehr Belastung als zuletzt geschafft, mindestens 2 Minuten; leichte Woche 60 %. Sie passt in die Zeit des Tags (max) und mit Ein- und Auslaufen in die erlaubte Strecke (km) */
function tpHart(art, st, o) {
  const [lo, hi] = TP_W[art], war = o.hz && o.hz[art] ? tpArb(o.hz[art]) : st.arb && st.arb.a === art ? st.arb.min : 0, w = clamp(o.leicht ? war * 0.6 : !war ? lo : o.weiter ? war + Math.max(2, war * 0.15) : war, lo, hi);
  const formen = art === 'is' ? [TP_IV[o.block % 2], TP_IV[1 - o.block % 2], TP_IV[2]] : TP_TP; let best = null;
  [16, 12].forEach(e => formen.forEach((f, fi) => { for (let n = art === 'is' ? 2 : 1; n <= (art === 'tp' ? 4 : 8); n++) { const v = [n, f[0], f[1], e], a = tpArb(v); if (a > w * 1.08 + 0.5 || tpIvMin(v) > o.max + 1e-9 || tpIvKm(v, st.z2T, art) > o.km + 1e-9) break;
    const k = Math.abs(w - a) + (art === 'is' ? [0, 1, 2.5][fi] : n === 1 ? 1 : 0) + (e === 12 ? 1.5 : 0) + (o.weiter && war && a <= war + 0.1 && war < hi ? 2 : 0); if (!best || k < best.k - 1e-9) best = { k, v }; } }));
  return best ? best.v : null;
}
/* Die Läufe einer Woche. n Zahl, g Antworten, st Lauf-Stand, o { b Woche im Block 1–6, block, nr, f Faktor (1 aufbauen, 0 halten, −1 zurück), max längster Tag in Minuten, wr Wochen bis zum Rennen oder null, hz die zuletzt geschaffte Stufe je Art { is, tp }, hs harte Läufe gesperrt } */
function tpLaeufe(n, g, st, o) {
  if (n <= 0) return [];
  const lz = g.lz || 'fit', knie = (g.sch || []).indexOf('knie') >= 0, [zielMin, zielKm] = TP_LANG[lz], leicht = o.b === 6 || o.f < 0, taper = o.wr != null && o.wr <= (lz === 'hm' ? 1 : 0);
  /* Der lange Lauf: nie mehr als 10 % über dem längsten der letzten 30 Tage (unter 8 km 10 %, darüber 8 %; Knie schonen 5 %). Nach einer Pause zählt höchstens der alte Stand, ab vier Wochen die Hälfte */
  const neu = !st.n || st.lang90 < 1, ref = neu ? 0 : st.lang30 > 0 ? st.lang30 : st.lang90 * 0.5, schritt = o.nachR ? 0.4 : leicht ? 0.7 : taper ? (lz === 'hm' && o.wr === 1 ? 0.65 : 0.5) : o.f === 0 ? 1 : knie ? 1.05 : ref < 8 ? 1.1 : 1.08;
  const sj = st.z2T / 60, kmZiel = Math.min(zielKm, Math.max(zielMin / sj, ref)), voll = schritt >= 1, kmL = neu ? 0 : Math.max(Math.min(2, ref * 1.1), Math.min(ref * schritt, voll ? kmZiel : zielKm, o.max / sj));
  const out = [], anf = neu || ((st.n42 < 6 || st.seit < 28) && !st.hart28), L = q => Object.assign({ a: 'l' }, q);
  const lauf = (t, km, extra) => { const k = tpRund(km); return L(Object.assign({ t, km: k, m: Math.max(12, Math.round(k * sj)) }, extra)); };
  if (neu) { const min = Math.min(o.max, 20 + 2 * Math.min(5, o.b - 1)); for (let i = 0; i < n; i++) out.push(L({ t: 'z2', m: min, neu: 1, l: i ? 0 : 1 })); return out; }   // ohne einen Lauf: nach Zeit, mit Gehpausen
  const lang = lauf(lz === 'fit' ? 'z2' : 'll', kmL, { l: 1 });
  /* bleibt der Lauf kurz, weil die Beine es noch nicht kennen, füllt lockeres Rad oder Gehen die Zeit: mehr Ausdauer ohne mehr Stöße */
  if (voll && !anf && g.z !== 'm' && lz === 'fit' && kmL < kmZiel - 0.5) lang.rz = zielMin;
  const hartOk = !anf && !o.hs && (st.pause == null || st.pause < 28) && o.f >= 0, km1 = ref * 1.1;   // auch ein harter Lauf wird mit Ein- und Auslaufen nicht länger als erlaubt
  const bau = (art, weiter) => { const v = tpHart(art, st, { block: o.block, leicht: o.b === 6 || taper, weiter, max: o.max, hz: o.hz, km: km1 }); return v && L({ t: art, h: 1, iv: v, m: Math.round(tpIvMin(v)), km: tpRund(tpIvKm(v, st.z2T, art)) }); };
  const hart = nr => o.b === 6 && o.wr == null && st.lang30 >= 5 && nr === o.nr ? L({ t: 'te', h: 1, km: 5, m: Math.round(16 + 5 * sj * 0.85) }) : bau(tpHartArt(lz, nr), o.f > 0) || bau(tpHartArt(lz, nr) === 'is' ? 'tp' : 'is', o.f > 0);
  if (n === 1) { const q = hartOk && g.z !== 'l' && o.b % 2 === 0 && hart(o.nr); return [q || lang]; }   // ein Lauf: lang und hart im Wechsel, Grundlage zuerst
  out.push(lang); const h1 = hartOk && hart(o.nr); if (h1) out.push(h1);
  if (n >= 4 && h1 && !leicht && !taper) { const q = bau(h1.t === 'is' ? 'tp' : 'is', o.f > 0); if (q) out.push(q); }   // der zweite harte Lauf ist immer der andere
  while (out.length < n) { const km = Math.min(km1, Math.max(kmL * 0.75, 20 / sj)); out.push(lauf('z2', km, lz !== 'fit' && voll && out.length === n - 1 && h1 ? { str: 4 } : {})); }
  return out;
}
/* Harte Regeln: Kein Plan verletzt sie. x: Einheiten mit Tag d, auch aus der Woche davor (d < 0) oder danach; kreis: Die Woche schließt an sich selbst an (nach Sonntag wieder Montag) */
const tpAbst = (a, b, kreis) => { const d = b - a; return d >= 0 ? d : kreis && a >= 0 && b >= 0 ? d + 7 : 99; };   // Tage von a bis b, 99 = b liegt davor
/* Verletzt das Paar a (früher) und b (später oder am selben Tag) eine Regel? Name der Regel oder '' */
function tpRegel(a, b, kreis) {
  const v = tpAbst(a.d, b.d, kreis); if (v > 4) return '';
  if (v === 0) { if (a.a === b.a) return 'doppelt'; if (a.t === 'wk' || b.t === 'wk') return 'rennen'; if (a.b === 1 && b.h) return 'bein1-hart'; if (a.b === 2 && b.l) return 'bein-lang'; }
  if (v < 2) { if (a.b === 2 && b.h) return 'bein-hart'; if (a.h && b.h) return 'hart-hart'; if (a.b && b.b) return 'bein-bein'; }
  if (v < 3 && b.t === 'wk' && (a.b === 2 || a.h)) return 'rennen';
  return v < 4 && a.t === 'wk' && (b.b === 2 || b.h) ? 'danach' : '';
}
const tpPaar = (a, b, kreis) => tpRegel(a, b, kreis) || tpRegel(b, a, kreis);
/* Weiche Wünsche als Kosten (die Woche als Kreis gerechnet, damit sie sich wiederholen lässt): zwei Einheiten am Tag, Hartes hintereinander, Oberkörper hintereinander, der lange Lauf nicht am längsten Tag, gekürzte Einheiten, andere Wochentage als gewohnt */
function tpKosten(x, tage) {
  let k = 0; const da = {}; x.forEach(s => { if (s.d >= 0 && s.d < 7) (da[s.d] = da[s.d] || []).push(s); });
  const mx = Math.max(...tage);
  for (let d = 0; d < 7; d++) { const h = da[d], m = da[(d + 1) % 7]; if (!h) continue; if (h.length > 1) k += 6 + (h.some(s => s.h) ? 3 : 0) + (h.some(s => s.b === 2) ? 3 : 0);
    if (!m) continue; k += 1; if (h.some(s => s.h || s.b === 2) && m.some(s => s.h || s.b === 2)) k += 4; if (h.some(s => s.o) && m.some(s => s.o)) k += 3; if (h.some(s => s.a === 'l') && m.some(s => s.a === 'l')) k += 1.5; }
  x.forEach(l => { if (l.d < 0 || l.war) return; if (l.g != null && l.g !== l.d) k += 1.5; k += Math.max(0, l.soll - l.m) / 5 * (l.a === 'g' ? (l.b === 2 ? 1.5 : 1) : l.l ? 3 : 1); if (!l.l) return; k += (mx - tage[l.d]) / (l.t === 'll' ? 10 : 30);
    x.forEach(g => { if (g.b === 2) { const v = tpAbst(g.d, l.d, true), n = tpAbst(l.d, g.d, true); if (v === 1) k += 5; if (n === 1) k += 3; } if (g.h && tpAbst(g.d, l.d, true) === 1) k += 1; }); });
  return k;
}
/* Legt die Einheiten auf die Tage: alle Möglichkeiten, die beste zuerst. fest: schon liegende (getan, Woche davor), ab: erster freier Tag. Gibt { x, k } oder null */
const tpMind = (s, z) => s.neu && s.a === 'g' ? Math.min(s.soll, 30) : s.a === 'g' ? Math.min(s.soll, Math.max(30, s.soll * { m: 0.8, b: 0.7, l: 0.5 }[z])) : Math.min(s.soll, Math.max(s.h ? 26 : 20, s.soll * (s.l ? 0.7 : 0.6)));   // darunter lohnt die Einheit nicht mehr; eine neue wird für ihren Tag gebaut und darf ab 30 min so kurz sein wie er
function tpLegen(bau, tage, fest, o) {
  let best = null; const kreis = !!o.kreis, ab = o.ab || 0, rest = tage.slice(); fest.forEach(s => { if (s.d >= 0 && s.d < 7) rest[s.d] = Math.max(0, rest[s.d] - s.m); });
  const l = bau.map(s => Object.assign({}, s, { soll: s.soll || s.m })).sort((a, b) => (b.fd != null) - (a.fd != null) || (b.b || 0) - (a.b || 0) || (b.h || 0) - (a.h || 0) || (b.l || 0) - (a.l || 0) || b.soll - a.soll);
  const tageMax = 6, geh = (i, x) => {
    if (i === l.length) { const k = tpKosten(x, tage); if (!best || k < best.k - 1e-9) best = { k, x: x.map(q => Object.assign({}, q)) }; return; }
    const b = l[i];
    for (let d = ab; d < 7; d++) { if (b.fd != null && b.fd !== d) continue; const m = b.fd != null ? b.soll : Math.min(b.soll, rest[d]); if (b.fd == null && m < tpMind(b, o.z)) continue;
      const y = x.concat(Object.assign({}, b, { d, m })); let bruch = false;
      for (const s of x) if (tpPaar(s, y[y.length - 1], kreis)) { bruch = true; break; }
      if (bruch || (best && tpKosten(y, tage) >= best.k - 1e-9)) continue;   // jeder Kostenpunkt kommt nur dazu: Schlechter als das Beste wird nicht weiterverfolgt
      let n = 0; for (let t = 0; t < 7; t++) if (y.some(s => s.d === t)) n++; if (n > tageMax) continue;
      rest[d] -= m; geh(i + 1, y); rest[d] += m; } };
  geh(0, fest.map(s => Object.assign({ soll: s.m }, s)));
  return best;
}
/* Was zuerst wegfällt, wenn nicht alles Platz hat: das Unwichtigste fürs Ziel */
const tpWert = (s, z) => s.t === 'wk' ? 99 : s.a === 'g' ? { m: 4, b: 3, l: 1.4 }[z] + (s.b === 2 ? (z === 'l' ? 1 : 0.2) : 0) : s.h ? { m: 1.6, b: 2.9, l: 3 }[z] : s.l ? { m: 1.7, b: 2.6, l: 3.2 }[z] : { m: 0.8, b: 1, l: 1.5 }[z];
function tpPasst(bau, tage, fest, z, o) {
  const ganz = tpLegen(bau, tage, fest, o); if (ganz) return { x: ganz.x, k: ganz.k, weg: [] };
  const n = bau.length, w = bau.map(s => tpWert(s, z)), wahl = [], frei = tage.map((m, d) => d < (o.ab || 0) ? 0 : m), sum = frei.reduce((a, m) => a + m, 0), nF = frei.filter(m => m >= 20).length;
  const kann = l => l.filter(s => s.a === 'g').length <= nF && l.filter(s => s.a === 'l').length <= nF && l.reduce((a, s) => a + tpMind(Object.assign({}, s, { soll: s.soll || s.m }), z), 0) <= sum + 99 * l.filter(s => s.fd != null).length;   // schnelle Absage, bevor alle Tage durchprobiert werden
  for (let m = 1; m < 1 << n; m++) { let v = 0; for (let i = 0; i < n; i++) if (m >> i & 1) v += w[i]; wahl.push([m, v]); }
  wahl.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  for (const [m] of wahl) { const l = bau.filter((_, i) => !(m >> i & 1)), r = kann(l) && tpLegen(l, tage, fest, o); if (r) return { x: r.x, k: r.k, weg: bau.filter((_, i) => m >> i & 1) }; }
  return { x: fest, k: 0, weg: bau };
}
/* Nach dem Legen passen die Läufe in die Minuten ihres Tags: weniger Wiederholungen, kürzer, nie länger */
function tpZuschnitt(s, z2T, tagM) {
  if (s.a !== 'l' || s.fd != null) return s;
  if (s.iv) { const v = s.iv.slice(); while (v[0] > 2 && tpIvMin(v) > s.m + 1e-9) v[0]--; if (v[0] !== s.iv[0]) { s.iv = v; s.km = tpRund(tpIvKm(v, z2T, s.t)); } s.m = Math.min(s.m, Math.round(tpIvMin(v))); }
  else if (s.km && s.t !== 'te' && s.km * z2T / 60 > s.m + 1) s.km = tpRund(s.m / (z2T / 60));
  if (s.rz) { const r = Math.floor((Math.min(s.rz, tagM) - s.m) / 5) * 5; if (r >= 10) s.r = r; delete s.rz; }
  return s;
}
/* Das Muster des Plans (einmal beim Erstellen, danach steht es in g.n): wie viele Einheiten und Läufe in seine Tage passen und wie neue Gym-Einheiten aufgeteilt werden. Gerechnet mit einer gewöhnlichen
   Woche (langer Lauf, ein harter, der Rest locker), auch wenn der Anfang noch ohne harte Läufe ist: Sonst passte die Aufteilung später nicht mehr */
function tpMuster(g, ein) {
  const tage = g.tage, nT = tage.filter(m => m >= 20).length, max = Math.max(...tage), eigen = g.gym === 'mein' && ein.length, [ng, nl] = (([a, b]) => [g.oG ? 0 : a, g.oL ? 0 : b])(tpMenge(g.z, nT, eigen ? ein.length : 0)), [lm] = TP_LANG[g.lz || 'fit'];
  const lauf = Array.from({ length: nl }, (_, i) => i === 0 ? { a: 'l', t: g.lz === 'fit' ? 'z2' : 'll', l: 1, m: Math.min(lm, max) } : i === 1 || i === 3 ? { a: 'l', t: 'is', h: 1, m: Math.min(42, max) } : { a: 'l', t: 'z2', m: Math.min(45, max) });
  const gym = eigen ? [ein.slice(0, ng).map(e => ({ a: 'g', p: e.id, n: e.n, b: e.b, o: e.o, m: Math.min(e.m, max), g: e.w }))] : tpAufteilung(ng, g, nl).map(l => l.map(u => Object.assign({ a: 'g', m: Math.min({ m: 90, b: 75, l: 50 }[g.z], max) }, u)));
  let best = null; gym.forEach(gy => { const r = tpPasst(gy.concat(lauf).map((s, i) => Object.assign({ i }, s)), tage, [], g.z, { kreis: true, z: g.z }); if (!best || r.weg.length < best.weg.length || (r.weg.length === best.weg.length && r.k < best.k - 1e-9)) best = r; });
  const x = best.x.slice().sort((a, b) => a.d - b.d), gw = best.weg.filter(q => q.a === 'g').length, lw = best.weg.filter(q => q.a === 'l').length, eng = nT < best.x.length + best.weg.length, h = [];
  if (gw && !eigen) h.push((gw > 1 ? gw + ' Gym-Einheiten' : 'Eine Gym-Einheit') + ' weniger, als ideal wäre: ' + (eng ? 'Dafür fehlt ein Tag oder Zeit.' : 'Deine Tage liegen zu dicht beieinander.'));
  if (lw) h.push((lw > 1 ? lw + ' Läufe' : 'Ein Lauf') + ' weniger, als ideal wäre: ' + (eng ? 'Dafür fehlt ein Tag oder mehr Zeit an einem Gym-Tag.' : 'Zwischen Beinen und hartem Lauf fehlt ein Tag.'));
  const n = [x.filter(q => q.a === 'g').length, x.filter(q => q.a === 'l').length]; if (eigen && n[0] < ein.length) h.push('In deine Woche passen ' + n[0] + ' deiner ' + ein.length + ' Einheiten. Der Rest rückt nach, die am längsten wartet zuerst.');
  return { n, h, neu: eigen ? [] : x.filter(q => q.a === 'g').map((q, _, l) => ({ typ: q.typ, n: / [AB]$/.test(q.n) && l.filter(y => y.n.slice(0, -2) === q.n.slice(0, -2)).length < 2 ? q.n.slice(0, -2) : q.n, b: q.b, o: q.o, m: q.m, d: q.d })), woche: x };
}
/* Eine ganze Woche ab Montag mo. c: Stand { g Antworten samt n aus dem Muster, l Läufe, vd, ein Einheiten [{ id, n, b, o, m, zu letzter Tag, w gewohnter Wochentag }], mk Zeichen (tpZeichen), ab Montag des ersten Blocks,
   vorW Woche davor, fest schon Liegendes (getan, Wochenende davor mit d < 0), ab0 erster freier Tag, kr letzter Tag einer Krankheit, nr Zahl der harten Läufe bisher, hz geschaffte Stufen } */
function tpWoche(c, mo) {
  const g = c.g, tage = g.tage, max = Math.max(...tage), st = tpLaufStand(c.l, mo, c.vd), wi = Math.max(0, Math.round(tpDiff(c.ab, mo) / 7)), h = [], [ng, nl] = g.n;
  let b = wi % 6 + 1, wr = null; const block = Math.floor(wi / 6);
  if (g.dat && g.dat >= mo) { wr = Math.floor(tpDiff(mo, g.dat) / 7); if (wr <= 2 && b === 6) b = 5; }   // vor dem Rennen kommt keine leichte Woche dazwischen, das Zurücknehmen vor dem Start ist die leichte
  const nachR = !!(c.vorW && (c.vorW.s || []).some(s => s.t === 'wk')), krank = !!(c.kr && tpDiff(c.kr, mo) < 4), hs = nachR || krank || (st.pause != null && st.pause >= 28), f = b === 6 ? Math.min(0, c.mk ? c.mk.f : 0) : c.mk ? c.mk.f : 1;
  const renn = wr === 0 && { 5: 5, 10: 10, hm: 21.1 }[g.lz]; let n = nl; if (nachR && nl > 1) n = Math.max(1, nl - (g.lz === 'hm' ? 2 : 1));
  let laeufe = tpLaeufe(n, g, st, { b, block, nr: c.nr || 0, f, nachR, max, wr, hz: c.hz, hs });
  if (renn) { laeufe = laeufe.filter(q => !q.l).slice(0, Math.max(0, nl - 1)).map(q => q.h ? Object.assign(q, { t: 'is', iv: [3, 120, 90, 16], m: 25, km: tpRund(tpIvKm([3, 120, 90, 16], st.z2T, 'is')) }) : q); laeufe.push({ a: 'l', t: 'wk', h: 1, km: renn, m: Math.round(renn * st.z2T / 60 * 0.88), fd: tpDiff(mo, g.dat) }); }
  /* Gym: die am längsten warten, in ihrer Folge im Plan */
  const wart = c.ein.slice().sort((x, y) => (x.zu || '') < (y.zu || '') ? -1 : (x.zu || '') > (y.zu || '') ? 1 : 0).slice(0, ng).map(e => e.id), gym = c.ein.filter(e => wart.indexOf(e.id) >= 0).map(e => ({ a: 'g', p: e.id, n: e.n, b: e.b, o: e.o, m: Math.min(e.m, max), voll: e.m, g: e.w != null ? e.w : null }));   // länger als jeder seiner Tage: so lang wie der längste
  laeufe.forEach(q => { const v = c.vorW && (c.vorW.s || []).find(s => s.a === 'l' && !!s.h === !!q.h && !!s.l === !!q.l); if (v) q.g = v.v != null ? v.v : v.d; });
  const bau = gym.concat(laeufe).map((s, i) => Object.assign({ i: s.a + (i + 1) }, s)), rd = g.dat ? tpDiff(mo, g.dat) : -1;
  /* läuft die Woche schon: was in ihr getan ist (c.da), braucht keinen Platz mehr. Dieselbe Einheit, sonst irgendein Gym-Tag für eine; ein harter Lauf für den harten, ein lockerer erst für den kurzen */
  (c.da || []).filter(q => q.d >= 0).forEach(q => { let k = q.a === 'g' ? bau.findIndex(s => s.a === 'g' && s.p === q.p) : bau.findIndex(s => s.a === 'l' && !!s.h === !!q.h && !s.l); if (k < 0 && q.a === 'l') k = bau.findIndex(s => s.a === 'l' && !!s.h === !!q.h); if (k < 0 && q.a === 'g' && !q.p) k = bau.findIndex(s => s.a === 'g'); if (k >= 0) bau.splice(k, 1); });
  const fest = (c.fest || (c.vorW ? c.vorW.s.filter(q => q.d >= 5 && !q.x).map(q => Object.assign({}, q, { d: q.d - 7, war: 1, i: '' })) : [])).concat(rd >= 7 && rd < 10 ? [{ a: 'l', t: 'wk', h: 1, d: rd, m: 0, war: 1 }] : []);
  const best = tpPasst(bau, tage, fest, g.z, { kreis: !fest.length && !c.ab0, ab: c.ab0 || 0, z: g.z });
  const s = tpFertig(best.x.filter(q => !q.war), st, tage, g.z), gw = best.weg.filter(q => q.a === 'g').length, lw = best.weg.filter(q => q.a === 'l').length;
  if (!c.ab0 && (gw || lw)) h.push([gw ? (gw > 1 ? gw + ' Einheiten' : 'Eine Einheit') : '', lw ? (lw > 1 ? lw + ' Läufe' : 'ein Lauf') : ''].filter(Boolean).join(' und ').replace(/^e/, 'E') + ' passt diese Woche nicht ohne Regelbruch hinein.');
  if (hs) h.push(nachR ? 'Nach dem Rennen eine Woche nur locker.' : krank ? 'Nach der Krankheit erst locker.' : 'Nach der langen Pause erst locker.');
  if (g.dat && wr != null && wr > 0) { const zk = TP_LANG[g.lz][1] * 0.8, l = tpVorKm(st, wr); if (g.lz !== 'fit' && l < zk - 0.5) h.push('Bis zum Rennen sind rund ' + tpRund(l, 0) + ' km am Stück drin, ratsam wären ' + Math.round(zk) + '. Ein späteres Rennen ist sicherer.'); }
  return { b, block, f, wr, s, h, st, hart: s.filter(q => q.h && q.t !== 'wk' && q.t !== 'te').length, weg: best.weg };
}
/* Wie lang der lange Lauf bis zum Rennen werden kann: jede Woche 8 bis 10 %, ohne die leichte und die zwei letzten Wochen */
const tpVorKm = (st, wr) => { let k = Math.max(st.lang30, 2); for (let i = 0; i < wr - 1; i++) if (i % 6 !== 5) k *= k < 8 ? 1.1 : 1.08; return k; };
/* gelegte Einheiten: Läufe auf die Minuten ihres Tags zugeschnitten, nach Tag geordnet; am selben Tag Gym zuerst (Ziel Ausdauer: der Lauf), Hilfsfelder weg */
function tpFertig(x, st, tage, z) {
  const s = x.map(q => tpZuschnitt(q, st.z2T, tage[q.d])).sort((a, b) => a.d - b.d || (a.a === 'g' ? -1 : 1) * (z === 'l' ? -1 : 1));
  s.forEach(q => { if (q.a === 'g' && q.m < (q.voll || q.soll) * 0.85) q.kurz = Math.round(q.voll || q.soll); ['soll', 'g', 'fd', 'voll'].forEach(k => delete q[k]); });
  return s;
}
/* Zeichen der letzten Woche, nie eines allein: hrv, gef (Gefühl am Morgen), eff (Herzschläge beim gleichen Tempo), je −1 schlecht, 0 normal, 1 gut oder null; getan: Anteil der geplanten Einheiten.
   Zwei schlechte: zurück (−1). Weniger als zwei Drittel getan oder ein schlechtes ohne gutes: halten (0). Sonst aufbauen (1). Vorbild: Nuuttila 2022 */
function tpZeichen(q) {
  const l = [q.hrv, q.gef, q.eff], s = l.filter(v => v === -1).length, gu = l.filter(v => v === 1).length;
  const f = s >= 2 ? -1 : (q.getan != null && q.getan < 0.66) || (s === 1 && !gu) ? 0 : 1;
  return { f, s, g: gu, grund: s >= 2 ? 'zeichen' : q.getan != null && q.getan < 0.66 ? 'getan' : f === 0 ? 'eins' : '' };
}
/* Die nächsten n Wochen, als wäre alles geschafft (Vorschau); jede Woche rechnet mit den gedachten Läufen der davor */
function tpVorschau(c, mo, n) {
  const l = [], c2 = Object.assign({}, c, { l: c.l.slice(), ein: c.ein.map(e => Object.assign({}, e)) });
  for (let i = 0; i < n; i++) { const m = tpTag(mo, 7 * i), w = tpWoche(i ? Object.assign(c2, { fest: null, ab0: 0, mk: null, kr: null }) : c2, m); l.push(Object.assign({ mo: m }, w)); tpDenke(c2, w, m); }
  return l;
}
/* trägt eine Woche in den Stand ein, als wäre sie geschafft */
function tpDenke(c, w, mo) {
  w.s.forEach(s => { const d = tpTag(mo, s.d); if (s.a === 'g') { const e = c.ein.find(x => x.id === s.p); if (e) { e.zu = d; e.w = s.d; } return; } const sj = w.st.z2T, km = s.km || s.m * 60 / sj; c.l.push({ d, m: km * 1000, s: s.m * 60, a: s.t === 'te' ? 'wk' : s.t, iv: s.iv ? Array.from({ length: s.iv[0] }, () => [s.iv[1] * 3.5, s.iv[1]]) : null }); });
  c.l.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); c.vorW = w; c.nr = (c.nr || 0) + w.hart; if (w.b !== 6) w.s.forEach(s => { if (s.h && s.iv) (c.hz = Object.assign({}, c.hz))[s.t] = s.iv; });
}
/* Was ist aus der Woche geworden? w: gespeicherte Woche { s }, gym: { Tag: [Einheiten] } (jeder Tag mit Sätzen, auch ohne Einheit des Plans), l: Läufe, tk: heute.
   → je Einheit { s, z 'da' getan | 'aus' übersprungen | 'weg' Tag vorbei, nichts getan | 'heute' | 'offen', dd wirklicher Tag, r Lauf }, dazu mehr: Training ohne Einheit im Plan { Tag: 'g'|'l' }.
   Getauschte Tage zählen: dieselbe Einheit des Plans an einem anderen Tag der Woche, ein harter Lauf für einen harten, ein lockerer für einen lockeren */
function tpAbgleich(w, mo, gym, l, tk) {
  const so = tpTag(mo, 6), out = (w.s || []).map(s => ({ s, z: s.x ? 'aus' : '', dd: tpTag(mo, s.d) })), frei = {}, tage = [0, 1, 2, 3, 4, 5, 6].map(i => tpTag(mo, i)), mehr = {};
  tage.forEach(d => { if (d <= tk && gym[d]) frei[d] = gym[d].slice(); }); const lf = l.filter(r => r.d >= mo && r.d <= so && r.d <= tk && !r.k).map(r => ({ r, h: r.a === 'is' || r.a === 'tp' || r.a === 'wk' })), g = out.filter(q => q.s.a === 'g'), la = out.filter(q => q.s.a === 'l');
  const nimmG = (q, d, id) => { q.z = 'da'; q.dd = d; const i = frei[d].indexOf(id); if (i >= 0) frei[d].splice(i, 1); (frei[d].gew = frei[d].gew || []).push(1); };
  g.forEach(q => { const d = tpTag(mo, q.s.d); if (frei[d] && q.s.p && frei[d].indexOf(q.s.p) >= 0) nimmG(q, d, q.s.p); });
  g.forEach(q => { if (q.z === 'da' || !q.s.p) return; const d = tage.find(t => frei[t] && frei[t].indexOf(q.s.p) >= 0); if (d) nimmG(q, d, q.s.p); });
  g.forEach(q => { const d = tpTag(mo, q.s.d); if (q.z || !frei[d] || (frei[d].gew && !frei[d].length)) return; const fremd = frei[d].find(id => !g.some(y => y !== q && y.s.p === id && y.z !== 'da')); if (fremd !== undefined || !frei[d].length) { q.z = 'da'; q.dd = d; q.anders = 1; if (fremd !== undefined) frei[d].splice(frei[d].indexOf(fremd), 1); (frei[d].gew = frei[d].gew || []).push(1); } });
  const nimmL = (q, x) => { q.z = 'da'; q.dd = x.r.d; q.r = x.r; lf.splice(lf.indexOf(x), 1); };
  [(q, x) => x.r.d === tpTag(mo, q.s.d) && x.h === !!q.s.h, (q, x) => x.r.d === tpTag(mo, q.s.d) && !la.some(y => y !== q && !y.z && x.h === !!y.s.h), (q, x) => x.h === !!q.s.h].forEach(ok => la.forEach(q => { if (q.z === 'da') return; const x = lf.find(x => ok(q, x)); if (x && (q.z !== 'aus' || x.r.d === tpTag(mo, q.s.d))) nimmL(q, x); }));
  lf.forEach(x => { mehr[x.r.d] = 'l'; }); tage.forEach(d => { if (frei[d] && (frei[d].length || !frei[d].gew)) mehr[d] = 'g'; });
  out.forEach(q => { if (!q.z) q.z = q.dd < tk ? 'weg' : q.dd === tk ? 'heute' : 'offen'; });
  return { l: out, mehr };
}
/* Alles, was in der Woche schon fest liegt, für tpBruch und tpLegen: Getanes am wirklichen Tag, dazu das Wochenende davor mit d −2 und −1 */
const tpFest = (ab, vor, mo) => ab.l.filter(q => q.z === 'da').map(q => Object.assign({}, q.s, { d: tpDiff(mo, q.dd), war: 1 })).concat((vor || []).filter(q => q.d >= 5).map(q => Object.assign({}, q, { d: q.d - 7, war: 1, i: '' })));
/* An welche Tage kann eine Einheit der Woche? Die übrigen bleiben liegen. Je Tag { d, ok, grund }: heute oder später, Platz in Minuten, keine Regel verletzt. rest: übrige noch offene Einheiten, fest: Getanes, nach: Montag und Dienstag der Folgewoche */
const TP_GRUND = { 'bein-hart': 'zu nah an den Beinen', 'bein1-hart': 'am Tag der Beine', 'bein-lang': 'am Tag der Beine', 'hart-hart': 'zu nah am anderen harten Lauf', 'bein-bein': 'zu nah am anderen Beintag', doppelt: 'dort steht schon so etwas', rennen: 'zu nah am Rennen', danach: 'zu nah am Rennen', zeit: 'zu wenig Zeit', woche: 'kein freier Tag mehr' };
function tpTage(s, rest, fest, nach, tage, ab) {
  const l = []; for (let d = ab; d < 7; d++) { const q = Object.assign({}, s, { d }), x = rest.concat(fest, (nach || []).map(y => Object.assign({}, y, { d: y.d + 7 }))), weg = x.filter(y => y.d === d).reduce((a, y) => a + y.m, 0); let grund = '';
    for (const y of x) grund = grund || tpPaar(y, q, false);
    if (!grund && weg && tage[d] - weg < (s.a === 'g' ? 30 : 20)) grund = 'zeit';
    if (!grund && new Set(x.filter(y => y.d >= 0 && y.d < 7).map(y => y.d).concat(d)).size > 6) grund = 'woche';
    l.push({ d, ok: !grund, grund: grund && (s.b && /^bein1?-/.test(grund) && grund !== 'bein-bein' ? (grund === 'bein-lang' ? 'am Tag des langen Laufs' : 'zu nah am harten Lauf') : TP_GRUND[grund]), voll: !weg && tage[d] < s.m * 0.8 }); }
  return l;
}
/* war: was wirklich trainiert wurde (mit dem Wochenende davor), sonst aus ab und vor.
   Rest der Woche neu legen, wenn etwas offen blieb: alles, was noch nicht getan ist, auf die Tage ab heute; was nicht passt, fällt nach Wert fürs Ziel weg */
function tpRest(c, w, ab, vor, mo, tk, war) {
  const offen = ab.l.filter(q => q.z === 'weg' || q.z === 'heute' || q.z === 'offen').map(q => Object.assign({}, q.s)), fest = war || tpFest(ab, vor, mo), a0 = tpDiff(mo, tk) + (ab.l.some(q => q.z === 'da' && q.dd === tk) || ab.mehr[tk] ? 1 : 0);
  const r = tpPasst(offen.map(s => Object.assign(s, { soll: s.m, g: s.d })), c.g.tage, fest, c.g.z, { ab: a0, z: c.g.z });
  return { s: tpFertig(r.x.filter(q => q.d >= 0 && !q.war), { z2T: tpLaufStand(c.l, tk, c.vd).z2T }, c.g.tage, c.g.z), weg: r.weg };
}
/* Vorgaben eines Laufs: Puls [von, bis], Tempo [s je km schnell, langsam] und Schritte. hf: Maximalpuls, zo: Grenzen der Zonen (Zone 2 = zwischen den ersten beiden), vd: Form oder null.
   Schwelle rund 86 bis 90 % des Maximalpulses, Intervalle 90 bis 95 % (Meyler 2025; Helgerud 2007). Das Tempo folgt der Form, der Puls ist die Grenze */
function tpVorgabe(s, st, hf, zo, vd) {
  const p = (a, b) => [Math.round(a), Math.round(b)], je = x => 1000 / tpTempo(vd, x), locker = { puls: p(zo[0], zo[1]), tempo: s.neu ? null : p(st.z2T * 0.96, st.z2T * 1.06) };
  if (s.t === 'is') return { puls: p(hf * 0.9, hf * 0.95), tempo: vd ? p(je(0.98), je(0.92)) : null, locker };
  if (s.t === 'tp') return { puls: p(hf * 0.86, hf * 0.9), tempo: vd ? p(je(0.89), je(0.85)) : null, locker };
  if (s.t === 'te' || s.t === 'wk') return { puls: null, tempo: null, locker };
  return { puls: locker.puls, tempo: locker.tempo, locker };
}
/* Prüfpunkte einer Woche für die Anzeige „Passt zusammen“: unabhängig vom Legen aus den fertigen Tagen gerechnet, [stimmt, Satz] */
function tpPunkte(s, st, g) {
  const o = [], be = s.filter(q => q.b === 2), ha = s.filter(q => q.h), la = s.filter(q => q.a === 'l'), hd = (a, b) => { const l = []; a.forEach(x => b.forEach(y => { if (x !== y) l.push(y.d >= x.d ? y.d - x.d : y.d - x.d + 7); })); return l.length ? Math.min(...l) : null; };
  const bh = hd(be, ha), hh = ha.length > 1 ? hd(ha, ha) : null, hb = hd(ha, be);
  if (bh != null) o.push([bh >= 2, bh === 2 ? '48 Stunden von den Beinen bis zum harten Lauf' : bh > 2 ? 'Mehr als 48 Stunden von den Beinen bis zum harten Lauf' : 'Der harte Lauf liegt zu nah an den Beinen']); if (hb === 0) o.push([false, 'Beine und harter Lauf am selben Tag']);
  if (hh != null) o.push([hh >= 2, 'Ein Tag oder mehr zwischen den harten Läufen']);
  if (la.length > 1) o.push([ha.length <= (la.length > 3 ? 2 : 1), ha.length ? (ha.length === 1 ? 'Ein Lauf hart, ' : ha.length + ' Läufe hart, ') + (la.length - ha.length === 1 ? 'einer locker' : (la.length - ha.length) + ' locker') : 'Alle Läufe locker']);
  const mx = la.filter(q => q.km && q.t !== 'wk').reduce((a, q) => Math.max(a, q.km), 0); if (mx && st.lang30) o.push([mx <= st.lang30 * 1.1 + 0.05, mx <= st.lang30 ? 'Kein Lauf länger als dein längster der letzten 30 Tage' : 'Längster Lauf ' + kg(mx) + ' km, höchstens 10 % mehr als bisher']);
  const n = new Set(s.map(q => q.d)).size; o.push([n <= 6, 7 - n === 1 ? 'Ein Tag ganz frei' : (7 - n) + ' Tage ganz frei']);
  const dop = [0, 1, 2, 3, 4, 5, 6].filter(d => s.filter(q => q.d === d).length > 1); if (dop.length) o.push([true, g.z === 'l' ? 'Zwei am Tag: erst der Lauf, Gym mindestens 3 Stunden später' : 'Zwei am Tag: erst Gym, der Lauf mindestens 3 Stunden später']);
  return o;
}
