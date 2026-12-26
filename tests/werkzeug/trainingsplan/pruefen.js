// Unabhängige Prüfung des Kerns: eigene Fassung der Regeln, alle Tage × Ziele, Vorschau über 8 Wochen, dann 52 Wochen mit Ausfällen, Tausch, Krankheit
const K=require('./lade')();const T='Mo Di Mi Do Fr Sa So'.split(' ');let seed=11;const z=()=>(seed=seed*16807%2147483647)/2147483647,wahl=l=>l[Math.floor(z()*l.length)];
const std=(a,b)=>(b-a)*24;                                         // gleicher Tag 0, nächster 24
/* Regeln aus PLAN-TRAINING.md, hier neu geschrieben: Liste von { tag absolut, art } */
function pruef(l){const f=[];l.forEach((a,i)=>l.forEach((b,j)=>{if(i===j)return;const d=b.t-a.t;if(d<0)return;
 if(a.bein===2&&b.hart&&std(a.t,b.t)<48)f.push('hart '+std(a.t,b.t)+' h nach Beinen');if(a.hart&&b.bein===2&&d===0)f.push('Beine am Tag des harten Laufs');
 if(a.hart&&b.hart&&d<2)f.push('zwei harte Läufe '+d);if(a.bein&&b.bein&&d<2&&(i<j||d))f.push('zweimal Beine '+d);if(a.bein===2&&b.lang&&d===0)f.push('lang am Beintag');if(a.art===b.art&&d===0)f.push('zweimal '+a.art);
 if(b.rennen&&(a.bein===2||a.hart||a.lang)&&d<3)f.push('zu nah vor dem Rennen');if(a.rennen&&!b.rennen&&(b.bein===2||b.hart)&&d<4)f.push('zu früh nach dem Rennen');}));const tage={};l.forEach(a=>{tage[Math.floor(a.t/7)]=(tage[Math.floor(a.t/7)]||new Set()).add(a.t)});Object.values(tage).forEach(s=>{if(s.size>6)f.push('kein freier Tag')});return f}
const abs=(ab,mo,s)=>({t:K.tpDiff(ab,mo)+s.d,art:s.a,bein:s.b||0,hart:!!s.h,lang:!!s.l,rennen:s.t==='wk',s});
/* Eine leere Woche ist ein Fehler. Einzige Ausnahme: die Woche direkt vor oder nach dem Rennen, wenn höchstens ein Tag 45 Minuten oder mehr hat, die Beine dort zu nah am Rennen lägen und der Plan es sagt (w.h);
   gefunden 26.12. mit neuen Zufallsplänen, am Stand v353 genauso */
let n=0,au=0,amRennen=0,bruch={},t0=Date.now(),lang=0,zeit=0,leer=0,maxms=0;const merk=(f,x)=>f.forEach(q=>{(bruch[q]=bruch[q]||[]).push(x)});
const GE=[[],[['A',0,1,75],['B',2,0,80],['C',0,1,85]],[['Ob',0,1,60],['Un',2,0,60],['Ob2',0,1,60],['Un2',2,0,60]],[['GK A',2,1,60],['GK B',2,1,60],['GK C',2,1,60]],[['Push',0,1,70],['Pull',0,1,70],['Legs',2,0,70],['Push2',0,1,70],['Pull2',0,1,70],['Legs2',1,0,60]]];
const laufe=(art,mo)=>{if(art===0)return[];const [km,ab,an]=art===1?[4.5,9,4]:art===2?[9,3,14]:[15,2,24],sj=art===3?300:360;return Array.from({length:an},(_,i)=>({d:K.tpTag(mo,-2-i*ab),m:km*1000*(i%3?.65:1),s:km*sj*(i%3?.65:1),a:i%4===1?'is':i%4===3?'tp':'z2',iv:i%4===1?[[800,180],[800,180],[800,180],[800,180]]:null})).reverse()};
const MO='2026-12-28';
const pruefWoche=(w,g,c,mo,vor)=>{w.s.forEach(s=>{if(!(s.m>0)||s.m>300||s.d<0||s.d>6||!Number.isInteger(s.d))merk(['Unsinn'],s);if(s.t!=='wk'&&s.m>g.tage[s.d]+1)merk(['mehr Minuten als der Tag'],[g,s]);if(s.km!=null&&!(s.km>0.5&&s.km<45))merk(['km Unsinn '],s);
  if(s.iv&&(!(s.iv[0]>=1)||Math.abs(s.iv[0]*s.iv[1]/60+(s.iv[0]-1)*s.iv[2]/60+(s.iv[3]||16)-s.m)>1))merk(['Intervall und Minuten'],s)});
 const je={};w.s.forEach(s=>je[s.d]=(je[s.d]||0)+s.m);Object.keys(je).forEach(d=>{if(w.s.some(s=>s.t==='wk'))return;if(je[d]>g.tage[d]+1)merk(['Tag voll'],[g.tage,w.s.filter(s=>s.d==d)])});
 const v=c.l.filter(r=>r.d<mo&&r.d>=K.tpTag(mo,-30)&&r.s>=600).reduce((a,r)=>Math.max(a,r.m/1000),0);w.s.forEach(s=>{if(s.a==='l'&&s.t!=='wk'&&s.km&&v>=2.5&&s.km>v*1.1+0.051)merk(['länger als 110 %'],[v,s,w.b])});};
for(let m=1;m<128;m+=+(process.env.SCHRITT||1))for(const zi of 'mbl')for(const min of [40,60,90]){const lz=wahl(['fit','fit','5','10','hm']),e=wahl(GE).slice(),tage=T.map((_,d)=>m>>d&1?Math.max(20,min+wahl([0,0,-15,30])):0),g={z:zi,lz,tage,mu:{beine:wahl([-1,0,1])},sch:wahl([[],[],['knie']]),e:'f',o:'s',gym:e.length?'mein':'neu'};
 if(!e.length||z()<.25){e.length=0;g.gym='neu';g.sp=wahl(['','gk','ou','te','ppl'])}
 if(z()<.3&&lz!=='fit')g.dat=K.tpTag(MO,20+Math.floor(z()*90));let ein=e.map((q,i)=>({id:'e'+i,n:q[0],b:q[1],o:q[2],m:q[3],zu:K.tpTag(MO,-2-i),w:null}));
 const t1=Date.now(),M=K.tpMuster(g,ein);g.n=M.n;if(M.au){au++;const N=M.neu.map(u=>u.n.replace(/ [ABC]$/,'')),z=x=>N.filter(q=>q===x).length,o=z('Oberkörper'),u=z('Unterkörper'),t=z('Torso'),x=z('Extremitäten'),d=z('Drücken'),h=z('Ziehen'),b=z('Beine');
  if(!(M.au==='gk'?z('Ganzkörper')===N.length&&N.length<=3:M.au==='ou'?o+u===N.length&&Math.abs(o-u)<=1&&o&&u:M.au==='te'?t+x===N.length&&Math.abs(t-x)<=1&&t&&x:d&&d===h&&b&&d+h+b+o===N.length&&o<=1))merk(['Aufteilung unvollständig'],[M.au,N]);if(zi==='b'&&M.n[1]<1&&K.tpMuster(Object.assign({},g,{sp:''}),[]).n[1]>=1)merk(['Aufteilung verdrängt alle Läufe'],g)}else if(g.sp&&M.neu.length&&!M.h.some(q=>/passt nicht in deine Woche/.test(q)))merk(['still anders aufgeteilt'],[g,M.h]);
 if(M.neu.length)ein=M.neu.map((u,i)=>({id:'n'+i,n:u.n,b:u.b,o:u.o,m:u.m,w:u.d}));const c={g,l:laufe(Math.floor(z()*4),MO),vd:42,ein,ab:MO};
 const W=K.tpVorschau(c,MO,8);maxms=Math.max(maxms,Date.now()-t1);n++;const alle=[];const c2={l:c.l.slice()};W.forEach((w,i)=>{pruefWoche(w,g,{l:c2.l},w.mo);
  /* Kilometer der Woche: höchstens 10 % und 3 km über der höchsten der vier davor, wenn er schon läuft */
  const su=k=>c2.l.filter(r=>r.d>=K.tpTag(w.mo,-7*k)&&r.d<K.tpTag(w.mo,-7*k+7)).reduce((a,r)=>a+r.m/1000,0),hoch=Math.max(su(1),su(2),su(3),su(4),w.st.lang30),jetzt=w.s.filter(s=>s.a==='l'&&s.t!=='wk').reduce((a,s)=>a+(s.km||0),0);if(hoch>4&&jetzt>hoch*1.1+Math.max(1,Math.min(3,4-hoch/10))+.3)merk(['Kilometer der Woche springen'],[hoch,jetzt,w.s]);const pr=K.tpPunkte(w.s,w.st,g).filter(q=>!q[0]);if(pr.length)merk(['Prüfpunkt rot (Woche '+(i+1)+'): '+pr[0][1]],[g,w.s]);
  w.s.forEach(s=>{alle.push(abs(MO,w.mo,s));if(s.a==='l')c2.l.push({d:K.tpTag(w.mo,s.d),m:(s.km||s.m*60/w.st.z2T)*1000,s:s.m*60,a:s.t})});if(!w.s.length){leer++;const rennen=[W[i-1],W[i+1]].some(x=>x&&x.s.some(q=>q.t==='wk'));if(rennen&&w.h.length&&g.tage.filter(m=>m>=45).length<=1)amRennen++;else merk(['leere Woche'],[g,w.mo,w.h])}});
 merk(pruef(alle),{tage,zi,lz,dat:g.dat,ein:e.map(q=>q[0]).join(),plan:W.map(w=>w.s.map(s=>T[s.d]+(s.n||s.t)).join(' '))});
 const p=W[0]&&K.tpPunkte(W[0].s,W[0].st,g).filter(q=>!q[0]);if(p&&p.length)merk(['Prüfpunkt rot: '+p[0][1]],W[0].s);}
console.log(n+' Pläne × 8 Wochen in '+((Date.now()-t0)/1000).toFixed(1)+' s, langsamster '+maxms+' ms, leere Wochen '+(leer-amRennen)+' (dazu am Rennen, angesagt: '+amRennen+'), selbst aufgeteilt '+au);
Object.keys(bruch).forEach(k=>console.log('BRUCH',k,bruch[k].length,JSON.stringify(bruch[k][0]).slice(0,700)));if(!Object.keys(bruch).length)console.log('keine Regel verletzt');
module.exports={K,pruef,abs,laufe,GE,z,wahl};
