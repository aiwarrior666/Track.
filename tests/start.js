// Leerer Start (Nacht 12./13.12., P9): Willkommensgruß auf einem wirklich leeren Gerät, Blatt „Einrichten“, leere Seite Gym.
// (1) Gruß nur ohne Daten, ohne takt.v1.kaputt, ohne takt.backup, nie in ?gym; kein Blatt von selbst, kein takt.v1 beim Ansehen; (2) Einrichten: Bereich aus ⇒ E.weg, der letzte bleibt an,
// Über dich ⇒ E.geb/E.sex, „Plan erstellen“ ⇒ Generator, danach „Dein Plan“, „Selbst anlegen“ ⇒ Blatt Einheit, „Sicherung“ ⇒ Einstellungen, ohne Wahl schließen ⇒ kein takt.v1;
// (3) Gym leer (Plan erstellen, Selbst anlegen), Heute leer ohne „0 %“; (4) Planer und Finanzen sind ausgebaut (19.12.): Ihre Daten zählen weiter als Daten (kein Gruß) und bleiben
// gespeichert, nichts davon steht auf Heute; E.pAus (Teile des Planers) übersteht Speichern, Neuladen und Einlesen, alte Daten laden tief gleich; 320 px.
const { oeffnen, text, bereich, gespeichert, pruefer, lauf, tag, einstSeite, blaetterZu, APP } = require('./lib');

const ordne = x => Array.isArray(x) ? x.map(ordne) : x && typeof x === 'object' ? Object.keys(x).sort().reduce((o, k) => (o[k] = ordne(x[k]), o), {}) : x;
const gleich = (a, b) => JSON.stringify(ordne(a)) === JSON.stringify(ordne(b));
const offen = p => p.evaluate(() => [...document.querySelectorAll('dialog[open]')].map(d => d.id).join(','));
const roh = p => p.evaluate(() => localStorage.getItem('takt.v1'));
const gruss = p => p.evaluate(() => !!document.querySelector('#v-heute .empty.willk [data-h="ein"]'));
/* Montag der laufenden Woche wie wpMo() */
const montag = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
/* Daten des Planers (nur noch gespeichert): Arbeit (heute), Uni (heute) und eine offene Aufgabe heute im Wochenplan */
function planer() {
  const mo = montag(), wp = {}; wp[mo] = { a: { w1: { x: 'Kapitel lesen', b: 'uni', t: tag(0), o: 1 } } };
  return { S: { routines: [], running: null }, LY: {}, N: { notes: { n1: { x: 'Notiz eins', f: '', c: Date.now(), m: Date.now() } }, work: { e: { a1: { d: tag(0), a: 480, b: 960, p: 30, r: 1500 } }, got: {} }, uni: { e: { u1: { d: tag(0), f: 'kons', p: 3, n: '' } } }, wp } };
}

lauf(async () => {
  const P = pruefer('Leerer Start (P9)');
  const alle = [];

  /* ---------- 1. Gruß nur auf einem wirklich leeren Gerät ---------- */
  const { browser, page: p, fehler } = await oeffnen();
  alle.push(fehler);
  P.ok('1 leere App: Gruß „Willkommen“ mit „Einrichten“ auf Heute', await gruss(p) && (await text(p, '#v-heute .empty h2')) === 'Willkommen', await text(p, '#v-heute'));
  P.ok('1 kein Blatt öffnet von selbst', (await offen(p)) === '', await offen(p));
  P.ok('1 Ansehen legt kein takt.v1 an', (await roh(p)) === null);
  P.ok('3 Heute leer: kein Fortschritt und kein „0 %“ über dem Gruß', !(await p.$('#v-heute .pf')) && !(await text(p, '#v-heute')).includes('0 %'));
  await p.evaluate(() => localStorage.setItem('takt.v1.kaputt', '{kaputt')); await p.reload(); await p.waitForTimeout(250);
  P.ok('1 mit takt.v1.kaputt: kein Gruß, der Hinweis auf den alten Stand (v331, bis v329 der leere Empfang)', !(await gruss(p)) && (await text(p, '#v-heute #verl')).includes('Dein Stand ließ sich nicht lesen'), await text(p, '#v-heute'));
  await p.evaluate(() => { localStorage.removeItem('takt.v1.kaputt'); localStorage.setItem('takt.backup', String(Date.now() - 864e5)); }); await p.reload(); await p.waitForTimeout(250);
  P.ok('1 mit takt.backup: kein Gruß', !(await gruss(p)) && !!(await p.$('#v-heute .empty')));
  await p.evaluate(() => localStorage.removeItem('takt.backup')); await p.reload(); await p.waitForTimeout(250);
  P.ok('1 beides weg: Gruß wieder da', await gruss(p));

  /* Nur Aufgaben im Wochenplan sind weiter Daten (hatDaten zählt N.wp): kein Gruß, sondern der Empfang; die Aufgabe selbst steht seit dem Ausbau nicht mehr auf Heute.
     Mit nachgestellter Hülle: Der Stand fürs Widget trägt keine Linie mehr (pf null), ohne Seitenfehler */
  { const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: o => window.__post.push(JSON.parse(JSON.stringify(o))) } } }; };
    const wp = {}; wp[montag()] = { a: { w1: { x: 'Kapitel lesen', b: '', t: tag(0), o: 1 } } };
    const w = await oeffnen({ skript: huelle, daten: { S: { routines: [], running: null }, LY: {}, N: { notes: {}, wp } } }); alle.push(w.fehler);
    await w.page.waitForTimeout(500);
    P.ok('1 nur eine Aufgabe im Wochenplan: kein Gruß, der Empfang wie bisher; die Aufgabe steht nicht mehr auf Heute', !(await gruss(w.page)) && (await text(w.page, '#v-heute .empty h2')) === 'Dein Tag auf einen Blick' && !(await text(w.page, '#v-heute')).includes('Kapitel lesen'), await text(w.page, '#v-heute'));
    const pf = () => w.page.evaluate(() => { const s = window.__post.filter(o => o.art === 'stand'); return s.length ? s[s.length - 1].pf : 'kein Stand'; });
    { const x = await pf(); P.ok('4 Widget: Stand ohne Linie (pf null), auch mit Aufgaben im Wochenplan', x === null, JSON.stringify(x)); }
    P.ok('4 die Aufgabe bleibt gespeichert (N.wp)', (await gespeichert(w.page)).N.wp[montag()].a.w1.x === 'Kapitel lesen');
    await w.browser.close(); }

  /* ---------- 2. Blatt „Einrichten“ ---------- */
  await p.click('#v-heute [data-h="ein"]'); await p.waitForTimeout(150);
  P.ok('2 „Einrichten“ öffnet das Blatt mit Bereichen, Über dich, Gym und Sicherung', (await offen(p)) === 'einsheet' && (await text(p, '#einsheet h2.sec')).replace(/\s/g, '') === 'Bereiche|Überdich|Gym', await text(p, '#einsheet h2.sec'));
  P.ok('2 je Bereich ein Schalter mit einer Zeile, was darin steckt (ohne Planer und Finanzen)', (await p.$$('#ein-ber .sch')).length === 4 && (await text(p, '#ein-ber .sch .l > span')) === 'Heute | Gesundheit | Gym | Cardio' && (await text(p, '#ein-ber')).includes('Gewicht, Schlaf, Erholung'), await text(p, '#ein-ber'));
  P.ok('2 Geschlecht ohne Vorwahl', (await p.$$('#einsheet [data-ei="sex"][aria-pressed="true"]')).length === 0);
  await p.click('#ein-close'); await p.waitForTimeout(250);
  P.ok('2 ohne Wahl schließen: kein takt.v1', (await roh(p)) === null && (await offen(p)) === '');
  await p.click('#v-heute [data-h="ein"]'); await p.waitForTimeout(150);
  await p.click('#ein-ber [data-v="cardio"]'); await p.waitForTimeout(150);
  { const e = (await gespeichert(p)).E || {}; P.ok('2 Cardio aus ⇒ E.weg.cardio, Leiste heißt „Gym“', e.weg && e.weg.cardio === 1 && (await text(p, '.tab[data-view="training"]')).includes('Gym'), JSON.stringify(e)); }
  await p.click('#ein-ber [data-v="gewicht"]'); await p.waitForTimeout(150);
  P.ok('2 Gesundheit aus ⇒ fehlt in der Leiste', await p.evaluate(() => document.querySelector('.tab[data-view="gewicht"]').hidden));
  await p.click('#ein-ber [data-v="heute"]'); await p.waitForTimeout(120);
  P.ok('2 der letzte eingeschaltete Bereich (Gym) ist gesperrt', await p.evaluate(() => document.querySelector('#ein-ber [data-v="kraft"]').disabled));
  P.ok('2 ohne Gesundheit und Cardio fehlt „Über dich“', !(await p.$('#ein-geb')));
  P.ok('2 das Blatt bleibt offen, auch wenn Heute aus ist', (await offen(p)) === 'einsheet');
  for (const v of ['heute', 'gewicht', 'cardio']) { await p.click('#ein-ber [data-v="' + v + '"]'); await p.waitForTimeout(120); }
  { const e = (await gespeichert(p)).E || {}; P.ok('2 alle wieder an ⇒ E.weg leer', !e.weg || !Object.keys(e.weg).length, JSON.stringify(e)); }
  await p.fill('#ein-geb', '1990-05-04'); await p.dispatchEvent('#ein-geb', 'change'); await p.click('#einsheet [data-ei="sex"][data-v="w"]'); await p.waitForTimeout(100);
  { const e = (await gespeichert(p)).E; P.ok('2 Über dich ⇒ E.geb und E.sex', e.geb === '1990-05-04' && e.sex === 'w', JSON.stringify(e)); }
  await p.click('#einsheet [data-ei="gen"]'); await p.waitForTimeout(200);
  P.ok('2 „Plan erstellen“ öffnet den Generator über dem Blatt', (await offen(p)).split(',').sort().join() === 'einsheet,gsheet', await offen(p));
  await p.click('#g-los'); await p.waitForTimeout(200); await p.click('#g-ok'); await p.waitForTimeout(400);
  P.ok('2 nach „Übernehmen“: Generator zu, im Blatt „Dein Plan“ mit der Zahl der Einheiten', (await offen(p)) === 'einsheet' && /Dein Plan\s*\d+ Einheiten/.test(await text(p, '#ein-gym')), await text(p, '#ein-gym'));
  await p.click('#einsheet [data-ei="plan"]'); await p.waitForTimeout(200);
  P.ok('2 „Dein Plan“ öffnet das Blatt Plan', (await offen(p)).includes('osheet'));
  await blaetterZu(p); await bereich(p, 'heute'); await p.waitForTimeout(150);
  /* seit der Nacht 23./24.12.: mit Plan steht dort der nächste Schritt, „Einrichten“ bleibt darunter */
  P.ok('2 Pläne allein sind keine Daten: Heute bleibt leer, nennt aber den nächsten Schritt und „Einrichten“', /^Alles bereit/.test(await text(p, '#v-heute .empty')) && / starten Einrichten$/.test(await text(p, '#v-heute .empty')), await text(p, '#v-heute .empty'));
  await p.click('#v-heute [data-h="ein"]'); await p.waitForTimeout(150); await p.click('#einsheet [data-ei="sich"]'); await p.waitForTimeout(200);
  P.ok('2 „Sicherung“ führt zur ersten Seite der Einstellungen (Sicherung oben)', (await offen(p)) === 'esheet' && (await p.evaluate(() => document.querySelector('#es-body').dataset.seite)) === '' && (await text(p, '#es-body h2.sec')).startsWith('Sicherung'));
  await browser.close();

  /* Selbst anlegen und ?gym */
  const b2 = await oeffnen(); alle.push(b2.fehler);
  await b2.page.click('#v-heute [data-h="ein"]'); await b2.page.waitForTimeout(150); await b2.page.click('#einsheet [data-ei="selbst"]'); await b2.page.waitForTimeout(200);
  P.ok('2 „Selbst anlegen“ öffnet das Blatt Einheit', (await offen(b2.page)).includes('psheet'), await offen(b2.page));
  await blaetterZu(b2.page);
  /* ---------- 3. Gym leer ---------- */
  await bereich(b2.page, 'training'); await b2.page.waitForTimeout(150);
  P.ok('3 Gym leer: Hauptknopf „Plan erstellen“, leise „Selbst anlegen“', (await text(b2.page, '#v-training .empty .primary')) === 'Plan erstellen' && (await text(b2.page, '#v-training .empty .ghost')) === 'Selbst anlegen');
  await b2.page.click('#v-training .empty [data-k="gen"]'); await b2.page.waitForTimeout(200);
  P.ok('3 „Plan erstellen“ öffnet den Generator', (await offen(b2.page)) === 'gsheet');
  await blaetterZu(b2.page); await b2.page.click('#v-training .empty [data-k="plan"]'); await b2.page.waitForTimeout(200);
  P.ok('3 „Selbst anlegen“ öffnet das Blatt Einheit', (await offen(b2.page)) === 'psheet');
  await blaetterZu(b2.page);
  P.ok('1–3 ohne Eingabe weiter kein takt.v1', (await roh(b2.page)) === null);
  await b2.browser.close();
  const g = await oeffnen({ url: APP + '?gym' }); alle.push(g.fehler);
  P.ok('1 ?gym: kein Gruß, Gym leer mit „Plan erstellen“', !(await gruss(g.page)) && (await text(g.page, '#v-training .empty .primary')) === 'Plan erstellen');
  await g.browser.close();
  /* E.pAus: Teile des Planers, die er abgeschaltet hatte (Einstellungen → Planer, ausgebaut); der Merker bleibt wie die Daten gespeichert */
  const mitAus = planer(); mitAus.E = { pAus: { woche: 1, arbeit: 1, uni: 1 } };
  const d = await oeffnen({ daten: mitAus }); alle.push(d.fehler);
  P.ok('1 mit Daten: kein Gruß', !(await gruss(d.page)));

  /* ---------- 4. Daten und Merker des Planers bleiben, ohne seine Oberfläche ---------- */
  const q = d.page, vorN = (await gespeichert(q)).N;
  P.ok('4 von Planer steht nichts auf Heute (kein Fortschritt der Woche, keine nächste Aufgabe, keine Arbeit)', !(await q.$('#v-heute .pf')) && !(await q.$('#v-heute [data-h="zuwoche"]')) && !(await q.$('#v-heute .ov-work')) && !(await text(q, '#v-heute')).includes('Kapitel lesen'), await text(q, '#v-heute'));
  /* Eine Änderung in den Einstellungen speichert alles neu (setE): Daten und Merker des Planers müssen das überstehen */
  await einstSeite(q, 'ber'); await q.click('#esheet [data-h="ber"][data-v="cardio"]'); await q.waitForTimeout(300); await blaetterZu(q);
  { const g = await gespeichert(q); P.ok('4 nach einer Änderung in den Einstellungen: E.pAus bleibt gespeichert', g.E.weg.cardio === 1 && gleich(g.E.pAus, { woche: 1, arbeit: 1, uni: 1 }), JSON.stringify(g.E)); }
  P.ok('4 Daten des Planers bleiben unverändert', gleich((await gespeichert(q)).N, vorN));
  await q.reload(); await q.waitForTimeout(300);
  P.ok('4 E.pAus übersteht Neuladen', gleich((await gespeichert(q)).E.pAus, { woche: 1, arbeit: 1, uni: 1 }));
  await einstSeite(q, 'ber'); await q.click('#esheet [data-h="ber"][data-v="cardio"]'); await q.waitForTimeout(300); await blaetterZu(q);
  P.ok('4 Daten des Planers nach Neuladen und erneutem Speichern unverändert', gleich((await gespeichert(q)).N, vorN) && gleich((await gespeichert(q)).E.pAus, { woche: 1, arbeit: 1, uni: 1 }));

  /* ---------- Einlesen, alte Daten, Weißliste ---------- */
  const einlesen = async E => { await q.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'takt', v: 1, routines: [], E })) }); await q.waitForTimeout(400); };
  await einlesen({ pAus: { uni: 1, arbeit: 2, x: 1 } }); await q.reload(); await q.waitForTimeout(300);
  P.ok('Einlesen: pAus kommt an, nur gültige Teile mit 1', gleich((await gespeichert(q)).E.pAus, { uni: 1 }), JSON.stringify((await gespeichert(q)).E));
  await einlesen({ pAus: { notiz: 1, woche: 1, arbeit: 1, uni: 1 } }); await q.reload(); await q.waitForTimeout(300);
  P.ok('Einlesen: alle vier aus gilt nicht (alle an)', !('pAus' in (await gespeichert(q)).E));
  await d.browser.close();
  const alt = planer(); alt.N = mitAus.N; alt.E = { weg: { cardio: 1 }, nNeu: 1 };   // dieselben Notizen (gleiche Zeitstempel) wie oben
  const a = await oeffnen({ daten: alt }); alle.push(a.fehler);
  const ga = await gespeichert(a.page);
  P.ok('alte Daten ohne pAus laden tief gleich (E und N)', gleich(ga.E, { aus: {}, weg: { cardio: 1 }, nNeu: 1 }) && !('pAus' in ga.E) && gleich(ga.N, vorN), JSON.stringify(ga.E));
  await a.browser.close();

  /* ---------- 320 px ---------- */
  const s = await oeffnen({ breite: 320 }); alle.push(s.fehler);
  const breit = pg => pg.evaluate(() => { const w = document.documentElement.clientWidth; return [...document.querySelectorAll('dialog[open] *, #v-heute *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1; }).map(e => e.className || e.tagName).slice(0, 3); });
  P.ok('320 px: Gruß ohne Überstand', (await breit(s.page)).length === 0, (await breit(s.page)).join());
  await s.page.click('#v-heute [data-h="ein"]'); await s.page.waitForTimeout(200);
  P.ok('320 px: Blatt „Einrichten“ ohne Überstand, Zeilen einzeilig', (await breit(s.page)).length === 0 && await s.page.evaluate(() => [...document.querySelectorAll('#einsheet .l small')].every(x => x.getClientRects().length === 1 && x.getBoundingClientRect().height < 20)), (await breit(s.page)).join());
  await s.browser.close();

  P.ende(null, [].concat(...alle));
});
