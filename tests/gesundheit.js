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
    kp[key(t)] = i ? { sl: 420, na: a, nb: b, nv: 48 + i % 5, no: 96 + (i % 3) * 0.2, nh: 51 + i % 3, nt: 34.5 + (i % 2) * 0.1, nr: 14 + (i % 3) * 0.2 }
      : { sl: 430, na: a, nb: b, nv: 38, no: 96.2, nh: 60, nt: 35.25, nr: 12 };
  }
  kp['2026-11-01'] = { sl: 400, hv: 50 };   // nur Schlaf und HRV des Tages (v240): keine Nacht
  return kp;
}
const daten = kp => ({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: { '2026-12-08': 80.4, '2026-12-09': 80.1 } }, T: { runs: {}, hk: {}, vo: {}, kp } });
const kacheln = page => page.evaluate(() => [...document.querySelectorAll('#v-gewicht .nw')].map(b => b.dataset.v + ':' + (b.classList.contains('aus') ? 'aus' : b.classList.contains('gut') ? 'gut' : b.classList.contains('kal') ? 'kal' : 'ok')).join(' '));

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
    gleich('Umschalter Nacht | Gewicht, Nacht gewählt', await page.$$eval('#v-gewicht [data-g="sub"]', l => l.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))), ['Nacht*', 'Gewicht']);
    gleich('Titel der Nacht', await text(page, '#v-gewicht .mnav b'), 'Letzte Nacht');
    gleich('Schlafspanne', await text(page, '#v-gewicht .nw-zeit'), '23:30–07:00 · 7 h 10 min Schlaf');
    gleich('Kacheln: HRV tief rot, SpO2 im Bereich, Puls hoch rot, Temperatur rot, Atemfrequenz tief grün', await kacheln(page), 'nv:aus no:ok nh:aus nt:aus nr:gut');
    gleich('Werte: Schnitt der Nacht, Temperatur als Abweichung', await page.$$eval('#v-gewicht .nw b', l => l.map(b => b.textContent)), ['38ms', '96,2%', '60/min', '+0,7°C', '12,0/min']);
    gleich('Wortlaut unten in der Kachel', await text(page, '#v-gewicht .nw[data-v="nv"] .nw-s'), 'unter deinem Bereich');
    p.ok('vor ist zu, zurück offen', await page.evaluate(() => document.querySelector('#v-gewicht [data-g="next"]').disabled && !document.querySelector('#v-gewicht [data-g="prev"]').disabled));
    await page.click('#v-gewicht [data-g="prev"]'); await page.waitForTimeout(80);
    gleich('zurück: die Nacht davor, alles im Bereich', [await text(page, '#v-gewicht .mnav b'), await kacheln(page)], ['Nacht zum Di., 8. Dez.', 'nv:ok no:ok nh:ok nt:ok nr:ok']);
    for (let i = 0; i < 40; i++) { const zu = await page.evaluate(() => document.querySelector('#v-gewicht [data-g="prev"]').disabled); if (zu) break; await page.click('#v-gewicht [data-g="prev"]'); }
    gleich('erste Nacht: noch kein Bereich (ab 7 Nächten)', [await kacheln(page), await text(page, '#v-gewicht .nw[data-v="nv"] .nw-s')], ['nv:kal no:kal nh:kal nt:kal nr:kal', 'Bereich in 7 Nächten']);
    gleich('erste Nacht: zurück ist zu, die Nacht nur mit Tageswerten zählt nicht', await text(page, '#v-gewicht .mnav b'), 'Nacht zum Mi., 4. Nov.');
    for (let i = 0; i < 40; i++) { const zu = await page.evaluate(() => document.querySelector('#v-gewicht [data-g="next"]').disabled); if (zu) break; await page.click('#v-gewicht [data-g="next"]'); }
    await page.click('#v-gewicht .nw[data-v="nv"]'); await page.waitForTimeout(120);
    p.ok('Tipp auf HRV öffnet das Blatt', await page.evaluate(() => document.querySelector('#ngsheet').open) && (await text(page, '#ng-title')) === 'HRV');
    p.ok('ohne App: Hinweis statt Kurve, dazu Schnitt der 30 Nächte', (await text(page, '#ng-body')).includes('kommt aus Health') && (await text(page, '#ng-body')).includes('Ø 30 Nächte'));
    gleich('Verlauf der letzten 30 Nächte: Linie, die letzte hervorgehoben und rot', await page.evaluate(() => { const s = document.querySelector('#ng-body .nk'); return [!!s.querySelector('.nk-l'), !!s.querySelector('.nk-band'), s.querySelectorAll('.nk-a').length]; }), [true, true, 1]);
    p.ok('Bereich als Text', /Dein Bereich \(Fläche\): \d+–\d+ ms, aus 30 Nächten\./.test(await text(page, '#ng-body')), await text(page, '#ng-body'));
    await page.click('#ng-close'); await page.waitForTimeout(400);
    await page.click('#v-gewicht [data-g="sub"][data-v="gewicht"]'); await page.waitForTimeout(80);
    p.ok('Gewicht: der bisherige Inhalt, Umschalter bleibt oben', (await text(page, '#v-gewicht')).includes('80,1') && !(await page.$('#v-gewicht .nw')) && !!(await page.$('#v-gewicht .card-head [data-g="sub"]')));
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }

  /* 3. Mit iPhone-App: Werte kommen über form, Unsinniges fällt weg; Kurve wird beim Öffnen einmal geholt und gezeichnet */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: daten({}) });
    await bereich(page, 'gewicht');
    gleich('mit App auch ohne Nächte: Umschalter, Gewicht gewählt', await page.$$eval('#v-gewicht [data-g="sub"]', l => l.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))), ['Nacht', 'Gewicht*']);
    await page.click('#v-gewicht [data-g="sub"][data-v="nacht"]'); await page.waitForTimeout(80);
    p.ok('Nacht ohne Daten: Hinweis', (await text(page, '#v-gewicht')).includes('Noch keine Nacht'));
    const kp = naechte(), liste = Object.keys(kp).map(d => Object.assign({ d }, kp[d]));
    liste.push({ d: '2026-10-01', na: 5, nb: 9, nv: 900, no: 120, nh: 10, nr: 2, nt: 99 });   // alles Unsinn: nichts davon kommt an
    await page.evaluate(l => window.TrackHuelle.form({ kp: l }), liste); await page.waitForTimeout(100);
    const g = (await gespeichert(page)).T.kp;
    gleich('gespeichert mit allen Feldern', g[TK], { sl: 430, na: kp[TK].na, nb: kp[TK].nb, nv: 38, nh: 60, no: 96.2, nr: 12, nt: 35.25 });
    p.ok('Unsinn fällt weg', !g['2026-10-01']);
    gleich('Ansicht zeichnet sich neu', await kacheln(page), 'nv:aus no:ok nh:aus nt:aus nr:gut');
    await page.evaluate(() => { window.__post = []; });
    await page.click('#v-gewicht .nw[data-v="nh"]'); await page.waitForTimeout(120);
    gleich('Nachricht nacht mit Tag und Spanne', await page.evaluate(() => window.__post.filter(o => o.art === 'nacht')), [{ art: 'nacht', tag: TK, a: kp[TK].na, b: kp[TK].nb }]);
    p.ok('lädt', (await text(page, '#ng-body')).includes('Kurve wird geladen'));
    const t0 = kp[TK].na, hr = []; for (let i = 0; i < 60; i++) hr.push([t0 + i * 450000, 58 + (i % 5) * 0.5]);
    hr[30][1] = 95;                            // ein Ausreißer
    hr.push(['x', 3], [t0, null]);             // fällt weg
    await page.evaluate(o => window.TrackHuelle.nacht(o), { tag: TK, hr, hv: [], o2: [[t0, 0.97]], rr: [] }); await page.waitForTimeout(80);
    gleich('Kurve der Nacht: Linie, ein roter Punkt, Beginn und Ende als Uhrzeit', await page.evaluate(() => { const s = document.querySelector('#ng-body .nk'); return [!!s.querySelector('.nk-l'), s.querySelectorAll('.nk-a').length, [...s.querySelectorAll('.nk-t')].slice(0, 2).map(t => t.textContent)]; }), [true, 1, ['23:30', '07:00']]);
    gleich('Zahlen: Ø Nacht, Tief, Hoch', await page.$$eval('#ng-body .figs .fig', l => l.map(f => f.innerText.replace(/\s+/g, ' '))), ['60/min Ø Nacht', '58/min Tief', '95/min Hoch']);
    await page.click('#ng-close'); await page.waitForTimeout(400);
    await page.evaluate(() => { window.__post = []; });
    await page.click('#v-gewicht .nw[data-v="nh"]'); await page.waitForTimeout(80);
    gleich('zweites Öffnen: keine neue Nachricht', await page.evaluate(() => window.__post.filter(o => o.art === 'nacht').length), 0);
    await page.click('#ng-close'); await page.waitForTimeout(400);
    await page.click('#v-gewicht .nw[data-v="nt"]'); await page.waitForTimeout(80);
    gleich('Temperatur: keine Kurve, keine Nachricht, Abweichung zum Schnitt', [await page.evaluate(() => window.__post.filter(o => o.art === 'nacht').length), (await text(page, '#ng-body')).includes('zum Schnitt')], [0, true]);
    gleich('keine Fehler', fehler, []);
    await browser.close();
  }
  p.ende();
});
