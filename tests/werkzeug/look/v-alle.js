/* Bausteine für alle Fassungen: Vitalwerte in einem Kasten, aus den Kacheln der App gelesen */
window.VK=(form)=>{const w=[...document.querySelectorAll('#v-heute .gw-raster > .gwk:not(.vw-hk)')];if(!w.length)return;const N={Atemfrequenz:'Atmung',Temperatur:'Temperatur'};
 const l=w.map(e=>{const b=e.querySelector('b'),u=b.querySelector('small');return{n:e.querySelector('.nw-n').textContent,v:[...b.childNodes].filter(q=>q!==u).map(q=>q.textContent).join('').trim(),u:u?u.textContent:'',b:e.querySelector('.nw-b').outerHTML,s:(e.querySelector('.gw-s')||{}).textContent||'',c:e.className.match(/\b(aus|gut)\b/)?RegExp.$1:'',p:e.getAttribute('style')}});
 const ord=['HRV','Ruhepuls','Schlaf','Atemfrequenz','SpO₂','Temperatur'];l.sort((a,b)=>ord.indexOf(a.n)-ord.indexOf(b.n));
 const aus=l.filter(q=>q.c==='aus').length,k=document.createElement('div');k.className='card vk vk-'+form;
 const wort=aus?aus+' auffällig':'alle normal';
 if(form==='zahl')k.innerHTML=`<span class="vk-k"><b>Vitalwerte</b><span>${wort}</span></span><span class="vk-g">${l.map(q=>`<span class="vk-z ${q.c}"><b>${q.v}<small>${q.u}</small></b><i>${N[q.n]||q.n}</i></span>`).join('')}</span>`;
 if(form==='zeile')k.innerHTML=`<span class="vk-k"><b>Vitalwerte</b><span>${wort}</span></span>${l.map(q=>`<span class="vk-r ${q.c}" style="${q.p}"><i>${N[q.n]||q.n}</i>${q.b}<b>${q.v}<small>${q.u}</small></b></span>`).join('')}`;
 if(form==='paar')k.innerHTML=`<span class="vk-g">${l.map(q=>`<span class="vk-p ${q.c}" style="${q.p}"><i>${N[q.n]||q.n}</i><b>${q.v}<small>${q.u}</small></b>${q.b}</span>`).join('')}</span>`;
 const r=w[0].parentElement;r.parentElement.insertBefore(k,r);w.forEach(e=>e.remove());if(form!=='paar')k.closest('.blk').querySelector('h2').remove()};
window.STK=()=>{const c=document.querySelector('#v-heute .st-card');if(!c)return;c.closest('.blk').querySelector('h2').remove();const z=c.querySelector('.st-zt');const k=document.createElement('span');k.className='vk-k';k.innerHTML='<b>Stress</b>';k.appendChild(z);c.querySelector('.st-kl').prepend(k)};
/* Wochenziel in der Kachel Training: Felder wie bei der Alterungsrate */
window.WZ=()=>{const t=document.querySelector('#v-heute .hk-training');if(!t)return;const s=t.querySelector('.gw-s'),w=t.querySelector('.hk-woche');s.remove();const f=(n,an)=>'<u>'+Array.from({length:n},(_,i)=>i<an?'<em class="an"></em>':'<em></em>').join('')+'</u>';w.outerHTML='<span class="wz"><span><i>Ausdauer</i><b>95<small> von 150</small></b>'+f(15,9)+'</span><span><i>Kraft</i><b>60<small> von 40</small></b>'+f(15,15)+'</span></span>'};
