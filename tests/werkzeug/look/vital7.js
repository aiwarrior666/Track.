/* Fünfte Runde „zu unsauber oder verspielt“: nur scharfe Linien, kein Schein, keine Trennlinien. Werte erfunden */
const F={gut:[['HRV','78','ms',38,'herz'],['Ruhepuls','49','/min',31,'herz'],['Schlaf','7:10','Std',54,'schlaf'],['Atmung','14,1','/min',57,'atmung'],['SpO₂','96,5','%',48,'atmung'],['Temperatur','+0,1','°C',60,'koerper']],
 krank:[['HRV','52','ms',7,'herz'],['Ruhepuls','58','/min',88,'herz'],['Schlaf','6:20','Std',33,'schlaf'],['Atmung','16,4','/min',93,'atmung'],['SpO₂','95,8','%',40,'atmung'],['Temperatur','+0,7','°C',90,'koerper']]};
const aus=q=>q[3]<25||q[3]>75, zahl=q=>`<b>${q[1]}<small>${q[2]}</small></b>`;
/* 2: Die ganze Linie ist der normale Bereich (12 bis 88 der Breite); nur wenn der Wert draußen liegt, führt ein graues Stück zu ihm hin */
const linie=(q,f)=>{const c=`--c:var(--pf-${q[4]})`;if(f!=='B')return`<u style="--p:${q[3]}%;${c}"><i></i><em></em></u>`;
 const a=aus(q),lo=q[3]<25,p=a?(lo?4.5:95.5):(q[3]-25)*2*.91+4.5;return`<u style="--p:${p}%;--a:${a&&lo?22:0}%;--e:${a&&!lo?22:0}%;${c}"><i></i><em></em></u>`};
const kasten=(f,t)=>{const l=F[t],n=l.filter(aus).length;return`<div class="card nv s6 s7-${f}"><span class="vk-k"><b>Vitalwerte</b><span class="${n?'rot':''}">${n?n+' auffällig':'alle normal'}</span></span><span class="g3">${l.map(q=>`<span class="${aus(q)?'aus':''}"><i class="n">${q[0]}</i>${zahl(q)}${linie(q,f)}</span>`).join('')}</span></div>`};
window.NVK=(f,t)=>{const v=document.querySelector('#v-heute .vk');if(v)v.outerHTML=kasten(f,t)};
