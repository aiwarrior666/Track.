// v333, seine Wünsche vom 22.12.: Reihenfolge der Reiter, Ablesen bis zum letzten Wert mit dem Daumen, „normal“ statt „wie sonst“ in der Signatur, Einträge hinter „Seit …“.
// Alten Stand prüfen (muss rot sein): ALT=<ordner mit index.html> node tests/bau3.js
const { tag, oeffnen, text, bereich, gespeichert, pruefer, lauf } = require('./lib');
const URL = process.env.ALT ? 'file://' + process.env.ALT.replace(/\/$/, '') + '/index.html' : undefined;
const kurz = (p, ms) => p.waitForTimeout(ms || 250);
/* 40 Nächte: HRV 60 ± 1, letzte Nacht 90 (weit über normal, gut); Ruhepuls 50 ± 1, letzte Nacht 70 (weit über normal, schlecht); Atmung gleichbleibend (normal) */
function kp() {
  const o = {};
  for (let i = 0; i < 40; i++) {
    const k = tag(i), m = new Date(k + 'T00:00:00').getTime(), w = i % 3 - 1;
    o[k] = { sl: 450, na: m, nb: m + 470 * 6e4, pw: 20, pr: 100, pt: 80, pk: 270, nv: i ? 60 + w : 90, nh: 55, nq: i ? 50 + w : 70, no: 96, nr: 14 + i % 2 * .2, wz: 1, sc: 9000, ex: 30, hv: 55, rp: 54 };
  }
  return o;
}
const D = (entries, mit) => ({ S: { routines: [], running: null }, LY: {}, W: { goal: 92, goalFrom: 88, entries }, T: { runs: {}, kp: mit ? kp() : {} }, K: { ex: {}, log: {}, plans: {}, meta: {}, live: null }, E: {} });
const viele = {}; for (let i = 0; i < 60; i += 2) viele[tag(i)] = 90 + i % 5 / 10;

lauf(async () => {
  const P = pruefer('Wünsche vom 22.12. (v333)');
  const o = await oeffnen({ url: URL, daten: D(viele, true), finger: true }), p = o.page;
  await bereich(p, 'gewicht'); await kurz(p);
  const reiter = (await p.$$eval('#v-gewicht .subtabs button', l => l.map(b => b.textContent.trim()))).join(' ');
  P.ok('Reiter: Schlaf, Erholung, (Belastung,) Alter, Gewicht', reiter.replace('Belastung ', '') === 'Schlaf Erholung Alter Gewicht', reiter);

  /* „normal“ und Signatur statt Grün, die schlechte Richtung bleibt rot */
  await p.click('#v-gewicht .subtabs [data-v="erholung"]'); await kurz(p);
  const kachel = v => p.evaluate(v => {
    const k = document.querySelector('#v-gewicht .gwk[data-v="' + v + '"]'), s = k.querySelector('.gw-s'), e = k.querySelector('.nw-b em');
    return { wort: s.textContent, verlauf: getComputedStyle(s).backgroundImage, punkt: e && getComputedStyle(e).backgroundColor };
  }, v);
  const hv = await kachel('nv'), rp = await kachel('nq'), at = await kachel('nr');
  P.ok('HRV weit darüber: „über normal“ im Signatur-Verlauf, Punkt in der Signatur', hv.wort === 'über normal' && /linear-gradient/.test(hv.verlauf) && hv.punkt === 'rgb(99, 102, 241)', JSON.stringify(hv));
  const rot = (/rgb\((\d+), (\d+), (\d+)/.exec(rp.punkt || '') || []).slice(1).map(Number);
  P.ok('Gegenfall: Ruhepuls weit darüber ist schlecht: „über normal“, Punkt rot, kein Verlauf', rp.wort === 'über normal' && rp.verlauf === 'none' && rot[0] > 180 && rot[2] < 140, JSON.stringify(rp));
  P.ok('Atemfrequenz im Bereich: „normal“', at.wort === 'normal' && at.verlauf === 'none', JSON.stringify(at));
  for (const r of ['erholung', 'nacht']) {
    await p.click('#v-gewicht .subtabs [data-v="' + r + '"]'); await kurz(p);
    const t = await text(p, '#v-gewicht'); P.ok('nirgends mehr „sonst“ (' + r + ')', !/sonst/.test(t), (t.match(/.{0,30}sonst/) || [''])[0]);
  }

  /* Ablesen: Der Finger setzt auf und zieht nach rechts; der letzte Wert kommt schon 56 Punkte vor dem Rand. Aufsetzen zeigt genau die Stelle, nach links eins zu eins, Maus unverändert */
  await p.click('#v-gewicht .subtabs [data-v="gewicht"]'); await kurz(p);
  const lies = (art, xs) => p.evaluate(([art, xs]) => {
    const s = document.querySelector('#v-gewicht svg.scrub'), r = s.getBoundingClientRect(), y = r.top + 60, pts = JSON.parse(s.dataset.pts), f = r.width / s.viewBox.baseVal.width;
    const nah = x => pts.reduce((a, q) => Math.abs(r.left + q[0] * f - x) < Math.abs(r.left + a[0] * f - x) ? q : a);
    const schick = (n, x) => s.dispatchEvent(new PointerEvent(n, { bubbles: true, pointerType: art, clientX: x, clientY: y, buttons: 1 }));
    const aus = xs.map((x, i) => {
      schick(i ? 'pointermove' : 'pointerdown', x);
      const m = s.querySelector('.g-scrub circle').style.transform.match(/translate\(([\d.]+)px/);
      return { x, i: pts.findIndex(q => Math.abs(q[0] - m[1]) < .06), soll: pts.indexOf(nah(x)) };
    });
    schick('pointerup', xs[xs.length - 1]); return { n: pts.length, aus };
  }, [art, xs]);
  for (const w of [390, 320]) {
    await p.setViewportSize({ width: w, height: 844 }); await kurz(p);
    let a = await lies('touch', [150, 200, w - 56]);
    P.ok(w + ' px: Aufsetzen zeigt die Stelle unter dem Finger', a.aus[0].i === a.aus[0].soll, JSON.stringify(a.aus));
    P.ok(w + ' px: 56 Punkte vor dem Rand steht die Marke auf dem letzten Wert', a.aus[2].i === a.n - 1, JSON.stringify(a.aus));
    a = await lies('touch', [w - 100, w - 56, w - 100, 150]);
    P.ok(w + ' px: kurz vor dem Rand aufgesetzt: letzter Wert, zurück dieselbe Stelle, nach links eins zu eins', a.aus[1].i === a.n - 1 && a.aus[2].i === a.aus[0].i && a.aus[3].i === a.aus[3].soll, JSON.stringify(a.aus));
    a = await lies('touch', [w - 5]);
    P.ok(w + ' px: Tipp ganz am Rand: letzter Wert', a.aus[0].i === a.n - 1, JSON.stringify(a.aus));
    const alle = []; for (let x = 150; x <= w - 56; x++) alle.push(x);
    a = await lies('touch', alle); const da = new Set(a.aus.map(q => q.i)).size;
    P.ok(w + ' px: beim Ziehen kommt jeder Wert vor, keiner wird übersprungen', da === a.n - a.aus[0].i, da + ' von ' + (a.n - a.aus[0].i));
    a = await lies('mouse', [150, w - 56]);
    P.ok(w + ' px, Gegenfall Maus: unverändert unter dem Zeiger', a.aus.every(q => q.i === q.soll), JSON.stringify(a.aus));
  }
  P.ok('keine Seitenfehler', !o.fehler.length, o.fehler.join(' | ')); await o.browser.close();

  /* Ein einziger Eintrag, nicht von heute: Er bleibt über „Seit …“ erreichbar; Löschen schließt das leere Blatt, Rückgängig holt ihn zurück */
  const e = await oeffnen({ url: URL, daten: D({ [tag(3)]: 81.5 }) }), q = e.page;
  await bereich(q, 'gewicht'); await kurz(q); await q.click('#v-gewicht [data-w="liste"]', { timeout: 3000 }); await kurz(q);
  P.ok('ein Eintrag: das Blatt zeigt ihn', (await q.$$('#an-body [data-w="edit"]')).length === 1 && /81,50?/.test(await text(q, '#an-body')), await text(q, '#an-body'));
  await q.click('#an-body [data-w="edit"]'); await kurz(q); await q.click('#w-del'); await kurz(q, 500);
  P.ok('gelöscht: kein leeres Blatt bleibt stehen, die Seite sagt „Noch kein Eintrag“', !(await q.$('dialog[open]')) && /Noch kein Eintrag/.test(await text(q, '#v-gewicht')));
  await q.click('#toast button'); await kurz(q);
  P.ok('Rückgängig: der Eintrag ist wieder da', (await gespeichert(q)).W.entries[tag(3)] === 81.5);
  P.ok('keine Seitenfehler (ein Eintrag)', !e.fehler.length, e.fehler.join(' | '));
  await P.ende(e.browser);
});
