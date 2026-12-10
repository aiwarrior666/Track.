// Pflichten des Tages (v236): Linie oben auf Heute statt der Termine, abhaken, To-dos aus den fälligen Notizen (Deadline, v237), Sport von selbst, Wochentage, Einstellungen → Heute,
// Eingang aus dem Widget (pflicht, notizWeg) und der Stand fürs Widget (pf, nz mit d, fristen). v237: Deadline im Blatt der Notiz, Kalender fragt beim Tipp auf die Wochenleiste. Die Uhr steht fest: Mittwoch, 9.12.2026, 10:00 (Samstag: 12.12.).
const { oeffnen, text, bereich, gespeichert, einstSeite, pruefer, lauf } = require('./lib');

const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
const MI = new Date(2026, 11, 9, 10, 0), SA = new Date(2026, 11, 12, 10, 0), TK = '2026-12-09';
const leer = (N = {}) => ({ S: { routines: [], running: null }, LY: {}, N: Object.assign({ folders: {}, tasks: {}, notes: {} }, N) });
/* a heute fällig, b seit gestern, c erst morgen, e ohne Deadline: fällig sind a und b */
const NOTIZEN = { a: { x: 'Folien', c: 1, m: 1, d: '2026-12-09' }, b: { x: 'Mail an Prof', c: 2, m: 2, d: '2026-12-08' }, c: { x: 'Kapitel lesen', c: 3, m: 3, d: '2026-12-10' }, e: { x: 'Irgendwann', c: 4, m: 4 } };
/* Was die Leiste Heute zeigt (seit v242 Abschnitte ohne Text, Name und Zählung als data-t und data-ng): Name (mit erledigt/alle, wo gezählt wird), gefüllt (Wert), voll */
const linie = (page, z = 'h') => page.evaluate(z => [...document.querySelectorAll('#v-heute .pf-r[data-z="' + z + '"] .pf-s')].map(b => b.dataset.t + (b.dataset.ng ? ' ' + b.dataset.ng : '') + '=' + b.firstChild.dataset.f + (b.classList.contains('an') ? '*' : '')).join(' | '), z);
const zahl = (page, z = 'h') => text(page, '#v-heute .pf-r[data-z="' + z + '"] .pf-z');
/* Abhaken einer Pflicht: seit v242 im Blatt „Fällig“ (die Leisten öffnen es) */
const tipp = async (page, id) => { await page.click('#v-heute .pf-r[data-z="h"]'); await page.waitForTimeout(60); await page.click('#fasheet [data-fa="pf"][data-id="' + id + '"]'); await page.evaluate(() => document.querySelector('#fasheet').close()); };
const kurz = page => page.waitForTimeout(120);

lauf(async () => {
  const p = pruefer('Pflichten'), gleich = (l, ist, soll) => p.ok(l, ist === soll, 'ist:  ' + ist + '\n            soll: ' + soll);

  /* 1. Ohne Notizen und ohne Lernuhr: die Vorgabe Uni, Promotion von Hand (To-dos fallen weg, nichts zu tun); keine Termine mehr auf Heute */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: leer() });
    gleich('Vorgabe am Mittwoch ohne Notizen', await linie(page), 'Uni=0 | Promotion=0');
    gleich('Stand 0 %', await zahl(page), '0 %');
    p.ok('Pflichten stehen gleich unter der Wochenleiste', await page.evaluate(() => { const v = document.querySelector('#v-heute'); return v.querySelector('.wk').compareDocumentPosition(v.querySelector('.pf')) === Node.DOCUMENT_POSITION_FOLLOWING; }));
    p.ok('keine Termine auf Heute', !(await page.$('#v-heute [data-h="termin"], #v-heute [data-v="termin"]')));
    await tipp(page, 'uni'); await kurz(page);
    gleich('Tipp hakt ab', await linie(page), 'Uni=1* | Promotion=0');
    gleich('Stand gewichtet (Uni Prio 1 dreifach, Promotion Prio 2 doppelt): 3 ÷ 5 = 60 %', await zahl(page), '60 %');
    p.ok('gespeichert am Tag', (await gespeichert(page)).N.pf.d[TK].uni === 1);
    p.ok('Vorgabe bleibt Vorgabe (keine Liste gespeichert)', !(await gespeichert(page)).N.pf.l);
    await page.click('#v-heute .pf-r[data-z="h"]'); await page.waitForTimeout(60);
    p.ok('Blatt „Fällig“: Uni abgehakt (aria-pressed), steht unten', await page.evaluate(() => { const k = document.querySelector('#fasheet [data-fa="pf"][data-id="uni"]'); return k.getAttribute('aria-pressed') === 'true' && !!k.closest('li').nextElementSibling === false; }));
    await page.evaluate(() => document.querySelector('#fasheet').close());
    await tipp(page, 'uni'); await kurz(page);
    gleich('zweiter Tipp nimmt zurück', await linie(page), 'Uni=0 | Promotion=0');
    p.ok('zurückgenommen ist null', (await gespeichert(page)).N.pf.d[TK].uni === null);
    for (const id of ['uni', 'prom']) { await tipp(page, id); await kurz(page); }
    p.ok('alles erledigt: grün mit Haken statt Zahl', await page.evaluate(() => !!document.querySelector('.pf.fertig .pf-z svg')));
    await page.reload(); await page.waitForTimeout(300);
    gleich('nach dem Neuladen noch da', await linie(page), 'Uni=1* | Promotion=1*');
    p.ok('keine Fehler', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 2. Samstag: Seit v238 gelten Uni und Promotion täglich (ohne Aufgabe fallen sie weg); eine gespeicherte Liste aus v236 wird übernommen, Lernen geht in Uni auf */
  {
    const v236 = { uni: { t: 'Uni', w: 31, a: '', o: 0 }, lern: { t: 'Lernen', w: 127, a: '', o: 1 }, prom: { t: 'Promotion', w: 127, a: '', o: 2 }, x: { t: 'Gitarre', w: 127, a: '', o: 3 } };
    const { browser, page, fehler } = await oeffnen({ uhr: SA, daten: leer({ pf: { l: v236 } }) });
    gleich('Samstag mit Liste aus v236: Uni Mo–Fr fehlt, Lernen weg, Promotion und Eigenes da', await linie(page), 'Promotion=0 | Gitarre=0');
    await page.click('#v-heute .pf-r[data-z="h"]'); await page.waitForTimeout(60);
    p.ok('Promotion ohne Lernuhr von Hand (abhakbar im Blatt „Fällig“), Eigenes auch', await page.evaluate(() => ['prom', 'x'].every(id => !!document.querySelector('#fasheet [data-fa="pf"][data-id="' + id + '"]'))));
    p.ok('keine Fehler (Samstag)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 3. To-dos aus den fälligen Notizen, Eingang aus dem Widget, Stand fürs Widget */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: leer({ notes: NOTIZEN }) });
    gleich('zwei fällige von vier Notizen: To-dos 0/2', await linie(page), 'Uni=0 | Promotion=0 | To-dos 0/2=0');
    await page.click('#v-heute .pf-r[data-z="h"]'); await kurz(page);
    gleich('Tipp auf die Leiste Heute: nur heute Fälliges nach Prio: Uni (1), verpasste Notiz (3 → 2), Promotion (2), heute fällige (3); ohne Überschriften', await text(page, '#fa-body .fa-e') + ' # ' + await text(page, '#fa-title') + ' # ' + await text(page, '#fa-body h2'), 'Uni | Mail an Prof gestern | Promotion | Folien heute # Heute fällig # ');   // verpasst rückt eine Prio-Stufe vor (3 → 2)
    await page.evaluate(() => document.querySelector('#fasheet').close()); await kurz(page);
    await page.click('#v-heute .pf-r[data-z="w"]'); await kurz(page);
    gleich('Tipp auf die Leiste Woche: alles bis Sonntag, morgen unter Bis Sonntag', await text(page, '#fa-body .fa-e') + ' # ' + await text(page, '#fa-title') + ' # ' + await text(page, '#fa-body h2'), 'Uni | Mail an Prof gestern | Promotion | Folien heute | Kapitel lesen morgen # Diese Woche # Heute | Bis Sonntag');
    p.ok('keine Zeile „Fällig anzeigen“ mehr', !(await page.$('#v-heute .pf-f')));
    await page.evaluate(() => document.querySelector('#fasheet').close()); await bereich(page, 'routinen'); await kurz(page);
    await page.click('#v-routinen .nrow [data-n="notedone"]'); await page.waitForTimeout(500);
    p.ok('abgehakte Notiz merkt den Tag', (await gespeichert(page)).N.pf.nd.a === TK);
    await bereich(page, 'heute'); await kurz(page);
    gleich('To-dos 1/2', (await linie(page)).split(' | ')[2], 'To-dos 1/2=0.5');
    gleich('Stand gewichtet: (1/2 × 1) ÷ (3 + 2 + 1) = 8 %', await zahl(page), '8 %');
    await page.evaluate(() => window.TrackHuelle.eingang([{ id: 'e0', art: 'notizWeg', nid: 'c', t: Date.now() }]));
    await kurz(page);
    const gc = (await gespeichert(page)).N.pf;
    p.ok('Widget: eine erst morgen fällige Notiz zählt heute nicht, aber für die Woche (Tag und Deadline gemerkt)', (await linie(page)).split(' | ')[2] === 'To-dos 1/2=0.5' && gc.nd.c === TK && gc.nf.c === '2026-12-10', JSON.stringify(gc));
    await page.evaluate(() => window.TrackHuelle.eingang([{ id: 'e1', art: 'notizWeg', nid: 'b', t: Date.now() }, { id: 'e2', art: 'pflicht', pid: 'prom', d: '2026-12-09', an: true },
      { id: 'e3', art: 'pflicht', pid: 'todo', d: '2026-12-09', an: true }, { id: 'e4', art: 'pflicht', pid: 'gibtsnicht', d: '2026-12-09', an: true }]));
    await kurz(page);
    gleich('Widget: überfällige Notiz abgehakt zählt, Promotion abgehakt, To-dos und Unbekanntes nicht von Hand', await linie(page), 'Uni=0 | Promotion=1* | To-dos 2/2=1*');
    await page.waitForTimeout(500);
    const st = await page.evaluate(() => window.__post.filter(m => m.art === 'stand').pop());
    p.ok('Stand trägt pf mit Tag, Schnitt und Liste', st && st.pf && st.pf.d === TK && Math.abs(st.pf.w - 0.5) < 0.002 && st.pf.l.length === 3, JSON.stringify(st && st.pf));
    gleich('Stand: To-dos mit n und g', JSON.stringify(st.pf.l.find(x => x.id === 'todo')), JSON.stringify({ id: 'todo', t: 'To-dos', a: 'todo', w: 127, p: 3, c: 'todo', v: 1, n: 2, g: 2 }));
    gleich('Stand: Notizen mit Deadline (nz) und fristen', JSON.stringify([st.nz, st.fristen]), JSON.stringify([[{ id: 'e', x: 'Irgendwann' }], []]));
    gleich('Stand: von Hand (ohne Lernuhr) mit Art leer, Wochentage und Wert', JSON.stringify(st.pf.l.find(x => x.id === 'prom')), JSON.stringify({ id: 'prom', t: 'Promotion', a: '', w: 127, p: 2, c: 'prom', v: 1 }));
    await page.evaluate(() => { window.TrackHuelle.neu('notizen'); }); await kurz(page);
    await page.evaluate(() => { window.TrackHuelle.neu('heute'); }); await kurz(page);
    p.ok('Tipp aufs Widget (neu/heute) öffnet Heute', await page.evaluate(() => !document.querySelector('#v-heute').hidden));
    p.ok('keine Fehler (Notizen)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 3b. Deadline im Blatt der Notiz (v237): Heute, Morgen, Datum, Ohne; Zeile mit Fähnchen; zählt sofort bei den To-dos */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: leer({ notes: { e: { x: 'Irgendwann', c: 4, m: 4 } } }) });
    gleich('ohne Deadline: keine To-dos', await linie(page), 'Uni=0 | Promotion=0');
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
    gleich('überfällig zählt bei den To-dos', await linie(page), 'Uni=0 | Promotion=0 | To-dos 0/1=0');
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
    gleich('Liste mit Tagen', await zeilen(page), 'Uni:MoDiMiDoFrSaSo | Promotion:MoDiMiDoFrSaSo | To-dos:MoDiMiDoFrSaSo');
    await page.click('#es-pf .pf-e[data-id="uni"] .pf-d[data-i="2"]'); await kurz(page);
    gleich('Mi bei Uni aus', (await zeilen(page)).split(' | ')[0], 'Uni:MoDi·DoFrSaSo');
    const g = (await gespeichert(page)).N.pf.l;
    p.ok('beim ersten Ändern wird die ganze Vorgabe gespeichert', g.uni.w === 123 && g.uni.a === 'uni' && g.prom && g.todo, JSON.stringify(g));
    gleich('Heute ohne Uni (gilt mittwochs nicht mehr)', await linie(page), 'Promotion=0');
    for (const i of [0, 1, 3, 4, 5, 6]) { await page.click('#es-pf .pf-e[data-id="prom"] .pf-d[data-i="' + i + '"]'); await kurz(page); }
    gleich('der letzte Tag bleibt an', (await zeilen(page)).split(' | ')[1], 'Promotion:··Mi····');
    await page.click('#es-pf .pf-e[data-id="uni"] .pf-x'); await kurz(page);
    p.ok('Löschen: bleibt als null gespeichert', (await gespeichert(page)).N.pf.l.uni === null && !(await zeilen(page)).includes('Uni:'));
    p.ok('gelöschte Uni wird wieder angeboten', !!(await page.$('#es-body [data-h="pfneu"][data-v="uni"]')));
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
    await page.click('#v-heute .pf-r[data-z="h"]'); await kurz(page);
    p.ok('„Fällig“: erledigter Sport steht nicht da, Promotion und Anki zum Abhaken', await page.evaluate(() => !document.querySelector('#fasheet [data-fa="sport"]') && ['prom'].every(id => document.querySelector('#fasheet [data-fa="pf"][data-id="' + id + '"]')) && [...document.querySelectorAll('#fasheet .fa-x span')].some(e => e.textContent === 'Anki')));
    await page.evaluate(() => document.querySelector('#fasheet').close());
    p.ok('keine Fehler (Einstellungen)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 5. 320 px, hell: nichts ragt aus der Karte, jede Tippfläche mindestens 44 px hoch */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, breite: 320, hell: true, daten: leer({ notes: NOTIZEN }) });
    const m = await page.evaluate(() => { const k = document.querySelector('.pf').getBoundingClientRect(), drin = r => r.right <= k.right + 0.5 && r.left >= k.left - 0.5;
      return { reihen: [...document.querySelectorAll('.pf-r')].map(b => b.getBoundingClientRect()).map(r => ({ h: Math.round(r.height), drin: drin(r) })), stuecke: [...document.querySelectorAll('.pf-s')].every(b => drin(b.getBoundingClientRect())),
        legende: [...document.querySelectorAll('.pf-leg span')].every(b => drin(b.getBoundingClientRect())) }; });
    p.ok('320 px: Leisten Heute und Woche in der Karte, je ≥ 44 px hoch; Abschnitte und Legende drin', m.reihen.length === 2 && m.reihen.every(x => x.h >= 44 && x.drin) && m.stuecke && m.legende, JSON.stringify(m));
    p.ok('keine Fehler (320)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 6. Lernuhr (v238): Plan vom Server über die iPhone-App, Uni = alle Fächer außer dr plus Uni-Notizen, Promotion = dr plus Promotion-Notizen */
  {
    const plan = (tag, auf) => ({ verbunden: true, status: 200, doc: { name: 'lernuhr-heute', geaendert: 1, inhalt: { tag, stand: 1, aufgaben: auf } } });
    const AUF = [{ fach: null, fertig: true, text: 'Anki' }, { fach: 'bio', fertig: false, text: 'Kreuzen' }, { fach: 'dr', fertig: true, text: 'Suchen' }];
    const notes = { u1: { x: 'Folien Prothetik', c: 1, m: 1, d: TK, k: 'uni' }, p1: { x: 'Mail Betreuerin', c: 2, m: 2, d: '2026-12-10', k: 'prom' }, t1: { x: 'Fahrrad', c: 3, m: 3, d: TK } };
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: leer({ notes }) });
    gleich('ohne Lernuhr: Uni zählt nur die fällige Uni-Notiz, Promotion von Hand', await linie(page), 'Uni 0/1=0 | Promotion=0 | To-dos 0/1=0');
    await page.evaluate(p => window.TrackHuelle.lernplan(p), plan(TK, AUF)); await kurz(page);
    gleich('mit Lernuhr: Uni 1/3 (Anki, Kreuzen, Notiz), Promotion 1/1', await linie(page), 'Uni 1/3=0.3333333333333333 | Promotion 1/1=1* | To-dos 0/1=0');
    await bereich(page, 'routinen'); await kurz(page);
    p.ok('Zeile zeigt die Zuordnung', await page.evaluate(() => [...document.querySelectorAll('#v-routinen .nrow small.nk')].map(s => s.textContent).join() === 'Uni,Promotion'));
    await page.click('#v-routinen [data-n="notedone"][data-id="u1"]'); await page.waitForTimeout(500);
    const g = await gespeichert(page);
    p.ok('abgehakte Uni-Notiz: Tag und Art gemerkt', g.N.pf.nd.u1 === TK && g.N.pf.nk.u1 === 'uni', JSON.stringify(g.N.pf));
    await bereich(page, 'heute'); await kurz(page);
    gleich('Uni 2/3, To-dos unberührt', await linie(page), 'Uni 2/3=0.6666666666666666 | Promotion 1/1=1* | To-dos 0/1=0');
    await page.waitForTimeout(500);
    const st = await page.evaluate(() => window.__post.filter(m => m.art === 'stand').pop());
    gleich('Stand: Uni mit Art, n und g', JSON.stringify(st.pf.l.find(x => x.id === 'uni')), JSON.stringify({ id: 'uni', t: 'Uni', a: 'uni', w: 127, p: 1, c: 'uni', v: 0.667, n: 2, g: 3 }));
    p.ok('Stand: Notiz mit k, fristen nur To-dos', JSON.stringify(st.fristen) === JSON.stringify([TK]) && st.nz.some(n => n.k === 'prom'), JSON.stringify([st.fristen, st.nz]));
    await page.click('#v-heute .pf-r[data-z="h"]'); await kurz(page);
    p.ok('„Fällig“: Uni füllt sich selbst (kein Kreis für Uni), Kreuzen aus der Lernuhr ohne Kreis', await page.evaluate(() => !document.querySelector('#fasheet [data-fa="pf"][data-id="uni"]') && [...document.querySelectorAll('#fasheet .fa-e')].some(e => e.textContent.includes('Kreuzen') && e.querySelector('.fa-k.leer'))));
    await page.evaluate(() => document.querySelector('#fasheet').close());
    await page.evaluate(p => window.TrackHuelle.lernplan(p), plan(TK, [{ fach: 'ebm', fertig: false }])); await bereich(page, 'heute'); await kurz(page);
    gleich('Plan ohne Doktorarbeit: Promotion fällt weg', await linie(page), 'Uni 1/2=0.5 | To-dos 0/1=0');
    await page.reload(); await page.waitForTimeout(400);
    gleich('nach dem Neuladen: Plan gemerkt', await linie(page), 'Uni 1/2=0.5 | To-dos 0/1=0');
    await page.evaluate(p => window.TrackHuelle.lernplan(p), plan(TK, [])); await kurz(page);
    gleich('leerer Plan von heute (Tag ohne Plan in der Lernuhr): von Hand', await linie(page), 'Uni 1/1=1* | Promotion=0 | To-dos 0/1=0');
    await page.evaluate(p => window.TrackHuelle.lernplan(p), plan('2026-12-08', AUF)); await kurz(page);
    gleich('Plan von gestern zählt nicht: Uni aus der Notiz, Promotion von Hand', await linie(page), 'Uni 1/1=1* | Promotion=0 | To-dos 0/1=0');
    await page.evaluate(() => window.TrackHuelle.lernplan({ verbunden: true, status: 0 })); await kurz(page);
    p.ok('Server nicht erreicht: der letzte Plan bleibt', await page.evaluate(() => JSON.parse(localStorage.getItem('takt.lernplan')).doc.tag === '2026-12-08'));
    await page.evaluate(() => window.TrackHuelle.lernplan({ verbunden: true, status: 401 })); await kurz(page);
    /* Einstellungen: Zustand, Trennen; ohne Verbindung Schlüssel einfügen und verbinden */
    await einstSeite(page, 'heute');
    gleich('Zustand bei falschem Schlüssel', await text(page, '#es-lps'), 'Schlüssel falsch');
    await page.click('#es-body [data-h="lpaus"]'); await kurz(page);
    p.ok('Trennen schickt einen leeren Schlüssel', await page.evaluate(() => window.__post.some(m => m.art === 'serverSchluessel' && m.s === '')));
    await page.evaluate(() => window.TrackHuelle.lernplan({ verbunden: false })); await kurz(page);
    await page.fill('#es-lpk', 'kurz'); await page.click('#es-body [data-h="lpan"]'); await kurz(page);
    p.ok('zu kurzer Schlüssel geht nicht hinaus', await page.evaluate(() => !window.__post.some(m => m.art === 'serverSchluessel' && m.s)));
    await page.fill('#es-lpk', 'x'.repeat(30)); await page.press('#es-lpk', 'Enter'); await kurz(page);
    p.ok('Schlüssel geht an die iPhone-App, das Feld ist leer', await page.evaluate(() => window.__post.some(m => m.art === 'serverSchluessel' && m.s === 'x'.repeat(30)) && document.querySelector('#es-lpk').value === ''));
    p.ok('der Schlüssel liegt nirgends in der Web-App', await page.evaluate(() => !JSON.stringify(localStorage).includes('xxxxxxxxxxxxxxxxxxxxxxxx')));
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await kurz(page);
    /* Blatt der Notiz: Uni oder Promotion zuordnen */
    await bereich(page, 'routinen'); await page.click('#v-routinen [data-n="note"][data-id="t1"]'); await kurz(page);
    const kchips = () => page.evaluate(() => [...document.querySelectorAll('#n-k .chip')].map(c => c.textContent + (c.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' '));
    gleich('Blatt: Uni und Promotion zur Wahl', await kchips(), 'Uni Promotion');
    await page.click('#n-k [data-nk="prom"]'); await kurz(page);
    p.ok('Promotion zugeordnet und gespeichert', (await kchips()) === 'Uni Promotion*' && (await gespeichert(page)).N.notes.t1.k === 'prom');
    await page.click('#n-k .chip[aria-pressed="true"]'); await kurz(page);
    p.ok('zweiter Tipp nimmt die Zuordnung weg', (await kchips()) === 'Uni Promotion' && !(await gespeichert(page)).N.notes.t1.k);
    await page.click('#n-k [data-nk="prom"]'); await page.click('#n-done'); await kurz(page);
    /* Pflicht Promotion gelöscht: die Notiz zählt bei den To-dos, im Blatt bleibt ihr Chip zum Wegnehmen; ohne Uni und Promotion keine Reihe */
    await einstSeite(page, 'heute');
    await page.click('#es-pf .pf-e[data-id="prom"] .pf-x'); await kurz(page);
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await bereich(page, 'heute'); await kurz(page);
    gleich('Notiz der gelöschten Promotion zählt bei den To-dos', (await linie(page)).split(' | ').pop(), 'To-dos 0/1=0');
    await bereich(page, 'routinen'); await page.click('#v-routinen [data-n="note"][data-id="t1"]'); await kurz(page);
    gleich('Blatt: Chip der gelöschten Pflicht bleibt', await kchips(), 'Uni Promotion*');
    await page.click('#n-done'); await kurz(page);
    await einstSeite(page, 'heute'); await page.click('#es-pf .pf-e[data-id="uni"] .pf-x'); await kurz(page);
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await bereich(page, 'routinen');
    await page.click('#v-routinen [data-n="newnote"]'); await kurz(page);
    p.ok('ohne Uni und Promotion: keine Reihe im Blatt', await page.evaluate(() => { const k = document.querySelector('#n-k'); return k.hidden && getComputedStyle(k).display === 'none'; }));
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await kurz(page);
    /* Eingang aus dem Widget: Uni von Hand abhaken geht nur ohne Lernuhr (sonst zählt die Lernuhr) */
    await page.evaluate(() => window.TrackHuelle.eingang([{ id: 'w1', art: 'pflicht', pid: 'prom', d: '2026-12-09', an: true }])); await kurz(page);
    p.ok('Widget: Promotion (gelöscht) nicht mehr abhakbar', !((await gespeichert(page)).N.pf.d[TK] || {}).prom);
    p.ok('keine Fehler (Lernuhr)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 7. Woche, Prio und „Fällig“ (v242). Mittwoch 9.12.; Woche Mo 7. bis So 13.
     Pflichten: Uni (Prio 1, täglich), Sport (Prio 2, Mo Mi Fr), Promotion (Prio 2, täglich), To-dos (Prio 3). Lernuhr gemerkt: Mo Uni 3/4 Prom 1/2, Di Uni 2/3 Prom 0/1; heute: Uni 2/3 (bio erledigt, bio offen, ebm erledigt), Prom 0/1.
     Notizen: a Uni seit Mo (offen), b Promotion heute, c heute ohne Bereich, d Uni Do, e Promotion Fr, f So mit Prio 1 von ihm, g ohne Deadline. Erledigt diese Woche: x1 Uni (Di, Deadline Di), x2 To-do (heute, Deadline heute).
     Sport: Gym am Mo. Erwartet heute: Uni (2 + 0) / (3 + 0 + 1) = 0,5; Sport 0; Promotion 0/(1 + 1) = 0; To-dos 1/2; gewichtet (1,5 + 0 + 0 + 0,5) ÷ 8 = 25 %.
     Woche: Uni Lernuhr 3+2+2 von 4+3+3, Notizen x1 erledigt, a und d offen → 8/13; Sport 1 von 3 Tagen; Promotion 1+0+0 von 2+1+1, Notizen b und e offen → 1/6; To-dos x2 erledigt, c und f offen → 1/3.
     Gewichtet: (3 × 8/13 + 2 × 1/3 + 2 × 1/6 + 1 × 1/3) ÷ 8 = 40 %. */
  {
    const TKN = { a: { x: 'Übungsblatt 7', c: 1, m: 1, d: '2026-12-07', k: 'uni' }, b: { x: 'Mail an Betreuer', c: 2, m: 2, d: TK, k: 'prom' }, c: { x: 'Rechnung', c: 3, m: 3, d: TK },
      d: { x: 'Folien Seminar', c: 4, m: 4, d: '2026-12-10', k: 'uni' }, e: { x: 'Fragebogen', c: 5, m: 5, d: '2026-12-11', k: 'prom' }, f: { x: 'Steuer', c: 6, m: 6, d: '2026-12-13', p: 1 }, g: { x: 'Irgendwann', c: 7, m: 7 } };
    const PF = { l: { uni: { t: 'Uni', w: 127, a: 'uni', o: 0 }, sport: { t: 'Sport', w: 1 | 4 | 16, a: 'sport', o: 1 }, prom: { t: 'Promotion', w: 127, a: 'prom', o: 2 }, todo: { t: 'To-dos', w: 127, a: 'todo', o: 3 } },
      d: {}, nd: { x1: '2026-12-08', x2: TK }, nk: { x1: 'uni' }, nf: { x1: '2026-12-08', x2: TK }, lu: { '2026-12-07': [3, 4, 1, 2], '2026-12-08': [2, 3, 0, 1], '2026-12-01': [9, 9, 9, 9] }, wo: { '2026-11-30': { w: 1, b: '2026-12-03', l: [] } } };
    const daten = Object.assign(leer({ notes: TKN, pf: PF }), { K: { ex: { a: { n: 'Rudern' } }, log: { '2026-12-07': { a: [[40, 10]] } }, meta: {}, plans: {} } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten });
    await page.evaluate(() => window.TrackHuelle.lernplan({ verbunden: true, status: 200, doc: { name: 'lernuhr-heute', geaendert: 1, inhalt: { tag: '2026-12-09', stand: 1,
      aufgaben: [{ fach: 'bio', fertig: true, text: 'Kapitel 2' }, { fach: 'bio', fertig: false, text: 'Kapitel 3' }, { fach: 'ebm', fertig: true, text: 'Quiz' }, { fach: 'dr', fertig: false, text: 'Methodenteil' }] } } })); await kurz(page);
    gleich('Heute: Abschnitte in seiner Reihenfolge', await linie(page), 'Uni 2/4=0.5 | Sport=0 | Promotion 0/2=0 | To-dos 1/2=0.5');
    gleich('Heute gewichtet: 25 %', await zahl(page), '25 %');
    gleich('Woche: eine Leiste ohne Abschnitte', (await linie(page, 'w')).replace(/=[\d.]+/, '=x'), 'Woche=x');
    gleich('Woche gewichtet: 40 %', await zahl(page, 'w'), '40 %');
    const wo = () => page.evaluate(() => JSON.parse(localStorage.getItem('takt.v1')).N.pf.wo);
    gleich('Verlauf diese Woche: je Pflicht gemerkt', JSON.stringify((await wo())['2026-12-07']), JSON.stringify({ w: 0.397, b: TK, l: [{ id: 'uni', t: 'Uni', p: 1, v: 0.615 }, { id: 'sport', t: 'Sport', p: 2, v: 0.333 }, { id: 'prom', t: 'Promotion', p: 2, v: 0.167 }, { id: 'todo', t: 'To-dos', p: 3, v: 0.333 }] }));
    p.ok('Verlauf: Vorwoche (gemerkt am Do) nach ihrem Ende einmal neu gerechnet, mit Lernuhr vom 1.12.', ((await wo())['2026-11-30'] || {}).b === TK && (await wo())['2026-11-30'].l[0].v === 1, JSON.stringify((await wo())['2026-11-30']));
    p.ok('Breite nach Prio: Uni 3, Sport und Promotion 2, To-dos 1', await page.evaluate(() => [...document.querySelectorAll('.pf-r[data-z="h"] .pf-s')].map(s => s.style.flexGrow).join() === '3,2,2,1'));
    gleich('Legende mit den Bereichen', await text(page, '.pf-leg span'), 'Uni | Sport | Promotion | To-dos');
    p.ok('Lernuhr von heute für die Woche gemerkt, Alte (über 14 Tage) fällt weg', await page.evaluate(() => { const lu = JSON.parse(localStorage.getItem('takt.v1')).N.pf.lu; return JSON.stringify(lu['2026-12-09']) === '[2,3,0,1]'; }));
    /* Fällig: Heute nach wirksamer Prio (verpasst eine Stufe höher), dann Deadline; Diese Woche nach Prio, dann Deadline */
    await page.click('#v-heute .pf-r[data-z="w"]'); await kurz(page);
    gleich('Fällig (Woche): Überschriften', await text(page, '#fa-body h2'), 'Heute | Bis Sonntag');
    gleich('Fällig heute', await text(page, '#fasheet .fa-l:first-of-type .fa-x span'), 'Übungsblatt 7 | Kapitel 3 | Sport | Mail an Betreuer | Methodenteil | Rechnung');
    gleich('Fällig heute: Deadline rechts (verpasst rot)', await page.evaluate(() => [...document.querySelectorAll('#fasheet .fa-w')].slice(0, 6).map(w => w.textContent + (w.classList.contains('rot') ? '!' : '')).join(',')), 'seit Mo!,,,heute,,heute');
    gleich('Fällig diese Woche: Prio 1 (Uni Do, seine Prio 1 So nach Deadline), dann Promotion (2)', await page.evaluate(() => [...document.querySelectorAll('#fa-body ul')[1].querySelectorAll('.fa-x span')].map(e => e.textContent).join(' | ')), 'Folien Seminar | Steuer | Fragebogen');
    gleich('Unterzeile: Bereich, Lernuhr, eigene Prio', await page.evaluate(() => [...document.querySelectorAll('#fasheet .fa-x small')].map(e => e.textContent).join(' | ')), 'Uni | Uni · To-do-Tracker | Gym oder Lauf | Promotion | Promotion · To-do-Tracker | Uni | Prio 1 | Promotion');
    /* Abhaken im Blatt: weg wie im Planer, zählt; eine erst am Sonntag fällige zählt nur für die Woche */
    await page.click('#fasheet [data-fa="note"][data-id="c"]'); await page.waitForTimeout(500);
    await page.click('#fasheet [data-fa="note"][data-id="f"]'); await page.waitForTimeout(500);
    const g = (await gespeichert(page)).N;
    p.ok('abgehakt: Notizen weg, Tag und Deadline gemerkt', !g.notes.c && !g.notes.f && g.pf.nd.c === TK && g.pf.nf.f === '2026-12-13', JSON.stringify(g.pf));
    p.ok('Blatt zeigt sie nicht mehr', !(await text(page, '#fasheet .fa-x span')).includes('Rechnung') && !(await text(page, '#fasheet .fa-x span')).includes('Steuer'));
    await page.evaluate(() => document.querySelector('#fasheet').close()); await kurz(page);
    gleich('Heute: To-dos 2/2 (die Sonntags-Notiz zählt heute nicht)', (await linie(page)).split(' | ')[3], 'To-dos 2/2=1*');
    p.ok('Verlauf zieht nach: To-dos der Woche 3/3', (await wo())['2026-12-07'].l[3].v === 1);
    /* Prio im Blatt der Notiz: nur mit Deadline; vorgewählt nach Bereich, andere Wahl gespeichert, Bereich wieder gewählt löscht sie */
    await bereich(page, 'routinen'); await page.click('#v-routinen [data-n="note"][data-id="g"]'); await kurz(page);
    const pchips = () => page.evaluate(() => { const e = document.querySelector('#n-p'); return e.hidden ? '(keine)' : [...e.querySelectorAll('.chip')].map(c => c.textContent + (c.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' '); });
    gleich('ohne Deadline keine Prio', await pchips(), '(keine)');
    await page.click('#n-dl [data-dl="2026-12-10"]'); await kurz(page);
    gleich('mit Deadline: Prio 3 vorgewählt (kein Bereich)', await pchips(), '1 2 3*');
    await page.click('#n-k [data-nk="uni"]'); await kurz(page);
    gleich('Uni zugeordnet: Prio 1 vorgewählt', await pchips(), '1* 2 3');
    p.ok('nichts eigenes gespeichert', !(await gespeichert(page)).N.notes.g.p);
    await page.click('#n-p [data-np="2"]'); await kurz(page);
    p.ok('Prio 2 gewählt: gespeichert', (await pchips()) === '1 2* 3' && (await gespeichert(page)).N.notes.g.p === 2);
    await page.click('#n-p [data-np="1"]'); await kurz(page);
    p.ok('Prio des Bereichs wieder gewählt: eigene gelöscht', (await pchips()) === '1* 2 3' && !(await gespeichert(page)).N.notes.g.p);
    await page.click('#n-p [data-np="3"]'); await page.click('#n-done'); await kurz(page);
    p.ok('gespeichert mit p 3', (await gespeichert(page)).N.notes.g.p === 3);
    /* Server: Woche und Prio in track-heute */
    await page.evaluate(() => window.TrackHuelle.info({ app: '3.8', server: { t: 0, s: 0 } }));
    await page.evaluate(() => window.TrackHuelle.hochladen()); await kurz(page);
    const doc = await page.evaluate(() => { const m = window.__post.filter(x => x.art === 'server').pop(); return m ? JSON.parse(m.docs['track-heute']) : null; });
    p.ok('track-heute: Prio je Teil, Woche mit Prozent', doc && doc.pflichten.teile[0].prio === 1 && doc.pflichten.woche.erledigt_prozent > 0 && doc.pflichten.woche.teile.length === 4, JSON.stringify(doc && doc.pflichten));
    p.ok('track-heute: Notiz mit Deadline trägt Prio', doc && doc.notizen.liste.find(n => n.text === 'Irgendwann').prio === 3, JSON.stringify(doc && doc.notizen));
    p.ok('keine Fehler (Woche und Prio)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 8. Verlauf je Woche (v242): abgeschlossene Vorwoche bleibt, wie sie war; Ungültiges fällt beim Laden weg */
  {
    const PF = { l: { todo: { t: 'To-dos', w: 127, a: 'todo', o: 0 } }, d: {}, nd: {}, nk: {}, nf: {}, lu: {},
      wo: { '2026-11-30': { w: 0.5, b: '2026-12-07', l: [{ id: 'todo', t: 'To-dos', p: 3, v: 0.5 }] }, '2026-11-23': { w: 0.9, b: '2026-11-30', l: [] },
        '2026-12-01': { w: 1, b: TK, l: [] }, '2026-11-16': { w: 2, b: TK, l: [] }, '2026-11-09': { w: 1, l: [] }, '2026-11-02': { w: 1, b: TK, l: [{ id: 'x', p: 5, v: 1 }, { id: 'y', t: 'Y', p: 1, v: 1 }] } } };
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: leer({ notes: { a: { x: 'Rechnung', c: 1, m: 1, d: TK } }, pf: PF }) });
    const wo = await page.evaluate(() => JSON.parse(localStorage.getItem('takt.v1')).N.pf.wo);
    gleich('abgeschlossene Vorwoche unverändert', JSON.stringify(wo['2026-11-30']), JSON.stringify({ w: 0.5, b: '2026-12-07', l: [{ id: 'todo', t: 'To-dos', p: 3, v: 0.5 }] }));
    gleich('alte Woche bleibt', JSON.stringify(wo['2026-11-23']), JSON.stringify({ w: 0.9, b: '2026-11-30', l: [] }));
    gleich('ungültig weg (kein Montag, über 1, ohne Tag), falsche Prio weg', Object.keys(wo).filter(k => wo[k]).sort().join() + ' # ' + JSON.stringify(wo['2026-11-02'].l), '2026-11-02,2026-11-23,2026-11-30,2026-12-07 # [{"id":"y","t":"Y","p":1,"v":1}]');
    gleich('diese Woche: To-do offen', JSON.stringify(wo['2026-12-07']), JSON.stringify({ w: 0, b: TK, l: [{ id: 'todo', t: 'To-dos', p: 3, v: 0 }] }));
    p.ok('keine Fehler (Verlauf)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 9. Statistik der Wochen (v242) in Heute → Woche und Monat. Laufende Woche (7.12.) live: Uni von Hand nicht abgehakt (0), To-dos ohne fällige Notiz fallen weg.
     November: Mo 2., 9., 16., 23., 30.; Oktober nur Mo 26. (3.11. ist kein Montag des Oktobers). „alt“ ist eine gelöschte Pflicht und steht zuletzt. */
  {
    const e = (w, l) => ({ w, b: '2026-12-08', l: l.map(([id, t, v]) => ({ id, t, p: id === 'uni' ? 1 : 3, v })) });
    const PF = { l: { uni: { t: 'Uni', w: 127, a: 'uni', o: 0 }, todo: { t: 'To-dos', w: 127, a: 'todo', o: 1 } }, d: {}, nd: {}, nk: {}, nf: {}, lu: {},
      wo: { '2026-10-26': e(0.3, [['uni', 'Uni', 0.3]]), '2026-11-02': e(0.7, [['uni', 'Uni', 0.7], ['todo', 'To-dos', 0.7]]), '2026-11-09': e(0.4, [['uni', 'Uni', 0.4], ['alt', 'Alt', 0.5]]),
        '2026-11-16': e(0.6, [['uni', 'Uni', 0.8], ['todo', 'To-dos', 0.2]]), '2026-11-23': e(0.5, [['uni', 'Uni', 0.6], ['todo', 'To-dos', 0.3]]), '2026-11-30': e(0.8, [['uni', 'Uni', 1], ['todo', 'To-dos', 0.6]]) } };
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: leer({ pf: PF }) });
    const stat = () => page.evaluate(() => [...document.querySelectorAll('#v-heute .pf-stat .pf-r')].map(r => r.querySelector('.pf-t').textContent + ' ' + (r.classList.contains('fertig') ? '✓' : '') +
      r.querySelector('.pf-z').textContent.replace(/\s+/g, '') + (r.querySelector('.pf-z.down') ? '!' : '')).join(' | '));
    await page.click('[data-h="mode"][data-v="week"]'); await kurz(page);
    gleich('Woche läuft: ohne Vergleich, nur Uni', await stat(), 'Gesamt 0% | Uni 0%');
    await page.click('#v-heute .mnav [data-m="prev"]'); await kurz(page);
    gleich('Vorwoche: +30 Punkte, Uni voll, To-dos schwächste', await stat(), 'Gesamt 80%+30 | Uni ✓100% | To-dos 60%!');
    await page.click('[data-h="mode"][data-v="month"]'); await kurz(page);
    gleich('Dezember: nur die laufende Woche, allein ohne Vergleich', await stat() + ' # ' + await text(page, '#v-heute h2.sec small'), 'Gesamt 0% | Uni 0% # ');
    await page.click('#v-heute .mnav [data-m="prev"]'); await kurz(page);
    gleich('November: Ø aus 5 Wochen, gegen Oktober, Gelöschtes zuletzt, schwächste rot', await stat() + ' # ' + await text(page, '#v-heute h2.sec small'), 'Gesamt 60%+30 | Uni 70% | To-dos 45%! | Alt 50% # Ø aus 5 Wochen');
    p.ok('keine Fehler (Statistik)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 10. Kraft je kg (v242): Bank gleich stark (Einheiten 1.11., 20.11., 8.12. mit 100 × 5), Gewicht im Fenster bis 2.12. 80 kg (5.11.), bis 9.12. 78 kg (5.12.): +2,6 %.
     Dips (eigener Körper) ändern sich, zählen aber nicht. Woche: 9.12. gegen 2.12.; Monat und Kachel im Gym: 9.12. gegen 9.11. (Fenster ab 11.10.: Einheit 1.11., 80 kg). */
  {
    const daten = Object.assign(leer(), { W: { goal: null, goalFrom: null, entries: { '2026-11-05': 80, '2026-12-05': 78 } }, E: { kz: ['p', 'kjk'] },
      K: { ex: { b: { n: 'Bank' }, d: { n: 'Dips', bw: true } }, log: { '2026-11-01': { b: [[100, 5]] }, '2026-11-20': { b: [[100, 5]], d: [[0, 8]] }, '2026-12-08': { b: [[100, 5]], d: [[10, 10]] } }, meta: {}, plans: {} } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten });
    const zeile = () => page.evaluate(() => { const k = [...document.querySelectorAll('#v-heute .kv')].find(r => r.textContent.indexOf('Kraft je kg') >= 0); return k ? k.querySelector('b').textContent + ' # ' + k.querySelector('.delta').textContent : '(keine)'; });
    await page.click('[data-h="mode"][data-v="week"]'); await kurz(page);
    gleich('Woche: Kraft je kg', await zeile(), '+2,6 % # Kraft gleich · Gewicht −2,5 %');
    await page.click('[data-h="mode"][data-v="month"]'); await kurz(page);
    gleich('Monat: Kraft je kg', await zeile(), '+2,6 % # Kraft gleich · Gewicht −2,5 %');
    await bereich(page, 'training'); await kurz(page);
    gleich('Gym: Kachel „Kraft je kg“', await page.evaluate(() => { const f = [...document.querySelectorAll('#v-training .fig')].find(x => x.textContent.indexOf('Kraft je kg') >= 0); return f ? f.querySelector('b').textContent : '(keine)'; }), '+2,6 %');
    p.ok('Erklärung nennt eine Übung (ohne Dips)', /über 1 Übung/.test(await page.evaluate(() => document.querySelector('#info-k-kjk').textContent)));
    p.ok('keine Fehler (Kraft je kg)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 11. Wochenplan (v251, sein Wort 9.12.: „Sport nicht an allen 7 Tagen, wir planen sonntags für die nächste Woche“): track-plan trägt woche.tage, Sport gilt in der Woche nur an den Tagen,
     die Woche zählt Tage mit Sport von den geplanten. Mo Lauf, Mi Gym; Sport sonst täglich */
  {
    const PF = { l: { uni: { t: 'Uni', w: 127, a: 'uni', o: 0 }, sport: { t: 'Sport', w: 127, a: 'sport', o: 1 } } };
    const d = Object.assign(leer({ pf: PF }), { K: { ex: { b: { n: 'Bank' } }, log: { [TK]: { b: [[80, 8]] } } }, T: { runs: { r1: { d: '2026-12-07', m: 5000, s: 1500 } }, hk: {}, vo: {}, kp: {} } });
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: d });
    const woSport = async () => (await zahl(page, 'w')).replace(/\s/g, '');   // Uni von Hand, nicht abgehakt (0): Woche = Sport × 2 ÷ 5
    gleich('ohne Plan: Sport 2 von 7 Tagen (2/7 × 2 ÷ 5 = 11 %)', await woSport(), '11%');
    const plan = woche => page.evaluate(w => window.TrackHuelle.plan({ verbunden: true, status: 200, doc: { name: 'track-plan', geaendert: 1, inhalt: { tag: '2026-12-09', aufgaben: [], woche: w } } }), woche);
    await plan({ montag: '2026-12-07', tage: { sport: ['Mo', 'Mittwoch', 'fr', 'Sa'] } }); await kurz(page);
    gleich('gespeichert je Woche als Tage-Bits', JSON.stringify((await gespeichert(page)).N.pf.ww), JSON.stringify({ '2026-12-07': { sport: 1 | 4 | 16 | 32 } }));
    gleich('Woche: Sport 2 von 4 geplanten Tagen (1/2 × 2 ÷ 5 = 20 %)', await woSport(), '20%');
    await plan({ montag: '2026-11-30', tage: { sport: ['Mo'] } }); await kurz(page);
    p.ok('eine vergangene Woche nimmt die App nicht an', !(await gespeichert(page)).N.pf.ww['2026-11-30']);
    const vorher = JSON.stringify((await gespeichert(page)).N.pf.ww);
    await plan({ montag: '2026-12-07', tage: { sport: 'Mo, Mi' } }); await plan({ montag: '2026-12-07', tage: { sport: ['xy', '3'] } }); await plan({ montag: '2026-12-07', tage: { '': ['Mo'] } }); await plan({ montag: '2027-01-04', tage: { sport: ['Mo'] } }); await kurz(page);
    gleich('Prüfung 10.12.: Text statt Liste, nur Unbekanntes, leerer Name, mehr als zwei Wochen voraus ändern nichts', JSON.stringify((await gespeichert(page)).N.pf.ww), vorher);
    await page.waitForTimeout(400);   // hSoon schickt den Stand nach 300 ms
    p.ok('Widget: Sport gilt nach dem Plan von morgen (Do in derselben Woche: Mo, Mi, Fr, Sa)', await page.evaluate(() => { const s = window.__post.filter(o => o.art === 'stand' && o.pf).pop(); return !!s && s.pf.l.find(x => x.id === 'sport').w === 53 && s.pf.l.find(x => x.id === 'uni').w === 127; }));
    await plan({ montag: '2026-12-14', tage: { Sport: ['Di', 'Do'] } }); await kurz(page);
    await page.evaluate(() => window.TrackHuelle.lernplan({ verbunden: true, status: 404 }));
    await page.evaluate(() => window.TrackHuelle.info({ app: '3.8', server: { t: 0, s: 0 } }));
    await page.evaluate(() => window.TrackHuelle.lernplan({ verbunden: true, status: 404 }));
    await page.evaluate(() => window.TrackHuelle.hochladen()); await kurz(page);
    const h = await page.evaluate(() => JSON.parse(window.__post.filter(x => x.art === 'server').pop().docs['track-heute']));
    gleich('Server: Sport der Woche 50 %', JSON.stringify(h.pflichten.woche.teile.find(q => q.name === 'Sport')), JSON.stringify({ name: 'Sport', prio: 2, prozent: 50 }));
    gleich('Server: Plan dieser und der nächsten Woche', JSON.stringify([h.pflichten.woche.plan, h.pflichten.woche.plan_naechste_woche]), JSON.stringify([{ Sport: 'Mo, Mi, Fr, Sa' }, { Sport: 'Di, Do' }]));
    await einstSeite(page, 'heute');
    gleich('Einstellungen: Hinweis auf den Plan dieser Woche', await text(page, '#es-body .pf-plan'), 'Diese Woche nach Plan: Mo, Mi, Fr, Sa');
    await plan({ montag: '2026-12-07', tage: { sport: [] } }); await kurz(page);
    gleich('leere Liste nimmt den Plan zurück: wieder 2 von 7', await woSport(), '11%');
    p.ok('keine Fehler', !fehler.length, fehler.join('\n'));
    await browser.close();
  }

  p.ende();
});
