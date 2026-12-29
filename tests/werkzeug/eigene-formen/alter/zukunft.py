# Blick nach vorn auf der Fassung E aus rate.py: die nächsten drei runden Alter, an sechs Beispiel-Leuten: python3 zukunft.py <Ordner>  → app-A…F.html
import os,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));AUS=sys.argv[1]
subprocess.run([sys.executable,H+'/rate.py',AUS],check=True,stdout=subprocess.DEVNULL)
Q=open(AUS+'/app-E.html',encoding='utf8').read()
NEU=r'''function alVerlaufHTML() {
  const p = alVerlauf(26); if (p.length < 2) return '';
  /* Beispiel-Leute für die Tafel: [Alter, Abstand heute, Alterungsrate] */
  const LEUTE = { A: [26.9, -5.8, .7], B: [41.2, -1.6, .9], C: [58.4, 2.2, 1.2], D: [28.6, .4, .8], E: [72.3, -4, 1], F: [34.1, 4.6, .6] }, [alt, ab, rate] = LEUTE[ZV];
  p.forEach((x, i) => { const u = 1 - i / (p.length - 1); x.e = alt - u * .5; x.v = ab + (1 - rate) * .5 * u + (i < p.length - 1 ? .16 * Math.sin(i * .9) : 0); x.b = x.e + x.v; });
  /* Zukunft: das echte Alter steigt um 1 je Jahr, StrideAge um die Alterungsrate. Der Abstand bleibt in dem, was alle Teile zusammen höchstens und mindestens bringen; ab dort laufen beide gleich schnell */
  const a = p[0], z = p[p.length - 1], tl = alStand().teile, jung = Math.min(z.v, tl.reduce((s, t) => s + t.hi, 0)), alte = Math.max(z.v, tl.reduce((s, t) => s + t.lo, 0)), bio = n => z.e + n + clamp(z.v + (rate - 1) * n, jung, alte), knick = rate === 1 ? 1e9 : ((rate < 1 ? jung : alte) - z.v) / (rate - 1);
  /* Abschnitte: die nächsten drei runden Alter in Fünferschritten; der erste mindestens 2,6 Jahre voraus, sonst stößt er an „heute“ */
  const r5 = Math.ceil((z.e + 2.6) / 5) * 5 - z.e, pkt = [r5, r5 + 5, r5 + 10], nMax = pkt[2] * 1.12;
  const VW = G_VW, VH = 236, T0 = 30, B = 28, X0 = VW * .36, von = parseKey(a.d).getTime(), bis = parseKey(z.d).getTime(), alle = p.map(x => x.b).concat(p.map(x => x.e)), hi = Math.max(z.e + nMax, bio(nMax)), tief = Math.min(...alle), sk = { hi, lo: tief - (hi - tief) * .26 };
  const X = d => (parseKey(d).getTime() - von) / (bis - von) * X0, Y = v => T0 + (sk.hi - v) / (sk.hi - sk.lo) * (VH - T0 - B), XN = n => X0 + n / nMax * (VW - X0);
  const stufe = alStufe(z.v), pb = p.map(x => [X(x.d), Y(x.b)]), pe = p.map(x => [X(x.d), Y(x.e)]), lb = kurve(pb), le = kurve(pe), fm = gFam('alter', null, VH, BEW_F[stufe]), f = v => v.toFixed(1), V = stufe === 3 ? '#A78BFA' : BEW_F[stufe], G = '#A1A1AA';
  const st = pkt.concat([nMax], knick > 0 && knick < nMax ? [knick] : []).sort((x, y) => x - y), zug = fn => 'M' + f(X0) + ' ' + f(Y(fn(0))) + st.map(n => 'L' + f(XN(n)) + ' ' + f(Y(fn(n)))).join('');
  const txt = (x, y, t, c, an) => '<text class="al-n" x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + (an || 'middle') + '" style="fill:' + c + '">' + t + '</text>';
  /* Beschriftung: die obere Linie darüber, die untere darunter; so stößt nichts aneinander, auch wenn sich die Linien nähern oder kreuzen */
  const paar = (x, e, b, te, tb, an) => txt(x, Y(e) + (e >= b ? -9 : 17), te, G, an) + txt(x, Y(b) + (b > e ? -9 : 17), tb, V, an);
  let g = fm.defs + gFlaeche(lb, 0, VH - B, fm.flaeche, f(X0)) + '<line x1="' + f(X0) + '" x2="' + f(X0) + '" y1="' + (T0 - 12) + '" y2="' + (VH - B) + '" stroke="rgba(255,255,255,.14)"/>';
  g += pkt.map(n => '<line x1="' + f(XN(n)) + '" x2="' + f(XN(n)) + '" y1="' + f(Y(Math.min(bio(n), z.e + n)) + 22) + '" y2="' + (VH - B) + '" stroke="rgba(255,255,255,.07)"/>').join('');
  g += '<path d="' + zug(n => z.e + n) + '" fill="none" stroke="' + G + '" stroke-width="1.5" stroke-dasharray="3 4.5" stroke-linecap="round"/><path d="' + zug(bio) + '" fill="none" stroke="' + V + '" stroke-width="1.7" stroke-dasharray="3 4.5" stroke-linecap="round"/>';
  g += '<path d="' + le + '" fill="none" stroke="' + G + '" stroke-width="1.5" vector-effect="non-scaling-stroke"/>' + gEnd(le, G) + '<path class="g-trend" d="' + lb + '"' + fm.linie + '/>' + gEnd(lb, fm.ende);
  pkt.forEach(n => { g += '<circle cx="' + f(XN(n)) + '" cy="' + f(Y(z.e + n)) + '" r="2.4" fill="' + G + '"/><circle cx="' + f(XN(n)) + '" cy="' + f(Y(bio(n))) + '" r="2.6" fill="' + V + '"/>' + paar(XN(n), z.e + n, bio(n), String(Math.round(z.e + n)), kg(bio(n))); });
  g += paar(14, z.e, z.b, 'dein Alter', 'StrideAge', 'start') + paar(X0 - 7, z.e, z.b, kg(z.e), kg(z.b), 'end') + '<text class="al-a" x="' + f(X0 + 8) + '" y="' + (T0 - 3) + '">wenn ' + kg(rate) + 'x so bleibt</text>';
  const ax = (x, t, an) => '<text class="al-a" x="' + f(x) + '" y="' + (VH - 8) + '" text-anchor="' + (an || 'middle') + '">' + t + '</text>';
  return gHuelle('<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img">' + g + ax(14, dKurzJ(a.d).replace(/\.$/, ''), 'start') + ax(X0, 'heute') + pkt.map(n => ax(XN(n), 'mit ' + Math.round(z.e + n))).join('') + '</svg>');
}'''
def app(V):
    s=Q; a=s.index('function alVerlaufHTML() {'); b=s.index('\n}\n',a)+2; s=s[:a]+"const ZV = '"+V+"';\n"+NEU+s[b:]
    i=s.index('</style>',s.index('Entwurf 29.12.')); return s[:i]+'.w-graph text.al-a,.al-a{font:500 11px var(--body)!important;fill:var(--muted)!important}\n'+s[i:]
for v in 'ABCDEF': open(AUS+'/app-'+v+'.html','w',encoding='utf8').write(app(v))
print('ok')
