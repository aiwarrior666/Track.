// Versionsnummer an allen drei Stellen setzen (sw.js, Fußzeile in index.html, Überschrift von CLAUDE.md) und der Rückweg nach einer kaputten Version (v331, Audit v329, E4).
//   node tests/nummer.js                 holt den Stand von main und setzt die nächste freie Nummer (nie dieselbe zweimal: sonst holt sich das iPhone die zweite Fassung nie)
//   node tests/nummer.js pruefen         sagt nur, ob die drei Stellen gleich sind (auch Teil des Ablaufs bei GitHub)
//   node tests/nummer.js zurueck 329     holt den Inhalt von v329 zurück und gibt ihm die nächste freie Nummer. Mit niedrigerer Nummer bliebe das iPhone auf der kaputten Version.
// Danach wie immer: Tests, Commit ohne „[skip ci]“, Hochladen nach main. Der Rückweg fasst nur die App an (index.html, sw.js, Manifest, Symbole, Startbilder), nicht tests/, ios/ und Notizen.
// ORDNER=<pfad> für einen anderen Ordner (Prüfung), OHNE_NETZ=1 lässt das Holen weg.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const A = process.env.ORDNER || path.resolve(__dirname, '..'), git = (...a) => execFileSync('git', a, { cwd: A, encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'pipe'] });
const les = f => fs.readFileSync(path.join(A, f), 'utf8'), STELLEN = [['sw.js', /(takt-v)(\d+)/], ['index.html', /(<span class="ver">v)(\d+)(?=<\/span>)/], ['CLAUDE.md', /(App-Stand v)(\d+)/]];
const nr = (t, re) => +((re.exec(t) || [])[2] || 0), jetzt = () => STELLEN.map(([f, re]) => nr(les(f), re));
const raus = t => { console.log(t); process.exit(1); };
const main = () => { if (!process.env.OHNE_NETZ) git('fetch', '-q', 'origin', 'main'); return Math.max(nr(git('show', 'origin/main:sw.js'), STELLEN[0][1]), nr(git('show', 'origin/main:index.html'), STELLEN[1][1])); };
const setzen = n => { for (const [f, re] of STELLEN) { const t = les(f); if (!re.test(t)) raus(f + ': Stelle der Nummer nicht gefunden, nichts gesetzt.'); } for (const [f, re] of STELLEN) fs.writeFileSync(path.join(A, f), les(f).replace(re, (m, a) => a + n)); };

const [was, alt] = process.argv.slice(2);
if (was === 'pruefen') { const j = jetzt(); if (!j[0] || new Set(j).size > 1) raus('Die Nummern sind verschieden: ' + STELLEN.map(([f], i) => f + ' v' + j[i]).join(', ')); console.log('v' + j[0] + ' an allen drei Stellen'); }
else if (was === 'zurueck') {
  if (!/^\d+$/.test(alt || '')) raus('Welche Version? Zum Beispiel: node tests/nummer.js zurueck 329');
  if (git('status', '--porcelain', '--', 'index.html', 'sw.js', 'manifest.webmanifest', 'start').trim()) raus('Es gibt ungesicherte Änderungen an der App. Erst sichern (committen), dann zurück.');
  const m = main(), n = Math.max(m, ...jetzt()) + 1;
  const c = git('log', '--format=%H', 'origin/main', '--', 'index.html').trim().split('\n').find(h => nr(git('show', h + ':index.html'), STELLEN[1][1]) === +alt);
  if (!c) raus('v' + alt + ' gibt es auf main nicht.');
  for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'start', 'icon-180.png', 'icon-192.png', 'icon-512.png']) git('checkout', c, '--', f);
  setzen(n); console.log('Inhalt von v' + alt + ' (' + c.slice(0, 7) + ') als v' + n + '. Prüfen: Hat die kaputte Version neue Felder gespeichert, die v' + alt + ' nicht kennt? Dann gehen sie beim ersten Speichern verloren (norm-Funktionen).');
} else if (!was) { const n = Math.max(main(), ...jetzt().map((v, i) => i ? 0 : v - 1)) + 1; setzen(n); console.log('Jetzt v' + n); }
else raus('Unbekannt: ' + was);
