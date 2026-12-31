// Flächen (Glas, sein Wort 31.12. „Bau 1“; löst die vier festen Grautöne der Ebenen-Regel vom 23.12. ab) und die Funde des Design-Audits vom 23.12.: „Was auf etwas liegt, ist genau eine Stufe heller.“
// Grund: das Licht hinter der Seite oder ein deckendes Blatt · Kasten = eine Glasscheibe darauf (Weiß 8,5 %) mit Glaskante · Knopf und Feld = eine Scheibe (Weiß 10 %) auf Grund oder Kasten. Nie Kasten auf Kasten, nie Knopf auf Knopf.
// ALT=<Pfad zu einer älteren index.html> prüft diese statt der aktuellen (am Stand v332 rot gesehen).
const { oeffnen, bereich, pruefer, lauf } = require('./lib'), { daten, naechte } = require('./beispiel');
/* In der Seite: jede sichtbare graue Fläche gegen die Fläche, auf der sie liegt; Abstände zwischen Kästen einer Seite; Zahlenschrift ohne künstliches Fett; Text im eigenen Kasten */
const messen = () => {
  const EB = { 'rgb(10, 10, 11)': 1, 'rgb(23, 23, 26)': 2, 'rgba(255, 255, 255, 0.086)': 3, 'rgba(255, 255, 255, 0.1)': 4 }, ALT = { 'rgb(33, 33, 36)': 1, 'rgb(44, 44, 48)': 1 }, out = { ebene: [], kante: [], luecke: [], fett: [], raus: [], blass: [], n: 0, k: 0 };
  const top = [...document.querySelectorAll('dialog[open]:not(.zu)')].pop(), root = top || document.body, lev = e => EB[getComputedStyle(e).backgroundColor.replace('0.085)', '0.086)')] || 0;
  const art = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + [...e.classList].slice(0, 2).join('.');
  const da = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && +c.opacity > .05; };
  const T = [...root.querySelectorAll('*')].filter(e => !e.closest('defs') && (top || !e.closest('dialog')) && da(e));
  const licht = (x, y) => { const F = [[0, 37, 37, 42], [.4, 26, 26, 29], [.76, 13, 13, 15], [1, 10, 10, 11]], d = Math.min(1, Math.hypot((x - innerWidth / 2) / (innerWidth * 1.5), (y + 40) / 640)), i = Math.max(1, F.findIndex(q => q[0] >= d)), a = F[i - 1], b = F[i], v = (d - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * v); };   // von Hand aus DESIGN.md, nicht aus der App gelesen
  const zahl = c => { const m = (c.replace('srgb', '').match(/[\d.]+/g) || []).map(Number); if (/^color\(srgb/.test(c)) for (let j = 0; j < 3; j++) m[j] *= 255; return m.length < 3 ? null : [m[0], m[1], m[2], m.length > 3 ? m[3] : 1]; }, lum = c => { const l = c.slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; };
  const grund = (e, x, y) => { const l = []; let deckt = false; for (let q = e; q && q !== document.body && !deckt; q = q.parentElement) { const c = zahl(getComputedStyle(q).backgroundColor); if (c && c[3] > 0) { l.unshift(c); deckt = c[3] >= 1; } } return l.reduce((g, c) => g.map((v, j) => v * (1 - c[3]) + c[j] * c[3]), licht(x, y)); };
  if (!top && (lev(root) !== 1 || !/^radial-gradient\(.*rgb\(37, 37, 42\) 0%/.test(getComputedStyle(root).backgroundImage))) out.ebene.push('Seite ohne Licht: ' + getComputedStyle(root).backgroundImage.slice(0, 80));
  if (top && lev(top) !== 2) out.ebene.push('Blatt nicht auf seinem Grund: ' + art(top) + ' ' + getComputedStyle(top).backgroundColor);
  T.forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return; const l = lev(e), bg = getComputedStyle(e).backgroundColor;
    if (ALT[bg]) out.ebene.push('fester Grauton von früher: ' + art(e) + ' ' + bg);
    if (e.matches('.card,.entries,.fig,.gwk,.row,.w-graph,.chip:not([aria-pressed="true"])') && !l && bg !== 'rgba(0, 0, 0, 0)' && !e.matches('.sel,[aria-current="true"]')) out.ebene.push('keine Stufe: ' + art(e) + ' ' + bg);
    if (l < 3 || e.matches('.l-grab,.fuss,.sh-head,.top,.tabs-in,.toast')) return; out.n++;
    let p = e.parentElement; while (p && !lev(p) && p !== document.body) p = p.parentElement; const pl = p ? lev(p) || 1 : 1; if (l === 3 ? pl > 2 : pl > 3) out.ebene.push((l === 3 ? 'Kasten' : 'Knopf') + ' auf ' + ['', 'Seite', 'Blatt', 'Kasten', 'Knopf'][pl] + ': ' + art(e));
    if (l === 3 && !e.matches('.k-flaeche')) { out.k++; if (/* die Karte eines Laufs läuft randlos bis an die Kanten des Blatts (seine Wahl B) */ !/rgba\(255, 255, 255, 0\.22\) 0px 0\.7px 0px 0px inset/.test(getComputedStyle(e).boxShadow)) out.kante.push(art(e) + ' ' + getComputedStyle(e).boxShadow.slice(0, 60)); } });
  /* Lesbar: jede Schrift gegen den Grund an ihrer Stelle, 4,5:1, ab 24 px (oder 18,7 px fett) 3:1; Gesperrtes, Blasses beim Drücken und Schrift auf farbigem Grund (Knopf mit Verlauf) nicht */
  T.forEach(e => { if (e.closest('svg,.tabs,.toast,:disabled,[aria-disabled="true"]') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const c = getComputedStyle(e), f = zahl(c.color); let q = e, o = 1; for (; q && q !== document.body; q = q.parentElement) { const s = getComputedStyle(q); o *= +s.opacity; if (s.backgroundImage !== 'none' && !q.matches('dialog')) return; }
    if (!f || c.webkitTextFillColor === 'rgba(0, 0, 0, 0)') return; const r = e.getBoundingClientRect(); if (!top && (r.bottom < 0 || r.top > innerHeight)) return; const g = grund(e, r.left + r.width / 2, r.top + r.height / 2), v = g.map((x, j) => x * (1 - f[3] * o) + f[j] * f[3] * o), a = lum(v), b = lum(g), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), z = parseFloat(c.fontSize);
    if (k < (z >= 24 || (z >= 18.7 && +c.fontWeight >= 700) ? 3 : 4.5) - .05) out.blass.push(k.toFixed(1) + ' ' + art(e) + ' „' + e.textContent.trim().slice(0, 18) + '“ ' + c.color); });
  T.forEach(e => { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const c = getComputedStyle(e);
    if (/^"?Track Mono/.test(c.fontFamily) && +c.fontWeight > 500) out.fett.push(art(e) + ' „' + e.textContent.trim().slice(0, 16) + '“');
    const k = e.closest('.card,.fig,.entries,.gwk,.chip,button.primary,button.ghost'); if (!k || e.closest('.g-scrub')) return; const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), q = k.getBoundingClientRect(); if (r.width > 2 && (r.right > q.right + 1 || r.left < q.left - 1)) out.raus.push(art(k) + ' „' + e.textContent.trim().slice(0, 20) + '“'); });
  if (!top) { const k = [], sammle = x => [...x.children].forEach(c => getComputedStyle(c).display === 'contents' ? sammle(c) : da(c) && k.push(c)); sammle(document.querySelector('.view:not([hidden])'));
    for (let i = 1; i < k.length; i++) { const g = Math.round(k[i].getBoundingClientRect().top - k[i - 1].getBoundingClientRect().bottom); if (lev(k[i]) > 2 && lev(k[i - 1]) > 2 && g !== 12) out.luecke.push(g + ' px: ' + art(k[i - 1]) + ' / ' + art(k[i])); } }
  for (const s of ['ebene', 'kante', 'luecke', 'fett', 'raus', 'blass']) out[s] = [...new Set(out[s])]; return out; };
const HUELLE = '(q => { window.webkit = { messageHandlers: { track: { postMessage: o => { if (o && o.art === "nacht" && q[o.tag]) setTimeout(() => window.TrackHuelle.nacht(q[o.tag]), 5); } } } }; })(' + JSON.stringify(naechte) + ')';
const ORTE = [   // [Name, Bereich, Reiter, Tippfolge]
  ['Heute', 'heute', '', []], ['Schlaf', 'gewicht', 'nacht', []], ['Erholung', 'gewicht', 'erholung', []], ['Belastung', 'gewicht', 'belastung', []], ['Alter', 'gewicht', 'alter', []], ['Gewicht', 'gewicht', 'gewicht', []],
  ['Gym', 'training', 'kraft', []], ['Cardio', 'training', 'cardio', []], ['Fortschritt', 'training', 'fort', []],
  ['Blatt Schlaf', 'gewicht', 'nacht', ['#v-gewicht [data-g="schlaf"]']], ['Blatt Wert', 'gewicht', 'erholung', ['#v-gewicht .gwk[data-g="kurve"]']], ['Blatt Stress', 'gewicht', 'belastung', ['#v-gewicht .st-card']], ['Blatt Alter', 'gewicht', 'alter', ['#v-gewicht .entries button']],
  /* Cardio seit dem großen Umbau (25.12.): was bis v349 auf der Seite stand, in drei Blättern; dazu die Seite eines Laufs von der Karte aus */
  ['Blatt Alle Läufe', 'training', 'cardio', ['#v-training [data-t="ceb"][data-v="laeufe"]']], ['Blatt Alle Läufe, Jahr', 'training', 'cardio', ['#v-training [data-t="ceb"][data-v="laeufe"]', '#an-body [data-t="mode"][data-v="year"]']],
  ['Blatt Wochen', 'training', 'cardio', ['#v-training .c-wo']], ['Blatt Bestzeiten', 'training', 'cardio', ['#v-training [data-t="ceb"][data-v="best"]']], ['Blatt Lauf', 'training', 'cardio', ['#v-training .c-lk']],
  ['Laufendes Training', 'training', 'kraft', ['#v-training .rows.one .row:nth-child(2)']], ['Plan', 'training', 'kraft', ['#v-training h2.sec [data-k="ordnen"]']], ['Einstellungen', 'heute', '', ['#gear']]];

lauf(async () => {
  const P = pruefer('Flächen: Ebenen und Abstände'); let o, fehler = [];
  for (const breite of [390, 320]) {
    o = await oeffnen({ url: process.env.ALT ? 'file://' + process.env.ALT : undefined, uhr: new Date(2026, 11, 10, 15, 0), daten, breite, hoehe: 1500, skript: HUELLE }); const p = o.page, b = ' (' + breite + ' px)'; p.setDefaultTimeout(4000);
    const roh = JSON.stringify(daten), fund = { ebene: [], kante: [], luecke: [], fett: [], raus: [], blass: [] }; let n = 0, auf = 0;
    for (const [name, v, sub, tipp] of ORTE) {
      await p.evaluate(d => { localStorage.clear(); localStorage.setItem('takt.v1', d); }, roh); await p.reload(); await p.waitForTimeout(150);
      await p.evaluate(q => window.TrackHuelle.nacht(q), naechte.stress);
      await bereich(p, v); if (sub) await p.click('#v-' + v + ' .subtabs [data-v="' + sub + '"]'); await p.waitForTimeout(150);
      for (const q of tipp) { await p.click(q); await p.waitForTimeout(350); }
      if (!tipp.length || await p.$('dialog[open]')) auf++; else console.log('            nicht offen: ' + name);
      const m = await p.evaluate(messen); n += m.n; for (const k in fund) m[k].forEach(x => fund[k].push(name + ': ' + x));
      if (name === 'Gym' && breite === 390) {   // Gegenprobe: Die Messung sieht einen Verstoß, und nur ihn
        await p.addStyleTag({ content: '#v-training .wochen{background:rgb(33,33,36)!important} #v-training .fig{box-shadow:none!important} #v-training .hero .sub{color:#555!important} #v-training .entries .es-wert{background:rgba(255,255,255,.085)!important}' }); const g = await p.evaluate(messen);
        P.ok('Gegenprobe: fester Grauton, Kasten im Kasten, fehlende Glaskante und blasse Schrift werden gefunden', !m.ebene.length && g.ebene.some(x => /^fester Grauton/.test(x)) && g.ebene.some(x => /^Kasten auf Kasten/.test(x)) && g.kante.length > 0 && g.blass.length > m.blass.length, JSON.stringify([m.ebene, g.ebene, g.kante, g.blass]).slice(0, 700)); }
    }
    const kurz = l => l.length + ' × ' + l.slice(0, 6).join(' | ');
    P.ok('alle ' + ORTE.length + ' Orte offen, Flächen gemessen' + b, auf === ORTE.length && n > 80, auf + ' Orte, ' + n + ' Flächen');
    P.ok('Licht hinter jeder Seite, jedes Blatt deckend; Kasten nur auf Seite oder Blatt, Knopf auf Seite, Blatt oder Kasten, keine festen Grautöne' + b, !fund.ebene.length, kurz(fund.ebene));
    P.ok('jeder Kasten trägt die Glaskante' + b, !fund.kante.length, kurz(fund.kante));
    P.ok('jede Schrift lesbar: 4,5:1, große 3:1, auch oben im Licht' + b, !fund.blass.length, kurz(fund.blass));
    P.ok('Kästen einer Seite stehen 12 px auseinander' + b, !fund.luecke.length, kurz(fund.luecke));
    P.ok('Zahlenschrift nirgends künstlich fett' + b, !fund.fett.length, kurz(fund.fett));
    P.ok('keine Schrift ragt aus ihrem Kasten' + b, !fund.raus.length, kurz(fund.raus));

    /* Einzelne Funde */
    await p.evaluate(d => { localStorage.clear(); localStorage.setItem('takt.v1', d); }, roh); await p.reload(); await p.waitForTimeout(150); await bereich(p, 'gewicht'); await p.click('#v-gewicht .subtabs [data-v="nacht"]'); await p.waitForTimeout(500);
    const ph = await p.evaluate(() => { const l = document.querySelector('#v-gewicht .ph-bar').getBoundingClientRect(), k = document.querySelector('#v-gewicht .ph-l').getBoundingClientRect(); return [Math.round(l.left - k.left), Math.round(k.right - l.right)]; });
    P.ok('Phasenleiste bündig mit den Werten darunter' + b, ph[0] === 0 && ph[1] === 0, ph.join('/'));
    await bereich(p, 'training'); await p.click('#v-training .subtabs [data-v="kraft"]');
    const fe = await p.evaluate(() => [...document.querySelectorAll('#v-training .fig b')].filter(x => /%/.test(x.textContent)).map(x => { const s = [...x.querySelectorAll('small')].find(q => /%/.test(q.textContent)); return s ? parseFloat(getComputedStyle(s).fontSize) < parseFloat(getComputedStyle(x).fontSize) : false; }));
    P.ok('Einheit in Kacheln immer klein (auch „%“)' + b, fe.length >= 2 && fe.every(Boolean), fe.join());
    await p.click('#v-training .rows.one .row:nth-child(2)'); await p.waitForTimeout(300);
    P.ok('laufendes Training: das Wort „Pause“ in der Textschrift' + b, await p.evaluate(() => /Pause/.test(document.querySelector('#l-rest').textContent) && !/Mono/.test(getComputedStyle(document.querySelector('#l-rest')).fontFamily.split(',')[0])));
    /* Glas (31.12.): Ein Kasten, den er gerade verschiebt, deckt; sonst liest man zwei Kästen übereinander. Losgelassen ist er wieder Glas */
    await p.evaluate(d => { localStorage.clear(); localStorage.setItem('takt.v1', d); }, roh); await p.reload(); await p.waitForTimeout(300); await bereich(p, 'heute');
    { const k = await (await p.$('#v-heute .vk')).boundingBox(), fl = () => p.evaluate(() => { const e = document.querySelector('#v-heute .vk'); return [e.classList.contains('zieht'), getComputedStyle(e).backgroundColor]; }); await p.mouse.move(k.x + 60, k.y + 20); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.move(k.x + 60, k.y - 40, { steps: 6 }); await p.waitForTimeout(100); const zug = await fl(); await p.mouse.up(); await p.waitForTimeout(400); const los = await fl();
      P.ok('gezogener Kasten deckt, losgelassen wieder Glas' + b, zug[0] && /^rgb\(/.test(zug[1]) && !los[0] && /^rgba\(255, 255, 255, 0\.08/.test(los[1]), JSON.stringify([zug, los]));
      /* Prüfer 31.12.: auch ein einzelner Wert im Kasten deckt beim Ziehen; an „Training heute“ gezogen geht der ganze Kasten mit */
      const zieh = async (q, soll) => { const w = await (await p.$(q)).boundingBox(); await p.mouse.move(w.x + 40, w.y + w.height / 2); await p.mouse.down(); await p.waitForTimeout(400); await p.mouse.move(w.x + 80, w.y + w.height / 2 + 6, { steps: 6 }); await p.waitForTimeout(100); const e = await p.evaluate(() => { const z = document.querySelector('.zieht'); return z && [z.dataset.blk, getComputedStyle(z).backgroundColor]; }); await p.mouse.up(); await p.waitForTimeout(300); return e; };
      const wert = await zieh('#v-heute .vk .gwk'), rt = await p.$('#v-heute .tr-h > .rt') ? await zieh('#v-heute .tr-h > .rt') : ['div-tr'];
      P.ok('gezogener Wert deckt; „Training heute“ zieht den ganzen Kasten' + b, !!wert && /^vw-/.test(wert[0]) && /^rgb\(/.test(wert[1]) && !!rt && rt[0] === 'div-tr', JSON.stringify([wert, rt])); await p.click('#bb-fertig'); }
    fehler = fehler.concat(o.fehler); if (breite === 390) await o.browser.close();
  }
  await P.ende(o.browser, fehler);
});
