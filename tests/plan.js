// Trainingsplan (großer Umbau 25.12.): der Generator für Gym und Laufen, „Deine Woche“, die Karte auf Heute und der Plan-Check.
// (1) Rechenkern in Node: werkzeug/trainingsplan prüft mit eigener Fassung der Regeln alle Tage × Ziele und ein Jahr mit Ausfällen; Mutationsprobe: absichtlich verdorbene Regeln müssen auffallen;
// (2) Bedienung: Fragen, Vorschau, Übernehmen, Rückgängig, Neuladen, Sicherung; (3) Karte auf Heute in allen Zuständen; (4) verschieben, überspringen, neu legen, krank, neue Woche, leichte Woche;
// (5) gekürzte Einheit, Art eines Laufs von der Uhr; (6) Plan-Check gegen eine eigene Zählung; (7) alte Daten bleiben gleich, kaputte Daten stören nicht; 320 px, Tippflächen.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { APP, oeffnen, text, bereich, gespeichert, blaetterZu, einstellungen, pruefer, lauf } = require('./lib');
const START = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'start-gym.json'), 'utf8')), HTML = path.resolve(__dirname, '..', 'index.html'), WZ = path.resolve(__dirname, 'werkzeug/trainingsplan');
const PL = Object.keys(START.plans), MO = '2026-12-07', TAGE = [75, 0, 90, 75, 45, 90, 60];
const key = (mo, d) => { const x = new Date(mo + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); };
const ordne = x => Array.isArray(x) ? x.map(ordne) : x && typeof x === 'object' ? Object.keys(x).sort().reduce((o, k) => (o[k] = ordne(x[k]), o), {}) : x, gleich = (a, b) => JSON.stringify(ordne(a)) === JSON.stringify(ordne(b));
const huelle = () => { window.__post = []; window.webkit = { messageHandlers: { track: { postMessage: q => window.__post.push(JSON.parse(JSON.stringify(q))) } } }; };
/* Fünf Wochen Gym (Mo Torso A, Mi Extremitäten, Sa Torso B) und Läufe (Fr hart, So locker), bis zur Woche vor MO */
function daten(plan, aend) {
  const K = { ex: JSON.parse(JSON.stringify(START.ex)), plans: JSON.parse(JSON.stringify(START.plans)), log: {}, meta: {}, live: null }, runs = {};
  for (let w = 1; w <= 5; w++) {
    [[0, 0, 4500], [2, 1, 5100], [5, 2, 5400]].forEach(([d, p, dur]) => { const t = key(MO, d - 7 * w); K.log[t] = {}; K.plans[PL[p]].items.forEach(it => { K.log[t][it.id] = Array.from({ length: it.sets }, (_, i) => [60 - w, 12 - i]); }); K.meta[t] = { dur, plan: PL[p] }; });
    runs['z' + w] = { d: key(MO, 6 - 7 * w), m: 8000, s: 2880, hr: 138, a: 'z2' }; runs['h' + w] = { d: key(MO, 4 - 7 * w), m: 6000, s: 2000, hr: 162, a: 'is', iv: [[800, 240], [800, 240], [800, 240]] };
  }
  const d = { S: { routines: [], running: null }, LY: {}, T: { runs }, K, E: {} }; if (plan) d.T.tp = plan; if (aend) aend(d); return d;
}
const E = (i, d, o) => Object.assign({ i, d }, o), G = (i, d, p, m, o) => E(i, d, Object.assign({ a: 'g', p: PL[p], n: START.plans[PL[p]].n, b: p === 1 ? 2 : 0, o: p === 1 ? 0 : 1, m }, o));
const ANT = { z: 'b', lz: 'fit', tage: TAGE, n: [3, 2], mu: {}, sch: [], e: 'f', o: 's', gym: 'mein', ne: 3 };
const HART = { a: 'l', t: 'is', h: 1, m: 34, km: 6.4, iv: [3, 240, 180, 16] }, LANG = { a: 'l', t: 'z2', l: 1, m: 50, km: 8.4 };
const plan = (s, o) => Object.assign({ ab: MO, g: ANT, w: { [MO]: { b: 1, f: 1, h: [], s } } }, o);
const WOCHE = [G('g1', 0, 0, 75), G('g2', 2, 1, 85), E('l5', 4, HART), G('g3', 5, 2, 90), E('l4', 6, LANG)];
/* Die harten Regeln noch einmal, unabhängig: 48 Stunden von den Beinen bis zum harten Lauf, Beine nie am Tag eines harten oder langen Laufs, harte Läufe und Beintage nie an Nachbartagen, ein Tag frei */
function regeln(s) {
  const f = [], l = s.filter(q => !q.x); l.forEach((a, i) => l.forEach((b, j) => { if (i === j || b.d < a.d) return; const v = b.d - a.d;
    if (a.b === 2 && b.h && v < 2) f.push('hart ' + v + ' nach Beinen'); if (a.h && b.b === 2 && v === 0) f.push('Beine am harten Tag'); if (a.h && b.h && v < 2) f.push('zweimal hart'); if (a.b && b.b && v < 2) f.push('zweimal Beine'); if (((a.b === 2 && b.l) || (b.b === 2 && a.l)) && !v) f.push('langer Lauf am Beintag'); if (a.a === b.a && !v && i < j) f.push('zweimal ' + a.a); }));
  if (new Set(l.map(q => q.d)).size > 6) f.push('kein Tag frei'); return f;
}
const node = (datei, env) => { try { return execFileSync(process.execPath, [path.join(WZ, datei)], { env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: 110000 }); } catch (e) { return 'ABBRUCH ' + String(e.stdout || e.message).slice(0, 300); } };
const karte = p => text(p, '#v-heute .tp .tp-t'), wo = async p => (await gespeichert(p)).T.tp.w, uhr = (d, h, m) => { const [y, mo, t] = key(MO, d).split('-').map(Number); return new Date(y, mo - 1, t, h, m || 0); };
const tippTag = async (p, i, m) => { await p.click('#tpsheet [data-tf="tag"][data-v="' + i + '"]'); await p.waitForTimeout(80); await p.click('#z-list [data-zv="' + m + '"]'); await p.waitForTimeout(80); };

lauf(async () => {
  const P = pruefer('Trainingsplan'), F = [], auf = async (o) => { const x = await oeffnen(Object.assign({ zone: 'Europe/Berlin' }, o)); return x; }, zu = async x => { x.fehler.forEach(f => F.push(f)); await x.browser.close(); };

  /* (1) Rechenkern */
  { const a = node('pruefen.js'), b = node('jahr.js'); P.ok('Kern: alle Tage × Ziele, acht Wochen: keine Regel verletzt', /keine Regel verletzt/.test(a) && /leere Wochen 0/.test(a), a.slice(0, 600));
    P.ok('Kern: ein Jahr mit Ausfällen, Verschieben, Neulegen, Krankheit: alle Regeln gehalten', /alle Regeln gehalten/.test(b), b.slice(0, 600));
    /* Mutationsprobe: Findet die Prüfung überhaupt etwas? Je eine Regel im Kern verdorben */
    const T = fs.readFileSync(HTML, 'utf8'), MU = [['Beine und harter Lauf', "if (a.b === 2 && b.h) return 'bein-hart';", ''], ['zwei harte Läufe', "if (a.h && b.h) return 'hart-hart';", ''], ['zwei Beintage', "if (a.b && b.b) return 'bein-bein';", ''], ['10 Prozent', ': ref < 8 ? 1.1 : 1.08;', ': ref < 8 ? 1.25 : 1.2;'], ['ein freier Tag', 'const tageMax = 6,', 'const tageMax = 7,'], ['vor dem Rennen', "if (v < 3 && b.t === 'wk' && (a.b === 2 || a.h)) return 'rennen';", '']], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-'));
    MU.forEach(([n, alt, neu], i) => { const da = T.split(alt).length === 2, f = path.join(tmp, i + '.html'); if (da) fs.writeFileSync(f, T.replace(alt, () => neu)); const r = da ? node('pruefen.js', { APP: f, SCHRITT: '3' }) + (n === 'ein freier Tag' ? node('jahr.js', { APP: f }) : '') : ''; P.ok('Mutationsprobe „' + n + '“ fällt auf', da && /BRUCH/.test(r), da ? r.slice(0, 200) : 'Stelle im Kern nicht gefunden'); });
    fs.rmSync(tmp, { recursive: true, force: true }); }

  /* (2) Fragen, Vorschau, Übernehmen mit seinen Einheiten */
  { const x = await auf({ uhr: uhr(0, 8), daten: daten() }), p = x.page, vor = await gespeichert(p);
    P.ok('ohne Plan: keine Karte auf Heute, kein Feld tp in den Daten', !(await p.$('#v-heute .tp')) && !('tp' in vor.T));
    await bereich(p, 'training'); await p.click('#v-training .subtabs [data-v="kraft"]'); await p.click('#v-training [data-tp="planen"]'); await p.waitForTimeout(200);
    P.ok('Vorwahl aus seinen Wochen: Beides, seine Einheiten, Montag, Mittwoch, Freitag, Samstag und Sonntag belegt', await p.evaluate(() => ['[data-tf="z"][data-v="b"]', '[data-tf="gym"][data-v="mein"]', '[data-tf="lz"][data-v="fit"]'].every(q => document.querySelector('#tpsheet ' + q).getAttribute('aria-pressed') === 'true')) && (await text(p, '#tpsheet .tp-tage u')).split(' | ').map(v => v === '–' ? 0 : 1).join('') === '1010111', await text(p, '#tpsheet .tp-tage u'));
    for (let i = 0; i < 7; i++) await tippTag(p, i, [75, 0, 90, 0, 45, 90, 60][i]);
    await p.click('#tp-los'); await p.waitForTimeout(150); const v = await text(p, '#tp-body .tp-l li');
    P.enthaelt('Vorschau: seine drei Einheiten und zwei Läufe in seiner gewohnten Ordnung', v, ['Mo Torso A', 'Mi Extremitäten', 'Fr Intervalle', 'Sa Torso B', 'So Zone 2']);
    P.ok('Vorschau: jeder Prüfpunkt stimmt', (await p.$$('#tp-body .tp-ha li')).length >= 4 && !(await p.$('#tp-body .tp-ha .nein')), await text(p, '#tp-body .tp-ha'));
    P.ok('Vorschau: sechs Wochen, die sechste leicht', (await p.$$('#tp-body .tp-bb>span')).length === 6 && (await p.$$('#tp-body .tp-bb i.leicht')).length === 1);
    P.ok('bis zum Übernehmen ist nichts gespeichert', gleich(vor, await gespeichert(p)));
    await p.click('#tp-ok'); await p.waitForTimeout(150); const n = await gespeichert(p), w = n.T.tp && n.T.tp.w[MO];
    P.ok('Übernehmen speichert Antworten und die erste Woche', !!w && n.T.tp.ab === MO && w.s.length === 5 && n.T.tp.g.n.join() === '3,2', JSON.stringify(n.T.tp).slice(0, 300));
    P.ok('die Woche hält die harten Regeln (eigene Rechnung)', w && !regeln(w.s).length, w && regeln(w.s).join());
    P.ok('kein Tag ist länger als seine Minuten', w && [0, 1, 2, 3, 4, 5, 6].every(d => w.s.filter(q => q.d === d).reduce((a, q) => a + q.m, 0) <= [75, 0, 90, 0, 45, 90, 60][d]));
    P.ok('langer Lauf höchstens 10 % über dem längsten der letzten 30 Tage (8 km)', w && w.s.filter(q => q.a === 'l').every(q => q.km <= 8.8 + 0.05), JSON.stringify(w && w.s.filter(q => q.a === 'l')));
    P.ok('seine Einheiten, Übungen und Sätze sind unverändert', gleich(vor.K, n.K));
    await p.reload(); await p.waitForTimeout(400); P.ok('Neuladen: Plan Zeichen für Zeichen gleich', gleich(n.T.tp, (await gespeichert(p)).T.tp)); await bereich(p, 'heute'); P.enthaelt('Heute: Karte zeigt die Einheit von heute', await karte(p), ['Torso A', 'Überspringen', 'Starten']);
    /* Sicherung speichern, in eine leere App einlesen */
    await einstellungen(p); await p.click('#es-body [data-h="seite"][data-v="sich"]').catch(() => {}); await zu(x);
    const y = await auf({ uhr: uhr(0, 9) }), q = y.page; const datei = { name: 'probe.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(Object.assign({ app: 'takt', v: 1 }, n))) };
    await einstellungen(q); if (!(await q.$('#bk-file'))) await q.click('#es-body [data-h="seite"][data-v="sicherung"]').catch(() => {}); await q.setInputFiles('#bk-file', datei); await q.waitForTimeout(500); const z = await gespeichert(q);
    P.ok('Sicherung: der Plan kommt beim Einlesen in eine leere App vollständig mit', z.T && gleich(z.T.tp, n.T.tp), JSON.stringify(z.T && z.T.tp).slice(0, 200)); await zu(y); }
  { const x = await auf({ uhr: uhr(0, 8), daten: daten() }), p = x.page, vor = await gespeichert(p);
    await bereich(p, 'training'); await p.click('#v-training .subtabs [data-v="kraft"]'); await p.click('#v-training [data-tp="planen"]'); await p.click('#tpsheet [data-tf="gym"][data-v="neu"]');
    for (const [m, v] of [['ruecken', 1], ['arme', 1], ['beine', -1]]) await p.click('#tpsheet [data-tf="mu"][data-m="' + m + '"][data-v="' + v + '"]');
    await p.click('#tpsheet [data-tf="sch"][data-v="schulter"]'); await p.click('#tp-los'); await p.waitForTimeout(300); await p.click('#tp-ok'); await p.waitForTimeout(200);
    const n = await gespeichert(p), alt = PL.filter(k => n.K.plans[k] && n.K.plans[k].a), neu = Object.keys(n.K.plans).filter(k => PL.indexOf(k) < 0), ueb = [].concat(...neu.map(k => n.K.plans[k].items.map(i => n.K.ex[i.id].n)));
    P.ok('Neue erstellen: seine drei Einheiten im Archiv, drei neue im Plan, die Woche zeigt auf die neuen', alt.length === 3 && neu.length === 3 && n.T.tp.w[MO].s.filter(q => q.a === 'g').every(q => neu.indexOf(q.p) >= 0), JSON.stringify(n.T.tp.w[MO].s));
    P.ok('Schulter schonen: kein Drücken über Kopf, keine Dips in den neuen Einheiten', ueb.length > 12 && !ueb.some(q => /Schulterdrücken|Military|Arnold|Dips|Aufrecht/i.test(q)), ueb.join(', '));
    P.ok('die Woche mit neuen Einheiten hält die Regeln', !regeln(n.T.tp.w[MO].s).length); P.ok('Gewichtung gespeichert (E.mu)', gleich(n.E.mu, { ruecken: 1, arme: 1, beine: -1 }), JSON.stringify(n.E.mu));
    await p.click('#toast button'); await p.waitForTimeout(250); const u = await gespeichert(p); delete u.E.mu; delete vor.E.mu; P.ok('ein „Rückgängig“ nimmt alles zurück: Einheiten, Übungen und Plan', gleich(u.K, vor.K) && gleich(u.T, vor.T)); await zu(x); }

  /* (3) Karte auf Heute */
  { const x = await auf({ uhr: uhr(2, 14), daten: daten(plan(WOCHE), d => { const t = key(MO, 0); d.K.log[t] = { [d.K.plans[PL[0]].items[0].id]: [[60, 10], [60, 9]] }; d.K.meta[t] = { dur: 4500, plan: PL[0] }; }) }), p = x.page; await bereich(p, 'heute');
    P.enthaelt('Mittwoch: Extremitäten sind dran', await karte(p), ['Extremitäten', 'Überspringen', 'Starten']); P.ok('Wochenleiste: Montag geschafft, Mittwoch heute, drei geplant, zwei frei', await p.evaluate(() => [...document.querySelectorAll('#v-heute .tp-w u')].map(u => u.className || 'plan').join()) === 'ok,frei,j,frei,plan,plan,plan', await p.evaluate(() => [...document.querySelectorAll('#v-heute .tp-w u')].map(u => u.className || 'plan').join()));
    P.ok('Karte ersetzt die alte Zeile „Bereit für …“ und die Kachel Training', !(await p.$('#v-heute .rt')));
    await p.click('#v-heute [data-tp="aus"]'); await p.waitForTimeout(150); let g = await gespeichert(p); P.enthaelt('Überspringen: Karte bietet Rückgängig und einen Tag, der passt', await karte(p), ['Extremitäten übersprungen', 'Rückgängig']);
    P.ok('Überspringen steht an derselben Stelle wie auf der Gym-Seite (K.sk)', g.K.sk && g.K.sk[key(MO, 2)][PL[1]] === 1);
    const hin = await p.$('#v-heute [data-tp="hin"]'); if (hin) { const s = (await hin.getAttribute('data-i')).split('|'); const w = JSON.parse(JSON.stringify((await wo(p))[MO].s)); w.find(q => q.i === s[0]).d = +s[1]; P.ok('der angebotene Tag bricht keine Regel', !regeln(w).length, regeln(w).join()); }
    else P.ok('kein Tag passt: die Karte sagt es', /passt es nicht mehr/.test(await karte(p)));
    await p.click('#v-heute [data-tp="zurueck"]'); await p.waitForTimeout(120); g = await gespeichert(p); P.ok('Rückgängig in der Karte: wieder dran, K.sk leer', /Starten/.test(await karte(p)) && !(g.K.sk && g.K.sk[key(MO, 2)] && g.K.sk[key(MO, 2)][PL[1]]));
    await p.click('#v-heute [data-tp="start"]'); await p.waitForTimeout(200); g = await gespeichert(p); P.ok('Starten beginnt genau diese Einheit', g.K.live && g.K.live.plan === PL[1]); await zu(x); }
  { const x = await auf({ uhr: uhr(2, 19), daten: daten(plan(WOCHE), d => { [0, 2].forEach((t, i) => { const k = key(MO, t); d.K.log[k] = { [d.K.plans[PL[i]].items[0].id]: [[60, 10], [60, 9]] }; d.K.meta[k] = { dur: 5100, plan: PL[i] }; }); }) }), p = x.page; await bereich(p, 'heute');
    P.enthaelt('nach dem Training: Geschafft mit Dauer', await karte(p), ['Geschafft: Extremitäten', '85 min']); P.ok('kein Knopf mehr zum Starten', !(await p.$('#v-heute [data-tp="start"]'))); await zu(x); }
  { const x = await auf({ uhr: uhr(3, 14), daten: daten(plan(WOCHE)) }), p = x.page; await bereich(p, 'heute');
    P.enthaelt('Donnerstag frei, zwei Einheiten offen geblieben: neu legen angeboten', await karte(p), ['2 Einheiten blieben offen', 'Neu legen']); await p.click('#v-heute [data-tp="neu"]'); await p.waitForTimeout(200); const s = (await wo(p))[MO].s, off = s.filter(q => !q.x);
    P.ok('neu gelegt: nichts vor heute, keine Regel verletzt', off.every(q => q.d >= 3) && !regeln(off).length, JSON.stringify(off.map(q => [q.d, q.n || q.t])) + regeln(off)); P.ok('neu gelegt: keine Einheit verschwunden (was nicht passt, ist übersprungen)', s.length === 5 && new Set(s.map(q => q.i)).size === 5, JSON.stringify(s.map(q => q.i))); await zu(x); }

  /* Art eines Laufs von der Uhr: aus dem Plan, wenn der Puls passt; der vorhandene Lauf behält seine Art */
  for (const [hr, soll, was] of [[165, 'is', 'harter Puls am Intervalltag: Intervalle'], [130, undefined, 'lockerer Puls am Intervalltag: keine Art, die App fragt']]) {
    const x = await auf({ uhr: uhr(4, 18), skript: huelle, daten: daten(plan(WOCHE)) }), p = x.page; const t = uhr(4, 17).getTime(); await p.evaluate(([t, hr]) => window.TrackHuelle.laeufe([{ id: 'NEU-1', t, m: 6300, s: 2050, hr }]), [t, hr]).catch(e => F.push('Lauf aus Health: ' + e.message.slice(0, 80))); await p.waitForTimeout(250);
    const r = Object.values((await gespeichert(p)).T.runs).filter(q => q && q.d === key(MO, 4)); P.ok('Lauf von der Uhr, ' + was, r.length === 1 && r[0].a === soll, JSON.stringify(r)); await bereich(p, 'heute'); if (soll) P.enthaelt('… und er gilt als geschafft', await karte(p), ['Geschafft: Intervalle', '6,3 km']); await zu(x); }

  /* (4) Blatt der Woche: verschieben, krank, neue Woche, leichte Woche */
  { const x = await auf({ uhr: uhr(0, 9), daten: daten(plan(WOCHE)) }), p = x.page; await bereich(p, 'heute'); await p.click('#v-heute .tp-kopf'); await p.waitForTimeout(200); P.ok('Deine Woche: sieben Tage, fünf Einheiten', (await p.$$('#twsheet .tp-e')).length === 5 && !(await p.$('#twsheet .tp-ha .nein')), await text(p, '#twsheet .tp-ha'));
    await p.click('#twsheet [data-tp="auf"][data-i="g2"]'); await p.waitForTimeout(200); const an = await p.evaluate(() => [...document.querySelectorAll('#tesheet [data-tp="hin"]')].map(b => [+b.dataset.i.split('|')[1], !b.disabled])), s0 = (await wo(p))[MO].s;
    P.ok('Verschieben: erlaubt sind genau die Tage, an denen keine Regel bricht (eigene Rechnung)', an.every(([d, ok]) => { const s = JSON.parse(JSON.stringify(s0)); s.find(q => q.i === 'g2').d = d; return d === 2 || ok === !regeln(s).length; }), JSON.stringify(an));
    const ziel = an.find(([d, ok]) => ok && d !== 2); if (ziel) { await p.click('#tesheet [data-i="g2|' + ziel[0] + '"]'); await p.waitForTimeout(200); const s = (await wo(p))[MO].s.find(q => q.i === 'g2'); P.ok('verschoben und gemerkt, woher', s.d === ziel[0] && s.v === 2, JSON.stringify(s)); await p.click('#toast button'); await p.waitForTimeout(250); P.ok('Rückgängig: zurück am alten Tag, das Blatt bleibt offen', (await wo(p))[MO].s.find(q => q.i === 'g2').d === 2 && await p.evaluate(() => document.querySelector('#twsheet').open)); }
    await p.click('#twsheet [data-tp="krank"]'); await p.waitForTimeout(150); let g = await gespeichert(p); P.ok('Krank: gemerkt, die Karte auf Heute lässt ihn in Ruhe', g.T.tp.krank === key(MO, 0) && /Gute Besserung/.test(await karte(p)) && !(await p.$('#v-heute [data-tp="start"]'))); await zu(x); }
  { const x = await auf({ uhr: uhr(3, 9), daten: daten(plan(WOCHE, { krank: key(MO, 0) })) }), p = x.page; await bereich(p, 'heute'); await p.click('#v-heute [data-tp="gesund"]'); await p.waitForTimeout(200); const g = await gespeichert(p), w = g.T.tp.w[MO]; P.ok('Wieder gesund: Rest der Woche neu, ohne harten Lauf', !g.T.tp.krank && w && w.s.length && w.s.every(q => q.d >= 3 && !q.h), JSON.stringify(w)); await zu(x); }
  { const m2 = key(MO, 7), x = await auf({ uhr: uhr(7, 7), daten: daten(plan(WOCHE)) }), p = x.page; await bereich(p, 'heute'); const w = await wo(p); P.ok('neuer Montag: die Woche entsteht von selbst, die alte bleibt', w[m2] && w[m2].b === 2 && gleich(w[MO].s, WOCHE), JSON.stringify(w[m2]).slice(0, 200)); P.ok('neue Woche hält die Regeln, auch zum Sonntag davor', !regeln(w[m2].s).length); P.ok('kaum etwas geschafft: der Umfang wächst nicht weiter (gehalten)', w[m2].f === 0, String(w[m2].f)); await p.reload(); await p.waitForTimeout(300); P.ok('zweites Öffnen rechnet nicht neu', gleich(w, await wo(p))); await zu(x); }
  { const m6 = key(MO, 35), x = await auf({ uhr: uhr(35, 7), daten: daten(plan(WOCHE)) }), p = x.page; await bereich(p, 'heute'); const g = await gespeichert(p); P.ok('sechste Woche: leichte Woche, auch im Gym eingetragen (K.dl)', g.T.tp.w[m6] && g.T.tp.w[m6].b === 6 && g.K.dl && g.K.dl[m6] === key(m6, 6), JSON.stringify([g.T.tp.w[m6] && g.T.tp.w[m6].b, g.K.dl])); await zu(x); }

  /* (5) Gekürzt: 55 statt 85 Minuten */
  { const s = WOCHE.map(q => q.i === 'g2' ? Object.assign({}, q, { m: 55, kurz: 85 }) : q), x = await auf({ uhr: uhr(2, 9), daten: daten(plan(s)) }), p = x.page; await bereich(p, 'heute'); await p.click('#v-heute [data-tp="start"]'); await p.waitForTimeout(250); const L = (await gespeichert(p)).K.live, voll = START.plans[PL[1]].items, n = L.items.reduce((a, q) => a + q.sets.length, 0), v = voll.reduce((a, q) => a + q.sets, 0);
    P.ok('gekürzte Einheit startet mit weniger Sätzen, jede Übung mit mindestens zwei', n < v && n >= v * 0.5 && L.items.every(q => q.sets.length >= 2), n + ' von ' + v); P.ok('der Plan selbst bleibt unverändert', gleich((await gespeichert(p)).K.plans, START.plans)); await zu(x); }

  /* (6) Plan-Check */
  { const x = await auf({ uhr: uhr(2, 9), daten: daten(plan(WOCHE)) }), p = x.page; await bereich(p, 'heute'); await p.click('#v-heute .tp-kopf'); await p.click('#twsheet [data-tp="check"]'); await p.waitForTimeout(250); const note = +(await text(p, '#pcsheet .pc-k>b')); P.ok('Plan-Check: Note zwischen 0 und 100, sechs Teile, je Übung ein Satz', note > 0 && note <= 100 && (await p.$$('#pcsheet .pc-z')).length === 6 && (await p.$$('#pcsheet .pc-u')).length >= 17, String(note));
    await p.click('#pcsheet [data-tp="pcinfo"][data-i="menge"]'); await p.waitForTimeout(80); const m = Object.fromEntries(await p.evaluate(() => [...document.querySelectorAll('#pcsheet .pc-m span')].map(s => [s.querySelector('small').textContent, s.querySelector('b').textContent])));
    /* eigene Zählung aus dem Katalog: Hauptmuskel ganz, Nebenmuskel halb, Rücken = Latissimus oder oberer Rücken (der größere Anteil) */
    const KAT = {}; (fs.readFileSync(HTML, 'utf8').match(/<script type="text\/plain" id="katalog"[^>]*>([\s\S]*?)<\/script>/) || [])[1].split('\n').map(z => z.trim().split('|')).filter(f => f.length === 12).forEach(f => { if (!KAT[f[1]]) KAT[f[1]] = [f[3].split(','), f[4].split(',')]; });
    const GR = { Brust: ['brust'], 'Rücken': ['lat', 'ruecken_oben'], 'Seitliche Schulter': ['schulter_seite'], 'Hintere Schulter': ['schulter_hinten'], Bizeps: ['bizeps'], Trizeps: ['trizeps'], Quadrizeps: ['quadrizeps'], Beinbeuger: ['beinbeuger'], 'Gesäß': ['gesaess'], Waden: ['waden'], Bauch: ['bauch'] }, soll = {};
    for (const n in GR) soll[n] = (Math.round(PL.reduce((a, k) => a + START.plans[k].items.reduce((b, i) => { const q = KAT[START.ex[i.id].n]; return b + (q ? i.sets * Math.max(...GR[n].map(y => q[0].indexOf(y) >= 0 ? 1 : q[1].indexOf(y) >= 0 ? 0.5 : 0)) : 0); }, 0), 0) * 2) / 2).toLocaleString('de-DE');
    P.ok('Sätze je Muskel wie selbst aus dem Katalog gezählt', Object.keys(soll).every(n => m[n] === soll[n]), JSON.stringify([m, soll]));
    await p.click('#pcsheet [data-tf="mu"][data-m="bauch"][data-v="1"]'); await p.waitForTimeout(120); const n2 = +(await text(p, '#pcsheet .pc-k>b')); P.ok('Bauch wichtig, aber 0 Sätze: die Note fällt, und genau das ist der Vorschlag', n2 < note && /Bauch hat 0 Sätze/.test(await text(p, '#pcsheet .pc-v')), n2 + ' statt ' + note + ': ' + await text(p, '#pcsheet .pc-v'));
    const vor = await gespeichert(p); await p.click('#pcsheet [data-tp="pcnimm"]'); await p.waitForTimeout(200); const n3 = +(await text(p, '#pcsheet .pc-k>b')), g = await gespeichert(p); P.ok('Vorschlag übernehmen: genau eine Übung neu, die Note steigt', n3 > n2 && Object.keys(g.K.plans).reduce((a, k) => a + g.K.plans[k].items.filter(i => !vor.K.plans[k].items.some(q => q.id === i.id)).length, 0) === 1, n2 + ' → ' + n3);
    await p.click('#toast button'); await p.waitForTimeout(250); P.ok('Rückgängig stellt den Plan wieder her, das Blatt bleibt offen', gleich((await gespeichert(p)).K, vor.K) && await p.evaluate(() => document.querySelector('#pcsheet').open)); await zu(x); }

  /* (7) Kaputte und fremde Daten; Name mit Zeichen; ausgeschalteter Bereich */
  { const x = await auf({ uhr: uhr(2, 9), daten: daten({ ab: MO, g: Object.assign({}, ANT, { z: 'xx', mu: { brust: 5 }, sch: ['fuss'] }), w: { [MO]: { b: 99, f: 7, h: [3], s: [null, { i: 'g1' }, G('g2', 2, 1, 85), G('g2', 3, 1, 85), E('l5', 4, Object.assign({}, HART, { iv: ['a', 1] })), { i: 'l9', d: 9, a: 'l', t: 'z2', m: 30 }] }, müll: {} } }) }), p = x.page; await bereich(p, 'heute'); const w = await p.evaluate(() => document.querySelector('#v-heute .tp') ? document.querySelector('#v-heute .tp').innerText : ''); P.enthaelt('halb kaputter Plan: die heilen Einheiten bleiben, nichts stürzt ab', w, ['Extremitäten']); await p.click('#v-heute .tp-kopf'); await p.waitForTimeout(150); P.ok('… und das Blatt geht auf', (await p.$$('#twsheet .tp-e')).length === 2, String((await p.$$('#twsheet .tp-e')).length)); await zu(x); }
  for (const kaputt of [5, 'x', [], { ab: 'x' }, { ab: MO, g: {} }, { ab: MO, g: { tage: [1], n: [1, 1] } }]) { const x = await auf({ uhr: uhr(2, 9), daten: daten(kaputt) }), p = x.page; await bereich(p, 'heute'); P.ok('unbrauchbarer Plan ' + JSON.stringify(kaputt).slice(0, 40) + ': wie ohne Plan', !(await p.$('#v-heute .tp')) && !!(await p.$('#v-heute .rt, #v-heute .ov, #v-heute .card'))); await zu(x); }
  { const x = await auf({ uhr: uhr(2, 9), daten: daten(plan(WOCHE), d => { d.K.plans[PL[1]].n = '<img src=x onerror=alert(1)>'; d.E.ber = undefined; }) }), p = x.page; await bereich(p, 'heute'); await p.click('#v-heute .tp-kopf'); await p.waitForTimeout(150); P.ok('Name einer Einheit bleibt Text', !(await p.$('.tp img, #twsheet img')) && /<img/.test(await text(p, '#twsheet .tp-m b'))); await zu(x); }

  /* 320 px: nichts ragt heraus, Knöpfe sind groß genug */
  { const x = await auf({ uhr: uhr(2, 9), breite: 320, hoehe: 640, daten: daten(plan(WOCHE)) }), p = x.page; await bereich(p, 'heute'); const mess = sel => p.evaluate(q => { const w = document.querySelector(q), o = []; w.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('svg,.chips')) o.push('breit ' + e.className + ' ' + Math.round(r.right)); }); w.querySelectorAll('[data-tp],[data-tf],button').forEach(b => { const r = b.getBoundingClientRect(); if (r.width && r.height < (b.closest('.seg2') ? 32 : b.closest('.chips') ? 30 : 43)) o.push('niedrig ' + (b.dataset.tp || b.dataset.tf || b.id || b.className) + ' ' + Math.round(r.height)); }); return o; }, sel);
    let o = await mess('#v-heute .tp'); P.ok('320 px: Karte auf Heute', !o.length, o.slice(0, 4).join(', ')); await p.click('#v-heute .tp-kopf'); await p.waitForTimeout(200); o = await mess('#tw-body'); P.ok('320 px: Deine Woche', !o.length, o.slice(0, 4).join(', ')); await p.click('#twsheet [data-tp="auf"][data-i="l5"]'); await p.waitForTimeout(200); o = await mess('#te-body'); P.ok('320 px: Einheit', !o.length, o.slice(0, 4).join(', ')); P.enthaelt('Einheit Intervalle: Schritte mit Einlaufen, Belastung und Auslaufen', await text(p, '#te-body .sl-best'), ['Einlaufen', '3 × 4 min', 'Puls', 'Dazwischen', 'Auslaufen']); await blaetterZu(p);
    await p.click('#v-heute .tp-kopf'); await p.waitForTimeout(150); await p.click('#twsheet [data-tp="plan"]'); await p.waitForTimeout(200); o = await mess('#tp-body'); P.ok('320 px: Fragen', !o.length, o.slice(0, 4).join(', ')); await p.click('#tpsheet [data-tf="gym"][data-v="neu"]'); await p.click('#tp-los'); await p.waitForTimeout(300); o = await mess('#tp-body'); P.ok('320 px: Vorschau mit neuen Einheiten', !o.length, o.slice(0, 4).join(', ')); await blaetterZu(p); await p.click('#v-heute .tp-kopf'); await p.waitForTimeout(150); await p.click('#twsheet [data-tp="check"]'); await p.waitForTimeout(200); o = await mess('#pc-body'); P.ok('320 px: Plan-Check', !o.length, o.slice(0, 4).join(', ')); await zu(x); }
  await P.ende(null, F);
});
