# Entwurf „Wochen im Plan“ (29.12.): drei Fassungen in Kopien der App. python3 bau.py <Ordner>
import os, sys
REPO = os.environ.get('REPO') or os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); AUS = sys.argv[1]
Q = open(REPO + '/index.html', encoding='utf8').read()
CSS = '''
/* Entwurf Wochen im Plan */
.wo-r{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:2px 16px} .wo-r::-webkit-scrollbar{display:none}
.wo-r .chip{flex:none;font-family:var(--body)} .wo-r .chip.zahl{padding:5px 0;width:44px;font-family:var(--mono)} .wo-r .chip svg{width:10px;height:10px;margin-right:6px}
.wo-r .neu{flex:none;border:0;background:none;color:var(--at);font:600 var(--t-klein)/1 var(--body);display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 2px 0 6px} .wo-r .neu svg{width:10px;height:10px}
.wo-k{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;min-height:52px;box-shadow:inset 0 -1px 0 var(--line)} .wo-k > button{height:44px;border:0;background:none;color:var(--muted);display:grid;place-items:center;padding:0} .wo-k > button svg{width:14px;height:14px} .wo-k > button:disabled{opacity:.3}
.wo-k > span{text-align:center;font-weight:600;font-size:var(--t-wert)} .wo-k small{display:block;font-weight:400;font-size:var(--t-neben);color:var(--muted);margin-top:1px}
.wo-n{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;border:0;background:none;color:var(--at);font:600 var(--t-text)/1 var(--body);box-shadow:inset 0 1px 0 var(--line)} .wo-n svg{width:11px;height:11px}
.wo-l{list-style:none;margin:0;padding:0 0 4px} .wo-l .row{border-radius:0;background:none;box-shadow:none} .wo-l .is-done .glyph{background:none;box-shadow:inset 0 0 0 1.5px var(--good);color:var(--good)} .wo-l .is-done .glyph svg{width:13px;height:13px} .wo-l .is-skip .glyph,.wo-l .is-wait .glyph{background:none;box-shadow:inset 0 0 0 1.5px var(--mid);color:var(--mid)} .wo-l .is-skip .glyph svg{width:12px;height:12px} .entries .wo-l li+li{border-top:0} .entries .wo-l .go{justify-content:flex-start;align-items:center;padding:8px 4px 8px 13px;gap:12px} .entries .wo-l .side{align-self:stretch;display:flex;align-items:center;padding:0;margin:0} .entries .wo-l .more{width:44px;height:44px;min-height:0;box-sizing:border-box;padding:0 13px 0 0;display:grid;place-items:center end} .entries .wo-l .more.wo-c svg{width:14px;height:14px} .entries .wo-n{justify-content:center;align-items:center}
.wo-d .wo-f{min-height:52px}
.wo-b{width:100%;margin:0} .wo-c svg{width:12px;height:12px}
.wo-p{display:inline-flex;gap:4px;margin-right:4px} .wo-p i{width:7px;height:7px;border-radius:50%;background:var(--good)} .wo-p i.aus{background:none;box-shadow:inset 0 0 0 1.5px var(--mid)}
'''
JS = r'''
/* ---------- Entwurf: Wochen im Plan ---------- */
const WV = '§V§'; let woW = -1; const woF = { jetzt: true };
function planWochen(plans) {   // alle Runden mit Tagen, die letzte ist die laufende (nur für den Entwurf, ohne Archiv und Trainingsplan)
  const l = [{ e: {} }], mo = d => keyOf(monOf(parseKey(d)));
  kDates().forEach(d => kTagPl(K.meta[d]).filter(id => plans.some(p => p.id === id)).forEach(id => { let r = l[l.length - 1]; if (window.__wo.indexOf(d) >= 0 && r.e && Object.keys(r.e).length && r.ab !== d) l.push(r = { e: {}, ab: d }); if (!r.ab) r.ab = d; r.e[id] = d; r.b = d; }));
  return l;
}
const woSpanne = r => { const a = parseKey(r.ab), b = parseKey(r.b || r.ab), m = q => MONTHS[q.getMonth()].slice(0, 3) + '.'; return a.getMonth() === b.getMonth() ? a.getDate() + '. bis ' + b.getDate() + '. ' + m(b) : a.getDate() + '. ' + m(a) + ' bis ' + b.getDate() + '. ' + m(b); };
const woZeile = (pl, r, jetzt) => { const d = r.e[pl.id], last = planLast(pl.id);
  return '<li class="row ' + (d ? 'is-done' : jetzt ? 'is-wait' : 'is-skip') + '"><button type="button" class="go"><span class="glyph">' + (d ? CHECK : jetzt ? '' : SKIP_ICON) + '</span><span class="txt"><span class="name">' + esc(pl.n) + '</span><span class="meta">' +
    (d ? dRow(d) + (kDauer(d) >= 60 ? ' · ' + Math.round(kDauer(d) / 60) + ' min' : '') : jetzt ? pl.items.length + ' Übungen' + (last ? ' · zuletzt ' + dRow(last).replace(/^[HG]/, c => c.toLowerCase()) : '') : 'ausgelassen') + '</span></span></button><div class="side">' + (jetzt ? '<button type="button" class="more">' + ICON.more + '</button>' : d ? '<span class="more wo-c">' + CHEV(1) + '</span>' : '') + '</div></li>'; };
function wochenHTML(plans) {
  const w = planWochen(plans), n = w.length, i = woW < 0 ? n - 1 : woW, r = w[i], jetzt = i === n - 1, anp = '<button type="button" class="sec-a" data-k="ordnen">Anpassen</button>', f = Object.keys(r.e).length, zahl = f + ' von ' + plans.length + ' Einheiten', liste = plans.map(p => woZeile(p, r, jetzt)).join('');
  if (WV === 'A') return secHTML(esc(K.pn || 'Plan'), zahl, anp) + '<div class="wo-r" id="wo-r">' + w.map((q, j) => '<button type="button" class="chip' + (j === i ? '' : ' zahl') + '" data-wo="' + j + '" aria-pressed="' + (j === i) + '">' + (j === i ? 'Woche ' : '') + (j + 1) + '</button>').join('') + '<button type="button" class="neu">' + PLUS + 'Neue Woche</button></div><ul class="rows one">' + liste + '</ul>';
  if (WV === 'B') return secHTML(esc(K.pn || 'Plan'), zahl, anp) + '<div class="rows one" style="display:block"><div class="wo-k"><button type="button" data-wo="' + (i - 1) + '"' + (i ? '' : ' disabled') + '>' + CHEV(-1) + '</button><span>Woche ' + (i + 1) + '<small>' + (jetzt ? 'seit ' + dRow(r.ab) : woSpanne(r)) + '</small></span><button type="button" data-wo="' + (i + 1) + '"' + (jetzt ? ' disabled' : '') + '>' + CHEV(1) + '</button></div><ul style="list-style:none;margin:0;padding:0">' + liste + '</ul>' + (jetzt ? '<button type="button" class="wo-n">' + PLUS + 'Neue Woche starten</button>' : '') + '</div>';
  if (WV === 'D') {   // seine Wahl C, alles einklappbar (29.12.): eine Fläche, laufende Woche offen, frühere Wochen zu
    const punkte = q => '<span class="wo-p">' + plans.map(p => '<i class="' + (q.e[p.id] ? '' : 'aus') + '"></i>').join('') + '</span>',
      kopf = (k, t, sub, re) => '<button type="button" class="two fo wo-f" data-wf="' + k + '" aria-expanded="' + !!woF[k] + '"><span class="l"><span>' + t + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><b class="dim fold">' + (woF[k] && k !== 'alt' ? '' : re) + CHEV_D + '</b></button>',
      eine = (q, j) => { const j1 = j === n - 1, k = j1 ? 'jetzt' : 'w' + j; return '<li class="' + (j1 ? '' : 'wo-in') + '">' + kopf(k, 'Woche ' + (j + 1), j1 ? 'seit ' + dRow(q.ab) : woSpanne(q), punkte(q)) + (woF[k] ? '<ul class="wo-l">' + plans.map(p => woZeile(p, q, j1)).join('') + '</ul>' + (j1 ? '<button type="button" class="wo-n">' + PLUS + 'Neue Woche starten</button>' : '') : '') + '</li>'; };
    return secHTML(esc(K.pn || 'Plan'), '', anp) + '<ul class="entries wo-d">' + eine(w[n - 1], n - 1) + '<li>' + kopf('alt', 'Frühere Wochen', '', n - 1) + '</li>' + (woF.alt ? w.slice(0, -1).map(eine).reverse().join('') : '') + '</ul>';
  }
  const cur = w[n - 1];
  return secHTML('Woche ' + n, Object.keys(cur.e).length + ' von ' + plans.length + ' Einheiten', anp) + '<ul class="rows one">' + plans.map(p => woZeile(p, cur, true)).join('') + '</ul><button type="button" class="ghost center wo-b">Neue Woche starten</button>' +
    '<ul class="entries">' + w.slice(0, -1).map((q, j) => [q, j]).reverse().slice(0, 4).map(([q, j]) => { const o = woW === j; return '<li><button type="button" class="two fo" data-wo="' + (o ? -1 : j) + '" aria-expanded="' + o + '"><span class="l"><span>Woche ' + (j + 1) + '</span><small>' + woSpanne(q) + '</small></span><b class="dim fold"><span class="wo-p">' + plans.map(p => '<i class="' + (q.e[p.id] ? '' : 'aus') + '"></i>').join('') + '</span>' + CHEV_D + '</b></button></li>' + (o ? plans.map(p => '<li><button type="button" class="two"><span class="l"><span>' + esc(p.n) + '</span></span><b class="dim txt">' + (q.e[p.id] ? dRow(q.e[p.id]) : 'ausgelassen') + '</b></button></li>').join('') : ''); }).join('') + '</ul>';
}
document.addEventListener('click', e => { const f = e.target.closest('[data-wf]'); if (f) { woF[f.dataset.wf] = !woF[f.dataset.wf]; return renderTraining(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-wo]'); if (!b) return; woW = +b.dataset.wo; renderTraining(); });
'''
def r(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:100]); return s.replace(a, b)
def app(v):
    s = Q; i = s.index('</style>', s.index('.tr-zl{fill:none')); s = s[:i] + CSS + s[i:]
    s = r(s, 'const kLeer = () =>', JS.replace('§V§', v) + 'const kLeer = () =>')
    a = s.index("  h += secHTML(esc(K.pn || 'Plan'), fertig ?"); b = s.index("  h += tpEinstieg() + (plans.length && !GYM", a)
    s = s[:a] + "  h += wochenHTML(plans);\n" + s[b:]
    s = r(s, "  h += tpEinstieg() + (plans.length && !GYM", "  h += (plans.length && !GYM")
    # „Training planen“ ins Blatt „Plan“, über „Plan erstellen lassen“
    s = r(s, "$('#o-gen').innerHTML = '<li><button", "$('#o-gen').innerHTML = '<li><button type=\"button\" class=\"two es-nav\"><span class=\"l\"><span>Training planen</span><small>Gym und Laufen zusammen, nach Ziel und Tagen</small></span><b class=\"dim\">' + CHEV(1) + '</b></button></li><li><button")
    open(AUS + '/app-' + v + '.html', 'w', encoding='utf8').write(s)
for v in 'ABCD': app(v)
