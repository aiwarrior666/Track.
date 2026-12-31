// Gesundheit (v242): Reiter „Gesundheit“ (Kennung bleibt gewicht) mit „Nacht | Gewicht“; je Nacht HRV, SpO2, Ruhepuls, Temperatur, Atemfrequenz aus Health (iPhone-App ab 3.8),
// Bereich aus den eigenen 30 Nächten davor, Ausreißer rot oder grün, Blatt mit Kurve der Nacht (Nachricht nacht, Antwort TrackHuelle.nacht) und Verlauf der Nächte. Die Uhr steht fest: Mittwoch, 9.12.2026, 10:00.
const { oeffnen, text, bereich, gespeichert, pruefer, lauf } = require('./lib');

const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const MI = new Date(2026, 11, 9, 10, 0), TK = '2026-12-09';
const pad = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
/* 35 ruhige Nächte bis gestern, dann letzte Nacht: HRV zu tief (rot), SpO2 im Bereich, Puls zu hoch (rot), Temperatur +0,7 (rot), Atemfrequenz tiefer (grün) */
function naechte() {
  const kp = {};
  for (let i = 35; i >= 0; i--) {
    const t = new Date(2026, 11, 9 - i), a = new Date(2026, 11, 8 - i, 23, 30).getTime(), b = new Date(2026, 11, 9 - i, 7, 0).getTime();
    kp[key(t)] = i ? { sl: 420, na: a, nb: b, nv: 48 + i % 5, no: 96 + (i % 3) * 0.2, nh: 51 + i % 3, nq: 51 + i % 3, nt: 34.5 + (i % 2) * 0.1, nr: 14 + (i % 3) * 0.2 }
      : { sl: 430, na: a, nb: b, nv: 38, no: 96.2, nh: 60, nq: 60, nt: 35.25, nr: 12, pw: 20, pr: 95, pk: 230, pt: 85 };   // nq (v298): Ruhepuls der Nacht, sonst aus der Kurve gerechnet; Phasen in Minuten: wach, REM, Kern, Tief
  }
  Object.values(kp).forEach(x => { x.nf = [x.nv, 'nv', x.nv]; });   // v331: der Ausreißer-Filter der HRV ist für alle Nächte schon gelaufen (das Nachholen prüft tests/oberflaeche.js)
  kp['2026-11-01'] = { sl: 400, hv: 50 };   // nur Schlaf und HRV des Tages (v240): keine Nacht
  return kp;
}
const daten = kp => ({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: { '2026-12-08': 80.4, '2026-12-09': 80.1 } }, T: { runs: {}, hk: {}, vo: {}, kp } });
const legende = page => page.$$eval('#v-gewicht .ph-l > *', l => l.map(d => [...d.children].filter(x => !x.classList.contains('gw-s')).map(x => x.innerText).join(' ').replace(/\s+/g, ' ').trim()));   // ohne das Wort (normal …), das eigene Prüfungen hat
/* Seit 18.12. (PLAN-GESUNDHEIT.md): Kacheln der Nacht stehen bei „Erholung“, Dauer, Phasen und Schlaf-Werte bei „Schlaf“; die Hilfen wechseln vorher dorthin */
const seite = async (page, v) => { const b = await page.$('#v-gewicht [data-g="sub"][data-v="' + v + '"]'); if (b && (await b.getAttribute('aria-pressed')) !== 'true') { await b.click(); await page.waitForTimeout(80); } };
/* Zurück in die Übersicht „Schlaf“; aus einer Kachel direkt geöffnet gibt es seit v331 kein „‹ Schlaf“: dann schließen und über die große Zahl öffnen */
const slZurueck = async page => { if (await page.isVisible('#sl-zur')) return page.click('#sl-zur'); await page.click('#sl-close'); await page.waitForTimeout(400); await page.click('#v-gewicht .n-hero'); };
const nwKlick = async (page, v) => { await seite(page, 'erholung'); await page.click('#v-gewicht .gwk[data-g="kurve"][data-v="' + v + '"]'); };
const kacheln = async page => { await seite(page, 'erholung'); return page.evaluate(() => [...document.querySelectorAll('#v-gewicht .gwk[data-g="kurve"]')].map(b => b.dataset.v + ':' + (b.classList.contains('aus') ? 'aus' : b.classList.contains('gut') ? 'gut' : b.classList.contains('kal') ? 'kal' : 'ok')).join(' ')) };

lauf(async () => {
  const p = pruefer('Gesundheit'), gleich = (l, ist, soll) => p.ok(l, JSON.stringify(ist) === JSON.stringify(soll), 'ist:  ' + JSON.stringify(ist) + '\n            soll: ' + JSON.stringify(soll));

  /* 1. Ohne Nächte und ohne iPhone-App: der Reiter heißt Gesundheit, darin nur Gewicht wie bisher */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: daten({}) });
    gleich('Reiter heißt Gesundheit', await text(page, '.tab[data-view="gewicht"] span'), 'Gesundheit');
    await bereich(page, 'gewicht');
    gleich('Titel', await text(page, '.mark'), 'Gesundheit.');
    p.ok('ohne Nächte und ohne App: kein Umschalter, Gewicht wie bisher', !(await page.$('#v-gewicht [data-g="sub"]')) && (await text(page, '#v-gewicht')).includes('80,1'));
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 2. Mit Nächten (ohne App): Nacht vorne, fünf Kacheln, Ausreißer markiert; blättern; Blatt mit Verlauf */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: daten(naechte()) });
    await bereich(page, 'gewicht');
    /* Seit 18.12. (PLAN-GESUNDHEIT.md): Erholung und Schlaf als eigene Seiten; vorne die Erholung mit den Kacheln der Nacht, der Schlaf mit Dauer, Phasen und den Schlaf-Werten */
    gleich('Umschalter Schlaf | Erholung | Alter | Gewicht, Erholung gewählt', await page.$$eval('#v-gewicht [data-g="sub"]', l => l.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))), ['Schlaf', 'Erholung*', 'Alter', 'Gewicht']);
    gleich('Titel der Nacht', await text(page, '#v-gewicht .mnav b'), 'Letzte Nacht');
    await page.click('#v-gewicht [data-g="sub"][data-v="nacht"]'); await page.waitForTimeout(80);
    /* Auftrag 19.12.: ohne „· x min wach“ (steht in den Phasen), Kacheln mit Schlafscore (breit), Bilanz, Bedarf; „Schlaf“ raus, Kern rein */
    gleich('Schlaf: oben groß die geschlafene Zeit (REM + Kern + Tief = 410 min, nicht sl), darunter nur die Spanne', [await text(page, '#v-gewicht .n-hero .date'), await text(page, '#v-gewicht .n-hero .num'), await text(page, '#v-gewicht .n-hero .sub')], ['Geschlafen', '6:50', '23:30–07:00']);
    gleich('Schlaf: Werte als Kacheln (seit v341 ohne Tief, REM und Kern: ihr Stand steht in der Phasenkarte), Tipp öffnet „Schlaf im Einzelnen“', await page.$$eval('#v-gewicht .gwk > .nw-n', l => l.map(b => b.textContent)),
      ['Schlafscore', 'Schlafbilanz', 'Schlafbedarf', 'Eingeschlafen', 'Aufgewacht', 'Effizienz', 'Rhythmus']);
    gleich('Schlafphasen ohne App: nur die Anteile aus den gespeicherten Minuten (Reihenfolge wie die Reihen: Wach, REM, Kern, Tief)', [await legende(page), !!(await page.$('#v-gewicht .ph-svg')), await page.$$eval('#v-gewicht .ph-bar i', l => l.length)],
      [['Wach 5 % 20min', 'REM 22 % 1h 35min', 'Kern 53 % 3h 50min', 'Tief 20 % 1h 25min'], false, 4]);
    await page.click('#v-gewicht [data-g="sub"][data-v="erholung"]'); await page.waitForTimeout(80);
    gleich('Kacheln: HRV tief rot, SpO2 im Bereich, Puls hoch rot, Temperatur rot, Atemfrequenz tief grün', await kacheln(page), 'nv:aus no:ok nq:aus nt:aus nr:gut');
    gleich('Werte: Schnitt der Nacht, Temperatur als Abweichung', await page.$$eval('#v-gewicht .gwk[data-g="kurve"] b', l => l.map(b => b.textContent)), ['38ms', '96,2%', '60/min', '+0,6°C', '12,0/min']);   // v358 gegen den Median (18-mal 34,6, 17-mal 34,5): 35,25 − 34,6 = 0,65; bis v357 gegen den Schnitt
    gleich('Erholung: keine Phasen (die stehen beim Schlaf), kein zweiter Kasten mit denselben Werten (Auftrag 19.12.: „das ist doppelt“)', await page.evaluate(() => { const v = document.querySelector('#v-gewicht'); return [!!v.querySelector('.ph-card'), v.querySelectorAll('.er-r').length]; }), [false, 0]);
    gleich('Wortlaut unten in der Kachel', await text(page, '#v-gewicht .gwk[data-g="kurve"][data-v="nv"] .gw-s'), 'unter normal');
    /* Prüfer 19.12., Fund 1: die Kachel Schlaf auf Heute zeigt dieselbe Dauer wie die Seite (REM + Kern + Tief = 6:50, nicht sl 430 = 7:10) */
    await bereich(page, 'heute'); gleich('Heute: Vitalwerte, Schlaf wie die große Zahl beim Schlaf', [await page.$$eval('#v-heute .vw .gwk > .nw-n', l => l.map(b => b.textContent)), await text(page, '#v-heute .vw .gwk[data-v="sl"] b')],
      [['HRV', 'Ruhepuls', 'Schlaf', 'Atemfrequenz', 'SpO₂', 'Temperatur', 'Gewicht'], '6:50Std']);   // seit Bausitzung 2 (6B) steht Gewicht im selben Raster
    /* Seine Wahl B 19.12.: Schlaf zeigt die Phasen der Nacht (vier Stücke, darunter Tief 1:25 und REM 1:35) statt einer Kurve; Erholung, wo es sie gibt, ihre Teile statt Kurve und Satz; Linien leuchten (#g-schein) */
    /* Seine Wahl 4A 19.12.: oben Erholung und Schlaf(-score) mit Kreis (seit v360; davor Kappen, bis v356 Bögen); ohne Puls des Tages keine Belastung; Linie beim Gewicht mit Schein */
    gleich('Heute: Erholung und Schlaf mit Kreis, keine Belastung ohne Puls, Gewicht mit Schein', await page.evaluate(() => { const g = document.querySelector('#v-heute .hk-gewicht .hk-sp path:not(.g-end)');
      return [[...document.querySelectorAll('#v-heute .tr-k')].map(k => k.dataset.v), document.querySelectorAll('#v-heute .ks-k').length, !document.querySelector('#v-heute .hk-schlaf, #v-heute .hk-erholung'), !g || getComputedStyle(g).filter.includes('g-schein')]; }), [['erholung', 'schlaf'], 2, true, true]);
    await bereich(page, 'gewicht');
    /* Fund 3: die Anordnung der Seite Schlaf bleibt gespeichert (E.lay.schlaf) */
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); o.E = Object.assign({}, o.E, { lay: { schlaf: { o: [], h: ['div-ph-card'] } } }); localStorage.setItem('takt.v1', JSON.stringify(o)); });
    await page.reload(); await page.waitForTimeout(300); await bereich(page, 'gewicht');
    gleich('E.lay.schlaf übersteht das Neuladen', JSON.stringify((await gespeichert(page)).E.lay), JSON.stringify({ schlaf: { o: [], h: ['div-ph-card'] } }));
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); delete o.E.lay; localStorage.setItem('takt.v1', JSON.stringify(o)); }); await page.reload(); await page.waitForTimeout(300); await bereich(page, 'gewicht');
    p.ok('vor ist zu, zurück offen', await page.evaluate(() => document.querySelector('#v-gewicht [data-g="next"]').disabled && !document.querySelector('#v-gewicht [data-g="prev"]').disabled));
    await page.click('#v-gewicht [data-g="prev"]'); await page.waitForTimeout(80);
    gleich('zurück: die Nacht davor, alles im Bereich', [await text(page, '#v-gewicht .mnav b'), await kacheln(page)], ['Nacht zum Di., 8. Dez.', 'nv:ok no:ok nq:ok nt:ok nr:ok']);
    await page.click('#v-gewicht [data-g="sub"][data-v="nacht"]'); await page.waitForTimeout(80);
    p.ok('… beim Schlaf dieselbe Nacht, ohne Phasen keine Karte', (await text(page, '#v-gewicht .mnav b')) === 'Nacht zum Di., 8. Dez.' && !(await page.$('#v-gewicht .ph-card')));
    await page.click('#v-gewicht [data-g="sub"][data-v="erholung"]'); await page.waitForTimeout(80);
    for (let i = 0; i < 40; i++) { const zu = await page.evaluate(() => document.querySelector('#v-gewicht [data-g="prev"]').disabled); if (zu) break; await page.click('#v-gewicht [data-g="prev"]'); }
    gleich('erste Nacht: noch kein Bereich (ab 7 Nächten)', [await kacheln(page), await text(page, '#v-gewicht .gwk[data-g="kurve"][data-v="nv"] .gw-s')], ['nv:kal no:kal nq:kal nt:kal nr:kal', 'Bereich in 7 Nächten']);
    gleich('erste Nacht: zurück ist zu, die Nacht nur mit Tageswerten zählt nicht', await text(page, '#v-gewicht .mnav b'), 'Nacht zum Mi., 4. Nov.');
    for (let i = 0; i < 40; i++) { const zu = await page.evaluate(() => document.querySelector('#v-gewicht [data-g="next"]').disabled); if (zu) break; await page.click('#v-gewicht [data-g="next"]'); }
    await nwKlick(page, 'nv'); await page.waitForTimeout(120);
    p.ok('Tipp auf HRV öffnet das Blatt', await page.evaluate(() => document.querySelector('#ngsheet').open) && (await text(page, '#ng-title')) === 'HRV');
    p.ok('ohne App: Hinweis statt Kurve, dazu Schnitt der 30 Nächte', (await text(page, '#ng-body')).includes('kommt aus Health') && (await text(page, '#ng-body')).includes('dein Normal'));
    gleich('Verlauf der letzten 30 Nächte: Linie, die letzte hervorgehoben und rot', await page.evaluate(() => { const s = document.querySelector('#ng-body .nk'); return [!!s.querySelector('.g-trend'), s.querySelectorAll('.nk-bd').length === 2, s.querySelectorAll('.nk-a').length, !!s.querySelector('.nk-p')]; }), [true, true, 1, true]);
    p.ok('Bereich als Text', /Dein Bereich \(gestrichelt\): \d+–\d+ ms, aus 35 Nächten\./.test(await text(page, '#ng-body')), await text(page, '#ng-body'));
    await page.click('#ng-close'); await page.waitForTimeout(400);
    await page.click('#v-gewicht [data-g="sub"][data-v="gewicht"]'); await page.waitForTimeout(80);
    p.ok('Gewicht: der bisherige Inhalt, Umschalter bleibt oben', (await text(page, '#v-gewicht')).includes('80,1') && !(await page.$('#v-gewicht .gwk[data-g="kurve"]')) && !!(await page.$('#v-gewicht .card-head [data-g="sub"]')));
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 3. Mit iPhone-App: Werte kommen über form, Unsinniges fällt weg; Kurve wird beim Öffnen einmal geholt und gezeichnet */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: daten({}) });
    await bereich(page, 'gewicht');
    gleich('mit App auch ohne Nächte: Umschalter (seit 19.12. mit Belastung), Gewicht gewählt', await page.$$eval('#v-gewicht [data-g="sub"]', l => l.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))), ['Schlaf', 'Erholung', 'Belastung', 'Alter', 'Gewicht*']);
    await page.click('#v-gewicht [data-g="sub"][data-v="erholung"]'); await page.waitForTimeout(80);
    p.ok('Nacht ohne Daten: Hinweis', (await text(page, '#v-gewicht')).includes('Noch keine Nacht'));
    const kp = naechte(), liste = Object.keys(kp).map(d => Object.assign({ d }, kp[d]));
    liste.push({ d: '2026-10-01', na: 5, nb: 9, nv: 900, no: 120, nh: 10, nr: 2, nt: 99 });   // alles Unsinn: nichts davon kommt an
    await page.evaluate(() => { window.__post = []; });
    await page.evaluate(l => window.TrackHuelle.form({ kp: l }), liste); await page.waitForTimeout(100);
    gleich('Nacht zu sehen: Kurven und Phasen werden gleich geholt (Nachricht nacht mit Tag und Spanne)', await page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && !/^stress/.test(o.tag))), [{ art: 'nacht', tag: TK, a: kp[TK].na, b: kp[TK].nb }]);
    const g = (await gespeichert(page)).T.kp;
    gleich('gespeichert mit allen Feldern', g[TK], { sl: 430, na: kp[TK].na, nb: kp[TK].nb, nv: 38, nf: [38, 'nv', 38], zo: -new Date(kp[TK].nb).getTimezoneOffset(), nh: 60, no: 96.2, nr: 12, nt: 35.25, pw: 20, pr: 95, pk: 230, pt: 85 });   // zo (v358): Zeitzone beim Aufwachen
    p.ok('Unsinn fällt weg', !g['2026-10-01']);
    p.ok('v298: Ein Ruhewert aus der iPhone-App wird nicht übernommen (ihn rechnet nur Track.)', Object.keys(g).every(d => !('nq' in g[d])));
    gleich('Ansicht zeichnet sich neu; Ruhepuls erst, wenn die Messungen der Nacht da sind', await kacheln(page), 'nv:aus no:ok nt:aus nr:gut');
    await page.evaluate(() => { window.__post = []; });
    await nwKlick(page, 'nv'); await page.waitForTimeout(120);
    gleich('Tipp auf eine Kachel fragt nicht noch einmal', await page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && !/^stress/.test(o.tag)).length), 0);
    p.ok('lädt', (await text(page, '#ng-body')).includes('Kurve wird geladen'));
    const t0 = kp[TK].na, hr = []; for (let i = 0; i < 60; i++) hr.push([t0 + i * 450000, 58 + (i % 5) * 0.5]);
    hr[30][1] = 95; hr[31][1] = 90;            // ein Ausreißer: zwei Messungen nebeneinander (7,5 min), markiert wird nur die äußerste (v244); seit v292 ist sie der Höchste und trägt den Ring
    hr[50][1] = 88;                            // zweiter Ausreißer um 05:45: bleibt der farbige Punkt
    hr.push(['x', 3], [t0, null]);             // fällt weg
    /* Phasen: Kern 23:30–1:00, Tief 1:00–2:00, wach 2:00–2:10, REM 2:10–3:10, Kern 3:10–7:00; dazu Unsinn (Ende vor Beginn, Phase 7) */
    const m = x => t0 + x * 60000, ph = [[m(0), m(90), 2], [m(90), m(150), 3], [m(150), m(160), 0], [m(160), m(220), 1], [m(220), m(450), 2], [m(10), m(5), 2], [m(0), m(9), 7]];
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr, hv: [], o2: [[t0, 0.97]], rr: [], ph }); await page.waitForTimeout(80);
    /* v298: 60 Messungen, die sechste von unten ist 58 (12-mal 58, dann 58,5 …): Ruhepuls 58, nicht der Schnitt der Nacht (60) */
    gleich('v298: mit den Messungen kommt der Ruhepuls (58), gespeichert neben dem Schnitt (60)', [await text(page, '#v-gewicht .gwk[data-g="kurve"][data-v="nq"] b'), (z => [z.nq, z.nh])((await gespeichert(page)).T.kp[TK])], ['58/min', [58, 60]]);
    await page.click('#ng-close'); await page.waitForTimeout(400);
    await nwKlick(page, 'nq'); await page.waitForTimeout(300);
    gleich('Kurve der Nacht: Linie, ein roter Punkt (der Ausreißer um 05:45; der höchste trägt den Ring, nicht beides), zwei Ringe (Tiefster, Höchster), Beginn und Ende als Uhrzeit', await page.evaluate(() => { const s = document.querySelector('#ng-body .nk'); const t = [...s.querySelectorAll('text')].filter(x => x.getAttribute('y') === '162').map(x => x.textContent); return [!!s.querySelector('.g-trend'), s.querySelectorAll('.nk-a').length, s.querySelectorAll('.nk-p').length, t[0], t[t.length - 1]]; }), [true, 1, 2, '23:30', '07:00']);
    gleich('Nacht: Kurve, Füllung und Raster beginnen an der linken Kante; Raster und Füllung reichen ganz nach rechts, die Kurve endet im sichtbaren Punkt davor (großer Umbau 25.12., B)', await page.evaluate(() => {
      const s = document.querySelector('#ng-body .nk'), l = s.querySelector('.g-trend'), a = s.querySelector('.g-area');
      const raster = [...s.querySelectorAll('.g-grid, .nk-bd')];
      return [l.getPointAtLength(0).x, l.getPointAtLength(l.getTotalLength()).x, a.getBBox().x + a.getBBox().width,
        /H330 V144 H0(\.0)? Z$/.test(a.getAttribute('d')), getComputedStyle(a).maskImage === 'none',
        raster.length > 0 && raster.every(g => +g.getAttribute('x1') === 0 && +g.getAttribute('x2') === 330)];
    }), [0, 327, 330, true, true, true]);
    gleich('Verlauf mit Sinn (v246): senkrecht, im Bereich die Farbe des Werts, darüber die zweite, darunter die dritte (v256); Ausreißer nach oben in der zweiten Farbe', await page.evaluate(() => { const s = document.querySelector('#ng-body .nk'), g = s.querySelector('linearGradient[id$="l"]'), st = [...g.querySelectorAll('stop')].map(x => x.getAttribute('style').replace('stop-color:', '')); return [g.getAttribute('x1') === g.getAttribute('x2'), st.length, /2\)$/.test(st[0]) && /3\)$/.test(st[3]), st[1] === st[2] && !/2\)$/.test(st[1]), /2\)$/.test(s.querySelector('.nk-a').style.fill)]; }), [true, 4, true, true, true]);
    { const r = await page.evaluate(() => { const c = document.querySelector('#ng-body .nk .nk-a').getBoundingClientRect(); return [c.left + c.width / 2, c.top]; });
      await page.mouse.click(r[0] + 6, r[1] + 40); await page.waitForTimeout(60);
      gleich('Tipp neben dem Ausreißer zeigt ihn (nicht die nächste Messung daneben)', await page.evaluate(() => [...document.querySelectorAll('#ng-body .nk .g-scrub text tspan')].map(x => x.textContent).join('|')), '88 /min|05:45'); }
    /* v292 (seine Wahl A 14.12.): der höchste Puls trägt denselben Ring wie der tiefste; ein Tipp daneben zeigt genau diese Messung */
    { const r = await page.evaluate(() => { const l = [...document.querySelectorAll('#ng-body > div.nk-card:first-of-type .nk-p')].sort((a, b) => a.getAttribute('cy') - b.getAttribute('cy')), c = l[0].getBoundingClientRect(), d = l[1].getBoundingClientRect(); return [c.left + c.width / 2, c.top, d.left + d.width / 2, d.top, getComputedStyle(l[0]).stroke === getComputedStyle(l[1]).stroke && l[0].getAttribute('r') === l[1].getAttribute('r')]; });
      p.ok('Tiefster und Höchster: zwei gleiche Ringe', r[4]);
      await page.mouse.click(r[0] + 6, r[1] + 40); await page.waitForTimeout(60);
      gleich('Tipp neben dem höchsten Punkt zeigt ihn', await page.evaluate(() => [...document.querySelectorAll('#ng-body .nk .g-scrub text tspan')].map(x => x.textContent).join('|')), '95 /min|03:15');
      await page.mouse.click(r[2] + 6, r[3] - 30); await page.waitForTimeout(60);
      gleich('Tipp neben dem tiefsten Punkt zeigt ihn', await page.evaluate(() => [...document.querySelectorAll('#ng-body .nk .g-scrub text tspan')].map(x => x.textContent).join('|')), '58 /min|23:30'); }
    /* v291: beim Puls steht der Tiefste mit Uhrzeit in jeder Nacht (bis v290 „Min“, solange nirgends drei Messungen in 5 Minuten lagen) */
    gleich('Zahlen (v298, seine Wahl B): Ruhe und Ø Nacht, darunter Tiefster und Höchster mit Uhrzeit', await page.$$eval('#ng-body .figs .fig', l => l.map(f => f.innerText.replace(/\s+/g, ' '))), ['58/min Ruhe', '60/min Ø Nacht', '58/min Tiefster · 23:30', '95/min Höchster · 03:15']);
    await page.click('#ng-close'); await page.waitForTimeout(400);
    await page.click('#v-gewicht [data-g="sub"][data-v="nacht"]'); await page.waitForTimeout(100);   // Phasen stehen seit 18.12. beim Schlaf
    p.ok('Phasenleiste ohne Schein, die Punkte der vier Phasen mit (sein Wort 22.12.)', await page.evaluate(() => (s => s.boxShadow === 'none' && s.filter === 'none')(getComputedStyle(document.querySelector('#v-gewicht .ph-bar i'))) && /drop-shadow/.test(getComputedStyle(document.querySelector('#v-gewicht .ph-l span'), '::before').filter)));
    gleich('Schlafphasen mit App: Verlauf in vier Reihen (Kern 2, Tief 1, Wach 1, REM 1 Balken), Striche an den Wechseln, Anteile aus den Stücken',
      [await page.evaluate(() => [0, 1, 2, 3].map(p => document.querySelectorAll('#v-gewicht .ph-g' + p + ' rect').length).join(' ')), await page.$$eval('#v-gewicht .ph-v', l => l.length), await legende(page),
        await page.$$eval('#v-gewicht .ph-svg text', l => l.map(t => t.textContent).join(' '))],
      ['1 1 2 1', 4, ['Wach 2 % 10min', 'REM 13 % 1h 00min', 'Kern 71 % 5h 20min', 'Tief 13 % 1h 00min'], 'Wach REM Kern Tief 23:30 02:00 04:00 07:00']);
    await page.evaluate(() => { window.__post = []; });
    await nwKlick(page, 'nq'); await page.waitForTimeout(80);
    gleich('zweites Öffnen: keine neue Nachricht', await page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && !/^stress/.test(o.tag)).length), 0);
    await page.click('#ng-close'); await page.waitForTimeout(400);
    await nwKlick(page, 'nt'); await page.waitForTimeout(80);
    gleich('Temperatur: keine Kurve, keine Nachricht, Abweichung zum Schnitt', [await page.evaluate(() => window.__post.filter(o => o.art === 'nacht' && !/^stress/.test(o.tag)).length), (await text(page, '#ng-body')).includes('zum Normal')], [0, true]);
    await page.click('#ng-close'); await page.waitForTimeout(400);
    /* v257: Ablesen in den Phasen wie bei Apple (Phase in ihrer Farbe, Zeit daneben), ohne das Blatt zu öffnen; Tipp auf den Schlaf öffnet „Schlaf“, dahinter „Verlauf“ */
    await seite(page, 'nacht');
    { const bb = await (await page.$('#v-gewicht svg.ph-svg')).boundingBox();
      await page.mouse.click(bb.x + (40 + 120 / 450 * 308) / 360 * bb.width, bb.y + bb.height / 2); await page.waitForTimeout(80);
      gleich('Ablesen in den Phasen: Tief 01:00–02:00, das Stück hervorgehoben, kein Blatt', await page.evaluate(() => { const s = document.querySelector('#v-gewicht svg.ph-svg');
        return [[...s.querySelectorAll('.g-scrub text tspan')].map(x => x.textContent).join('|'), s.classList.contains('wahl') && !!s.querySelector('.ph-g3 rect.sel'), document.querySelector('#slsheet').open]; }), ['Tief|1 h|01:00–02:00', true, false]); }
    await seite(page, 'nacht'); await page.click('#v-gewicht .n-hero'); await page.waitForTimeout(400);
    const slH = () => page.evaluate(() => [document.querySelector('#sl-title').textContent].concat([...document.querySelectorAll('#sl-body h2')].map(h => h.firstChild.textContent)));
    /* Auftrag 19.12.: „Zeiten“ und „Qualität“ raus aus dem Blatt (stehen als Kacheln auf der Seite) */
    gleich('Blatt Schlaf: Phasen und Vergleich mit vier Reihen, ohne Zeiten und Qualität', [await slH(), await page.$$eval('#sl-body .sl-v', l => l.length), !!(await page.$('#sl-body .slz'))],
      [['Schlaf', 'Schlafphasen', 'Phasen im Vergleich'], 4, false]);
    gleich('Effizienz 410 von 450 min = 91 %, Rhythmus ±0 min (alle Nächte 23:30–7:00): als Kacheln auf der Seite', [await text(page, '#v-gewicht .gwk[data-v="eff"] b'), await text(page, '#v-gewicht .gwk[data-v="rhy"] b')], ['91%', '±0min']);
    await page.click('#sl-body [data-slt="14"]'); await page.waitForTimeout(150);
    gleich('Schalter Ø 14 T: gespeichert, gedrückt, Seite neu gezeichnet', await page.evaluate(() => [JSON.parse(localStorage.getItem('takt.v1')).E.slt, document.querySelector('#sl-body [data-slt="14"]').getAttribute('aria-pressed'), document.querySelectorAll('#sl-body .sl-v').length]), [14, 'true', 4]);
    await page.click('#sl-body [data-slt="7"]'); await page.waitForTimeout(150);
    gleich('zurück auf 7 T: Feld fehlt wieder (7 ist der Anfang)', await page.evaluate(() => 'slt' in JSON.parse(localStorage.getItem('takt.v1')).E), false);
    await page.click('#sl-body .sec-a[data-sl]'); await page.waitForTimeout(400);
    gleich('„Verlauf“ führt zum Verlauf mit Zurück', [await slH(), await page.evaluate(() => !document.querySelector('#sl-zur').hidden)], [['Verlauf', 'Schlafphasen', 'Rhythmus', 'Dauer'], true]);
    await slZurueck(page); await page.waitForTimeout(400);
    await page.click('#sl-body .ph-l'); await page.waitForTimeout(400);
    gleich('zurück, dann Tipp auf die Phasen-Karte: wieder der Verlauf', (await slH())[0], 'Verlauf');
    await page.click('#sl-close'); await page.waitForTimeout(400);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 4. Series 12: Puls alle 5 Sekunden (5760 Messungen) wird zum Zeichnen zusammengefasst; HRV als RMSSD (nz), wo es sie gibt, mit eigenem Bereich */
  {
    const kp = naechte();
    Object.keys(kp).forEach(d => { if (kp[d].na) kp[d].nz = kp[d].nv + 10; });
    kp[TK].nz = 70;   // RMSSD dieser Nacht deutlich über dem eigenen (58–62): grün
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: daten(kp) });
    await bereich(page, 'gewicht');
    gleich('HRV zeigt RMSSD mit eigenem Bereich', [await text(page, '#v-gewicht .gwk[data-g="kurve"][data-v="nv"] b'), await kacheln(page)], ['70ms', 'nv:gut no:ok nq:aus nt:aus nr:gut']);
    const t0 = kp[TK].na, hr = [], hz = [];
    for (let i = 0; i < 5760; i++) hr.push([t0 + i * 5000, 55 + Math.sin(i / 300) * 3 + (i % 7 === 0 ? 12 : 0)]);   // regelmäßige Zacken einzelner Messungen
    for (let i = 0; i < 40; i++) hz.push([t0 + i * 600000, 68 + (i % 5)]);
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr, hv: [[t0, 40]], o2: [], rr: [], hz }); await page.waitForTimeout(80);
    await nwKlick(page, 'nq'); await page.waitForTimeout(120);
    gleich('5760 Messungen: höchstens 300 Punkte in der Linie (dazu Anfang und Ende), keine roten Punkte durch die Zacken', await page.evaluate(() => { const s = document.querySelector('#ng-body .nk'); return [s.querySelector('.g-trend').getAttribute('d').split(/[MC]/).length - 1 <= 302, s.querySelectorAll('.nk-a').length]; }), [true, 0]);
    /* Seit v276 (seine Wahl A) beim Puls statt „Min“ der Tiefste mit Uhrzeit; seit v291 die niedrigste Messung selbst (52, bis v290 der 5-Minuten-Schnitt 54), Max weiter aus allen Messungen.
       Auch in der zusammengefassten Kurve steht der Punkt auf dieser Messung: Er ist der tiefste Punkt der Linie */
    const fz = await page.$$eval('#ng-body .figs .fig', l => l.slice(2).map(f => f.innerText.replace(/\s+/g, ' ')));
    p.ok('Puls: „Tiefster“ ist die niedrigste, „Höchster“ die höchste Messung, beide mit Uhrzeit und Punkt auf der Kurve', /^52\/min Tiefster · \d\d:\d\d$/.test(fz[0]) && /^70\/min Höchster · \d\d:\d\d$/.test(fz[1]) && (await page.$$('#ng-body > div.nk-card:first-of-type .nk-p')).length === 2, JSON.stringify(fz));
    p.ok('dichte Kurve: die Punkte liegen am tiefsten und am höchsten Punkt der Linie', await page.evaluate(() => { const s = document.querySelector('#ng-body .nk'), cy = [...s.querySelectorAll('.nk-p')].map(c => +c.getAttribute('cy'));
      const ys = s.querySelector('.g-trend').getAttribute('d').match(/-?[\d.]+/g).map(Number).filter((v, i) => i % 2 === 1); return Math.abs(Math.max.apply(null, ys) - Math.max.apply(null, cy)) < 0.11 && Math.abs(Math.min.apply(null, ys) - Math.min.apply(null, cy)) < 0.11; }));
    await page.click('#ng-close'); await page.waitForTimeout(400);
    await nwKlick(page, 'nv'); await page.waitForTimeout(120);
    gleich('HRV-Blatt: Kurve aus den RMSSD-Messungen (Tiefster 68, Höchster 72)', await page.$$eval('#ng-body .figs .fig', l => l.map(f => f.innerText.replace(/\s+/g, ' '))), ['70ms Ø Nacht', '68ms Tiefster', '72ms Höchster']);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 4b. v291 (sein Wort 14.12.: „niedrigster Puls während Nacht stimmt nie“). Die Uhr misst im Schlaf nur rund alle 5 bis 6 Minuten (wie in seinen Nächten); bis v290 zählte als
     Tiefster nur, wo zufällig drei Messungen in 5 Minuten lagen (hier kurz wach um 2:00 mit 58 bis 60). Jetzt die niedrigste Messung; steht sie zweimal da, die erste (sein Wort 14.12.).
     Dazu: Reicht Health die Nacht nach, kommt die Kurve neu; eine leere Antwort (iPhone gesperrt) löscht keine Kurve. */
  {
    const kp = naechte(), t0 = kp[TK].na, mi = m => t0 + m * 6e4;
    const kurve = extra => { const hr = []; for (let m = 2; m < 450; m += 6) hr.push([mi(m), 53 + (m / 6 | 0) % 2]);
      const setze = (m, v) => { hr.find(q => q[0] === mi(m))[1] = v; };
      setze(92, 47); [86, 98].forEach(m => hr.splice(hr.findIndex(q => q[0] === mi(m)), 1));   // 01:02: einmal 47 allein in einer Lücke (12 Minuten davor und danach nichts), drumherum 53 und 54
      setze(218, 48); setze(224, 47); setze(230, 49);   // 03:14: 47 im Tal der Nacht
      hr.push([mi(224) - 4000, 52], [mi(224) + 4000, 51]); hr.unshift([mi(224), 55]);   // dicht daneben zwei weitere Messungen und eine zweite mit demselben Zeitpunkt (Prüf-Agent v291)
      setze(152, 59); hr.push([mi(150.5), 58], [mi(151.2), 60]);   // 02:00 bis 02:02: drei Messungen in 5 Minuten, kurz wach
      setze(302, 60);   // 04:32: noch einmal 60; als Höchster zählt die erste (02:01)
      (extra || []).forEach(q => hr.push(q));
      return hr.sort((a, b) => a[0] - b[0]); };
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: daten(kp) });
    await bereich(page, 'gewicht');
    const nachtPosts = () => page.evaluate(() => window.__post.filter(x => x.art === 'nacht' && !/^stress/.test(x.tag)).map(x => [x.tag, x.b]));
    const figs = () => page.$$eval('#ng-body .figs .fig', l => l.map(f => f.innerText.replace(/\s+/g, ' ')));
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr: kurve(), hv: [], o2: [], rr: [], ph: [] }); await page.waitForTimeout(80);
    await nwKlick(page, 'nq'); await page.waitForTimeout(450);
    /* v298: 78 Messungen, die achte von unten (47, 47, 48, 49, 51, 52, 53 …) ist 53 */
    gleich('v298: Ruhepuls der Nacht aus den Messungen gespeichert (53), der Schnitt bleibt daneben', (z => [z.nq, z.nqx, z.nh])((await gespeichert(page)).T.kp[TK]), [53, undefined, 60]);
    gleich('seltene Messungen: Tiefster ist die niedrigste Messung (47, zuerst um 01:02, noch einmal um 03:14), nicht die drei dichten Messungen um 2:00', await figs(), ['53/min Ruhe', '60/min Ø Nacht', '47/min Tiefster · 01:02', '60/min Höchster · 02:01']);
    { const bb = await (await page.$('#ng-body > div.nk-card:first-of-type .nk-p')).boundingBox();
      await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2 - 12); await page.waitForTimeout(80);
      gleich('Punkt, Zahl und Ablesen sind dieselbe Messung', await page.evaluate(() => [...document.querySelectorAll('#ng-body .nk .g-scrub text tspan')].map(x => x.textContent).join('|')), '47 /min|01:02'); }
    { const l = await page.$$eval('#ng-body > div.nk-card:first-of-type .nk-p', l => l.map(c => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, +c.getAttribute('cy')]; })); l.sort((a, b) => a[2] - b[2]);
      await page.mouse.click(l[0][0], l[0][1] + 14); await page.waitForTimeout(80);
      gleich('Höchster: Punkt, Zahl und Ablesen sind dieselbe Messung (die erste von zwei gleich hohen)', [l.length, await page.evaluate(() => [...document.querySelectorAll('#ng-body .nk .g-scrub text tspan')].map(x => x.textContent).join('|'))], [2, '60 /min|02:01']); }
    /* Gegenfall: Ändert sich an der Nacht nichts (nur der Ruhepuls des Tages), wird nichts neu geholt */
    const vor = await nachtPosts();
    await page.evaluate(o => window.TrackHuelle.form({ kp: [Object.assign({ d: o.d, rp: 49 }, o.x)] }), { d: TK, x: kp[TK] }); await page.waitForTimeout(80);
    gleich('Gegenfall: Nacht unverändert, nur der Ruhepuls des Tages neu: keine neue Abfrage, Ruhepuls gespeichert', [await nachtPosts(), (await gespeichert(page)).T.kp[TK].rp], [vor, 49]);
    /* Health reicht die Nacht nach (länger geschlafen, anderer Schnitt): Die Kurve wird neu erfragt, die alte bleibt bis zur Antwort stehen */
    const nb2 = kp[TK].nb + 20 * 6e4;
    await page.evaluate(o => window.TrackHuelle.form({ kp: [Object.assign({ d: o.d }, o.x, { nb: o.nb2, nh: 58 })] }), { d: TK, x: kp[TK], nb2 }); await page.waitForTimeout(80);
    gleich('nachgereichte Nacht: Kurve noch einmal erfragt, mit dem neuen Ende', (await nachtPosts()).slice(vor.length), [[TK, nb2]]);
    gleich('v298: der Ruhewert bleibt stehen und ist als alt gemerkt', (z => [z.nq, z.nqx])((await gespeichert(page)).T.kp[TK]), [53, 1]);
    gleich('bis zur Antwort bleibt das offene Blatt, wie es war (Ruhewert und Kurve wechseln zusammen)', await figs(), ['53/min Ruhe', '60/min Ø Nacht', '47/min Tiefster · 01:02', '60/min Höchster · 02:01']);
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr: kurve([[mi(455), 45], [mi(461), 46]]), hv: [], o2: [], rr: [], ph: [] }); await page.waitForTimeout(80);
    gleich('nach der Antwort: Tiefster aus der ganzen Nacht (45 um 07:05)', await figs(), ['52/min Ruhe', '58/min Ø Nacht', '45/min Tiefster · 07:05', '60/min Höchster · 02:01']);
    gleich('gespeichert: das neue Ende und der neue Schnitt, sonst nichts verloren', (z => [z.nb, z.nh, z.nv, z.pt])((await gespeichert(page)).T.kp[TK]), [nb2, 58, 38, 85]);
    /* v298: jetzt 80 Messungen (dazu 45 und 46 am Morgen), die achte von unten ist 52 */
    gleich('v298: nach der Antwort der neue Ruhewert (52), nicht mehr als alt gemerkt', (z => [z.nq, z.nqx])((await gespeichert(page)).T.kp[TK]), [52, undefined]);
    /* Leere Antwort (iPhone gesperrt, Health gibt nichts heraus): die Kurve bleibt; frühestens nach einer Minute wird noch einmal gefragt */
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK }); await page.waitForTimeout(80);
    gleich('v298: leere Antwort lässt den Ruhewert stehen', (z => [z.nq, z.nqx])((await gespeichert(page)).T.kp[TK]), [52, undefined]);
    gleich('leere Antwort löscht die Kurve nicht', await figs(), ['52/min Ruhe', '58/min Ø Nacht', '45/min Tiefster · 07:05', '60/min Höchster · 02:01']);
    const n1 = (await nachtPosts()).length;
    await page.evaluate(() => window.TrackHuelle.info({ app: '4.1', health: 'an' })); await page.waitForTimeout(80);
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr: [], ph: [[kp[TK].na, kp[TK].na + 36e5, 2]] }); await page.waitForTimeout(80);
    gleich('Antwort nur mit Phasen, ohne Puls: die Pulskurve bleibt', await figs(), ['52/min Ruhe', '58/min Ø Nacht', '45/min Tiefster · 07:05', '60/min Höchster · 02:01']);
    gleich('gleich danach keine neue Abfrage', (await nachtPosts()).length, n1);
    await page.clock.fastForward(61000);
    await page.evaluate(() => { document.querySelector('#ng-close').click(); }); await page.waitForTimeout(400);
    await page.click('#v-gewicht [data-g="sub"][data-v="gewicht"]'); await page.click('#v-gewicht [data-g="sub"][data-v="erholung"]'); await page.waitForTimeout(80);
    gleich('nach einer Minute fragt die Seite der Nacht noch einmal', (await nachtPosts()).slice(n1), [[TK, nb2]]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 4c. v291: Ändert sich die Nacht, während ihre Kurve noch unterwegs ist, gilt die Antwort der alten Spanne: Danach wird einmal neu gefragt */
  {
    const kp = naechte(), nb2 = kp[TK].nb + 10 * 6e4;
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: daten(kp) });
    await bereich(page, 'gewicht');
    const posts = () => page.evaluate(() => window.__post.filter(x => x.art === 'nacht' && !/^stress/.test(x.tag)).map(x => [x.tag, x.b]));
    const hr2 = [[kp[TK].na + 6e4, 55], [kp[TK].na + 12e4, 54]]; for (let i = 0; i < 20; i++) hr2.push([kp[TK].na + (3 + i) * 6e4, 54.4]);   // v298: 22 Messungen, damit es einen Ruhepuls gibt (ab 20)
    gleich('Seite der Nacht fragt die Kurve einmal', await posts(), [[TK, kp[TK].nb]]);
    await page.evaluate(o => window.TrackHuelle.form({ kp: [Object.assign({ d: o.d }, o.x, { nb: o.nb2 })] }), { d: TK, x: kp[TK], nb2 }); await page.waitForTimeout(80);
    gleich('Nacht ändert sich, Kurve noch unterwegs: keine zweite Abfrage daneben', (await posts()).length, 1);
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr: hr2, hv: [], o2: [], rr: [], ph: [] }); await page.waitForTimeout(80);
    gleich('nach der Antwort zur alten Spanne: einmal neu gefragt, mit dem neuen Ende', (await posts()).slice(1), [[TK, nb2]]);
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr: hr2, hv: [], o2: [], rr: [], ph: [] }); await page.waitForTimeout(80);
    gleich('danach Ruhe', (await posts()).length, 2);
    /* v292: 55 um 23:31, 54 um 23:32, danach 54,4: der Höchste ist die erste Messung, der Tiefste die zweite */
    await nwKlick(page, 'nq'); await page.waitForTimeout(300);
    gleich('Tiefster die zweite Messung, Höchster die erste, zwei Ringe', [await page.$$eval('#ng-body .figs .fig', l => l.slice(2).map(f => f.innerText.replace(/\s+/g, ' '))), (await page.$$('#ng-body > div.nk-card:first-of-type .nk-p')).length], [['54/min Tiefster · 23:32', '55/min Höchster · 23:31'], 2]);
    await page.evaluate(() => { document.querySelector('#ng-close').click(); }); await page.waitForTimeout(400);
    /* Zwei Änderungen hintereinander, während die neue Kurve unterwegs ist: Die zweite geht nicht verloren (Prüf-Agent v291) */
    const aendern = nb => page.evaluate(o => window.TrackHuelle.form({ kp: [Object.assign({ d: o.d }, o.x, { nb: o.nb })] }), { d: TK, x: kp[TK], nb });
    const antwort = () => page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr: hr2, hv: [], o2: [], rr: [], ph: [[kp[TK].na, kp[TK].na + 36e5, 2]] });
    await antwort(); await page.waitForTimeout(80);   // vollständig (mit Phasen): keine offene Nachfrage
    await aendern(nb2 + 6e5); await page.waitForTimeout(80); await aendern(nb2 + 12e5); await page.waitForTimeout(80);
    gleich('erste Änderung fragt neu, die zweite wartet auf die Antwort', (await posts()).slice(2), [[TK, nb2 + 6e5]]);
    await antwort(); await page.waitForTimeout(80);
    gleich('nach der Antwort: noch einmal mit dem letzten Ende', (await posts()).slice(3), [[TK, nb2 + 12e5]]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 4d. v298 (sein Wort 15.12.: „ich will die wahre RHR des Schlafs wissen“): Ruhepuls der Nacht = der Wert, unter dem ein Zehntel der Pulsmessungen des Hauptschlafs liegt
     (10. Perzentil, nächster Rang, ab 20 Messungen), gerechnet aus der Antwort der iPhone-App und gespeichert (nq). Alle Nächte mit Puls ohne den Wert werden eine nach der
     anderen nachgeholt, auch ältere (sonst fiele in deren Erholung der Teil Ruhepuls weg). Erhalten bleiben muss: der Schnitt (nh), alle übrigen Felder, die Nächte selbst. Ganzer Weg: rechnen, ändern, neu laden, sichern, getrennt einlesen. */
  {
    const kp = naechte(); Object.keys(kp).forEach(d => { delete kp[d].nq; });   // Stand bis v297: nur der Schnitt der Nacht
    const nacht = (j, m, t) => ({ sl: 420, na: new Date(j, m, t - 1, 23, 30).getTime(), nb: new Date(j, m, t, 7, 0).getTime(), nv: 50, nh: 55, nf: [50, 'nv', 50] });
    kp['2026-10-10'] = nacht(2026, 9, 10); kp['2026-09-01'] = nacht(2026, 8, 1);   // 60 und 99 Tage zurück: beide werden nachgeholt
    delete kp['2026-11-20'].nh;   // eine Nacht ohne Puls: nichts zu holen
    const alle = Object.keys(kp).map(d => Object.assign({ d }, kp[d]));
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: daten(kp) });
    await bereich(page, 'gewicht');
    const posts = () => page.evaluate(() => window.__post.filter(x => x.art === 'nacht' && !/^stress/.test(x.tag)).map(x => x.tag));
    const antwort = (tag, werte, mehr) => page.evaluate(o => window.TrackHuelle.nacht(o), Object.assign({ tag, hr: werte.map((v, i) => [kp[tag].na + (i + 1) * 24e4, v]).concat(mehr || []), hv: [], o2: [], rr: [], ph: [[kp[tag].na, kp[tag].na + 36e5, 2]] })).then(() => page.waitForTimeout(60));
    const form = () => page.evaluate(l => window.TrackHuelle.form({ kp: l }), alle).then(() => page.waitForTimeout(80));
    const nq = async d => { const x = (await gespeichert(page)).T.kp[d]; return [x.nq, x.nqx, x.nh]; };
    const teile = () => page.evaluate(() => { const e = document.querySelector('#v-gewicht .er-kopf'); return e ? e.dataset.teile.split('|') : []; });   // seit 19.12. als Daten am Kopf der Seite Erholung
    gleich('vor der Antwort: keine Kachel Ruhepuls (der Schnitt der Nacht gilt nicht als Ruhepuls), Erholung ohne Ruhepuls', [await kacheln(page), await teile(), await posts()], ['nv:aus no:ok nt:aus nr:gut', ['HRV 38ms', 'Atmung 12,0', 'Schlaf 6:50'], [TK]]);
    /* 25 Messungen im Schlaf (50 bis 74, durcheinander): die dritte von unten ist 52 (0,1 · 25 = 2,5, aufgerundet 3). Abrunden gäbe 51, zwischen den Rängen gemittelt 52,4.
       Dazu zwei tiefe Messungen vor dem Einschlafen und nach dem Aufwachen: Sie zählen nicht. */
    const w25 = []; for (let i = 0; i < 25; i++) w25.push(50 + i * 7 % 25);
    await antwort(TK, w25, [[kp[TK].na - 6e4, 30], [kp[TK].nb + 6e4, 31]]);
    gleich('Ruhepuls der Nacht: 52, gespeichert neben dem Schnitt (60)', await nq(TK), [52, undefined, 60]);
    gleich('Kachel zeigt den Ruhepuls; noch kein Bereich (erst eine Nacht hat den Wert)', [await text(page, '#v-gewicht .gwk[data-g="kurve"][data-v="nq"] b'), await kacheln(page)], ['52/min', 'nv:aus no:ok nq:kal nt:aus nr:gut']);
    gleich('ohne Auskunft aus Health noch kein Nachholen', await posts(), [TK]);
    /* v299 (Prüf-Agent): Die gestrichelten Linien der Kurve sind der Bereich, den der Text nennt. Hier haben 35 Nächte einen Schnitt, aber erst eine den Ruhewert:
       kein Bereich, also keine Linien (bis v298 zwei Linien aus den Schnitten über dem Satz „ab 7 Nächten“) */
    await nwKlick(page, 'nq'); await page.waitForTimeout(350);
    gleich('Blatt ohne Bereich: keine gestrichelten Linien in der Kurve, Text „ab 7 Nächten“', [(await page.$$('#ng-body > div.nk-card:first-of-type .nk-bd')).length, (await text(page, '#ng-body')).includes('Den Bereich gibt es ab 7 Nächten.')], [0, true]);
    await page.click('#ng-close'); await page.waitForTimeout(400);
    /* Nachholen: eine Nacht nach der anderen, von der neuesten her */
    await form();
    gleich('Auskunft aus Health ohne Änderung stößt das Nachholen an: eine Abfrage, die jüngste Nacht ohne Ruhewert', (await posts()).slice(1), ['2026-12-08']);
    const w20 = []; for (let i = 0; i < 20; i++) w20.push(59 - i);   // 40 bis 59: die zweite von unten ist 41 (0,1 · 20 = 2)
    await antwort('2026-12-08', w20);
    gleich('20 Messungen: Ruhewert 41; danach die nächste Nacht', [await nq('2026-12-08'), (await posts()).slice(2)], [[41, undefined, 52], ['2026-12-07']]);
    await antwort('2026-12-07', w20.slice(1));
    gleich('19 Messungen: kein Ruhewert (eine einzelne Messung wäre kein Ruhepuls); weiter zur nächsten', [await nq('2026-12-07'), (await posts()).slice(3)], [[undefined, undefined, 53], ['2026-12-06']]);
    await page.evaluate(() => window.TrackHuelle.nacht({ tag: '2026-12-06' })); await page.waitForTimeout(60);
    gleich('leere Antwort (iPhone gesperrt): die Runde hält an, nichts gespeichert', [await nq('2026-12-06'), (await posts()).slice(4)], [[undefined, undefined, 51], []]);
    /* Bis zum Ende: Jede weitere Abfrage bekommt 20 Messungen */
    await form();
    for (let i = 0; i < 80; i++) { const l = await posts(); if (l.length === i + 4) break; await antwort(l[i + 4], l[i + 4] === '2026-12-07' || l[i + 4] === '2026-11-15' ? w20.slice(1) : w20); }   // 15.11.: eine ältere Nacht mit nur 19 Messungen
    const gefragt = (await posts()).slice(1), soll = Object.keys(kp).filter(d => d < TK && kp[d].nh).sort().reverse();
    gleich('nachgeholt: jede Nacht mit Puls genau einmal, auch die vor 99 Tagen und die ältere mit 19 Messungen (v299: bis v298 zweimal hintereinander); die leer beantwortete ruht, dann Ruhe',
      [gefragt.filter((d, i) => gefragt.indexOf(d) === i), gefragt.filter((d, i) => gefragt.indexOf(d) !== i).sort()], [soll, []]);
    p.ok('nicht gefragt: die Nacht ohne Puls, der Tag ohne Nacht', ['2026-11-20', '2026-11-01'].every(d => gefragt.indexOf(d) < 0) && gefragt.indexOf('2026-09-01') >= 0, gefragt.join(' '));
    { const g = (await gespeichert(page)).T.kp;
      gleich('gespeichert: alle nachgeholten Nächte tragen den Ruhewert, die übrigen nicht', [soll.filter(d => g[d].nq !== 41), ['2026-11-20', '2026-11-01'].map(d => g[d].nq === undefined)], [['2026-12-07', '2026-12-06', '2026-11-15'], [true, true]]);
      gleich('nichts verloren: jede Nacht mit ihren alten Feldern', Object.keys(kp).filter(d => Object.keys(kp[d]).some(k => JSON.stringify(g[d][k]) !== JSON.stringify(kp[d][k]))), []); }
    /* v299: Die leer beantwortete Nacht (iPhone gesperrt) hat keinen Versuch verbraucht und kommt nach 10 Minuten mit der nächsten Auskunft wieder dran; die beiden mit 19 Messungen nicht */
    { const n = (await posts()).length; await form();
      gleich('gleich danach: keine Abfrage (die leer beantwortete Nacht ruht 10 Minuten)', (await posts()).slice(n), []);
      await page.clock.fastForward(601000); await form();
      gleich('nach 10 Minuten: nur die leer beantwortete Nacht noch einmal', (await posts()).slice(n), ['2026-12-06']);
      await antwort('2026-12-06', w20);
      gleich('jetzt mit Ruhewert, danach Ruhe', [await nq('2026-12-06'), (await posts()).slice(n)], [[41, undefined, 51], ['2026-12-06']]); }
    gleich('Kachel mit Bereich aus den nachgeholten Nächten: 52 liegt weit über den 41 davor', await kacheln(page), 'nv:aus no:ok nq:aus nt:aus nr:gut');
    gleich('Erholung rechnet mit dem Ruhepuls der Nacht (52), nicht mit dem Schnitt (60)', await teile(), ['HRV 38ms', 'Ruhepuls 52', 'Atmung 12,0', 'Schlaf 6:50']);
    /* Blatt: der Ruhewert vorn, der Verlauf aus den Ruhewerten */
    await nwKlick(page, 'nq'); await page.waitForTimeout(350);
    gleich('Blatt Ruhepuls (Wahl B): Ruhe 52, Ø Nacht 60, Tiefster 50, Höchster 74', await page.$$eval('#ng-body .figs .fig', l => l.map(f => f.innerText.replace(/\s+/g, ' ').replace(/ · \d\d:\d\d/, ''))), ['52/min Ruhe', '60/min Ø Nacht', '50/min Tiefster', '74/min Höchster']);
    gleich('Blatt: zwei Reihen mit je zwei Kacheln, nichts abgeschnitten', await page.$$eval('#ng-body .figs.vier .fig', l => { const r = l.map(f => f.getBoundingClientRect()); return [r.length, r[0].top === r[1].top, r[2].top === r[3].top, r[2].top > r[0].bottom, l.every(f => f.scrollWidth <= f.clientWidth + 1)]; }), [4, true, true, true, true]);
    gleich('Blatt (v299): die gestrichelten Linien sind der Bereich der Ruhewerte (38–44) und liegen unter dem tiefsten Punkt der Kurve (50)', await page.evaluate(() => { const k = document.querySelector('#ng-body > div.nk-card:first-of-type'), l = [...k.querySelectorAll('.nk-bd')].map(x => +x.getAttribute('y1')), pu = [...k.querySelectorAll('.nk-p')].map(c => +c.getAttribute('cy')); return [l.length, l.every(y => y > Math.max(...pu))]; }), [2, true]);
    p.ok('Blatt: Bereich aus den Ruhewerten der Nächte davor', /Dein Bereich \(gestrichelt\): 38–44 \/min, aus 33 Nächten\./.test(await text(page, '#ng-body')), await text(page, '#ng-body .note:last-child'));
    await page.click('#ng-close'); await page.waitForTimeout(400);
    /* Gegenfall: Auskunft ohne Änderung holt nichts mehr; nur der Ruhepuls des Tages neu: der Ruhewert der Nacht bleibt und gilt nicht als alt */
    const n0 = (await posts()).length;
    await form();
    await page.evaluate(o => window.TrackHuelle.form({ kp: [Object.assign({ d: o.d, rp: 49 }, o.x)] }), { d: TK, x: kp[TK] }); await page.waitForTimeout(80);
    gleich('Gegenfall: nichts an der Nacht geändert: keine Abfrage, Ruhewert unverändert', [(await posts()).length - n0, await nq(TK), (await gespeichert(page)).T.kp[TK].rp], [0, [52, undefined, 60], 49]);
    /* Server: Spalte nacht_ruhepuls; Dokumente nur für die letzten drei Nächte, nicht für jede nachgeholte */
    await page.evaluate(() => { window.TrackHuelle.info({ app: '4.1', server: { t: 0, s: 0 }, kalender: 'an' }); window.TrackHuelle.lernplan({ verbunden: true, status: 200, doc: { name: 'lernuhr-heute', geaendert: 1, inhalt: { tag: '2026-12-09', stand: 1, aufgaben: [] } } }); });
    await page.evaluate(() => window.TrackHuelle.hochladen()); await page.waitForTimeout(400);
    const docs = await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && m.docs; }), kd = docs && JSON.parse(docs['track-koerper']);
    gleich('Server: Schnitt und Ruhepuls der Nacht nebeneinander', kd && (z => [z[kd.spalten.indexOf('nacht_puls')], z[kd.spalten.indexOf('nacht_ruhepuls')]])(kd.tage.find(z => z[0] === TK)), [60, 52]);
    gleich('Server: Nacht-Dokumente nur für die letzten drei Nächte', Object.keys(docs || {}).filter(n => n.indexOf('track-nacht-') === 0).sort(), ['track-nacht-2026-12-07', 'track-nacht-2026-12-08', 'track-nacht-2026-12-09']);
    const er = docs && JSON.parse(docs['track-nacht-' + TK]).erholung;
    gleich('Server: Erholung der Nacht nennt den Ruhepuls 52', er && er.teile.filter(t => t.name === 'Ruhepuls').map(t => t.wert), [52]);
    /* Neu laden: der Wert steht noch; gefragt wird nur noch die Nacht ohne Ruhewert */
    const sicherung = docs && docs['track-sicherung'];
    await page.reload(); await page.waitForTimeout(300); await bereich(page, 'gewicht'); await page.waitForTimeout(100);
    gleich('nach dem Neuladen: Ruhewert und Kachel wie zuvor', [await nq(TK), await text(page, '#v-gewicht .gwk[data-g="kurve"][data-v="nq"] b')], [[52, undefined, 60], '52/min']);
    await form();
    gleich('nach dem Neuladen: nur die gezeigte Nacht (Kurve) und die Nacht ohne Ruhewert werden gefragt', await posts(), [TK, '2026-12-07']);
    /* Die Nacht ändert sich (länger geschlafen): Der Ruhewert bleibt stehen, gilt als alt und kommt mit der neuen Antwort neu */
    await antwort(TK, w25); await antwort('2026-12-07', w20.slice(1));
    const n1 = (await posts()).length, nb2 = kp[TK].nb + 30 * 6e4;
    await page.evaluate(o => window.TrackHuelle.form({ kp: [Object.assign({ d: o.d }, o.x, { nb: o.nb2 })] }), { d: TK, x: kp[TK], nb2 }); await page.waitForTimeout(80);
    gleich('Nacht geändert: Ruhewert bleibt, als alt gemerkt, eine neue Abfrage', [await nq(TK), (await posts()).slice(n1)], [[52, 1, 60], [TK]]);
    await antwort(TK, w25.concat([45, 46, 47]));   // 28 Messungen: die dritte von unten ist 47
    gleich('neue Antwort: neuer Ruhewert (47), nicht mehr alt', await nq(TK), [47, undefined, 60]);
    /* Zu wenige Messungen nach einer Änderung: Der Ruhewert fällt weg, die Kachel auch */
    await page.evaluate(o => window.TrackHuelle.form({ kp: [Object.assign({ d: o.d }, o.x, { nb: o.nb2 })] }), { d: TK, x: kp[TK], nb2: nb2 + 6e4 }); await page.waitForTimeout(80);
    await antwort(TK, w20.slice(5));
    gleich('15 Messungen nach einer Änderung: kein Ruhewert mehr, keine Kachel, der Schnitt bleibt', [await nq(TK), await kacheln(page)], [[undefined, undefined, 60], 'nv:aus no:ok nt:aus nr:gut']);
    gleich('keine Fehler', fehler, []);
    await browser.close();
    /* Sicherung getrennt einlesen (die vom Hochladen, vor den letzten Änderungen): Der Ruhewert kommt mit */
    { const b = await oeffnen({ uhr: MI, daten: daten({}) });
      await bereich(b.page, 'heute'); await b.page.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(sicherung || '{}') }); await b.page.waitForTimeout(400);
      const g = (await gespeichert(b.page)).T.kp;
      gleich('Sicherung eingelesen: Ruhewert, Schnitt und die Nacht ohne Wert wie gespeichert', [g[TK] && [g[TK].nq, g[TK].nh], g['2026-12-08'] && g['2026-12-08'].nq, g['2026-12-07'] && g['2026-12-07'].nq], [[52, 60], 41, undefined]);
      await bereich(b.page, 'gewicht'); await b.page.waitForTimeout(100);
      await b.page.click('#v-gewicht [data-g="sub"][data-v="erholung"]').catch(() => {}); await b.page.waitForTimeout(100);
      gleich('ohne iPhone-App: die Kachel zeigt den gespeicherten Ruhewert', await text(b.page, '#v-gewicht .gwk[data-g="kurve"][data-v="nq"] b'), '52/min');
      gleich('keine Fehler', b.fehler, []);
      await b.browser.close(); }
  }
  /* 4e. v299 (Prüf-Agent): Speichert die App nebenbei den Ruhepuls einer Nacht, bleibt ein stehender Hinweis „Gelöscht · Rückgängig“ und geht weiter; der Ruhewert bleibt dabei erhalten.
     Gegenfall: Jede andere Änderung nimmt den Hinweis wie bisher weg. */
  {
    const kp = naechte(); Object.keys(kp).forEach(d => { delete kp[d].nq; });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: daten(kp) });
    await bereich(page, 'gewicht'); await page.click('#v-gewicht [data-g="sub"][data-v="gewicht"]'); await page.waitForTimeout(150);
    const hinweis = () => page.evaluate(() => { const t = document.querySelector('#toast'); return t.hidden || !t.getClientRects().length ? '' : t.firstElementChild.textContent; });
    const w25 = []; for (let i = 0; i < 25; i++) w25.push(50 + i * 7 % 25);
    const antwort = () => page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr: w25.map((v, i) => [kp[TK].na + (i + 1) * 24e4, v]), hv: [], o2: [], rr: [], ph: [] }).then(() => page.waitForTimeout(80));
    const loeschen = async () => { if (!(await page.isVisible('#an-body [data-w="edit"][data-k="2026-12-08"]'))) { await page.click('#v-gewicht [data-w="liste"]'); await page.waitForTimeout(350); } await page.click('#an-body [data-w="edit"][data-k="2026-12-08"]'); await page.waitForTimeout(350); await page.click('#w-del'); await page.waitForTimeout(450); };
    await loeschen();
    gleich('Gewicht gelöscht: Hinweis steht', [await hinweis(), (await gespeichert(page)).W.entries['2026-12-08']], ['Gelöscht', null]);
    await antwort();
    gleich('Ruhewert nebenbei gespeichert: der Hinweis bleibt', [await hinweis(), (await gespeichert(page)).T.kp[TK].nq], ['Gelöscht', 52]);
    await page.click('#toast button'); await page.waitForTimeout(300);
    gleich('Rückgängig geht weiter: das Gewicht ist zurück, der Ruhewert bleibt', (g => [g.W.entries['2026-12-08'], g.T.kp[TK].nq, g.T.kp[TK].nh])(await gespeichert(page)), [80.4, 52, 60]);
    await loeschen();
    await page.evaluate(o => window.TrackHuelle.form({ kp: [{ d: o, rp: 48 }] }), TK); await page.waitForTimeout(300);
    p.ok('v331: ein neuer Tageswert aus Health lässt den Hinweis stehen und ist gespeichert (bis v329 nahm er ihn weg)', (await hinweis()) !== '' && (await gespeichert(page)).T.kp[TK].rp === 48, await hinweis());
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  /* 5. Erholung (v243): Rechnung wie im Script (aus index.html gelesen); seit v255 ohne Whoop, steht auf Heute, sobald 14 Nächte HRV davor da sind */
  {
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8'), kp = naechte();
    const stueck = src.slice(src.indexOf('const ER = ['), src.indexOf('function erTag('));
    const pk = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
    const zeile = n => src.slice(src.indexOf(n), src.indexOf('\n', src.indexOf(n))), slMin = zeile('const nNick = ') + '\n' + zeile('const slMin = ') + '\n' + zeile('const slOffen = ');   // v291: Schlaf der Erholung = geschlafene Zeit der Nacht
    /* Rechenstück aus dem Script mit einem festen Schlafbedarf (sbBedarf prüfen tests/schlaf.js und tests/nachrechnen.js); in diesen Daten gilt der Richtwert 480 */
    const mk = (kp2, bed = 480) => new Function('T', 'keyOf', 'addDays', 'parseKey', 'schnitt', 'clamp', 'sbBedarf', slMin + '\n' + stueck + '; return { erTeile, erStufe };')(
      { kp: kp2 }, key, (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), pk, a => a.reduce((x, y) => x + y, 0) / a.length, (n, a, b) => Math.min(b, Math.max(a, n)), () => bed);
    const rech = mk(kp), heute = rech.erTeile(TK), soll = heute.p, davorP = rech.erTeile('2026-12-08').p;
    p.ok('Rechnung: letzte Nacht (HRV tief, Puls hoch) ist wenig erholt, eine ruhige Nacht davor deutlich besser', soll < 30 && davorP >= soll + 20, soll + ' / ' + davorP);
    p.ok('Rechnung: ohne 14 Nächte davor keine Erholung', rech.erTeile('2026-11-10').p == null);
    gleich('Stufen (großer Bau 21.12.): optimal ab 90, gut ab 60, mäßig ab 30', [89, 90, 60, 59, 30, 29].map(rech.erStufe), [2, 3, 2, 1, 1, 0]);
    /* v335 (Analyse 23.12. auf sein Wort, sein „passt so“): Erholung = Körper × Schlaf. Körper = 75 + 15 je Schwankung (HRV und Ruhepuls je zur Hälfte), minus schwache Woche, minus Atmung.
       Ersetzt die Prüfungen zu v300/v301 (58 % und Kurve, Trend als Bonus, Schlaf mit Gewicht 15): Diese Regeln gibt es nicht mehr. Erhalten bleibt: robuster Bereich, 14 Nächte, Atmung
       nur als Abzug. Erfundene Nächte: drei Werte im Wechsel, Median = der mittlere. Eine Schwankung (v358: aus den 27 nächsten der 30 Nächte, zehnmal 0 und 17-mal der Abstand): HRV 1,52 · 17 · 0,22314 ÷ 27 = 0,21356 (ln),
       Puls 1,52 · 17 · 2 ÷ 27 = 1,9141, Atmung 1,52 · 17 · 0,5 ÷ 27 = 0,47852. */
    {
      const HEUTE = '2026-12-09', vor = i => key(new Date(2026, 11, 9 - i)), NZ = [36, 45, 56.25], NQ = [50, 52, 54], NR = [14, 14.5, 15], S1 = 0.213557, Q1 = 1.914074;
      const bau = (n, aend) => { const o = {}; for (let i = n; i >= 0; i--) { const x = i ? { nz: NZ[i % 3], nq: NQ[i % 3], nr: NR[i % 3], sl: 480 } : { nz: 45, nq: 52, nr: 14.5, sl: 480 }; if (aend) aend(i, x); o[vor(i)] = x; } return o; };
      const e = (n, f, bed) => mk(bau(n, f), bed).erTeile(HEUTE), zahl = (n, f, bed) => { const q = e(n, f, bed); return q && q.p != null ? q.p : null; }, tut = f => (i, x) => { if (!i) f(x); };
      gleich('v335, Gegenfall: eine normale Nacht mit vollem Schlaf = 75, vier Zeilen', [zahl(30), e(30).teile.map(t => t.q.n)], [75, ['HRV', 'Ruhepuls', 'Atmung', 'Schlaf']]);
      gleich('v335: HRV und Puls je eine Schwankung besser = 90, schlechter = 60; nur die HRV zwei besser = 90 (zählt halb)',
        [zahl(30, tut(x => { x.nz = 45 * Math.exp(S1); x.nq = 52 - Q1; })), zahl(30, tut(x => { x.nz = 45 * Math.exp(-S1); x.nq = 52 + Q1; })), zahl(30, tut(x => { x.nz = 45 * Math.exp(2 * S1); }))], [90, 60, 90]);
      gleich('v335: Ruhepuls zählt so viel wie die HRV: je zwei Schwankungen schlechter = 60', [zahl(30, tut(x => { x.nq = 52 + 2 * Q1; })), zahl(30, tut(x => { x.nz = 45 * Math.exp(-2 * S1); }))], [60, 60]);
      gleich('v301, robust: zwei sehr schlechte Nächte vor drei Wochen verschieben das Normal nicht', zahl(32, (i, x) => { if (i === 21 || i === 22) { x.nz = 10; x.nq = 70; } }), 75);
      /* Woche: sechs Nächte mit HRV 36. Schwankung jetzt aus 33 von 36: 1,52 · 23 · 0,22314 ÷ 33 = 0,23639 → je −0,944, halb −0,472 → −7,1 → 68. Gegenfall: sechs starke Nächte geben nichts dazu */
      gleich('v335, Woche nur als Warnung: sechs schwache Nächte ziehen 7 ab, sechs starke geben nichts; mit zwei Nächten zählt sie nicht',
        [zahl(36, (i, x) => { if (i >= 1 && i <= 6) x.nz = 36; }), zahl(36, (i, x) => { if (i >= 1 && i <= 6) x.nz = 56.25; }), zahl(36, (i, x) => { if (i >= 1 && i <= 6) { x.nz = 36; if (i > 2) { delete x.nz; delete x.nq; } } })], [68, 75, 75]);
      /* Atmung (v358: 6 statt 2 Punkte je Schwankung ab der zweiten, höchstens 18): eine Schwankung = 0,47852 */
      gleich('Atmung: ruhiger und eine Schwankung schneller 0, zwei −6, zehn höchstens −18', [13, 14.5 + 0.47852, 14.5 + 2 * 0.47852, 14.5 + 10 * 0.47852].map(v => zahl(30, tut(x => { x.nr = v; }))), [75, 75, 69, 57]);
      /* v358, System-Audit (an v357 rot): Von den sechs Nächten davor ist nur eine da, mit 4 Std: 1 − 0,5 ÷ 3 ÷ 2 = 0,91667 → 68,75 → 69 (bis v357 galt sie für die ganze Woche: 56); alle sechs mit 4 Std: 0,75 → 56 */
      gleich('v358: eine einzelne kurze Nacht gilt nicht für die ganze Woche ohne Uhr; Gegenfall: sechs kurze zählen voll', [zahl(36, (i, x) => { if (i >= 1 && i <= 6) { if (i === 6) x.sl = 240; else for (const k in x) delete x[k]; } }), zahl(36, (i, x) => { if (i >= 1 && i <= 6) x.sl = 240; })], [69, 56]);
      /* Nickerchen: Tag ohne Nacht, nur 35 min Schlaf aus Health → keine Nacht (bis v357 Nacht mit 35 min: 75 · (1 − 0,92708 ÷ 6 ÷ 2) = 69). Ab 3 Std zählt es: 200 min → 1 − 0,58333 ÷ 12 = 0,95139 → 71 */
      gleich('v358: ein Nickerchen ohne Nacht ist keine kurze Nacht; ab 3 Std schon', [35, 200].map(m => zahl(30, (i, x) => { if (i === 2) { for (const k in x) delete x[k]; x.sl = m; } })), [75, 71]);
      /* Fieberwoche: drei Nächte mit Puls 70 verbreitern das Normal nicht: Puls 56 danach zieht so viel ab wie ohne sie (bis v357 weniger) */
      { const f = krank => zahl(33, (i, x) => { if (krank && i >= 12 && i <= 14) x.nq = 70; if (!i) x.nq = 56; }); p.ok('v358: drei Fiebernächte machen die nächste schlechte Nacht nicht „normal“', Math.abs(f(true) - f(false)) <= 1, f(true) + ' / ' + f(false)); }
      /* Schlaf: 6 von 8 Std = 75 % → 56,25; sechs Nächte davor mit 6 Std: 1 − 0,25 ÷ 2 = 0,875 → 65,6; beides 49,2; 10 Std bringt nichts; 4 Std → 37,5 */
      gleich('v335, Schlaf als Anteil: 6 Std = 56, sechs kurze Nächte davor = 66, beides = 49, 10 Std = 75, 4 Std = 38',
        [zahl(30, tut(x => { x.sl = 360; })), zahl(30, (i, x) => { if (i >= 1 && i <= 6) x.sl = 360; }), zahl(30, (i, x) => { if (i <= 6) x.sl = 360; }), zahl(30, (i, x) => { x.sl = 600; }), zahl(30, tut(x => { x.sl = 240; }))], [56, 66, 49, 75, 38]);
      gleich('v335, derselbe Bedarf wie im Schlafscore: 6 Std bei 6:30 Bedarf = 69', zahl(30, tut(x => { x.sl = 360; }), 390), 69);
      gleich('v335: guter Körper gleicht zu wenig Schlaf nicht aus (90 und 5 Std = 56), langer Schlaf keinen schwachen Körper (60 und 10 Std = 60)',
        [zahl(30, tut(x => { x.nz = 45 * Math.exp(S1); x.nq = 52 - Q1; x.sl = 300; })), zahl(30, tut(x => { x.nz = 45 * Math.exp(-S1); x.nq = 52 + Q1; x.sl = 600; }))], [56, 60]);
      /* Schutzregeln: unvollständige Nacht (nu = nb) zählt weder heute noch danach als kurz; andere Uhr; ein Teil fehlt */
      const na = i => new Date(2026, 11, 8 - i, 23, 0).getTime(), nacht = (i, x, min, nu) => { x.na = na(i); x.nb = x.na + min * 6e4; x.pw = 0; x.pr = x.pt = 0; x.pk = min; if (nu) x.nu = x.nb; };
      /* 3:20 Std bis 02:20: ohne Antwort 200 ÷ 480 → 31,25; am Tag danach 1 − 0,58333 ÷ 6 ÷ 2 = 0,95139 → 71,4 */
      gleich('v335, Uhr leer: mit „noch geschlafen“ zählt nur der Körper (75), ohne Antwort 3:20 Std Schlaf (31); am Tag danach ebenso (75 statt 71)',
        [zahl(30, tut(x => nacht(0, x, 200, true))), zahl(30, tut(x => nacht(0, x, 200))), zahl(30, (i, x) => { if (i === 1) nacht(1, x, 200, true); }), zahl(30, (i, x) => { if (i === 1) nacht(1, x, 200); })], [75, 31, 75, 71]);
      const uhr = (jetzt, frueher) => { const q = e(30, (i, x) => { x.nm = i ? frueher : jetzt; if (!i) { x.nz = 90; x.nq = 52; } }); return [q.p, q.ohne]; };
      gleich('v335, neue Uhr mit mehr als viermal so vielen HRV-Messungen: der Puls zählt allein; Gegenfall: genau viermal', [uhr(90, 3), uhr(88, 22)], [[75, 'HRV'], [98, '']]);
      gleich('v335: fehlt die HRV, zählt der Ruhepuls allein und umgekehrt; fehlt beides, keine Zahl', [e(30, tut(x => { delete x.nz; x.nq = 52 - Q1; })), e(30, tut(x => { delete x.nq; x.nz = 45 * Math.exp(S1); })), e(30, tut(x => { delete x.nz; delete x.nq; }))].map(q => q && [q.p, q.ohne]), [[90, 'HRV'], [90, 'Ruhepuls'], null]);
      gleich('v335, Gegenfall: 13 Nächte davor keine Zahl, 14 schon', [zahl(13), zahl(14)], [null, 75]);
    }

    /* v255 (sein Wort 10.12.: „nur Apple-Watch-Daten nehmen“): kein Abgleich mit Whoop mehr, die Karte steht, sobald 14 Nächte HRV davor da sind */
    const d1 = daten(kp); d1.T.wr = { [TK]: 64, '2026-12-01': 150, kaputt: 50 };
    const b1 = await oeffnen({ uhr: MI, skript: huelle, daten: d1 }), q = b1.page;
    gleich('alte Whoop-Zahlen bleiben gespeichert, Unsinn fällt weg', (await gespeichert(q)).T.wr, { [TK]: 64 });
    /* v271 (sein Wort 12.12.: „bei Heute kann Erholung weg“): keine Karte mehr auf Heute, sie steht oben auf Gesundheit → Schlaf */
    p.ok('v271: keine Karte Erholung auf Heute (seit 19.12. der Bogen oben)', !(await q.$('#v-heute .er')));
    await bereich(q, 'gewicht'); await q.waitForTimeout(150);
    gleich('Gesundheit öffnet bei der letzten Nacht', [await q.evaluate(() => !document.querySelector('#v-gewicht').hidden), await text(q, '#v-gewicht .mnav b')], [true, 'Letzte Nacht']);
    gleich('Ring: die eigene Zahl, nur aus der Watch', parseInt(await text(q, '#v-gewicht .kp b')), soll);
    gleich('Ring: Stufe, vier Teile', [await text(q, '#v-gewicht .er-kt b'), await q.$eval('#v-gewicht .er-kopf', e => e.dataset.farbe.split('|'))],
      [['wenig erholt', 'mäßig erholt', 'gut erholt', 'optimal erholt'][rech.erStufe(soll)], ['HRV:aus', 'Ruhepuls:aus', 'Atmung:gut', 'Schlaf']]);
    /* v291: Die Erholung nimmt als Schlaf die geschlafene Zeit der Nacht (REM + Kern + Tief = 410 min) wie die große Zahl darunter, nicht sl (430, alle Schlafzeiten des Tages);
       Gegenfall: Eine Nacht ohne Phasen zählt weiter mit sl (420) */
    gleich('Schlaf in der Erholung = „Geschlafen“ darunter (6:50); Nacht ohne Phasen weiter mit sl', [await q.$eval('#v-gewicht .er-kopf', e => e.dataset.teile.split('|').pop().replace('Schlaf ', '')), await (async () => { await seite(q, 'nacht'); const t = await text(q, '#v-gewicht .n-hero .num'); await seite(q, 'erholung'); return t; })(), rech.erTeile('2026-12-08').teile.find(t => t.q.k === 'sl').v], ['6:50', '6:50', 420]);
    p.ok('Ring in der Farbe der Stufe', await q.evaluate(s => document.querySelector('#v-gewicht .er-kopf').classList.contains('er-s' + s), rech.erStufe(soll)));
    /* v257 prüfte hier den eigenen Verlauf des vollen Rings; seit v357 stehen dort die Kappen wie auf Heute */
    p.ok('v357: Kopf der Erholung mit sieben Kappen, die von heute hervorgehoben', await q.evaluate(() => { const r = document.querySelector('#v-gewicht .er-kopf .kp'); return !!r && r.querySelectorAll('.kp-b').length === 7 && r.querySelectorAll('.kp-k.heute').length === 1 && !r.querySelector('circle'); }));
    p.ok('v257 (seit 19.12. Ring als Kopf der Seite „Erholung“, seine Wahl 2B): mit derselben Zahl, ohne Tipp, mit dem Satz daneben', await q.evaluate(z => { const e = document.querySelector('#v-gewicht .er-kopf');
      return !!e && e.tagName === 'DIV' && parseInt(e.querySelector('.kp b').textContent) === z && !!e.querySelector('.er-kt > span').textContent; }, soll));
    p.ok('keine Whoop-Zeile mehr auf der Nacht-Seite', !(await q.$('#v-gewicht [data-g="whoop"]')) && !(await text(q, '#v-gewicht')).includes('Whoop'));
    /* Server: je Tag die eigene Zahl, die alte Whoop-Zahl bleibt daneben */
    await q.evaluate(() => { window.TrackHuelle.info({ app: '3.8', server: { t: 0, s: 0 }, kalender: 'an' }); window.TrackHuelle.lernplan({ verbunden: true, status: 200, doc: { name: 'lernuhr-heute', geaendert: 1, inhalt: { tag: '2026-12-09', stand: 1, aufgaben: [] } } }); });
    await q.evaluate(() => window.TrackHuelle.hochladen()); await q.waitForTimeout(400);
    const kd = await q.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && JSON.parse(m.docs['track-koerper']); });
    const zl = kd && kd.tage.find(z => z[0] === TK);
    gleich('Server: Spalten am Ende (v298: der Ruhepuls der Nacht angehängt, die alten bleiben an ihrem Platz)', kd && [kd.spalten.slice(-24, -19), kd.spalten.indexOf('nacht_puls'), kd.spalten.slice(-19)], [['schritte', 'trainingsminuten', 'nacht_wach_mal', 'nacht_laengstes_tief_min', 'nacht_ruhepuls'], 8,
      ['schlafscore', 'schlafbilanz_min_7_tage', 'herzfrequenzabfall_prozent', 'tagespuls', 'belastung_prozent', 'energie_kcal', 'stress_schnitt', 'stress_im_schlaf', 'erholung_koerper', 'schlafbedarf_min', 'gefuehl_schlaf_1_10', 'gefuehl_erholung_1_10', 'stress_wach', 'gefuehl_stress_1_10', 'belastung_herz_punkte', 'belastung_muskeln_punkte', 'gefuehl_training_1_10', 'pulserholung_schlaege', 'gefuehl_morgen_1_schlapp_bis_3_fit']]);   // 19.12.: acht weitere hinten
    gleich('Server: letzte Nacht mit Schnitt und Ruhepuls', zl && [zl[8], zl[22]], [60, 60]);
    p.ok('Server: letzte Nacht mit eigener Zahl und alter Whoop-Zahl', !!zl && zl[16] === soll && zl[17] === 64, JSON.stringify(zl));
    gleich('keine Fehler', b1.fehler, []);
    await b1.browser.close();

    /* zu wenige Nächte: keine Karte */
    const kurzKp = {}; Object.keys(kp).filter(d => d >= '2026-11-27').forEach(d => { kurzKp[d] = kp[d]; });
    const b2 = await oeffnen({ uhr: MI, daten: daten(kurzKp) });
    await bereich(b2.page, 'gewicht'); p.ok('weniger als 14 Nächte HRV vor heute: keine Erholung auf der Nacht-Seite', !(await b2.page.$('#v-gewicht .er-kopf')));
    gleich('keine Fehler', b2.fehler, []);
    await b2.browser.close();
  }

  /* 6. v256 (sein Wort 10.12.: „in der Statistik immer letzte 30 Tage“, „für Minus-Ausbrecher andere passende Farbe“, „Punkt die Farbe wie die Kurve“, seine Wahl A) */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: daten(naechte()) });
    await bereich(page, 'gewicht'); await nwKlick(page, 'nv'); await page.waitForTimeout(150);
    const r = await page.evaluate(() => { const c = [...document.querySelectorAll('#ng-body .nk-card')].pop(), s = c.querySelector('svg'), t = [...s.querySelectorAll('text')].filter(x => x.getAttribute('x') !== '16').map(x => x.textContent);
      const a = [...s.querySelectorAll('.nk-a')], d = s.querySelector('.g-trend').getAttribute('d');
      return { titel: [...document.querySelectorAll('#ng-body h2')].map(h => h.textContent).pop(), achse: t, tief: a.map(x => x.style.fill).pop(), start: +d.trim().split(/[ ,]+/)[0].replace('M', '') }; });
    gleich('Verlauf: 4 Wochen, Achse vom 12.11. bis heute (28 Tage)', [r.titel, r.achse[0], r.achse[r.achse.length - 1]], ['Verlauf', '12. Nov', 'heute']);
    p.ok('Linie beginnt bei der ersten Nacht im Fenster, an der linken Kante (großer Umbau 25.12., B)', r.start === 0, String(r.start));
    p.ok('Ausreißer nach unten (HRV tief) in der dritten Farbe (Familie Herz, Bausitzung 2), wie die Linie dort', /--pf-herz3/.test(r.tief), r.tief);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 7. v272 (sein Wort 12.12.: „Trends, wenn ich auf die Phasen klicke … Zeiten das gleiche, Qualität auch, interessante Fakten … 30 T Schnitt … nur 30 Tage und 6 Monate wie bei Apple“):
     200 Nächte 23:30–7:00, Tief 60 + (i % 10) min, letzte Nacht 120 (Rekord), REM am meisten vor 20 Nächten; wie oft wach i % 3, längstes Tief 40, letzte Nacht 50 (Rekord) */
  {
    const kp = {};
    for (let i = 199; i >= 0; i--) { const t = new Date(2026, 11, 9 - i), a = new Date(2026, 11, 8 - i, 23, 30).getTime(), b = new Date(2026, 11, 9 - i, 7, 0).getTime();
      kp[key(t)] = { sl: 420, na: a, nb: b, pw: 15, pr: i === 20 ? 96 : 90, pk: 240, pt: i ? 60 + i % 10 : 120, wz: i % 3, lt: i ? 40 : 50 }; }
    kp['2026-12-01'].wz = 1.4; kp['2026-12-02'].lt = 2000;   // Unsinn: wz gerundet, lt zu lang fällt weg
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: daten(kp) });
    const st = await gespeichert(page);
    gleich('wz und lt gespeichert (0 zählt), gerundet, Unsinn fällt weg', [st.T.kp[TK].wz, st.T.kp[TK].lt, st.T.kp['2026-12-01'].wz, 'lt' in st.T.kp['2026-12-02']], [0, 50, 1, false]);
    await bereich(page, 'gewicht'); await seite(page, 'nacht'); await page.click('#v-gewicht .n-hero'); await page.waitForTimeout(400);
    const titel = () => page.evaluate(() => [document.querySelector('#sl-title').textContent, !document.querySelector('#sl-zur').hidden]);
    gleich('Schalter oben: 7 T, 14 T, 30 T', await page.$$eval('#sl-body [data-slt]', l => l.map(b => b.textContent)), ['7 T', '14 T', '30 T']);
    await page.click('#sl-body [data-slt="30"]'); await page.waitForTimeout(150);
    gleich('Ø 30 T gespeichert, Tief im Vergleich mit Ø über 30 Nächte (66,5 → 1:07)', [(await gespeichert(page)).E.slt, await text(page, '#sl-body .sl-v[data-slm="pt"] small')], [30, 'Ø 1:07']);
    p.ok('neuer Rekord: Pokal an Tief, nicht an REM (längstes Tief: Bestwerte der Ebene Tief)', await page.evaluate(() => !!document.querySelector('#sl-body .sl-v[data-slm="pt"] .pokal') && !document.querySelector('#sl-body .sl-v[data-slm="pr"] .pokal')));
    gleich('Wach gewesen aus T.kp (ohne Stücke der Nacht): Kachel auf der Seite (seit 19.12., vorher „Qualität“ im Blatt)', await text(page, '#v-gewicht .gwk[data-v="wz"] b'), '0×');
    await page.click('#sl-body .sl-v[data-slm="pt"]'); await page.waitForTimeout(400);
    gleich('Tipp auf Tief: Ebene „Tief“ mit Zurück, Zeitraum wie überall', [await titel(), await page.$$eval('#sl-body [data-slr]', l => l.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')))], [['Tief', true], ['4 W*', '3 M', '6 M', '1 J', 'Alles']]);
    /* 28 Nächte: (120 + 27 × 60 + 118) / 28 = 66,4 → 1:06; davor (28 × 60 + 122) / 28 = 64,4 → +2 */
    /* Seine Wahl B (24.12.): links die letzte Nacht mit ihrem Stand, rechts der Schnitt. 2:00 liegt über dem Bereich der 30 Nächte davor (alle 60 oder 122 min) */
    gleich('oben zwei Zahlen: Letzte Nacht 2:00 über normal, Ø 4 Wochen 1:06 mit +2 min grün gegen davor', await page.$$eval('#sl-body .sl-zwei .sl-hero', l => l.map(s => [s.querySelector('.date'), s.querySelector('.num'), s.querySelector('.sub')].map(x => x.innerText.trim()).concat(s.querySelector('.sub span').className))),
      [['Letzte Nacht', '2:00', 'über normal', 'gw-s gw-gut'], ['Ø 4 Wochen', '1:06', '+2 min gegen davor', 'up']]);
    gleich('Kurve 4 Wochen: ein Punkt je Nacht, Linie, Ablesen je Nacht', await page.evaluate(() => { const s = document.querySelector('#sl-body .sl-tr svg'); return [s.querySelectorAll('.sl-pt').length, !!s.querySelector('.sl-gl'), !!s.querySelector('.sl-fl'), JSON.parse(s.dataset.pts).pop()[2]]; }),
      [28, true, true, '9. Dez. · 2:00 Std']);
    gleich('Bestwerte: meistes Tief und längstes am Stück mit Pokal, Anteil am Schlaf', await page.$$eval('#sl-body .sl-bz', l => l.map(z => z.innerText.replace(/\s+/g, ' ').trim() + (z.querySelector('.pokal') ? '🏆' : ''))),
      ['Am meisten Tief in einer Nacht 9. Dezember 2026 2:00 Std🏆', 'Längstes Tief am Stück 9. Dezember 2026 0:50 Std🏆', 'Anteil am Schlaf üblich 13–23 % 17 %']);
    await page.click('#sl-body [data-slr="180"]'); await page.waitForTimeout(150);
    gleich('6 M: gespeichert, Ø 6 Monate, Fläche je Woche (26 Wochen)', [(await gespeichert(page)).E.slr, await text(page, '#sl-body .sl-hero + .sl-hero .date'), await page.evaluate(() => { const s = document.querySelector('#sl-body .sl-tr svg');
      return [!!s.querySelector('.sl-fl'), s.querySelectorAll('.sl-pt').length, JSON.parse(s.dataset.pts).length, /^\d+\.\d+\.–\d+\.\d+\. · Ø /.test(JSON.parse(s.dataset.pts).pop()[2])]; })], [180, 'Ø 6 Monate', [true, 0, 26, true]]);
    gleich('6 M: Spanne oben beginnt wie die Achse (26 volle Wochen)', await page.evaluate(() => { const t = [...document.querySelectorAll('#sl-body .sl-tr svg > text')].map(x => x.textContent);
      return [document.querySelector('#sl-body .a-range .note').textContent.startsWith([...document.querySelectorAll('#sl-body .sl-tr svg > text')].find(x => x.getAttribute('text-anchor') === 'start').textContent), t[t.length - 1]]; }), [true, 'heute']);
    await slZurueck(page); await page.waitForTimeout(400);
    gleich('zurück auf die Nacht', await titel(), ['Schlaf', false]);
    await page.evaluate(() => document.querySelector('#v-gewicht .gwk[data-v="bett"]').click()); await page.waitForTimeout(400);   // seit 19.12. über die Kachel auf der Seite
    gleich('Eingeschlafen: Uhrzeit, ohne Fläche, Bestwerte früh/spät/Wochenende', [(await titel())[0], await page.$$eval('#sl-body .sl-hero .num', l => l.map(b => b.textContent)), await page.evaluate(() => !document.querySelector('#sl-body .sl-tr .sl-fl')),
      await page.$$eval('#sl-body .sl-bz .l > span', l => l.map(x => x.textContent))], ['Eingeschlafen', ['23:30', '23:30'], true, ['Am frühesten', 'Am spätesten', 'Am Wochenende']]);
    await slZurueck(page); await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelector('#v-gewicht .gwk[data-v="wz"]').click()); await page.waitForTimeout(400);
    gleich('Wach gewesen: Nächte ohne Aufwachen im Zeitraum', await page.$$eval('#sl-body .sl-bz .l > span', l => l.map(x => x.textContent)), ['Nächte ohne Aufwachen', 'Am häufigsten wach']);
    await slZurueck(page); await page.waitForTimeout(400);
    await page.click('#sl-body .sl-v[data-slm="pr"]'); await page.waitForTimeout(400);
    gleich('Rekord aus einer früheren Nacht: normale Zahl, kein Gold, kein Pokal (sein Wort 12.12.: „Gold ist was Besonderes“)', await page.evaluate(() => { const z = document.querySelector('#sl-body .sl-bz');
      return [z.querySelector('.l > span').textContent, !z.querySelector('.gold') && !z.querySelector('.pokal'), z.querySelector('small').textContent !== '9. Dezember 2026']; }), ['Am meisten REM in einer Nacht', true, true]);
    await slZurueck(page); await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelector('#sl-body [data-sl]').click()); await page.waitForTimeout(400);
    gleich('Verlauf folgt dem Zeitraum (6 Monate): 26 Säulen je Woche', [await titel(), await page.$$eval('#sl-body .sl-svg', l => l[0].querySelectorAll('.sl-b').length)], [['Verlauf', true], 26]);
    p.ok('Kopf des Blatts klebt, Überschriften und Graphen lassen sich nicht markieren', await page.evaluate(() => getComputedStyle(document.querySelector('#slsheet .sh-head')).position === 'sticky'
      && getComputedStyle(document.querySelector('#sl-body .sec')).userSelect === 'none' && getComputedStyle(document.querySelector('#sl-body .a-graph')).userSelect === 'none'));
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('takt.v1')); s.E.slr = 90; s.E.slt = 21; localStorage.setItem('takt.v1', JSON.stringify(s)); }); await page.reload(); await page.waitForTimeout(300);
    gleich('alte oder falsche Werte fallen weg (90 Tage, 21 Tage)', await page.evaluate(() => { const e = JSON.parse(localStorage.getItem('takt.v1')).E || {}; return ['slr' in e, 'slt' in e]; }), [false, false]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* v284 (sein Ja): VO2max unter Training → Fortschritt. Große Zahl = letzte Messung der Uhr, „Bester Wert“ = beste echte Messung, Linie durch die echten Messungen, Punkt am Ende (v285) */
  {
    const vo = { '2026-09-10': 45.2, '2026-10-01': 47.9, '2026-10-20': 45.6, '2026-11-05': 46.4, '2026-11-20': 46.9, '2026-12-01': 47.1, '2026-12-08': 46.3 };
    const d = daten({}); d.T.vo = vo;
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: d });
    await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="fort"]'); await page.waitForTimeout(150);
    const zeile = await page.$eval('#v-training [data-t="feb"][data-v="vo"] b', b => b.firstChild.textContent.trim());
    gleich('Fortschritt: VO2max in der Liste = letzte Messung (46,3), kein Schnitt', zeile, '46,3');
    gleich('… Veränderung in der Liste aus den Messungen wie im Blatt (+1,1, nicht +0,5 aus der Kurve; Prüfung P10)', await page.$eval('#v-training [data-t="feb"][data-v="vo"] b small', s => s.textContent.trim()), '+1,1');
    await page.click('#v-training [data-t="feb"][data-v="vo"]'); await page.waitForTimeout(150);
    gleich('Blatt VO2max: große Zahl = letzte Messung', await text(page, '#an-body .hero .num'), '46,3');
    p.ok('… „Bester Wert 47,9“ (beste echte Messung am 1.10., kein Schnitt)', /47,9 Bester Wert · 1\. Okt/.test(await text(page, '#an-body .figs')), await text(page, '#an-body .figs'));   // seit 19.12. als kleine Kachel (Blatt Kraft A)
    /* Seit 18.12. (Zeitraum im Fortschritt): Fängt der Zeitraum beim ersten Wert an, steht „Beginn“ nicht noch einmal als Zeile, der Beginn steht im „seit“ */
    p.ok('… „seit 10. September 2026“ mit +1,1 (Beginn 45,2), keine doppelte Zeile „Beginn“', !/Beginn/.test(await text(page, '#an-body .figs')) && /\+1,1 seit 10\. September 2026/.test(await text(page, '#an-body .hero .sub')), await text(page, '#an-body .hero .sub'));
    p.ok('v285: keine Messpunkte neben der Linie, Ablesen auf allen sieben Messungen', await page.evaluate(() => { const svg = document.querySelector('#an-body .f-g svg'); return !svg.querySelector('.f-mp') && JSON.parse(svg.dataset.pts || '[]').length === 7; }));
    p.ok('VO2max: Linie, Endpunkt und letzter Messwert stimmen überein, rechts bleibt Platz', await page.evaluate(() => {
      const svg = document.querySelector('#an-body .f-g svg'), l = svg.querySelector('.g-trend'), e = svg.querySelector('.g-end').getPointAtLength(0);
      const z = l.getPointAtLength(l.getTotalLength()), [x, y] = JSON.parse(svg.dataset.pts).pop();
      return l.getPointAtLength(0).x === +svg.querySelector('.g-grid').getAttribute('x1') && x === 327 && Math.hypot(z.x - x, z.y - y) < .1 && Math.hypot(e.x - x, e.y - y) < .1;   // Linie und Raster beginnen an derselben Stelle (seit 25.12. die Kante)
    }));
    gleich('Alter und Server rechnen weiter wie bisher: track-koerper nennt die letzte Messung', (await gespeichert(page)).T.vo, vo);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  // Health kann die letzte Nacht erst nach dem Öffnen nachreichen.
  {
    const kp = naechte(), alt = { ...kp }, gestern = '2026-12-08';
    delete alt[TK]; delete alt[gestern];
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: daten(alt), skript: huelle });
    const dazu = d => page.evaluate(x => window.TrackHuelle.form({ kp: [x] }), { d, ...kp[d] });
    const titel = () => text(page, '#v-gewicht .mnav b');
    await bereich(page, 'gewicht');
    const vorher = await titel();
    await dazu(gestern);
    gleich('Neue Nacht wird sofort angezeigt', await titel(), 'Nacht zum Di., 8. Dez.');
    await page.click('#v-gewicht [data-g="prev"]');
    await dazu(TK);
    gleich('Beim Zurückblättern bleibt die gewählte Nacht stehen', await titel(), vorher);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* Nacht nachholen (v290, sein Wort 14.12.: morgens gleich Erholung und Schlaf, ohne vorher Health zu öffnen). Die iPhone-App fragt Health einmal je Öffnen; die Uhr überträgt die Nacht
     oft erst danach. Bis v289 blieb Heute dann stehen, bis er die App verließ und wiederkam. Jetzt fragt die App selbst nach ({ art: 'health' }): nach 2, 4, 6, 10, 15, 30 s, dann 1, 2, 5, 10 min,
     höchstens zehnmal am Tag, nur zwischen 4 und 15 Uhr, nur sichtbar, nur mit verbundenem Health. Ist die Nacht da, noch zweimal (die Uhr liefert in Stücken nach), dann Ruhe. */
  {
    const kp = naechte(), alle = Object.keys(kp).map(d => Object.assign({ d }, kp[d])), ohneHeute = alle.filter(q => q.d !== TK);
    const fragen = page => page.evaluate(() => window.__post.filter(o => o.art === 'health').length);
    const vor = async (page, sek) => { await page.clock.runFor(sek * 1000); await page.waitForTimeout(30); };
    const info = (page, health) => page.evaluate(h => window.TrackHuelle.info({ app: '4.1', health: h, details: true }), health || 'an');
    const form = async (page, liste) => { await page.evaluate(l => window.TrackHuelle.form({ kp: l }), liste); await page.waitForTimeout(60); };
    const bisGestern = () => { const k = naechte(); delete k[TK]; return daten(k); }, sortiert = o => o && Object.keys(o).sort().map(k => [k, o[k]]);
    const auf = async (o, liste, health) => { const r = await oeffnen(Object.assign({ uhr: MI, skript: huelle, daten: bisGestern() }, o)); await info(r.page, health); await form(r.page, liste); return r; };
    {
      const { browser, page, fehler } = await auf({}, ohneHeute);
      await bereich(page, 'gewicht'); await page.waitForTimeout(150);
      gleich('Nacht von heute fehlt: Gesundheit zeigt die Nacht davor, noch keine Nachfrage', [await text(page, '#v-gewicht .mnav b'), await fragen(page)], ['Nacht zum Di., 8. Dez.', 0]);
      await vor(page, 2.1);
      gleich('nach 2 s fragt die App selbst nach', await fragen(page), 1);
      await info(page); await form(page, ohneHeute);   // Antwort der iPhone-App: noch ohne die Nacht
      await vor(page, 4.1);
      gleich('weiter ohne Nacht: nach 4 s die zweite Nachfrage', await fragen(page), 2);
      /* Die Antwort auf eine Nachfrage zeichnet Training nicht neu (sonst liefen dort alle 20 s die Kurven neu ein); jede andere Auskunft zeichnet wie bisher */
      const probe = () => page.evaluate(() => { const v = document.querySelector('#v-training'), da = v.dataset.probe === undefined ? null : !!v.querySelector('[data-probe]'); if (!v.firstElementChild) return 'leer'; v.dataset.probe = '1'; v.firstElementChild.dataset.probe = '1'; return da; });
      await probe(); await info(page);
      gleich('Antwort auf die Nachfrage: Training bleibt stehen', await probe(), true);
      await info(page);
      gleich('Gegenfall: eine Auskunft ohne Nachfrage (Zurückkommen) zeichnet Training wie bisher neu', await probe(), false);
      await form(page, alle);
      gleich('die Nacht kommt: Gesundheit zeigt sie mit der Erholung, ohne die App zu verlassen', [await text(page, '#v-gewicht .mnav b'), !!(await page.$('#v-gewicht .kp b'))], ['Letzte Nacht', true]);
      gleich('gespeichert: die Nacht von heute mit ihren Werten', sortiert((await gespeichert(page)).T.kp[TK]), sortiert((({ nq, ...r }) => Object.assign(r, { zo: -new Date(kp[TK].nb).getTimezoneOffset() }))(kp[TK])));   // zo (v358): Zeitzone beim Aufwachen; v298: Den Ruhepuls der Nacht liefert die iPhone-App nicht, ihn rechnet Track. aus den Messungen
      const n = await fragen(page);
      await vor(page, 200);
      gleich('Nacht da: noch zweimal nachgefragt (die Uhr liefert nach)', (await fragen(page)) - n, 2);
      await vor(page, 600);
      gleich('danach Ruhe', (await fragen(page)) - n, 2);
      /* [DIAG-sl01] ausgebaut (sein Wort 21.12.): nichts mehr in takt.diag, kein Dokument am Server */
      gleich('Messpunkt ausgebaut: nichts gemerkt', await page.evaluate(() => localStorage.getItem('takt.diag')), null);
      await page.evaluate(() => { window.TrackHuelle.info({ app: '4.1', health: 'an', server: { t: 0, s: 0 } }); window.TrackHuelle.lernplan({ verbunden: true, status: 200, doc: { name: 'lernuhr-heute', geaendert: 1, inhalt: { tag: '2026-12-09' } } }); window.TrackHuelle.hochladen(); });
      await page.waitForTimeout(300);
      gleich('kein Messpunkt am Server, der Tag geht weiter hoch', await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m && ['track-diagnose-schlaf' in m.docs, 'track-heute' in m.docs]; }), [false, true]);
      gleich('keine Fehler', fehler, []);
      await browser.close();
    }
    /* Gegenfälle: Hier darf die App nicht von selbst fragen */
    {
      const a = await auf({}, ohneHeute, 'kann'); await vor(a.page, 120);
      gleich('Health nicht verbunden: nie (die Nachricht ließe iOS sonst um Erlaubnis fragen)', await fragen(a.page), 0);
      await a.browser.close();
      const b = await auf({ uhr: new Date(2026, 11, 9, 16, 0) }, ohneHeute); await vor(b.page, 120);
      gleich('nach 15 Uhr: nie', await fragen(b.page), 0);
      await b.browser.close();
      const c = await auf({ uhr: new Date(2026, 11, 9, 1, 0) }, ohneHeute); await vor(c.page, 120);
      gleich('vor 4 Uhr (er hat noch nicht geschlafen): nie', await fragen(c.page), 0);
      await c.browser.close();
      const d = await auf({ daten: Object.assign(bisGestern(), { E: { weg: { gewicht: 1 } } }) }, ohneHeute); await vor(d.page, 120);
      gleich('Gesundheit abgeschaltet: nie', await fragen(d.page), 0);
      await d.browser.close();
      const e = await auf({}, alle); await vor(e.page, 19);
      gleich('Nacht schon bei der ersten Antwort da: 19 s lang nichts', await fragen(e.page), 0);
      await vor(e.page, 600);
      gleich('dann zweimal, nicht öfter', await fragen(e.page), 2);
      await e.browser.close();
      const f = await auf({}, ohneHeute);
      await f.page.evaluate(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })); await vor(f.page, 120);
      gleich('App nicht zu sehen: nie', await fragen(f.page), 0);
      await f.page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }); await vor(f.page, 2.1);
      gleich('wieder zu sehen: es geht weiter', await fragen(f.page), 1);
      await vor(f.page, 3600);
      gleich('nie kommt eine Nacht: höchstens zehn Nachfragen am Tag (v331: 2 s bis 10 min, bis v329 45)', await fragen(f.page), 10);
      gleich('keine Fehler', f.fehler, []);
      await f.browser.close();
    }
  }

  p.ende();
});
