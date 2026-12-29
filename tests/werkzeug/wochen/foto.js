// AUS=<Ordner> node foto.js: Gym-Seite, eine vergangene Woche und das Blatt „Plan“ je Fassung (Werte erfunden)
const L = require('../../lib.js'), AUS = process.env.AUS, B = +(process.env.BREITE || 390), P = require('../../start-gym.json');
const TAGE = [['2026-11-23', 1], ['2026-11-25', 2], ['2026-11-27', 3], ['2026-11-30', 1], ['2026-12-02', 2], ['2026-12-05', 3], ['2026-12-07', 1], ['2026-12-09', 2], ['2026-12-14', 1], ['2026-12-16', 2], ['2026-12-18', 3], ['2026-12-22', 1], ['2026-12-26', 2]];
const daten = () => { const K = JSON.parse(JSON.stringify(P)); TAGE.forEach(([d, i], n) => { const pl = K.plans['app' + i]; K.log[d] = {}; pl.items.forEach((it, j) => { K.log[d][it.id] = Array.from({ length: it.sets }, (_, s) => [40 + j * 5 + Math.floor(n / 3) * 2.5, 11 - s]); }); K.meta[d] = { dur: 3300 + n * 60, plan: 'app' + i }; }); return { S: { routines: [], running: null }, LY: {}, K }; };
const WO = () => { window.__wo = ['2026-11-30', '2026-12-07', '2026-12-14', '2026-12-22']; };
module.exports = { daten, WO };
if (require.main === module) (async () => { for (const v of ['0', 'A', 'B', 'C']) {
  const x = await L.oeffnen({ breite: B, hoehe: 1250, schaerfe: 2, uhr: new Date(2026, 11, 29, 17, 0), url: v === '0' ? undefined : 'file://' + AUS + '/app-' + v + '.html', daten: daten(), skript: WO }), p = x.page;
  await L.bereich(p, 'training'); await p.waitForTimeout(400);
  const bild = async n => { await p.evaluate(() => { const r = document.querySelector('#wo-r'); if (r) { const a = r.querySelector('[aria-pressed="true"]'); r.scrollLeft = a.nextElementSibling && a.nextElementSibling.matches('.neu') ? 9999 : 0; } const t = document.querySelector('.tabs'); if (t) t.style.display = 'none'; }); await p.waitForTimeout(150); await p.screenshot({ path: AUS + '/' + n + '-' + v + (B === 390 ? '' : '-' + B) + '.png' }); };
  await bild('seite');
  if (v !== '0') { await p.evaluate(v => { const l = [...document.querySelectorAll('[data-wo]')]; (v === 'A' ? l.find(b => b.dataset.wo === '2') : v === 'B' ? l[0] : l.find(b => b.dataset.wo === '2')).click(); }, v); if (v === 'B') await p.evaluate(() => document.querySelector('[data-wo]').click()); await bild('frueher'); }
  await p.evaluate(() => document.querySelector('[data-k="ordnen"]').click()); await p.waitForTimeout(500); await bild('blatt');
  console.log(v, x.fehler.join(' ') || 'ohne Fehler', await p.evaluate(() => document.documentElement.scrollWidth)); await x.browser.close(); } })();
