// Klappzeilen: Verläufe und Stammdaten sind je eine eingeklappte Zeile mit Anzahl, „Hinzufügen“ sitzt als Plus in der Überschrift
// oder als letzte Zeile der aufgeklappten Liste, Heute zeigt die Kurzfassung. Auf und zu liegt in einem Zustand (fo) mit einem Weg (data-fold).
const { oeffnen, text, bereich, cardio, cardioBlatt, pruefer, lauf, blaetterZu, zahlWahl, tag, monat } = require('./lib');
const { beispiel } = require('./daten');

/* Beispieldaten, ergänzt um das, was sonst vom Kalendertag abhinge oder fehlt: ein Lauf und eine Einheit von heute (am Monatsersten gäbe es
   sonst keine Zeile „Läufe“ und „Einheiten“). Finanzen und Planer sind ausgebaut (19.12.): Ihre Beispieldaten bleiben gespeichert, zu sehen ist davon nichts. */
function daten() {
  const d = beispiel();
  d.T.runs.heute = { d: tag(0), m: 5000, s: 1500, hr: 150, k: 'out' };
  d.K.log[tag(0)] = { e1: [[70, 8], [70, 7]] }; d.K.meta[tag(0)] = { dur: 1800, plan: 'p1' };
  /* Einheiten im Vormonat und vor 13 Monaten (bis v271 für die Verbesserung im Jahr; seit v272 hat das „i“ im Gym das Tempo) */
  d.K.log[monat(1) + '-15'] = { e1: [[65, 8]] }; d.K.log[monat(13) + '-15'] = { e1: [[60, 8]] };
  return d;
}
const leer = () => ({ S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: {} }, MF: { fixed: {} }, MY: {}, T: { runs: {} }, K: { ex: {}, log: {}, plans: {}, meta: {}, live: null }, N: { folders: {}, tasks: {}, notes: {} } });

/* Läuft in der Seite. Misst für jede Aktion in einer Überschrift, wie weit ein Tipp von der Mitte des Knopfs aus noch den Knopf trifft
   (elementFromPoint, in ganzen Pixeln), und den Abstand dieser Fläche zur Liste darunter und zu dem, was darüber steht. */
const flaechen = () => [...document.querySelectorAll(document.querySelector('#ansheet').open ? '#an-body .sec-a' : '.view:not([hidden]) .sec-a')].map(b => {
  b.scrollIntoView({ block: 'center' });
  const r = b.getBoundingClientRect(), cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
  const trifft = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && (e === b || b.contains(e)); };
  let l = cx, rt = cx, o = cy, u = cy;
  while (trifft(l - 1, cy)) l--;
  while (trifft(rt + 1, cy)) rt++;
  while (trifft(cx, o - 1)) o--;
  while (trifft(cx, u + 1)) u++;
  const h2 = b.closest('h2'), nach = h2.nextElementSibling;
  let vor = h2.previousElementSibling;
  while (vor && !vor.getBoundingClientRect().height) vor = vor.previousElementSibling;   // verborgene Erklärtexte zählen nicht
  /* 6 px unter der Oberkante der Liste: Ganz oben läge der Punkt bei runden Ecken (20 px seit v94) neben der Karte */
  const erste = nach && document.elementFromPoint(cx, Math.ceil(nach.getBoundingClientRect().top) + 6);
  return { name: b.textContent.trim() || b.getAttribute('aria-label'), b: rt - l + 1, h: u - o + 1, mitte: trifft(cx, cy),
    unten: nach ? nach.getBoundingClientRect().top - (u + 1) : 99, oben: vor ? o - vor.getBoundingClientRect().bottom : 99, listeFrei: !nach || (!!erste && nach.contains(erste)) };
});
/* Läuft in der Seite. Ragt im sichtbaren Bereich etwas seitlich hinaus?
   scroll, seite: so viel ließe sich seitlich wischen (muss 0 sein). raus: Elemente, die über den Bereich hinausstehen, auch wenn eine Liste sie abschneidet (muss 0 sein);
   view: Überstand des Bereichs samt unsichtbarer Tippflächen (::after),
   er darf in den Seitenrand (rand) reichen, aber nicht über den Bildschirm hinaus. */
const breiten = () => {
  const blatt = document.querySelector('#ansheet').open, s = document.querySelector(blatt ? '#ansheet' : '#scroll'), v = document.querySelector(blatt ? '#an-body' : '.view:not([hidden])'), r = v.getBoundingClientRect();   // seit 25.12. liegt „Alle Läufe“ in einem Blatt
  const raus = [...v.querySelectorAll('*')].filter(el => { const q = el.getBoundingClientRect(); return q.width > 0 && !el.closest('.a-graph') &&   // randlose Graphen (v269, Design A) reichen absichtlich bis an den Bildschirmrand, nie darüber
    (q.right > r.right + 0.5 || q.left < r.left - 0.5); }).length;
  /* Teile einer Leiste (v148, „Übungen | Einheiten“) zählen nicht als zu: Dort ist immer nur einer offen */
  return { auf: v.querySelectorAll('[data-fold][aria-expanded="true"]').length, zu: v.querySelectorAll('[data-fold][aria-expanded="false"]:not(.kb-r > [data-fold])').length,
    scroll: s.scrollWidth - s.clientWidth, seite: document.documentElement.scrollWidth - innerWidth, view: v.scrollWidth - v.clientWidth, rand: Math.round(r.left), raus };
};
/* randlose Graphen: höchstens bis an den Bildschirmrand (seite und scroll bleiben 0) */
const passtHinein = m => m.scroll <= 0 && m.seite <= 0 && m.raus === 0 && m.view <= m.rand;

lauf(async () => {
  const P = pruefer('Klappzeilen');
  const d = daten(), jahr = tag(0).slice(0, 4), ym = monat(0);
  let { browser, page, fehler } = await oeffnen({ daten: d });
  const kurz = () => page.waitForTimeout(120);
  const z = sel => page.$$eval(sel, l => l.length);
  const zeit = async (wo, v) => { await page.click(wo + ' [data-t="mode"][data-v="' + v + '"]'); await kurz(); };
  /* Wo die Klappzeilen stehen: im offenen Blatt einer Ebene (seit dem großen Umbau 25.12. die von Cardio, Blatt „Alle Läufe“), sonst auf der sichtbaren Seite */
  const tipp = async key => { await page.click(((await page.evaluate(() => document.querySelector('#ansheet').open)) ? '#an-body' : '.view:not([hidden])') + ' [data-fold="' + key + '"]'); await page.waitForTimeout(60); };
  /* Stand einer Klappzeile im sichtbaren Bereich: offen?, Angabe rechts, Zahl der Zeilen darunter. Gezählt werden die Zeilen derselben Liste
     ohne die Klappzeile und ohne Aktionszeilen; steht der Inhalt unter der Liste, zählen dort die Einträge (Gewicht). */
  const stand = key => page.evaluate(k => {
    const v = document.querySelector(document.querySelector('#ansheet').open ? '#an-body' : '.view:not([hidden])'), b = v.querySelector('[data-fold="' + k + '"]'); if (!b) return null;
    const ul = b.closest('ul'), kasten = ul.nextElementSibling, nach = kasten && kasten.classList.contains('nach') ? kasten.firstElementChild : kasten, auf = b.getAttribute('aria-expanded') === 'true';   // seit v83 liegt der Inhalt unter der Liste in einem Kasten (.nach)
    const drunter = !nach ? 0 : nach.classList.contains('mons') ? nach.querySelectorAll('[data-w="edit"]').length : nach.classList.contains('card') ? nach.querySelectorAll('.cat').length : 0;
    return { auf, rechts: b.querySelector('.fold').textContent.trim(), zeilen: [...ul.children].slice(1).filter(li => !li.querySelector('.act') && !li.classList.contains('grp')).length + drunter,   // Überschriften der Gruppen (Übungen im Gym, v99) sind keine Zeilen
      aktionen: [...ul.querySelectorAll('.act')].map(a => a.textContent.trim()), letzte: ul.lastElementChild.textContent.trim() };
  }, key);
  /* Eine Klappzeile: beim ersten Blick zu, ein Tipp klappt auf (Zahl rechts = Zahl der Zeilen, soll = von Hand gerechnet), ein zweiter klappt zu.
     vorZaehlen klappt vor dem Zählen auf, was in der Liste selbst noch zu ist (die Monate im Gewicht).
     offen: Die Zeile ist beim ersten Blick schon auf (seit 25.12. „Läufe“ im Blatt „Alle Läufe“: Wer das Blatt öffnet, will die Läufe sehen); dann zu, auf und wieder in den ersten Stand. */
  const klappe = async (name, key, soll, vorZaehlen, offen) => {
    const a0 = await stand(key);
    if (!a0) return P.ok(name + ': Klappzeile ist da', false, 'data-fold="' + key + '" fehlt');
    if (offen) {
      P.ok(name + ': beim ersten Blick offen, Zahl rechts = Zahl der Zeilen = ' + soll, a0.auf && a0.zeilen === soll && a0.rechts === String(soll), JSON.stringify(a0));
      await tipp(key); const z1 = await stand(key);
      P.ok(name + ': ein Tipp klappt zu', !z1.auf && z1.zeilen === 0 && z1.rechts === String(soll), JSON.stringify(z1));
      await tipp(key); const z2 = await stand(key);
      return P.ok(name + ': ein zweiter Tipp klappt wieder auf', z2.auf && z2.zeilen === soll && z2.rechts === String(soll), JSON.stringify(z2));
    }
    P.ok(name + ': beim ersten Blick zu', !a0.auf && a0.zeilen === 0, JSON.stringify(a0));
    await tipp(key); if (vorZaehlen) await vorZaehlen();
    const a1 = await stand(key);
    P.ok(name + ': ein Tipp klappt auf, Zahl rechts = Zahl der Zeilen = ' + soll, a1.auf && a1.zeilen === soll && a1.rechts === String(soll), JSON.stringify(a1));
    await tipp(key);
    const a2 = await stand(key);
    P.ok(name + ': ein zweiter Tipp klappt zu', !a2.auf && a2.zeilen === 0 && a2.rechts === String(soll), JSON.stringify(a2));
  };
  const imMonat = k => k.slice(0, 7) === ym, imJahr = k => k.slice(0, 4) === jahr;
  const monate = l => new Set(l.filter(imJahr).map(k => k.slice(0, 7))).size;

  // --- Teil 1: jede Klappzeile ist zu, geht auf und wieder zu; die Zahl rechts stimmt ---
  /* Die Einträge vom Gewicht liegen seit 22.12. in einem Blatt hinter „Seit …“. Die Sicherung ist seit v106 keine Klappzeile mehr (Einstellungen), die Ausgaben sind mit den Finanzen ausgebaut. */
  const start = await page.$$eval('[data-fold]', l => l.map(b => b.dataset.fold + (b.getAttribute('aria-expanded') === 'true' ? ' offen' : '')));
  P.ok('nach dem Start ist nur die laufende Woche im Gym aufgeklappt (seine Wahl 29.12.), sonst nichts', !start.includes('eintraege') && !start.includes('ausgaben') && !start.includes('sicherung') && start.filter(k => k.includes('offen')).join() === 'wocheJetzt offen', start.join(', '));

  /* Gewicht: 70 Tage (i = 0 … 69), ohne die 14 Tage mit i % 5 = 4 → 56 Einträge. Aufgeklappt sind so viele der jüngsten Monate offen, dass die letzten drei Einträge zu sehen sind. */
  await bereich(page, 'gewicht');
  const juengster = '#an-body .mons .entries:first-child .mon', imJuengsten = '#an-body .mons .entries:first-child [data-w="edit"]';
  /* Seit 22.12. (sein Wort: „die Einträge kannst du verstecken, einfach auf ‚Seit 18. September‘ klicken“): auf der Seite keine Klappzeile, ein Tipp auf „Seit …“ öffnet das Blatt „Einträge“ */
  const listeAuf = async p => { await p.click('#v-gewicht [data-w="liste"]'); await p.waitForTimeout(80); };
  P.ok('Gewicht: auf der Seite steht keine Liste der Einträge mehr', !(await page.$('#v-gewicht [data-fold], #v-gewicht [data-w="edit"]')));
  await listeAuf(page);
  P.ok('Gewicht: Tipp auf „Seit …“ öffnet das Blatt „Einträge“', (await page.isVisible('#ansheet[open]')) && (await text(page, '#an-title')) === 'Einträge', await text(page, '#an-title'));
  {
    /* Im jüngsten Monat liegen die Tage 0 … (Tag im Monat − 1) zurück, ohne die mit i % 5 = 4 (am 18.: 18 − 3 = 15; am 1.: 1; am 2.: 2).
       Ab drei Einträgen ist nur er offen; am 1. und 2. sind es weniger, dann ist auch der Vormonat offen. */
    const tage = +tag(0).slice(8), inM = tage - Math.floor(tage / 5), offen = inM >= 3 ? 1 : 2;
    const m = await page.$$eval('#an-body .mon', l => l.map(b => b.getAttribute('aria-expanded')));
    P.ok('Gewicht: aufgeklappt ' + (offen === 1 ? 'ist der jüngste Monat offen' : 'sind die zwei jüngsten Monate offen') + ', die älteren sind zu', m.length > offen && m.slice(0, offen).every(x => x === 'true') && m.slice(offen).every(x => x === 'false'), m.join(' '));
    P.ok('Gewicht: der jüngste Monat zeigt, was in ihm eingetragen ist (' + inM + ')', (await z(imJuengsten)) === inM && (await text(page, juengster)).includes('Schnitt aus ' + inM + ' Eintr'), await text(page, juengster));
    await page.click(juengster); await page.waitForTimeout(40);
    P.ok('Gewicht: ein Tipp auf den Monat klappt ihn zu', (await z(imJuengsten)) === 0 && (await page.getAttribute(juengster, 'aria-expanded')) === 'false');
    for (let i = 0; i < 12 && await z('#an-body .mon[aria-expanded="false"]'); i++) { await page.click('#an-body .mon[aria-expanded="false"]'); await page.waitForTimeout(40); }
    P.ok('Gewicht: alle Monate offen, 56 Einträge', (await z('#an-body [data-w="edit"]')) === 56, String(await z('#an-body [data-w="edit"]')));
  }
  await page.click('#an-close'); await kurz();

  /* Cardio: die Läufe der Beispieldaten im laufenden Monat (am 18.: vor 1, 4, 8, 12, 17 Tagen) und der von heute → 6. Im Jahr: so viele Monate, wie Läufe haben. */
  const laeufe = Object.values(d.T.runs).map(r => r.d);
  await cardio(page); P.ok('Cardio, die Seite: keine Klappzeile mehr (seit 25.12. im Blatt „Alle Läufe“)', !(await page.$('#v-training [data-fold]')));
  await cardioBlatt(page); P.ok('Blatt „Alle Läufe“: offen, mit Titel', (await page.isVisible('#ansheet[open]')) && (await text(page, '#an-title')) === 'Alle Läufe', await text(page, '#an-title'));
  await klappe('Cardio „Läufe“', 'laeufe', laeufe.filter(imMonat).length, null, true);
  await zeit('#an-body', 'year');
  await klappe('Cardio im Jahr „Monate“', 'cardioMonate', monate(laeufe));
  await zeit('#an-body', 'month');
  await page.click('#an-close'); await kurz(); await kurz();

  /* Gym: vier Übungen (Bankdrücken, Kniebeuge, Klimmzüge, Schulterdrücken); Einheiten des laufenden Monats (am 18.: vor 2, 6, 10, 14 Tagen und heute → 5). */
  const einheiten = Object.keys(d.K.log);
  await page.click('#v-training .subtabs [data-v="kraft"]'); await kurz();
  /* Seit v152 stehen „Übungen“ und „Einheiten“ im Blatt „Plan“, nicht mehr als Klappzeilen im Gym; im Jahr bleibt „Monate“ */
  P.ok('Gym im Monat: nur die Klappzeilen der Wochen (29.12.; tests/wochen.js)', (await page.$$eval('#v-training [data-fold]', l => l.map(b => b.dataset.fold).join())) === 'wocheJetzt,wochenAlt');
  await zeit('#v-training', 'year');
  await klappe('Gym im Jahr „Monate“', 'gymMonate', monate(einheiten));
  await zeit('#v-training', 'month');


  // --- Teil 2: Aufgeklapptes bleibt im Bereich offen und klappt beim Wechsel des Bereichs zu ---
  // Blatt einer Ebene (ansheet, v278; bis zum Ausbau am Blatt „Fixkosten“ der Finanzen geprüft, jetzt an „Kraft“ im Gym): bleibt nach einem Blatt darüber; das Kreuz schließt es, dann steht die Gym-Seite
  await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); await kurz(); await page.click('#v-training .fig-go[data-k="eb"]'); await kurz();
  const kraftEb = async () => page.evaluate(() => document.querySelector('#ansheet').open && !document.querySelector('#ansheet').classList.contains('zu') && document.querySelector('#an-title').textContent === 'Kraft' ? document.querySelectorAll('#an-body [data-k="ex"]').length : -1);
  const uebungen = Object.keys(d.K.ex).length;
  P.ok('Blatt „Kraft“: offen, mit allen ' + uebungen + ' Übungen der Beispieldaten', (await kraftEb()) === uebungen, String(await kraftEb()));
  await page.click('#an-body [data-k="ex"]'); await kurz();
  const blattAuf = await page.isVisible('#xsheet[open]');
  await page.click('#xs-close'); await kurz();
  P.ok('… und bleibt nach dem Öffnen und Schließen eines Blatts darüber (Blatt der Übung)', blattAuf && (await kraftEb()) === uebungen);
  await page.click('#an-close'); await kurz(); await kurz();
  P.ok('das Kreuz schließt das Blatt, die Gym-Seite steht', !(await page.evaluate(() => document.querySelector('#ansheet').open)) && !!(await page.$('#v-training .fig-go')));


  /* Gewicht: Der jüngste Monat ist ohne Merker offen. Klappt man ihn zu und schließt das Blatt, gilt wieder der erste Blick: der jüngste Monat offen. */
  await bereich(page, 'gewicht'); await listeAuf(page); await page.click(juengster); await page.waitForTimeout(40);
  P.ok('Gewicht: jüngster Monat zugeklappt, keiner seiner Einträge zu sehen', (await page.getAttribute(juengster, 'aria-expanded')) === 'false' && (await z(imJuengsten)) === 0);
  await page.click('#an-close'); await kurz(); await kurz(); await listeAuf(page);
  P.ok('Gewicht: nach dem Schließen ist der jüngste Monat wieder offen', (await page.getAttribute(juengster, 'aria-expanded')) === 'true');
  /* Ein Eintrag aus dem Blatt: ändern, speichern, das Blatt dahinter bleibt offen und zeigt den neuen Wert */
  await page.click(imJuengsten); await kurz(); const wTag = await page.inputValue('#w-date'); await page.fill('#w-val', '77,75'); await page.click('#w-save'); await kurz(); await kurz();
  P.ok('Gewicht: Eintrag aus dem Blatt geändert, die Liste dahinter steht noch und zeigt ihn', (await page.isVisible('#ansheet[open]')) && (await text(page, '#an-body [data-k="' + wTag + '"]')).includes('77,75'), await text(page, '#an-body [data-k="' + wTag + '"]'));
  await page.click('#an-close'); await kurz(); await kurz();
  /* Blatt „Alle Läufe“ (25.12.): „Letzter Lauf“ aufgeklappt und „Läufe“ zugeklappt bleiben so beim Blättern durch die Monate; nach dem Wechsel des Bereichs gilt wieder der erste Blick */
  await cardioBlatt(page); await tipp('letzterLauf'); await tipp('laeufe');
  await page.click('#an-body .mnav [data-m="prev"]'); await kurz(); await page.click('#an-body .mnav [data-m="next"]'); await kurz();
  const fv = [(await stand('letzterLauf')).auf, (await stand('laeufe')).auf];
  await bereich(page, 'gewicht'); await kurz(); await cardioBlatt(page); const fn = [(await stand('letzterLauf')).auf, (await stand('laeufe')).auf];
  P.ok('Blatt „Alle Läufe“: Auf- und Zugeklapptes bleibt beim Blättern, nach dem Wechsel des Bereichs wieder der erste Blick', fv.join() === 'true,false' && fn.join() === 'false,true', JSON.stringify([fv, fn]));
  await page.click('#an-close'); await kurz(); await kurz();

  // --- Teil 3: die verlegten Aktionen öffnen das richtige Blatt ---
  const blatt = async (name, sel, dlg, titelSel, titel, kopf) => {
    const wo = (await page.evaluate(() => document.querySelector('#ansheet').open)) ? '#an-body ' : '.view:not([hidden]) ';   // v278: Ebenen als Blatt
    const h = kopf ? await text(page, wo + 'h2:has(' + sel + ')') : '';
    await page.click(wo + sel); await page.waitForTimeout(200);
    const offen = await page.isVisible(dlg + '[open]'), t = await text(page, titelSel);
    P.ok(name, offen && t === titel && (!kopf || h.indexOf(kopf) === 0), JSON.stringify({ offen, t, h }));
    await blaetterZu(page); await kurz();
  };
  await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); await kurz();
  await blatt('„Anpassen“ bei „Plan“ öffnet das Blatt „Plan“ (v126)', '.sec-a[data-k="ordnen"]', '#osheet', '#os-title', 'Plan', 'Plan');
  await browser.close(); fehler.forEach(f => P.ok(f, false));

  // --- Teil 4: Tippfläche der Aktionen in der Überschrift, und bei 320 px ragt nichts hinaus ---
  /* Die Fläche muss mindestens 40 × 40 px groß sein, über der Liste darunter enden und unter dem enden, was darüber steht. */
  const tippTest = async (p, wo, namen, b) => {
    const f = await p.evaluate(flaechen), da = f.map(x => x.name).join(', ') === namen;
    P.ok(wo + ': Aktion in der Überschrift (' + namen + '), Tippfläche mindestens 40 × 40 px' + b, da && f.every(x => x.mitte && x.b >= 40 && x.h >= 40), JSON.stringify(f));
    P.ok(wo + ': die Tippfläche endet über der Liste darunter und unter dem, was darüber steht' + b, da && f.every(x => x.unten >= 0 && x.oben >= 0 && x.listeFrei), JSON.stringify(f));
  };
  for (const breite of [390, 320]) {
    const o = await oeffnen({ daten: d, breite }), p = o.page, b = ' (' + breite + ' px)', k = () => p.waitForTimeout(100);
    await bereich(p, 'training'); await p.click('#v-training .subtabs [data-v="kraft"]'); await k(); await tippTest(p, 'Gym', 'Anpassen', b);

    if (breite === 320) {
      /* Jede Ansicht einmal mit allem aufgeklappt (min = so viele Klappzeilen müssen dort mindestens offen sein, damit die Prüfung nicht ins Leere läuft) */
      const passt = async (wo, min) => {
        const wz = (await p.evaluate(() => document.querySelector('#ansheet').open)) ? '#an-body' : '.view:not([hidden])';
        const zu = wz + ' [data-fold][aria-expanded="false"]:not(.kb-r > [data-fold])', teile = await p.$$(wz + ' .kb-r > [data-fold]');
        for (let t = 0; t < Math.max(1, teile.length); t++) {   // eine Leiste: jeden Teil einmal offen
          const teil = wz + ' .kb-r > [data-fold]:nth-child(' + (t + 1) + ')';
          if (teile.length && await p.$(teil + '[aria-expanded="false"]')) { await p.click(teil); await k(); }
          for (let i = 0; i < 60 && await p.$(zu); i++) await p.click(zu);
          await k(); const m = await p.evaluate(breiten);
          P.ok('320 px, ' + wo + (teile.length ? ' (Teil ' + (t + 1) + ' der Leiste)' : '') + ': alles aufgeklappt, nichts ragt seitlich hinaus', m.auf >= min && m.zu === 0 && passtHinein(m), JSON.stringify(m));
        }
      };
      await bereich(p, 'heute'); await passt('Heute', 0);   // seit v106 ohne Klappzeile (die Sicherung liegt in den Einstellungen)
      await bereich(p, 'gewicht'); await passt('Gewicht', 0);   // Einträge seit 22.12. im Blatt
      await cardio(p); await passt('Cardio', 0);   // seit 25.12. ohne Klappzeile; die stehen im Blatt „Alle Läufe“
      await cardioBlatt(p); await passt('Blatt „Alle Läufe“', 2);
      await p.click('#an-body [data-t="mode"][data-v="year"]'); await k(); await passt('Blatt „Alle Läufe“ im Jahr', 1);
      await cardioBlatt(p, 'wochen'); await passt('Blatt „Wochen“', 0); await cardioBlatt(p, 'best'); await passt('Blatt „Bestzeiten“', 0);
      await bereich(p, 'training'); await p.click('#v-training .subtabs [data-v="kraft"]'); await k(); await p.click('#v-training [data-t="mode"][data-v="year"]'); await k(); await passt('Gym im Jahr', 1);   // seit v148 „Monate | Übungen“ in einer Leiste: je Teil eine offene Liste
      await p.click('#v-training [data-t="mode"][data-v="month"]'); await k(); await passt('Gym', 0);   // seit v152 ohne Klappzeile (Übungen und Einheiten im Blatt „Plan“)
    }
    await o.browser.close(); o.fehler.forEach(f => P.ok(f + b, false));
  }

  // --- Teil 5: Heute ist die Kurzfassung ---
  ({ browser, page, fehler } = await oeffnen({ daten: d }));
  await bereich(page, 'heute');
  /* Seit v132 stehen auf Heute keine Notizen mehr (sein Wunsch); die sieben der Beispieldaten sind seit dem Ausbau des Planers nur noch gespeichert */
  P.ok('Heute: keine Notizen, keine Aufgaben aus dem Speicher', (await z('#v-heute .nrow')) === 0 && (await z('#v-heute .trow')) === 0 && !/Gliederung|Druckerpapier|Kapitel 3|Folien für das Seminar/.test(await text(page, '#v-heute')), await text(page, '#v-heute'));

  // --- Teil 6: Sicherung (seit v106 hinter dem Zahnrad auf Heute, sein Wunsch: „diesen Button Sicherung ausblenden, nur einblenden, wenn lange keine Sicherung“) ---
  /* Ohne gespeicherte Sicherung und mit Einträgen, die älter als 7 Tage sind, ist die Sicherung fällig: Dann steht die Erinnerung oben auf Heute. Sonst steht auf Heute nichts zur Sicherung.
     Im Blatt „Einstellungen“: Stand, „Sicherung speichern“, „Sicherung einlesen“ und unten die Version. */
  await bereich(page, 'heute');
  const sich = async () => ({ oben: await text(page, '#v-heute .remind[data-h="export"]'), offen: await page.evaluate(() => document.querySelector('#esheet').open), msg: await text(page, '#bk-msg'),
    akt: await page.$$eval('#esheet .act', l => l.map(b => b.textContent.trim()).join(' | ')), aufHeute: await page.evaluate(() => !!document.querySelector('#v-heute [data-fold="sicherung"], #v-heute .act')) });
  let s = await sich();
  P.ok('Sicherung fällig: die Erinnerung steht oben auf Heute, sonst nichts zur Sicherung; das Zahnrad steht oben rechts, ein Plus gibt es nicht mehr (v213)', s.oben === 'Noch keine Sicherung gespeichert Jetzt sichern' && !s.aufHeute && await page.evaluate(() => !document.querySelector('#gear').hidden && !document.querySelector('#add')), JSON.stringify(s));
  await page.click('#gear'); await kurz(); s = await sich();
  P.ok('Zahnrad: Einstellungen mit Stand, „Sicherung speichern“, „Sicherung einlesen“ und der Version', s.offen && s.msg === 'Noch keine Sicherung gespeichert.' && s.akt === 'Sicherung speichern | Sicherung einlesen' && /^v\d+$/.test(await text(page, '#esheet .ver:not(#h-line)')), JSON.stringify(s));
  const [wahl] = await Promise.all([page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), page.click('#esheet .act[data-h="import"]')]);
  P.ok('„Sicherung einlesen“ öffnet die Dateiauswahl', !!wahl);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }).catch(() => null), page.click('#esheet .act[data-h="export"]')]);
  await kurz(); s = await sich();
  P.ok('„Sicherung speichern“ speichert die Datei; die Erinnerung ist weg, das Blatt bleibt offen und nennt die Datei', !!dl && dl.suggestedFilename() === 'track-sicherung-' + tag(0) + '.json' && s.oben === '' && s.offen && s.msg === 'Sicherung gespeichert: track-sicherung-' + tag(0) + '.json', JSON.stringify(s));
  await page.reload(); await page.waitForTimeout(300); await bereich(page, 'heute'); s = await sich();
  P.ok('nach dem Neuladen: keine Erinnerung, auf Heute nichts zur Sicherung', s.oben === '' && !s.aufHeute, JSON.stringify(s));
  await page.click('#gear'); await kurz(); s = await sich();
  P.ok('in den Einstellungen steht „Letzte Sicherung: …“', s.msg.indexOf('Letzte Sicherung: ') === 0, JSON.stringify(s));
  await page.click('#es-close'); await kurz();
  /* Letzte Sicherung vor 8 Tagen: 8 ≥ 7, also fällig. Oben steht „Letzte Sicherung vor 8 Tagen“, in den Einstellungen das Datum. */
  await page.evaluate(() => { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - 8); localStorage.setItem('takt.backup', String(t.getTime())); });
  await page.reload(); await page.waitForTimeout(300); await bereich(page, 'heute'); s = await sich();
  P.ok('Sicherung 8 Tage alt: Erinnerung oben', s.oben === 'Letzte Sicherung vor 8 Tagen Jetzt sichern', JSON.stringify(s));
  /* Ohne Sicherung zählt der älteste Eintrag, seit dem Ausbau (19.12.) auch eine Gym-Einheit oder ein Lauf (bis v309 nicht: Wer nur trainierte, wurde nie erinnert).
     8 Tage alt: 8 ≥ 7, fällig. Gegenfall: Lauf und Einheit vor 6 Tagen, keine Erinnerung. */
  { const nur = x => Object.assign({ S: { routines: [], running: null }, LY: {} }, x), lf = i => ({ runs: { a: { d: tag(i), m: 5000, s: 1500, hr: 150 } } }), gym = i => ({ ex: { e1: { n: 'Bankdrücken' } }, log: { [tag(i)]: { e1: [[60, 8]] } }, plans: {}, meta: {}, live: null });
    for (const [was, dat, soll] of [['nur ein Lauf vor 8 Tagen: Erinnerung oben', nur({ T: lf(8) }), 'Noch keine Sicherung gespeichert Jetzt sichern'], ['nur eine Gym-Einheit vor 8 Tagen: Erinnerung oben', nur({ K: gym(8) }), 'Noch keine Sicherung gespeichert Jetzt sichern'],
      ['Gegenfall, Lauf und Gym-Einheit vor 6 Tagen: keine Erinnerung', nur({ T: lf(6), K: gym(6) }), '']]) {
      const o = await oeffnen({ daten: dat }), oben = await text(o.page, '#v-heute .remind[data-h="export"]');
      P.ok('Sicherung, ' + was, oben === soll, oben);
      await o.browser.close(); fehler.push(...o.fehler); } }

  // --- Teil 7: Erklärungen erst nach Tipp auf das „i“; Farbe nur an der Veränderung ---
  /* Eine offene Erklärung bleibt stehen, wenn man die Klappzeile darunter antippt: Vorher verschwand sie beim Zeichnen, und die angetippte Zeile sprang um ihre Höhe nach oben.
     platz = Lage der Klappzeile auf dem Bildschirm; sie muss vor und nach dem Tipp dieselbe sein. Zuerst wird die Zeile in die Mitte geholt, damit der Tipp selbst nicht scrollt. */
  const infoAuf = id => page.evaluate(i => !document.getElementById('info-' + i).hidden && document.querySelector('.view:not([hidden]) [data-info="' + i + '"]').getAttribute('aria-expanded') === 'true', id);
  const platz = key => page.evaluate(k => Math.round(document.querySelector('.view:not([hidden]) [data-fold="' + k + '"]').getBoundingClientRect().top * 10) / 10, key);
  const bleibt = async (name, id, key) => {
    await page.evaluate(k => document.querySelector('.view:not([hidden]) [data-fold="' + k + '"]').scrollIntoView({ block: 'center' }), key);
    const vor = { auf: await infoAuf(id), y: await platz(key) }; await tipp(key);
    const nach = { auf: await infoAuf(id), y: await platz(key), zeile: (await stand(key)).auf };
    P.ok(name + ': die offene Erklärung bleibt beim Aufklappen stehen, die angetippte Zeile bleibt an ihrem Platz', vor.auf && nach.auf && nach.zeile && nach.y === vor.y, JSON.stringify({ vor, nach }));
  };
  /* Abstand eines Textes unter einer Überschrift: wie bei einer Liste 6 px (Abstand der Spalte 12 px, die Überschrift zieht das Folgende um 6 px heran), darunter die 12 px der Spalte.
     Vorher zog der Text selbst noch einmal 8 px hoch und saß 2 px in der Überschrift. */
  const unterKopf = kopf => page.evaluate(t => { const h = [...document.querySelectorAll('.view:not([hidden]) > h2.sec, .view:not([hidden]) > .blk.wrap > h2.sec')].find(x => x.textContent.indexOf(t) === 0), a = h.nextElementSibling, n = a.nextElementSibling || (a.parentNode.classList.contains('wrap') ? a.parentNode.nextElementSibling : null), r = e => e.getBoundingClientRect();
    return { was: a.tagName + '.' + a.className, oben: Math.round((r(a).top - r(h).bottom) * 10) / 10, unten: n ? Math.round((r(n).top - r(a).bottom) * 10) / 10 : null }; }, kopf);
  let uk;   // „Zusammenhänge“ (Heute, Woche) ist mit dem Umschalter ausgebaut; unterKopf prüft unten noch den Satz unter „Plan“
  await bereich(page, 'gewicht');
  /* Die Legende am Gewicht-Graphen (w-leg) ist mit v269 (Design A, randloser Graph) weggefallen; das Stehenbleiben einer offenen Erklärung prüft „Gym im Jahr“ unten */
  await cardioBlatt(page); await kurz();
  /* Cardio „Letzter Lauf“ ist seit v66 eine Klappzeile unter dem Graphen, seit dem großen Umbau (25.12.) mit ihm im Blatt „Alle Läufe“. Zu: Tag, Art, Strecke und Zeit, rechts der Vergleich der Effizienz (v67). Aufgeklappt: Pace, Effizienz, Puls und womit verglichen wird.
     Lauf von heute: 5000 m in 1500 s mit Puls 150 → „5,0 km in 25:00“, 5:00 /km, Effizienz 5000 / (25 × 150) = 1,333. Der Lauf davor ist der von gestern: 5000 m in 1620 s
     mit Puls 152 → 5:24 /km, Effizienz 5000 / (27 × 152) = 1,218. Pace 24 s pro km schneller, Effizienz 1,333 / 1,218 = 1,094 → +9,4 %. */
  const ll = '#an-body [data-fold="letzterLauf"]', llZu = (await text(page, ll)).replace(/\s+/g, ' ');
  P.ok('Cardio „Letzter Lauf“: zuerst zu, mit Tag, Strecke, Zeit und dem Vergleich der Effizienz', (await page.getAttribute(ll, 'aria-expanded')) === 'false' && llZu.includes('Letzter Lauf') && llZu.includes('Heute · 5,0 km in 25:00') && !llZu.includes('Outdoor') && llZu.includes('Effizienz +9,4 %') && !llZu.includes('schneller') && (await z('#an-body .kvs')) === 0, llZu);
  P.ok('Cardio „Letzter Lauf“: der Vergleich ist grün, die Zeile steht unter dem Graphen und über „Läufe“', await page.evaluate(() => {
    const v = document.querySelector('#an-body'), z = v.querySelector('[data-fold="letzterLauf"]'), probe = document.createElement('i'); document.body.appendChild(probe); probe.style.color = 'var(--good)';
    const gut = getComputedStyle(probe).color; probe.remove();
    const y = e => e.getBoundingClientRect().top;
    return getComputedStyle(z.querySelector('.fold .up')).color === gut && y(v.querySelector('[data-blk="div-card-chart"]')) < y(z) && y(z) < y(v.querySelector('[data-fold="laeufe"]')) && !v.querySelector('.card.last');
  }));
  await tipp('letzterLauf');
  const llAuf = (await text(page, '#an-body .kvs')).replace(/\s+/g, ' ');
  P.ok('Cardio „Letzter Lauf“: aufgeklappt stehen Pace, Effizienz und Puls mit Vergleich, darunter womit verglichen wird', ['Pace', '5:00', '24 s pro km schneller', 'Effizienz', 'Puls', 'Vergleich mit dem Lauf davor (Gestern).'].every(t => llAuf.includes(t)) && (await stand('letzterLauf')).auf, llAuf);
  await tipp('letzterLauf'); await page.click('#an-close'); await kurz(); await kurz();
  await page.click('#v-training .subtabs [data-v="kraft"]'); await kurz(); await page.click('#v-training [data-t="mode"][data-v="year"]'); await kurz();
  const jan = tag(0).slice(5, 7) === '01';   // im Januar hat das laufende Jahr noch keinen fertigen Monat (v214): Die Verbesserung steht dann im Vorjahr
  if (jan) { await page.click('#v-training .mnav button:first-child'); await kurz(); }
  await page.click('#v-training [data-info="k-tempo"]');
  await bleibt('Gym im Jahr „Monate“', 'k-tempo', 'gymMonate');   // seit v152 die einzige Klappzeile im Gym
  if (jan) { await page.click('#v-training .mnav button:last-child'); await kurz(); }
  await page.click('#v-training [data-t="mode"][data-v="month"]'); await kurz();
  /* Der Wechsel des Bereichs stellt den ersten Blick her: Klappzeilen zu, Erklärungen verborgen */
  await bereich(page, 'gewicht'); await kurz();
  await cardioBlatt(page); await kurz();
  /* Läufe: Nur die Veränderung trägt Farbe, „Effizienz 1,33“ davor bleibt in der Farbe der Nebentexte.
     Lauf von heute: 5000 m in 1500 s mit Puls 150 → 5000 / (25 × 150) = 1,333 m pro Herzschlag; gestern 5000 m in 1620 s mit Puls 152 → 5000 / (27 × 152) = 1,218.
     1,333 / 1,218 = 1,094 → +9,4 %, besser, also grün. */
  P.ok('Cardio „Läufe“: im Blatt von Anfang an offen', (await stand('laeufe')).auf);
  const eff = await page.evaluate(() => {
    const sm = document.querySelector('#an-body [data-t="lauf"] .r small'), sp = sm.querySelector('span'), f = el => getComputedStyle(el).color, probe = document.createElement('i'); document.body.appendChild(probe);
    probe.style.color = 'var(--good)'; const gut = f(probe); probe.style.color = 'var(--muted)'; const neben = f(probe); document.body.removeChild(probe);
    return { text: sm.textContent, teil: sp ? sp.textContent : '', fTeil: sp ? f(sp) : '', fRest: f(sm), gut, neben };
  });
  P.ok('Cardio „Läufe“: nur die Veränderung ist grün, der Rest wie die Nebentexte', eff.text === 'Effizienz 1,33 · +9,4 %' && eff.teil === '+9,4 %' && eff.fTeil === eff.gut && eff.fRest === eff.neben && eff.gut !== eff.neben, JSON.stringify(eff));
  await browser.close(); fehler.forEach(f => P.ok(f, false));

  // --- Teil 8: eigene kleine Daten ---
  /* Gym ohne Plan: Der Satz unter „Plan“ sitzt wie eine Liste 6 px unter der Überschrift, die Klappzeilen folgen mit 12 px. */
  const ohnePlan = daten(); ohnePlan.K.plans = {};
  ({ browser, page, fehler } = await oeffnen({ daten: ohnePlan }));
  await bereich(page, 'training'); await page.click('#v-training .subtabs [data-v="kraft"]'); await kurz();
  uk = await unterKopf('Plan');
  P.ok('Gym ohne Plan: der Satz unter „Plan“ hat 6 px Abstand zur Überschrift; „Training planen“ steht nicht mehr darunter, sondern hinter „Anpassen“ (29.12.)', uk.was === 'P.note' && uk.oben === 6 && !(await page.$('#v-training [data-tp="planen"]')) && !!(await page.$('#v-training h2.sec [data-k="ordnen"]')) && (await text(page, '#v-training h2.sec + .note')).indexOf('Lege einen Plan an') === 0, JSON.stringify(uk));
  await browser.close(); fehler.forEach(f => P.ok(f, false));

  /* Gewicht bei wenigen Einträgen im jüngsten Monat (Monatsanfang, oder wer einmal die Woche wiegt): heute einer, im Vormonat am 28., 21. und 14., davor einer.
     Offen ist ein Monat, solange in den jüngeren weniger als drei Einträge liegen: laufender Monat (davor 0), Vormonat (davor 1), der Monat davor nicht (davor 1 + 3 = 4).
     Nach einem Tipp auf „Seit …“ stehen also vier Zeilen da, darunter die jüngsten drei (heute, 28., 21.). */
  const w = leer(), wTage = [tag(0), monat(1) + '-28', monat(1) + '-21', monat(1) + '-14'];
  wTage.forEach((k, i) => { w.W.entries[k] = 80 + i * 0.3; }); w.W.entries[monat(2) + '-20'] = 82;
  const gewicht = async dat => {
    const o = await oeffnen({ daten: dat }); await bereich(o.page, 'gewicht'); await o.page.click('#v-gewicht [data-w="liste"]'); await o.page.waitForTimeout(60);
    const r = { monate: await o.page.$$eval('#an-body .mon', l => l.map(b => b.getAttribute('aria-expanded') === 'true' ? 'auf' : 'zu').join(' ')), zeilen: await o.page.$$eval('#an-body [data-w="edit"]', l => l.map(b => b.dataset.k).join(' ')) };
    if (r.zeilen.includes(' ')) { await o.page.click('#an-body [data-w="edit"] >> nth=1'); await o.page.waitForTimeout(150); }
    r.blatt = await o.page.inputValue('#w-date');
    await o.browser.close(); o.fehler.forEach(f => P.ok(f, false));
    return r;
  };
  let gw = await gewicht(w);
  P.ok('Gewicht, heute ein Eintrag und drei im Vormonat: ein Tipp auf „Seit …“ zeigt beide Monate offen, den dritten zu', gw.monate === 'auf auf zu' && gw.zeilen === wTage.join(' '), JSON.stringify(gw));
  P.ok('… und der zweitjüngste Eintrag (28. des Vormonats) ist mit dem nächsten Tipp im Blatt', gw.blatt === wTage[1], gw.blatt);
  /* Ein Eintrag je Monat, fünf Monate: offen sind der laufende (davor 0), der Vormonat (davor 1) und der davor (davor 2); zu sind die zwei ältesten (davor 3 und 4). */
  const w5 = leer(), w5Tage = [tag(0), monat(1) + '-15', monat(2) + '-15', monat(3) + '-15', monat(4) + '-15'];
  w5Tage.forEach((k, i) => { w5.W.entries[k] = 80 + i * 0.5; });
  gw = await gewicht(w5);
  P.ok('Gewicht, ein Eintrag je Monat: die drei jüngsten Monate sind offen, die zwei älteren zu', gw.monate === 'auf auf auf zu zu' && gw.zeilen === w5Tage.slice(0, 3).join(' '), JSON.stringify(gw));

  /* Die Liste der Einträge entsteht nur aufgeklappt, sonst würde jeder Tipp auf eine Klappzeile mit jedem Eintrag langsamer.
     Gezählt wird, wie oft die Seite bei einem Tipp auf „Übungen“ im Gym (zeichnet alles neu) eine Zahl formatiert (toLocaleString): mit den 56 Einträgen der Beispieldaten
     und mit 300 älteren dazu. Jede Zeile eines Eintrags formatiert ihr Gewicht zweimal; mit dem Fehler wären es 2 × 300 = 600 Aufrufe mehr. Zugeklappt kommt nichts dazu; verlangt wird weniger als ein Aufruf je zusätzlichem Eintrag. */
  const viele = daten(); for (let i = 100; i < 400; i++) viele.W.entries[tag(i)] = 81;
  const formatiert = async dat => {
    const o = await oeffnen({ daten: dat }); await bereich(o.page, 'training'); await o.page.click('#v-training [data-t="mode"][data-v="year"]');
    const n = await o.page.evaluate(() => { const echt = Number.prototype.toLocaleString; let k = 0; Number.prototype.toLocaleString = function (...a) { k++; return echt.apply(this, a); };
      document.querySelector('#v-training [data-fold="gymMonate"]').click(); Number.prototype.toLocaleString = echt; return k; });
    const offen = await o.page.getAttribute('#v-training [data-fold="gymMonate"]', 'aria-expanded');
    await o.browser.close(); o.fehler.forEach(f => P.ok(f, false));
    return { n, offen };
  };
  const f56 = await formatiert(d), f356 = await formatiert(viele);
  P.ok('Gewicht: mit 300 Einträgen mehr formatiert ein Tipp auf eine Klappzeile nicht mehr Zahlen (die Liste entsteht erst im Blatt)',
    f56.offen === 'true' && f356.offen === 'true' && f56.n > 0 && f356.n - f56.n < 300, JSON.stringify({ f56, f356 }));

  /* Cardio, Kachel „Effizienz“: Das Plus oder Minus zum Vormonat steht klein neben dem Wert (v66, vorher ein loser Satz unter den Kacheln). Uhr der Seite auf dem 15., je ein Lauf am 10. dieses und des letzten Monats.
     Dieser Monat: 5000 m in 1500 s mit Puls 150 → 5000 / (25 × 150) = 1,333. Vormonat 5000 m in 1620 s mit Puls 152 → 5000 / (27 × 152) = 1,218. 1,333 / 1,218 = 1,094 → „+9,4 %“, grün.
     Zweiter Fall, Vormonat 5000 m in 1800 s mit Puls 160 → 5000 / (30 × 160) = 1,042. 1,333 / 1,042 = 1,280 → ab 10 % ohne Nachkommastelle „+28 %“ (sonst wird die Kachel bei 320 px zu eng). */
  for (const [sek, puls, soll] of [[1620, 152, '+9,4 %'], [1800, 160, '+28 %']]) {
    const c = leer(), M = monat(0);
    c.T = { hk: {}, runs: { a: { d: M + '-10', m: 5000, s: 1500, hr: 150, k: 'out' }, b: { d: monat(1) + '-10', m: 5000, s: sek, hr: puls, k: 'out' } } };
    ({ browser, page, fehler } = await oeffnen({ daten: c, breite: 320, uhr: new Date(+M.slice(0, 4), +M.slice(5) - 1, 15, 12) }));
    await cardioBlatt(page); await kurz();
    const kachel = await page.evaluate(() => {
      const v = document.querySelector('#an-body'), f = [...v.querySelectorAll('.fig')].find(e => e.textContent.includes('Effizienz')), d = f.querySelector('b .up, b .down');
      return { text: f.textContent, delta: d ? d.textContent : '', gruen: !!f.querySelector('b .up'), satz: v.textContent.includes('Effizienz im Schnitt'), passt: f.querySelector('b').scrollWidth <= f.clientWidth, seite: ['#ansheet', '#scroll'].every(q => document.querySelector(q).scrollWidth <= document.querySelector(q).clientWidth) };
    });
    P.ok('Cardio, Kachel „Effizienz“: ' + soll + ' zum Vormonat neben dem Wert, grün, kein loser Satz, passt bei 320 px', kachel.delta === soll && kachel.gruen && kachel.text.includes('1,33') && !kachel.satz && kachel.passt && kachel.seite, JSON.stringify(kachel));
    await browser.close();
  }
  /* Ohne Puls gibt es keine Effizienz: Dann steht rechts in der Zeile „Letzter Lauf“ der Vergleich der Pace. Läufe am 10. (5000 m in 1620 s) und am 12. (5000 m in 1500 s): 24 s pro km schneller. */
  {
    const c = leer(), M = monat(0);
    c.T = { hk: {}, runs: { a: { d: M + '-10', m: 5000, s: 1620, hr: null, k: 'out' }, b: { d: M + '-12', m: 5000, s: 1500, hr: null, k: 'out' } } };
    ({ browser, page, fehler } = await oeffnen({ daten: c, uhr: new Date(+M.slice(0, 4), +M.slice(5) - 1, 15, 12) }));
    await cardioBlatt(page); await kurz();
    const ohne = (await text(page, '#an-body [data-fold="letzterLauf"]')).replace(/\s+/g, ' ');
    P.ok('Cardio „Letzter Lauf“ ohne Puls: rechts steht der Vergleich der Pace', ohne.includes('24 s schneller') && !ohne.includes('Effizienz'), ohne);
  }
  await browser.close();

  // --- Cardio: Die Karte mit dem Verlauf gibt es erst, wenn es einen Graphen gibt (v76; vorher stand bei einem einzigen Lauf eine leere Karte mit zwei Knöpfen da) ---
  const lf = (i, hr) => ({ d: tag(i), m: 5000, s: 1500 + i * 60, hr, k: 'out' }), nurLaeufe = runs => ({ S: { routines: [], running: null }, LY: {}, T: { runs } });
  const karte = async runs => { const o = await oeffnen({ daten: nurLaeufe(runs) }); await cardioBlatt(o.page);
    const r = await o.page.evaluate(() => { const k = document.querySelector('#an-body [data-blk="div-card-chart"]'), v = document.querySelector('#an-body'); return { karte: !!k, graph: !!(k && k.querySelector('svg')), knoepfe: k ? k.querySelectorAll('[data-t="metric"]').length : 0, satz: v.innerText.includes('Ab zwei Läufen'), letzter: !!v.querySelector('[data-fold="letzterLauf"]'), laeufe: !!v.querySelector('[data-fold="laeufe"]') }; });
    fehler.push(...o.fehler); await o.browser.close(); return r; };
  const einer = await karte({ a: lf(0, 143) });
  P.ok('Cardio, ein Lauf: keine Karte mit dem Verlauf, kein Satz „Ab zwei Läufen“; „Letzter Lauf“ und „Läufe“ stehen da', !einer.karte && !einer.satz && einer.letzter && einer.laeufe, JSON.stringify(einer));
  const zwei = await karte({ a: lf(0, 143), b: lf(3, 150) });
  P.ok('Cardio, zwei Läufe mit Puls: Karte mit Graph und beiden Knöpfen', zwei.karte && zwei.graph && zwei.knoepfe === 2, JSON.stringify(zwei));
  // zwei Läufe ohne Puls: Für die Effizienz gibt es keinen Graphen, für die Pace schon. Die Karte bleibt, damit man auf „Pace“ umschalten kann.
  const ohne = await karte({ a: lf(0, null), b: lf(3, null) });
  P.ok('Cardio, zwei Läufe ohne Puls: Karte bleibt mit dem Hinweis und den Knöpfen (Pace hat einen Graphen)', ohne.karte && !ohne.graph && ohne.knoepfe === 2 && ohne.satz, JSON.stringify(ohne));

  // --- Gewicht und Heute ohne Doppeltes und ohne leere Zeilen (v78, seine Bildschirmfotos vom 23.11.) ---
  // Erster Eintrag 80,0 kg, der letzte knapp darunter (79,99 kg), Ziel 83 ab 80. Der Schnitt liegt damit um weniger als 0,05 kg unter dem Anfang:
  // gerundet „0,0“. Davor konnte dort „−0,0 kg“ stehen; ein Vorzeichen vor einer Null gibt es nicht mehr.
  const gwi = await oeffnen({ daten: { S: { routines: [], running: null }, LY: {}, W: { goal: 83, goalFrom: 80, entries: { [tag(66)]: 80, [tag(3)]: 79.99 } } } });
  await bereich(gwi.page, 'gewicht');
  /* seit v269 (Design A) eine Liste statt Kacheln und Zielkarte: Ziel, Seit …, zuletzt gewogen */
  const zeilen = await gwi.page.$$eval('#v-gewicht .a-liste .kv', l => l.map(f => f.innerText.replace(/\s+/g, ' ').trim()));
  P.ok('Gewicht: Zeile „Seit … 0,0 kg“ ohne Vorzeichen', zeilen.some(z => /^Seit .* 0,0 kg$/.test(z)) && !zeilen.some(z => /[−+]0,0/.test(z)), JSON.stringify(zeilen));
  P.ok('Gewicht: das Ziel steht einmal, als Zeile „Ziel 83,0 kg · noch 3,0 kg“ (bei 0 % keine Prozentzahl)', zeilen.filter(z => z.includes('Ziel')).length === 1 && zeilen.some(z => z === 'Ziel 83,0 kg noch 3,0 kg') && !(await text(gwi.page, '#v-gewicht')).includes('0 %'), JSON.stringify(zeilen));
  P.ok('Gewicht: Zielzeile ohne Symbol und ohne Balken', await gwi.page.evaluate(() => { const r = document.querySelector('#v-gewicht .a-liste [data-w="goal"]'); return !!r && !r.querySelector('.glyph') && !r.querySelector('.fill'); }));
  // Heute (18.12., PLAN-GESUNDHEIT.md): Kacheln Erholung, Schlaf, Gewicht, Training, nur mit Inhalt. Nur Gewicht eingetragen → nur die Kachel Gewicht, kein „Tippe, um …“
  await bereich(gwi.page, 'heute');
  const ov = await gwi.page.$$eval('#v-heute .hk', l => l.map(b => [...b.classList].find(c => c !== 'hk' && c.startsWith('hk-')).slice(3)).join());
  P.ok('Heute: Übersicht zeigt nur Kacheln mit Inhalt (hier Gewicht)', ov === 'gewicht' && !(await text(gwi.page, '#v-heute')).includes('Tippe, um'), ov);
  fehler.push(...gwi.fehler); await gwi.browser.close();
  const le = await oeffnen(); await bereich(le.page, 'heute');
  P.ok('Heute, leere App: der Empfang wie in den anderen Bereichen (v167; auf einem neuen Gerät seit P9 der Gruß „Willkommen“)', (await text(le.page, '#v-heute .empty h2')) === 'Willkommen');
  P.ok('Heute, leere App: keine Kacheln und keine leere Fläche dafür', !(await le.page.$('#v-heute .hk')) && !(await text(le.page, '#v-heute')).includes('Tippe, um'), await text(le.page, '#v-heute'));
  fehler.push(...le.fehler); await le.browser.close();

  // Feste Uhr (Sonntag, 15.11.2026, 12 Uhr): gewogen am 14. und 15., Lauf am 15. (5 km), Gym am 12.11. (Woche ab 9.11.); Arbeit und Uni stehen nicht mehr auf Heute
  const hd = { S: { routines: [], running: null }, LY: {}, W: { goal: null, goalFrom: null, entries: { '2026-11-14': 80, '2026-11-15': 80.2 } }, T: { runs: { a: { d: '2026-11-15', m: 5000, s: 1500, hr: 150 } } },
    N: { folders: {}, tasks: {}, notes: {}, work: { rate: 1450, e: { a1: { d: '2026-11-14', a: 840, b: 1230, p: 30, r: 1450 } } }, uni: { e: { u1: { d: '2026-11-12', f: 'kons', p: 400, n: '' } } } },
    K: { ex: { e1: { n: 'Bankdrücken' } }, log: { '2026-11-12': { e1: [[70, 8], [60, 7]] } }, plans: { p1: { n: 'Oberkörper', items: [{ id: 'e1', sets: 3 }] } }, meta: {}, live: null } };
  const h8 = await oeffnen({ daten: hd, uhr: new Date(2026, 10, 15, 12) }), q8 = h8.page, w8 = () => q8.waitForTimeout(200);
  await bereich(q8, 'heute');
  P.ok('Heute: keine Wochenleiste mehr (sein Wort 18.12.), auch kein Kalender-Zeichen oben (mit den Terminen ausgebaut, 19.12.)', !(await q8.$('#v-heute .wk')) && !(await q8.$('#kalknopf')));
  const ov8 = await q8.$$eval('#v-heute .hk', l => l.map(b => b.innerText.replace(/\s+/g, ' ').trim()));
  P.ok('Heute, Kacheln: Gewicht und Training (2 Einheiten: 1 × Gym, 5,0 km); keine Arbeit, keine Uni, keine Finanzen', ov8.length === 2 && ov8[0].startsWith('Gewicht 80,1kg') && ov8[1] === 'Training 2Einheiten 1 × Gym · 5,0 km', JSON.stringify(ov8));
  { const pk = await q8.$$eval('#v-heute .hk-woche i', l => l.map(i => i.className.trim() || '-').join(' ')); P.ok('Heute, Training: je Wochentag ein Punkt, Donnerstag (12.11.) und Sonntag trainiert, Sonntag ist heute', pk === '- - - an - - an heute', pk); }
  await q8.click('#v-heute .hk-training'); await w8();
  P.ok('Tipp auf „Training“ öffnet Training', await q8.isVisible('#v-training'));
  // Gym: Satz 1 mit 72,5 × 8 (letztes Mal 70 × 8) → „+2,5“ am Gewicht. Satz 2 mit 60 × 9 (letztes Mal 60 × 7) → „+2“ an den Wiederholungen. Satz 3 gab es letztes Mal nicht → nichts.
  await bereich(q8, 'training'); await q8.click('#v-training .subtabs [data-v="kraft"]'); await w8(); await q8.click('#v-training [data-k="start"]'); await q8.waitForTimeout(300);
  const satz = async (kg, wdh) => { await zahlWahl(q8, '#l-w', kg); await zahlWahl(q8, '#l-r', wdh); await q8.click('#l-items .chk'); await w8(); };
  await satz('72,5', '8'); await satz('60', '9'); await satz('50', '5');
  const zeilen8 = await q8.$$eval('#l-items .lx > .lt .lt-r', l => l.map(z => [...z.querySelectorAll('.mehr')].map(m => m.parentElement.textContent.replace(/\s+/g, '')).join('/')));
  P.ok('Gym: „+2,5“ am Gewicht von Satz 1, „+2“ an den Wiederholungen von Satz 2, nichts an Satz 3', zeilen8.join('|') === '72,5+2,5|9+2|', JSON.stringify(zeilen8));
  await q8.click('#l-del'); await q8.click('#l-del'); await w8();
  fehler.push(...h8.fehler); await h8.browser.close();
  await P.ende(null, fehler);
});
