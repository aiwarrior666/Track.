/* Beispieltag mit Stress, Nacht und Verlauf, alles erfunden */
process.env.TZ='Europe/Berlin';
const R=require('path').resolve(__dirname,'../../..')+'/';const L=require(R+'lib'),B=require(R+'beispiel');
const huelle=()=>{window.__post=[];window.webkit={messageHandlers:{track:{postMessage:o=>window.__post.push(o)}}}};
/* Beispieltag mit Stress, Nacht, Läufen, 30 Tagen Verlauf */
const m0=new Date(2026,11,10).getTime(),M=6e4;let z=7;const zu=()=>(z=(z*16807)%2147483647)/2147483647;
const basis=h=>h<7?.0:h<9?.25+(h-7)*.1:h<12?.5:h<14?.42:h<18?.5:h<22?.4:.2;
function daten(){const d=JSON.parse(JSON.stringify(B.daten));for(let i=1;i<=30;i++){const t=new Date(2026,11,10-i,12).toLocaleDateString('sv'),x=d.T.kp[t]=Object.assign({},d.T.kp[t]);Object.assign(x,{sv:4,bv:2,s0:new Date(2026,11,10-i).getTime(),sz:[30,40,5,70,0],sm:[600,600,100],sx:Array.from({length:96},(_,q)=>Math.round(100*(basis(q/4)+.12*Math.sin(q*1.3+i)+.05*Math.sin(i*2.1))))})}
 d.E=Object.assign({},d.E,{geb:'2000-01-15',sex:'m',mga:0,mgb:0});return d}
async function auf(url,uhr,aend,opt={}){const d=daten();if(aend)aend(d);const x=await L.oeffnen(Object.assign({url:url?'file://'+url:undefined,uhr:uhr||new Date(2026,11,10,14,55),skript:huelle,daten:d,schaerfe:2,echt:true},opt));
 await x.page.evaluate(N=>{window.TrackHuelle.info({app:'4.5',health:'an'});Object.keys(N).forEach(k=>window.TrackHuelle.nacht(N[k]))},B.naechte);await x.page.waitForTimeout(400);return x}
/* ganze Seite: Fenster so hoch wie der Inhalt */
async function lang(p,pfad,view){await p.evaluate(()=>{const t=document.querySelector('.tabs');if(t)t.style.display='none'});const h=await p.evaluate(()=>{const s=document.querySelector('#scroll')||document.scrollingElement;return Math.ceil(s.scrollHeight+ (s.getBoundingClientRect?s.getBoundingClientRect().top:0))});const c=await p.context().newCDPSession(p);await c.send('Emulation.setDeviceMetricsOverride',{width:390,height:Math.min(5200,h+20),deviceScaleFactor:2,mobile:false});await p.waitForTimeout(700);await p.screenshot({path:pfad});return h}
module.exports={L,B,auf,lang,daten,TK:B.TK};
