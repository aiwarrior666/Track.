// Design-Regeln (DESIGN.md, sein Wort 17.12.: „feste Design-Regeln … für jede Art von Elementen“): misst an allen Seiten und Blättern, ob jedes Teil seiner Regel folgt.
// Was heute bekannt abweicht (DESIGN.md, Abschnitt 11), steht hier in den Listen …_ALT; alles Neue außerhalb der Regeln fällt auf. Nur Beispieldaten.
// ZEIG=1 node tests/design.js   nennt zusätzlich, wo die bekannten Abweichungen sitzen.   ALT=<ordner> prüft eine andere index.html (Gegenprobe mit verdorbener Kopie).
const { tag, oeffnen, bereich, cardio, cardioBlatt, pruefer, lauf } = require('./lib'); const { beispiel } = require('./daten');

const REGELN = {
  STUFEN: [10, 11, 12, 13, 14, 15, 16, 17, 20, 24, 30, 46, 72],        // die dreizehn Stufen (DESIGN.md 2.3); in der App nur als Variablen --t-…
  STUFEN_ALT: [],                                                   // bekannte Abweichungen: seit dem Angleichen vom 17.12. keine
  RUND: [0, 10, 16, 22, 24, 32],                                    // feste Rundungen (DESIGN.md 2.2; 22 = Feld mit mehreren Zeilen); dazu Kapsel und Kreis
  RUND_ALT: {},
  MILCH: '.tabs-in,.toast,.lx-pm,.pull-m,#bb-bar,.l-resv',         // Milchglas nur an Schwebendem (Abschnitt 3)
};


/* läuft in der Seite: misst alles Sichtbare im obersten Blatt oder in der Seite */
const messen = R => {
  /* oberstes Blatt: das, das in der Mitte des Bildschirms wirklich oben liegt (Audit 21.12., T2b-4: Bis dahin das letzte dialog[open] im Aufbau; bei zwei offenen Blättern wurde so
     dreimal „Plan“ gemessen statt „Blatt der Übung“, „Anleitung“ und „Einheit im Plan“) */
  const mitte = document.elementFromPoint(innerWidth / 2, innerHeight / 2), top = (mitte && mitte.closest('dialog[open]')) || [...document.querySelectorAll('dialog[open]')].pop(), root = top || document.body, out = { schrift: [], schriftAlt: [], rund: [], rundAlt: [], milch: [], teil: [], teilAlt: [], tipp: [], luft: [], n: 0 };
  const art = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 3).join('.') : '');
  const wo = e => { const v = e.closest('dialog,.view'), el = e.parentElement; return art(e) + (el && !e.classList.length ? ' in ' + art(el) : '') + (v ? ' in ' + (v.id || v.tagName) : ''); };
  const sichtbar = e => (e.offsetParent || getComputedStyle(e).position === 'fixed') && e.getBoundingClientRect().width > 1;
  /* Soll-Werte aus den Variablen, im selben Zusammenhang (Seite oder Blatt) */
  const probe = document.createElement('i'); probe.style.cssText = 'position:fixed;left:-99px;top:-99px;width:9px;height:9px'; (top || document.body).appendChild(probe);
  const soll = (eig, wert) => { probe.style[eig] = wert; const w = getComputedStyle(probe)[eig]; probe.style[eig] = ''; return w; };
  const F = { surface: soll('backgroundColor', 'var(--surface)'), fill: soll('backgroundColor', 'var(--fill)'), fest: soll('backgroundColor', 'var(--sheet-fest)'), ink: soll('color', 'var(--ink)'), sel: soll('backgroundColor', 'var(--sel)'), muted: soll('color', 'var(--muted)'), on: soll('color', 'var(--on-accent)') };
  const K = { karte: soll('boxShadow', 'var(--rand-k)'), teil: soll('boxShadow', 'var(--rand-s)'), ring: soll('boxShadow', 'var(--g-pix)') };
  probe.remove();
  const kapsel = (e, c) => parseFloat(c.borderTopLeftRadius) >= Math.min(e.offsetWidth, e.offsetHeight) / 2 - 1 || /%/.test(c.borderTopLeftRadius) && parseFloat(c.borderTopLeftRadius) >= 50;
  root.querySelectorAll('*').forEach(e => {
    if (!sichtbar(e) || e.closest('svg') || e === probe) return; if (top && !top.contains(e)) return;
    const c = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; out.n++;
    const eigen = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()), feld = /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName);
    /* Schrift: nur Stufen */
    if (eigen || feld) { const g = Math.round(parseFloat(c.fontSize) * 10) / 10; const schmal = g === 10 && innerWidth <= 350 && e.closest('.tab') || g >= 40 && g <= 46 && e.matches('.num') || g >= 20 && g <= 30 && e.closest('.ov .v');   /* mit Grund: Name „Gesundheit“ in der Leiste bei 320 px; fließende Zahlen (große Zahl 40 bis 46, Zahl in der Heute-Karte 20 bis 30): größter Wert ist eine Stufe */
      if (!R.STUFEN.includes(g) && !schmal) (R.STUFEN_ALT.includes(g) ? out.schriftAlt : out.schrift).push(g + ' ' + wo(e)); }
    /* Rundung: feste Stufen, Kapsel oder Kreis */
    const flaeche = c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none' || c.boxShadow !== 'none';
    if (flaeche) { const rd = parseFloat(c.borderTopLeftRadius) || 0; if (!R.RUND.includes(rd) && !kapsel(e, c)) { const alt = (R.RUND_ALT[rd] || []).some(k => e.classList.contains(k)); (alt ? out.rundAlt : out.rund).push(rd + ' ' + wo(e)); } }
    /* Milchglas nur an Schwebendem */
    if ((c.backdropFilter || c.webkitBackdropFilter || 'none') !== 'none' && !e.matches(R.MILCH)) out.milch.push(wo(e));
  });
  /* Teile: eine Regel je Art (Abschnitt 8) */
  const pruef = (name, sel, fn, alt) => root.querySelectorAll(sel).forEach(e => { if (!sichtbar(e) || top && !top.contains(e)) return; const c = getComputedStyle(e), f = fn(e, c); if (f) ((alt && alt(e, c, f)) ? out.teilAlt : out.teil).push(name + ': ' + f + ' · ' + wo(e)); });
  const erst = (...l) => l.find(x => x) || '';
  pruef('Karte', '.card,.ov,.reminds,ul.entries,ul.rows,.folds', (e, c) => e.matches('ul') && c.backgroundColor === 'rgba(0, 0, 0, 0)' && e.parentElement.closest('.card,.folds,.entries') ? '' : erst(c.backgroundColor !== F.surface && 'Fläche ' + c.backgroundColor, c.borderTopLeftRadius !== '24px' && 'Rundung ' + c.borderTopLeftRadius, c.boxShadow !== K.karte && 'Kante anders'));
  pruef('Kachel', '.fig', (e, c) => erst(c.backgroundColor !== F.surface && 'Fläche ' + c.backgroundColor, c.borderTopLeftRadius !== '16px' && 'Rundung ' + c.borderTopLeftRadius, c.boxShadow !== K.karte && 'Kante anders'));
  pruef('Hauptknopf', '.primary', (e, c) => erst(!kapsel(e, c) && 'keine Kapsel', e.offsetHeight < 44 && 'Höhe ' + e.offsetHeight, c.backgroundImage === 'none' && 'ohne Verlauf', c.color !== F.on && 'Schrift ' + c.color, c.fontWeight !== '600' && 'Gewicht ' + c.fontWeight));
  pruef('Nebenknopf', '.ghost', (e, c) => erst(!kapsel(e, c) && 'keine Kapsel', e.offsetHeight < 44 && 'Höhe ' + e.offsetHeight, c.backgroundColor !== F.fill && 'Fläche ' + c.backgroundColor, c.boxShadow !== K.teil && 'Kante anders', c.fontWeight !== '500' && 'Gewicht ' + c.fontWeight),
    (e, c, f) => /^Gewicht 600/.test(f) && !!e.closest('.duo') || e.id === 'l-del');   /* „Training verwerfen“ ist eine rote Schrift ohne Fläche */
  /* Chip (seit 17.12. abends, seine Wahl B aus Tafel 22): nicht gewählt ist leise, mit Kante und Schrift --muted; ohne Zustand (Aktion wie „+“) in der Tinte. Seit dem Glas (31.12.) tragen Knopf, Chip,
     Schalter und Feld überall dieselbe Scheibe --fill, egal ob auf Seite, Kasten oder Blatt */
  pruef('Chip', '.chip:not([aria-pressed="true"])', (e, c) => { const wahl = e.getAttribute('aria-pressed') === 'false', soll = F.fill;
    return erst(!kapsel(e, c) && 'keine Kapsel', c.backgroundColor !== soll && 'Fläche ' + c.backgroundColor, c.boxShadow !== K.teil && 'Kante anders', wahl && c.color !== F.muted && 'nicht gewählt, Schrift ' + c.color); });
  /* Gewählt: Kapsel unter anderen Kapseln = Glas-Ring auf Fläche Stufe 3; wandernde Markierung und heutiger Tag = nur der Ring */
  pruef('Gewählt', '.chip[aria-pressed="true"],.lx-tab[aria-pressed="true"]', (e, c) => erst(c.boxShadow !== K.ring && 'ohne Glas-Ring', c.backgroundColor !== F.sel && 'Fläche ' + c.backgroundColor + ' statt Stufe 3', c.color !== F.ink && 'Schrift ' + c.color));
  pruef('Gewählt', '.seg2 button[aria-pressed="true"],.wd.now', (e, c) => erst(c.boxShadow !== K.ring && 'ohne Glas-Ring', c.backgroundColor !== 'rgba(0, 0, 0, 0)' && 'mit Fläche ' + c.backgroundColor, c.color !== F.ink && !e.matches('.wd') && 'Schrift ' + c.color));
  pruef('Schalter', '.seg2', (e, c) => erst(!kapsel(e, c) && 'keine Kapsel', c.backgroundColor !== F.fill && 'Fläche ' + c.backgroundColor, c.boxShadow !== 'none' && 'Bahn mit Kante'));
  pruef('Runder Knopf', '.x,.add,.lx-m', (e, c) => erst(!kapsel(e, c) && 'nicht rund', c.boxShadow !== K.ring && 'ohne Glas-Ring'));
  pruef('Feld', 'input[type="text"],input[type="number"],input[type="search"],input:not([type]),textarea', (e, c) => erst(parseFloat(c.fontSize) < 16 && 'Schrift ' + c.fontSize, c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== F.fill && 'Fläche ' + c.backgroundColor, c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.borderTopLeftRadius !== '22px' && 'Rundung ' + c.borderTopLeftRadius));
  pruef('Abschnittstitel', '.sec', (e, c) => erst(c.fontSize !== '16px' && 'Größe ' + c.fontSize, c.fontWeight !== '700' && 'Gewicht ' + c.fontWeight, !/Outfit/.test(c.fontFamily) && 'nicht Titelschrift', c.color !== F.ink && 'Farbe ' + c.color));
  /* Leiste unten (18.12., seine Wahl 1): Glas-Ring außen, gewählter Bereich ohne Linse (nur hell und fett) */
  pruef('Leiste', '.tabs-in', (e, c) => erst(!/blur\(24px\)/.test(c.backdropFilter || c.webkitBackdropFilter || '') && 'ohne Unschärfe 24', getComputedStyle(e, '::after').display === 'none' && 'ohne Ring außen', getComputedStyle(e, '::before').display !== 'none' && 'mit Linse am gewählten Bereich'));
  pruef('Schwebendes', '.toast:not([hidden]),.lx-pm', (e, c) => erst(!/blur\(24px\)/.test(c.backdropFilter || c.webkitBackdropFilter || '') && 'ohne Unschärfe 24', !c.boxShadow.includes(K.ring.split(', rgb')[0]) && c.boxShadow.indexOf('0.44') < 0 && 'ohne Glas-Ring'));
  if (top) { const c = getComputedStyle(top), voll = top.offsetWidth >= innerWidth - 1; if (c.backgroundColor !== F.fest) out.teil.push('Blatt: Fläche ' + c.backgroundColor + ' · ' + art(top)); if (!voll && c.borderTopLeftRadius !== '32px') out.teil.push('Blatt: Rundung ' + c.borderTopLeftRadius + ' · ' + art(top)); }
  /* Tippflächen: jedes Bedienteil in die Mitte holen und nach vier Seiten abtasten */
  const trifft = (e, x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t) || !!(t.closest('label') && t.closest('label').contains(e)) || t.closest('button,a,label') === e.closest('button,a,label')); };
  /* Luft zwischen den Blöcken der Seite oder des Blatts: nur die Leiter 8 · 12 · 16 · 24 (DESIGN.md 2.1); ab 40 ist es freier Platz, kein Abstand */
  { const haus = top ? top.querySelector('form') || top : document.querySelector('.view:not([hidden])'), fest = e => /absolute|fixed|sticky/.test(getComputedStyle(e).position), kinder = haus ? [...haus.children].filter(e => sichtbar(e) && e.getBoundingClientRect().height > 2 && !fest(e)) : [];
    kinder.forEach((e, i) => { if (!i) return; const v = kinder[i - 1], l = Math.round(e.getBoundingClientRect().top - v.getBoundingClientRect().bottom), rand = [e, v].some(x => x.matches('.lx-tabs')) ? 1 : 0;   /* .lx-tabs: 1 px mehr Kasten für das äußere Pixel des Rings */
      if (l > 0 && l < 40 && ![8, 12, 16, 24].includes(l + rand)) out.luft.push(l + ' zwischen ' + art(v) + ' und ' + wo(e)); }); }
  root.querySelectorAll('button,input:not([type="hidden"]),select,textarea,a[href]').forEach(e => {
    if (!sichtbar(e) || e.disabled || top && !top.contains(e)) return; if (!e.closest('.tabs,header.top,.fuss,.sh-head,.toast')) e.scrollIntoView({ block: 'center' });
    const r = e.getBoundingClientRect(), cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = r.top + r.height / 2; if (cy < 0 || cy > innerHeight || !trifft(e, cx, cy)) return;
    const weit = (dx, dy) => { let d = 0; while (d < 44 && trifft(e, cx + dx * (d + 1), cy + dy * (d + 1))) d++; return d; };
    const b = weit(-1, 0) + weit(1, 0) + 1, h = weit(0, -1) + weit(0, 1) + 1;
    /* liegt ein offenes Menü oder ein Hinweis zum Teil darüber, zählt das Teil nicht: Das Schwebende ist dann das Ziel (17.12., nach den neuen Abständen lag die Kante des Menüs mitten auf „Empfehlung“) */
    if ([[0, -22], [0, 22], [-22, 0], [22, 0]].some(([dx, dy]) => { const t = document.elementFromPoint(cx + dx, cy + dy), f = t && t.closest('.lx-pm,.pull-m,.toast'); return f && !f.contains(e); })) return;
    if (b < 43 || h < 43) out.tipp.push(Math.min(b, 44) + '×' + Math.min(h, 44) + ' ' + wo(e) + ' „' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 14) + '“');
  });
  return out;
};

lauf(async () => {
  const P = pruefer('Design-Regeln');
  for (const [breite, hell] of [[390, false], [320, true]]) {   // hell: das iPhone steht auf „hell“; die App bleibt dunkel (seit v325 nur noch ein Aussehen)
    const B = ' (' + breite + ' px' + (hell ? ', iPhone auf hell' : '') + ')';
    const o = await oeffnen({ daten: beispiel(), breite, hell, url: process.env.ALT ? 'file://' + process.env.ALT + '/index.html' : undefined }), p = o.page, alle = { schrift: new Set(), schriftAlt: new Set(), rund: new Set(), rundAlt: new Set(), milch: new Set(), teil: new Set(), teilAlt: new Set(), tipp: new Set(), luft: new Set() };
    let teile = 0, orte = 0;
    const lesen = async () => { const m = await p.evaluate(messen, REGELN); teile += m.n; orte++; Object.keys(alle).forEach(k => m[k].forEach(x => alle[k].add(x))); };
    const zu = async () => { await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await p.waitForTimeout(250); };
    const auf = async sel => { await p.click(sel); await p.waitForTimeout(400); await lesen(); };
    for (const b of ['heute', 'training', 'gewicht']) {
      await bereich(p, b); await p.waitForTimeout(400); await lesen();
      const subs = await p.evaluate(b => [...document.querySelectorAll('#v-' + b + ' .subtabs button')].map(x => x.dataset.v), b);
      for (const v of subs.slice(1)) { await p.click('#v-' + b + ' .subtabs button[data-v="' + v + '"]'); await p.waitForTimeout(400); await lesen(); }
      if (subs.length) { await p.click('#v-' + b + ' .subtabs button[data-v="' + subs[0] + '"]'); await p.waitForTimeout(300); }
    }
    await bereich(p, 'heute'); await p.waitForTimeout(300); await auf('#gear'); await zu();
    await bereich(p, 'gewicht'); await p.waitForTimeout(300); await auf('#v-gewicht [data-w="add"]'); await zu();
    await bereich(p, 'training'); await p.waitForTimeout(300); await p.click('#v-training .subtabs [data-v="kraft"]'); await p.waitForTimeout(300);
    await auf('#v-training h2.sec [data-k="ordnen"]'); await p.click('#osheet [data-o="uebungen"]'); await p.waitForTimeout(200); await auf('#osheet [data-k="ex"]');
    await auf('#xsheet [data-x="tab"][data-v="a"]'); await zu();
    /* Bis zum Ausbau von Planer und Finanzen (19.12.) hier: Einstellungen der Finanzen (Zahnrad im Bereich) und das Blatt einer Notiz. Seitdem die Gegenstücke, die bleiben:
       Einstellungen des Gym (Zahnrad im Bereich) und zwei Blätter mit Eingabefeldern, „Einheit im Plan“ und „Lauf eintragen“. */
    await auf('#gear'); await zu();
    await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.waitForTimeout(300); await auf('#o-items .o-go'); await zu();
    /* Cardio seit dem großen Umbau (25.12.): die Seite ist oben gemessen, dazu ihre drei Blätter (Alle Läufe trägt, was bis v349 auf der Seite stand) */
    for (const was of ['laeufe', 'wochen', 'best']) { await cardioBlatt(p, was); await p.waitForTimeout(300); await lesen(); await zu(); }
    await cardio(p); await p.waitForTimeout(300); await auf('#v-training [data-t="add"]'); await zu();
    await p.click('#v-training .subtabs [data-v="kraft"]'); await p.waitForTimeout(300);
    await auf('#v-training .rows.one .row'); await auf('#l-items [data-la="menu"]'); await zu();
    const zeig = (k, n) => [...alle[k]].slice(0, n || 12).join('\n            ') + (alle[k].size > (n || 12) ? '\n            … und ' + (alle[k].size - (n || 12)) + ' weitere' : '');
    P.ok('gemessen wurde wirklich etwas: ' + orte + ' Seiten und Blätter' + B, orte >= 18 && teile > 800, orte + ' Orte, ' + teile + ' Teile');   // bis zum Ausbau von Planer und Finanzen (19.12.) 19 Orte, dann 15, mit den drei Blättern von Cardio (25.12.) 18
    P.ok('Schrift: nur die zwölf Stufen aus DESIGN.md' + B, !alle.schrift.size, zeig('schrift'));
    P.ok('Rundung: nur 10, 16, 22, 24, 32, Kapsel oder Kreis' + B, !alle.rund.size, zeig('rund'));
    P.ok('Milchglas nur an Schwebendem' + B, !alle.milch.size, zeig('milch'));
    P.ok('Karte, Kachel, Knöpfe, Chip, Schalter, Feld, Blatt, Schwebendes: jedes folgt seiner Regel' + B, !alle.teil.size, zeig('teil', 20));
    P.ok('Tippflächen mindestens 44 × 44' + B, !alle.tipp.size, zeig('tipp', 20));
    P.ok('Luft zwischen Blöcken: nur 8, 12, 16 oder 24' + B, !alle.luft.size, zeig('luft', 20));
    /* Zahlenschrift: Komma und Punkt schmal, Doppelpunkt so breit wie eine Ziffer, jedes Zeichen mittig in seinem Platz (17.12.: der Doppelpunkt war mit dem schmalen Punkt nach links gerutscht) */
    const mono = await p.evaluate(async () => { await document.fonts.load('100px "Track Mono"'); const c = document.createElement('canvas').getContext('2d'); c.font = '100px "Track Mono"'; const o = {};
      for (const z of ['0', ',', '.', ':', ';']) { const m = c.measureText(z); o[z] = { b: Math.round(m.width), mitte: Math.round((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 - m.width / 2) }; } return o; });
    P.ok('Zahlenschrift: Komma und Punkt schmal (56 %), Doppelpunkt wie eine Ziffer, alle mittig' + B, mono['0'].b === 60 && mono[','].b === 34 && mono['.'].b === 34 && mono[':'].b === 60 && [',', '.', ':', ';'].every(z => Math.abs(mono[z].mitte) <= 4), JSON.stringify(mono));
    P.ok('keine Seitenfehler' + B, !o.fehler.length, o.fehler.join());
    console.log('            bekannte Abweichungen' + B + ': Schrift ' + alle.schriftAlt.size + ' Stellen, Rundung ' + alle.rundAlt.size + ', Teile ' + alle.teilAlt.size);
    if (process.env.ZEIG) ['schriftAlt', 'rundAlt', 'teilAlt'].forEach(k => console.log('            ' + k + ':\n            ' + zeig(k, 60)));
    await o.browser.close();
  }
  /* im Code: Größen stehen nur einmal, in :root (seit dem Angleichen vom 17.12.) */
  { const html = require('fs').readFileSync((process.env.ALT || __dirname + '/..') + '/index.html', 'utf8'), css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));
    const fest = css.match(/font(-size)?:\s*[0-9.]+px[^;}]*/g) || [], rund = css.match(/border-radius:(9|1[0-9]|2[0-9]|3[0-9])px[^;}]*/g) || [], erlaubt = /^border-radius:(22|13|14)px$/;   // 22: Feld und Leiste zum Anpassen; 13 und 14: halbe Höhe der beiden Schieber (Kapsel)
    const r2 = rund.filter(x => !erlaubt.test(x)), stufen = (css.match(/--t-[a-z]+:\s*[0-9.]+px/g) || []).map(x => parseFloat(x.split(':')[1]));
    P.ok('im Code: keine feste Schriftgröße, nur die Variablen --t-…', !fest.length, fest.slice(0, 8).join(' · '));
    P.ok('im Code: Rundungen nur über --r-… (außer Kapseln)', !r2.length, r2.slice(0, 8).join(' · '));
    const regeln = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim().split('\n').pop(), m[2]]), frei = [], zust = [];
    regeln.forEach(([sel, r]) => { (r.match(/(?:^|;|\s)(?:row-|column-)?gap:[^;]+/g) || []).forEach(g => { if (/calc|clamp|var\(/.test(g)) return; (g.match(/[0-9.]+px/g) || []).forEach(v => { if (![0, 1, 2, 3, 4, 8, 12, 16, 24].includes(parseFloat(v))) frei.push(sel.slice(0, 30) + ' ' + g.trim()); }); });
      if (/:active/.test(sel) && (/opacity:(?!var\(--gedrueckt\))/.test(r) || /scale\((?!var\(--nach)/.test(r))) zust.push(sel.slice(0, 40));
      if (/:disabled|aria-disabled/.test(sel) && /opacity:(?!var\(--gesperrt)/.test(r)) zust.push(sel.slice(0, 40)); });
    P.ok('im Code: Abstände in Gruppen (gap) nur 4, 8, 12, 16, 24 (Feinmaß 1 bis 3)', !frei.length, frei.slice(0, 8).join(' · '));
    P.ok('im Code: gedrückt und gesperrt nur über die Variablen der Zustände', !zust.length, zust.slice(0, 8).join(' · '));
    P.ok('im Code: die Variablen --t-… sind genau die dreizehn Stufen', JSON.stringify(stufen) === JSON.stringify(REGELN.STUFEN), stufen.join());
    /* Geschweifte Klammern im Stil (19.12.): In v307 bis v309 fehlte vor einer Zeile das „@media (max-width:360px){“; ihre schließende Klammer war überzählig, der Browser verwarf dadurch
       die folgende Regel .sl-b{opacity:.55}, und die schmale Fassung der Zeile galt bei jeder Breite. Gezählt wird von vorn, ohne Kommentare, Zeichenketten und den Inhalt von url(…):
       Die Tiefe fällt nie unter 0 und endet bei 0. */
    const stil = css.slice(css.indexOf('>') + 1), z0 = html.slice(0, html.indexOf('<style>')).split('\n').length; let tief = 0, zeile = z0, unter = 0;
    for (let i = 0; i < stil.length; i++) { const c = stil[i];
      if (c === '\n') zeile++;
      else if (c === '/' && stil[i + 1] === '*') { const e = stil.indexOf('*/', i + 2), bis = e < 0 ? stil.length : e + 1; zeile += stil.slice(i, bis).split('\n').length - 1; i = bis; }
      else if (c === '"' || c === "'") { let j = i + 1; while (j < stil.length && stil[j] !== c && stil[j] !== '\n') j += stil[j] === '\\' ? 2 : 1; i = stil[j] === '\n' ? j - 1 : j; }
      else if (/^url\($/i.test(stil.substr(i, 4))) { let j = i + 4; while (/\s/.test(stil[j] || 'x')) j++; if (stil[j] === '"' || stil[j] === "'") i = j - 1; else { const e = stil.indexOf(')', j); i = e < 0 ? stil.length : e; } }
      else if (c === '{') tief++;
      else if (c === '}') { tief--; if (tief < 0 && !unter) unter = zeile; } }
    P.ok('Stil: geschweifte Klammern ausgeglichen', !unter && tief === 0, unter ? 'überzählige „}“ in Zeile ' + unter + ' von index.html' : 'am Ende noch ' + tief + ' offen'); }
  /* Blatt Schlaf (19.12., derselbe Fehler): Die Knöpfe im Kopf (Ø 7 T | 14 T | 30 T) haben 10 px Polster; nur bis 360 px Breite 7 px. Der Schalter mit fünf Zeiträumen (6A) hat überall 7 px.
     In v307 bis v309 galten die 7 px bei jeder Breite. Zehn Nächte mit Phasen aus Health, damit es die Seite Schlaf gibt. */
  { const kp = {}; for (let i = 0; i < 10; i++) { const k = tag(i), m = new Date(k + 'T00:00:00').getTime(); kp[k] = { sl: 420 + i, na: m - 36e5, nb: m + 6.5 * 36e5, pw: 15, pr: 90, pk: 240, pt: 75 }; }
    const o = await oeffnen({ daten: { S: { routines: [], running: null }, LY: {}, T: { runs: {}, kp } }, url: process.env.ALT ? 'file://' + process.env.ALT + '/index.html' : undefined }), p = o.page;
    const polster = async (breite, wo = '.sl-kopf') => { await p.setViewportSize({ width: breite, height: 844 }); await p.waitForTimeout(120); return p.$$eval('#slsheet ' + wo + ' .seg2.mini button', l => l.map(b => getComputedStyle(b).paddingLeft).join()); };
    await bereich(p, 'gewicht'); await p.click('#v-gewicht [data-g="sub"][data-v="nacht"]'); await p.waitForTimeout(200); await p.click('#v-gewicht [data-g="schlaf"]'); await p.waitForTimeout(300);
    const imBlatt = [await polster(390), await polster(360)];
    await p.click('#sl-body .sl-v'); await p.waitForTimeout(300);
    const inEbene = [await polster(390, '.a-range'), await polster(320, '.a-range')];
    P.ok('Blatt Schlaf: Zeitraum-Knöpfe im Kopf haben bei 390 px Breite das volle Polster (10 px), erst ab 360 px Breite 7 px', JSON.stringify([imBlatt, inEbene]) === JSON.stringify([['10px,10px,10px', '7px,7px,7px'], ['7px,7px,7px,7px,7px', '7px,7px,7px,7px,7px']]) && !o.fehler.length, JSON.stringify([imBlatt, inEbene]) + ' ' + o.fehler.join());
    /* Balken der Nächte (Gegenprüfer 19.12.: ohne Prüfung): in „Verlauf“ ist nur die gewählte Nacht voll deckend, die anderen 55 %. In v307 bis v309 fiel die Regel
       durch die überzählige Klammer aus (alle 100 %). */
    await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await p.waitForTimeout(150);
    await p.click('#v-gewicht .n-hero'); await p.waitForTimeout(400); await p.click('#sl-body [data-sl="30"]'); await p.waitForTimeout(500);
    const deck = await p.evaluate(() => { const z = {}; document.querySelectorAll('#sl-body .sl-b').forEach(e => { z[(e.classList.contains('hier') ? 'hier ' : 'sonst ') + getComputedStyle(e).opacity] = 1; }); return Object.keys(z).sort().join(); });
    P.ok('Schlaf, Verlauf: die gewählte Nacht deckt voll, die anderen Balken 55 %', deck === 'hier 1,sonst 0.55', deck);
    await o.browser.close(); }
  /* Kopf von Training → Fortschritt: so eng, wie er ihn seit v308 kennt (7 px Polster bei jeder Breite); nur die Blätter im Schlaf haben über 360 px wieder 10 px */
  { const o = await oeffnen({ daten: beispiel(), url: process.env.ALT ? 'file://' + process.env.ALT + '/index.html' : undefined }), p = o.page;
    await bereich(p, 'training'); await p.click('#v-training .subtabs [data-v="fort"]'); await p.waitForTimeout(300);
    const f = await p.$$eval('#v-training .seg2.f-zr button', l => [l.length, [...new Set(l.map(b => getComputedStyle(b).paddingLeft))].join()]);
    P.ok('Fortschritt: fünf Zeitraum-Knöpfe mit 7 px Polster bei 390 px Breite (wie seit v308 zu sehen)', JSON.stringify(f) === JSON.stringify([5, '7px']), JSON.stringify(f));
    await o.browser.close(); }
  /* Zahlenschrift mit Hinting (so zeichnet Linux und der Testrechner von GitHub; iPhone und Mac nicht): Doppelpunkt und Strichpunkt sind zusammengesetzt und waren bis v309 dort
     so schmal wie der Punkt und saßen links („12:34“ 274 statt 300 px bei 100 px Schrift). Seit v303 war der Lauf bei GitHub deshalb rot, hier grün. */
  { const o = await oeffnen({ start: { args: ['--font-render-hinting=full'] }, url: process.env.ALT ? 'file://' + process.env.ALT + '/index.html' : undefined }), p = o.page;
    const m = await p.evaluate(async () => { await document.fonts.load('100px "Track Mono"'); const c = document.createElement('canvas').getContext('2d'); c.font = '100px "Track Mono"'; const r = {};
      for (const z of ['0', ':', ';']) { const q = c.measureText(z); r[z] = [Math.round(q.width), Math.round((q.actualBoundingBoxRight - q.actualBoundingBoxLeft) / 2 - q.width / 2)]; }
      const s = document.createElement('span'); s.style.cssText = 'font:100px "Track Mono";position:absolute;white-space:pre'; s.textContent = '12:34'; document.body.appendChild(s); r.dom = Math.round(s.getBoundingClientRect().width); s.remove(); return r; });
    P.ok('Zahlenschrift mit Hinting: Doppelpunkt und Strichpunkt so breit wie eine Ziffer und mittig, „12:34“ 300 px breit', m['0'][0] === 60 && m[':'][0] === 60 && m[';'][0] === 60 && Math.abs(m[':'][1]) <= 4 && Math.abs(m[';'][1]) <= 4 && m.dom === 300, JSON.stringify(m));
    await o.browser.close(); }
  await P.ende(null, []);
});
