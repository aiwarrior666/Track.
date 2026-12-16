// Rechnungen im Gym (G1, 16.12.): Körpergewicht des Tages aus dem gleitenden Schnitt statt fester 90 kg, Anteil je Übung, Rekord, Empfehlung mit der ganzen Last, großer Schritt.
// Alle Werte von Hand gerechnet (Epley: Last × (1 + Wdh / 30); Umkehrung: (Maximum / Last − 1) × 30, abgerundet). Alle Tage relativ zu heute (tag()): node tests/grenzen.js rechnen.
// Wiegungen (erfunden): vor 40 Tagen 76; vor 12 und 11 Tagen 79 und 81; vor 2 Tagen 83,4, gestern 81.
//   Schnitt über 7 Tage: vor 40 Tagen 76; vor 11 Tagen (79 + 81) / 2 = 80; gestern (83,4 + 81) / 2 = 82,2.
//   Körpergewicht also: vor 50 Tagen 76 (vor der ersten Wiegung die erste), vor 20 Tagen 76, vor 10 Tagen 80, heute 82,2.
//   Schnitt über 14 Tage: gestern (79 + 81 + 83,4 + 81) / 4 = 81,1.
const { oeffnen, text, bereich, gespeichert, pruefer, lauf, tag, blaetterZu, zahlWahl } = require('./lib');

const ordne = x => Array.isArray(x) ? x.map(ordne) : x && typeof x === 'object' ? Object.keys(x).sort().reduce((o, k) => (o[k] = ordne(x[k]), o), {}) : x;
const gleich = (a, b) => JSON.stringify(ordne(a)) === JSON.stringify(ordne(b));
const leer = () => ({ S: { routines: [], running: null }, LY: {}, K: { ex: {}, log: {}, plans: {}, meta: {}, live: null } });
const ein = (K, id, pid, liste) => liste.forEach(([n, s]) => { const d = tag(n); (K.log[d] = K.log[d] || {})[id] = s; K.meta[d] = { dur: 3000, plan: pid }; });
const WIEG = () => ({ [tag(40)]: 76, [tag(12)]: 79, [tag(11)]: 81, [tag(2)]: 83.4, [tag(1)]: 81 });

/* Körper: Dips (Bereich 6–10), Klimmzüge, Liegestütze (Katalog: 65 %), Dips an Ringen (nur vor 20 Tagen: Pause), Bankdrücken als Gegenfall ohne Körpergewicht */
function koerper(wiegungen) {
  const d = leer(), K = d.K;
  K.ex = { d: { n: 'Dips', c: 'dips', bw: 1, z: 10, st: 2.5 }, k: { n: 'Klimmzüge', c: 'klimmzuege', bw: 1, st: 2.5 }, l: { n: 'Liegestütze', c: 'liegestuetze', bw: 1, st: 2.5 },
    r: { n: 'Dips an Ringen', c: 'dips_ringe', bw: 1, st: 2.5 }, b: { n: 'Bankdrücken', c: 'bankdruecken', st: 2.5 } };
  K.plans.p1 = { n: 'Körper', o: 1, items: ['d', 'k', 'l', 'r', 'b'].map(id => ({ id, sets: 1 })) };
  ein(K, 'd', 'p1', [[20, [[10, 10]]], [10, [[10, 11]]]]);
  ein(K, 'k', 'p1', [[20, [[0, 10]]], [10, [[0, 10]]]]);
  ein(K, 'l', 'p1', [[10, [[0, 20]]]]);
  ein(K, 'r', 'p1', [[20, [[20, 8]]]]);
  ein(K, 'b', 'p1', [[20, [[40, 10]]], [10, [[40, 12]]]]);
  if (wiegungen) d.W = { entries: wiegungen };
  return d;
}
/* Schritte: Seitheben 10 kg × 12, 10, 9 (Schritt 2,5 = 25 %), Bankdrücken 40 × 12, 10, 8 und Hammercurls 20 × 12 (Gegenfälle), Curls 10 × 15 (Sprung geht), Frontheben 10 × 14 (noch nicht),
   Facepulls 5 × 20 (acht über dem oberen Ende), Trizeps 5 × 19 (noch nicht), Butterfly 10 × 10 mit 3 in Reserve (zählt wie 12) */
function schritte() {
  const d = leer(), K = d.K;
  K.ex = { s: { n: 'Seitheben', st: 2.5 }, b: { n: 'Bankdrücken', st: 2.5 }, c: { n: 'Curls', st: 2.5 }, f: { n: 'Facepulls', st: 2.5 }, t: { n: 'Trizepsdrücken', st: 2.5 }, y: { n: 'Butterfly', st: 2.5 }, h: { n: 'Hammercurls', st: 2.5 }, v: { n: 'Frontheben', st: 2.5 } };
  K.plans.p1 = { n: 'Schritte', o: 1, items: [{ id: 's', sets: 3 }, { id: 'b', sets: 3 }, { id: 'c', sets: 1 }, { id: 'f', sets: 1 }, { id: 't', sets: 1 }, { id: 'y', sets: 1 }, { id: 'h', sets: 1 }, { id: 'v', sets: 1 }] };
  ein(K, 's', 'p1', [[3, [[10, 12], [10, 10], [10, 9]]]]);
  ein(K, 'b', 'p1', [[3, [[40, 12], [40, 10], [40, 8]]]]);
  ein(K, 'c', 'p1', [[3, [[10, 15]]]]);
  ein(K, 'h', 'p1', [[3, [[20, 12]]]]);
  ein(K, 'v', 'p1', [[3, [[10, 14]]]]);
  ein(K, 'f', 'p1', [[3, [[5, 20]]]]);
  ein(K, 't', 'p1', [[3, [[5, 19]]]]);
  ein(K, 'y', 'p1', [[3, [[10, 10, 3]]]]);
  return d;
}

lauf(async () => {
  const P = pruefer('Rechnungen');
  let o, p; const fehler = [];
  const neu = async (d, mehr) => { if (o) { fehler.push(...o.fehler); await o.browser.close(); } o = await oeffnen(Object.assign({ daten: d }, mehr || {})); p = o.page; };
  const kraft = async () => { await blaetterZu(p); await bereich(p, 'training'); if (await p.$('#v-training .subtabs [data-v="kraft"]')) await p.click('#v-training .subtabs [data-v="kraft"]'); await p.waitForTimeout(120); };
  const starte = async name => { await kraft(); await p.click('#v-training [data-k="start"][aria-label^="' + name + '"]'); await p.waitForTimeout(300); };
  const saetze = async () => { const s = await gespeichert(p); const r = {}; s.K.live.items.forEach(it => { r[it.id] = it.sets.map(x => x.w + '×' + x.r).join(' '); r[it.id + ':g'] = it.sets.map(x => x.eg).join(' '); }); return r; };
  const reiter = async i => { await p.click('#l-tabs [data-la="tab"][data-i="' + i + '"]'); await p.waitForTimeout(60); };
  const zeile = () => p.$$eval('#l-items .lx > .lt .lt-r', l => l.map(z => [...z.children].slice(1, 4).map(c => c.textContent).join('×')).join(' '));
  const warum = async () => { await p.click('#l-emp'); await p.waitForTimeout(150); const t = await text(p, '#wy-text'); await p.click('#wy-close'); await p.waitForTimeout(220); return t.replace(/\u00a0/g, ' '); };
  const abbrechen = async () => { await p.click('#l-del'); await p.click('#l-del'); await p.waitForTimeout(150); };
  const blatt = async id => {
    await kraft(); await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.click('#osheet [data-o="uebungen"]'); await p.waitForTimeout(60);
    if (!(await p.$('#osheet [data-k="ex"][data-id="' + id + '"]'))) { await p.click('#osheet [data-fold="uebungenAlt"]'); await p.waitForTimeout(60); }
    await p.click('#osheet [data-k="ex"][data-id="' + id + '"]'); await p.waitForTimeout(200);
    const x = { figs: await text(p, '#x-stats .fig'), karten: await p.$$eval('#x-recap .lastx', l => l.map(c => c.querySelector('.note').innerText.replace(/\s+/g, ' ').trim() + ' # ' + [...c.querySelectorAll('.lt-r')].map(r => r.innerText.replace(/\s+/g, ' ').trim()).join(' / ') + (c.querySelector('.pokal') ? ' # Pokal' : ''))) };
    await p.click('#xs-close'); await p.waitForTimeout(120); return x;
  };

  /* 1. Körpergewicht aus dem Schnitt: Anzeige im Blatt der Übung
     Dips: vor 20 Tagen (76 + 10) × (1 + 10/30) = 114,67; vor 10 Tagen (80 + 10) × (1 + 11/30) = 123,0 → 1RM max 123.
     Klimmzüge: vor 20 Tagen 76 × 10 → 101,33; vor 10 Tagen 80 × 10 → 106,67 → 1RM max 106,7.
     Liegestütze: 65 % von 80 = 52 → 52 × (1 + 20/30) = 86,67 → 86,7 (bis v302: 90 × 1,6667 = 150).
     Bankdrücken (Gegenfall, kein Körpergewicht): 40 × 12 → 56. */
  await neu(koerper(WIEG()));
  const K0 = (await gespeichert(p)).K;
  const bd = await blatt('d'), bk = await blatt('k'), bl = await blatt('l'), bb = await blatt('b');
  P.ok('Dips: 1RM max 123 = (80 + 10) × (1 + 11/30), Körpergewicht vom Schnitt am Tag (80), Zusatzgewicht 10', bd.figs === '10kg Zusatzgewicht | 123kg 1RM max | 2 Einheiten', bd.figs);
  P.ok('Dips: die Zeile der Einheit vor 10 Tagen rechnet mit 80 kg (1RM 123)', / 10 11 123$/.test(bd.karten[0].split(' # ')[1]), JSON.stringify(bd.karten));
  /* Prozent an der Einheit gegen letztes Mal bei gleichem Körpergewicht (80): 90 × (1 + 11/30) = 123 gegen 90 × (1 + 10/30) = 120 → +2,5 % (mit dem Gewicht je Tag wären es 123 / 114,67 = +7,3 %).
     Klimmzüge: gleiche Leistung → kein Prozent („gleich“ wird nicht gezeigt), obwohl die Waage 4 kg mehr zeigt (je Tag: +5,3 %) */
  P.ok('Dips: „+2,5 %“ gegen letztes Mal bei gleichem Körpergewicht', bd.karten[0].split(' # ')[0].endsWith('+2,5 %'), bd.karten[0]);
  P.ok('Klimmzüge: gleiche Leistung bei 4 kg mehr auf der Waage zeigt kein Plus', !/[+−]\d/.test(bk.karten[0].split(' # ')[0]), bk.karten[0]);
  P.ok('Klimmzüge ohne Zusatzgewicht: 1RM max 106,7 = 80 × (1 + 10/30)', bk.figs.includes('106,7kg 1RM max'), bk.figs);
  P.ok('Liegestütze: 65 % vom Körpergewicht (52 kg) → 1RM max 86,7', bl.figs.includes('86,7kg 1RM max'), bl.figs);
  P.ok('Gegenfall Bankdrücken ohne Körpergewicht: 1RM max 56 wie bisher', bb.figs === '40kg Höchstgewicht | 56kg 1RM max | 2 Einheiten', bb.figs);

  /* 2. Empfehlung mit der ganzen Last (heute 82,2 kg)
     Dips (6–10, zuletzt +10 × 11, oben angekommen): (82,2 + 10) × (1 + 11/30) = 126,01; mit +12,5: 126,01 / 94,7 = 1,3306 → 9,92 → 9. 1RM-Spalte: 94,7 × 1,3 = 123,1.
       (bis v302: +12,5 × 6, das untere Ende)
     Klimmzüge (8–12, zuletzt × 10): eine Wdh mehr → 11.
     Dips an Ringen (zuletzt vor 20 Tagen +20 × 8, Pause 14–27 Tage → 10 % der ganzen Last): 102,2 × 0,1 = 10,22 → 5 Schritte = 12,5 kg → +7,5 × 8 (bis v302: +17,5).
     Bankdrücken (Gegenfall): 40 × 12 → 56 / 42,5 → 9,5 → 42,5 × 9. */
  await starte('Körper');
  const s1 = await saetze(), z1 = await zeile();
  P.ok('Dips: +12,5 kg × 9 aus der ganzen Last (92,2 × 11 → 126,01 → mit 94,7 kg 9 Wdh), Grund „oben“; 1RM-Spalte 123,1', s1.d === '12,5×9' && s1['d:g'] === 'oben' && z1 === '12,5×9×123,1', JSON.stringify(s1) + ' ' + z1);
  P.ok('Klimmzüge ohne Zusatzgewicht: eine Wdh mehr (11), kein Sprung', s1.k === '×11' && s1['k:g'] === 'wdh', s1.k + ' ' + s1['k:g']);
  P.ok('Dips an Ringen nach 20 Tagen Pause: 10 % der ganzen Last (10,22 kg → 5 Schritte) → +7,5 × 8', s1.r === '7,5×8' && s1['r:g'] === 'pause:20', s1.r + ' ' + s1['r:g']);
  P.ok('Gegenfall Bankdrücken: 42,5 × 9 wie bisher', s1.b === '42,5×9' && s1['b:g'] === 'oben', s1.b);
  await abbrechen();
  P.ok('Ansehen und Training abbrechen ändern die gespeicherten Gym-Daten nicht', gleich((await gespeichert(p)).K, K0), '');

  /* 3. Rekord nur bei besserer Leistung. Training heute (82,2 kg):
     Dips +10 × 11 wie vor 10 Tagen: mit dem Gewicht je Tag 92,2 × (1 + 11/30) = 126,0 > 123, aber bei gleichem Gewicht 126,0 = 126,0 → kein Rekord (nur die Waage).
     Klimmzüge × 11 (vorher × 10): 82,2 × (1 + 11/30) = 112,3 > 106,67 und > 82,2 × (1 + 10/30) = 109,6 → Rekord.
     Bankdrücken 42,5 × 9 = 55,25 < 56 → kein Rekord. Also 1 Rekord; 2 von 3 Sätzen besser (Klimmzüge, Bankdrücken nicht: 55,25 < 56; Dips gleich) → 1 von 3. */
  await starte('Körper');
  await zahlWahl(p, '#l-w', 10); await zahlWahl(p, '#l-r', 11); await p.click('#l-items .chk'); await p.waitForTimeout(120);
  await reiter(1); await p.click('#l-items .chk'); await p.waitForTimeout(120);
  await reiter(4); await p.click('#l-items .chk'); await p.waitForTimeout(120);
  await p.click('#l-save'); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => document.querySelector('#rsheet').open))) { await p.click('#l-save'); await p.waitForTimeout(300); }
  const rb = await text(p, '#rs-body .fig'), rz = await text(p, '#rs-body [data-rs]');
  P.ok('Rückblick: 1 Rekord (Klimmzüge), Dips mit gleicher Leistung bei schwererem Körper ist keiner; 1 von 3 Sätzen besser', /\| 1 ?von 3 Satz besser \| 1 Rekord$/.test(rb), rb + ' · ' + rz);
  /* Gesamt: Schnitt der Prozente gegen letztes Mal bei gleichem Gewicht: Dips 0, Klimmzüge 112,34 / 109,6 − 1 = +2,5 %, Bankdrücken 55,25 / 56 − 1 = −1,34 % → (0 + 2,5 − 1,34) / 3 = +0,39 → „+0,4 %“ */
  P.ok('Rückblick: Gesamt +0,4 % (Dips gleich, Klimmzüge +2,5 %, Bankdrücken −1,3 %)', rb.startsWith('+0,4 % Gesamt'), rb);
  await p.click('#rs-ok'); await p.waitForTimeout(150);
  /* ganzer Weg: gespeichert ist nur das Zusatzgewicht; nach Neuladen dieselben Zahlen; Sicherung getrennt eingelesen ergibt dasselbe K */
  const K1 = (await gespeichert(p)).K;
  P.ok('gespeichert ist nur das Zusatzgewicht (Dips [10, 11], Klimmzüge [0, 11]), kein Körpergewicht am Satz', JSON.stringify(K1.log[tag(0)].d) === '[[10,11]]' && JSON.stringify(K1.log[tag(0)].k) === '[[0,11]]', JSON.stringify(K1.log[tag(0)]));
  await p.reload(); await p.waitForTimeout(300);
  const bd2 = await blatt('d');
  P.ok('nach Neuladen: Dips 1RM max 126 (heute 92,2 × 11), 3 Einheiten', bd2.figs === '10kg Zusatzgewicht | 126kg 1RM max | 3 Einheiten', bd2.figs);
  { const alles = await gespeichert(p); await neu(leer());
    await bereich(p, 'heute'); await p.setInputFiles('#bk-file', { name: 'sicherung.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(Object.assign({ app: 'takt', v: 1 }, alles))) }); await p.waitForTimeout(400);
    const nach = await gespeichert(p);
    P.ok('Sicherung getrennt eingelesen: Gym und Wiegungen gleich', gleich(nach.K, alles.K) && gleich(nach.W.entries, alles.W.entries), '');
    const bd3 = await blatt('d'); P.ok('… und dieselben Zahlen (1RM max 126)', bd3.figs === bd2.figs, bd3.figs); }

  /* 4. Schnitt über 14 Tage (Einstellung im Bereich Gewicht): heute 81,1 kg → Dips (91,1 × 11 → 124,5 / 93,6 → 9,9 → 9) +12,5 × 9, 1RM-Spalte (81,1 + 12,5) × 1,3 = 121,68 → 121,7 */
  { const d = koerper(WIEG()); d.E = { schnitt: 14 }; await neu(d); await starte('Körper');
    const z = await zeile(); P.ok('Schnitt über 14 Tage: 81,1 kg → 1RM-Spalte 121,7', z === '12,5×9×121,7', z); await abbrechen(); }

  /* 5. Ohne jede Wiegung zählt nur das Zusatzgewicht, die Empfehlung geht den alten Weg (unteres Ende): Dips 1RM max 10 × (1 + 11/30) = 13,67 → 13,7; +12,5 × 6.
     Liegestütze ohne Gewicht: Bestwert 20 Wdh, kein 1RM. Im Blatt „Übung bearbeiten“ steht der Hinweis. */
  await neu(koerper(null));
  const od = await blatt('d'), ol = await blatt('l');
  P.ok('ohne Wiegung: Dips nur aus dem Zusatzgewicht (1RM max 13,7), Liegestütze als Wiederholungen (Bestwert 20)', od.figs === '10kg Zusatzgewicht | 13,7kg 1RM max | 2 Einheiten' && ol.figs === '20Wdh Bestwert | 1 Einheit', od.figs + ' · ' + ol.figs);
  await starte('Körper'); const s5 = await saetze();
  P.ok('ohne Wiegung: Dips +12,5 × 6 (unteres Ende wie bisher), Dips an Ringen nach der Pause +17,5 × 8 (10 % vom Zusatzgewicht)', s5.d === '12,5×6' && s5.r === '17,5×8', s5.d + ' ' + s5.r);
  await abbrechen();
  { await blaetterZu(p); await kraft(); await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.click('#osheet [data-o="uebungen"]'); await p.waitForTimeout(60); await p.click('#osheet [data-k="ex"][data-id="l"]'); await p.waitForTimeout(200);
    await p.click('#xs-mehr'); await p.waitForTimeout(200);
    const t0 = await text(p, '#ub-mehr [data-ub="bw"]');
    P.ok('„Übung bearbeiten“ ohne Wiegung: Hinweis am Schalter', t0 === 'Körpergewicht zählt mit Ohne Wiegung zählt nur das Zusatzgewicht', t0); }
  /* ganzer Weg: eine Wiegung über den Bereich Gewicht eintragen → die Liegestütze rechnen rückwirkend mit 65 % davon; nach Neuladen gleich */
  { const d = koerper({ [tag(0)]: 80 }); await neu(d);
    const a = await blatt('l'); P.ok('eine Wiegung von heute gilt rückwirkend (vor der ersten Wiegung die erste): Liegestütze 52 × (1 + 20/30) = 86,7', a.figs.includes('86,7kg 1RM max'), a.figs);
    await p.reload(); await p.waitForTimeout(300); const b = await blatt('l'); P.ok('… nach Neuladen gleich', b.figs === a.figs, b.figs);
    await kraft(); await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.click('#osheet [data-o="uebungen"]'); await p.waitForTimeout(60); await p.click('#osheet [data-k="ex"][data-id="l"]'); await p.waitForTimeout(200);
    await p.click('#xs-mehr'); await p.waitForTimeout(200);
    const t1 = await text(p, '#ub-mehr [data-ub="bw"]');
    P.ok('„Übung bearbeiten“ mit Wiegung: „Schnitt deiner Wiegungen, davon 65 %“', t1 === 'Körpergewicht zählt mit Schnitt deiner Wiegungen, davon 65 %', t1); }

  /* 5b. Leichte Woche „weniger Gewicht“ (10 %) mit der ganzen Last: Dips zuletzt +10 × 11, heute 82,2 kg → 92,2 × 0,1 = 9,22 → 4 Schritte = 10 kg → ohne Zusatzgewicht × 10
     (Wdh höchstens das obere Ende 10; bis v302: 10 % von 10 kg = 1 kg, ein Schritt wäre mehr als das Doppelte → +10 × 7). Gegenfall Bankdrücken 40 × 12: 4 kg → 2 Schritte → 35 × 12. */
  { const d = koerper(WIEG()); d.K.dl = { [tag(1)]: tag(-5) }; d.E = { dla: 'g' }; await neu(d); await starte('Körper'); const s = await saetze();
    P.ok('leichte Woche, weniger Gewicht: Dips ohne Zusatzgewicht × 10 (10 % der ganzen Last), Bankdrücken 35 × 12', s.d === '×10' && s['d:g'] === 'dl:g' && s.b === '35×12', s.d + ' ' + s['d:g'] + ' ' + s.b);
    await abbrechen(); }

  /* 6. Großer Schritt (ohne Körpergewicht)
     Regel: Der Schritt kommt, wenn mit dem neuen Gewicht höchstens zwei Wdh zum unteren Ende fehlen (bei 8–12 also ab 6); gezeigt wird dann wie bisher mindestens das untere Ende.
     Seitheben 10 × 12, 10, 9 (8–12, Schritt 2,5): 14 / 12,5 → 3,6 → 3 < 6 → Gewicht bleibt, führender Satz 13; Abfall bei ihm 1 (Unterschiede 2 und 1, der kleinere mittlere)
       → Satz 2: 13 − 1 = 12, höchstens einer mehr als letztes Mal (10) → 11; Satz 3: 13 − 2 = 11, höchstens 10 → 10. (bis v302: 12,5 × 8, 2, 1)
     Bankdrücken 40 × 12, 10, 8 (Gegenfall): 42,5 × 9, 7, 5 wie bisher.
     Hammercurls 20 × 12 (Gegenfall, üblicher Schritt): 28 / 22,5 → 7,3 → 7 ≥ 6 → 22,5 × 8 wie bisher.
     Curls 10 × 15: 15 / 12,5 → 6,0 → 6 → reicht: 12,5 × 8.
     Frontheben 10 × 14: 14,67 / 12,5 → 5,2 → 5 < 6 → 10 × 15.
     Facepulls 5 × 20 (acht über dem oberen Ende): Schritt in jedem Fall, ehrliche Zahl 8,33 / 7,5 → 3,3 → 7,5 × 3.
     Trizeps 5 × 19: 8,17 / 7,5 → 2,7 < 6, noch nicht 20 → 5 × 20.
     Butterfly 10 × 10 mit 3 in Reserve (zählt wie 12): 14 / 12,5 → 3 < 6 → 10 × 12. */
  await neu(schritte());
  await starte('Schritte'); const s6 = await saetze();
  P.ok('Seitheben 10 × 12: Schritt auf 12,5 wäre zu groß → 10 × 13, 11, 10 mit Grund „gross“', s6.s === '10×13 10×11 10×10' && s6['s:g'] === 'gross gross gross', s6.s + ' ' + s6['s:g']);
  P.ok('Gegenfall Bankdrücken 40 × 12, 10, 8 → 42,5 × 9, 7, 5', s6.b === '42,5×9 42,5×7 42,5×5' && s6['b:g'] === 'oben oben oben', s6.b);
  P.ok('Gegenfall Hammercurls 20 × 12 → 22,5 × 8 wie bisher (7 Wdh nach der Rechnung, zwei dürfen fehlen)', s6.h === '22,5×8' && s6['h:g'] === 'oben', s6.h + ' ' + s6['h:g']);
  P.ok('Curls 10 × 15: jetzt reicht es (6 nach der Rechnung) → 12,5 × 8', s6.c === '12,5×8' && s6['c:g'] === 'oben', s6.c);
  P.ok('Frontheben 10 × 14: noch nicht (5 nach der Rechnung) → 10 × 15', s6.v === '10×15' && s6['v:g'] === 'gross', s6.v + ' ' + s6['v:g']);
  P.ok('Facepulls 5 × 20 (acht über dem oberen Ende): 7,5 × 3, die ehrliche Zahl', s6.f === '7,5×3' && s6['f:g'] === 'oben', s6.f);
  P.ok('Trizeps 5 × 19: noch eine Wdh → 5 × 20', s6.t === '5×20' && s6['t:g'] === 'gross', s6.t);
  P.ok('Butterfly 10 × 10 mit 3 in Reserve: 10 × 12', s6.y === '10×12' && s6['y:g'] === 'gross', s6.y);
  const w6 = await warum();
  P.ok('„Warum“ beim großen Schritt: ein Satz mit dem Schritt und dem Ziel', w6 === '+2,5 kg wäre noch zu viel: erst 13 Wdh', w6);
  /* im Training: Satz 1 mit 14 Wdh (zwei über dem oberen Ende). 10 × 14 → 14,67 / 12,5 → 5,2 → 5 < 6: kein Sprung mitten im Training; Satz 2: 14 − 2 (Abstand letztes Mal 12 → 10) = 12;
     Satz 3: 14 − 3 (Abstand letztes Mal 12 → 9) = 11 */
  await zahlWahl(p, '#l-r', 14); await p.click('#l-items .chk'); await p.waitForTimeout(150);
  const s7 = await saetze();
  P.ok('Seitheben 10 × 14 geschafft: die nächsten Sätze bleiben bei 10 kg (12, 11), kein Sprung auf 12,5', s7.s === '10×14 10×12 10×11', s7.s + ' ' + s7['s:g']);
  /* Gegenfall im Training: Bankdrücken 42,5 × 14 → 62,33 / 45 → 11,6 → 11 ≥ 8: Sprung auf 45, minus Abstand 2 → 45 × 9 */
  await reiter(1); await zahlWahl(p, '#l-r', 14); await p.click('#l-items .chk'); await p.waitForTimeout(150);
  const s8 = await saetze();
  P.ok('Gegenfall Bankdrücken 42,5 × 14 geschafft: Sprung auf 45 × 9 wie bisher', /^42,5×14 45×9 /.test(s8.b), s8.b + ' ' + s8['b:g']);
  await abbrechen();

  if (o) { fehler.push(...o.fehler); await o.browser.close(); }
  await P.ende(null, fehler);
});
