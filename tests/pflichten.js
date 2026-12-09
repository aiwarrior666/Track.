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

  /* 1. Ohne Notizen und ohne Lernuhr: die Vorgabe Uni, Promotion von Hand (To-dos fallen weg, nichts zu tun); keine Termine mehr auf Heute */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, daten: leer() });
    gleich('Vorgabe am Mittwoch ohne Notizen', await linie(page), 'Uni=0 | Promotion=0');
    gleich('Stand 0 %', await zahl(page), '0 %');
    p.ok('Pflichten stehen gleich unter der Wochenleiste', await page.evaluate(() => { const v = document.querySelector('#v-heute'); return v.querySelector('.wk').compareDocumentPosition(v.querySelector('.pf')) === Node.DOCUMENT_POSITION_FOLLOWING; }));
    p.ok('keine Termine auf Heute', !(await page.$('#v-heute [data-h="termin"], #v-heute [data-v="termin"]')));
    await tipp(page, 'uni'); await kurz(page);
    gleich('Tipp hakt ab', await linie(page), 'Uni=1* | Promotion=0');
    gleich('Stand 50 %', await zahl(page), '50 %');
    p.ok('gespeichert am Tag', (await gespeichert(page)).N.pf.d[TK].uni === 1);
    p.ok('Vorgabe bleibt Vorgabe (keine Liste gespeichert)', !(await gespeichert(page)).N.pf.l);
    p.ok('aria-pressed folgt', await page.evaluate(() => document.querySelector('.pf-s[data-v="uni"]').getAttribute('aria-pressed') === 'true'));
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
    p.ok('Promotion ohne Lernuhr von Hand (abhakbar), Eigenes auch', await page.evaluate(() => ['prom', 'x'].every(id => document.querySelector('.pf-s[data-v="' + id + '"]').hasAttribute('aria-pressed'))));
    p.ok('keine Fehler (Samstag)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 3. To-dos aus den fälligen Notizen, Eingang aus dem Widget, Stand fürs Widget */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, skript: huelle, daten: leer({ notes: NOTIZEN }) });
    gleich('zwei fällige von vier Notizen: To-dos 0/2', await linie(page), 'Uni=0 | Promotion=0 | To-dos 0/2=0');
    await tipp(page, 'todo'); await kurz(page);
    p.ok('Tipp auf To-dos öffnet die Notizen im Planer', await page.evaluate(() => !document.querySelector('#v-routinen').hidden && !!document.querySelector('#v-routinen .nrow')));
    await page.click('#v-routinen .nrow [data-n="notedone"]'); await page.waitForTimeout(500);
    p.ok('abgehakte Notiz merkt den Tag', (await gespeichert(page)).N.pf.nd.a === TK);
    await bereich(page, 'heute'); await kurz(page);
    gleich('To-dos 1/2', (await linie(page)).split(' | ')[2], 'To-dos 1/2=0.5');
    gleich('Stand: (1/2) ÷ 3 = 17 %', await zahl(page), '17 %');
    await page.evaluate(() => window.TrackHuelle.eingang([{ id: 'e0', art: 'notizWeg', nid: 'c', t: Date.now() }]));
    await kurz(page);
    p.ok('Widget: eine erst morgen fällige Notiz zählt nicht', (await linie(page)).split(' | ')[2] === 'To-dos 1/2=0.5' && !('c' in (await gespeichert(page)).N.pf.nd));
    await page.evaluate(() => window.TrackHuelle.eingang([{ id: 'e1', art: 'notizWeg', nid: 'b', t: Date.now() }, { id: 'e2', art: 'pflicht', pid: 'prom', d: '2026-12-09', an: true },
      { id: 'e3', art: 'pflicht', pid: 'todo', d: '2026-12-09', an: true }, { id: 'e4', art: 'pflicht', pid: 'gibtsnicht', d: '2026-12-09', an: true }]));
    await kurz(page);
    gleich('Widget: überfällige Notiz abgehakt zählt, Promotion abgehakt, To-dos und Unbekanntes nicht von Hand', await linie(page), 'Uni=0 | Promotion=1* | To-dos 2/2=1*');
    await page.waitForTimeout(500);
    const st = await page.evaluate(() => window.__post.filter(m => m.art === 'stand').pop());
    p.ok('Stand trägt pf mit Tag, Schnitt und Liste', st && st.pf && st.pf.d === TK && Math.abs(st.pf.w - 2 / 3) < 0.002 && st.pf.l.length === 3, JSON.stringify(st && st.pf));
    gleich('Stand: To-dos mit n und g', JSON.stringify(st.pf.l.find(x => x.id === 'todo')), JSON.stringify({ id: 'todo', t: 'To-dos', a: 'todo', w: 127, v: 1, n: 2, g: 2 }));
    gleich('Stand: Notizen mit Deadline (nz) und fristen', JSON.stringify([st.nz, st.fristen]), JSON.stringify([[{ id: 'e', x: 'Irgendwann' }], []]));
    gleich('Stand: von Hand (ohne Lernuhr) mit Art leer, Wochentage und Wert', JSON.stringify(st.pf.l.find(x => x.id === 'prom')), JSON.stringify({ id: 'prom', t: 'Promotion', a: '', w: 127, v: 1 }));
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
    await tipp(page, 'sport'); await kurz(page);
    p.ok('Tipp auf Sport öffnet Training', await page.evaluate(() => !document.querySelector('#v-training').hidden));
    p.ok('keine Fehler (Einstellungen)', !fehler.length, fehler.join());
    await browser.close();
  }

  /* 5. 320 px, hell: nichts ragt aus der Karte, jede Tippfläche mindestens 44 px hoch */
  {
    const { browser, page, fehler } = await oeffnen({ uhr: MI, breite: 320, hell: true, daten: leer({ notes: NOTIZEN }) });
    const m = await page.evaluate(() => { const k = document.querySelector('.pf').getBoundingClientRect(); return [...document.querySelectorAll('.pf-s')].map(b => { const r = b.getBoundingClientRect(); return { h: r.height, raus: r.right > k.right + 0.5 || r.left < k.left - 0.5 }; }); });
    p.ok('320 px: drei Stücke in der Karte, je ≥ 44 px hoch', m.length === 3 && m.every(x => x.h >= 44 && !x.raus), JSON.stringify(m));
    p.ok('320 px: die Zahl der To-dos bleibt ganz', await page.evaluate(() => { const s = document.querySelector('.pf-s[data-v="todo"] small'); return s.scrollWidth <= s.clientWidth + 0.5 && s.getBoundingClientRect().right <= document.querySelector('.pf-s[data-v="todo"]').getBoundingClientRect().right + 0.5; }));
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
    gleich('Stand: Uni mit Art, n und g', JSON.stringify(st.pf.l.find(x => x.id === 'uni')), JSON.stringify({ id: 'uni', t: 'Uni', a: 'uni', w: 127, v: 0.667, n: 2, g: 3 }));
    p.ok('Stand: Notiz mit k, fristen nur To-dos', JSON.stringify(st.fristen) === JSON.stringify([TK]) && st.nz.some(n => n.k === 'prom'), JSON.stringify([st.fristen, st.nz]));
    await tipp(page, 'uni'); await kurz(page);
    p.ok('Tipp auf Uni (füllt sich selbst) öffnet die Notizen statt abzuhaken', await page.evaluate(() => !document.querySelector('#v-routinen').hidden) && !((await gespeichert(page)).N.pf.d[TK] || {}).uni);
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

  p.ende();
});
