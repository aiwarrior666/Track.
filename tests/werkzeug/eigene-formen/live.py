import json
d=json.load(open('daten.json',encoding='utf8'))
js=r'''
const D=DATEN,N=NAMEN;let farbe='A',seite='heute',lauf=0;const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SE=[['heute','Heute'],['erholung','Erholung'],['schlaf','Schlaf'],['belastung','Belastung'],['stress','Stress'],['alter','Alter'],['gym','Gym'],['cardio','Cardio']];
const aus=t=>1-Math.pow(1-t,4),$=s=>[...document.querySelectorAll(s)];
function knoepfe(){document.querySelector('#f').innerHTML=Object.keys(N).map(k=>`<button data-f="${k}" class="${k===farbe?'an':''}"><b>${k}</b> ${N[k]}</button>`).join('');document.querySelector('#s').innerHTML=SE.map(([k,n])=>`<button data-s="${k}" class="${k===seite?'an':''}">${n}</button>`).join('')}
function zeige(spiel=true){knoepfe();document.querySelector('#t').innerHTML=D[farbe][seite];if(spiel&&!ruhig)spiele()}
function spiele(){const nr=++lauf,t0=performance.now(),l=[];
 $('#t svg[data-l]').forEach((s,i)=>{const [x,a,ab,g,w,r]=s.dataset.l.split(',').map(Number),p=s.querySelector('.ls'),d=s.querySelector('.lp'),gr=s.querySelector('linearGradient'),von=g||Math.max(r,Math.min(w-r,x+(((i*37)%5)-2.6)*w*.09)),y=+d.querySelector('circle').getAttribute('cy'),len=x-a;
  l.push(z=>{const e=aus(Math.max(0,Math.min(1,(z-i*70)/1100))),n=von+(x-von)*e;d.setAttribute('transform',`translate(${n-x} 0)`);if(p){const st=ab?a:Math.max(0,n-Math.max(0,len));const sicht=g||!ab||n>a;p.setAttribute('d',`M${st} ${y}L${n} ${y+.01}`);p.style.opacity=sicht?1:0;gr.setAttribute('x1',Math.min(st,n-.5));gr.setAttribute('x2',n)}})});
 $('#t .kv').forEach(k=>{const w=+k.dataset.w,te=k.dataset.p.split('|').map(q=>q.split(';').map(v=>v.split(' ').map(Number))),s=k.ownerSVGElement,id='c'+Math.random().toString(36).slice(2),c=document.createElementNS('http://www.w3.org/2000/svg','clipPath'),re=document.createElementNS('http://www.w3.org/2000/svg','rect');c.id=id;re.setAttribute('x',-4);re.setAttribute('y',-20);re.setAttribute('height',400);c.append(re);s.prepend(c);k.setAttribute('clip-path',`url(#${id})`);const p=s.querySelector('.kp'),m=p.querySelector('circle'),ex=+m.getAttribute('cx'),ey=+m.getAttribute('cy');
  l.push(z=>{const e=z/1700,u=Math.max(0,Math.min(1,e)),v=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,x=v*ex;re.setAttribute('width',u>=1?w+20:x+4);let y=null;for(const q of te)for(let i=1;i<q.length;i++)if(x>=q[i-1][0]&&x<=q[i][0]){const f=(x-q[i-1][0])/(q[i][0]-q[i-1][0]||1);y=q[i-1][1]+(q[i][1]-q[i-1][1])*f}if(u>=1){p.removeAttribute('transform');p.style.opacity=1}else{p.style.opacity=y==null?0:1;if(y!=null)p.setAttribute('transform',`translate(${x-ex} ${y-ey})`)}})});
 $('#t .tw').forEach(w=>{const le=w.getTotalLength(),p=w.ownerSVGElement.querySelector('.tp'),m=p.querySelector('circle'),ex=+m.getAttribute('cx'),ey=+m.getAttribute('cy'),za=document.querySelector('#t .gr');w.style.strokeDasharray=le;
  l.push(z=>{const u=Math.max(0,Math.min(1,z/2300)),v=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,q=w.getPointAtLength(v*le);w.style.strokeDashoffset=le*(1-v);p.setAttribute('transform',`translate(${q.x-ex} ${q.y-ey})`);const A=x=>24.6+(x-20)/286*7.6;za.textContent=(u>=1?25.5:Math.max(25.5,Math.min(31.6,A(q.x)))).toFixed(1).replace('.',',')})});
 const zahlen=$('#t .zahl,#t .gr').filter(e=>/^\d{2}$/.test(e.textContent)).map(e=>[e,+e.textContent]);l.push(z=>zahlen.forEach(([e,v])=>{e.textContent=Math.round(v*(.6+.4*aus(Math.min(1,z/1100))))}));
 (function b(t){if(nr!==lauf)return;const z=t-t0;l.forEach(f=>f(Math.max(0,z)));if(z<2700)requestAnimationFrame(b)})(t0)}
addEventListener('click',e=>{const f=e.target.closest('[data-f]'),s=e.target.closest('[data-s]');if(f){farbe=f.dataset.f;zeige()}else if(s){seite=s.dataset.s;zeige()}else if(e.target.closest('#n,#t'))zeige()});zeige();
'''.replace('DATEN',json.dumps(d['D'],ensure_ascii=False).replace('</','<\\/')).replace('NAMEN',json.dumps(d['n'],ensure_ascii=False))
css=d['css']+'''
html{background:#0A0A0B;color-scheme:dark}body{background:#0A0A0B;max-width:430px;margin:0 auto;padding:10px 0 40px;-webkit-tap-highlight-color:transparent}
#t{position:relative;padding:6px 16px 0;min-height:720px}#t .sheet{position:relative;inset:auto;margin:0 -8px}
#t svg{max-width:100%}
.w{display:flex;gap:6px;overflow-x:auto;padding:4px 16px 8px;scrollbar-width:none}.w button{all:unset;flex:none;padding:9px 13px;border-radius:99px;background:#17171A;border:1px solid #26262A;color:#9B9BA3;font-size:13px;font-weight:500;cursor:pointer}.w button.an{background:#34343A;color:#F5F5F7;font-weight:600}.w button b{font-weight:700}
#n{display:block;margin:22px auto 0;all:unset;box-sizing:border-box;width:calc(100% - 32px);margin:22px 16px 0;text-align:center;padding:13px;border-radius:99px;background:#17171A;border:1px solid #2c2c31;font-weight:600;cursor:pointer}
.hi{color:#75757D;font-size:12px;text-align:center;margin-top:12px}
'''
open('linie-live.html','w',encoding='utf8').write('<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stride. Linie</title><meta name="claude:search" content="Bedienbarer Entwurf einer Gesundheits- und Trainings-App: Jeder Wert steht als Punkt auf einer Linie. Acht Seiten zum Umschalten, drei Farbwelten, der Punkt läuft beim Öffnen zu seinem Wert. Dunkel, auf Deutsch, alle Werte erfunden."><style>'+css+'</style></head><body><div class="w" id="f"></div><div class="w" id="s"></div><div id="t"></div><button id="n">Nochmal laufen lassen</button><p class="hi">Entwurf, alle Werte erfunden</p><script>'+js+'</script></body></html>')
