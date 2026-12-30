VK('zeile');STK();
if(!document.querySelector('#v-heute').hidden){const t=document.querySelector('#v-heute .tr'),k=[...t.querySelectorAll('.tr-k')].map(e=>({n:e.querySelector('.tr-n').textContent,s:e.querySelector('.tr-s').textContent,z:e.querySelector('b').textContent,g:e.querySelector('svg').outerHTML,st:(e.querySelector('.kp').getAttribute('style')||'')+';'+(e.getAttribute('style')||'')})),r=document.querySelector('#v-heute .rt');
const h=document.createElement('div');h.className='card held';h.innerHTML=`<span class="o"><span class="z"><i>${k[0].n}</i><b>${k[0].z}</b></span><span style="${k[0].st}">${k[0].g}</span></span><span class="u"><span><b>${r.querySelector('b').textContent}</b><small>${r.querySelector('small').textContent}</small></span>${r.querySelector('.rt-go').outerHTML}</span>`;
const z=document.createElement('div');z.className='zwei';z.innerHTML=k.slice(1).map(q=>`<span class="card"><i>${q.n}</i><span class="q"><b>${q.z}</b><span style="${q.st}">${q.g}</span></span><small>${q.s}</small></span>`).join('');t.replaceWith(h);r.replaceWith(z)}

/* Vitalwerte in einem Kasten mit Linien, drei Formen; Werte erfunden. p = Lage auf der Linie (25 bis 75 ist normal), l = die sieben Nächte davor */
const W={gut:[['HRV','78','ms',38,'herz',[46,58,33,52,61,44,55]],['Ruhepuls','49','/min',31,'herz',[42,36,55,48,38,52,44]],['Schlaf','7:10','Std',54,'schlaf',[40,62,50,34,58,47,66]],['Atmung','14,1','/min',56,'atmung',[48,52,60,45,57,50,54]],['SpO₂','96,5','%',52,'atmung',[58,44,49,63,51,47,56]],['Temperatur','+0,1','°C',58,'koerper',[46,52,41,55,60,49,53]]],
 krank:[['HRV','52','ms',9,'herz',[46,58,33,52,61,44,30]],['Ruhepuls','58','/min',84,'herz',[42,36,55,48,38,52,66]],['Schlaf','6:20','Std',30,'schlaf',[40,62,50,34,58,47,66]],['Atmung','16,4','/min',93,'atmung',[48,52,60,45,57,50,62]],['SpO₂','95,8','%',36,'atmung',[58,44,49,63,51,47,56]],['Temperatur','+0,7','°C',88,'koerper',[46,52,41,55,60,49,64]]]};
const aus=q=>q[3]<25||q[3]>75, zahl=q=>`<b>${q[1]}<small>${q[2]}</small></b>`;
const lin=(q,art)=>{const s=`--p:${q[3]}%;--c:var(--pf-${q[4]})`;
 if(art==='punkt')return`<u class="l1" style="${s}"><i></i><em></em></u>`;
 if(art==='kapsel')return`<u class="l2" style="${s}"><i></i><em></em></u>`;
 return`<u class="l3" style="${s}"><i></i><em></em></u>`};
const kasten=(f,t)=>{const l=W[t],n=l.filter(aus).length,k=`<span class="vk-k"><b>Vitalwerte</b><span class="${n?'rot':''}">${n?n+' auffällig':'alle normal'}</span></span>`;
 if(f==='A')return`<div class="card nv nv-a">${k}<span class="g3">${l.map(q=>`<span class="${aus(q)?'aus':''}">${zahl(q)}${lin(q,'punkt')}<i class="n">${q[0]}</i></span>`).join('')}</span></div>`;
 if(f==='B')return`<div class="card nv nv-b">${k}<span class="g2">${l.map(q=>`<span class="${aus(q)?'aus':''}"><i class="n">${q[0]}</i>${zahl(q)}${lin(q,'kapsel')}</span>`).join('')}</span></div>`;
 return`<div class="card nv nv-c">${k}<span class="g3">${l.map(q=>`<span class="${aus(q)?'aus':''}">${zahl(q)}${lin(q,'spur')}<i class="n">${q[0]}</i></span>`).join('')}</span></div>`};
window.NVK=(f,t)=>{const v=document.querySelector('#v-heute .vk');if(!v)return;v.outerHTML=kasten(f,t)};window.NVkasten=kasten;
NVK('C','krank');
