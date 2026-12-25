// Lädt den Rechenkern des Trainingsplans aus index.html (Abschnitt „Trainingsplan: Rechnung“) mit den echten Helfern der App; APP=… nimmt eine andere Fassung
const fs = require('fs'), path = require('path'); process.env.TZ = 'Europe/Berlin';
const T = fs.readFileSync(process.env.APP || path.resolve(__dirname, '../../../index.html'), 'utf8'), H = T.split('\n'), nimm = re => { const z = H.find(l => re.test(l)); if (!z) throw new Error('fehlt ' + re); return z; };
const a = T.indexOf('/* ---------- Trainingsplan: Rechnung ---------- */'), b = T.indexOf('/* ---------- Trainingsplan: Stand ---------- */'); if (a < 0 || b < a) throw new Error('Abschnitt „Trainingsplan: Rechnung“ fehlt');
const kern = T.slice(a, b), namen = [...new Set([...kern.matchAll(/^(?:const|function|let) ((?:tp|TP)[A-Za-z_0-9]*)/gm), ...kern.matchAll(/, ((?:tp|TP)[A-Za-z_]+) = (?:\(|\[|\{|[a-z]+ =>)/g)].map(m => m[1]))];
const code = [...new Set([/^const pad =/, /^const keyOf =/, /^const parseKey =/, /^(const|function) clamp\b/, /^(const|function) addDays\b/, /^const vdot =/, /^function zeitFuer\(/].map(nimm))].join('\n') + '\nconst kg = v => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");\n' + kern + '\nreturn { ' + namen.join(', ') + ', keyOf, parseKey, addDays, clamp, vdot };';
module.exports = () => new Function(code)();
