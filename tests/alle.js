// Alle Tests, vor jeder Veröffentlichung: node tests/alle.js
// Drei Reihen laufen gleichzeitig (jede in ihrem eigenen Browser), die zeitempfindliche Reihe „gesten“ danach allein: deutlich schneller als nacheinander.
// Die Ausgabe einer Reihe kommt am Stück, sobald sie fertig ist.
const { spawn } = require('child_process');
const path = require('path');
const { REIHEN } = require('./lib');

const schlecht = [];
const lauf = t => new Promise(fertig => {
  const k = spawn(process.execPath, [path.join(__dirname, t + '.js')], { timeout: 300000 }), teile = [];
  k.stdout.on('data', d => teile.push(d)); k.stderr.on('data', d => teile.push(d));
  k.on('close', code => { process.stdout.write(Buffer.concat(teile)); if (code !== 0) schlecht.push(t); fertig(); });
});
(async () => {
  const allein = REIHEN.filter(t => t === 'gesten'), rest = REIHEN.filter(t => t !== 'gesten');
  await Promise.all([0, 1, 2].map(async () => { while (rest.length) await lauf(rest.shift()); }));
  for (const t of allein) await lauf(t);
  console.log(schlecht.length ? '\nNICHT VERÖFFENTLICHEN: ' + schlecht.join(', ') + ' stimmt nicht.' : '\nAlle Tests stimmen.');
  process.exit(schlecht.length ? 1 : 0);
})();
