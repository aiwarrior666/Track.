// Verlauf im Blatt der Übung (17.12., seine Wahl C): alle Einheiten untereinander statt „Monat | Jahr“ mit Pfeilen. Nur erfundene Daten.
// Am Stand davor rot: ALT=<ordner mit der alten index.html> node tests/verlauf.js
const { oeffnen, text, bereich, gespeichert, pruefer, lauf } = require('./lib');

const UHR = new Date(2026, 2, 15, 12), pad = n => String(n).padStart(2, '0');
const vor = n => { const d = new Date(2026, 2, 15 - n, 12); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
/* Bank: 35 Einheiten, jede Woche eine, gestern (14.3.2026) bis 19.7.2025; elf davon 2026. Kurz: drei Einheiten in diesem Jahr. Alt: zwei Einheiten nur 2025. */
const daten = () => {
  const K = { ex: { b: { n: 'Bank', st: 2.5 }, k: { n: 'Kurz', st: 2.5 }, a: { n: 'Alt', st: 2.5 } }, log: {}, meta: {}, live: null, plans: { p1: { n: 'Probe', o: 1, items: [{ id: 'b', sets: 2 }, { id: 'k', sets: 2 }, { id: 'a', sets: 2 }] } } };
  for (let i = 0; i < 35; i++) K.log[vor(1 + 7 * i)] = { b: [[60, 8 + (i % 3)], [60, 8]] };
  [2, 9, 16].forEach(n => { K.log[vor(n)] = { k: [[20, 10], [20, 9]] }; });
  [100, 107].forEach(n => { K.log[vor(n)] = { a: [[30, 10], [30, 9]] }; });
  return { S: { routines: [], running: null }, LY: {}, K };
};
const URL = process.env.ALT ? 'file://' + process.env.ALT + '/index.html' : undefined;

lauf(async () => {
  const P = pruefer('Verlauf der Übung');
  for (const [breite, hell] of [[390, false], [320, true]]) {
    const B = ' (' + breite + ' px' + (hell ? ', hell' : '') + ')';
    const o = await oeffnen({ uhr: UHR, daten: daten(), breite, hell, url: URL }), p = o.page;
    const auf = async name => { await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await p.waitForTimeout(250); await bereich(p, 'training'); await p.click('#v-training .subtabs [data-v="kraft"]'); await p.waitForTimeout(150);
      await p.click('#v-training h2.sec [data-k="ordnen"]'); await p.waitForTimeout(200); await p.click('#osheet [data-o="uebungen"]').catch(() => 0); await p.waitForTimeout(100);
      if (!(await p.$('#osheet [data-k="ex"]:has-text("' + name + '")'))) { await p.click('#osheet [data-fold="uebungenAlt"]'); await p.waitForTimeout(100); }
      await p.click('#osheet [data-k="ex"]:has-text("' + name + '")'); await p.waitForTimeout(300); };
    /* Reihenfolge im Verlauf: je Kind der Liste sein Tag (ein Kind, das keine Karte ist, steht als „?“ da) */
    const folge = () => p.evaluate(() => { const x = document.querySelector('#x-recap .xh'); return x ? [...x.children].map(e => e.classList.contains('lastx') ? e.querySelector('.note span').textContent.split(' · ')[0] : '?') : []; });
    const karten = () => p.$$eval('#x-recap .lastx', l => l.length);
    const s0 = JSON.stringify(await gespeichert(p));

    await auf('Bank');
    const f1 = await folge();
    P.ok('Überschrift „Einheiten“, kein „Monat | Jahr“, keine Pfeile, keine Kacheln je Monat' + B, (await text(p, '#x-recap h2.sec')) === 'Einheiten' && !(await p.$('#x-recap .seg2, #x-recap .mnav, #x-recap .figs, #x-recap .entries')), await text(p, '#x-recap h2.sec'));
    P.ok('35 Einheiten: zuerst die 30 neuesten, „Gestern“ oben, darunter „Ältere Einheiten“' + B, (await karten()) === 30 && f1[0] === 'Gestern' && (await text(p, '#x-recap [data-xr="mehr"]')) === 'Ältere Einheiten', (await karten()) + ' / ' + f1[0]);
    /* elf Einheiten 2026 (14.3. bis 3.1.), dann der 27.12.2025: keine Zwischenzeile, die Karte nennt ihr Jahr selbst */
    P.ok('Jahreswechsel: nach der elften Karte (Sa., 3. Jan.) folgt „27. Dez. 2025“, nur Karten in der Liste' + B, f1[10] === 'Sa., 3. Jan.' && f1[11] === '27. Dez. 2025' && f1.indexOf('?') < 0, f1.slice(9, 13).join(' | '));
    /* scrollen: die älteren kommen von selbst, das Blatt bleibt an seiner Stelle */
    await p.evaluate(() => { const d = document.querySelector('#xsheet'); d.scrollTop = d.scrollHeight; }); await p.waitForTimeout(300);
    const f2 = await folge(), oben = await p.evaluate(() => document.querySelector('#xsheet').scrollTop);
    P.ok('ans Ende gescrollt: alle 35 Einheiten, älteste zuletzt (19. Juli 2025), Knopf weg, das Blatt springt nicht nach oben' + B, (await karten()) === 35 && f2[f2.length - 1] === '19. Juli 2025' && !(await p.$('#x-recap [data-xr="mehr"]')) && oben > 1000, (await karten()) + ' / ' + f2[f2.length - 1] + ' / ' + oben);
    P.ok('… die ersten 30 stehen unverändert davor' + B, f2.slice(0, f1.length).join('|') === f1.join('|'));
    P.ok('nichts ragt seitlich hinaus' + B, await p.evaluate(() => { const d = document.querySelector('#xsheet'); return d.scrollWidth <= d.clientWidth + 1; }));
    /* neu geöffnet beginnt es wieder bei 30; der Knopf geht auch per Tipp */
    await auf('Bank');
    const n3 = await karten(); await p.click('#x-recap [data-xr="mehr"]'); await p.waitForTimeout(150);
    P.ok('neu geöffnet: wieder 30; Tipp auf „Ältere Einheiten“ zeigt alle 35' + B, n3 === 30 && (await karten()) === 35 && !(await p.$('#x-recap [data-xr="mehr"]')), n3 + ' / ' + (await karten()));
    /* Gegenfälle: kurzer Verlauf ohne Knopf; Verlauf nur im Vorjahr */
    await auf('Kurz');
    const fk = await folge();
    P.ok('Gegenfall, drei Einheiten in diesem Jahr: drei Karten ohne Jahr im Tag, kein Knopf' + B, fk.length === 3 && !fk.some(t => /\d{4}|\?/.test(t)) && !(await p.$('#x-recap [data-xr="mehr"]')), fk.join(' | '));
    await auf('Alt');
    const fa = await folge();
    P.ok('Verlauf nur im Vorjahr: zwei Karten, beide mit „2025“ im Tag' + B, fa.length === 2 && fa.every(t => /2025$/.test(t)), fa.join(' | '));
    P.ok('gespeichert wird beim Ansehen nichts' + B, JSON.stringify(await gespeichert(p)) === s0);
    P.ok('keine Seitenfehler' + B, !o.fehler.length, o.fehler.join());
    await o.browser.close();
  }
  await P.ende(null, []);
});
