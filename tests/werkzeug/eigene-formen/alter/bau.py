# Alter ohne Kugel mit Zahl in der Mitte, drei Fassungen, auf der Fassung D aus ../balken: python3 bau.py <Ordner für die Kopien>
import os,re,subprocess,sys
HIER=os.path.dirname(os.path.abspath(__file__));AUS=sys.argv[1]
subprocess.run([sys.executable,HIER+'/../balken/bau.py',AUS],check=True,stdout=subprocess.DEVNULL)
Q=open(AUS+'/app-D.html',encoding='utf8').read()
def r(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:110]); return s.replace(a,b)
CSS='''
.al2{display:grid;width:100%;padding:0 2px;margin:4px 0 0;border:0;background:none;color:var(--ink);font:inherit;text-align:left} .al2-t{display:grid;gap:2px;align-content:center;justify-items:start}
.al2-t small{font-size:var(--t-klein);color:var(--muted)} .al2-t b{font:400 60px/1.05 var(--mono);letter-spacing:-.05em;margin-left:-3px} .al2-t .al-d{font-size:var(--t-feld);font-weight:600}
.al2 .al-cv{position:static;display:block;width:100%;height:100%} .al2.a{grid-template-columns:minmax(0,1fr) 176px;height:176px} .al2.b{grid-template-rows:auto 118px;gap:0} .al2.c{grid-template-rows:auto 128px;gap:0} .al2.b .al-cv,.al2.c .al-cv{height:100%;min-height:0}
.sk{padding:14px 16px 14px;display:grid;gap:12px} .sk-k{display:flex;justify-content:space-between;align-items:baseline} .sk-k b{font-weight:600} .sk-k span{color:var(--muted);font-size:var(--t-klein)}
.sk-l{display:grid;grid-template-columns:repeat(20,1fr);gap:3px} .sk-l i{height:12px;border-radius:2px;background:rgba(255,255,255,.1)} .sk-l i.an{background:var(--ink)}
.sk-d{display:grid;grid-template-columns:repeat(3,1fr);gap:12px} .sk-d span{display:grid;gap:1px} .sk-d b{font:400 var(--t-mittel)/1.15 var(--mono);letter-spacing:-.03em} .sk-d b em{font:500 var(--t-klein) var(--body);color:var(--muted);letter-spacing:0} .sk-d small{font-size:var(--t-etikett);color:var(--muted)}
.sk-s{display:flex;justify-content:space-between;border-top:1px solid var(--line);margin:0 -16px;padding:12px 16px 0;font-size:var(--t-klein)} .sk-s span:last-child{color:var(--muted)} .al-n{font-size:var(--t-etikett);font-family:var(--body)!important}
'''
JS=r'''
/* ---------- Entwurf: Alter aus Lichtpunkten, die Zahl steht frei ---------- */
function eAlter(cv) {
  const b = cv.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height), dpr = Math.min(3, window.devicePixelRatio || 1); if (!W || !H) return; cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'), a = alStand(), s = a ? alStufe(a.jahre) : 3, zf = i => ((i * 7919) % 997) / 997, zg = i => { const u = Math.max(.001, zf(i * 3 + 1)), v = zf(i * 5 + 2); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); }, farbe = u => s === 3 ? fMix('#4A90F8', '#B065F7', clamp(u, 0, 1)) : AL_KF[s]; let t0 = 0;
  const pk = (x, y, r, f, al) => { c.globalAlpha = Math.max(0, Math.min(1, al)); c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); };
  const bild = now => { if (!cv.isConnected) return; if (!t0) t0 = now; const t = ruhig() ? 3 : (now - t0) / 1000; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    if (AV === 'A') { const N = 900, R = Math.min(W, H) * .44, cx = W / 2 + 4, cy = H / 2, wa = t * .3, ca = Math.cos(wa), sa = Math.sin(wa), cb = Math.cos(.38), sb = Math.sin(.38);
      for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), f = i * 2.39996323, x = Math.cos(f) * r, z = Math.sin(f) * r, wog = (Math.sin(3.1 * x + 1.7 * y + t * .9) + Math.sin(2.3 * y - 2.9 * z + t * .7) + Math.sin(2.7 * z + 1.9 * x - t * .5)) / 3, rr = 1 + .10 * wog, x1 = (x * ca + z * sa) * rr, z1 = (-x * sa + z * ca) * rr, y1 = y * rr * cb - z1 * sb, z2 = y * rr * sb + z1 * cb, tief = clamp((z2 + 1) / 2, 0, 1);
        pk(cx + x1 * R, cy + y1 * R, .45 + 1.15 * tief, farbe(x1 * .6 + .5), .10 + .85 * Math.pow(tief, 1.6)); } }
    if (AV === 'B') { const R = 22, N = Math.round(W / 3.4); for (let r = 0; r < R; r++) { const z = r / (R - 1), gr = H * (.34 + .60 * Math.pow(z, 1.3)), weit = .96 + .2 * z; for (let i = 0; i < N; i++) { const u = i / (N - 1), w = Math.sin(u * 7.5 - z * 2.6 + t * .55) * .55 + Math.sin(u * 13 + z * 4.2 - t * .4) * .3 + Math.sin(u * 3.1 + t * .25) * .35, x = W / 2 + (u - .5) * W * weit, hell = clamp((w + 1) / 2, 0, 1); pk(x, gr - w * H * .17 * (.55 + .6 * z), .4 + .8 * z + .5 * hell, farbe(u), (.12 + .35 * z) * (.35 + 1.35 * hell) * Math.min(1, Math.min(u, 1 - u) * 9 + .15)); } } }
    if (AV === 'C') { const y0 = H * .44, xb = W * .17, xe = W * .85, col = farbe(.35);
      for (let i = 0; i < 90; i++) { const p = (zf(i * 11 + 3) + t * .035) % 1, x = xe + (xb - xe) * p, yy = y0 + Math.sin(p * 9 + i) * 5 * (1 - Math.abs(p - .5)) + zg(i) * 3.2; pk(x, yy, .7 + .5 * p, p > .45 ? farbe(1 - p * .9) : '#8E8E99', .16 + .5 * p * (1 - .3 * p)); }
      for (let i = 0; i < 170; i++) { const w = i * 2.4 + t * .12, q = Math.abs(zg(i + 400)) * 11; pk(xe + Math.cos(w) * q, y0 + Math.sin(w) * q, .9, '#A1A1AA', .42 * Math.exp(-q / 26)); }
      for (let i = 0; i < 620; i++) { const w = i * 2.4 + t * (.25 + .2 * zf(i)), q = Math.abs(zg(i + 40)) * 17, puls = 1 + .05 * Math.sin(t * 2 + i); pk(xb + Math.cos(w) * q * 1.12 * puls, y0 + Math.sin(w) * q * puls, .7 + .9 * zf(i + 9), farbe(.5 + Math.cos(w) * q / 60), .85 * Math.exp(-q / 30)); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.textAlign = 'center'; const sn = getComputedStyle(document.body).fontFamily; [[xb, kg(a.alter), 'dein Körper', '#F2F2F5'], [xe, kg(a.echt), 'dein Alter', '#A1A1AA']].forEach(q => { c.fillStyle = q[3]; c.font = '600 13px ' + sn; c.fillText(q[1], q[0], H - 20); c.fillStyle = '#8E8E99'; c.font = '500 11px ' + sn; c.fillText(q[2], q[0], H - 5); }); }
    if (!ruhig()) alRaf = requestAnimationFrame(bild); };
  alRaf = requestAnimationFrame(bild);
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
    s=r(s,'function alLos() {\n  cancelAnimationFrame(alRaf);\n',"const AV = '"+V+"';\n"+JS+'function alLos() {\n  cancelAnimationFrame(alRaf); { const e = document.querySelector("#v-gewicht .al-cv"); if (e) eAlter(e); return; }\n')
    a=s.index("  return '<button type=\"button\" class=\"al\" data-g=\"alwie\""); b=s.index("    '<ul class=\"entries al-l alq\">",a)
    s=s[:a]+"""  return '<button type="button" class="al2 """+V.lower()+"""" data-g="alwie"><span class="al2-t"><small>' + NAM.age + '</small><b>' + kg(a.alter) + '</b><span class="al-d' + alKl(st) + '"' + alSt(st) + '>' + dt + '</span></span><canvas class="al-cv" aria-hidden="true"></canvas></button>' + eSicher() +\n"""+s[b:]
    # Verlauf: biologisches und echtes Alter
    a=s.index("function alVerlaufHTML() {"); b=s.index("\n}\n",a)
    s=s[:a]+r"""function alVerlaufHTML() {
  const p = alVerlauf(26); if (p.length < 2) return '';
  p.forEach((x, i) => { const u = 1 - i / (p.length - 1); x.v += 1.9 * Math.pow(u, 1.15) + (i < p.length - 1 ? .18 * Math.sin(i * 1.3) : 0); x.e = alJahre(x.d); x.b = x.e + x.v; });   // Beispiel
  const VW = G_VW, VH = 176, T0 = 22, B = 26, sk = gSkala(Math.min(...p.map(x => x.b)), Math.max(...p.map(x => x.e)), 1), a = p[0], z = p[p.length - 1], von = parseKey(a.d).getTime(), bis = parseKey(z.d).getTime();
  const X = d => (parseKey(d).getTime() - von) / (bis - von) * (VW - G_RAND), Y = v => T0 + (sk.hi - v) / (sk.hi - sk.lo) * (VH - T0 - B), pb = p.map(x => [X(x.d), Y(x.b)]), pe = p.map(x => [X(x.d), Y(x.e)]), lb = kurve(pb), le = kurve(pe), fm = gFam('alter', null, VH, BEW_F[alStufe(z.v)]);
  const zw = 'M' + pe.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'L' + pb.slice().reverse().map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
  return secHTML('Biologisch und echt') + gHuelle('<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img">' + fm.defs + '<defs><linearGradient id="al-zw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8B5CF6" stop-opacity="0"/><stop offset="1" stop-color="#6366F1" stop-opacity=".20"/></linearGradient></defs>' + '<path d="' + zw + '" fill="url(#al-zw)"/><path d="' + le + '" fill="none" stroke="#A1A1AA" stroke-width="1.5" vector-effect="non-scaling-stroke"/>' + gEnd(le, '#A1A1AA') + '<path class="g-trend" d="' + lb + '"' + fm.linie + '/>' + gEnd(lb, fm.ende) +
    '<text class="al-n" x="' + (VW - 14) + '" y="' + (pe[pe.length - 1][1] - 9).toFixed(1) + '" text-anchor="end" style="fill:#A1A1AA">dein Alter ' + kg(z.e) + '</text><text class="al-n" x="' + (VW - 14) + '" y="' + (pb[pb.length - 1][1] - 11).toFixed(1) + '" text-anchor="end" style="fill:#A78BFA">biologisch ' + kg(z.b) + '</text>' + [[pe, z.e, a.e, '#A1A1AA', 9], [pb, z.b, a.b, '#A78BFA', 11]].map(q => '<text class="al-n" x="14" y="' + (q[0][0][1] - q[4]).toFixed(1) + '" style="fill:' + q[3] + '">' + kg(q[2]) + '</text>').join('') + gAchseX(gDaten(a.d, z.d, X), VH - B, VW) + '</svg>');"""+s[b:]
    s=r(s,"' <b class=\"dim\">± '","''",0)
    # Schlafphasen in den Farben von Apple Health (am offiziellen Bild gemessen)
    s=r(s,"--ph0:#FFB36B;--ph1:#8FD0FF;--ph2:#3E8BFF;--ph3:#2347D9",PH)
    return s
PH='--ph0:#FF826B;--ph1:#00C0E8;--ph2:#0088FF;--ph3:#3634A3'
for v in 'ABC': open(AUS+'/alt-'+v+'.html','w',encoding='utf8').write(app(v))
print('ok')
