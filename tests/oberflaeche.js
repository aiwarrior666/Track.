// Oberfläche: Funde des Audits v329 (AUDIT-V329.md), je Fund eine Prüfung, die am Stand v329 rot ist.
// Mit ALT=<ordner mit index.html> läuft dieselbe Reihe gegen einen älteren Stand (muss dort rot sein).
// Die Uhr steht fest: Mittwoch, 9.12.2026, 10:00. Alle Werte sind erfunden.
const { pad, oeffnen, bereich, gespeichert, blaetterZu, pruefer, lauf } = require('./lib');
const URL = process.env.ALT ? 'file://' + process.env.ALT.replace(/\/$/, '') + '/index.html' : undefined;
const UHR = new Date(2026, 11, 9, 10, 0);
const vor = n => { const d = new Date(2026, 11, 9 - n, 12); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const HUELLE = '(' + (() => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; }) + ')()';
const kurz = (page, ms) => page.waitForTimeout(ms || 200);
const leer = o => Object.assign({ S: { routines: [], running: null }, LY: {}, T: { runs: {}, hk: {}, vo: {}, kp: {} }, E: {} }, o);
const auf = (daten, o = {}) => oeffnen(Object.assign({ daten, uhr: UHR, url: URL }, o));
const reiter = async (page, b, v) => { await bereich(page, b); const k = await page.$('#v-' + b + ' .subtabs [data-v="' + v + '"]'); if (k) await k.click(); await kurz(page); };
/* Beschriftung eines Graphen mit eigener Spalte: Werte links, Daten unten (Text, Stelle, Strich) */
const achse = (page, sel) => page.evaluate(q => { const s = document.querySelector(q); if (!s) return null; const t = [...s.querySelectorAll('text.g-ax')], d = t.filter(e => e.getAttribute('text-anchor')), st = [...s.querySelectorAll('.g-tick')];
  return { y: t.filter(e => !e.getAttribute('text-anchor')).map(e => e.textContent), d: d.map(e => e.textContent), letztes: +d[d.length - 1].getAttribute('x'), strich: +st[st.length - 1].getAttribute('x1') }; }, sel);
/* Seite eines Laufs öffnen (Cardio, Liste „Läufe“) */
const laufAuf = async (page, id) => { await blaetterZu(page); await reiter(page, 'training', 'cardio'); const q = '#v-training [data-t="lauf"][data-id="' + id + '"]'; if (!(await page.$(q))) { await page.click('#v-training [data-fold="laeufe"]'); await kurz(page, 100); } await page.click(q); await kurz(page, 350); };
const einmalig = l => l.length >= 2 && new Set(l).size === l.length;

lauf(async () => {
  const p = pruefer('Oberfläche' + (URL ? ' (ALT)' : ''));

  /* ---------- Graphen: Achsen ---------- */
  {
    const runs = {}, kp = {}, vo = {}, we = {};
    for (let i = 0; i < 14; i++) runs['r' + i] = { d: vor(i * 7 + 1), m: 5000, s: 1800, hr: 172 + (i % 3), a: 'z2' };   // Effizienz 0,96 bis 0,97: Spanne kleiner als die Beschriftung zeigen kann
    for (let i = 0; i < 95; i++) { kp[vor(i)] = { rp: 52 + (i % 9 === 0 ? 1 : 0) }; if (i % 9 === 0) vo[vor(i)] = Math.round((47 + i * 0.002) * 10) / 10; }
    for (let i = 0; i < 90; i += 3) we[vor(i)] = 80 + i / 12.5;   // Spanne 7 kg: bis v329 Schritt 2,5 mit „80 · 83 · 85 · 88 kg“
    const { browser, page, fehler } = await auf(leer({ T: { runs, hk: {}, vo, kp }, W: { entries: we, goal: null } }));
    await reiter(page, 'training', 'fort');
    for (const [k, zr] of [['eff', '4w'], ['eff', '3m'], ['rp', '3m'], ['vo', '3m']]) {
      await page.click('#v-training [data-t="fzr"][data-v="' + zr + '"]'); await kurz(page, 100);
      if (!(await page.$('#v-training [data-t="feb"][data-v="' + k + '"]'))) continue;
      await page.click('#v-training [data-t="feb"][data-v="' + k + '"]'); await kurz(page, 500);
      const a = await achse(page, '#an-body .a-graph svg');
      p.ok('Achse ' + k + ' ' + zr + ': kein Wert steht zweimal da', a && einmalig(a.y), JSON.stringify(a));
      p.ok('… das letzte Datum steht unter seinem Strich am rechten Rand', a && Math.abs(a.letztes - 344) < 0.6 && a.strich > 344, JSON.stringify(a));
      p.ok('… Datum in deutscher Form („22. Nov“, nicht „22 Nov.“)', a && a.d.every(t => t === 'heute' || /^\d+\. [^\s.]+$/.test(t)), a && a.d.join(' | '));
      await blaetterZu(page); await kurz(page, 100);
    }
    await reiter(page, 'gewicht', 'gewicht'); await page.click('#v-gewicht .a-range [data-r="90"]'); await kurz(page);
    const g = await achse(page, '#v-gewicht .a-graph svg');
    const z = g ? g.y.map(t => parseFloat(t.replace(',', '.'))) : [], sch = z.slice(1).map((v, i) => +(v - z[i]).toFixed(3));
    p.ok('Gewicht: die Werte der Achse haben gleiche Abstände (nichts falsch gerundet)', z.length >= 3 && new Set(sch).size === 1, g && g.y.join(' '));
    if (fehler.length) p.ok('Achsen: keine Fehler', false, fehler.join(' | '));
    await browser.close();
  }
  {
    /* Über ein Jahr: Monat und Jahr */
    const vo = {}; for (let i = 0; i <= 700; i += 50) vo[vor(i)] = 45 + i / 100;
    const { browser, page } = await auf(leer({ T: { runs: {}, hk: {}, vo, kp: Object.fromEntries([...Array(20)].map((_, i) => [vor(i), { rp: 50 + i % 4 }])) } }));
    await reiter(page, 'training', 'fort'); await page.click('#v-training [data-t="fzr"][data-v="alle"]'); await kurz(page, 100);
    await page.click('#v-training [data-t="feb"][data-v="vo"]'); await kurz(page, 500);
    const a = await achse(page, '#an-body .a-graph svg');
    p.ok('Graph über zwei Jahre: die Daten nennen das Jahr', a && a.d[0] === 'Jan 25' && a.d.slice(0, -1).every(t => /^[A-ZÄ][a-zä]{2} \d\d$/.test(t)), a && a.d.join(' | '));
    await browser.close();
  }

  /* ---------- Gewicht: „Seit …“ vergleicht Schnitt mit Schnitt ----------
     Erstes Wiegen 84,0 (Ausreißer), danach 60 Tage lang 80,0. Schnitt der ersten Woche (7 Werte: 84 + 6 · 80) ÷ 7 = 80,57 → −0,6 kg; bis v329 −4,0 kg. Gegenfall: erst seit 5 Tagen → gegen das erste Wiegen. */
  {
    const e = n => { const w = {}; for (let i = n; i >= 0; i--) w[vor(i)] = i === n ? 84 : 80; return leer({ W: { entries: w, goal: null } }); };
    const seit = async n => { const { browser, page } = await auf(e(n)); await reiter(page, 'gewicht', 'gewicht'); const t = await page.$$eval('#v-gewicht .a-liste .kv, #v-gewicht .a-liste > *', l => l.map(x => x.innerText.replace(/\s+/g, ' ')).find(x => /^Seit/.test(x)) || ''); await browser.close(); return t; };
    const lang = await seit(60), jung = await seit(5);
    p.ok('Gewicht „Seit …“: Schnitt gegen Schnitt, ein Ausreißer am ersten Tag zählt nicht voll (−0,6 kg)', /−0,6 kg/.test(lang), lang);
    p.ok('… Gegenfall, erst fünf Tage: gegen das erste Wiegen (Schnitt 80,7: −3,3 kg)', /−3,3 kg/.test(jung), jung);
  }

  /* ---------- Cardio ---------- */
  {
    const v = Array(90).fill(100), pu = Array(90).fill(150); for (let i = 0; i < 90; i++) v[i] = 100 + (i % 5) - 2; v[40] = 45;   // gleichmäßig 10 km/h, ein Halt an der Ampel
    const trab = Array.from({ length: 90 }, (_, i) => i % 9 < 6 ? 140 : 80);   // Gegenfall: Intervalle mit Trabpausen
    const runs = { a: { d: vor(1), m: 5000, s: 1800, hr: 150, a: 'z2', h: 'H-1', dv: 3, ku: { z: 20, v, p: pu } }, b: { d: vor(2), m: 5000, s: 1800, hr: 160, a: 'is', h: 'H-2', dv: 3, ku: { z: 20, v: trab, p: pu } },
      c: { d: vor(9), m: 5000, s: 1500, a: 'tp' }, e: { d: vor(5), m: 5000, s: 1450, a: 'tp' } };
    const seite = async (art, id) => { const x = await auf(leer({ T: { runs, hk: {}, vo: {}, kp: {} }, E: { cArt: art } })); await laufAuf(x.page, id);
      const r = await x.page.evaluate(() => { const s = document.querySelector('#an-body svg.l-k'); return s ? { t: [...s.querySelectorAll('text')].slice(0, 2).map(e => e.textContent), txt: document.querySelector('#an-body').innerText } : null; });
      if (x.fehler.length) p.ok('Cardio: keine Fehler', false, x.fehler.join(' | ')); await x.browser.close(); return r; };
    const a = await seite('z2', 'a'), b = await seite('is', 'b');
    const sek = t => { const q = t.split(':'); return +q[0] * 60 + +q[1]; };
    p.ok('Tempokurve: ein Halt an der Ampel drückt die Kurve nicht platt (Achse endet beim Rest des Laufs)', a && sek(a.t[1]) < 420, a && a.t.join(' bis '));
    p.ok('… Gegenfall Trabpausen: die Achse zeigt sie ganz (7:30)', b && b.t[1] === '7:30', b && b.t.join(' bis '));
    p.ok('Lauf ohne Strecke: kein Hinweis auf eine Karte, die es nicht gibt', a && !/Stelle auf der Karte/.test(a.txt));
    /* Tempoläufe ohne Uhrwerte, gewählt ist die Schrittfrequenz: Die Karte zeigt den ersten vorhandenen Wert statt „Ab zwei Läufen …“ */
    const x = await auf(leer({ T: { runs, hk: {}, vo: {}, kp: {} }, E: { cArt: 'tp', cMet: 'sf' } })); await reiter(x.page, 'training', 'cardio');
    const t = await x.page.$eval('#v-training', e => (/Ab zwei Läufen/.test(e.innerText) ? 'leer' : 'ok') + ' ' + [...e.querySelectorAll('svg')].map(q => q.getAttribute('aria-label')).filter(q => /der letzten/.test(q || '')).join());
    p.ok('Karte „Letzte Läufe“: ohne den gewählten Uhrwert zeigt sie die Pace', t === 'ok Pace der letzten 2 Läufe', t);
    await x.browser.close();
  }
  {
    /* Statistik im Jahr: bei der Pace steht der schnellste Monat oben */
    const runs = {}; [9, 10, 11].forEach((m, i) => { runs['p' + i] = { d: '2026-' + pad(m) + '-05', m: 5000, s: 1800 - i * 150, a: 'z2' }; });
    const { browser, page } = await auf(leer({ T: { runs, hk: {}, vo: {}, kp: {} }, E: { cArt: 'z2', cStat: 'pace' } }));
    await reiter(page, 'training', 'cardio'); await page.evaluate(() => { const b = document.querySelector('#v-training [data-t="mode"][data-m="year"], #v-training [data-t="mode"][data-v="year"]'); if (b) b.click(); }); await kurz(page, 300);
    const t = await page.evaluate(() => { const s = [...document.querySelectorAll('#v-training svg')].find(x => /Pace je Monat/.test(x.getAttribute('aria-label') || '')); if (!s) return null; return [...s.querySelectorAll('text')].filter(e => /^\d+:\d\d$/.test(e.textContent)).map(e => [+e.getAttribute('y'), e.textContent]).sort((a, b) => a[0] - b[0]).map(q => q[1]); });
    const sek = q => { const z = q.split(':'); return +z[0] * 60 + +z[1]; };
    p.ok('Pace je Monat: oben steht die schnellere Pace, wie auf jeder anderen Kurve', t && t.length >= 2 && sek(t[0]) < sek(t[t.length - 1]), t && t.join(' '));
    await browser.close();
  }
  {
    /* Zwei ähnliche Läufe aus Health am selben Tag; der erste wird berichtigt, dann kommt der zweite: beide bleiben. Dazu ein Lauf von Hand ohne Puls: der Puls kommt aus Health, Strecke und Dauer bleiben */
    const U = n => '0000000' + n + '-0000-4000-8000-000000000000', t0 = new Date(2026, 11, 8, 8, 0).getTime(), t7 = new Date(2026, 11, 7, 8, 0).getTime();
    const { browser, page } = await auf(leer({ T: { runs: { h: { d: vor(2), m: 5000, s: 1500, a: 'z2' } }, hk: {}, vo: {}, kp: {} }, E: { cArt: 'z2', lNext: 'z2' } }), { skript: HUELLE });
    await page.evaluate(x => { window.TrackHuelle.info({ app: '4.5', health: 'an' }); window.TrackHuelle.laeufe([{ id: x.id, t: x.t, m: 5000, s: 1500, hr: 150 }]); }, { id: U(1), t: t0 }); await kurz(page);
    const id = Object.entries((await gespeichert(page)).T.runs).find(q => q[1] && q[1].h)[0];
    await laufAuf(page, id); await page.click('#an-body [data-t="edit"]'); await kurz(page, 400);
    await page.fill('#t-hr', '155'); await page.evaluate(() => document.querySelector('#t-hr').closest('form').requestSubmit()); await kurz(page, 300);
    const zw = (await gespeichert(page)).T.runs[id];
    await page.evaluate(x => window.TrackHuelle.laeufe(x), [{ id: U(2), t: t0 + 36e5 * 9, m: 5050, s: 1520, hr: 152 }, { id: U(3), t: t7, m: 5080, s: 1510, hr: 148 }]); await kurz(page, 300);
    const r = (await gespeichert(page)).T.runs, l = Object.values(r).filter(Boolean);
    p.ok('berichtigter Lauf behält seine Herkunft, die Kennung geht (sonst überschriebe Health die Korrektur)', zw && zw.hr === 155 && !zw.h, JSON.stringify(zw));
    p.ok('ein zweiter Lauf am selben Tag geht nach der Korrektur des ersten nicht verloren', l.filter(x => x.d === vor(1)).length === 2, JSON.stringify(l));
    p.ok('Lauf von Hand ohne Puls: der Puls kommt aus Health dazu, Strecke und Dauer bleiben, nichts doppelt', r.h && r.h.hr === 148 && r.h.m === 5000 && r.h.s === 1500 && l.filter(x => x.d === vor(2)).length === 1, JSON.stringify(r.h));
    await browser.close();
  }

  await p.ende();
});
