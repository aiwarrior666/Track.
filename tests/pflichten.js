// Pflichten des Tages (v236): Linie oben auf Heute statt der Termine, abhaken, To-dos aus den fälligen Notizen (Deadline, v237), Sport von selbst, Wochentage, Einstellungen → Heute,
// Eingang aus dem Widget (pflicht, notizWeg) und der Stand fürs Widget (pf, nz mit d, fristen). v237: Deadline im Blatt der Notiz, Kalender fragt beim Tipp auf die Wochenleiste. Die Uhr steht fest: Mittwoch, 9.12.2026, 10:00 (Samstag: 12.12.).
const { oeffnen, text, bereich, gespeichert, einstSeite, pruefer, lauf } = require('./lib');

const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const MI = new Date(2026, 11, 9, 10, 0), SA = new Date(2026, 11, 12, 10, 0), TK = '2026-12-09';
const leer = (N = {}) => ({ S: { routines: [], running: null }, LY: {}, N: Object.assign({ folders: {}, tasks: {}, notes: {} }, N) });
/* a heute fällig, b seit gestern, c erst morgen, e ohne Deadline: fällig sind a und b */
const NOTIZEN = { a: { x: 'Folien', c: 1, m: 1, d: '2026-12-09' }, b: { x: 'Mail an Prof', c: 2, m: 2, d: '2026-12-08' }, c: { x: 'Kapitel lesen', c: 3, m: 3, d: '2026-12-10' }, e: { x: 'Irgendwann', c: 4, m: 4 } };
/* Was die Linie zeigt: Name (mit Zahl der To-dos), gefüllt (Wert), abgehakt */
const linie = page => page.evaluate(() => [...document.querySelectorAll('#v-heute .pf-s')].map(b => b.innerText.replace(/\s+/g, ' ').trim() + '=' + b.dataset.f + (b.classList.contains('an') ? '*' : '')).join(' | '));
const zahl = page => text(page, '#v-heute .pf-z');
const tipp = (page, id) => page.click('#v-heute .pf-s[data-v="' + id + '"]');
const kurz = page => page.waitForTimeout(120);

lauf(async () => {
  const p = pruefer('Pflichten'), gleich = (l, ist, soll) => p.ok(l, ist === soll, 'ist:  ' + ist + '\n            soll: ' + soll);

  /* 1. Ohne Notizen: die Vorgabe Uni, Lernen, Promotion (To-dos fallen weg, nichts zu tun); keine Termine mehr auf Heute */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: leer() });
    gleich('Vorgabe am Mittwoch ohne Notizen', await linie(page), 'Uni=0 | Lernen=0 | Promotion=0');
    gleich('Stand 0 %', await zahl(page), '0 %');
    p.ok('Pflichten stehen gleich unter der Wochenleiste', await page.evaluate(() => { const v = document.querySelector('#v-heute'); return v.querySelector('.wk').compareDocumentPosition(v.querySelector('.pf')) === Node.DOCUMENT_POSITION_FOLLOWING; }));
    p.ok('keine Termine auf Heute', !(await page.$('#v-heute [data-h="termin"], #v-heute [data-v="termin"]')));
    await tipp(page, 'uni'); await kurz(page);
    gleich('Tipp hakt ab', await linie(page), 'Uni=1* | Lernen=0 | Promotion=0');
    gleich('Stand 33 %', await zahl(page), '33 %');
    p.ok('gespeichert am Tag', (await gespeichert(page)).N.pf.d[TK].uni === 1);
    p.ok('Vorgabe bleibt Vorgabe (keine Liste gespeichert)', !(await gespeichert(page)).N.pf.l);
    p.ok('aria-pressed folgt', await page.evaluate(() => document.querySelector('.pf-s[data-v="uni"]').getAttribute('aria-pressed') === 'true'));
    await tipp(page, 'uni'); await kurz(page);
    gleich('zweiter Tipp nimmt zurück', await linie(page), 'Uni=0 | Lernen=0 | Promotion=0');
    p.ok('zurückgenommen ist null', (await gespeichert(page)).N.pf.d[TK].uni === null);
    for (const id of ['uni', 'lern', 'prom']) { await tipp(page, id); await kurz(page); }
    p.ok('alles erledigt: grün mit Haken statt Zahl', await page.evaluate(() => !!document.querySelector('.pf.fertig .pf-z svg')));
    await page.reload(); await page.waitForTimeout(300);
    gleich('nach dem Neuladen noch da', await linie(page), 'Uni=1* | Lernen=1* | Promotion=1*');
    p.ok('keine Fehler', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 2. Samstag: Uni und Promotion gelten nur Mo–Fr */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: SA, daten: leer() });
    gleich('Samstag: nur Lernen', await linie(page), 'Lernen=0');
    p.ok('keine Fehler (Samstag)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 3. To-dos aus den fälligen Notizen, Eingang aus dem Widget, Stand fürs Widget */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: leer({ notes: NOTIZEN }) });
    gleich('zwei fällige von vier Notizen: To-dos 0/2', await linie(page), 'Uni=0 | Lernen=0 | Promotion=0 | To-dos 0/2=0');
    await tipp(page, 'todo'); await kurz(page);
    p.ok('Tipp auf To-dos öffnet die Notizen im Planer', await page.evaluate(() => !document.querySelector('#v-routinen').hidden && !!document.querySelector('#v-routinen .nrow')));
    await page.click('#v-routinen .nrow [data-n="notedone"]'); await page.waitForTimeout(500);
    p.ok('abgehakte Notiz merkt den Tag', (await gespeichert(page)).N.pf.nd.a === TK);
    await bereich(page, 'heute'); await kurz(page);
    gleich('To-dos 1/2', (await linie(page)).split(' | ')[3], 'To-dos 1/2=0.5');
    gleich('Stand: (1/2) ÷ 4 = 13 %', await zahl(page), '13 %');
    await page.evaluate(() => window.TrackHuelle.eingang([{ id: 'e0', art: 'notizWeg', nid: 'c', t: Date.now() }]));
    await kurz(page);
    p.ok('Widget: eine erst morgen fällige Notiz zählt nicht', (await linie(page)).split(' | ')[3] === 'To-dos 1/2=0.5' && !('c' in (await gespeichert(page)).N.pf.nd));
    await page.evaluate(() => window.TrackHuelle.eingang([{ id: 'e1', art: 'notizWeg', nid: 'b', t: Date.now() }, { id: 'e2', art: 'pflicht', pid: 'prom', d: '2026-12-09', an: true },
      { id: 'e3', art: 'pflicht', pid: 'todo', d: '2026-12-09', an: true }, { id: 'e4', art: 'pflicht', pid: 'gibtsnicht', d: '2026-12-09', an: true }]));
    await kurz(page);
    gleich('Widget: überfällige Notiz abgehakt zählt, Promotion abgehakt, To-dos und Unbekanntes nicht von Hand', await linie(page), 'Uni=0 | Lernen=0 | Promotion=1* | To-dos 2/2=1*');
    await page.waitForTimeout(500);
    const st = await page.evaluate(() => window.__post.filter(m => m.art === 'stand').pop());
    p.ok('Stand trägt pf mit Tag, Schnitt und Liste', st && st.pf && st.pf.d === TK && Math.abs(st.pf.w - 2 / 4) < 0.002 && st.pf.l.length === 4, JSON.stringify(st && st.pf));
    gleich('Stand: To-dos mit n und g', JSON.stringify(st.pf.l.find(x => x.id === 'todo')), JSON.stringify({ id: 'todo', t: 'To-dos', a: 'todo', w: 127, v: 1, n: 2, g: 2 }));
    gleich('Stand: Notizen mit Deadline (nz) und fristen', JSON.stringify([st.nz, st.fristen]), JSON.stringify([[{ id: 'e', x: 'Irgendwann' }], []]));
    gleich('Stand: Wochentage und Wert', JSON.stringify(st.pf.l.find(x => x.id === 'prom')), JSON.stringify({ id: 'prom', t: 'Promotion', a: '', w: 31, v: 1 }));
    await page.evaluate(() => { window.TrackHuelle.neu('notizen'); }); await kurz(page);
    await page.evaluate(() => { window.TrackHuelle.neu('heute'); }); await kurz(page);
    p.ok('Tipp aufs Widget (neu/heute) öffnet Heute', await page.evaluate(() => !document.querySelector('#v-heute').hidden));
    p.ok('keine Fehler (Notizen)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 3b. Deadline im Blatt der Notiz (v237): Heute, Morgen, Datum, Ohne; Zeile mit Fähnchen; zählt sofort bei den To-dos */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: leer({ notes: { e: { x: 'Irgendwann', c: 4, m: 4 } } }) });
    gleich('ohne Deadline: keine To-dos', await linie(page), 'Uni=0 | Lernen=0 | Promotion=0');
    await bereich(page, 'routinen'); await page.click('#v-routinen [data-n="note"][data-id="e"]'); await kurz(page);
    const chips = () => page.evaluate(() => [...document.querySelectorAll('#n-dl .chip')].map(c => c.textContent + (c.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' '));
    gleich('Blatt: Deadline-Chips, keiner gewählt', await chips(), 'Heute Morgen Datum');
    await page.click('#n-dl [data-dl="2026-12-09"]'); await kurz(page);
    gleich('Heute gewählt', await chips(), 'Heute* Morgen Datum');
    p.ok('gleich gespeichert', (await gespeichert(page)).N.notes.e.d === TK);
    await page.evaluate(() => { const i = document.querySelector('#n-d'); i.value = '2026-12-20'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await kurz(page);
    gleich('Datum gewählt: Chip zeigt den Tag kurz', await chips(), 'Heute Morgen So 20.12.*');
    p.ok('Datum gespeichert', (await gespeichert(page)).N.notes.e.d === '2026-12-20');
    await page.evaluate(() => { const i = document.querySelector('#n-d'); i.value = '2026-12-08'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await kurz(page);
    await page.click('#n-done'); await kurz(page);
    p.ok('Zeile: überfällig in Rot mit Fähnchen', await page.evaluate(() => { const s = document.querySelector('#v-routinen .nrow small.dl'); return !!s && s.classList.contains('dl-alt') && !!s.querySelector('svg'); }));
    await bereich(page, 'heute'); await kurz(page);
    gleich('überfällig zählt bei den To-dos', await linie(page), 'Uni=0 | Lernen=0 | Promotion=0 | To-dos 0/1=0');
    await bereich(page, 'routinen'); await page.click('#v-routinen [data-n="note"][data-id="e"]'); await kurz(page);
    await page.click('#n-dl .chip[aria-pressed="false"][data-dl="2026-12-09"]'); await kurz(page);
    await page.click('#n-dl .chip[aria-pressed="true"]'); await kurz(page);
    gleich('zweiter Tipp auf den gewählten Chip nimmt die Deadline weg', await chips(), 'Heute Morgen Datum');
    await page.click('#n-done'); await kurz(page);
    p.ok('ohne Deadline gespeichert, keine Fahne in der Zeile', !(await gespeichert(page)).N.notes.e.d && await page.evaluate(() => !document.querySelector('#v-routinen .nrow small.dl')));
    /* Neue Notiz: Deadline zuerst, Text danach; ohne Text wird nichts gespeichert */
    await page.evaluate(() => window.TrackHuelle.neu('notiz')); await kurz(page);
    await page.click('#n-dl [data-dl="2026-12-10"]'); await kurz(page);
    p.ok('Deadline ohne Text: noch nichts gespeichert', Object.keys((await gespeichert(page)).N.notes).length === 1);
    await page.fill('#n-text', 'Neu mit Frist'); await page.click('#n-done'); await kurz(page);
    p.ok('mit Text: Notiz mit Deadline morgen', Object.values((await gespeichert(page)).N.notes).some(x => x && x.x === 'Neu mit Frist' && x.d === '2026-12-10'));
    p.ok('Zeile: Morgen', await page.evaluate(() => [...document.querySelectorAll('#v-routinen .nrow small.dl')].some(s => s.textContent === 'Morgen' && !s.classList.contains('dl-alt') && !s.classList.contains('dl-h'))));
    p.ok('keine Fehler (Deadline)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 3c. Kalender (v237): Hat iOS noch nie gefragt, fragt der Tipp auf die Wochenleiste von Heute; mit der Antwort öffnet sich der Kalender */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: Object.assign(leer(), { E: { kal: 0 } }) });
    await page.evaluate(() => window.TrackHuelle.info({ kalender: 'fehlt' })); await kurz(page);
    await page.click('#v-heute .wk .wd.now'); await kurz(page);
    p.ok('Tipp fragt iOS (terminAn), Kalender noch zu', await page.evaluate(() => window.__post.some(m => m.art === 'terminAn') && !document.querySelector('#csheet').open));
    p.ok('Termine wieder eingeschaltet', (await gespeichert(page)).E.kal !== 0);
    await page.evaluate(() => window.TrackHuelle.termine({ recht: 'an', liste: [] })); await page.waitForTimeout(400);
    p.ok('mit der Erlaubnis öffnet sich der Kalender', await page.evaluate(() => document.querySelector('#csheet').open));
    p.ok('keine Fehler (Kalender)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 4. Einstellungen → Heute: Tage, löschen, neue Pflicht, Sport von selbst */
  {
    const run = { r1: { d: TK, m: 5000, s: 1800 } };
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: Object.assign(leer(), { T: { runs: run } }) });
    await einstSeite(page, 'heute');
    const zeilen = () => page.evaluate(() => [...document.querySelectorAll('#es-pf .pf-e')].map(e => (e.querySelector('.pf-in') ? e.querySelector('.pf-in').value : e.querySelector('.pf-n').firstChild.textContent) + ':' +
      [...e.querySelectorAll('.pf-d')].map(d => d.getAttribute('aria-pressed') === 'true' ? d.textContent : '·').join('')).join(' | '));
    gleich('Liste mit Tagen', await zeilen(page), 'Uni:MoDiMiDoFr·· | Lernen:MoDiMiDoFrSaSo | Promotion:MoDiMiDoFr·· | To-dos:MoDiMiDoFrSaSo');
    await page.click('#es-pf .pf-e[data-id="uni"] .pf-d[data-i="2"]'); await kurz(page);
    gleich('Mi bei Uni aus', (await zeilen(page)).split(' | ')[0], 'Uni:MoDi·DoFr··');
    const g = (await gespeichert(page)).N.pf.l;
    p.ok('beim ersten Ändern wird die ganze Vorgabe gespeichert', g.uni.w === 27 && g.lern && g.prom && g.todo, JSON.stringify(g));
    gleich('Heute ohne Uni (gilt mittwochs nicht mehr)', await linie(page), 'Lernen=0 | Promotion=0');
    for (const i of [0, 1, 3, 4]) { await page.click('#es-pf .pf-e[data-id="prom"] .pf-d[data-i="' + i + '"]'); await kurz(page); }
    gleich('der letzte Tag bleibt an', (await zeilen(page)).split(' | ')[2], 'Promotion:··Mi····');
    await page.click('#es-pf .pf-e[data-id="lern"] .pf-x'); await kurz(page);
    p.ok('Löschen: bleibt als null gespeichert', (await gespeichert(page)).N.pf.l.lern === null && !(await zeilen(page)).includes('Lernen'));
    await page.click('#es-body [data-h="pfneu"]:not([data-v])'); await kurz(page);
    p.ok('neue Pflicht: Fokus im Namen', await page.evaluate(() => document.activeElement.classList.contains('pf-in') && document.activeElement.value === 'Neue Pflicht'));
    await page.keyboard.type('Anki'); await page.keyboard.press('Enter'); await kurz(page);
    p.ok('Name gespeichert', Object.values((await gespeichert(page)).N.pf.l).some(x => x && x.t === 'Anki' && x.w === 127));
    await page.fill('#es-pf .pf-in[value="Anki"], #es-pf .pf-e:last-child .pf-in', ''); await page.click('#es-title'); await kurz(page);
    p.ok('leer gelassen: der Name bleibt', Object.values((await gespeichert(page)).N.pf.l).some(x => x && x.t === 'Anki') && await page.evaluate(() => [...document.querySelectorAll('.pf-in')].some(i => i.value === 'Anki')));
    await page.click('#es-body [data-h="pfneu"][data-v="sport"]'); await kurz(page);
    p.ok('Sport kommt dazu, das Angebot verschwindet', (await zeilen(page)).includes('Sport:') && !(await page.$('#es-body [data-h="pfneu"][data-v="sport"]')));
    p.ok('To-dos wird nicht angeboten, solange es da ist', !(await page.$('#es-body [data-h="pfneu"][data-v="todo"]')));
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await kurz(page);
    gleich('Heute: Promotion, Anki, Sport (Lauf heute = erledigt)', await linie(page), 'Promotion=0 | Anki=0 | Sport=1*');
    await tipp(page, 'sport'); await kurz(page);
    p.ok('Tipp auf Sport öffnet Training', await page.evaluate(() => !document.querySelector('#v-training').hidden));
    p.ok('keine Fehler (Einstellungen)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 5. 320 px, hell: nichts ragt aus der Karte, jede Tippfläche mindestens 44 px hoch */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, breite: 320, hell: true, daten: leer({ notes: NOTIZEN }) });
    const m = await page.evaluate(() => { const k = document.querySelector('.pf').getBoundingClientRect(); return [...document.querySelectorAll('.pf-s')].map(b => { const r = b.getBoundingClientRect(); return { h: r.height, raus: r.right > k.right + 0.5 || r.left < k.left - 0.5 }; }); });
    p.ok('320 px: vier Stücke in der Karte, je ≥ 44 px hoch', m.length === 4 && m.every(x => x.h >= 44 && !x.raus), JSON.stringify(m));
    p.ok('320 px: die Zahl der To-dos bleibt ganz', await page.evaluate(() => { const s = document.querySelector('.pf-s[data-v="todo"] small'); return s.scrollWidth <= s.clientWidth + 0.5 && s.getBoundingClientRect().right <= document.querySelector('.pf-s[data-v="todo"]').getBoundingClientRect().right + 0.5; }));
    p.ok('keine Fehler (320)', !fehler.length, fehler.join());
    await browser.close();
  }

  p.ende();
});
