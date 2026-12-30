VK('zeile');STK();
if(!document.querySelector('#v-heute').hidden){const t=document.querySelector('#v-heute .tr'),k=[...t.querySelectorAll('.tr-k')].map(e=>({n:e.querySelector('.tr-n').textContent,s:e.querySelector('.tr-s').textContent,z:e.querySelector('b').textContent,g:e.querySelector('svg').outerHTML,st:(e.querySelector('.kp').getAttribute('style')||'')+';'+(e.getAttribute('style')||'')})),r=document.querySelector('#v-heute .rt');
const h=document.createElement('div');h.className='card held';h.innerHTML=`<span class="o"><span class="z"><i>${k[0].n}</i><b>${k[0].z}</b></span><span style="${k[0].st}">${k[0].g}</span></span><span class="u"><span><b>${r.querySelector('b').textContent}</b><small>${r.querySelector('small').textContent}</small></span>${r.querySelector('.rt-go').outerHTML}</span>`;
const z=document.createElement('div');z.className='zwei';z.innerHTML=k.slice(1).map(q=>`<span class="card"><i>${q.n}</i><span class="q"><b>${q.z}</b><span style="${q.st}">${q.g}</span></span><small>${q.s}</small></span>`).join('');t.replaceWith(h);r.replaceWith(z)}

/* Zweite Runde „noch moderner“. Werte erfunden. p = Lage (25 bis 75 ist normal) */
const W={gut:[['HRV','78','ms',38,'herz',3],['Ruhepuls','49','/min',31,'herz',5],['Schlaf','7:10','Std',54,'schlaf',9],['Atmung','14,1','/min',56,'atmung',12],['SpO₂','96,5','%',52,'atmung',17],['Temperatur','+0,1','°C',58,'koerper',23]],
 krank:[['HRV','52','ms',6,'herz',3],['Ruhepuls','58','/min',87,'herz',5],['Schlaf','6:20','Std',33,'schlaf',9],['Atmung','16,4','/min',94,'atmung',12],['SpO₂','95,8','%',38,'atmung',17],['Temperatur','+0,7','°C',91,'koerper',23]]};
const aus=q=>q[3]<25||q[3]>75, zahl=q=>`<b>${q[1]}<small>${q[2]}</small></b>`;
/* Welle: wie oft lag der Wert in den letzten 60 Nächten wo? Je Strich ein Stück der Skala, Höhe = Häufigkeit; heute weiß */
const welle=(q,n=25,H=26)=>{const w=100,d=w/(n-1),i0=Math.round(q[3]/100*(n-1));let s='';for(let i=0;i<n;i++){const x=i/(n-1)*100,z=(x-50)/17,h0=Math.exp(-z*z/2),r=.78+.44*((Math.sin(i*12.9+q[5]*78.2)*43758.5%1+1)%1),h=Math.max(2,Math.min(1,h0*r)*(H-6)),t=i===i0;s+=`<line x1="${(i*d).toFixed(2)}" x2="${(i*d).toFixed(2)}" y1="${((H-(t?H-2:h))/2).toFixed(1)}" y2="${((H+(t?H-2:h))/2).toFixed(1)}" class="${t?'t':x>=25&&x<=75?'n':'r'}"/>`}return`<svg class="wl" viewBox="-1.500 0 103 ${H}" preserveAspectRatio="none" style="--c:var(--pf-${q[4]})" aria-hidden="true">${s}</svg>`};
const lin=q=>`<u class="fl" style="--p:${q[3]}%;--c:var(--pf-${q[4]})"><i></i><em></em></u>`;
const schiene=q=>`<u class="sch" style="--p:${q[3]}%;--c:var(--pf-${q[4]})"><i></i><em></em></u>`;
const kasten=(f,t)=>{const l=W[t],n=l.filter(aus).length,k=`<span class="vk-k"><b>Vitalwerte</b><span class="${n?'rot':''}">${n?n+' auffällig':'alle normal'}</span></span>`,z=(q,i)=>`<span class="${aus(q)?'aus':''}">${i}</span>`;
 if(f==='A')return`<div class="card nv nv-w">${k}<span class="g3">${l.map(q=>z(q,`<i class="n">${q[0]}</i>${zahl(q)}${welle(q)}`)).join('')}</span></div>`;
 if(f==='B')return`<div class="card nv nv-f">${k}<span class="gf">${l.map(q=>z(q,`<i class="n">${q[0]}</i>${zahl(q)}${lin(q)}`)).join('')}</span></div>`;
 return`<div class="card nv nv-s">${k}<span class="g2">${l.map(q=>z(q,`<i class="n">${q[0]}</i>${zahl(q)}${schiene(q)}`)).join('')}</span></div>`};
window.NVK=(f,t)=>{const v=document.querySelector('#v-heute .vk');if(v)v.outerHTML=kasten(f,t)};
NVK('B','krank');
