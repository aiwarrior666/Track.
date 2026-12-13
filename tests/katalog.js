// Übungskatalog und „Übung wählen“ (Nacht 12./13.12., P1): der Block im Code, die Suche, das Anlegen aus dem Katalog, das Blatt der Übung mit Muskeln und Hinweis,
// „Übung bearbeiten“ (Gruppe, Bereich, Schritt), die geratene Gruppe und der rote Knopf im Fuß. Seine 15 Übungen und drei Einheiten kommen aus dem Block start-gym (sein Ja),
// die Einheiten der letzten Wochen sind ausgedacht.
const fs = require('fs'), path = require('path');
const { oeffnen, text, bereich, gespeichert, pruefer, lauf, tag } = require('./lib');

const HTML = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const BLOCK = (HTML.match(/<script type="text\/plain" id="katalog"[^>]*>([\s\S]*?)<\/script>/) || [])[1] || '';
const START = JSON.parse(HTML.match(/<script type="application\/json" id="start-gym"[^>]*>([\s\S]*?)<\/script>/)[1]);
const SEINE = Object.values(START.ex).map(x => x.n);
const MUSKELN = ['brust', 'lat', 'ruecken_oben', 'schulter_vorne', 'schulter_seite', 'schulter_hinten', 'bizeps', 'trizeps', 'unterarm', 'quadrizeps', 'beinbeuger', 'gesaess', 'waden', 'adduktoren', 'abduktoren', 'bauch', 'unterer_ruecken', 'nacken'];
/* Gruppe aus dem Namen bis P1 (Stand v282), zum Vergleich: Seine 15 Übungen müssen dieselbe Gruppe behalten */
const altGruppe = n => { n = n.toLowerCase(); return /bauch|crunch|beinheben|neck|nacken|schulter|seitheben/.test(n) ? '' : /bein|knie|waden|ausfallschritt|kreuzheben|abdukt|addukt/.test(n) ? 'beine' : /rudern|latzug|klimmz|pull|reverse/.test(n) ? 'ruecken'
  : /curl|trizeps|bizeps|stirnpress|dips/.test(n) ? 'arme' : /bank|brust|butterfly|liegest/.test(n) ? 'brust' : ''; };
/* Vergleich ohne Reihenfolge der Schlüssel */
const ordne = x => Array.isArray(x) ? x.map(ordne) : x && typeof x === 'object' ? Object.keys(x).sort().reduce((o, k) => (o[k] = ordne(x[k]), o), {}) : x;
const gleich = (a, b) => JSON.stringify(ordne(a)) === JSON.stringify(ordne(b));
const GNAME = { ruecken: 'Rücken', brust: 'Brust', arme: 'Arme', beine: 'Beine', '': 'Sonstige' };

/* Seine Übungen und Einheiten, dazu drei selbst getippte Namen (eine mit gespeicherter Gruppe), ein fester Schritt am Latzug und zwölf Einheiten im Wechsel A, Extremitäten, B.
   Latzug zuletzt 60×12, 60×12, 60×11: im Standard 8–12 oben angekommen, in 10–15 noch nicht. Klimmzüge und Dips ohne Zusatzgewicht. */
function daten() {
  const K = JSON.parse(JSON.stringify(START)); K.live = null; K.meta = {};
  Object.assign(K.ex, { x1: { n: 'Aufrechtes Rudern' }, x2: { n: 'Nordic Curls' }, x3: { n: 'Seitheben Maschine', g: 'brust' }, x4: { n: 'Curls Kabel', g: 'arme' } });
  K.ex.ap13.st = 5;
  K.plans.app2.items.push({ id: 'x3', sets: 3 });
  const W = { ap1: 40, ap2: 140, ap3: 0, ap4: 35, ap5: 25, ap6: 16, ap7: 80, ap8: 0, ap9: 60, ap10: 50, ap11: 45, ap12: 55, ap13: 60, ap14: 80, ap15: 50, x3: 20 }, P = ['app1', 'app2', 'app3'];
  for (let j = 12; j >= 1; j--) {
    const d = tag(j * 2), p = P[(12 - j) % 3];
    K.log[d] = {}; K.plans[p].items.forEach(it => { const w = W[it.id]; K.log[d][it.id] = it.id === 'ap13' ? [[w, 12], [w, 12], [w, 11]] : [[w, 10], [w, 9], [w, 8]]; });
    K.meta[d] = { plan: p, dur: 3600 };
  }
  return { S: { routines: [], running: null }, LY: {}, K };
}

lauf(async () => {
  const P = pruefer('Katalog');

  /* 1. Der Block selbst (ohne Browser) */
  const zeilen = BLOCK.split('\n').map(z => z.trim()).filter(z => z && z[0] !== '#'), L = zeilen.map(z => z.split('|'));
  const ids = L.map(f => f[0]), namen = L.map(f => f[1].trim().toLowerCase()), flags = f => f[11].split(/\s+/).filter(Boolean), wert = (f, k) => { const q = flags(f).find(x => x.startsWith(k + '=')); return q ? q.slice(k.length + 1) : null; };
  P.ok('Katalog: mindestens 213 Einträge, jede Zeile mit 12 Feldern', L.length >= 213 && L.every(f => f.length === 12), L.length + ' · ' + L.filter(f => f.length !== 12).map(f => f[0]).join(' '));
  P.ok('Kennungen eindeutig und in der Form a–z, 0–9, _', new Set(ids).size === ids.length && ids.every(i => /^[a-z0-9_]{1,40}$/.test(i)));
  P.ok('Namen eindeutig (ohne Groß und klein, ohne Leerzeichen am Rand)', new Set(namen).size === namen.length, namen.filter((n, i) => namen.indexOf(n) !== i).join(', '));
  const altFalsch = L.filter(f => { const a = (wert(f, 'alt') || '').split(',').filter(Boolean); return a.length < 2 || a.length > 4 || a.some(x => x === f[0] || ids.indexOf(x) < 0); });
  P.ok('Ersatz: je 2–4, jeder vorhanden, keiner zeigt auf sich selbst', !altFalsch.length, altFalsch.map(f => f[0]).join(' '));
  const muFalsch = L.filter(f => !f[3] || f[3].split(',').concat(f[4] ? f[4].split(',') : []).some(m => MUSKELN.indexOf(m) < 0));
  P.ok('Muskeln nur aus den 18, jeder Eintrag mit Hauptmuskel', !muFalsch.length, muFalsch.map(f => f[0]).join(' '));
  P.ok('Gruppe r, b, a, l oder leer (-)', L.every(f => ['r', 'b', 'a', 'l', '-'].indexOf(f[5]) >= 0));
  const wFalsch = L.filter(f => { if (flags(f).indexOf('sek') >= 0) return false; const w = f[9].split('-').map(Number); return !(w.length === 2 && w[0] >= 1 && w[1] <= 30 && w[0] < w[1]); });
  P.ok('Bereich 1–30 Wiederholungen (außer Zeitübungen)', !wFalsch.length, wFalsch.map(f => f[0] + ':' + f[9]).join(' '));
  const sFalsch = L.filter(f => { const s = Number(wert(f, 's')); return wert(f, 's') === null || !(s === 0 || (s >= 0.25 && s <= 25)); });
  P.ok('Schritt 0 oder 0,25–25 kg', !sFalsch.length, sFalsch.map(f => f[0]).join(' '));
  P.ok('Namen höchstens 39 Zeichen, Hinweise höchstens 75', L.every(f => f[1].length <= 39 && f[10].length <= 75), L.filter(f => f[1].length > 39 || f[10].length > 75).map(f => f[0]).join(' '));
  P.ok('seine 15 Übungen stehen wörtlich darin', SEINE.length === 15 && SEINE.every(n => L.some(f => f[1] === n)), SEINE.filter(n => !L.some(f => f[1] === n)).join(', '));

  /* 2. Übung wählen im Blatt „Einheit im Plan“ */
  const D = daten();
  const o = await oeffnen({ daten: D }), p = o.page;
  await bereich(p, 'training'); if (await p.$('#v-training .subtabs [data-v="kraft"]')) await p.click('#v-training .subtabs [data-v="kraft"]');
  await p.waitForTimeout(150);
  const zu = () => p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  const offen = sel => p.evaluate(q => { const d = document.querySelector(q); return d.open && !d.classList.contains('zu'); }, sel);
  const reihe = () => p.evaluate(() => [...document.querySelectorAll('#uw-list [data-uw="ex"], #uw-list [data-uw="kat"]')].map(b => b.querySelector('.l>span').textContent));
  const vorher = JSON.stringify((await gespeichert(p)).K);
  await p.click('#v-training [data-k="plan"][data-id="app1"]'); await p.waitForTimeout(150);
  await p.click('#p-add'); await p.waitForTimeout(120);
  P.ok('„Übung hinzufügen“ öffnet „Übung wählen“, der Fokus liegt in der Suche', await offen('#uwsheet') && await p.evaluate(() => document.activeElement.id === 'uw-q') && (await text(p, '#uw-title')) === 'Übung hinzufügen');
  P.ok('ohne Text: zuerst „Deine Übungen“, dann „Katalog“', (await text(p, '#uw-list h2.sec')) === 'Deine Übungen | Katalog', await text(p, '#uw-list h2.sec'));
  P.ok('seine Zeile zeigt rechts das Gewicht der letzten Einheit', /^Bankdrücken 80 kg$/.test(await text(p, '#uw-list [data-uw="ex"][data-id="ap14"]')), await text(p, '#uw-list [data-uw="ex"][data-id="ap14"]'));
  await p.fill('#uw-q', 'bank'); const rBank = await reihe();
  P.ok('„bank“: zuerst seine „Bankdrücken“, dann „Bankdrücken Kurzhantel“', rBank[0] === 'Bankdrücken' && rBank[1] === 'Bankdrücken Kurzhantel', rBank.slice(0, 4).join(' · '));
  await p.fill('#uw-q', 'bench'); const rBench = await reihe();
  P.ok('„bench“ (englisch): dieselben beiden vorn', rBench[0] === 'Bankdrücken' && rBench[1] === 'Bankdrücken Kurzhantel', rBench.slice(0, 4).join(' · '));
  await p.fill('#uw-q', 'ruecken'); const rUe = await reihe(); await p.fill('#uw-q', 'rücken'); const rU = await reihe();
  P.ok('„ruecken“ findet dasselbe wie „rücken“', rU.length > 0 && JSON.stringify(rUe) === JSON.stringify(rU), rUe.length + ' / ' + rU.length);
  await p.fill('#uw-q', 'schraegbank');
  P.ok('„schraegbank“ findet „Schrägbankdrücken“', (await reihe()).indexOf('Schrägbankdrücken') >= 0, (await reihe()).join(' · '));
  await p.fill('#uw-q', 'brust rudern');
  P.ok('Wörter in beliebiger Reihenfolge: „brust rudern“ findet seine „T-Bar Rudern mit Brustauflage weit“ und „Rudern mit Brustauflage eng“', (await reihe()).indexOf('T-Bar Rudern mit Brustauflage weit') >= 0 && (await reihe()).indexOf('Rudern mit Brustauflage eng') >= 0, (await reihe()).join(' · '));
  const ms = await p.evaluate(() => { const q = document.querySelector('#uw-q'); let max = 0; ['r', 'ru', 'rud', 'rude', 'ruder', 'rudern', 'rudern k'].forEach(v => { const t = performance.now(); q.value = v; q.dispatchEvent(new Event('input', { bubbles: true })); max = Math.max(max, performance.now() - t); }); return max; });
  P.ok('unter 30 ms je Tastendruck (gemessen: ' + ms.toFixed(1) + ' ms)', ms < 30);
  await p.fill('#uw-q', 'xyzq');
  P.ok('nichts gefunden: Hinweis und „neu anlegen“', (await text(p, '#uw-list .uw-leer')) === 'Nichts gefunden.' && (await text(p, '#uw-list [data-uw="neu"]')).includes('xyzq'));
  /* Muskel als Filter, „Gerät“ als zweite Reihe */
  await p.fill('#uw-q', ''); await p.click('#uw-f [data-v="schultern"]');
  const schulter = await reihe();
  P.ok('Filter „Schultern“: nur Schulterübungen (Seitheben, Schulterdrücken …)', schulter.length > 5 && schulter.some(n => /^Seitheben/.test(n)) && !schulter.some(n => /Bankdrücken|Latzug/.test(n)), schulter.slice(0, 6).join(' · '));
  P.ok('„Gerät“ zeigt seine Reihe erst auf Tipp', await p.evaluate(() => document.querySelector('#uw-g').hidden));
  await p.click('#uw-gb'); await p.click('#uw-g [data-v="kabel"]');
  const kabel = await reihe();
  P.ok('Gerät „Kabelzug“ mit „Schultern“: nur Kabelübungen der Schulter', kabel.length > 0 && kabel.every(n => /Kabel|Face Pull|Seil/i.test(n)), kabel.join(' · '));
  await p.click('#uw-g [data-v="kabel"]'); await p.click('#uw-f [data-v=""]');
  /* Chip-Reihen (Runde 2): Rechts steht ein Chip angeschnitten (sonst endet die Muskelreihe bei 390 px genau vor „Arme“), der gewählte steht ganz im Bild, auch nach „Alle n ›“ unter Bauch */
  const chips = sel => p.evaluate(q => { const f = document.querySelector(q), r = f.getBoundingClientRect(), W = r.width;
    const cs = [...f.children].map(c => { const b = c.getBoundingClientRect(); return { t: c.textContent, l: b.left - r.left, r: b.right - r.left, an: c.getAttribute('aria-pressed') === 'true' }; }), a = cs.find(c => c.an);
    return { schnitt: (cs.find(c => c.l <= W - 36 && c.r >= W + 8) || {}).t || '', an: a ? a.t : '', ganz: !!a && a.l >= 14 && a.r <= W - 23 }; }, sel);
  await p.click('#uw-gb'); await p.click('#uw-gb');   // Gerätreihe frisch (ungerollt), wie beim ersten Tipp auf „Gerät“
  const c390 = await chips('#uw-f'), g390 = await chips('#uw-g');
  P.ok('Muskel- und Gerätreihe bei 390 px: rechts ein Chip angeschnitten, „Alle“ ganz im Bild', c390.schnitt && g390.schnitt && c390.an === 'Alle' && c390.ganz, JSON.stringify([c390, g390]));
  await p.evaluate(() => [...document.querySelectorAll('#uw-list [data-uw="mus"]')].pop().click());
  const cBauch = await chips('#uw-f');
  P.ok('„Alle n ›“ unter Bauch: Der Chip „Bauch“ ist gedrückt und rollt ganz ins Bild', cBauch.an === 'Bauch' && cBauch.ganz, JSON.stringify(cBauch));
  await p.click('#uw-f [data-v=""]'); await p.setViewportSize({ width: 320, height: 700 }); await p.waitForTimeout(80);
  await p.click('#uw-gb'); await p.click('#uw-gb');
  const c320 = await chips('#uw-f'), g320 = await chips('#uw-g');
  P.ok('… bei 320 px ebenso angeschnitten, „Alle“ ganz im Bild', c320.schnitt && g320.schnitt && c320.an === 'Alle' && c320.ganz, JSON.stringify([c320, g320]));
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(80);

  /* 3. Aus dem Katalog anlegen; seine gleichnamige Übung wird nicht neu angelegt */
  await p.fill('#uw-q', 'seitheben kurz');
  await p.click('#uw-list [data-uw="kat"][data-c="seitheben_kh"]'); await p.waitForTimeout(150);
  let K1 = (await gespeichert(p)).K, neu = Object.keys(K1.ex).filter(id => !D.K.ex[id]);
  P.ok('„Seitheben Kurzhantel“ gewählt: genau eine neue Übung { n, c: seitheben_kh, st: 2 }, ohne Gruppe und Bereich', neu.length === 1 && gleich(K1.ex[neu[0]], { n: 'Seitheben Kurzhantel', c: 'seitheben_kh', st: 2 }), JSON.stringify(neu.map(i => K1.ex[i])));
  P.ok('das Blatt ist zu, die Übung steht in der Einheit', !(await offen('#uwsheet')) && (await text(p, '#p-items .prow b')).includes('Seitheben Kurzhantel'), await text(p, '#p-items .prow b'));
  await p.click('#p-add'); await p.waitForTimeout(100);
  P.ok('was schon in der Einheit steht, fehlt in der Liste', !(await reihe()).includes('Seitheben Kurzhantel') && !(await reihe()).includes('Butterfly weit'));
  await p.fill('#uw-q', 'Bankdrücken'); await p.press('#uw-q', 'Enter'); await p.waitForTimeout(150);
  K1 = (await gespeichert(p)).K;
  P.ok('„Bankdrücken“ gewählt: keine neue Übung, seine steht in der Einheit', Object.keys(K1.ex).length === Object.keys(D.K.ex).length + 1 && (await text(p, '#p-items .prow b')).endsWith('Bankdrücken'), await text(p, '#p-items .prow b'));
  /* „i“ zeigt die Katalogübung, „Hinzufügen“ übernimmt sie */
  await p.click('#p-add'); await p.waitForTimeout(100); await p.fill('#uw-q', 'face pull');
  await p.click('#uw-list [data-uw="info"][data-c="face_pulls"]'); await p.waitForTimeout(150);
  P.ok('„i“: Blatt der Katalogübung mit Muskeln, Gerät und Hinweis, „Hinzufügen“ unten, ohne „…“', await offen('#xsheet') && (await text(p, '#xs-title')) === 'Face Pulls' && (await text(p, '#x-kat .xk-m')).startsWith('Hintere Schulter') && (await text(p, '#x-kat .xk-g')) === 'Kabelzug' && (await text(p, '#x-kat .xk-t')).length > 10 && await p.isVisible('#x-add') && !(await p.isVisible('#xs-mehr')), await text(p, '#x-kat'));
  await p.click('#x-add'); await p.waitForTimeout(150);
  P.ok('„Hinzufügen“: beide Blätter zu, Face Pulls steht in der Einheit', !(await offen('#xsheet')) && !(await offen('#uwsheet')) && (await text(p, '#p-items .prow b')).endsWith('Face Pulls'), await text(p, '#p-items .prow b'));
  await p.click('#p-save'); await p.waitForTimeout(150);
  K1 = (await gespeichert(p)).K;
  const fp = Object.keys(K1.ex).find(id => K1.ex[id] && K1.ex[id].c === 'face_pulls');
  P.ok('gespeichert: Torso A mit den drei neuen am Ende, seine Übungen unverändert', K1.plans.app1.items.map(it => K1.ex[it.id].n).slice(-3).join(',') === 'Seitheben Kurzhantel,Bankdrücken,Face Pulls' && Object.keys(D.K.ex).every(id => gleich(K1.ex[id], D.K.ex[id])) && !!fp);

  /* 4. c übersteht Neuladen und Sicherung; eine Sicherung ohne c lädt unverändert */
  await p.reload(); await p.waitForTimeout(300);
  P.ok('nach dem Neuladen: c bleibt', (await gespeichert(p)).K.ex[neu[0]].c === 'seitheben_kh');
  const o2 = await oeffnen({}), q = o2.page;
  const mitC = { app: 'takt', v: 1, K: Object.assign({}, D.K, { ex: Object.assign({}, D.K.ex, { k1: { n: 'Face Pulls', c: 'face_pulls', st: 2.5 }, k2: { n: 'Kaputt', c: 'Nicht Gültig!' } }) }) };
  await bereich(q, 'heute'); await q.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(mitC)) }); await q.waitForTimeout(400);
  const K2 = (await gespeichert(q)).K;
  P.ok('Sicherung mit c eingelesen: c bleibt, eine ungültige Kennung fällt weg', K2.ex.k1 && K2.ex.k1.c === 'face_pulls' && K2.ex.k2 && !('c' in K2.ex.k2), JSON.stringify([K2.ex.k1, K2.ex.k2]));
  const ohneC = { app: 'takt', v: 1, K: D.K };
  const o3 = await oeffnen({}), r = o3.page;
  await bereich(r, 'heute'); await r.setInputFiles('#bk-file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(ohneC)) }); await r.waitForTimeout(400);
  P.ok('Sicherung ohne c (wie bis v282): Übungen tief gleich', gleich((await gespeichert(r)).K.ex, D.K.ex), JSON.stringify((await gespeichert(r)).K.ex).slice(0, 200));
  await o2.browser.close(); await o3.browser.close();

  /* 5. Blatt der Übung: seine „Bankdrücken“ (ohne c) zeigt Muskeln und Hinweis aus dem Katalog, ohne etwas zu speichern */
  await zu(); await bereich(p, 'training');
  const xAuf = async id => { await zu(); await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.waitForTimeout(80); await p.click('#osheet [data-o="uebungen"]'); await p.waitForTimeout(40);
    if (!(await p.isVisible('#osheet [data-k="ex"][data-id="' + id + '"]'))) { await p.click('#osheet [data-fold="uebungenAlt"]'); await p.waitForTimeout(80); }   // nicht in einem Plan: hinter „Weitere Übungen“
    await p.click('#osheet [data-k="ex"][data-id="' + id + '"]'); await p.waitForTimeout(150); await p.evaluate(() => document.querySelector('#osheet').close()); await p.waitForTimeout(50); };
  const st5 = await p.evaluate(() => localStorage.getItem('takt.v1'));
  await xAuf('ap14');
  P.ok('Bankdrücken: „Brust · Trizeps, vordere Schulter“, Gerät und Hinweis unter Kacheln und Graph', (await text(p, '#x-kat .xk-m')) === 'Brust · Trizeps, vordere Schulter' && (await text(p, '#x-kat .xk-g')) === 'Langhantel' && (await text(p, '#x-kat .xk-t')).length > 20 &&
    await p.evaluate(() => { const k = document.querySelector('#x-kat'), s = document.querySelector('#x-stats'), r = document.querySelector('#x-recap'); return s.compareDocumentPosition(k) & 4 && k.compareDocumentPosition(r) & 4; }), await text(p, '#x-kat'));
  P.ok('… und es wird nichts gespeichert (takt.v1 unverändert)', (await p.evaluate(() => localStorage.getItem('takt.v1'))) === st5);
  P.ok('Bearbeiten über „…“ oben rechts; unten kein Name, keine Gruppe, kein Löschen mehr', await p.isVisible('#xs-mehr') && !(await p.$('#xsheet input')) && !(await p.isVisible('#x-add')));
  await xAuf('ap8');
  P.ok('Klimmzüge ohne Gewicht: keine Spalte kg, „Kraft“ nicht doppelt (nur im Monat)', !!(await p.$('#x-recap .lt.okg')) && !(await p.$('#x-recap .lt:not(.okg)')) && !(await text(p, '#x-stats .fig')).includes('Kraft') && (await text(p, '#x-recap .figs .fig')).includes('Kraft'), await text(p, '#x-stats .fig'));
  P.ok('Spalten der Karte ohne kg: #, Wdh, 1RM', /^# Wdh/.test((await text(p, '#x-recap .lastx .lt-h')).split(' | ')[0]) && !(await text(p, '#x-recap .lastx .lt-h')).includes('kg'), await text(p, '#x-recap .lastx .lt-h'));

  /* 7. Gruppe: „Aufrechtes Rudern“ → Sonstige, „Nordic Curls“ → Beine, seine 15 wie bisher (Liste „Deine Übungen“ in einer neuen Einheit) */
  await zu(); await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.waitForTimeout(80); await p.click('#o-add'); await p.waitForTimeout(100); await p.click('#p-add'); await p.waitForTimeout(100);
  const gruppen = await p.evaluate(() => { const h = [...document.querySelectorAll('#uw-list h2.sec')].find(x => x.textContent.startsWith('Deine')), m = {}; let g = '';
    [...h.nextElementSibling.children].forEach(li => { if (li.classList.contains('grp')) g = li.textContent; else m[li.querySelector('.l>span').textContent] = g; }); return m; });
  const seineFalsch = SEINE.filter(n => gruppen[n] !== GNAME[altGruppe(n)]);
  P.ok('seine 15 Übungen in derselben Gruppe wie bis v282', !seineFalsch.length, seineFalsch.map(n => n + ':' + gruppen[n]).join(', '));
  P.ok('„Aufrechtes Rudern“ unter Sonstige, „Nordic Curls“ unter Beine, gespeicherte Gruppe gilt (Seitheben Maschine: Brust)', gruppen['Aufrechtes Rudern'] === 'Sonstige' && gruppen['Nordic Curls'] === 'Beine' && gruppen['Seitheben Maschine'] === 'Brust' && gruppen['Seitheben Kurzhantel'] === 'Sonstige', JSON.stringify(gruppen));
  await zu();

  /* 6. Übung bearbeiten */
  const ex = async id => (await gespeichert(p)).K.ex[id];
  const ubAuf = async id => { await xAuf(id); await p.click('#xs-mehr'); await p.waitForTimeout(120); };
  await ubAuf('x3');
  P.ok('„…“ öffnet „Übung bearbeiten“: Name, Gruppe (5), Wiederholungen, Schritt, Katalog', await offen('#ubsheet') && (await p.inputValue('#ub-name')) === 'Seitheben Maschine' && (await text(p, '#ub-grp .chip')) === 'Rücken | Brust | Arme | Beine | Sonstige' &&
    (await text(p, '#ub-wdh .chip')) === 'Standard | 3–6 | 5–8 | 6–10 | 8–12 | 10–15 | 12–20 | 15–20' && (await text(p, '#ub-st .chip')).startsWith('Automatisch | 0,5 | 1 | 1,25 | 2 | 2,5 | 5 | 10') && (await text(p, '#ub-mehr')).includes('Katalog'), await text(p, '#ub-wdh .chip'));
  P.ok('Gruppe vorgewählt: die gespeicherte (Brust); Katalog: Seitheben Maschine', (await text(p, '#ub-grp [aria-pressed="true"]')) === 'Brust' && (await text(p, '#ub-mehr [data-ub="kat"]')).includes('Seitheben Maschine'), await text(p, '#ub-mehr'));
  P.ok('mit Sätzen: kein Schalter „Mit eigenem Körper“ (er änderte die Bedeutung alter Einheiten)', !(await p.$('#ub-mehr [data-ub="bw"]')));
  await p.click('#ub-grp [data-v=""]'); await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('Gruppe → Sonstige: g fällt weg (geraten wäre ohnehin keine)', gleich(await ex('x3'), { n: 'Seitheben Maschine' }), JSON.stringify(await ex('x3')));
  P.ok('„Übung bearbeiten“ zu, das Blatt der Übung bleibt', !(await offen('#ubsheet')) && await offen('#xsheet'));
  await ubAuf('ap6'); await p.click('#ub-grp [data-v=""]'); await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('Hammer Curls → Sonstige: g „sonst“ (sonst würde Arme geraten)', (await ex('ap6')).g === 'sonst', JSON.stringify(await ex('ap6')));
  const st6 = JSON.stringify((await gespeichert(p)).K.ex);
  await ubAuf('ap14');
  await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('Speichern ohne Änderung ändert nichts', JSON.stringify((await gespeichert(p)).K.ex) === st6);
  await ubAuf('ap13');
  P.ok('Latzug: Schritt 5 vorgewählt, Wiederholungen „Standard“', (await text(p, '#ub-st [aria-pressed="true"]')) === '5' && (await text(p, '#ub-wdh [aria-pressed="true"]')) === 'Standard');
  await p.click('#ub-wdh [data-v="1015"]'); await p.click('#ub-save'); await p.waitForTimeout(150);
  let lz = await ex('ap13');
  P.ok('Wiederholungen 10–15: zu 10, z 15', lz.zu === 10 && lz.z === 15 && lz.st === 5, JSON.stringify(lz));
  await zu(); await p.click('#v-training [data-k="start"][aria-label^="Torso B"]'); await p.waitForTimeout(300);
  const emp = await text(p, '#l-emp');
  P.ok('im Training: Empfehlung im neuen Bereich (60 kg, 10–15 Wdh statt mehr Gewicht)', /^Empfehlung 60 kg × 1[0-5]$/.test(emp) && +emp.split('× ')[1] > 12, emp);
  await p.click('#l-del'); await p.click('#l-del'); await p.waitForTimeout(150);
  await ubAuf('ap13'); P.ok('Bereich 10–15 vorgewählt', (await text(p, '#ub-wdh [aria-pressed="true"]')) === '10–15');
  await p.click('#ub-wdh [data-v="0"]'); await p.click('#ub-st [data-v="0"]'); await p.click('#ub-save'); await p.waitForTimeout(150);
  lz = await ex('ap13');
  P.ok('„Standard“ entfernt zu und z, „Automatisch“ entfernt st', gleich(lz, { n: 'Latzug weit mit Obergriff' }), JSON.stringify(lz));
  /* Umbenennen hält die Verbindung zum Katalog fest; ein schon vergebener Name geht nicht */
  await ubAuf('ap14'); await p.fill('#ub-name', 'Latzug weit mit Obergriff'); await p.click('#ub-save'); await p.waitForTimeout(100);
  P.ok('Name einer anderen Übung: Hinweis, nichts gespeichert', (await text(p, '#ub-err')) === 'Eine Übung mit diesem Namen gibt es schon.' && (await ex('ap14')).n === 'Bankdrücken');
  await p.fill('#ub-name', 'Bankdrücken schwer'); await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('umbenannt: c hält den Katalog fest, Muskeln bleiben', gleich(await ex('ap14'), { n: 'Bankdrücken schwer', c: 'bankdruecken' }) && (await text(p, '#xs-title')) === 'Bankdrücken schwer' && (await text(p, '#x-kat .xk-m')).startsWith('Brust'), JSON.stringify(await ex('ap14')));
  /* Derselbe Eintrag noch einmal (Runde 2): Beinpresse hängt über den Namen am Katalog; der Eintrag mit Haken ändert nichts, hin und zurück schreibt kein c */
  await ubAuf('ap2'); await p.click('#ub-mehr [data-ub="kat"]'); await p.waitForTimeout(120); await p.fill('#uw-q', 'beinpresse');
  P.ok('Katalog: der zugeordnete Eintrag trägt den Haken', !!(await p.$('#uw-list [data-uw="kat"][data-c="beinpresse"][aria-current="true"]')));
  await p.click('#uw-list [data-uw="kat"][data-c="beinpresse"]'); await p.waitForTimeout(120); await p.click('#ub-close'); await p.waitForTimeout(120);
  P.ok('… ihn noch einmal getippt: Das Kreuz schließt ohne „Noch nicht gespeichert“, nichts geschrieben', !(await offen('#ubsheet')) && gleich(await ex('ap2'), { n: 'Beinpresse' }), JSON.stringify(await ex('ap2')));
  await p.click('#xs-mehr'); await p.waitForTimeout(120); await p.click('#ub-mehr [data-ub="kat"]'); await p.waitForTimeout(120); await p.fill('#uw-q', 'hackenschmidt');
  await p.click('#uw-list [data-uw="kat"][data-c="hackenschmidt"]'); await p.waitForTimeout(120);
  await p.click('#ub-mehr [data-ub="kat"]'); await p.waitForTimeout(120); await p.fill('#uw-q', 'beinpresse'); await p.click('#uw-list [data-uw="kat"][data-c="beinpresse"]'); await p.waitForTimeout(120);
  await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('… zu „Hackenschmidt“ und zurück, gespeichert: kein c', gleich(await ex('ap2'), { n: 'Beinpresse' }), JSON.stringify(await ex('ap2')));
  await zu();
  /* Katalog wechseln und lösen */
  await ubAuf('x1'); await p.click('#ub-mehr [data-ub="kat"]'); await p.waitForTimeout(120);
  P.ok('Katalog: „Übung wählen“ nur mit dem Katalog, oben „Ohne Katalog“', await offen('#uwsheet') && (await text(p, '#uw-title')) === 'Katalog' && !(await p.$('#uw-list [data-uw="ex"]')) && !!(await p.$('#uw-list [data-uw="ohne"]')));
  await p.fill('#uw-q', 'aufrechtes rudern kabel'); await p.click('#uw-list [data-uw="kat"][data-c="aufrechtes_rudern_kabel"]'); await p.waitForTimeout(120);
  P.ok('Eintrag gewählt: steht in der Zeile, Gruppe folgt (Sonstige)', (await text(p, '#ub-mehr [data-ub="kat"]')).includes('Aufrechtes Rudern Kabel') && (await text(p, '#ub-grp [aria-pressed="true"]')) === 'Sonstige', await text(p, '#ub-mehr'));
  await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('gespeichert: c aufrechtes_rudern_kabel, keine Gruppe', gleich(await ex('x1'), { n: 'Aufrechtes Rudern', c: 'aufrechtes_rudern_kabel' }), JSON.stringify(await ex('x1')));
  await ubAuf('x1'); await p.click('#ub-mehr [data-ub="kat"]'); await p.waitForTimeout(120); await p.click('#uw-list [data-uw="ohne"]'); await p.waitForTimeout(100); await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('„Ohne Katalog“: c „_“ (sonst fände der Name den Eintrag wieder), keine Muskeln im Blatt', gleich(await ex('x1'), { n: 'Aufrechtes Rudern', c: '_' }) && !(await text(p, '#x-kat .xk-m')), JSON.stringify(await ex('x1')));
  /* Ungespeichertes: das Kreuz warnt einmal */
  await ubAuf('x2'); await p.click('#ub-grp [data-v="arme"]'); await p.click('#ub-close'); await p.waitForTimeout(80);
  P.ok('geändert und Kreuz: Blatt bleibt mit Hinweis, zweites Kreuz verwirft', await offen('#ubsheet') && (await text(p, '#ub-err')).startsWith('Noch nicht gespeichert'));
  await p.click('#ub-close'); await p.waitForTimeout(120);
  P.ok('verworfen: nichts gespeichert', gleich(await ex('x2'), { n: 'Nordic Curls' }) && !(await offen('#ubsheet')));
  /* Noch ohne Sätze: „Mit eigenem Körper“ einschalten */
  await ubAuf('x2'); await p.click('#ub-mehr [data-ub="bw"]');
  P.ok('ohne Sätze: Schalter „Mit eigenem Körper“ da und schaltbar', (await p.getAttribute('#ub-mehr [data-ub="bw"]', 'aria-checked')) === 'true');
  await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('gespeichert: bw 1', gleich(await ex('x2'), { n: 'Nordic Curls', bw: 1 }), JSON.stringify(await ex('x2')));
  /* Löschen mit zweitem Tipp */
  await ubAuf('x2'); await p.click('#ub-del');
  P.ok('„Übung löschen“ fragt nach', (await text(p, '#ub-del')) === 'Wirklich löschen? Noch einmal tippen.' && !!(await ex('x2')));
  await p.click('#ub-del'); await p.waitForTimeout(150);
  P.ok('zweiter Tipp: gelöscht (null), beide Blätter zu', (await gespeichert(p)).K.ex.x2 === null && !(await offen('#ubsheet')) && !(await offen('#xsheet')));

  /* Abnahme P1, Runde 1: Suche mit ü als u, englisch ohne Leerzeichen, Kürzel; genauer Name trotz Filter; „neu anlegen“ für ausgeblendete Katalognamen; „Schon in dieser Einheit.“ */
  await zu(); await p.click('#v-training [data-k="plan"][data-id="app1"]'); await p.waitForTimeout(150); await p.click('#p-add'); await p.waitForTimeout(100);
  await p.fill('#uw-q', 'Klimmzug');
  P.ok('„Klimmzug“ findet „Klimmzüge“ (ü auch als u)', (await reihe()).indexOf('Klimmzüge') >= 0, (await reihe()).slice(0, 4).join(' · '));
  await p.fill('#uw-q', 'pullup');
  P.ok('„pullup“ findet „Klimmzüge“ (englischer Name ohne Leerzeichen)', (await reihe()).indexOf('Klimmzüge') >= 0, (await reihe()).slice(0, 4).join(' · '));
  await p.fill('#uw-q', 'kh'); const rKh = await reihe();
  P.ok('„kh“ findet Kurzhantel-Übungen, keine mit Langhantel', rKh.indexOf('Bankdrücken Kurzhantel') >= 0 && rKh.indexOf('Schrägbankdrücken') < 0, rKh.slice(0, 4).join(' · '));
  await p.fill('#uw-q', 'Schräge Brustpresse');
  P.ok('Name einer Übung, die schon in der Einheit steht: „Schon in dieser Einheit.“, kein „neu anlegen“', (await text(p, '#uw-list .uw-leer')) === 'Schon in dieser Einheit.' && !(await p.$('#uw-list [data-uw="neu"]')), await text(p, '#uw-list'));
  await p.click('#uw-f [data-v="beine"]'); await p.fill('#uw-q', 'Latzug eng');
  P.ok('genauer Katalogname trotz Filter „Beine“: die Zeile steht da, kein „neu anlegen“', (await reihe())[0] === 'Latzug eng' && !(await p.$('#uw-list [data-uw="neu"]')) && !(await p.$('#uw-list .uw-leer')), await text(p, '#uw-list'));
  await p.click('#uw-f [data-v=""]'); await p.fill('#uw-q', 'Unterarmstütz');
  P.ok('ausgeblendete Zeitübung „Unterarmstütz“: „neu anlegen“ ist da', (await text(p, '#uw-list [data-uw="neu"]')).includes('Unterarmstütz'), await text(p, '#uw-list'));
  const nEx = Object.keys((await gespeichert(p)).K.ex).length;
  await p.click('#uw-list [data-uw="neu"]'); await p.waitForTimeout(150);
  let Kp = (await gespeichert(p)).K; const ua = Object.keys(Kp.ex).find(id => Kp.ex[id] && Kp.ex[id].n === 'Unterarmstütz');
  P.ok('… legt genau eine Übung { n } an, ohne Katalog-Kennung, das Blatt geht zu', Object.keys(Kp.ex).length === nEx + 1 && !!ua && gleich(Kp.ex[ua], { n: 'Unterarmstütz' }) && !(await offen('#uwsheet')), JSON.stringify(Kp.ex[ua]));
  await zu();
  /* Gruppe: erneuter Tipp auf die schon gewählte (gespeicherte) Gruppe ändert nichts, auch nicht über einen Umweg */
  await ubAuf('x4'); await p.click('#ub-grp [data-v="arme"]'); await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('gespeicherte Gruppe Arme, noch einmal „Arme“ getippt: g bleibt', gleich(await ex('x4'), { n: 'Curls Kabel', g: 'arme' }), JSON.stringify(await ex('x4')));
  await ubAuf('x4'); await p.click('#ub-grp [data-v="brust"]'); await p.click('#ub-grp [data-v="arme"]'); await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('… über „Brust“ zurück zu „Arme“: g bleibt', gleich(await ex('x4'), { n: 'Curls Kabel', g: 'arme' }), JSON.stringify(await ex('x4')));
  /* Umbenennen auf einen Katalognamen: die Zuordnung folgt dem neuen Namen */
  await ubAuf('ap10'); await p.fill('#ub-name', 'Rudern Kabel sitzend'); await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('über den Namen verknüpft, umbenannt in einen Katalognamen: kein c, das Blatt zeigt den neuen Eintrag', gleich(await ex('ap10'), { n: 'Rudern Kabel sitzend' }) && (await text(p, '#x-kat .xk-g')) === 'Kabelzug', JSON.stringify(await ex('ap10')) + ' · ' + await text(p, '#x-kat'));
  await ubAuf(neu[0]); await p.fill('#ub-name', 'Seitheben Kabel'); await p.click('#ub-save'); await p.waitForTimeout(150);
  P.ok('aus dem Katalog angelegt (c), umbenannt in einen anderen Katalognamen: c fällt weg, der Name verknüpft', gleich(await ex(neu[0]), { n: 'Seitheben Kabel', st: 2 }) && (await text(p, '#x-kat .xk-g')).startsWith('Kabelzug'), JSON.stringify(await ex(neu[0])));
  /* Zeile „Katalog“ bei 320 px mit dem längsten Namen: nichts läuft über, „Katalog“ bleibt ganz lesbar */
  await p.setViewportSize({ width: 320, height: 700 });
  await ubAuf('x4'); await p.click('#ub-mehr [data-ub="kat"]'); await p.waitForTimeout(120);
  await p.fill('#uw-q', 'trizepsdrücken über dem kopf kurzhantel'); await p.click('#uw-list [data-uw="kat"][data-c="trizeps_ueberkopf_kh"]'); await p.waitForTimeout(120);
  const katZeile = await p.evaluate(() => { const b = document.querySelector('#ub-mehr [data-ub="kat"]'), l = b.querySelector('.l'), v = b.querySelector('b'), s = v.querySelector('span');
    return { passt: b.scrollWidth <= b.clientWidth, frei: l.getBoundingClientRect().right <= v.getBoundingClientRect().left, ganz: l.scrollWidth <= l.clientWidth + 1, kurz: s.scrollWidth > s.clientWidth, schrift: getComputedStyle(v).fontFamily === getComputedStyle(l).fontFamily }; });
  P.ok('Zeile „Katalog“ bei 320 px: nichts läuft über, Beschriftung frei, langer Name endet mit …, Schrift des Texts', katZeile.passt && katZeile.frei && katZeile.ganz && katZeile.kurz && katZeile.schrift, JSON.stringify(katZeile));
  await p.click('#ub-close'); await p.click('#ub-close'); await p.waitForTimeout(120);
  await p.setViewportSize({ width: 390, height: 844 });

  /* 8. Roter Knopf im Fuß (H1): Die Mitte trifft den Knopf, nichts liegt darüber */
  await zu(); await p.click('#v-training [data-k="plan"][data-id="app2"]'); await p.waitForTimeout(150);
  const trifft = sel => p.evaluate(q => { const b = document.querySelector(q); b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)) && !!b.closest('.fuss'); }, sel);
  P.ok('Einheit im Plan: „Aus dem Plan löschen“ im Fuß unter „Speichern“, die Mitte trifft den Knopf', await trifft('#p-del'));
  P.ok('ein Blatt direkt über der Seite trägt nicht „oben“ (N10)', await p.evaluate(() => !document.querySelector('#psheet').classList.contains('oben')));
  /* Die Liste zeigt die Einheiten des Monats, den Gym gerade zeigt; die jüngste liegt vor zwei Tagen, am 1. und 2. also im Vormonat (Grenztage) */
  await zu(); if (tag(2).slice(0, 7) < tag(0).slice(0, 7)) { await p.click('#v-training .mnav [data-m="prev"]'); await p.waitForTimeout(80); }
  await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.waitForTimeout(80); await p.click('#osheet [data-o="einheiten"]'); await p.waitForTimeout(40);
  await p.click('#osheet [data-k="day"]'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('#osheet').close());
  P.ok('Einheit ändern: „Einheit löschen“ im Fuß, die Mitte trifft den Knopf', await trifft('#k-del'));
  P.ok('… „Weiter trainieren“ steht im Blatt, nicht im Fuß (der Fuß hat höchstens zwei Knöpfe)', await p.evaluate(() => !document.querySelector('#k-weiter').closest('.fuss') && document.querySelectorAll('#ksheet .fuss button').length === 2));
  /* Gestapelte Blätter hell (N10): das obere trägt die Klasse „oben“ */
  await p.click('#k-add'); await p.waitForTimeout(100);
  P.ok('… „Übung wählen“ über „Einheit ändern“ trägt „oben“', await p.evaluate(() => document.querySelector('#uwsheet').classList.contains('oben')));

  /* 9. Verworfen (Runde 2): Eine Katalogübung, die nur angetippt wurde, fällt mit dem Verwerfen wieder weg (Plan und Training); seine Übungen bleiben, wie sie sind */
  /* Vorher einmal Plan auf und zu: Was frühere Schritte angelegt und über close() von außen (zu) stehen ließen, räumt das Schließen jetzt weg (Unterarmstütz) */
  await zu(); await p.click('#v-training [data-k="plan"][data-id="app3"]'); await p.waitForTimeout(150); await p.click('#ps-close'); await p.waitForTimeout(200);
  const exVor = JSON.stringify((await gespeichert(p)).K.ex), hip = async () => { await p.fill('#uw-q', 'hip thrust'); await p.click('#uw-list [data-uw="kat"][data-c="hip_thrust"]'); await p.waitForTimeout(120); };
  const nurWerte = ex => JSON.stringify(Object.keys(ex).filter(id => ex[id]).sort().map(id => [id, ex[id]]));
  await p.click('#v-training [data-k="plan"][data-id="app3"]'); await p.waitForTimeout(150); await p.click('#p-add'); await p.waitForTimeout(100); await hip();
  const exMit = (await gespeichert(p)).K.ex, hipId = Object.keys(exMit).find(id => exMit[id] && exMit[id].n === 'Hip Thrust');
  await p.click('#ps-close'); await p.click('#ps-close'); await p.waitForTimeout(200);
  let exNach = (await gespeichert(p)).K.ex;
  P.ok('Einheit im Plan: Hip Thrust angetippt, dann verworfen: Die Übung ist wieder weg, alle anderen tief gleich', !!hipId && !exNach[hipId] && nurWerte(exNach) === nurWerte(JSON.parse(exVor)), hipId + ' · ' + JSON.stringify(exNach[hipId]));
  await p.click('#v-training [data-k="start"][aria-label^="Torso B"]'); await p.waitForTimeout(300);
  await p.click('#lsheet .lx-tab[data-la="addx"]'); await p.waitForTimeout(100); await hip();
  await p.click('#ls-close'); await p.waitForTimeout(200);
  const exLive = (await gespeichert(p)).K.ex, hipL = Object.keys(exLive).find(id => exLive[id] && exLive[id].n === 'Hip Thrust');
  P.ok('im Training angelegt, Training nur zugeklappt: Die Übung bleibt', !!hipL);
  await p.click('#v-training [data-k="live"]'); await p.waitForTimeout(200);
  await p.click('#l-del'); await p.click('#l-del'); await p.waitForTimeout(250);
  exNach = (await gespeichert(p)).K.ex;
  P.ok('… Training verworfen: Die Übung ist wieder weg, alle anderen tief gleich', !!hipL && !exNach[hipL] && nurWerte(exNach) === nurWerte(JSON.parse(exVor)), JSON.stringify(exNach[hipL]));
  const Kende = (await gespeichert(p)).K;
  P.ok('seine Pläne und ihre Reihenfolge blieben (außer den drei Übungen in Torso A)', ['app2', 'app3'].every(id => JSON.stringify(JSON.parse(vorher).plans[id].items) === JSON.stringify(Kende.plans[id].items)));
  await P.ende(o.browser, o.fehler);
});
