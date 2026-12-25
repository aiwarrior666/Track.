// 52 Wochen mit Ausfällen, Überspringen, Verschieben, Neulegen, Krankheit: hält jede Regel, auch über die Wochengrenze und nach jedem Eingriff?
const {K,pruef,abs,laufe,GE,z,wahl}=(()=>{const l=console.log;console.log=()=>{};const m=require('./pruefen');console.log=l;return m})();
let bruch={},wo=0,neu=0,ver=0,krank=0,lang=0,laeufeN=0,t0=Date.now(),kmA=0,kmE=0,nP=0,abgl=0;const merk=(f,x)=>f.forEach(q=>(bruch[q]=bruch[q]||[]).push(x));const MO='2026-12-28';
for(let p=0;p<+(process.argv[3]||60);p++){const e=wahl(GE.slice(1)),zi=wahl(['m','b','b','l']),lz=wahl(['fit','fit','5','10','hm']),tage=[0,0,0,0,0,0,0].map(()=>z()<.68?wahl([45,60,75,90]):0);if(tage.filter(Boolean).length<3)continue;nP++;
 const g={z:zi,lz,tage,mu:{},sch:[],e:'f',o:'s',gym:'mein'};if(lz!=='fit'&&z()<.5)g.dat=K.tpTag(MO,60+Math.floor(z()*250));const ein=e.map((q,i)=>({id:'e'+i,n:q[0],b:q[1],o:q[2],m:q[3],zu:K.tpTag(MO,-9-i),w:null}));g.n=K.tpMuster(g,ein).n;
 const c={g,l:laufe(Math.floor(z()*4),MO),vd:40,ein,ab:MO,nr:0,hz:{}};let vor=[],altS=null;kmA+=Math.max(0,...c.l.map(r=>r.m/1000));
 for(let i=0;i<52;i++){const mo=K.tpTag(MO,7*i);wo++;c.mk={f:wahl([1,1,1,1,0,-1])};c.fest=vor.filter(q=>q.d>=5||(q.t==='wk'&&q.d>=3)).map(q=>Object.assign({},q,{d:q.d-7,war:1,i:''}));if(altS)c.vorW={s:altS};const v30=c.l.filter(r=>r.d<mo&&r.d>=K.tpTag(mo,-30)&&r.s>=600).reduce((a,r)=>Math.max(a,r.m/1000),0);
  const w=K.tpWoche(c,mo);let s=w.s,gym={},lf=[],getan=[];w.s.forEach(q=>{if(q.a==='l'&&q.km&&q.t!=='wk'&&v30>=2.5){laeufeN++;if(q.km>v30*1.1+0.051)merk(['über 110 %'],[v30,q])}});
  const pr=(t)=>{const l=vor.map(q=>abs(MO,K.tpTag(mo,-7),q)).concat(getan.map(q=>abs(MO,mo,q)),s.filter(q=>!q.x&&!getan.some(y=>y.i===q.i)).map(q=>abs(MO,mo,q)));merk(pruef(l).map(f=>t+': '+f),{tage,zi,lz,dat:g.dat,mo,l:l.map(q=>q.t%7+(q.s.n||q.s.t)).join(' ')})};pr('Woche');
  const kr=z()<.04;if(kr){krank++;c.kr=K.tpTag(mo,Math.floor(z()*7))}
  for(let d=0;d<7&&!kr;d++){const tk=K.tpTag(mo,d);for(const q of s.filter(q=>q.d===d&&!q.x&&!getan.some(y=>y.i===q.i))){const u=z();
     if(u<.78){getan.push(Object.assign({},q,{d}));if(q.a==='g'){(gym[tk]=gym[tk]||[]).push(q.p);const y=ein.find(y=>y.id===q.p);y.zu=tk;y.w=d}else{const r={d:tk,m:(q.km||q.m/6)*1000*(.9+z()*.1),s:q.m*60,a:q.t==='te'?'wk':q.t,iv:q.iv?Array.from({length:q.iv[0]},()=>[q.iv[1]*3.5,q.iv[1]]):null};lf.push(r);c.l.push(r);if(q.iv&&w.b!==6)c.hz[q.t]=q.iv}}
     else if(u<.86){q.x=1}
     else if(u<.94){ver++;const rest=s.filter(y=>y!==q&&!y.x&&!getan.some(x=>x.i===y.i)),fest=getan.map(y=>Object.assign({},y)).concat(vor.filter(y=>y.d>=5||(y.t==='wk'&&y.d>=3)).map(y=>Object.assign({},y,{d:y.d-7})));const t=K.tpTage(q,rest,fest,g.dat&&K.tpDiff(mo,g.dat)>=7&&K.tpDiff(mo,g.dat)<10?[{a:'l',t:'wk',h:1,m:0,d:K.tpDiff(mo,g.dat)-7}]:[],tage,Math.min(6,d+1)).filter(x=>x.ok&&x.d>d&&tage[x.d]>0);if(t.length){q.d=wahl(t).d;pr('verschoben')}else q.x=1}}
   if(z()<.12&&d<6){const morgen=K.tpTag(mo,d+1),ab=K.tpAbgleich({s},mo,gym,c.l,morgen);const da=ab.l.filter(q=>q.z==='da').length;abgl++;if(da!==getan.length)merk(['Abgleich zählt '+da+' statt '+getan.length],[s.map(q=>q.d+(q.p||q.t)+(q.x?'x':'')),getan.map(q=>q.d+(q.p||q.t)),gym,lf.map(r=>r.d+r.a)]);
     const r=K.tpRest(c,{s},ab,vor,mo,morgen);neu++;const weg=new Set(r.weg.map(q=>q.i));s=s.filter(q=>getan.some(y=>y.i===q.i)||q.x).concat(r.s);pr('neu gelegt')}}
  c.l.sort((a,b)=>a.d<b.d?-1:1);c.nr+=getan.filter(q=>q.iv).length;altS=getan.length?getan:altS;vor=getan;}
 kmE+=Math.max(0,...c.l.slice(-20).map(r=>r.m/1000))}
console.log(nP+' Leute, '+wo+' Wochen, '+laeufeN+' Läufe, '+ver+' verschoben, '+neu+' neu gelegt, '+krank+' krank, '+((Date.now()-t0)/1000).toFixed(1)+' s; längster Lauf im Schnitt '+(kmA/nP).toFixed(1)+' → '+(kmE/nP).toFixed(1)+' km');
Object.keys(bruch).forEach(k=>console.log('BRUCH',k,bruch[k].length,JSON.stringify(bruch[k][0]).slice(0,600)));if(!Object.keys(bruch).length)console.log('alle Regeln gehalten');
