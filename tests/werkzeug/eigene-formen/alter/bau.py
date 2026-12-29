# StrideAge ohne Kugel, drei Bilder mit Aussage (A Treppe, B Monate, C Verlauf), auf der Fassung D aus ../balken: python3 bau.py <Ordner für die Kopien>
import os,re,subprocess,sys
HIER=os.path.dirname(os.path.abspath(__file__));AUS=sys.argv[1]
subprocess.run([sys.executable,HIER+'/../balken/bau.py',AUS],check=True,stdout=subprocess.DEVNULL)
Q=open(AUS+'/app-D.html',encoding='utf8').read()
def r(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:110]); return s.replace(a,b)
CSS='''
.al2{display:grid;width:100%;padding:0 2px;margin:4px 0 0;border:0;background:none;color:var(--ink);font:inherit;text-align:left} .al2-t{display:grid;gap:2px;align-content:center;justify-items:start}
.al2-t small{font-size:var(--t-klein);color:var(--muted)} .al2-t b{font:400 60px/1.05 var(--mono);letter-spacing:-.05em;margin-left:-3px} .al2-t .al-d{font-size:var(--t-feld);font-weight:600}
.al2{margin-bottom:12px} .al2.a~.alq .two{grid-template-columns:minmax(0,1fr) auto!important} .ea-k{padding:16px} .ea-k svg{display:block;width:100%;height:auto;overflow:visible} .ea-z{font:400 13px var(--mono);letter-spacing:-.03em;fill:var(--ink)} .ea-z.f{font-size:15px} .ea-n{font:500 11px var(--body);letter-spacing:-.02em;fill:var(--muted)} .ea-n.f{fill:var(--ink);font-weight:600} .ea-n.v{fill:#A78BFA;font-weight:600} .ea-p{margin:10px 0 0;font-size:var(--t-etikett);color:var(--muted)}
.sk{padding:14px 16px 14px;display:grid;gap:12px} .sk-k{display:flex;justify-content:space-between;align-items:baseline} .sk-k b{font-weight:600} .sk-k span{color:var(--muted);font-size:var(--t-klein)}
.sk-l{display:grid;grid-template-columns:repeat(20,1fr);gap:3px} .sk-l i{height:12px;border-radius:2px;background:rgba(255,255,255,.1)} .sk-l i.an{background:var(--ink)}
.sk-d{display:grid;grid-template-columns:repeat(3,1fr);gap:12px} .sk-d span{display:grid;gap:1px} .sk-d b{font:400 var(--t-mittel)/1.15 var(--mono);letter-spacing:-.03em} .sk-d b em{font:500 var(--t-klein) var(--body);color:var(--muted);letter-spacing:0} .sk-d small{font-size:var(--t-etikett);color:var(--muted)}
.sk-s{display:flex;justify-content:space-between;border-top:1px solid var(--line);margin:0 -16px;padding:12px 16px 0;font-size:var(--t-klein)} .sk-s span:last-child{color:var(--muted)} .al-n{font-size:var(--t-etikett);font-family:var(--body)!important}
'''
JS=r'''
/* ---------- Entwurf: StrideAge, das Bild erklärt die Zahl ---------- */
const AL_KURZ = { vo: 'VO2max', ry: 'Rhythmus', rp: 'Ruhepuls', sc: 'Schritte', ex: 'Ausdauer', kr: 'Kraft', sl: 'Schlaf' };
const eSigDef = '<defs><linearGradient id="ea-s" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#4A90F8"/><stop offset="1" stop-color="#B065F7"/></linearGradient><linearGradient id="ea-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".17"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="ea-v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7C6CF5" stop-opacity=".42"/><stop offset="1" stop-color="#7C6CF5" stop-opacity="0"/></linearGradient></defs>';
/* A: von deinem Alter Stufe für Stufe zu StrideAge; höchstens vier Teile, der Rest zusammen */
function eTreppe(a) {
  const l = a.teile.filter(t => t.z).sort((x, y) => Math.abs(y.z) - Math.abs(x.z)), vier = l.slice(0, 4), rest = l.slice(4).reduce((q, t) => q + t.z, 0), st = vier.map(t => [AL_KURZ[t.k] || t.n, t.z, alTStufe(t)]); if (Math.abs(rest) > .04) st.push(['Rest', rest, rest < 0 ? 2 : 1]);
  const W = 326, H = 186, U = 162, O = 24, n = st.length + 2, sch = W / n, b = 34; let v = a.echt, g = eSigDef; const ev = [v]; st.forEach(t => ev.push(ev[ev.length - 1] + t[1])); const hi = Math.max(...ev), lo = Math.min(...ev), Y = x => O + (hi - x) / Math.max(1, hi - lo) * (U - O - 44), f = k => k === 3 ? 'url(#ea-s)' : BEW_F[k];
  const sp = (i, y, farbe, bg, kopf, fuss, fett) => { const x = i * sch + (sch - b) / 2, m = (i + .5) * sch; g += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + b + '" height="' + (U - y).toFixed(1) + '" rx="4" fill="url(#' + bg + ')"/><rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + b + '" height="4" rx="2" fill="' + farbe + '"/><text x="' + m.toFixed(1) + '" y="' + (y - 8).toFixed(1) + '" text-anchor="middle" class="ea-z' + (fett ? ' f' : '') + '">' + kopf + '</text><text x="' + m.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" class="ea-n' + (fett ? ' f' : '') + '">' + fuss + '</text>'; };
  sp(0, Y(v), '#A1A1AA', 'ea-g', kg(v), 'Dein Alter');
  st.forEach((t, i) => { const y0 = Y(v); v += t[1]; const x = (i + .5) * sch + b / 2; g += '<line x1="' + x.toFixed(1) + '" x2="' + (x + sch - b).toFixed(1) + '" y1="' + (y0 + 2).toFixed(1) + '" y2="' + (y0 + 2).toFixed(1) + '" stroke="rgba(255,255,255,.22)"/>'; sp(i + 1, Y(v), f(t[2]), 'ea-g', signed(t[1]), t[0]); });
  { const x = (n - 1.5) * sch + b / 2; g += '<line x1="' + x.toFixed(1) + '" x2="' + (x + sch - b).toFixed(1) + '" y1="' + (Y(v) + 2).toFixed(1) + '" y2="' + (Y(v) + 2).toFixed(1) + '" stroke="rgba(255,255,255,.22)"/>'; }
  sp(n - 1, Y(v), f(alStufe(a.jahre)), 'ea-v', kg(a.alter), 'StrideAge', true);
  return '<div class="card ea-k"><svg viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg></div>';
}
/* B: ein Punkt je Lebensmonat, eine Spalte je Jahr; was über StrideAge hinausgeht, leuchtet */
function eMonate(a) {
  const W = 326, je = Math.ceil(a.echt), dx = W / je, dy = 9.6, ges = Math.round(a.echt * 12), bio = Math.round(a.alter * 12), H = 12 * dy; let g = eSigDef;
  for (let i = 0; i < Math.max(ges, bio); i++) { const sp = Math.floor(i / 12), x = (sp + .5) * dx, y = (i % 12 + .5) * dy, neu = i >= bio, u = (i - bio) / Math.max(1, ges - bio); g += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (neu ? 3.3 : 2.5) + '" fill="' + (neu ? fMix('#4A90F8', '#B065F7', u) : '#fff') + '" opacity="' + (neu ? 1 : .26) + '"' + (neu ? ' style="filter:drop-shadow(0 0 3px ' + fMix('#4A90F8', '#B065F7', u) + ')"' : '') + '/>'; }
  const xb = a.alter * dx, y = H + 9; g += '<line x1="0" x2="' + (xb - 3).toFixed(1) + '" y1="' + y + '" y2="' + y + '" stroke="rgba(255,255,255,.28)" stroke-width="2" stroke-linecap="round"/><line x1="' + (xb + 3).toFixed(1) + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#7C6CF5" stroke-width="2" stroke-linecap="round"/>' +
    '<text x="0" y="' + (y + 19) + '" class="ea-n f">StrideAge ' + kg(a.alter) + '</text><text x="' + W + '" y="' + (y + 19) + '" text-anchor="end" class="ea-n v">' + kg(-a.jahre) + ' Jahre gewonnen</text>';
  return '<div class="card ea-k"><svg viewBox="0 0 ' + W + ' ' + (H + 32) + '">' + g + '</svg><p class="ea-p">1 Punkt = 1 Monat deines Lebens</p></div>';
}
/* Wie sicher: drei Zutaten, was da ist und was es braucht */
function eSicher() {
  const q = [[52, 60, 'Tage mit der Uhr'], [48, 60, 'Nächte'], [3, 4, 'VO2max-Werte']], g = q.reduce((x, y) => x + Math.min(1, y[0] / y[1]), 0) / q.length, n = Math.round(g * 20), t = parseKey(todayKey()).getDay(), in_ = (7 - t) % 7;
  return '<div class="card sk"><div class="sk-k"><b>Sicherheit: ' + (g > .9 ? 'hoch' : g > .6 ? 'gut' : g > .3 ? 'mittel' : 'niedrig') + '</b><span>± 3 Jahre</span></div><div class="sk-l">' + Array.from({ length: 20 }, (_, i) => '<i' + (i < n ? ' class="an" style="opacity:' + (.45 + .55 * (i + 1) / n).toFixed(2) + '"' : '') + '></i>').join('') + '</div>' +
    '<div class="sk-d">' + q.map(x => '<span><b>' + x[0] + '<em> von ' + x[1] + '</em></b><small>' + x[2] + '</small></span>').join('') + '</div><div class="sk-s"><span>Neu jeden Sonntag, 12 Uhr</span><span>' + (in_ ? 'in ' + in_ + ' Tagen' : 'heute') + '</span></div></div>';
}
'''
def app(V):
    s=Q; i=s.index('</style>',s.index('Entwurf 29.12.')); s=s[:i]+CSS+s[i:]
    s=r(s,'function alLos() {\n  cancelAnimationFrame(alRaf);\n',"const AV = '"+V+"';\n"+JS+'function alLos() {\n  cancelAnimationFrame(alRaf);\n')
    s=r(s,"'Biologisches Alter'","'StrideAge'",s.count("'Biologisches Alter'"))
    a=s.index("  return '<button type=\"button\" class=\"al\" data-g=\"alwie\""); b=s.index("    '<ul class=\"entries al-l alq\">",a)
    s=s[:a]+"""  return '<button type="button" class="al2 """+V.lower()+"""" data-g="alwie"><span class="al2-t"><small>' + NAM.age + '</small><b>' + kg(a.alter) + '</b><span class="al-d' + alKl(st) + '"' + alSt(st) + '>' + dt + '</span></span></button>' + (AV === 'A' ? eTreppe(a) : AV === 'B' ? eMonate(a) : alVerlaufHTML()) + eSicher() +\n"""+s[b:]
    if V=='A': s=r(s,"'</small></span>' + balken(t) + '<b'","'</small></span><b'"); s=r(s,'<li class="alq-k" aria-hidden="true"><span></span><span><span>älter</span><span>jünger</span></span><span>Jahre</span></li>','')
    if V=='C': s=r(s,"kg","kg",s.count("kg")); s=r(s,"Fehlt noch: ' + a.fehlt.map(k => q(k).n).join(', ') + '.</p>' : '') + alVerlaufHTML() +","Fehlt noch: ' + a.fehlt.map(k => q(k).n).join(', ') + '.</p>' : '') +")
    # Verlauf: biologisches und echtes Alter
    a=s.index("function alVerlaufHTML() {"); b=s.index("\n}\n",a)
    s=s[:a]+r"""function alVerlaufHTML() {
  const p = alVerlauf(26); if (p.length < 2) return '';
  p.forEach((x, i) => { const u = 1 - i / (p.length - 1); x.v += 1.9 * Math.pow(u, 1.15) + (i < p.length - 1 ? .18 * Math.sin(i * 1.3) : 0); x.e = alJahre(x.d); x.b = x.e + x.v; });   // Beispiel
  const VW = G_VW, VH = AV === 'C' ? 214 : 176, T0 = 22, B = 26, sk = gSkala(Math.min(...p.map(x => x.b)), Math.max(...p.map(x => x.e)), 1), a = p[0], z = p[p.length - 1], von = parseKey(a.d).getTime(), bis = parseKey(z.d).getTime();
  const X = d => (parseKey(d).getTime() - von) / (bis - von) * (VW - G_RAND), Y = v => T0 + (sk.hi - v) / (sk.hi - sk.lo) * (VH - T0 - B), pb = p.map(x => [X(x.d), Y(x.b)]), pe = p.map(x => [X(x.d), Y(x.e)]), lb = kurve(pb), le = kurve(pe), fm = gFam('alter', null, VH, BEW_F[alStufe(z.v)]);
  const zw = 'M' + pe.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'L' + pb.slice().reverse().map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
  return (AV === 'C' ? '' : secHTML('StrideAge und dein Alter')) + gHuelle('<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img">' + fm.defs + '<defs><linearGradient id="al-zw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8B5CF6" stop-opacity="0"/><stop offset="1" stop-color="#6366F1" stop-opacity=".20"/></linearGradient></defs>' + '<path d="' + zw + '" fill="url(#al-zw)"/><path d="' + le + '" fill="none" stroke="#A1A1AA" stroke-width="1.5" vector-effect="non-scaling-stroke"/>' + gEnd(le, '#A1A1AA') + '<path class="g-trend" d="' + lb + '"' + fm.linie + '/>' + gEnd(lb, fm.ende) +
    '<text class="al-n" x="' + (VW - 14) + '" y="' + (pe[pe.length - 1][1] - 9).toFixed(1) + '" text-anchor="end" style="fill:#A1A1AA">dein Alter ' + kg(z.e) + '</text><text class="al-n" x="' + (VW - 14) + '" y="' + (pb[pb.length - 1][1] - 11).toFixed(1) + '" text-anchor="end" style="fill:#A78BFA">StrideAge ' + kg(z.b) + '</text>' + [[pe, z.e, a.e, '#A1A1AA', 9], [pb, z.b, a.b, '#A78BFA', 11]].map(q => '<text class="al-n" x="14" y="' + (q[0][0][1] - q[4]).toFixed(1) + '" style="fill:' + q[3] + '">' + kg(q[2]) + '</text>').join('') + gAchseX(gDaten(a.d, z.d, X), VH - B, VW) + '</svg>');"""+s[b:]
    s=r(s,"' <b class=\"dim\">± '","''",0)
    # Schlafphasen in den Farben von Apple Health (am offiziellen Bild gemessen)
    s=r(s,"--ph0:#FFB36B;--ph1:#8FD0FF;--ph2:#3E8BFF;--ph3:#2347D9",PH)
    return s
PH='--ph0:#FF826B;--ph1:#00C0E8;--ph2:#0088FF;--ph3:#3634A3'
for v in 'ABC': open(AUS+'/alt-'+v+'.html','w',encoding='utf8').write(app(v))
print('ok')
