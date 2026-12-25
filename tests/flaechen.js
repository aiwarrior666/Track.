// Flächen (Ebenen-Regel, sein Wort 23.12.) und die Funde des Design-Audits vom 23.12.: „Was auf etwas liegt, ist genau eine Ebene heller.“ 1 Seite · 2 Kasten, Blatt · 3 Kasten im Blatt, Knopf im Kasten · 4 Knopf im Kasten im Blatt.
// ALT=<Pfad zu einer älteren index.html> prüft diese statt der aktuellen (am Stand v332 rot gesehen).
const { oeffnen, bereich, pruefer, lauf } = require('./lib'), { daten, naechte } = require('./beispiel');
/* In der Seite: jede sichtbare graue Fläche gegen die Fläche, auf der sie liegt; Abstände zwischen Kästen einer Seite; Zahlenschrift ohne künstliches Fett; Text im eigenen Kasten */
const messen = () => {
  const EB = { 'rgb(10, 10, 11)': 1, 'rgb(23, 23, 26)': 2, 'rgb(33, 33, 36)': 3, 'rgb(44, 44, 48)': 4 }, out = { ebene: [], luecke: [], fett: [], raus: [], n: 0 };
  const top = [...document.querySelectorAll('dialog[open]:not(.zu)')].pop(), root = top || document.body, lev = e => EB[getComputedStyle(e).backgroundColor] || 0;
  const art = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + [...e.classList].slice(0, 2).join('.');
  const da = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && +c.opacity > .05; };
  const T = [...root.querySelectorAll('*')].filter(e => !e.closest('defs') && (top || !e.closest('dialog')) && da(e));
  if (!top && !lev(root)) out.ebene.push('Seite ohne Ebene 1');
  if (top && lev(top) !== 2) out.ebene.push('Blatt nicht auf Ebene 2: ' + art(top) + ' ' + getComputedStyle(top).backgroundColor);
  T.forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return; const l = lev(e), bg = getComputedStyle(e).backgroundColor;
    if (e.matches('.card,.entries,.fig,.gwk,.row,.w-graph,.chip:not([aria-pressed="true"])') && !l && bg !== 'rgba(0, 0, 0, 0)' && !e.matches('.sel,[aria-current="true"]')) out.ebene.push('keine Ebene: ' + art(e) + ' ' + bg);
    if (!l || e.matches('.l-grab,.fuss,.sh-head,.top,.tabs-in,.toast')) return; out.n++;
    let p = e.parentElement; while (p && !lev(p) && p !== document.body) p = p.parentElement; const pl = p ? lev(p) || 1 : 1; if (l !== pl + 1) out.ebene.push(l + ' auf ' + pl + ': ' + art(e)); });
  T.forEach(e => { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const c = getComputedStyle(e);
    if (/^"?Track Mono/.test(c.fontFamily) && +c.fontWeight > 500) out.fett.push(art(e) + ' „' + e.textContent.trim().slice(0, 16) + '“');
    const k = e.closest('.card,.fig,.entries,.gwk,.chip,button.primary,button.ghost'); if (!k || e.closest('.g-scrub')) return; const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), q = k.getBoundingClientRect(); if (r.width > 2 && (r.right > q.right + 1 || r.left < q.left - 1)) out.raus.push(art(k) + ' „' + e.textContent.trim().slice(0, 20) + '“'); });
  if (!top) { const k = [], sammle = x => [...x.children].forEach(c => getComputedStyle(c).display === 'contents' ? sammle(c) : da(c) && k.push(c)); sammle(document.querySelector('.view:not([hidden])'));
    for (let i = 1; i < k.length; i++) { const g = Math.round(k[i].getBoundingClientRect().top - k[i - 1].getBoundingClientRect().bottom); if (lev(k[i]) && lev(k[i - 1]) && g !== 12) out.luecke.push(g + ' px: ' + art(k[i - 1]) + ' / ' + art(k[i])); } }
  for (const s of ['ebene', 'luecke', 'fett', 'raus']) out[s] = [...new Set(out[s])]; return out; };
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
    const roh = JSON.stringify(daten), fund = { ebene: [], luecke: [], fett: [], raus: [] }; let n = 0, auf = 0;
    for (const [name, v, sub, tipp] of ORTE) {
      await p.evaluate(d => { localStorage.clear(); localStorage.setItem('takt.v1', d); }, roh); await p.reload(); await p.waitForTimeout(150);
      await p.evaluate(q => window.TrackHuelle.nacht(q), naechte.stress);
      await bereich(p, v); if (sub) await p.click('#v-' + v + ' .subtabs [data-v="' + sub + '"]'); await p.waitForTimeout(150);
      for (const q of tipp) { await p.click(q); await p.waitForTimeout(350); }
      if (!tipp.length || await p.$('dialog[open]')) auf++; else console.log('            nicht offen: ' + name);
      const m = await p.evaluate(messen); n += m.n; for (const k in fund) m[k].forEach(x => fund[k].push(name + ': ' + x));
      if (name === 'Gym' && breite === 390) {   // Gegenprobe: Die Messung sieht einen Verstoß, und nur ihn
        await p.addStyleTag({ content: '#v-training .rows.one{background:rgb(33,33,36)!important}' }); const g = await p.evaluate(messen); P.ok('Gegenprobe: ein Kasten auf der falschen Ebene wird gefunden', !m.ebene.length && g.ebene.some(x => /^3 auf 1/.test(x)), JSON.stringify([m.ebene, g.ebene])); }
    }
    const kurz = l => l.length + ' × ' + l.slice(0, 6).join(' | ');
    P.ok('alle ' + ORTE.length + ' Orte offen, Flächen gemessen' + b, auf === ORTE.length && n > 80, auf + ' Orte, ' + n + ' Flächen');
    P.ok('jede Fläche genau eine Ebene heller als das, worauf sie liegt; jedes Blatt Ebene 2' + b, !fund.ebene.length, kurz(fund.ebene));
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
    fehler = fehler.concat(o.fehler); if (breite === 390) await o.browser.close();
  }
  await P.ende(o.browser, fehler);
});
