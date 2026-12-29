# Alterungsrate auf der gewählten Fassung C aus bau.py, drei Darstellungen: python3 rate.py <Ordner>  → app-A/B/C.html
import os,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));AUS=sys.argv[1]
subprocess.run([sys.executable,H+'/bau.py',AUS],check=True,stdout=subprocess.DEVNULL)
Q=open(AUS+'/alt-C.html',encoding='utf8').read()
def r(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:90]); return s.replace(a,b)
CSS='''
.rz{display:grid;grid-template-columns:1fr 1fr;align-items:end} .rz .al2-t.re small{color:var(--muted)} .rz .al2-t b i{font:500 var(--t-klein) var(--body);color:var(--muted);letter-spacing:0;margin-left:6px}
.ra{padding:14px 16px 16px;display:grid;gap:12px} .ra-k{display:flex;justify-content:space-between;align-items:baseline} .ra-k b{font-weight:600} .ra-k span{color:var(--muted);font-size:var(--t-klein)}
.ra-s{font-size:var(--t-text);line-height:1.4} .ra-s b{font-weight:600} .ra-r{display:grid;gap:10px} .ra-r>div{display:grid;gap:5px} .ra-r small{display:flex;justify-content:space-between;font-size:var(--t-etikett);color:var(--muted)} .ra-m{display:grid;grid-template-columns:repeat(12,1fr);gap:4px} .ra-m i{height:14px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden} .ra-m i u{display:block;height:100%} .ra svg{display:block;width:100%;height:auto;overflow:visible}
.ra-t{display:flex;justify-content:space-between;align-items:baseline} .ra-t b{font-weight:600} .ra-t strong{font:400 30px/1 var(--mono);letter-spacing:-.04em}
.rs-w{display:grid;grid-template-columns:repeat(3,1fr);font-size:var(--t-etikett);color:var(--muted)} .rs-w :nth-child(2){text-align:center} .rs-w :nth-child(3){text-align:right}
.rs-l{position:relative;height:16px} .rs-l::before{content:"";position:absolute;left:0;right:0;top:7px;height:2px;border-radius:1px;background:rgba(255,255,255,.14)} .rs-l i{position:absolute;left:calc(50% - .5px);top:2px;width:1px;height:12px;background:var(--muted)} .rs-l u{position:absolute;top:6px;height:4px;border-radius:2px;background:linear-gradient(90deg,#4A90F8,#B065F7)} .rs-l em{position:absolute;top:2px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px var(--surface)}
.rs-f{display:flex;align-items:center;justify-content:space-between;gap:4px;height:22px} .rs-f i{flex:1;border-radius:3px}
.card.ra-d{display:flex;flex-direction:row;justify-content:space-between;align-items:center;padding:14px 16px} .ra-d span{display:grid;gap:2px} .ra-d b{font-weight:600} .ra-d small{font-size:var(--t-klein);color:var(--muted)} .ra-d strong{font:400 34px/1 var(--mono);letter-spacing:-.04em}
.ra-z{display:flex;align-items:baseline;gap:8px} .ra-z b{font:400 var(--t-gross)/1 var(--mono);letter-spacing:-.04em} .ra-z span{color:var(--muted);font-size:var(--t-klein)}
'''
JS=r'''
function eRate() {
  const rate = .7, kopf = '<div class="ra-k"><b>Alterungsrate</b><span>letzte 26 Wochen</span></div>';
  if (RV === 'A') return '';
  if (RV === 'D') return '<div class="card ra-d"><span><b>Alterungsrate</b><small>1,0x ist normal</small></span><strong>0,7x</strong></div>';   // seine Wahl: wie bis v346, ohne Strichskala
  if (RV === 'E' || RV === 'F' /* F verworfen: zu nah an einer anderen App */) { const p = clamp((rate + 1) / 4, 0, 1) * 100, worte = '<div class="rs-w"><span>−1x</span><span>normal</span><span>3x+</span></div>';
    const sk = RV === 'E' ? '<div class="rs-l"><i></i><u style="left:' + Math.min(p, 50) + '%;width:' + Math.abs(50 - p) + '%"></u><em style="left:' + p + '%"></em></div>'
      : '<div class="rs-f">' + Array.from({ length: 21 }, (_, i) => { const k = Math.round(rate * 10), an = i >= Math.min(k, 10) && i <= Math.max(k, 10); return '<i style="height:' + (i === k ? 22 : 12) + 'px;background:' + (an ? fMix('#4A90F8', '#B065F7', (i - k) / Math.max(1, 10 - k)) : 'rgba(255,255,255,.12)') + '"></i>'; }).join('') + '</div>';
    return '<div class="card ra"><div class="ra-t"><b>Alterungsrate</b><strong>0,7x</strong></div>' + sk + worte + '</div>'; }
  if (RV === 'B') { const m = 12 * rate, f = (n, farbe) => '<div class="ra-m">' + Array.from({ length: 12 }, (_, i) => '<i><u style="width:' + clamp((n - i) * 100, 0, 100).toFixed(0) + '%;background:' + farbe(i / 11) + '"></u></i>').join('') + '</div>';
    return '<div class="card ra">' + kopf + '<div class="ra-r"><div><small><span>Es vergehen</span><span>12 Monate</span></small>' + f(12, () => 'rgba(255,255,255,.34)') + '</div><div><small><span>Du alterst</span><span style="color:#A78BFA;font-weight:600">8 Monate</span></small>' + f(m, u => fMix('#4A90F8', '#B065F7', u)) + '</div></div></div>'; }
  const w = [1.1, 1, 1.05, .9, .85, .8, .75, .7], W = 326, H = 104, Y = v => 84 - v / 1.4 * 70; let g = '<line x1="0" x2="' + (W - 34) + '" y1="' + Y(1) + '" y2="' + Y(1) + '" stroke="rgba(255,255,255,.22)"/><text x="' + W + '" y="' + (Y(1) + 4) + '" text-anchor="end" class="ea-n">normal</text>';
  w.forEach((v, i) => { const x = i * 36 + 4, l = i === w.length - 1, c = v <= .75 ? '#7C6CF5' : v <= 1 ? BEW_F[2] : BEW_F[1]; g += '<rect x="' + x + '" y="' + Y(v).toFixed(1) + '" width="24" height="' + (84 - Y(v)).toFixed(1) + '" rx="3" fill="' + (l ? c : '#fff') + '" opacity="' + (l ? .34 : .12) + '"/><rect x="' + x + '" y="' + Y(v).toFixed(1) + '" width="24" height="' + (l ? 4 : 3) + '" rx="1.500" fill="' + c + '"/>'; });
  g += '<text x="4" y="102" class="ea-n">vor 7 Wochen</text><text x="280" y="102" text-anchor="end" class="ea-n f">Sonntag</text>';
  return '<div class="card ra">' + kopf + '<div class="ra-z"><b>0,7</b><span>Jahre pro Jahr</span></div><svg viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg></div>';
}
'''
def app(V):
    s=Q; i=s.index('</style>',s.index('Entwurf 29.12.')); s=s[:i]+CSS+s[i:]
    s=r(s,'/* Wie sicher: drei Zutaten',"const RV = '"+V+"';"+JS+'/* Wie sicher: drei Zutaten')
    s=r(s,'alVerlaufHTML()) + eSicher() +','alVerlaufHTML()) + eRate() + eSicher() +')
    s=r(s,"x.v += 1.9 * Math.pow(u, 1.15) + (i < p.length - 1 ? .18 * Math.sin(i * 1.3) : 0)","x.v += .15 * u + (i < p.length - 1 ? .16 * Math.sin(i * .9) : 0)")
    if V=='A': s=r(s,"' + dt + '</span></span></button>'","' + dt + '</span></span><span class=\"al2-t re\"><small>Alterungsrate</small><b>0,7</b><span class=\"al-d\" style=\"color:var(--muted);font-weight:500\">Jahre pro Jahr</span></span></button>'"); s=r(s,'class="al2 c"','class="al2 c rz"')
    return s
for v in 'ABCDEF': open(AUS+'/app-'+v+'.html','w',encoding='utf8').write(app(v))
print('ok')
