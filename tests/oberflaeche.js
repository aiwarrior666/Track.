// Oberfläche: Funde des Audits v329 (AUDIT-V329.md), je Fund eine Prüfung, die am Stand v329 rot ist.
// Mit ALT=<ordner mit index.html> läuft dieselbe Reihe gegen einen älteren Stand (muss dort rot sein).
// Die Uhr steht fest: Mittwoch, 9.12.2026, 10:00. Alle Werte sind erfunden.
const { pad, oeffnen, bereich, cardioBlatt, gespeichert, blaetterZu, pruefer, lauf } = require('./lib');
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
/* Seite eines Laufs öffnen (Cardio, seit dem großen Umbau 25.12. die Liste im Blatt „Alle Läufe“) */
const laufAuf = async (page, id) => { await blaetterZu(page); await cardioBlatt(page); await page.click('#an-body [data-t="lauf"][data-id="' + id + '"]'); await kurz(page, 350); };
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
      p.ok('… der letzte Strich steht am rechten Rand, sein Datum 16 vor der Kante (25.12., B)', a && Math.abs(a.letztes - 314) < 0.6 && Math.abs(a.strich - 327) < 0.6, JSON.stringify(a));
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
    const x = await auf(leer({ T: { runs, hk: {}, vo: {}, kp: {} }, E: { cArt: 'tp', cMet: 'sf' } })); await cardioBlatt(x.page);
    const t = await x.page.$eval('#an-body', e => (/Ab zwei Läufen/.test(e.innerText) ? 'leer' : 'ok') + ' ' + [...e.querySelectorAll('svg')].map(q => q.getAttribute('aria-label')).filter(q => /der letzten/.test(q || '')).join());
    p.ok('Karte „Letzte Läufe“: ohne den gewählten Uhrwert zeigt sie die Pace', t === 'ok Pace der letzten 2 Läufe', t);
    await x.browser.close();
  }
  {
    /* Statistik im Jahr: bei der Pace steht der schnellste Monat oben */
    const runs = {}; [9, 10, 11].forEach((m, i) => { runs['p' + i] = { d: '2026-' + pad(m) + '-05', m: 5000, s: 1800 - i * 150, a: 'z2' }; });
    const { browser, page } = await auf(leer({ T: { runs, hk: {}, vo: {}, kp: {} }, E: { cArt: 'z2', cStat: 'pace' } }));
    await cardioBlatt(page); await page.click('#an-body [data-t="mode"][data-v="year"]'); await kurz(page, 300);
    const t = await page.evaluate(() => { const s = [...document.querySelectorAll('#an-body svg')].find(x => /Pace pro Monat/.test(x.getAttribute('aria-label') || '')); if (!s) return null; return [...s.querySelectorAll('text')].filter(e => /^\d+:\d\d$/.test(e.textContent)).map(e => [+e.getAttribute('y'), e.textContent]).sort((a, b) => a[0] - b[0]).map(q => q[1]); });
    const sek = q => { const z = q.split(':'); return +z[0] * 60 + +z[1]; };
    p.ok('Pace pro Monat: oben steht die schnellere Pace, wie auf jeder anderen Kurve', t && t.length >= 2 && sek(t[0]) < sek(t[t.length - 1]), t && t.join(' '));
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

  /* ---------- Gym ---------- */
  {
    const plan = items => ({ p: { n: 'Oben', o: 1, items } }), ex = { a: { n: 'Bankdrücken', st: 2.5 }, b: { n: 'Rudern', st: 2.5 }, c: { n: 'Curls', st: 2.5 } };
    const gym = (items, log, meta, live) => leer({ E: { pz: 90, bereiche: undefined }, K: { ex, live: live || null, log: log || {}, meta: meta || {}, plans: plan(items), drAlt: '2000-01-01', res: 0 } });
    const start = async d => { const x = await auf(d); await reiter(x.page, 'training', 'kraft'); await blaetterZu(x.page); await x.page.click('#v-training [data-k="start"]'); await kurz(x.page, 300); return x; };
    const saetze = page => page.evaluate(() => JSON.parse(localStorage.getItem('takt.v1')).K.live.items[0].sets.map(s => (s.w || '0') + '×' + s.r + (s.done ? '✓' : '')).join(' '));
    const haken = async (page, j) => { await page.click('#l-items [data-la="done"][data-s="' + j + '"]'); await kurz(page, 120); };
    const wdh = async (page, j, v, f = 'r') => { await page.evaluate(([j, f]) => { const b = document.querySelector('#l-items [data-la="num"][data-s="' + j + '"][data-f="' + f + '"]'); if (b) b.click(); else { document.querySelector('#l-items [data-la="sel"][data-s="' + j + '"]').click(); document.querySelector('#l-items [data-la="num"][data-s="' + j + '"][data-f="' + f + '"]').click(); } }, [j, f]); await kurz(page, 120); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await kurz(page, 150); };
    const menu = async (page, a) => { if (!(await page.$('.lx-pm'))) { await page.click('#l-items [data-la="menu"]'); await kurz(page, 100); } await page.click('.lx-pm [data-la="' + a + '"]'); await kurz(page, 150); };
    const ende = async page => { await blaetterZu(page).catch(() => {}); };
    const t3 = vor(3), mitD = { log: { [t3]: { a: [[80, 10], [80, 8], [60, 8]] } }, meta: { [t3]: { dur: 3600, plan: 'p', dr: ['a'] } } };

    let x = await start(gym([{ id: 'a', sets: 4, dr: 1 }], mitD.log, mitD.meta)), t = await saetze(x.page);
    p.ok('ein Satz mehr im Plan mit Dropsatz: drei normale Sätze, ein Dropsatz', /^80×\d+ 80×\d+ 80×\d+ 60×\d+$/.test(t), t); await x.browser.close();
    x = await start(gym([{ id: 'a', sets: 3 }], mitD.log, mitD.meta)); t = await saetze(x.page);
    p.ok('Dropsatz im Plan aus: der dritte Satz bekommt das volle Gewicht', /^80×\d+ 80×\d+ 80×\d+$/.test(t), t); await x.browser.close();
    x = await start(gym([{ id: 'a', sets: 3, dr: 1 }], mitD.log, mitD.meta)); t = await saetze(x.page);
    p.ok('… Gegenfall, alles wie letztes Mal: Dropsatz bleibt 60 kg', /^80×11 80×\d+ 60×\d+$/.test(t), t);
    await haken(x.page, 0); await menu(x.page, 'drop'); t = await saetze(x.page);
    p.ok('Dropsatz im Training aus: der letzte Satz bekommt das volle Gewicht', /^80×11✓ 80×\d+ 80×\d+$/.test(t), t);
    await menu(x.page, 'drop'); t = await saetze(x.page);
    p.ok('… und wieder an: Dropsatz wie zuvor', /^80×11✓ 80×\d+ 60×\d+$/.test(t), t); await x.browser.close();

    /* selbst gewählte Werte überstehen den Schalter vor dem ersten Haken */
    x = await start(gym([{ id: 'a', sets: 3 }], { [t3]: { a: [[80, 10], [80, 9], [80, 8]] } }, { [t3]: { dur: 3600, plan: 'p' } }));
    await wdh(x.page, 0, 6); await menu(x.page, 'drop'); t = await saetze(x.page);
    p.ok('Dropsatz an vor dem ersten Haken: Satz 1 behält seine 6 Wdh', /^80×6 80×\d+ 60×\d+$/.test(t), t); await x.browser.close();

    /* Erst abhaken, dann berichtigen, muss dasselbe geben wie erst berichtigen, dann abhaken */
    const drei = gym([{ id: 'a', sets: 3 }], { [t3]: { a: [[80, 10], [80, 9], [80, 8]] } }, { [t3]: { dur: 3600, plan: 'p' } });
    for (const v of [7, 15]) {
      x = await start(drei); await wdh(x.page, 0, v); await haken(x.page, 0); const soll = await saetze(x.page); await x.browser.close();
      x = await start(drei); await haken(x.page, 0); await wdh(x.page, 0, v); const ist = await saetze(x.page);
      p.ok('Satz abgehakt, dann auf ' + v + ' berichtigt: die nächsten Sätze wie bei richtiger Eingabe', ist === soll, ist + ' statt ' + soll);
      await haken(x.page, 0); await wdh(x.page, 0, 11); await haken(x.page, 0); const z = await saetze(x.page); await x.browser.close();
      x = await start(drei); await haken(x.page, 0); const s11 = await saetze(x.page);
      p.ok('… Haken weg, 11 eingetragen, neu abgehakt: wie von Anfang an', z === s11, z + ' statt ' + s11); await x.browser.close();
    }
    x = await start(drei); await haken(x.page, 0); await wdh(x.page, 1, 5); await wdh(x.page, 0, 7); t = await saetze(x.page);
    p.ok('… Gegenfall: einen selbst geänderten Satz lässt die App stehen', / \d[\d,]*×5 /.test(t), t); await x.browser.close();

    /* „−“ nimmt keinen erledigten Satz; ausgelassener Dropsatz: Satz 2 bleibt ein normaler Satz */
    x = await start(gym([{ id: 'a', sets: 3, dr: 1 }], mitD.log, mitD.meta));
    await haken(x.page, 0); await haken(x.page, 1); await menu(x.page, 'rmset'); await x.page.evaluate(() => { const b = document.querySelector('.lx-pm [data-la="rmset"]') || (document.querySelector('#l-items [data-la="menu"]').click(), document.querySelector('.lx-pm [data-la="rmset"]')); b.click(); }); await kurz(x.page);
    t = await saetze(x.page); p.ok('„Satz weniger“ nimmt den offenen Satz, aber keinen abgehakten', t.split(' ').length === 2 && (t.match(/✓/g) || []).length === 2, t); await x.browser.close();
    x = await start(gym([{ id: 'a', sets: 3, dr: 1 }], mitD.log, mitD.meta)); await haken(x.page, 0); await haken(x.page, 1);
    await x.page.evaluate(() => document.querySelector('#lform').requestSubmit()); await kurz(x.page, 400);
    let g = (await gespeichert(x.page)).K; p.ok('Dropsatz ausgelassen und beendet: die Einheit hat keinen Dropsatz', g.log[vor(0)].a.length === 2 && Array.isArray(g.meta[vor(0)].dr) && !g.meta[vor(0)].dr.length, JSON.stringify(g.meta[vor(0)]));
    const w = await x.page.evaluate(() => { const b = [...document.querySelectorAll('#rsheet button, #rsheet [data-rs]')].find(b => /Weiter trainieren/.test(b.textContent)); if (b) b.click(); return !!b; }); await kurz(x.page, 400);
    g = (await gespeichert(x.page)).K; p.ok('… „Weiter trainieren“: der offene Satz steht wieder als Dropsatz da', w && g.live && g.live.items[0].dr === 1 && g.live.items[0].sets.length === 3, JSON.stringify(g.live && g.live.items)); await x.browser.close();
    x = await start(gym([{ id: 'a', sets: 3, dr: 1 }], mitD.log, mitD.meta)); for (const j of [0, 1, 2]) await haken(x.page, j);
    await x.page.evaluate(() => document.querySelector('#lform').requestSubmit()); await kurz(x.page, 400);
    g = (await gespeichert(x.page)).K; p.ok('… Gegenfall, Dropsatz gemacht: nichts Zusätzliches gespeichert, der Plan sagt es', g.log[vor(0)].a.length === 3 && !g.meta[vor(0)].dr, JSON.stringify(g.meta[vor(0)])); await x.browser.close();

    /* „Einheit ändern“: Dropsatz weg heißt keiner mehr an diesem Tag; Dauer 0 heißt keine Angabe; ändert er nichts daran, bleibt beides */
    const aendern = async f => { const y = await auf(gym([{ id: 'a', sets: 3, dr: 1 }], mitD.log, mitD.meta)); await reiter(y.page, 'training', 'kraft'); await y.page.click('#v-training [data-k="ordnen"]'); await kurz(y.page, 300); await y.page.click('#osheet [data-o="einheiten"]'); await kurz(y.page, 150); await y.page.click('#osheet [data-k="day"][data-d="' + vor(3) + '"]'); await kurz(y.page, 300); await y.page.click('#rs-edit'); await kurz(y.page, 300);
      await f(y.page); await y.page.evaluate(() => document.querySelector('#kform').requestSubmit()); await kurz(y.page, 300); const k = (await gespeichert(y.page)).K; await y.browser.close(); return k; };
    g = await aendern(async q => { await q.click('#kform [data-ka="rmset"][data-s="2"]'); await kurz(q); });
    p.ok('Einheit ändern, Dropsatz gelöscht: die Übung hat an dem Tag keinen mehr, Dauer und Plan bleiben', JSON.stringify(g.meta[t3]) === JSON.stringify({ dur: 3600, plan: 'p', dr: [] }) && g.log[t3].a.length === 2, JSON.stringify(g.meta[t3]));
    g = await aendern(async q => { await q.click('#kform [data-ka="rmset"][data-s="1"]'); await kurz(q); });
    p.ok('… Gegenfall, normaler Satz gelöscht: der Dropsatz bleibt einer', JSON.stringify(g.meta[t3].dr) === '["a"]', JSON.stringify(g.meta[t3]));
    g = await aendern(async q => { await q.click('#k-dur'); await kurz(q, 150); await q.keyboard.type('0'); await q.keyboard.press('Enter'); await kurz(q, 150); });
    p.ok('Dauer auf 0: keine Angabe mehr', g.meta[t3].dur === 0 && g.meta[t3].plan === 'p', JSON.stringify(g.meta[t3]));

    /* Supersatz endet, wenn seine letzte Übung geht */
    x = await start(gym([{ id: 'a', sets: 2, su: 1 }, { id: 'b', sets: 2 }, { id: 'c', sets: 2 }]));
    await x.page.click('[data-la="tab"][data-i="1"]'); await kurz(x.page, 100); await menu(x.page, 'rm'); await x.page.evaluate(() => { const b = document.querySelector('.lx-pm [data-la="rm"]') || (document.querySelector('#l-items [data-la="menu"]').click(), document.querySelector('.lx-pm [data-la="rm"]')); b.click(); }); await kurz(x.page);
    g = (await gespeichert(x.page)).K.live.items; if (g.length === 3) { await x.page.evaluate(() => { const b = document.querySelector('.lx-pm [data-la="rm"]'); if (b) b.click(); }); await kurz(x.page); g = (await gespeichert(x.page)).K.live.items; }
    p.ok('Übung am Ende eines Supersatzes entfernt: die davor hängt nicht an der nächsten', g.length === 2 && g[0].id === 'a' && !g[0].su, JSON.stringify(g.map(o => [o.id, o.su]))); 
    await x.browser.close();
    /* Übung löschen: steht sie im laufenden Training, geht es nicht; sonst sagt der Knopf, wie viele Einheiten sie verlieren */
    const weg = async live => { const y = await auf(gym([{ id: 'a', sets: 3, dr: 1 }], mitD.log, mitD.meta, live)); await blaetterZu(y.page); await kurz(y.page); await reiter(y.page, 'training', 'kraft'); await y.page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await y.page.click('#v-training [data-k="ordnen"]'); await kurz(y.page, 300);
      await y.page.click('#osheet [data-o="uebungen"]'); await kurz(y.page, 150); await y.page.click('#osheet [data-k="ex"][data-id="a"]'); await kurz(y.page, 300); await y.page.click('#xs-mehr'); await kurz(y.page, 200); await y.page.click('#ub-del'); await kurz(y.page, 100);
      const t = await y.page.evaluate(() => [document.querySelector('#ub-del').textContent, document.querySelector('#ub-err').hidden ? '' : document.querySelector('#ub-err').textContent, document.querySelector('#ub-del').scrollWidth <= document.querySelector('#ub-del').clientWidth]); await y.page.click('#ub-del'); await kurz(y.page, 200);
      const da = !!(await gespeichert(y.page)).K.ex.a; await y.browser.close(); return JSON.stringify([...t, da]); };
    t = await weg(null); p.ok('Übung löschen: der Knopf nennt die Folge, der zweite Tipp löscht', t === '["Löschen? 1 Einheit verliert sie. Noch einmal tippen.","Sie steht im Plan (Oben) und fällt dort weg.",true,false]', t);   // die Zeile zum Plan seit der Nacht 23./24.12.
    t = await weg({ plan: 'p', start: UHR.getTime() - 6e5, last: null, date: vor(0), items: [{ id: 'a', sets: [{ w: '80', r: '10', done: true }] }] });
    p.ok('… im laufenden Training gesperrt, mit Satz', t === '["Übung löschen","Diese Übung steht im laufenden Training. Beende es zuerst.",true,true]', t);
  }

  /* ---------- Gesundheit: Rechnungen ---------- */
  {
    const nacht = (n, o = {}, von = [23, 30], bis = [7, 0]) => { const d = new Date(2026, 11, 9 - n); return Object.assign({ na: new Date(2026, 11, 9 - n - (von[0] > 12 && von[0] > bis[0] ? 1 : 0), ...von).getTime(), nb: new Date(2026, 11, 9 - n, ...bis).getTime(),
      nv: 50 + (n % 3) * 2, nq: 52 + n % 3, nh: 58, nr: 14 + (n % 3) * 0.2, no: 96, nt: 34.5, pw: 20, pr: 95, pk: 230, pt: 85, rp: 56, sc: 8000 }, o); };
    const naechte = (n, f) => { const kp = {}; for (let i = n; i >= 0; i--) { const x = f ? f(i, nacht(i)) : nacht(i); if (x) { if (!('nf' in x) && x.nv) x.nf = [x.nv, 'nv', x.nv]; if (x.nf === 0) delete x.nf; kp[vor(i)] = x; } } return kp; };
    const mit = (kp, o) => auf(leer({ T: { runs: {}, hk: {}, vo: {}, kp }, W: { entries: { [vor(0)]: 80, [vor(1)]: 80 }, goal: null }, E: Object.assign({ geb: '1996-05-01', sex: 'm' }, (o || {}).E) }), o && o.uhr ? { uhr: o.uhr } : o && o.skript ? { skript: o.skript } : {});
    const seite = (page, v) => reiter(page, 'gewicht', v), kachel = (page, v) => page.$eval('#v-gewicht .gwk[data-v="' + v + '"]', e => [e.querySelector('b').textContent, (e.querySelector('.gw-s') || {}).textContent]);
    const PULS = Array.from({ length: 28 }, (_, i) => i === 18 ? 45 : 0);
    /* HRV: Kachel, Bereich und Blatt ohne hohe Ausreißer, wie Zahl und Satz der Erholung */
    let x = await mit(naechte(30, (i, y) => { if (!i) Object.assign(y, { nv: 71, nf: [44, 'nv', 71] }); return y; })); await seite(x.page, 'erholung');
    let t = JSON.stringify(await kachel(x.page, 'nv')); p.ok('HRV der Nacht: die Kachel zeigt den Wert ohne Ausreißer (44, nicht 71) und widerspricht dem Satz nicht', t === '["44ms","unter normal"]', t);
    await x.page.click('#v-gewicht .gwk[data-v="nv"]'); await kurz(x.page, 400); t = await x.page.$eval('#ng-body', e => e.innerText.replace(/\s+/g, ' ')); p.ok('… das Blatt auch', /44 ?ms/.test(t) && !/71 ?ms/.test(t), t); await x.browser.close();
    /* Filter für die Nächte der letzten 60 Tage nachholen: auch mit Ruhewert; ältere nicht, geprüfte nicht noch einmal */
    x = await mit(naechte(70, (i, y) => { if (i === 5 || i === 40 || i === 65) y.nf = 0; return y; }), { skript: HUELLE });
    const fragen = () => x.page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && !/^stress/.test(o.tag)).map(o => o.tag));
    const form = () => x.page.evaluate(d => window.TrackHuelle.form({ kp: [{ d, rp: 55 }] }), vor(0)).then(() => kurz(x.page, 120));
    const antwort = (n, hv) => x.page.evaluate(o => window.TrackHuelle.nacht(o), (y => ({ tag: vor(n), hr: Array.from({ length: 40 }, (_, i) => [y.na + (i + 1) * 6e5, 52 + i % 8]), hv: hv.map((v, i) => [y.na + (i + 1) * 12e5, v]), ph: [[y.na, y.nb, 2]] }))(nacht(n))).then(() => kurz(x.page, 120));
    await form(); await antwort(5, [50, 51, 49, 52, 50, 48, 150]); await antwort(40, [50, 51, 49, 52, 50, 48, 53]); await form();
    t = JSON.stringify([(await fragen()).filter(d => d !== vor(0)), (await gespeichert(x.page)).T.kp[vor(5)].nf, (await gespeichert(x.page)).T.kp[vor(40)].nf]);
    p.ok('HRV-Filter nachgeholt: ungeprüfte Nächte bis 60 Tage zurück je einmal, die ältere nicht; ohne Ausreißer der Schnitt aus Health', t === JSON.stringify([[vor(5), vor(40)], [50, 'nv', 54], [52, 'nv', 52]]), t); await x.browser.close();

    /* Ein Nickerchen ist keine Nacht */
    const NICK = { nv: 90, nq: 75, nh: 80, nr: 20, pw: 0, pr: 10, pk: 60, pt: 10 };
    x = await mit(naechte(30, (i, y) => i ? y : nacht(0, NICK, [13, 0], [14, 20])), { uhr: new Date(2026, 11, 9, 15, 0) }); await seite(x.page, 'nacht');
    t = await x.page.$eval('#v-gewicht', e => e.innerText.replace(/\s+/g, ' ')); p.ok('Mittagsschlaf ohne Uhr in der Nacht: „Schlaf“ zeigt weiter die Nacht davor', /6:50 ?Std/.test(t) && !/1:20 ?Std/.test(t), t.slice(0, 200));
    p.ok('… und Heute macht daraus keine Erholung', !(await x.page.$eval('#v-heute', e => /\d/.test((e.querySelector('.tr-k[data-v="erholung"] .kp b') || {}).textContent || ''))), ''); await x.browser.close();
    { const g = naechte(30); g[vor(-1)] = Object.assign({}, NICK, { na: new Date(2026, 11, 9, 18, 15).getTime(), nb: new Date(2026, 11, 9, 19, 45).getTime() }); x = await mit(g, { uhr: new Date(2026, 11, 9, 20, 0) }); }
    await seite(x.page, 'nacht'); t = await x.page.$eval('#v-gewicht .mnav b', e => e.textContent); p.ok('Abends 1:30 geschlafen (Tag von morgen): die letzte Nacht bleibt', t === 'Letzte Nacht', t); await x.browser.close();
    x = await mit(naechte(30, (i, y) => i ? y : nacht(0, {}, [4, 30], [6, 40]))); await seite(x.page, 'nacht');
    t = await x.page.$eval('#v-gewicht .mnav b', e => e.textContent); p.ok('Gegenfall: eine kurze Nacht, die morgens endet, zählt', t === 'Letzte Nacht', t); await x.browser.close();
    const erh = async kp => { const y = await mit(kp); await seite(y.page, 'erholung'); const z = await y.page.$eval('#v-gewicht .kp b', e => e.textContent); await y.browser.close(); return z; };
    t = [await erh(naechte(30, (i, y) => i === 3 ? nacht(3, NICK, [13, 0], [14, 20]) : y)), await erh(naechte(30, (i, y) => i === 3 ? { sc: 8000 } : y))];
    p.ok('Mittagsschlaf vor drei Tagen ändert die Erholung von heute nicht (gleich wie ein Tag ohne Nacht)', t[0] === t[1] && /^\d+$/.test(t[0]), t.join(' / '));

    /* Tageswerte: kein Bereich unter 0, Kachel und Blatt mit demselben, der Ø sagt, was er ist */
    x = await mit(naechte(40, (i, y) => { if (i % 7 < 4) y.ex = 75 + i % 5; else if (i % 7 < 6) y.ex = 6; y.hh = PULS; return y; })); await seite(x.page, 'belastung');
    await x.page.click('#v-gewicht .gwk[data-v="ex"]'); await kurz(x.page, 400); t = await x.page.evaluate(() => { const d = document.querySelector('dialog[open]:not(.zu)'); return d.innerText.replace(/\s+/g, ' '); });
    p.ok('Trainingsdauer: „üblich“ beginnt bei 0, der Ø heißt „je Tag mit Training“', /Ø je Tag mit Training \d+ min · üblich 0–\d+ min/.test(t), t.slice(0, 160)); await x.browser.close();

    /* Ziel der Belastung: eine Nacht wie sonst lässt es, wo die gewohnte Belastung liegt; eine schlechte senkt es */
    const last = f => naechte(40, (i, y) => { Object.assign(y, { hh: PULS, nv: 52, nq: 53, nr: 14 }, f ? f(i, y) : {}); return y; });
    const ziel = async kp => { const y = await mit(kp); await seite(y.page, 'belastung'); const z = await y.page.$eval('#v-gewicht .bl-hero', e => e.innerText.replace(/\s+/g, ' ')); await y.browser.close(); return z; };
    t = [await ziel(last()), await ziel(last((i, y) => i ? {} : { nv: 38, nf: [38, 'nv', 38], nq: 62 }))];
    { const z = s => { const m = /(\d+)[–-](\d+)/.exec(s); return m && [+m[1], +m[2]]; }, last0 = +(/(\d+)/.exec(t[0]) || [])[1], a = z(t[0]), b = z(t[1]);
      p.ok('Belastungsziel: gewohnte Nacht, gewohnte Belastung liegt in der Mitte; sehr schlechte Nacht: kein Ziel, sondern der Rat (v358)', a && !b && Math.abs((a[0] + a[1]) / 2 - last0) <= 2.5 && /Kein Ziel, heute locker oder Pause/.test(t[1]), t.join(' || ')); }

    /* Alter: Tage vor der Uhr zählen nicht als „0 Minuten Training“ */
    x = await mit(naechte(170, (i, y) => i < 42 ? Object.assign(y, { ex: 40 }) : { sc: 6000 })); await seite(x.page, 'alter');
    t = await x.page.$eval('#v-gewicht', e => e.innerText.replace(/\s+/g, ' ')); p.ok('Alter: Ausdauer nur aus Tagen mit Uhr (280 je Woche), Schritte auch', /280 min\/Woche/.test(t) && /8\.000 am Tag/.test(t), (/Ausdauertraining.{0,30}/.exec(t) || [t.slice(0, 200)])[0]);
    p.ok('… Ruhepuls heißt „am Tag“ und steht in /min', /Ruhepuls am Tag 56 \/min/.test(t), (/Ruhepuls.{0,20}/.exec(t) || [''])[0]); await x.browser.close();
  }

  /* ---------- Daten: verlorener Speicher, Einlesen, Rückgängig ---------- */
  {
    const HG = { app: '4.5', health: 'an', server: { t: 1, s: 200 } }, sich = t => ({ t, aussen: 0, ordner: '', fehler: '' });
    const gut = leer({ W: { entries: { [vor(1)]: 80.2, [vor(2)]: 80.4 }, goal: null }, T: { runs: { r1: { d: vor(2), m: 5000, s: 1800 } }, hk: {}, vo: {}, kp: {} } });
    const datei = (d, mehr) => Object.assign({ app: 'takt', v: 1, exported: new Date(2026, 11, 8, 21, 4).toISOString(), routines: [] }, d, mehr);
    const huelleAuf = async (inhalt, t) => { const y = await auf(undefined, { skript: HUELLE + ';' + (inhalt === undefined ? '' : 'if (!sessionStorage.getItem("los")) { sessionStorage.setItem("los", 1); localStorage.setItem("takt.v1", ' + JSON.stringify(inhalt) + '); }') });
      y.info = () => y.page.evaluate(o => { window.TrackHuelle.info(o); window.TrackHuelle.lernplan({ verbunden: true, status: 200 }); }, Object.assign({}, HG, { sicherung: sich(t) })).then(() => kurz(y.page)); await y.info(); return y; };
    const lauf1 = { id: 'hk-1', t: new Date(2026, 11, 8, 18).getTime(), m: 6000, s: 2100, hr: 150 };
    const raus = y => y.page.evaluate(() => { window.TrackHuelle.sichern(); window.TrackHuelle.hochladen(); const st = window.__post.filter(o => o.art === 'stand').pop(); return [window.__post.filter(o => o.art === 'sicherung').length, window.__post.filter(o => o.art === 'server').map(o => Object.keys(o.docs).length).join(), /gw\W+:/.test(JSON.stringify(st || '')) ? 1 : 0].join('|'); });
    const lies = async (y, d) => { await y.page.setInputFiles('#bk-file', { name: 'sicherung.json', mimeType: 'application/json', buffer: Buffer.from(typeof d === 'string' ? d : JSON.stringify(d)) }); await kurz(y.page, 300); };
    const rem = y => y.page.evaluate(() => (document.querySelector('#v-heute #verl') || {}).textContent || '');
    const gestern = new Date(2026, 11, 8, 21, 4).getTime();
    let y = await huelleAuf(undefined, gestern); await y.page.evaluate(l => window.TrackHuelle.laeufe([l]), lauf1); await kurz(y.page, 500);
    let t = await raus(y); p.ok('Speicher verloren, ein Lauf kommt aus Health: keine Sicherung, nichts an den Server, kein Abgleich der Gewichte', t === '0||0', t);
    p.ok('… Heute sagt es und bietet das Einlesen an, ohne „Willkommen“', (await rem(y)) === 'Deine Einträge fehlen, eine Sicherung ist daEinlesen' && !(await y.page.$('#v-heute .willk')), await rem(y));
    await y.page.reload(); await kurz(y.page, 300); await y.info(); t = await raus(y); p.ok('… auch nach dem nächsten Öffnen', t === '0||0' && (await rem(y)) !== '', t);
    await lies(y, datei(gut)); await kurz(y.page, 300); t = await raus(y);
    p.ok('… eingelesen: Daten da, Hinweis weg, es sichert wieder', (await rem(y)) === '' && (await gespeichert(y.page)).W.entries[vor(1)] === 80.2 && +t.split('|')[0] >= 1 && t.endsWith('|1'), t + ' ' + (await rem(y)) + JSON.stringify((await gespeichert(y.page)).W)); await y.browser.close();
    y = await huelleAuf(undefined, 0); t = await raus(y); p.ok('Gegenfall, neuer Mensch: Willkommen, kein Hinweis', (await rem(y)) === '' && !!(await y.page.$('#v-heute .willk')) && t === '0||0', t);
    await y.page.evaluate(() => window.TrackHuelle.eingang([{ id: 'e1', art: 'notiz', x: 'Erster Eintrag' }])); await kurz(y.page, 400); t = await y.page.evaluate(() => localStorage.getItem('takt.v1') || '');
    if (t) { t = await raus(y); p.ok('… nach dem ersten eigenen Eintrag wird gesichert, Gewichte gehen nach Health', +t.split('|')[0] >= 1 && t.endsWith('|1') && !(await y.page.evaluate(() => localStorage.getItem('takt.hgwRuh'))), t); }
    else p.ok('… (Eintrag über den Eingang nicht angenommen)', false, 'Testweg prüfen'); await y.browser.close();
    y = await huelleAuf('{"S":{"rou', gestern); p.ok('Stand unlesbar: Heute führt zum alten Stand', (await rem(y)) === 'Dein Stand ließ sich nicht lesenAnsehen', await rem(y));
    await y.page.click('#verl'); await kurz(y.page, 400); p.ok('… ein Tipp öffnet „Alter Stand“', (await y.page.$eval('#es-title', e => e.textContent)) === 'Alter Stand', ''); await y.browser.close();

    /* Alle Daten löschen kurz nach einer Änderung: die Ruhe bleibt */
    y = await auf(gut, { skript: HUELLE }); await y.page.evaluate(o => window.TrackHuelle.info(o), Object.assign({}, HG, { sicherung: sich(UHR.getTime()) })); await y.page.evaluate(d => window.TrackHuelle.form({ kp: [{ d, sc: 5000 }] }), vor(0)); await kurz(y.page);
    await y.page.click('#gear'); await kurz(y.page, 400); await y.page.evaluate(() => { const b = [...document.querySelectorAll('#es-body button')].find(q => /Alle Daten löschen/.test(q.textContent)); b.click(); }); await kurz(y.page, 400);
    await y.page.click('[data-weg="weiter"]'); await kurz(y.page); await y.page.fill('#weg-wort', 'Löschen'); await y.page.click('[data-weg="los"]'); await kurz(y.page, 600);
    p.ok('Alle Daten löschen mit offener Änderung: Die Sicherungen ruhen wie versprochen, kein Hinweis auf Verlust', (await y.page.evaluate(() => localStorage.getItem('takt.sRuh'))) === '1' && (await rem(y)) === '', await y.page.evaluate(() => localStorage.getItem('takt.sRuh'))); await y.browser.close();

    /* Einlesen */
    const kd = (log, meta) => ({ ex: { a: { n: 'Bankdrücken' }, b: { n: 'Rudern' } }, log, meta: meta || {}, plans: {} });
    y = await auf(leer({ K: kd({ [vor(1)]: { a: [[80, 10], [60, 12]] }, [vor(3)]: { a: [[80, 10], [60, 9]] } }, { [vor(1)]: { dur: 3600, plan: null }, [vor(3)]: { dr: ['a'] } }), T: { runs: {}, hk: {}, vo: {}, kp: { [vor(1)]: { sc: 11000, ht: 70 } } } }));
    await lies(y, datei({ K: kd({ [vor(1)]: { a: null }, [vor(3)]: { a: [[82.5, 9], [60, 9]] } }), T: { runs: {}, hk: {}, vo: {}, kp: { [vor(1)]: { sc: 1500, ht: 66, rp: 51 }, [vor(9)]: { sc: 9000 } } } })); let g = await gespeichert(y.page);
    p.ok('Einlesen: ein in der Datei gelöschter Tag nimmt die inzwischen wieder eingetragenen Sätze nicht weg', JSON.stringify(g.K.log[vor(1)].a) === '[[80,10],[60,12]]', JSON.stringify(g.K.log[vor(1)]));
    p.ok('… Gegenfall: ein Tag mit Sätzen in der Datei ersetzt den am Gerät, der Dropsatz bleibt markiert', JSON.stringify(g.K.log[vor(3)].a) === '[[82.5,9],[60,9]]' && JSON.stringify(g.K.meta[vor(3)].dr) === '["a"]', JSON.stringify([g.K.log[vor(3)], g.K.meta[vor(3)]]));
    p.ok('Einlesen: volle Tageswerte bleiben, Lücken füllt die Datei', JSON.stringify([g.T.kp[vor(1)].sc, g.T.kp[vor(1)].ht, g.T.kp[vor(1)].rp, g.T.kp[vor(9)].sc]) === '[11000,70,51,9000]', JSON.stringify(g.T.kp));
    await lies(y, { app: 'takt', v: 1, routines: [], W: { entries: {} } }); await y.page.click('#gear'); await kurz(y.page, 400);
    p.ok('Leere Datei: sagt, dass nichts darin steht', /steht nichts, was Stride\. einlesen kann/.test(await y.page.$eval('#bk-msg', e => e.textContent)), await y.page.$eval('#bk-msg', e => e.textContent)); await y.browser.close();

    /* Zweites Wiegen am Tag */
    y = await auf(leer({ W: { entries: { [vor(1)]: 81 }, goal: null } }), { skript: HUELLE }); const waage = l => y.page.evaluate(q => window.TrackHuelle.gewichte(q), l).then(() => kurz(y.page, 100));
    await waage([{ id: 'w1', d: vor(0), kg: 90.2 }, { id: 'w0', d: vor(1), kg: 85 }]); await waage([{ id: 'w2', d: vor(0), kg: 88.9 }]); g = (await gespeichert(y.page)).W.entries;
    p.ok('Waage: zweites Wiegen am Tag gilt, der eigene Eintrag von gestern bleibt', g[vor(0)] === 88.9 && g[vor(1)] === 81, JSON.stringify(g)); await y.browser.close();

    /* Planer: ausgebaut, seine Daten bleiben beim Laden, wie sie sind */
    const mo = '2025-12-01', N = { folders: {}, tasks: {}, notes: {}, work: { e: {}, got: {} }, uni: { e: {} }, pf: { d: {}, nd: { x1: '2025-12-03' }, nk: {}, nf: {}, lu: { '2025-12-03': [1, 2, 0, 1] }, wo: {}, ww: { [mo]: { sport: 21 } } }, cl: { c1: { d: '2025-12-02', x: 'alt' } }, wp: { [mo]: { a: { a1: { x: 'Aufgabe', b: 'uni', t: '2025-12-03', o: 1 } } } } };
    y = await auf(leer({ N, W: { entries: { [vor(1)]: 80 }, goal: null } })); g = (await gespeichert(y.page)).N;
    p.ok('Reste des Planers bleiben auch nach einem Jahr', g.pf.nd.x1 === '2025-12-03' && !!g.pf.lu['2025-12-03'] && g.pf.ww[mo].sport === 21 && !!g.cl.c1 && g.wp[mo].a.a1.x === 'Aufgabe', JSON.stringify(g).slice(0, 300)); await y.browser.close();
  }

  /* ---------- Bedienung und Kleinigkeiten ---------- */
  {
    const kp = {}; for (let i = 0; i < 40; i++) { const m = new Date(2026, 11, 9 - i).getTime(); kp[vor(i)] = { sl: 440 + i % 5 * 6, na: m - 36e5 + (i % 4) * 6e5, nb: m + 7 * 36e5, nv: 60 + i % 5, nh: 50 + i % 3, no: 96, nr: 14 + (i % 3) * 0.2, pw: 15, pr: 90, pk: 240, pt: 80, rp: 50 + i % 3, sc: 8000 + i * 50 }; }
    const runs = { r1: { d: vor(2), m: 5000, s: 1800, hr: 150, a: 'z2', dv: 3, km: [[360, 150], [360, 150], [340, 151], [380, 150], [360, 150]] } }, we = {}; for (let i = 0; i < 40; i += 2) we[vor(i)] = 80 + i % 4 / 10;
    const K = { ex: { a: { n: 'Bankdrücken' } }, log: { [vor(1)]: { a: [[80, 8]] }, [vor(8)]: { a: [[80, 10]] } }, meta: { [vor(1)]: { dur: 3000, plan: 'p1' }, [vor(8)]: { dur: 3000, plan: 'p1' } }, plans: { p1: { n: 'Oberkörper', items: [{ id: 'a', sets: 1 }], o: 1 } } };
    const y = await auf(leer({ T: { runs, hk: {}, vo: {}, kp }, W: { entries: we, goal: null }, K }), { skript: HUELLE }), page = y.page;
    await page.evaluate(() => { window.TrackHuelle.info({ app: '4.5', health: 'an' }); window.TrackHuelle.lernplan({ verbunden: true, status: 200 }); }); await kurz(page);
    const druck = async sel => { await page.$eval(sel, e => e.scrollIntoView({ block: 'center' })); const b = await (await page.$(sel)).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + 12); await page.mouse.down(); await kurz(page, 750); await page.mouse.up(); await kurz(page, 250); };
    const luft = v => page.evaluate(q => { const e = document.querySelector(q + ' .sec'), n = document.createRange(); n.selectNode(e); const r = e.getBoundingClientRect(), z = [...document.querySelectorAll(q + ' .card,' + q + ' .gwk')].map(c => c.getBoundingClientRect()).filter(c => c.height && c.top > r.top); return Math.round(Math.min(...z.map(c => c.top)) - r.bottom); }, v);
    const fett = () => page.evaluate(() => [...document.querySelectorAll('.view:not([hidden]) *, dialog[open] *')].filter(e => { const s = getComputedStyle(e); return /^"?Track Mono/.test(s.fontFamily) && +s.fontWeight >= 600 && e.getClientRects().length && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()); }).map(e => e.textContent.trim()));

    await bereich(page, 'heute'); await page.click('#v-heute .gwk[data-v="sl"]'); await kurz(page, 500);
    const zur = () => page.evaluate(() => { const z = document.querySelector('#sl-zur'), x = [...document.querySelectorAll('#slsheet .x')].pop(), d = x.closest('dialog').getBoundingClientRect(); return [!z.hidden, Math.round(d.right - x.getBoundingClientRect().right)]; });
    let t = await zur(); p.ok('Schlaf von Heute aus: kein „‹ Schlaf“ (dort war er nicht), Schließen steht rechts', !t[0] && t[1] < 40, JSON.stringify(t)); await blaetterZu(page);
    await reiter(page, 'gewicht', 'nacht'); await page.click('#v-gewicht [data-g="schlaf"] h1'); await kurz(page, 500); await page.evaluate(() => { const b = document.querySelector('#sl-body [data-slm], #sl-body [data-slz], #sl-body button.gwk, #sl-body .entries button'); if (b) b.click(); }); await kurz(page, 500);
    t = await zur(); p.ok('… Gegenfall: aus der Übersicht heraus gibt es den Weg zurück', t[0], JSON.stringify(t)); await blaetterZu(page);
    t = await page.evaluate(() => ['bett', 'auf', 'eff'].map(v => { const e = document.querySelector('#v-gewicht .gwk[data-v="' + v + '"]'); return e ? getComputedStyle(e.querySelector('.nw-n'), '::before').backgroundColor + e.style.getPropertyValue('--pg') : ''; }));
    p.ok('Eingeschlafen und Aufgewacht tragen die Farbe des Schlafs', t[0] && t[0] === t[2] && t[1] === t[2], t.join(' | '));
    p.ok('Der Kopf „Geschlafen“ ist für VoiceOver ein Knopf', await page.$eval('#v-gewicht .n-hero', e => e.getAttribute('role') === 'button' && /^Geschlafen \d/.test(e.getAttribute('aria-label') || '')), '');
    const vorher = await luft('#v-gewicht'); await druck('#v-gewicht .gwk[data-v="eff"]'); t = await luft('#v-gewicht');
    p.ok('Seite anpassen: Überschriften liegen nicht auf ihrer Karte', vorher === 6 && t >= 6, vorher + ' → ' + t); await page.click('#bb-fertig'); await kurz(page);

    await bereich(page, 'heute'); await druck('#v-heute .gwk[data-v="sl"]');
    t = await page.evaluate(() => [...document.querySelectorAll('#v-heute .bb-x')].map(e => e.getAttribute('aria-label')));
    p.ok('Seite anpassen nennt jede Kachel nur beim Namen', t.includes('Gewicht ausblenden') && t.includes('Atemfrequenz ausblenden') && t.every(q => q.length < 40 && !/\d/.test(q.replace('SpO2', ''))), t.join(' | '));
    await page.evaluate(() => document.querySelector('#v-heute .gwk[data-v="nr"] .bb-x').click()); await kurz(page);
    await page.evaluate(() => document.querySelector('.bb-weg [data-bb="std"]').click()); await kurz(page, 300); const nach = JSON.stringify((await gespeichert(page)).E.lay || {});
    const kn = await page.$('#toast:not([hidden]) button'); if (kn) await kn.click(); await kurz(page, 300); t = (await gespeichert(page)).E.lay;
    p.ok('„Ursprüngliche Anordnung“ lässt sich zurücknehmen', !/vw-nr/.test(nach) && !!t && /nr/.test(JSON.stringify(t)), nach + ' → ' + JSON.stringify(t)); if (await page.isVisible('#bb-fertig')) await page.click('#bb-fertig');
    p.ok('Kacheln Gewicht und Training nennen VoiceOver ihren Wert', await page.evaluate(() => /^Gewicht \d/.test((document.querySelector('#v-heute .hk-gewicht') || document.body).getAttribute('aria-label') || '')), '');

    await reiter(page, 'training', 'kraft');
    /* Seit v355 steht an einer abgehakten Einheit der Tag selbst („Gestern · 60 min“); „zuletzt gestern“ steht an einer offenen, also nach „Neue Woche starten“ */
    p.ok('Plan: an der abgehakten Einheit steht „Gestern“ groß am Anfang', await page.evaluate(() => [...document.querySelectorAll('#v-training .is-done .meta')].some(e => /^Gestern/.test(e.textContent))), '');
    await page.click('#v-training [data-k="woche"]'); await kurz(page); t = await page.$eval('#v-training', e => e.textContent); p.ok('Plan: „zuletzt gestern“ klein geschrieben', /zuletzt gestern/.test(t) && !/zuletzt Gestern/.test(t), (t.match(/.{12}zuletzt.{9}/) || [''])[0]);
    t = await fett(); await reiter(page, 'gewicht', 'gewicht'); await page.click('#v-gewicht [data-w="add"]'); await kurz(page, 400); t = t.concat(await fett()); p.ok('Zahlen sind nirgends künstlich fett (Track Mono gibt es nur in 400)', !t.length, t.join(' | ')); await blaetterZu(page);
    await laufAuf(page, 'r1'); t = await page.evaluate(() => [...document.querySelectorAll('.l-dv')].map(e => e.textContent + (getComputedStyle(e.querySelector('i')).display !== 'none' && e.querySelector('i').getBoundingClientRect().width > 1 ? '|' : ''))); p.ok('Abschnitte: ±0 ohne Balken, sonst mit', t.length === 5 && t.every(q => /±0/.test(q) !== /\|/.test(q)), t.join(' ')); await blaetterZu(page); await bereich(page, 'heute');

    await page.click('#gear'); await kurz(page, 400); const da = await page.$('#es-body [data-h="seite"][data-v="server"]'); if (da) { await da.click(); await kurz(page, 400); }
    await page.evaluate(() => { window.__post = []; const b = document.querySelector('#es-body [data-h="lpaus"]'); if (b) b.click(); }); await kurz(page, 100); t = await page.evaluate(() => window.__post.filter(o => o.art === 'serverSchluessel').length);
    await page.evaluate(() => { const b = document.querySelector('#es-body [data-h="lpaus"]'); if (b) b.click(); }); await kurz(page, 100); const t2 = await page.evaluate(() => window.__post.filter(o => o.art === 'serverSchluessel').length);
    p.ok('Server hat eine eigene Seite in den Einstellungen; Trennen gilt erst beim zweiten Tipp', !!da && t === 0 && t2 === 1, [!!da, t, t2].join());
    p.ok('Bedienung: keine Fehler', !y.fehler.length, y.fehler.join(' | ')); await y.browser.close();
  }

  await p.ende();
});
