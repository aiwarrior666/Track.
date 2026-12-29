# Blick nach vorn auf der Fassung E aus rate.py: A bis zum nächsten runden Alter · B drei Abschnitte zu fünf Jahren · C dreißig Jahre: python3 zukunft.py <Ordner>  → app-A/B/C.html
import os,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));AUS=sys.argv[1]
subprocess.run([sys.executable,H+'/rate.py',AUS],check=True,stdout=subprocess.DEVNULL)
Q=open(AUS+'/app-E.html',encoding='utf8').read()
NEU=r'''function alVerlaufHTML() {
  const p = alVerlauf(26); if (p.length < 2) return '';
  p.forEach((x, i) => { const u = 1 - i / (p.length - 1); x.v += .15 * u + (i < p.length - 1 ? .16 * Math.sin(i * .9) : 0); x.e = alJahre(x.d); x.b = x.e + x.v; });   // Beispiel
  /* Zukunft: das echte Alter steigt um 1 je Jahr, StrideAge um die Alterungsrate. Der Abstand wächst nie über das, was alle Teile zusammen höchstens bringen (grenze);
     ab dem Knick laufen beide Linien gleich schnell weiter */
  const rate = .7, a = p[0], z = p[p.length - 1], grenze = alStand().teile.reduce((s, t) => s + t.hi, 0), bio = n => z.e + n + Math.max(grenze, z.v + (rate - 1) * n), knick = rate < 1 ? (grenze - z.v) / (rate - 1) : 1e9;
  const r5 = Math.ceil((z.e + 1.5) / 5) * 5 - z.e, pkt = ZV === 'A' ? [1, 2, 3, 4, 5, 6].map(i => Math.floor(z.e) + i - z.e).filter(n => n > .4 && n < r5 + .01) : ZV === 'B' ? [r5, r5 + 5, r5 + 10] : [10, 20, 30];
  const nMax = pkt[pkt.length - 1] * (ZV === 'A' ? 1.16 : 1.12), VW = G_VW, VH = 236, T0 = 30, B = 28, X0 = VW * (ZV === 'A' ? .42 : .36), von = parseKey(a.d).getTime(), bis = parseKey(z.d).getTime();
  const hi = z.e + nMax, tief = Math.min(...p.map(x => x.b)), sk = { hi: hi, lo: tief - (hi - tief) * (ZV === 'A' ? .3 : .26) }, X = d => (parseKey(d).getTime() - von) / (bis - von) * X0, Y = v => T0 + (sk.hi - v) / (sk.hi - sk.lo) * (VH - T0 - B), XN = n => X0 + n / nMax * (VW - X0);
  const pb = p.map(x => [X(x.d), Y(x.b)]), pe = p.map(x => [X(x.d), Y(x.e)]), lb = kurve(pb), le = kurve(pe), fm = gFam('alter', null, VH, BEW_F[alStufe(z.v)]), f = v => v.toFixed(1), V = '#A78BFA', G = '#A1A1AA';
  const st = pkt.concat([nMax], knick < nMax ? [knick] : []).sort((x, y) => x - y), zug = fn => 'M' + f(X0) + ' ' + f(Y(fn(0))) + st.map(n => 'L' + f(XN(n)) + ' ' + f(Y(fn(n)))).join('');
  const txt = (x, y, t, c, an) => '<text class="al-n" x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + (an || 'middle') + '" style="fill:' + c + '">' + t + '</text>', unter = ZV === 'C';
  let g = fm.defs + gFlaeche(lb, 0, VH - B, fm.flaeche, f(X0)) + '<line x1="' + f(X0) + '" x2="' + f(X0) + '" y1="' + (T0 - 12) + '" y2="' + (VH - B) + '" stroke="rgba(255,255,255,.14)"/>';
  if (ZV !== 'A') g += pkt.map(n => '<line x1="' + f(XN(n)) + '" x2="' + f(XN(n)) + '" y1="' + f(Y(bio(n)) + (unter ? 22 : 7)) + '" y2="' + (VH - B) + '" stroke="rgba(255,255,255,.07)"/>').join('');
  g += '<path d="' + zug(n => z.e + n) + '" fill="none" stroke="' + G + '" stroke-width="1.5" stroke-dasharray="3 4.5" stroke-linecap="round"/><path d="' + zug(bio) + '" fill="none" stroke="' + V + '" stroke-width="1.7" stroke-dasharray="3 4.5" stroke-linecap="round"/>';
  g += '<path d="' + le + '" fill="none" stroke="' + G + '" stroke-width="1.5" vector-effect="non-scaling-stroke"/>' + gEnd(le, G) + '<path class="g-trend" d="' + lb + '"' + fm.linie + '/>' + gEnd(lb, fm.ende);
  pkt.forEach((n, i) => { const zahl = ZV !== 'A' || i === pkt.length - 1; g += '<circle cx="' + f(XN(n)) + '" cy="' + f(Y(z.e + n)) + '" r="2.4" fill="' + G + '"/><circle cx="' + f(XN(n)) + '" cy="' + f(Y(bio(n))) + '" r="2.6" fill="' + V + '"/>';
    if (zahl) g += txt(XN(n), Y(z.e + n) - 9, String(Math.round(z.e + n)), G) + txt(XN(n), Y(bio(n)) + (unter ? 17 : -10), kg(bio(n)), V); });
  g += txt(14, Y(p[0].e) - 9, 'dein Alter', G, 'start') + txt(14, unter ? Y(z.b) + 18 : Y(z.b) - 12, 'StrideAge', V, 'start') + txt(X0 - 7, Y(z.e) - 9, kg(z.e), G, 'end') + txt(X0 - 7, unter ? Y(z.b) + 18 : Y(z.b) - 12, kg(z.b), V, 'end');
  g += '<text class="al-a" x="' + f(X0 + 8) + '" y="' + (T0 - 3) + '">wenn ' + kg(rate) + 'x so bleibt</text>';
  const ax = (x, t, an) => '<text class="al-a" x="' + f(x) + '" y="' + (VH - 8) + '" text-anchor="' + (an || 'middle') + '">' + t + '</text>';
  return gHuelle('<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img">' + g + ax(14, dKurzJ(a.d).replace(/\.$/, ''), 'start') + ax(X0, 'heute') + pkt.map(n => ax(XN(n), 'mit ' + Math.round(z.e + n))).join('') + '</svg>');
}'''
def app(V):
    s=Q; a=s.index('function alVerlaufHTML() {'); b=s.index('\n}\n',a)+2; s=s[:a]+"const ZV = '"+V+"';\n"+NEU+s[b:]
    i=s.index('</style>',s.index('Entwurf 29.12.')); return s[:i]+'.w-graph text.al-a,.al-a{font:500 11px var(--body)!important;fill:var(--muted)!important}\n'+s[i:]
for v in 'ABC': open(AUS+'/app-'+v+'.html','w',encoding='utf8').write(app(v))
print('ok')
