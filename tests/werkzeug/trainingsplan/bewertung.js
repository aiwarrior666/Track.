// Prototyp der Plan-Bewertung (WUENSCHE.md, großer Umbau; Regeln und Quellen: PLAN-TRAINING.md). Nicht in der App. Alles rechnet aus dem Katalog in index.html.
// plan: { einheiten: [{ n, l: [[Name der Übung, Sätze, Pause s?], …] }] } · ziel: { mehr: [Muskel], weniger: [Muskel] } · steigert: Regel zum Steigern an, rir: Wdh in Reserve
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(path.resolve(__dirname, '../../../index.html'), 'utf8'), BLOCK = (HTML.match(/<script type="text\/plain" id="katalog"[^>]*>([\s\S]*?)<\/script>/) || [])[1] || '';
const KMU = { dh: 'druecken', dv: 'druecken', zh: 'ziehen', zv: 'ziehen', kb: 'knie', as: 'knie', hb: 'huefte', r: 'rumpf', t: 'tragen' }, KAT = {};
BLOCK.split('\n').map(z => z.trim()).filter(z => z && z[0] !== '#').forEach(z => { const f = z.split('|'); if (f.length !== 12) return; const m = f[3].split(',').filter(Boolean);
  KAT[f[1]] = KAT[f[1]] || { id: f[0], n: f[1], m, m2: f[4].split(',').filter(Boolean), ger: f[6], verbund: f[7] === 'v', roh: f[8], mu: f[8] === 'i' ? 'iso' : KMU[f[8]], top: /\btop\b/.test(f[11]) }; });
const MUS = { brust: ['brust'], ruecken: ['lat', 'ruecken_oben'], schulter_seite: ['schulter_seite'], schulter_hinten: ['schulter_hinten'], bizeps: ['bizeps'], trizeps: ['trizeps'], quadrizeps: ['quadrizeps'], beinbeuger: ['beinbeuger'], gesaess: ['gesaess'], waden: ['waden'], bauch: ['bauch'] };
const anteil = k => { const o = {}; for (const G in MUS) { const v = Math.max(0, ...MUS[G].map(m => k.m.includes(m) ? 1 : k.m2.includes(m) ? 0.5 : 0)); if (v) o[G] = v; } return o; };
/* Direkter Vergleich in Studien: 1 = besser, -1 = schlechter als die bekannte Alternative, sonst gleich gut oder unbekannt */
const BELEG = { trizeps_ueberkopf: 1, trizeps_ueberkopf_kh: 1, trizepsdruecken: -1, beinbeugen_sitzend: 1, beinbeugen_liegend: -1, wadenheben_stehend: 1, wadenheben_sitzend: -1 };
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const stufe = (v, rolle) => { const voll = rolle === 'weniger' ? 4 : 10, halb = voll * 0.4; return v >= voll ? (v > 30 ? klemm(1 - (v - 30) / 20) : 1) : v >= halb ? 0.5 + 0.5 * (v - halb) / (voll - halb) : 0.5 * v / halb; };
function werte(plan, ziel = {}) {
  const rolle = G => (ziel.mehr || []).includes(G) ? 'mehr' : (ziel.weniger || []).includes(G) ? 'weniger' : 'normal', gew = G => ({ mehr: 2, normal: 1, weniger: 0.5 })[rolle(G)];
  const woche = Object.fromEntries(Object.keys(MUS).map(G => [G, 0])), je = [], alle = [], fehlt = [];
  plan.einheiten.forEach(e => { const s = {}; e.l.forEach(([n, sets, pause]) => { const k = KAT[n]; if (!k) return fehlt.push(n); const a = anteil(k); alle.push({ e: e.n, n, k, sets, a, pause }); for (const G in a) { woche[G] += sets * a[G]; s[G] = (s[G] || 0) + sets * a[G]; } }); je.push(s); });
  const G = Object.keys(MUS), summe = G.reduce((s, g) => s + gew(g), 0);
  const menge = G.reduce((s, g) => s + gew(g) * stufe(woche[g], rolle(g)), 0) / summe;
  const seiten = ['druecken', 'ziehen', 'knie', 'huefte'], da = seiten.filter(b => alle.some(x => x.k.mu === b || (b === 'huefte' && x.k.m.includes('beinbeuger')) || (b === 'knie' && x.k.m.includes('quadrizeps')))), wunsch = (ziel.mehr || []).filter(g => alle.some(x => x.a[g] === 1));
  const abdeckung = 0.6 * da.length / 4 + 0.4 * ((ziel.mehr || []).length ? wunsch.length / ziel.mehr.length : 1);
  /* je Übung für ihren Zielmuskel: den mit dem größten Anteil, bei Gleichstand den wichtigsten */
  const uebungen = alle.map((x, i) => { const g = Object.keys(x.a).sort((p, q) => x.a[q] - x.a[p] || gew(q) - gew(p))[0], b = BELEG[x.k.id] || 0, gleich = alle.some((y, j) => j < i && y.k.roh === x.k.roh && y.k.m.join() === x.k.m.join());
    const neu = !gleich || woche[g] - x.sets * x.a[g] < 10, p = (x.a[g] === 1 ? 40 : 20) + (b > 0 ? 20 : b < 0 ? 6 : 14) + (neu ? 15 : 5) + (x.k.ger === 'band' ? 7 : x.k.ger === 'koerper' ? 12 : 15) + 10;
    return { e: x.e, n: x.n, ziel: g, p, beleg: b, doppelt: !neu }; });
  const qual = uebungen.length ? uebungen.reduce((s, u) => s + u.p, 0) / uebungen.length / 100 : 0;
  const voll = je.flatMap(s => Object.values(s)), verteilung = voll.length ? voll.reduce((s, v) => s + klemm(1 - (v - 11) / 5), 0) / voll.length : 0;
  const pausen = alle.length ? alle.reduce((s, x) => s + (x.pause == null || x.pause >= 90 ? 1 : x.pause < 60 ? 0 : (x.pause - 60) / 30), 0) / alle.length : 0, st = (plan.steigert === false ? 0 : 0.5) + (plan.rir == null || plan.rir <= 3 ? 0.5 : 0);
  const teile = { menge: [35, menge], steigern: [20, st], abdeckung: [15, abdeckung], uebungen: [15, qual], verteilung: [10, verteilung], pausen: [5, pausen] };
  let p = Object.values(teile).reduce((s, [g, v]) => s + g * v, 0); const roh = p;
  /* Deckel: Fehlt eine ganze Bewegung, höchstens 60. Liegt ein Muskel, der ihm wichtig ist, unter 4 Sätzen (kleinste messbare Menge), ist der Plan für sein Ziel höchstens „gut“ (unter 85), je Lücke 5 weniger */
  const luecken = (ziel.mehr || []).filter(g => woche[g] < 4); if (da.length < 4) p = Math.min(p, 60); if (luecken.length) p = Math.min(p, 84 - 5 * (luecken.length - 1));
  return { punkte: Math.round(p), roh, luecken, teile: Object.fromEntries(Object.entries(teile).map(([k, [, v]]) => [k, Math.round(v * 100)])), woche, uebungen, fehlt };
}
/* Was bringt am meisten? Jede Übung des Katalogs (Kernübungen) zu jeder Einheit dazu, oder statt einer vorhandenen; gerechnet wird der Gewinn an Punkten. Dieselbe Rechnung wie oben, keine eigenen Regeln */
function besser(plan, ziel, n = 3) {
  const w0 = werte(plan, ziel), vor = w0.roh, wert = w0.uebungen, l = [], kern = Object.values(KAT).filter(k => k.top && ['maschine', 'kabel', 'langhantel', 'kurzhantel'].includes(k.ger));
  plan.einheiten.forEach((e, i) => kern.forEach(k => { if (e.l.some(x => x[0] === k.n)) return;
    const mit = f => { const q = JSON.parse(JSON.stringify(plan)); f(q.einheiten[i].l); return werte(q, ziel).roh - vor; };
    l.push({ art: 'dazu', e: e.n, n: k.n, plus: mit(u => u.push([k.n, 3])) }); /* Gestrichen wird nie eine Hauptübung (Verbund, die erste ihrer Art), nur eine doppelte oder eine einzelne Übung für einen Muskel, der danach noch genug hat; einem Muskel, der ihm wichtig ist, nimmt sie bis 20 Sätze keine eigene Übung weg */
    e.l.forEach((x, j) => { const u = wert.find(q => q.e === e.n && q.n === x[0]); if (!u || (KAT[x[0]].verbund && !u.doppelt)) return; const f = JSON.parse(JSON.stringify(plan)); f.einheiten[i].l[j] = [k.n, x[1]];
      const nach = werte(f, ziel), a = anteil(KAT[x[0]]); if (Object.keys(a).some(g => nach.woche[g] < w0.woche[g] && (nach.woche[g] < 10 && !(ziel.weniger || []).includes(g) || (ziel.mehr || []).includes(g) && a[g] === 1 && w0.woche[g] <= 20))) return; l.push({ art: 'statt', alt: x[0], e: e.n, n: k.n, plus: nach.roh - vor }); }); }));
  const da = new Set(); return l.filter(x => x.plus >= 0.5).sort((a, b) => b.plus - a.plus || (a.art === 'dazu' ? -1 : 1)).filter(x => { const g = JSON.stringify([x.art, KAT[x.n].roh, KAT[x.n].m]); if (da.has(g)) return false; da.add(g); return true; }).slice(0, n);
}
module.exports = { KAT, MUS, anteil, werte, besser };
