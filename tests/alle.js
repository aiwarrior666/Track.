// Alle Tests, vor jeder Veröffentlichung: node tests/alle.js
// Drei Reihen laufen gleichzeitig (jede in ihrem eigenen Browser), die zeitempfindliche Reihe „gesten“ danach allein: deutlich schneller als nacheinander.
// Die Ausgabe einer Reihe kommt am Stück, sobald sie fertig ist.
// TEIL=1/3 node tests/alle.js: nur jede dritte Reihe, für den Lauf bei GitHub auf drei Rechnern (v331).
// Eine rote Reihe läuft am Ende einmal allein nach: Ausgelastete Rechner bringen Zeit-Prüfungen durcheinander (10 von 60 Läufen auf main, Audit v329). Ein echter Fehler bleibt rot; was erst beim zweiten Mal stimmt, steht im Ergebnis.
const { spawn } = require('child_process');
const path = require('path');
const { REIHEN } = require('./lib');

const [teil, von] = (process.env.TEIL || '1/1').split('/').map(Number);
if (!(von >= 1 && teil >= 1 && teil <= von)) { console.log('TEIL stimmt nicht: ' + process.env.TEIL); process.exit(1); }
const schlecht = [], knapp = [], MEINE = REIHEN.filter((t, i) => i % von === teil - 1);
const lauf = t => new Promise(fertig => {
  /* Eigene Prozessgruppe und „exit“ statt „close“ (3.12., Lauf bei GitHub hing 15 min): Nach dem Abbruch hielt der Browser der Reihe die Ausgabe offen, „close“ kam nie */
  const k = spawn(process.execPath, [path.join(__dirname, t + '.js')], { detached: true }), teile = [];
  const uhr = setTimeout(() => { teile.push(Buffer.from('  ABBRUCH ' + t + ': länger als 5 Minuten\n')); try { process.kill(-k.pid, 'SIGKILL'); } catch (e) {} }, 300000);
  k.stdout.on('data', d => teile.push(d)); k.stderr.on('data', d => teile.push(d));
  k.on('exit', code => { clearTimeout(uhr); try { process.kill(-k.pid, 'SIGKILL'); } catch (e) {} setTimeout(() => { process.stdout.write(Buffer.concat(teile)); if (code !== 0) schlecht.push(t); fertig(); }, 200); });
});
(async () => {
  const allein = MEINE.filter(t => t === 'gesten'), rest = MEINE.filter(t => t !== 'gesten');
  await Promise.all([0, 1, 2].map(async () => { while (rest.length) await lauf(rest.shift()); }));
  for (const t of allein) await lauf(t);
  for (const t of schlecht.splice(0)) { console.log('\nNoch einmal allein: ' + t); const n = schlecht.length; await lauf(t); if (schlecht.length === n) knapp.push(t); }
  if (knapp.length) console.log('\nErst beim zweiten Mal grün: ' + knapp.join(', '));
  console.log(schlecht.length ? '\nNICHT VERÖFFENTLICHEN: ' + schlecht.join(', ') + ' stimmt nicht.' : '\nAlle Tests stimmen' + (von > 1 ? ' (Teil ' + teil + ' von ' + von + ', ' + MEINE.length + ' Reihen).' : '.'));
  process.exit(schlecht.length ? 1 : 0);
})();
