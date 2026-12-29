# Seine Wahl „Kappen“ (29.12.) mit drei Fassungen der Stress-Linie, geprüft gegen die Prüfliste: python3 bau.py <Ordner für die Kopien>
import os,re,sys
REPO=os.environ.get('REPO') or os.path.abspath(os.path.join(os.path.dirname(__file__),'../../../..'));AUS=sys.argv[1]
Q=open(REPO+'/index.html',encoding='utf8').read()
CSS='''
/* Entwurf 29.12.: Balken statt Bögen, Aufbau wie heute */
.tr{padding:16px 12px 16px;gap:12px} .tr-bogen{max-width:104px;aspect-ratio:auto;display:grid;justify-items:center;gap:6px} .tr-bogen b,.er-ring b.bz{position:static;display:block;font:400 32px/1.1 var(--mono);letter-spacing:-.045em;color:var(--ink)}
.bk{display:block;width:100%;height:60px} .bk svg{display:block;width:100%;height:100%;overflow:visible} .tr-n{margin-top:4px}
.er-ring{width:104px;height:auto;display:grid;justify-items:center;gap:6px}
.st-kB.sa{gap:0 12px;padding:14px 16px} .st-kB.sb{display:block;padding:14px 16px 16px} .st-gr{display:block;height:64px;margin-top:12px} .st-gr svg,.st-mini svg{display:block;width:100%;height:100%;overflow:visible}
.st-hero{margin:0 2px 14px} .st-hero h1{display:flex;align-items:baseline;gap:10px;margin:2px 0 0} .st-hero .num{font:400 var(--t-gross)/1.1 var(--mono);letter-spacing:-.04em} .st-hero .date{margin:0;color:var(--muted);font-size:var(--t-klein)} .st-hero .ew{font-size:var(--t-feld);font-weight:600;color:var(--mid)} .st-kB .st-z span{color:var(--mid)!important} .st-tag{padding-top:18px!important}
'''
JS=r'''
/* ---------- Entwurf 29.12.: Balken ---------- */
const E_WERT = { erholung: d => (erTag(d) || {}).p, schlaf: d => slW('score', d), belastung: d => (blTag(d) || {}).p };
const eFarbe = (k, v, zb) => k === 'belastung' ? BL_TIEF : (s => s === 3 ? 'url(#eb-sig)' : BEW_F[s])(k === 'erholung' ? erStufe(v) : sbStufe(v));
const E_SIG = '<defs><linearGradient id="eb-sig" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3B82F6"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient></defs>';
/* Bild zu einem Wert: A sieben Tage grau, heute farbig · B jeder Tag in seiner Farbe · C ein Pegel aus feinen Strichen (nur heute) */
function eBild(k, tag, p, zb) {
  const W = 104, H = 60, Y = v => Math.max(3, clamp(v, 0, 100) / 100 * H); let g = E_SIG;
  if (false) { const n = 12, st = H / n, an = p == null ? 0 : Math.max(1, Math.round(p / 100 * n)), b = 52, x = (W - b) / 2; for (let i = 0; i < n; i++) { const y = H - (i + 1) * st + .9, a = i < an; g += '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + b + '" height="' + (st - 1.8).toFixed(1) + '" rx="1.4" fill="' + (a ? eFarbe(k, p, zb) : zb && (i + .5) / n * 100 >= zb.lo && (i + .5) / n * 100 <= zb.hi ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.09)') + '"' + (a ? ' opacity="' + (.45 + .55 * (i + 1) / an).toFixed(2) + '"' : '') + '/>'; }
}
  else {
    const n = 7, b = 8, l = 5, x0 = (W - n * b - (n - 1) * l) / 2; for (let i = 0; i < n; i++) { const d = keyOf(addDays(parseKey(tag), i - n + 1)), heut = i === n - 1; let v = null; try { v = heut ? p : E_WERT[k](d); } catch (e) { v = null; } const h = v == null ? 3 : Y(v), x = x0 + i * (b + l);
      g += '<rect x="' + x.toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + b + '" height="' + h.toFixed(1) + '" rx="' + Math.min(3, h / 2) + '" fill="' + (v == null ? 'rgba(255,255,255,.09)' : heut ? eFarbe(k, v, zb) : 'rgba(255,255,255,.12)') + '"' + (heut ? ' opacity=".34"' : '') + (false ? ' style="filter:drop-shadow(0 0 4px color-mix(in srgb,' + (k === 'belastung' ? blF(v || 0, zb && zb.hi) : '#30D158') + ' 45%,transparent))"' : '') + '/>';
      if (v != null && h > 5) g += '<rect x="' + x.toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + b + '" height="' + (heut ? 4 : 3) + '" rx="1.5" fill="' + eFarbe(k, v, heut ? zb : null) + '"' + (heut ? ' style="filter:drop-shadow(0 0 4px color-mix(in srgb,' + (k === 'belastung' ? BL_TIEF : BEW_F[Math.min(2, k === 'erholung' ? erStufe(v) : sbStufe(v))]) + ' 70%,transparent))"' : '') + '/>'; } }
  return '<span class="bk"><svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g + '</svg></span>';
}
/* Stress als Linie: A weiß · B Signature über den Tag · C weiß, farbig nur die Fläche über dem Üblichen · D (seine Wahl 29.12.) in den bisherigen Farben nach Wert */
function eLinien(q, d, tag, W, H, id, blatt) {
  const m0 = stNull(tag), TL = stLang(m0), X = t => (t - m0) / TL * W, Y = v => H - 5 - v / 100 * (H - 10), stk = stStuecke(stDuenn(q, W), d), pf = stk.map(l => stLinie(l.map(y => [X(y.t), Y(y.v)]))).join(' '), w = stStufe(q[q.length - 1].v); let g = '';
  if (EV === 'C') { const ueb = stSkala(tag).ueb; g += '<defs><linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A3D" stop-opacity=".85"/><stop offset="1" stop-color="#FF8A3D" stop-opacity=".25"/></linearGradient></defs>';
    stk.forEach(l => { let run = []; const aus = () => { if (run.length > 1) g += '<path d="M' + run.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'L' + run.slice().reverse().map(p => p[0].toFixed(1) + ' ' + p[2].toFixed(1)).join('L') + 'Z" fill="url(#' + id + 'f)"/>'; run = []; }; l.forEach(y => { const u = ueb[stUhr(y.t)]; if (u && y.v > u[1] + 3) run.push([X(y.t), Y(y.v), Y(u[1])]); else aus(); }); aus(); }); }
  if (EV === 'B') g += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="' + W + '" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3B82F6"/><stop offset=".55" stop-color="#6366F1"/><stop offset="1" stop-color="#A855F7"/></linearGradient></defs>';
  if (EV === 'D') { g += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="' + H + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--rot)"/><stop offset=".42" stop-color="#FFD60A"/><stop offset="1" stop-color="var(--pf-sport2)"/></linearGradient><linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD60A" stop-opacity=".2"/><stop offset="1" stop-color="var(--pf-sport2)" stop-opacity="0"/></linearGradient></defs>';
    if (blatt) g += stk.map((l, i) => { const p = l.map(y => [X(y.t), Y(y.v)]); return l.length < 2 ? '' : gFlaeche(kurve(p), p[0][0].toFixed(1), H, id + 'f', i < stk.length - 1 ? p[p.length - 1][0].toFixed(1) : 0); }).join(''); }
  return g + '<path class="st-l" style="stroke:' + (EV === 'B' || EV === 'D' ? 'url(#' + id + ')' : '#F2F2F5') + ';stroke-width:1.7" d="' + pf + '"/>' + gEnd(pf.replace(/h0$/, ''), ST_F[w]);
}
'''
def r(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:120]); return s.replace(a,b)
BETT='<path d="M1.2 9.8V2.8M1.2 8.2h9.6M10.8 9.8V7.2a1.9 1.9 0 0 0-1.9-1.9H4.6v2.9M2.9 6.1h.01"/>'
def app(V):
    s=Q
    i=s.index('</style>',s.index('.tr-zl{fill:none')); s=s[:i]+CSS+s[i:]
    s=r(s,'/* Drei Zeichen nebeneinander (sein Wort 19.12.','const EV = "'+V+'";\n'+JS+'\n/* Drei Zeichen nebeneinander (sein Wort 19.12.')
    s=r(s,"(q.leer ? BG_LEER + '<b>' + q.leer + '</b>' : bgSVG(q.k, q.p, q.zb) + '<b>' + q.p + '<small>%</small></b>')","'<b>' + (q.leer || q.p) + '</b>' + eBild(q.k, tk, q.leer ? null : q.p, q.zb)")
    s=r(s,"bgSVG('erholung', e.p) + '<b>' + e.p + '<small>%</small></b></span>'","'<b class=\"bz\">' + e.p + '</b>' + eBild('erholung', tag, e.p) + '</span>'")
    s=r(s,"bgSVG('belastung', q.p, zb) + '<b><span class=\"num\">' + q.p + '</span><small>%</small></b></span>'","'<b class=\"bz\"><span class=\"num\">' + q.p + '</span></b>' + eBild('belastung', tag, q.p, zb) + '</span>'")
    # Stress-Karte
    a=s.index("  return secHTML(NAM.stress) + '<button type=\"button\" class=\"card st-card st-kB\""); b=s.index('\n}\n',a); alt=s[a:b]
    kopf=re.search(r"'<span class=\"st-kl\">.*?</span></span>' \+",alt,re.S).group(0)
    s=s[:a]+r'''  const auf = c => secHTML(NAM.stress) + '<button type="button" class="card st-card st-kB ' + c + '" data-h="stress" data-g="stress" aria-label="' + NAM.stress + ' ' + j.v + ', ' + ST_WORT[w] + '">' + '''+kopf.rstrip(' +')+r''';
  return auf('sb') + '<span class="st-gr"><svg viewBox="0 0 326 64" aria-hidden="true">' + eLinien(q, ST.dat, ST.dat.tag, 326, 64, 'ek' + (++gFlN)) + '</svg></span></button>';'''+s[b:]
    # Stress-Blatt: Zahl frei, Tag als Balken, Zeiten je Stufe
    s=r(s,"let h = '<div class=\"st-kopfg\">' + stBogen(s.jetzt.v, true) + '</div><div class=\"figs\">'","let h = '<section class=\"st-hero\"><p class=\"date\">Jetzt · ' + nUhr(s.jetzt.t) + '</p><h1><span class=\"num\">' + s.jetzt.v + '</span><span class=\"ew\">' + ST_WORT[stStufe(s.jetzt.v)] + '</span></h1></section><div class=\"figs\">'")
    a=s.index("  g += stk.map((l, i) => l.length < 2 ? '' : gFlaeche(kurve(l)"); b=s.index('\n',a)
    s=s[:a]+"  g += eLinien(q, d, tag, W, H, 'eb', true);"+s[b:]
    a=s.index("  h += '<div class=\"card st-zeit\">' + [2, 1, 0].map("); b=s.index('\n',a)
    s=s[:a]+"  h += '<div class=\"figs\">' + [0, 1, 2].map(i => '<div class=\"fig\"><b>' + slHM(s.m[i]) + '</b><small>' + ST_WORT[i] + '</small></div>').join('') + '</div>';"+s[b:]
    s=r(s,"ST_WORT = ['gering', 'mittel', 'hoch']","ST_WORT = ['ruhig', 'erhöht', 'angespannt']")
    s=r(s,"  if (x.na && x.nb > m0) g += '<rect class=\"st-nacht\"","  if (false) g += '<rect class=\"st-nacht\"")
    s=r(s,"kante = (a, b, k) => '<rect class=\"st-bk ' + k + '\" x=\"' + X(a).toFixed(1) + '\" y=\"0\"","kante = (a, b, k) => '<rect class=\"st-bk ' + k + '\" x=\"' + X(a).toFixed(1) + '\" y=\"' + (H + 19) + '\"")
    s=s.replace("height=\"1.6\" rx=\".8\"/>'; if (x.na","height=\"3\" rx=\"1.5\"/>'; if (x.na").replace("height=\"1.6\" rx=\".8\"/>';\n    if (x.na","height=\"3\" rx=\"1.5\"/>';\n    if (x.na")
    s=re.sub(r"g \+= '<rect class=\"st-bd uhr\".*?rx=\"6\"/>' \+ kante","g += kante",s,count=1)
    s=re.sub(r"g \+= '<rect class=\"st-bd tr\".*?'\"/>' \+ kante","g += kante",s,count=1)
    s=r(s,"(cx - 6).toFixed(1) + ' -15)\"><title>'","(cx - 6).toFixed(1) + ' ' + (H + 3) + ')\"><title>'")
    s=r(s,"  g += [33, 67].map(v => '<line class=\"g-grid\"","  g += [].map(v => '<line class=\"g-grid\"")
    a=s.index("function stBlattHTML()"); t=s[a:]; t=r(t,"y=\"' + (H + 16) + '\" text-anchor","y=\"' + (H + 38) + '\" text-anchor"); t=r(t,"' ' + (H + 20) + '\" role=\"img\" aria-label=\"Stress heute\"'","' ' + (H + 42) + '\" role=\"img\" aria-label=\"Stress heute\"'"); s=s[:a]+t
    s=r(s,"    (q.leer ? '' : '')","    (q.leer ? '' : '')",0)
    # Zeichen der Reiter: Bett statt Mond, Kappen statt Flamme
    BT='<path d="M3 19V6M3 15.500h18M21 19v-4.500a3.500 3.500 0 0 0-3.500-3.500H10v4.500M6.500 11.500h.01"/>'; KP='<path d="M5 19v-3M12 19v-7M19 19V9M3.500 12.500h3M10.500 8.500h3M17.500 5.500h3"/>'
    s=r(s,"const rtHTML = (k, n) =>","RT_SY.nacht = '"+BT+"'; RT_SY.belastung = '"+KP+"';\nconst rtHTML = (k, n) =>")
    # Reihenfolge Erholung, Schlaf, Belastung
    s=r(s,"  if (l.length < 2) return '';   // einer allein","  l.sort((x, y) => ['erholung', 'schlaf', 'belastung'].indexOf(x.k) - ['erholung', 'schlaf', 'belastung'].indexOf(y.k));\n  if (l.length < 2) return '';   // einer allein")
    s=re.sub(r"const ST_SY = \{ mond: '[^']*'","const ST_SY = { mond: '"+BETT+"'",s,count=1)
    return s
for v in 'ABCD': open(AUS+'/app-'+v+'.html','w',encoding='utf8').write(app(v))
print('ok')
