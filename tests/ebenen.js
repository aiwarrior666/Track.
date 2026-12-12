// Ebenen und Fortschritt (v271, sein Wort 12.12.): Gym „Fortschritt seit Beginn“ mit Ebene, Training → Fortschritt, Heute „Nächstes“ statt Erholung.
const { oeffnen, text, bereich, pruefer, lauf } = require('./lib');
const leer = () => ({ S: { routines: [], running: null }, LY: {} });
const tage = (bis, n, f) => { const o = {}, t = new Date(bis + 'T12:00:00'); for (let i = 0; i < n; i++) { const d = new Date(t); d.setDate(d.getDate() - i); o[d.toLocaleDateString('sv-SE')] = f(i); } return o; };

lauf(async () => {
  const P = pruefer('Ebenen und Fortschritt');
  const UHR = new Date(2026, 11, 12, 9, 5);   // Samstag; die Woche beginnt am 7.12.

  /* 1. Fortschritt je Einheit: Übung a (100 × 10) und b (50 × 10). 1.12.: a, b (Beginn, 100 %). 3.12.: a 110 → +10 % (b fehlt, zählt nicht). 5.12.: b 55 → +10 %, Stand 121 %.
        8.12.: a 110 (±0) und b 50 (50/55): geometrisches Mittel √(1 · 0,909) = 0,9535 → −4,7 %, Stand 1,21 · 0,9535 = 1,1537 → „+15,4 %“. */
  {
    const d = leer(); d.K = { ex: { a: { n: 'Bank' }, b: { n: 'Rudern' } }, plans: { p: { n: 'Oberkörper', items: [{ id: 'a', sets: 1 }, { id: 'b', sets: 1 }], o: 1 } }, log: {
      '2026-12-01': { a: [[100, 10]], b: [[50, 10]] }, '2026-12-03': { a: [[110, 10]] }, '2026-12-05': { b: [[55, 10]] }, '2026-12-08': { a: [[110, 10]], b: [[50, 10]] } }, meta: { '2026-12-08': { plan: 'p' } }, live: null };
    const { browser, page, fehler } = await oeffnen({ uhr: UHR, daten: d });
    await bereich(page, 'training');
    if (await page.$('#v-training .subtabs [data-v="kraft"]')) await page.click('#v-training .subtabs [data-v="kraft"]');
    await page.waitForTimeout(150);
    P.ok('Gym: Zeile „Fortschritt seit Beginn +15,4 %“ in Grün', (await text(page, '#v-training .k-fort')) === 'Fortschritt seit Beginn +15,4 %' && !!(await page.$('#v-training .k-fort b.up')), await text(page, '#v-training .k-fort'));
    await page.click('#v-training [data-k="eb"][data-v="fort"]'); await page.waitForTimeout(150);
    const hero = await text(page, '#v-training .hero');
    P.ok('Ebene: groß +15,4 %, vier Einheiten seit 1. Dezember', hero.includes('+15,4') && hero.includes('4 Einheiten seit 1. Dezember 2026'), hero);
    const l = await page.$$eval('#v-training .entries li', l => l.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
    P.ok('Ebene: Einheiten neueste oben mit Veränderung (−4,7 %, +10,0 %, +10,0 %, Beginn), Name des Plans', l.length === 4 && /^Oberkörper.*−4,7 %$/.test(l[0]) && /\+10,0 %$/.test(l[1]) && /\+10,0 %$/.test(l[2]) && /Beginn$/.test(l[3]), JSON.stringify(l));
    const pts = await page.$eval('#v-training .k-fort-g svg', s => JSON.parse(s.dataset.pts || '[]').map(q => q[2]));
    P.ok('Kurve: Wert nur beim Ablesen, mit Tag, Einheit, Stand und Veränderung', pts.length === 4 && pts[3] === '8. Dez Oberkörper · 115,4 % (−4,7 %)' && !(await page.$('#v-training .k-fort-g svg text')), JSON.stringify(pts));
    await page.click('#v-training .eb-zur'); await page.waitForTimeout(150);
    P.ok('„‹ Gym“ führt zurück', !!(await page.$('#v-training .k-fort')));
    P.ok('keine Fehler', fehler.length === 0, fehler.join(' | '));
    await browser.close();
  }

  /* 2. Fortschritt: Ruhepuls sinkt (besser), HRV steigt, VO2max steigt; alle kleinen Kurven beginnen links in der Mitte, oben = besser */
  {
    const d = leer(); d.T = { runs: {}, vo: tage('2026-12-12', 120, i => +(50 - i * 0.02).toFixed(1)), kp: tage('2026-12-12', 120, i => ({ rp: 50 + Math.round(i / 20), hv: 70 - Math.round(i / 10) })) };
    const { browser, page, fehler } = await oeffnen({ uhr: UHR, daten: d });
    await bereich(page, 'training');
    const reiter = await page.$$eval('#v-training .subtabs button', l => l.map(b => b.textContent));
    P.ok('Training: Reiter Gym, Cardio, Fortschritt', reiter.join() === 'Gym,Cardio,Fortschritt', reiter.join());
    await page.click('#v-training .subtabs [data-v="fort"]'); await page.waitForTimeout(150);
    const z = await page.$$eval('#v-training .f-z', l => l.map(b => { const p = b.querySelector('.f-sp path').getAttribute('d'), m = /^M([\d.]+) ([\d.]+)/.exec(p), e = p.trim().split(/[ A-Z]+/).filter(Boolean).map(Number).slice(-1)[0];
      return { n: b.querySelector('span').textContent, start: m ? m[1] + ' ' + m[2] : '', endeY: e, klasse: (b.querySelector('b small') || {}).className }; }));
    P.ok('drei Werte mit Daten: VO2max, Ruhepuls, HRV (Gym und Laufeffizienz ohne Daten fehlen)', z.map(q => q.n).join() === 'VO2max,Ruhepuls,HRV', JSON.stringify(z));
    P.ok('alle Kurven beginnen am selben Punkt (links, Mitte)', z.every(q => q.start === '2.0 12.0'), JSON.stringify(z.map(q => q.start)));
    P.ok('oben ist besser: alle drei enden oben und sind grün, auch der sinkende Ruhepuls', z.every(q => q.endeY < 12 && q.klasse === 'up'), JSON.stringify(z));
    await page.click('#v-training [data-t="feb"][data-v="rp"]'); await page.waitForTimeout(150);
    const h = await text(page, '#v-training .hero');
    P.ok('Ebene Ruhepuls: Stand 50, Veränderung seit Beginn grün', /Ruhepuls/.test(h) && /50/.test(h) && !!(await page.$('#v-training .hero .up')), h);
    P.ok('… Kurve seit Beginn und Zeile „Bester Wert 50“', !!(await page.$('#v-training svg[data-pts]')) && /Bester Wert.*50/.test(await text(page, '#v-training .a-liste')), await text(page, '#v-training .a-liste'));
    await page.click('#v-training .eb-zur'); await page.waitForTimeout(150);
    P.ok('„‹ Fortschritt“ führt zurück zur Liste', (await page.$$('#v-training .f-z')).length === 3);
    P.ok('keine Fehler', fehler.length === 0, fehler.join(' | '));
    await browser.close();
  }

  /* 3. Heute: statt Erholung die nächste offene Aufgabe der Woche (heute zuerst, dann Liegengebliebenes); Tipp öffnet Planer → Woche */
  {
    const d = leer(); d.N = { wp: { '2026-12-07': { a: { a1: { x: 'Kapitel 4', b: 'uni', t: '2026-12-12', o: 1 }, a2: { x: 'Mails', b: '', t: '2026-12-09', o: 1 }, a3: { x: 'Erledigt', b: 'prom', t: '2026-12-12', o: 0, e: '2026-12-12' } } } } };
    const { browser, page, fehler } = await oeffnen({ uhr: UHR, daten: d });
    await bereich(page, 'heute');
    P.ok('Heute: nächste Aufgabe „Uni: Kapitel 4 heute“, nichts Erledigtes, keine Erholung', (await text(page, '#v-heute .hn')) === 'Uni: Kapitel 4 heute' && !(await page.$('#v-heute .er')), await text(page, '#v-heute .hn'));
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('takt.v1')); o.N.wp['2026-12-07'].a.a1.e = '2026-12-12'; localStorage.setItem('takt.v1', JSON.stringify(o)); });
    await page.reload(); await page.waitForTimeout(300); await bereich(page, 'heute');
    P.ok('… erledigt: dann das Liegengebliebene „Mails seit Mi“', (await text(page, '#v-heute .hn')) === 'Mails seit Mi', await text(page, '#v-heute .hn'));
    await page.click('#v-heute [data-h="zuwoche"]'); await page.waitForTimeout(200);
    P.ok('Tipp öffnet Planer → Woche', await page.evaluate(() => !document.querySelector('#v-routinen').hidden && (document.querySelector('#v-routinen .subtabs [aria-pressed="true"]') || {}).dataset.v === 'woche'));
    P.ok('keine Fehler', fehler.length === 0, fehler.join(' | '));
    await browser.close();
  }
  /* ohne Aufgaben und ohne Kalender: nichts */
  {
    const { browser, page } = await oeffnen({ uhr: UHR, daten: leer() });
    await bereich(page, 'heute');
    P.ok('ohne Aufgaben und Termine: keine Zeile', !(await page.$('#v-heute .hn')));
    await browser.close();
  }
  await P.ende(null, []);
});
