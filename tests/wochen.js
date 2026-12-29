// Wochen im Gym-Plan (29.12., seine Wahl C „so dass man alles einklappen kann“): laufende Woche, frühere Wochen, neue Woche von Hand (K.wo), „Training planen“ im Blatt „Plan“.
// Nur erfundene Daten, feste Uhr: Dienstag, 29.12.2026, 17 Uhr. Drei Einheiten a, b, c.
/* Von Hand: 23.11. a, 25. b, 27. c → Woche 1 voll · 30.11. a, 2.12. b, 5. c → Woche 2 voll · 7. a, 9. b, 14. a, 16. b, 18. c → Woche 3 (eine offene Woche läuft über Montag weiter; je Training eine Zeile)
   · 22. a, 26. b → Woche 4, c offen: „2 von 3“, seit Mo., 21. Dez. */
const L = require('./lib.js'), { oeffnen, text, bereich, gespeichert, blaetterZu, pruefer, lauf } = L;
const UHR = (t = 29, h = 17, m = 11, j = 2026) => new Date(j, m, t, h, 0), HEUTE = '2026-12-29';
const TAGE = [['2026-11-23', 'a'], ['2026-11-25', 'b'], ['2026-11-27', 'c'], ['2026-11-30', 'a'], ['2026-12-02', 'b'], ['2026-12-05', 'c'], ['2026-12-07', 'a'], ['2026-12-09', 'b'], ['2026-12-14', 'a'], ['2026-12-16', 'b'], ['2026-12-18', 'c'], ['2026-12-22', 'a'], ['2026-12-26', 'b']];
const daten = (tage = TAGE, k = {}) => { const K = Object.assign({ ex: { e1: { n: 'Rudern' } }, plans: { a: { n: 'Torso A', o: 1, items: [{ id: 'e1', sets: 1 }] }, b: { n: 'Beine', o: 2, items: [{ id: 'e1', sets: 1 }] }, c: { n: 'Torso B', o: 3, items: [{ id: 'e1', sets: 1 }] } }, log: {}, meta: {} }, k);
  tage.forEach(([d, p, pl]) => { K.log[d] = { e1: [[50, 8]] }; K.meta[d] = Object.assign({ dur: 3600, plan: p }, pl ? { pl } : {}); }); return { S: { routines: [], running: null }, LY: {}, K }; };
const fl = s => s.replace(/\u00a0/g, ' ');
/* Die Fläche in Kurzform: „Woche 4+ seit … | Torso A ✓ … | …“; + offen, − zu */
const bild = p => p.evaluate(() => [...document.querySelectorAll('#v-training .wochen > .entries > li')].map(li => { const f = li.querySelector(':scope > [data-fold]'), u = li.querySelector('.rows');
  if (f) { const pt = f.querySelector('.wo-p'), an = f.getAttribute('aria-expanded') === 'true'; return f.querySelector('.l > span').textContent + (an ? '+' : '−') + (f.querySelector('small') ? ' ' + f.querySelector('small').textContent : '') + (pt ? (an ? '' : ' ' + [...pt.children].map(i => i.className === 'an' ? '●' : '○').join('')) : ' ' + f.querySelector('.fold').textContent.trim()); }
  return u ? [...u.children].map(r => r.querySelector('.name').textContent + (r.matches('.is-done') ? ' ✓ ' : r.matches('.is-skip') ? ' ↷ ' : ' ○ ') + r.querySelector('.meta').textContent).join(', ') : '[' + li.textContent + ']'; }).join(' | ').replace(/\u00a0/g, ' '));
const lies = async (p, d) => { await blaetterZu(p); await bereich(p, 'heute'); await p.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(Object.assign({ app: 'takt', v: 1 }, d))) }); await p.waitForTimeout(400); await blaetterZu(p); await bereich(p, 'training'); };
const auf = async (d, o = {}) => { const x = await oeffnen(Object.assign({ uhr: UHR(), daten: d }, o)); await bereich(x.page, 'training'); await x.page.waitForTimeout(80); return x; };
const falt = async (p, k) => { await p.click('#v-training [data-fold="' + k + '"]'); await p.waitForTimeout(60); };
/* Einheit eines Tages ändern: Kalender → Rückblick → Stift; dann andere Einheit und/oder anderer Tag */
const aendern = async (p, tag, plan, neu) => { await blaetterZu(p); await p.evaluate(d => document.querySelector('#v-training .wk .wd[data-d="' + d + '"]').click(), tag); await p.waitForTimeout(200); await p.click('#cs-day [data-c="day"]'); await p.waitForTimeout(200); await p.click('#rs-edit'); await p.waitForTimeout(250);
  if (plan != null) await p.click('#k-pl [data-v="' + plan + '"]'); if (neu) await p.evaluate(k => { const i = document.querySelector('#k-date'); i.value = k; i.dispatchEvent(new Event('change', { bubbles: true })); }, neu); await p.click('#k-save'); await p.waitForTimeout(250); await blaetterZu(p); };
const knopf = async p => { await p.waitForTimeout(750); await p.click('#v-training [data-k="woche"]'); await p.waitForTimeout(120); };   // 0,75 s: so lange gilt ein zweiter Tipp als Doppeltipp

/* Zwei Hälften, jede eine eigene Reihe (wochen, wochen2): Ansicht, neue Woche, Sicherung, Trainingsplan · Funde des frischen Prüfers */
const TEIL = +(process.env.WOCHEN_TEIL || 1);
lauf(async () => {
  const P = pruefer('Wochen im Plan ' + TEIL); const fehler = []; let x, p, s;
  if (TEIL === 1) {
  const OFFEN = 'Torso A ✓ Di., 22. Dez. · 60 min, Beine ✓ Sa., 26. Dez. · 60 min, Torso B ○ 1 Übung · zuletzt Fr., 18. Dez.';

  /* 1. Erster Blick, auf- und zuklappen */
  x = await auf(daten()); p = x.page;
  P.ok('erster Blick: Woche 4 offen mit ihren Einheiten und „Neue Woche starten“, frühere zu', (s = await bild(p)) === 'Woche 4+ seit Mo., 21. Dez. | ' + OFFEN + ' | [Neue Woche starten] | Frühere Wochen− 3', s);
  P.ok('ohne Beginn von Hand steht nichts Neues in den Daten', !('wo' in (await gespeichert(p)).K), JSON.stringify(Object.keys((await gespeichert(p)).K)));
  await falt(p, 'wochenAlt');
  P.ok('frühere Wochen: neueste zuerst, Zeitraum und Punkte', (s = await bild(p)).endsWith('Frühere Wochen+ 3 | Woche 3− 7. bis 18. Dez. ●●● | Woche 2− 30. Nov. bis 5. Dez. ●●● | Woche 1− 23. bis 27. Nov. ●●●'), s);
  await falt(p, 'woche-2026-12-07');
  P.ok('Woche 3 auf: jedes Training eine Zeile, je Einheit nach Tag', /Woche 3\+ 7\. bis 18\. Dez\. \| Torso A ✓ Mo\., 7\. Dez\. · 60 min, Torso A ✓ Mo\., 14\. Dez\. · 60 min, Beine ✓ Mi\., 9\. Dez\. · 60 min, Beine ✓ Mi\., 16\. Dez\. · 60 min, Torso B ✓ Fr\., 18\. Dez\. · 60 min \| Woche 2−/.test(s = await bild(p)), s);
  await p.click('#v-training .wochen [data-k="day"][data-d="2026-12-16"]'); await p.waitForTimeout(150);
  P.ok('Tipp auf eine frühere Einheit öffnet ihren Rückblick', await p.evaluate(() => document.querySelector('#rsheet').open) && (await text(p, '#rs-title')) === 'Beine', await text(p, '#rs-title'));
  await blaetterZu(p); await falt(p, 'woche-2026-12-07'); await falt(p, 'wochenAlt'); await falt(p, 'wocheJetzt');
  P.ok('alles zu: zwei Zeilen, Punkte sagen „2 von 3“', (s = await bild(p)) === 'Woche 4− seit Mo., 21. Dez. ●●○ | Frühere Wochen− 3' && (await L.planKopf(p)) === 'Plan 2 von 3 Einheiten', s);
  await bereich(p, 'heute'); await bereich(p, 'training');
  P.ok('Bereich gewechselt und zurück: wieder der erste Blick', (await bild(p)).startsWith('Woche 4+ seit'), await bild(p));

  /* 2. Neue Woche von Hand, Rückgängig, fortsetzen, Doppeltipp */
  const vor = JSON.stringify((await gespeichert(p)).K);
  await knopf(p); let k = (await gespeichert(p)).K;
  const W5 = 'Woche 5+ seit heute | Torso A ○ 1 Übung · zuletzt Di., 22. Dez., Beine ○ 1 Übung · zuletzt Sa., 26. Dez., Torso B ○ 1 Übung · zuletzt Fr., 18. Dez. | [Woche 4 fortsetzen] | Frühere Wochen− 4';
  P.ok('Neue Woche: Woche 5 seit heute, alles offen, vier frühere; gespeichert als K.wo[heute], leer', (s = await bild(p)) === W5 && JSON.stringify(k.wo) === '{"' + HEUTE + '":{"n":[],"v":[]}}', s + JSON.stringify(k.wo));
  P.ok('… Hinweis „Woche 5 gestartet · Rückgängig“; Verlauf und Plan unverändert', /^Woche 5 gestartet/.test(await text(p, '#toast')) && JSON.stringify(Object.assign({}, k, { wo: undefined })) === vor, await text(p, '#toast'));
  await p.click('#toast button'); await p.waitForTimeout(200);
  P.ok('… Rückgängig: genau der Stand davor', JSON.stringify((await gespeichert(p)).K) === vor && (await bild(p)).startsWith('Woche 4+'), await bild(p));
  await p.waitForTimeout(750); await p.evaluate(() => { document.querySelector('#v-training [data-k="woche"]').click(); document.querySelector('#v-training [data-k="woche"]').click(); }); await p.waitForTimeout(150);
  P.ok('Doppeltipp: die neue Woche bleibt', (await bild(p)) === W5, await bild(p));
  await falt(p, 'wochenAlt'); await falt(p, 'woche-2026-12-22');
  P.ok('Woche 4 jetzt früher: Offenes ist ausgelassen', /Woche 4\+ 22\. bis 26\. Dez\. \| Torso A ✓ Di., 22\. Dez\. · 60 min, Beine ✓ Sa., 26\. Dez\. · 60 min, Torso B ↷ ausgelassen \|/.test(s = await bild(p)), s);
  await p.reload(); await p.waitForTimeout(300); await bereich(p, 'training');
  P.ok('nach dem Neuladen dasselbe', (await bild(p)) === W5, await bild(p));
  await bereich(p, 'heute'); P.ok('Heute: offen ist, was am längsten her ist (Torso B)', /Torso B/.test(await text(p, '.rt')), await text(p, '.rt')); await bereich(p, 'training');
  await knopf(p); P.ok('„Woche 4 fortsetzen“: wieder wie vorher, K.wo ist weg', JSON.stringify((await gespeichert(p)).K) === vor && (await bild(p)).startsWith('Woche 4+ seit Mo., 21. Dez. | ' + OFFEN), await bild(p));
  fehler.push(...x.fehler); await x.browser.close();

  /* 3. Heute schon trainiert, dann neue Woche, dann am selben Tag noch eine Einheit: die erste gehört zur alten, die zweite zur neuen. Danach überspringen */
  x = await auf(daten(TAGE.concat([[HEUTE, 'c']]))); p = x.page;
  P.ok('Woche 4 ist heute voll geworden', (await L.planKopf(p)) === 'Plan 3 von 3 Einheiten' && /Torso B ✓ Heute · 60 min/.test(await bild(p)), await bild(p));
  await knopf(p); s = await bild(p);
  P.ok('neue Woche am selben Tag: Torso B von heute bleibt in Woche 4 ; die volle Woche lässt sich nicht fortsetzen', JSON.stringify((await gespeichert(p)).K.wo) === '{"' + HEUTE + '":{"n":[],"v":[]}}' && /^Woche 5\+ seit heute \| Torso A ○/.test(s) && !/\[/.test(s) && /Torso B ○ 1 Übung · zuletzt heute/.test(s), s);
  await p.click('#v-training [data-k="start"][data-id="a"]'); await p.waitForTimeout(300); await p.click('#l-items [data-la="done"]'); await p.waitForTimeout(500); await p.click('#lform button[type="submit"]'); await p.waitForTimeout(350); await blaetterZu(p);
  k = (await gespeichert(p)).K; s = await bild(p);
  P.ok('zweites Training am selben Tag zählt zur neuen Woche (Tag: a, davor c), ohne Dauer (sie gilt für beide)', k.meta[HEUTE].plan === 'a' && JSON.stringify(k.meta[HEUTE].pl) === '["c"]' && /^Woche 5\+ seit heute \| Torso A ✓ Heute, Beine ○ .*Torso B ○/.test(s), s);
  P.ok('… und heute gibt es keinen zweiten Beginn (höchstens einer je Tag)', !/\[/.test(s), s);
  await p.click('#v-training .more[data-id="c"]'); await p.waitForTimeout(150); P.ok('Blatt der Einheit: „In dieser Woche überspringen“', (await text(p, '#p-skip')) === 'In dieser Woche überspringen', await text(p, '#p-skip'));
  await p.click('#p-skip'); await p.waitForTimeout(250); k = (await gespeichert(p)).K; s = await bild(p);
  P.ok('Torso B heute trainiert (alte Woche) und in der neuen übersprungen: sk = 2, beides gilt', k.sk[HEUTE].c === 2 && /Torso B ↷ übersprungen/.test(s), s + JSON.stringify(k.sk));
  await falt(p, 'wochenAlt'); await falt(p, 'woche-2026-12-22'); P.ok('… Woche 4 behält ihren Haken', /Woche 4\+ 22\. bis 29\. Dez\. \| .*Torso B ✓ Heute/.test(s = await bild(p)), s);
  const sich = (await gespeichert(p)), soll = await bild(p);

  /* 4. Sichern und getrennt einlesen: leere App; Gerät mit denselben Namen unter anderen Kennungen; alt über neu */
  const z = await auf(undefined, { daten: null }), q = z.page; await lies(q, { K: sich.K }); await falt(q, 'wochenAlt'); await falt(q, 'woche-2026-12-22');
  P.ok('Sicherung in eine leere App: dieselben Wochen', (await bild(q)) === soll && JSON.stringify((await gespeichert(q)).K.wo) === JSON.stringify(sich.K.wo), await bild(q)); await z.browser.close();
  const um = JSON.parse(JSON.stringify(sich.K).replace(/"a":\{"n":"Torso A"/, '"x1":{"n":"Torso A"').replace(/"b":\{"n":"Beine"/, '"x2":{"n":"Beine"').replace(/"c":\{"n":"Torso B"/, '"x3":{"n":"Torso B"')); um.log = {}; um.meta = {}; delete um.sk; delete um.wo;
  const y = await auf({ S: { routines: [], running: null }, LY: {}, K: um }), r = y.page; await lies(r, { K: sich.K }); await falt(r, 'wochenAlt'); await falt(r, 'woche-2026-12-22'); k = (await gespeichert(r)).K;
  P.ok('Gerät mit denselben Namen unter anderen Kennungen: Beginn und Übersprungenes ziehen mit um', (await bild(r)) === soll && JSON.stringify(k.wo) === '{"' + HEUTE + '":{"n":["x1"],"v":[]}}' && k.sk[HEUTE].x3 === 2, await bild(r) + JSON.stringify([k.wo, k.sk])); await y.browser.close();
  await lies(p, { K: daten().K }); await falt(p, 'wochenAlt'); await falt(p, 'woche-2026-12-22'); P.ok('ältere Sicherung ohne Wochen darüber: der Beginn von Hand bleibt', (await bild(p)) === soll, await bild(p));
  fehler.push(...x.fehler, ...z.fehler, ...y.fehler); await x.browser.close();

  /* 5. Von selbst wie bisher: volle Woche, dann Montag */
  x = await auf(daten(TAGE.concat([['2026-12-27', 'c']])), {}); p = x.page;
  P.ok('volle Vorwoche: ab Montag Woche 5 seit gestern, ohne „fortsetzen“ und ohne Knopf (noch nichts trainiert)', /^Woche 5\+ seit gestern \| Torso A ○ .* \| Frühere Wochen− 4$/.test(s = await bild(p)) && !/\[/.test(s), s);
  await x.browser.close();
  x = await auf(daten(TAGE.concat([['2026-12-27', 'c']])), { uhr: UHR(27) }); p = x.page; await p.waitForTimeout(50);
  P.ok('Gegenfall Sonntag: Die volle Woche steht noch, neue Woche geht schon', /^Woche 4\+ seit Mo., 21\. Dez\. \| .*Torso B ✓ Heute · 60 min \| \[Neue Woche starten\]/.test(s = await bild(p)), s); await x.browser.close();

  /* 6. Einheiten, die es damals nicht gab, zählen dort nicht; neuer Plan beginnt bei Woche 1 */
  { const d = daten(); d.K.plans.n = { n: 'Neu', o: 4, seit: '2026-12-28', items: [{ id: 'e1', sets: 1 }] }; x = await auf(d); p = x.page; await falt(p, 'wochenAlt');
    P.ok('später angelegte Einheit fehlt in früheren Wochen (drei Punkte), in der laufenden ist sie offen', /Woche 3− 7\. bis 18\. Dez\. ●●● /.test(s = await bild(p)) && /Neu ○ 1 Übung \|/.test(s), s); await x.browser.close(); }
  { const d = daten(); ['a', 'b', 'c'].forEach(i => { d.K.plans[i].a = 1; }); d.K.plans.n = { n: 'Neu', o: 1, seit: HEUTE, items: [{ id: 'e1', sets: 1 }] }; x = await auf(d); p = x.page;
    P.ok('neuer Plan: Woche 1, nichts Früheres, kein Knopf', (s = await bild(p)) === 'Woche 1+ | Neu ○ 1 Übung', s); fehler.push(...x.fehler); await x.browser.close(); }
  { const d = daten(TAGE, { wo: { '2026-12-14': [] } }); ['a', 'b', 'c'].forEach(i => { d.K.plans[i].a = 1; }); d.K.plans.n = { n: 'Neu', o: 1, seit: HEUTE, items: [{ id: 'e1', sets: 1 }] }; d.K.plans.m = { n: 'Zwei', o: 2, seit: HEUTE, items: [{ id: 'e1', sets: 1 }] }; d.K.log[HEUTE] = { e1: [[50, 8]] }; d.K.meta[HEUTE] = { dur: 3600, plan: 'n' }; x = await auf(d); p = x.page;
    P.ok('neuer Plan nach einem Beginn von Hand im alten: Woche 1 seit ihrer ersten Einheit, nicht seit damals', (s = await bild(p)).startsWith('Woche 1+ seit heute | Neu ✓ Heute · 60 min, Zwei ○'), s); await x.browser.close(); }
  /* 25. a, 26. neue Woche [a, b], am selben Tag c → Woche 2 ab 26.; am 27. wieder neu: zwei frühere Wochen dürfen am selben Tag beginnen und klappen einzeln */
  { const d = daten([['2026-12-26', 'b', ['a']], ['2026-12-28', 'c']], { wo: { '2026-12-26': ['a'], '2026-12-27': [] } }); x = await auf(d); p = x.page; await falt(p, 'wochenAlt'); await falt(p, 'woche-2026-12-26-2');
    P.ok('zwei Wochen mit demselben ersten Tag: jede klappt für sich', /Woche 2\+ 26\. Dez\. \| Torso A ↷ ausgelassen, Beine ✓ .* \| Woche 1− 26\. Dez\. ●○○/.test(s = await bild(p)), s); await x.browser.close(); }

  /* 7. Kaputte Daten */
  { const d = daten(TAGE, { wo: { quatsch: ['a'], '2026-12-01': 'x', '2026-12-14': ['a', 'a', 5, null], '2026-12-29': {} } }); x = await auf(d); p = x.page; await p.click('#v-training .more[data-id="c"]'); await p.click('#p-skip'); await p.waitForTimeout(200);
    P.ok('kaputtes wo wird beim Laden bereinigt; die Liste [a] am 14. aus v355 heißt: a war vorher, danach nichts', JSON.stringify((await gespeichert(p)).K.wo) === '{"2026-12-14":{"n":[],"v":[]}}', JSON.stringify((await gespeichert(p)).K.wo)); await falt(p, 'wochenAlt');
    P.ok('… Woche 3 endet am 14., Woche 4 hat b und c', /Woche 4− 16\. bis 22\. Dez\. ●●● \| Woche 3− 7\. bis 14\. Dez\. ●●○/.test(s = await bild(p)), s); fehler.push(...x.fehler); await x.browser.close(); }

  /* 8. Jahreswechsel: 28.12. a, 2.1. b, 4.1. c → „28. Dez. bis 4. Jan.“, davor mit Jahr */
  x = await auf(daten(TAGE.concat([['2026-12-27', 'c'], ['2026-12-28', 'a'], ['2027-01-02', 'b'], ['2027-01-04', 'c'], ['2027-01-12', 'a']])), { uhr: UHR(15, 17, 0, 2027) }); p = x.page; await falt(p, 'wochenAlt');
  P.ok('über den Jahreswechsel', /^Woche 6\+ seit Mo., 11\. Jan\. .*Woche 5− 28\. Dez\. bis 4\. Jan\. ●●● \| Woche 4− 22\. bis 27\. Dez\. 2026 ●●●/.test(s = await bild(p)), s); await x.browser.close();

  /* 9. „Training planen“ hinter „Anpassen“; mit Trainingsplan Kalenderwochen ohne Knopf */
  x = await auf(daten()); p = x.page;
  P.ok('Seite Gym ohne „Training planen“, Plan-Check bleibt', !(await p.$('#v-training [data-tp="planen"]')) && !!(await p.$('#v-training [data-tp="check"]')));
  await p.click('#v-training .subtabs [data-v="cardio"]'); P.ok('auf Cardio steht es weiter', !!(await p.$('#v-training [data-tp="planen"]'))); await p.click('#v-training .subtabs [data-v="kraft"]');
  await p.click('#v-training [data-k="ordnen"]'); await p.waitForTimeout(100); await p.click('#o-gen [data-tp="planen"]'); await p.waitForTimeout(150);
  P.ok('Anpassen → „Training planen“ öffnet die Fragen über dem Blatt', await p.evaluate(() => document.querySelector('#tpsheet').open && document.querySelector('#osheet').open));
  await p.click('#tp-los'); await p.waitForTimeout(250); await p.click('#tp-ok'); await p.waitForTimeout(350);
  P.ok('… übernommen: beide Blätter zu, auf der Seite steht „Deine Woche“', !(await p.evaluate(() => document.querySelector('#tpsheet').open || document.querySelector('#osheet').open)) && !!(await p.$('#v-training [data-tp="woche"]')));
  s = await bild(p); const ab = (await gespeichert(p)).T.tp.ab;
  P.ok('mit Trainingsplan: ab seinem ersten Montag die Kalenderwoche, kein Knopf', !/\[/.test(s) && (ab > HEUTE || /^Woche 5\+ seit gestern/.test(s)), ab + ' ' + s);
  await p.click('#v-training [data-k="ordnen"]'); await p.waitForTimeout(100); P.ok('… im Blatt „Plan“ nur noch „Plan erstellen lassen“', (await text(p, '#o-gen')) === 'Plan erstellen lassen', await text(p, '#o-gen')); fehler.push(...x.fehler); await x.browser.close();

  /* 10. Aussehen: Tippflächen, 320 px, große Zahl von Wochen */
  for (const B of [390, 320]) { x = await auf(daten(), { breite: B }); p = x.page; await falt(p, 'wochenAlt'); await falt(p, 'woche-2026-12-07');
    const m = await p.evaluate(() => { const w = document.querySelector('.wochen'), r = w.getBoundingClientRect(), k = [...w.querySelectorAll('button')]; return { klein: k.filter(b => b.getBoundingClientRect().height < 43.5).map(b => b.textContent.slice(0, 20)), raus: [...w.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > r.right + .5 || q.left < r.left - .5); }).length, rechts: [...w.querySelectorAll('.fold > svg, .more svg, .wo-c svg')].map(e => Math.round(r.right - e.getBoundingClientRect().right)), breit: document.querySelector('#scroll').scrollWidth - document.querySelector('#scroll').clientWidth }; });
    P.ok('Tippflächen ab 44 px, nichts ragt hinaus, Zeichen rechts in einer Linie (' + B + ' px)', !m.klein.length && !m.raus && m.breit <= 0 && new Set(m.rechts).size === 1, JSON.stringify(m)); fehler.push(...x.fehler); await x.browser.close(); }

  }
  if (TEIL === 2) {
  /* 11. Funde des frischen Prüfers über v355 (29.12.). Freitag, 18.12.2026. a am 14.; b am 18. (oder 17.), dann neue Woche */
  const FR = { uhr: UHR(18) }, W1 = async p => { if (!(await p.$('#v-training [data-fold="woche-2026-12-14"]'))) await falt(p, 'wochenAlt'); if ((await p.getAttribute('#v-training [data-fold="woche-2026-12-14"]', 'aria-expanded')) !== 'true') await falt(p, 'woche-2026-12-14'); const t = await bild(p); return t; };
  const NEU = /^Woche 2\+ seit heute \| Torso A ○ [^|]*Beine ○ [^|]*Torso B ○ /, ALT = (a, b, c) => new RegExp('Woche 1\\+ [^|]*\\| Torso A ' + a + '[^|]*Beine ' + b + '[^|]*Torso B ' + c);
  x = await auf(daten([['2026-12-14', 'a'], ['2026-12-18', 'b']]), FR); p = x.page; await knopf(p); await aendern(p, '2026-12-18', 'c'); s = await W1(p);
  P.ok('Fund 1: Einheit eines Trainings vor dem Beginn berichtigt (b → c): bleibt in Woche 1', NEU.test(s) && ALT('✓', '↷', '✓').test(s), s); fehler.push(...x.fehler); await x.browser.close();
  { const d = daten([['2026-12-14', 'a'], ['2026-12-18', 'b']]); d.K.meta['2026-12-18'].plan = null; x = await auf(d, FR); p = x.page; await knopf(p); await aendern(p, '2026-12-18', 'b'); s = await W1(p);
    P.ok('Fund 1: freies Training vor dem Beginn bekommt später seine Einheit: Woche 1', NEU.test(s) && ALT('✓', '✓', '↷').test(s), s); fehler.push(...x.fehler); await x.browser.close(); }
  const trainiere = async (p, id) => { await p.click('#v-training [data-k="start"][data-id="' + id + '"]'); await p.waitForTimeout(300); await p.click('#l-items [data-la="done"]'); await p.waitForTimeout(500); await p.click('#lform button[type="submit"]'); await p.waitForTimeout(350); await blaetterZu(p); };
  x = await auf(daten([['2026-12-14', 'a']]), FR); p = x.page; await knopf(p); await trainiere(p, 'b'); await aendern(p, '2026-12-18', 'c'); s = await W1(p);
  P.ok('Gegenfall: nach dem Beginn trainiert und berichtigt: bleibt in Woche 2', /^Woche 2\+ seit heute \| Torso A ○ [^|]*Beine ○ [^|]*Torso B ✓ Heute/.test(s) && ALT('✓', '↷', '↷').test(s), s);
  await aendern(p, '2026-12-18', ''); await aendern(p, '2026-12-18', 'b'); s = await W1(p); P.ok('Gegenfall: über „Frei“ und zurück: weiter Woche 2', /^Woche 2\+ seit heute \| Torso A ○ [^|]*Beine ✓ Heute/.test(s) && ALT('✓', '↷', '↷').test(s), s);
  await p.reload(); await p.waitForTimeout(300); await bereich(p, 'training'); P.ok('… auch nach dem Neuladen', (await W1(p)) === s, await W1(p)); fehler.push(...x.fehler); await x.browser.close();
  x = await auf(daten([['2026-12-14', 'a'], ['2026-12-17', 'b']]), FR); p = x.page; await knopf(p); await aendern(p, '2026-12-17', null, '2026-12-18'); s = await W1(p);
  P.ok('Fund 2: Training von davor auf den Tag des Beginns berichtigt: bleibt in Woche 1', NEU.test(s) && ALT('✓', '✓', '↷').test(s), s); fehler.push(...x.fehler); await x.browser.close();
  x = await auf(daten([['2026-12-14', 'a'], ['2026-12-19', 'b']], { wo: { '2026-12-18': { n: [], v: [] } } }), { uhr: UHR(19) }); p = x.page; await aendern(p, '2026-12-19', null, '2026-12-18'); s = await W1(p);
  P.ok('Gegenfall: aus der neuen Woche auf den Tag des Beginns: bleibt in Woche 2', /^Woche 2\+ seit gestern \| Torso A ○ [^|]*Beine ✓ Gestern/.test(s) && ALT('✓', '↷', '↷').test(s), s); fehler.push(...x.fehler); await x.browser.close();
  /* dieselbe Einheit vor und nach dem Beginn am selben Tag */
  x = await auf(daten([['2026-12-14', 'a'], ['2026-12-18', 'b']]), FR); p = x.page; await knopf(p); await trainiere(p, 'b'); s = await W1(p);
  P.ok('dieselbe Einheit am selben Tag vor und nach dem Beginn: Haken in beiden Wochen', /^Woche 2\+ seit heute \| Torso A ○ [^|]*Beine ✓ Heute/.test(s) && ALT('✓', '✓', '↷').test(s), s); fehler.push(...x.fehler); await x.browser.close();

  /* Fund 3: Trainingsplan beenden oder mit neuem Ziel planen lässt die Wochen davor, wie sie waren. Plan am 29.12. angelegt, dann auf den 7.12. zurückgestellt */
  { const mitPlan = async () => { const x = await auf(daten([['2026-11-24', 'a'], ['2026-11-26', 'b'], ['2026-12-01', 'c'], ['2026-12-08', 'a'], ['2026-12-15', 'c'], ['2026-12-16', 'a'], ['2026-12-22', 'b']])), p = x.page;
      await p.click('#v-training [data-k="ordnen"]'); await p.waitForTimeout(80); await p.click('#o-gen [data-tp="planen"]'); await p.waitForTimeout(120); await p.click('#tp-los'); await p.waitForTimeout(250); await p.click('#tp-ok'); await p.waitForTimeout(300);
      await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('takt.v1')), t = d.T.tp, m = Object.keys(t.w).sort().pop(); t.ab = '2026-12-07'; ['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28'].forEach(k => { t.w[k] = JSON.parse(JSON.stringify(t.w[m])); }); localStorage.setItem('takt.v1', JSON.stringify(d)); }); await p.reload(); await p.waitForTimeout(300); await bereich(p, 'training'); return x; };
    const SOLL = ' | Woche 4− 22. Dez. ○●○ | Woche 3− 15. bis 16. Dez. ●○● | Woche 2− 8. Dez. ●○○ | Woche 1− 24. Nov. bis 1. Dez. ●●●', JETZT = 'Woche 5+ seit gestern | ';
    x = await mitPlan(); p = x.page; await falt(p, 'wochenAlt'); s = await bild(p); P.ok('mit Trainingsplan ab 7.12.: vier frühere Wochen, die laufende seit Montag', s.startsWith(JETZT) && s.endsWith('Frühere Wochen+ 4' + SOLL), s);
    await p.click('#v-training [data-tp="woche"]'); await p.waitForTimeout(200); await p.click('#tw-body [data-tp="ende"]'); await p.waitForTimeout(300); await blaetterZu(p); s = await bild(p);
    P.ok('Fund 3: Plan beendet: alle Wochen bleiben, wie sie waren', s.startsWith(JETZT) && s.endsWith('Frühere Wochen+ 4' + SOLL), s);
    await trainiere(p, 'c'); await knopf(p); s = await bild(p); P.ok('… danach zählt die Woche weiter und der Knopf wirkt am selben Tag', /^Woche 6\+ seit heute/.test(s) && s.includes('| Woche 5− 29. Dez. ○○●' + SOLL), s); fehler.push(...x.fehler); await x.browser.close();
    x = await mitPlan(); p = x.page; await p.click('#v-training [data-tp="woche"]'); await p.waitForTimeout(200); await p.click('#tw-body [data-tp="plan"]'); await p.waitForTimeout(250);
    await p.evaluate(() => { const l = [...document.querySelectorAll('#tpsheet [data-tf="z"]')], an = l.find(b => b.getAttribute('aria-pressed') !== 'true'); if (an) an.click(); }); await p.waitForTimeout(120); await p.click('#tp-los'); await p.waitForTimeout(300); await p.click('#tp-ok'); await p.waitForTimeout(350); await blaetterZu(p); await falt(p, 'wochenAlt'); s = await bild(p);
    P.ok('Fund 3: neues Ziel (Block beginnt neu): frühere Wochen unverändert', (await gespeichert(p)).T.tp.ab === '2026-12-28' && s.startsWith(JETZT) && s.endsWith('Frühere Wochen+ 4' + SOLL), (await gespeichert(p)).T.tp.ab + ' ' + s); fehler.push(...x.fehler); await x.browser.close(); }

  /* Fund 4: a zweimal in einer Woche. Fund 5: Beginn bleibt Montag */
  x = await auf(daten([['2026-12-14', 'a'], ['2026-12-16', 'b'], ['2026-12-18', 'a']])); p = x.page;
  P.ok('Fund 4: laufende Woche nennt die Wiederholung', /^Woche 1\+ seit Mo\., 14\. Dez\. \| Torso A ✓ 2× · Fr\., 18\. Dez\. · 60 min, Beine ✓ Mi\./.test(s = await bild(p)), s); await knopf(p); s = await W1(p);
  P.ok('Fund 4: frühere Woche zeigt jedes Training', /Woche 1\+ 14\. bis 18\. Dez\. \| Torso A ✓ Mo\., 14\. Dez\. · 60 min, Torso A ✓ Fr\., 18\. Dez\. · 60 min, Beine ✓ Mi\., 16\. Dez\. · 60 min, Torso B ↷ ausgelassen$/.test(s), s); fehler.push(...x.fehler); await x.browser.close();
  x = await auf(daten([['2026-12-14', 'a'], ['2026-12-16', 'b'], ['2026-12-22', 'c'], ['2026-12-30', 'a']]), { uhr: UHR(30) }); p = x.page;
  P.ok('Fund 5: volle Woche, dann Montag: die neue heißt auch nach dem ersten Training „seit Mo.“', /^Woche 2\+ seit Mo\., 28\. Dez\. \| Torso A ✓ Heute/.test(s = await bild(p)), s); await x.browser.close();
  x = await auf(daten([['2026-12-14', 'a'], ['2026-12-15', 'b'], ['2026-12-16', 'c'], ['2026-12-18', 'a']]), { uhr: UHR(18) }); p = x.page;
  P.ok('Gegenfall: in derselben Kalenderwoche weitertrainiert: seit dem Tag', /^Woche 2\+ seit heute \| Torso A ✓ Heute/.test(s = await bild(p)), s); await x.browser.close();

  /* Fund 6: am selben Tag in der alten und in der neuen Woche übersprungen */
  { const sprung = async (p, id) => { await p.click('#v-training .more[data-id="' + id + '"]'); await p.waitForTimeout(150); await p.click('#p-skip'); await p.waitForTimeout(250); };
    x = await auf(daten([['2026-12-14', 'a'], ['2026-12-16', 'c']]), FR); p = x.page; await sprung(p, 'b'); await knopf(p); await sprung(p, 'b'); s = await bild(p); P.ok('Fund 6: in beiden Wochen übersprungen', /^Woche 2\+ [^|]*\| Torso A ○ [^|]*Beine ↷ übersprungen/.test(s), s);
    await sprung(p, 'b'); s = await bild(p); P.ok('Fund 6: in der neuen zurückgenommen: die alte bleibt voll, kein „fortsetzen“', NEU.test(s) && !/\[/.test(s), s + JSON.stringify((await gespeichert(p)).K.sk)); fehler.push(...x.fehler); await x.browser.close(); }

  /* Fund 7: zwei Beginne ohne Training dazwischen (das vom 16. gelöscht) */
  x = await auf(daten([['2026-12-07', 'a']], { wo: { '2026-12-14': [], '2026-12-18': [] } }), FR); p = x.page; await knopf(p);
  P.ok('Fund 7: ein Tipp auf „fortsetzen“ genügt', /^Woche 1\+ seit Mo\., 7\. Dez\./.test(s = await bild(p)) && !(await gespeichert(p)).K.wo, s); fehler.push(...x.fehler); await x.browser.close();

  /* Schon vor v355: nach dem letzten Training übersprungen, ins Archiv, zurückgeholt */
  { const d = daten([['2026-12-07', 'a'], ['2026-12-14', 'b'], ['2026-12-16', 'c']], { sk: { '2026-12-15': { a: 1 } } }); d.K.plans.a.a = 1; x = await auf(d, FR); p = x.page; await p.click('#v-training [data-k="ordnen"]'); await p.waitForTimeout(100); await p.click('#o-gen [data-og="archiv"]'); await p.waitForTimeout(100); await p.click('#ar-list [data-ar="a"]'); await p.waitForTimeout(250); await blaetterZu(p);
    P.ok('zurückgeholte Einheit: altes Überspringen gilt nicht mehr', /Torso A ○ /.test(s = await bild(p)), s); fehler.push(...x.fehler); await x.browser.close(); }

  }
  await P.ende(null, fehler);
});
