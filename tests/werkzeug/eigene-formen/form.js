/* Entwurf: drei Formensprachen. Alle Werte erfunden. */
const INK='#F5F5F7',MU='#9B9BA3',MID='#75757D',AUS='#37373D',SIG=['#3B82F6','#6366F1','#8B5CF6'],GLUT=['#FFC08A','#FF9A62','#FF6A45'];
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{const x=hx(a),y=hx(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*Math.max(0,Math.min(1,t))).toString(16).padStart(2,'0')).join('')};
const lauf=(l,t)=>{t=Math.max(0,Math.min(1,t))*(l.length-1);const i=Math.min(l.length-2,Math.floor(t));return mix(l[i],l[i+1],t-i)};
let sd=5;const zu=()=>(sd=(sd*16807)%2147483647)/2147483647;
const svg=(w,h,i,x='')=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible" ${x}>${i}</svg>`;
const st=(x,y1,y2,c,b=2)=>`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y1.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${b}" stroke-linecap="round"/>`;
const pk=(x,y,r,c,o=1)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" opacity="${o}"/>`;
const tx=(x,y,t,a='start',c=MID,s=11)=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" style="font:400 ${s}px 'Track Mono',monospace">${t}</text>`;
/* ---- Daten ---- */
const NACHT=[['w',4],['k',14],['t',30],['k',26],['r',14],['w',2],['k',38],['t',26],['k',30],['r',26],['k',40],['t',16],['k',34],['r',34],['w',6],['k',38],['r',28],['k',22],['r',6],['w',10]];
const ph=[];NACHT.forEach(([p,m])=>{for(let i=0;i<m;i++)ph.push(p)});const TIEFE={w:0,r:1,k:2,t:3};
const stress=[];for(let i=0;i<96;i++){const h=i/4;let v=h<6.6?9+3*Math.sin(h*1.7)+zu()*3:h<7.5?30:h<8.2?42:h<11?27+7*Math.sin(h*3)+zu()*6:h<11.9?74+zu()*16:h<13?40-(h-11.9)*14:h<15?22+zu()*5:h<16?null:h<17.5?28+zu()*6:h<18.4?'t':h<19.6?80-(h-18.4)*38:h<22.5?24+4*Math.sin(h*4)+zu()*4:undefined;stress.push(v)}
/* ---- A Linie ---- */
const Aline=(v,{w=326,z=[0,0],t=null,h=22,c=null,r=5}={})=>{const X=p=>4+(w-8)*p/100,y=h/2;let i=`<line x1="0" x2="${w}" y1="${y}" y2="${y}" stroke="${AUS}" stroke-width="1.5" stroke-linecap="round"/>`;i+=`<line x1="${X(z[0])}" x2="${X(z[1])}" y1="${y}" y2="${y}" stroke="#7B7B84" stroke-width="3" stroke-linecap="round"/>`;
 if(c&&t!=null)i+=`<defs><linearGradient id="a${v}${w}" gradientUnits="userSpaceOnUse" x1="${X(t)}" x2="${X(v)}" y1="0" y2="0"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[c.length-1]}"/></linearGradient></defs><line x1="${X(t)}" x2="${X(v)}" y1="${y}" y2="${y+.01}" stroke="url(#a${v}${w})" stroke-width="3" stroke-linecap="round"/>`;
 return svg(w,h,i+pk(X(v),y,r+6,c?c[c.length-1]:INK,.16)+pk(X(v),y,r,INK))};
const glatt=p=>{let d='M'+p[0].map(v=>v.toFixed(1)).join();for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,e]=p[i],m=(a+c)/2;d+=`C${m.toFixed(1)},${b.toFixed(1)} ${m.toFixed(1)},${e.toFixed(1)} ${c.toFixed(1)},${e.toFixed(1)}`}return d};
/* ---- B Takt ---- */
const Btakt=(v,{w=326,n=66,h=40,l=SIG,z=null,si=6.5,min=8}={})=>{let i='';const k=Math.round(v/100*(n-1));for(let q=0;q<n;q++){const x=1+q*(w-2)/(n-1),p=q/(n-1)*100,g=v<=1?0:Math.exp(-Math.pow((q-k)/(n/100*si),2)),hh=min+(h-min)*g;let c=q<=k?lauf(l,p/Math.max(v,1)):AUS;if(q>k)c=mix(AUS,l[l.length-1],g*.55);i+=st(x,h-hh+1,h-1,q===k?'#fff':c,q===k?2.6:2)}
 if(z)i+=`<line x1="${1+z[0]/100*(w-2)}" x2="${1+z[1]/100*(w-2)}" y1="${h+7}" y2="${h+7}" stroke="#8E8E97" stroke-width="2" stroke-linecap="round"/>`;return svg(w,h+(z?9:0),i)};
/* ---- C Punkte ---- */
const Cfeld=(v,{w=326,re=4,sp=25,l=SIG,r=3.1,z=null}={})=>{let i='';const dx=(w-2*r)/(sp-1),dy=dx*.92;for(let s=0;s<sp;s++)for(let q=0;q<re;q++){const n=s*re+(re-1-q)+1,an=n<=v,x=r+s*dx,y=r+q*dy,p=s/(sp-1),neu=an&&n>v-re;const zz=z&&n>z[0]&&n<=z[1];if(an)i+=(neu?pk(x,y,r+3,l[l.length-1],.25):'')+pk(x,y,r,neu?'#fff':lauf(l,p/Math.max(v/100,.05)));else i+=zz?`<circle cx="${x}" cy="${y}" r="${r-.7}" fill="none" stroke="#8E8E97" stroke-width="1.2"/>`:pk(x,y,r*.62,'#4A4A52')}return svg(w,2*r+dy*(re-1),i)};
module.exports={INK,MU,MID,AUS,SIG,GLUT,mix,lauf,svg,st,pk,tx,NACHT,ph,TIEFE,stress,Aline,glatt,Btakt,Cfeld,zu};
