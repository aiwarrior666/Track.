# Drei Fassungen ohne Bögen in Kopien der App: python3 bau.py <Ordner für die Kopien>
import os,re,sys
REPO=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../../..'));AUS=sys.argv[1]
Q=open(REPO+'/index.html',encoding='utf8').read()
CSS='''
/* Entwurf 29.12.: ohne Bögen und Tacho */
.ea{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px;padding:20px 16px 18px;border-radius:var(--r-karte);background:var(--surface);box-shadow:var(--rand)}
.ea .tr-k{align-items:flex-start;gap:0;text-align:left} .ea .tr-n{font-size:var(--t-klein);font-weight:500} .ea .tr-k b.ez{font-size:44px;line-height:1.12;letter-spacing:-.045em;margin:4px 0 2px -2px} .ew{font-size:var(--t-klein);font-weight:600}
.eb{display:grid;margin-top:12px;padding:4px 0;border-radius:var(--r-karte);background:var(--surface);box-shadow:var(--rand);overflow:hidden}
.eb .tr-k{display:grid;grid-template-columns:124px minmax(0,1fr);align-items:center;gap:0;padding:13px 0 13px 16px;text-align:left} .eb .tr-k+.tr-k{border-top:1px solid var(--line)}
.eb .tr-n{font-size:var(--t-klein);font-weight:500} .eb .tr-k b.ez{font-size:34px;line-height:1.1;letter-spacing:-.04em} .eb .eo{display:flex;align-items:baseline;gap:8px} .eb .eg{display:block;height:58px} .eb .eg svg{width:100%;height:100%;display:block;overflow:visible}
.ec{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px;height:236px;padding:18px 0 0;border-radius:var(--r-karte);background:var(--surface);box-shadow:var(--rand);overflow:hidden;align-items:start}
.ec canvas,.lk canvas{position:absolute;left:0;bottom:0;width:100%;pointer-events:none} .ec canvas{height:190px} .ec .tr-k{position:relative;z-index:1;gap:0} .ec .tr-k b.ez{font-size:38px;line-height:1.12;letter-spacing:-.045em} .ec .tr-n{font-size:var(--t-klein);font-weight:500}
.ew.w0{color:var(--rot)} .ew.w1{color:#FFD60A} .ew.w2{color:#30D158} .ew.wn{color:var(--muted)}
.eg path.l,.egr path.l{fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;filter:url(#g-schein)}
.st-kB.sa{gap:0 12px;padding:14px 16px} .st-kB.sb{display:block;padding:14px 0 0;overflow:hidden} .st-kB.sb .st-kl{padding:0 16px} .st-kB.sb .st-gr{display:block;height:92px;margin-top:6px} .st-kB.sb .st-gr svg{width:100%;height:100%;display:block;overflow:visible}
.st-kB.sc{position:relative;display:block;height:172px;padding:0;overflow:hidden} .st-kB.sc .st-kl{position:absolute;left:16px;top:14px;z-index:1} .st-kB.sc canvas{position:absolute;left:0;bottom:0;width:100%;height:120px}
.st-hero{margin:0 2px 14px} .st-hero h1{display:flex;align-items:baseline;gap:10px;margin:2px 0 0} .st-hero .num{font:400 var(--t-gross)/1.1 var(--mono);letter-spacing:-.04em} .st-hero .date{margin:0;color:var(--muted);font-size:var(--t-klein)} .st-hero .ew{font-size:var(--t-feld)}
.st-satz+.figs{margin-top:12px} .lk{position:relative;height:148px;overflow:hidden;border-radius:var(--r-karte);margin:14px -2px 0;background:var(--surface);box-shadow:var(--rand)} .lk canvas{height:100%} .st-tag{position:relative} .st-tag>canvas{position:absolute;pointer-events:none} .st-tag>svg{position:relative}
.eh p.erz{font-size:var(--t-klein);margin-top:2px}
.eh{margin:6px 2px 16px} .eh h1{display:flex;align-items:baseline;gap:10px;margin:0} .eh .num{font:400 var(--t-gross)/1.12 var(--mono);letter-spacing:-.045em} .eh .ew{font-size:var(--t-feld)} .eh p{margin:4px 0 0;color:var(--muted);font-size:var(--t-text);line-height:1.45}
.egr{display:block;height:104px;margin:14px -2px 0;padding:16px 0;border-radius:var(--r-karte);background:var(--surface);box-shadow:var(--rand);overflow:hidden} .egr svg{width:100%;height:100%;display:block;overflow:visible}
'''
JS=r'''
/* ---------- Entwurf 29.12. ---------- */
const E_F = [ '#FF453A', '#FFD60A', '#30D158', '#7C6CF5' ];
/* 14 Tage als Linie wie die übrigen Graphen; Lücken fallen weg */
function eLinie(w, H, werte, farbe, sig) {
  const l = werte.map((v, i) => [i, v]).filter(p => p[1] != null); if (l.length < 3) return '';
  const lo = Math.min(...l.map(p => p[1])), hi = Math.max(...l.map(p => p[1])), sp = Math.max(18, hi - lo), mi = (hi + lo) / 2, X = i => i / (werte.length - 1) * (w - 20), Y = v => H / 2 - (v - mi) / sp * (H - 16), d = kurve(l.map(p => [X(p[0]), Y(p[1])])), e = l[l.length - 1], n = 'el' + (++gFlN);
  return '<svg viewBox="0 0 ' + w + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + n + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + (sig ? '#3B82F6' : farbe) + '" stop-opacity="' + (sig ? 1 : .35) + '"/><stop offset="1" stop-color="' + (sig ? '#8B5CF6' : farbe) + '"/></linearGradient></defs><path class="l" d="' + d + '" stroke="url(#' + n + ')"/><circle cx="' + X(e[0]).toFixed(1) + '" cy="' + Y(e[1]).toFixed(1) + '" r="8" fill="' + farbe + '" opacity=".22"/><circle cx="' + X(e[0]).toFixed(1) + '" cy="' + Y(e[1]).toFixed(1) + '" r="3.6" fill="#fff"/></svg>';
}
const eTage = (f, n) => Array.from({ length: n }, (_, i) => { const d = keyOf(addDays(parseKey(todayKey()), i - n + 1)); try { return f(d); } catch (e) { return null; } });
const E_W = { erholung: d => (erTag(d) || {}).p, schlaf: d => slW('score', d), belastung: d => (blTag(d) || {}).p };
/* Gebirge aus Lichtpunkten: dieselben Punkte wie die Kugel beim Alter. hoehe(u) 0–1, farbe(u) */
function eLicht(cv, hoehe, farbe, o) {
  o = o || {}; const b = cv.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height), dpr = Math.min(3, window.devicePixelRatio || 1); if (!W) return; cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); let t0 = 0; const R = o.reihen || 26, N = o.spalten || 104, hx = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
  const F = Array.from({ length: N }, (_, i) => hx(farbe(i / (N - 1)))), A = Array.from({ length: N }, (_, i) => hoehe(i / (N - 1)));
  const bild = now => { if (!cv.isConnected) return; if (!t0) t0 = now; const t = ruhig() ? 2.4 : (now - t0) / 1000; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    for (let r = 0; r < R; r++) { const z = r / (R - 1), grund = H * (.60 + .37 * Math.pow(z, 1.25)), weit = .93 + .22 * z, nah = Math.exp(-Math.pow((z - .42) / .30, 2));
      for (let i = 0; i < N; i++) { const u = i / (N - 1), x = W / 2 + (u - .5) * W * weit, wog = .5 + .5 * Math.sin(u * 21 + z * 7 + t * .8) * Math.cos(u * 9 - z * 5 + t * .5), h = A[i] * nah * (.80 + .20 * wog) * H * .56 + 2.4 * wog * (.4 + z), f = F[i], hell = Math.min(1, .10 + .22 * z * (1 - A[i] * .4) + 1.05 * A[i] * nah * (.65 + .35 * wog)), g = .45 + .55 * z + .75 * A[i] * nah;
        const w = Math.min(1, Math.max(0, (A[i] * nah - .62) * 1.5)); c.fillStyle = 'rgba(' + f.map(q => Math.round(q + (255 - q) * w * .55)).join() + ',' + hell.toFixed(3) + ')'; c.beginPath(); c.arc(x, grund - h, g, 0, 6.2832); c.fill(); } }
    if (!ruhig()) requestAnimationFrame(bild); };
  requestAnimationFrame(bild);
}
function eUnter(pt, W, H) { const g = document.querySelector('.st-tag'), sv = g && g.querySelector('svg'); if (!sv || g.querySelector('canvas')) return; const cv = document.createElement('canvas'), a = g.getBoundingClientRect(), b = sv.getBoundingClientRect(), f = b.width / W, dpr = 3; g.prepend(cv); cv.style.left = (b.left - a.left - g.clientLeft) + 'px'; cv.style.top = (b.top - a.top - g.clientTop) + 'px'; cv.style.width = b.width + 'px'; cv.style.height = H * f + 'px'; cv.width = b.width * dpr; cv.height = H * f * dpr;
  const c = cv.getContext('2d'); c.scale(dpr * f, dpr * f); c.globalCompositeOperation = 'lighter'; const st = document.createElement('style'); st.textContent = '#st-fl stop{stop-opacity:0}'; g.append(st);
  for (let x = 1; x < W; x += 3.1) { let i = pt.findIndex(q => q[0] >= x); if (i < 1) continue; const p = pt[i - 1], q = pt[i]; if (q[0] - p[0] > 9) continue; const t = (x - p[0]) / Math.max(.01, q[0] - p[0]), y = p[1] + (q[1] - p[1]) * t, v = p[2] + (q[2] - p[2]) * t, col = v < 45 ? eMisch('#22D3EE', '#FFD60A', (v - 22) / 26) : eMisch('#FFD60A', '#FF453A', (v - 45) / 28); c.fillStyle = col;
    const n = Math.max(3, Math.round((H - y) / 4.6)); for (let r = 0; r < n; r++) { const z = (r + .5) / n, yy = y + 3 + z * (H - y - 4) + Math.sin(x * .09 + r * .8) * .7; c.globalAlpha = .75 * Math.pow(1 - z, 1.5) + .05; c.beginPath(); c.arc(x, yy, .5 + .55 * (1 - z), 0, 6.2832); c.fill(); } } }
const eMisch = (a, b, t) => fMix(a, b, Math.max(0, Math.min(1, t)));
let eDaten = {};
function eMalen() { document.querySelectorAll('canvas[data-ek]').forEach(cv => { if (cv._an) return; cv._an = 1; const d = eDaten[cv.dataset.ek]; if (!d) return;
  if (d.art === 'drei') { const m = d.l.map((q, i) => (i + .5) / d.l.length), g = (u, i) => Math.exp(-Math.pow((u - m[i]) / .105, 2)); eLicht(cv, u => d.l.reduce((s, q, i) => s + g(u, i) * (.16 + .84 * q.v / 100), 0), u => { let s = 0, f = [0, 0, 0]; d.l.forEach((q, i) => { const w = Math.pow(g(u, i), .6) + 1e-4, c = [1, 3, 5].map(k => parseInt(q.f.slice(k, k + 2), 16)); s += w; f = f.map((v, k) => v + c[k] * w); }); return '#' + f.map(v => Math.round(v / s).toString(16).padStart(2, '0')).join(''); }); }
  else if (d.tage) { const n = d.v.length, br = .36 / n, lo = Math.min(...d.v.filter(Boolean)), hi = Math.max(...d.v), h = v => .22 + .78 * (v - lo) / Math.max(1, hi - lo), g = u => d.v.reduce((s, v, i) => s + (v ? h(v) : 0) * Math.exp(-Math.pow((u - (i + .5) / n) / br, 2)), 0); eLicht(cv, g, u => u > 1 - 1 / n ? d.f() : eMisch('#101012', d.f(), .5), { spalten: 120 }); }
  else { const n = d.v.length, an = u => { const p = u * (n - 1), i = Math.min(n - 2, Math.floor(p)), a = d.v[i], b = d.v[i + 1]; return a == null || b == null ? 0 : a + (b - a) * (p - i); }; eLicht(cv, u => Math.pow(an(u) / 100, .85), u => d.f(an(u))); } }); }
'''
def r(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:120]); return s.replace(a,b)
BETT='<path d="M1.2 9.8V2.8M1.2 8.2h9.6M10.8 9.8V7.2a1.9 1.9 0 0 0-1.9-1.9H4.6v2.9M2.9 6.1h.01"/>'
def app(V):
    s=Q
    i=s.index('</style>',s.index('.tr-zl{fill:none')); s=s[:i]+CSS+s[i:]
    s=r(s,'/* Drei Zeichen nebeneinander (sein Wort 19.12.','const EV = "'+V+'";\n'+JS+'\n/* Drei Zeichen nebeneinander (sein Wort 19.12.')
    a=s.index("  return '<div class=\"tr\">' + l.map(q =>"); b=s.index('\n}\n',a)
    s=s[:a]+r'''  const kl = q => q.leer ? 'wn' : q.k === 'belastung' ? (zb && q.p > zb.hi * 1.35 ? 'w0' : zb && q.p > zb.hi ? 'w1' : zb && q.p >= zb.lo ? 'w2' : 'wn') : q.st === 3 ? 'sig-t' : 'w' + q.st, fa = q => ({ w0: E_F[0], w1: E_F[1], w2: E_F[2], 'sig-t': E_F[3], wn: '#8E8E99' })[kl(q)];
  const ord = ['erholung', 'schlaf', 'belastung'], ll = l.slice().sort((x, y) => ord.indexOf(x.k) - ord.indexOf(y.k)), wo = q => q.k === 'belastung' && zb && !q.leer ? (q.p > zb.hi ? q.p - zb.hi + ' über Ziel' : q.p >= zb.lo ? 'im Ziel' : q.s) : q.s, nm = q => q.k === 'schlaf' ? 'Schlaf' : q.n;
  const kn = (q, i) => '<button type="button" class="tr-k" data-h="erh" data-v="' + q.k + '" aria-label="' + q.n + '">' + i + '</button>', z = q => '<b class="ez">' + (q.leer || q.p) + '</b>', w = q => '<span class="ew ' + kl(q) + '">' + esc(wo(q) || '') + '</span>';
  if (EV === 'A') return '<div class="ea">' + ll.map(q => kn(q, '<span class="tr-n">' + nm(q) + '</span>' + z(q) + w(q))).join('') + '</div>';
  if (EV === 'B') return '<div class="eb">' + ll.map(q => kn(q, '<span><span class="tr-n">' + nm(q) + '</span><br>' + z(q) + '<br>' + w(q) + '</span><span class="eg">' + eLinie(218, 58, eTage(E_W[q.k], 14), fa(q), kl(q) === 'sig-t') + '</span>')).join('') + '</div>';
  eDaten.trio = { art: 'drei', l: ll.map(q => ({ v: q.leer ? 0 : q.p, f: fa(q) })) }; setTimeout(eMalen, 30);
  return '<div class="ec"><canvas data-ek="trio"></canvas>' + ll.map(q => kn(q, '<span class="tr-n">' + nm(q) + '</span>' + z(q) + w(q))).join('') + '</div>';'''+s[b:]
    # Stress-Karte
    a=s.index("  return secHTML(NAM.stress) + '<button type=\"button\" class=\"card st-card st-kB\""); b=s.index('\n}\n',a); alt=s[a:b]
    kopf=re.search(r"'<span class=\"st-kl\">.*?</span></span>' \+",alt,re.S).group(0)
    s=s[:a]+r'''  const auf = c => secHTML(NAM.stress) + '<button type="button" class="card st-card st-kB ' + c + '" data-h="stress" data-g="stress" aria-label="' + NAM.stress + ' ' + j.v + ', ' + ST_WORT[w] + '">' + '''+kopf.rstrip(' +')+r''';
  const gra = (W, H, L2) => { const X = t => (t - m0) / stLang(m0) * W, Y = x => H - 6 - x / 100 * (H - 12), pfad = stStuecke(stDuenn(q, W), ST.dat).map(l => stLinie(l.map(x => [X(x.t), Y(x.v)]))).join(' '), g = 'sq' + (++gFlN); return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="' + H + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--rot)"/><stop offset=".45" stop-color="#FFD60A"/><stop offset="1" stop-color="var(--pf-sport2)"/></linearGradient></defs><path class="st-l" style="stroke:url(#' + g + ')" d="' + pfad + '"/>' + gEnd(pfad.replace(/h0$/, ''), ST_F[w]) + '</svg>'; };
  if (EV === 'A') return auf('sa') + '<span class="st-mini">' + gra(140, 44) + '</span></button>';
  if (EV === 'B') return auf('sb') + '<span class="st-gr">' + gra(358, 92) + '</span></button>';
  { const v = Array.from({ length: 97 }, (_, i) => { const t = m0 + i / 96 * stLang(m0), n = q.filter(x => Math.abs(x.t - t) < 15e5).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; return n ? n.v : 0; }); eDaten.stress = { v, f: x => x < 45 ? eMisch('#22D3EE', '#FFD60A', (x - 22) / 26) : eMisch('#FFD60A', '#FF453A', (x - 45) / 28) }; setTimeout(eMalen, 30); }
  return auf('sc') + '<canvas data-ek="stress"></canvas></button>';'''+s[b:]
    # Stress-Blatt
    s=r(s,"let h = '<div class=\"st-kopfg\">' + stBogen(s.jetzt.v, true) + '</div><div class=\"figs\">'","let h = '<section class=\"st-hero\"><p class=\"date\">Jetzt · ' + nUhr(s.jetzt.t) + '</p><h1><span class=\"num\">' + s.jetzt.v + '</span><span class=\"ew\" style=\"color:' + ST_F[stStufe(s.jetzt.v)] + '\">' + ST_WORT[stStufe(s.jetzt.v)] + '</span></h1></section>' + '<div class=\"figs\">'")
    s=r(s,"  const sum = s.m[0] + s.m[1] + s.m[2];\n","  if (EV === 'C') setTimeout(() => eUnter(qz.map((v, i) => [pts[i][0], pts[i][1], v.v]), W, H), 60);\n  if (EV === 'B') { const k = h.indexOf('<div class=\"figs\">'), z = h.indexOf('<div class=\"a-graph w-graph st-tag\">'); h = h.slice(0, k) + h.slice(z) + h.slice(k, z).replace(secHTML('Heute'), ''); }\n  const sum = s.m[0] + s.m[1] + s.m[2];\n")
    a=s.index("  h += '<div class=\"card st-zeit\">' + [2, 1, 0].map("); b=s.index('\n',a)
    s=s[:a]+"  h += '<div class=\"figs\">' + [0, 1, 2].map(i => '<div class=\"fig\"><b style=\"color:' + ST_F[i] + '\">' + slHM(s.m[i]) + '</b><small>' + ST_WORT[i] + '</small></div>').join('') + '</div>';"+s[b:]
    s=re.sub(r"const ST_SY = \{ mond: '[^']*'","const ST_SY = { mond: '"+BETT+"'",s,count=1)
    # Erholung
    a=s.index("    h += '<div class=\"card er-kopf er-s' + s +"); b=s.index("erRechnung(e) + '</span></span></div>'; }",a)+len("erRechnung(e) + '</span></span></div>'; }")
    s=s[:a]+r'''    const ko = '<h1><span class="num">' + e.p + '</span><span class="ew ' + (s === 3 ? 'sig-t' : 'w' + s) + '">' + ER_WORT[s] + '</span></h1><p>' + esc(erWarum(e, true)) + '</p><p class="erz">' + erRechnung(e) + '</p>', fa = E_F[s]; let gr = '';
    if (EV === 'B') gr = '<div class="egr">' + eLinie(358, 72, eTage(E_W.erholung, 30), fa, s === 3) + '</div>';
    if (EV === 'C') { eDaten.erh = { v: eTage(E_W.erholung, 7).map(v => v == null ? 0 : v), f: () => fa, tage: true }; gr = '<div class="lk"><canvas data-ek="erh"></canvas></div>'; setTimeout(eMalen, 30); }
    h += '<section class="eh">' + ko + gr + '</section>'; }'''+s[b:]
    return s
for v in 'ABC': open(AUS+'/app-'+v+'.html','w',encoding='utf8').write(app(v))
print('ok')
