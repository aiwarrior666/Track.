/* gemeinsamer Teil: Werte erfunden, je Fassung eine Zeichnung */
const W7={erholung:[88,71,74,52,66,61,82],schlaf:[70,72,58,81,93,92,54],belastung:[48,12,8,10,62,55,46]},WORT={schlaf:'mittel',belastung:'trainiert'};
const ST=v=>v>=90?3:v>=60?2:v>=30?1:0,FA=(k,v)=>k==='belastung'?'#0A84FF':ST(v)===3?'url(#sg)':['#FF453A','#FFD60A','#30D158'][ST(v)],FS=(k,v)=>k==='belastung'?'#0A84FF':ST(v)===3?'#6366F1':['#FF453A','#FFD60A','#30D158'][ST(v)];
const DEF='<defs><linearGradient id="sg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3B82F6"/><stop offset=".5" stop-color="#6366F1"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient></defs>';
const setz=(form,opt)=>document.querySelectorAll('#v-heute .tr .tr-k').forEach(b=>{const k=b.dataset.v,w=W7[k],v=w[6];b.querySelector('.kp b').textContent=v;const s=b.querySelector('.tr-s');if(s&&WORT[k])s.textContent=WORT[k];if(s)s.classList.remove('sig-t');const g=b.querySelector('.kp svg');if(form)g.outerHTML=form(k,w,v,!!b.closest('.tr-h'),b)});
const P=(cx,cy,r,a)=>[cx+r*Math.sin(a),cy-r*Math.cos(a)],pf=(cx,cy,r0,r1,a0,a1,rd)=>{const p=P(cx,cy,r1,a0),q=P(cx,cy,r1,a1),s=P(cx,cy,r0,a1),t=P(cx,cy,r0,a0),f=x=>x.map(z=>z.toFixed(2)).join(' ');return 'M'+f(p)+'A'+r1+' '+r1+' 0 0 1 '+f(q)+'L'+f(s)+'A'+r0+' '+r0+' 0 0 0 '+f(t)+'Z'};
const glow=c=>'style="filter:drop-shadow(0 0 4px color-mix(in srgb,'+c+' 70%,transparent))"';
