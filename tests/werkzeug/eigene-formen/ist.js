const U=require('../umbau/lib'),L=U.L,fs=require('fs');const ST=require('/home/user/Track./tests/werkzeug/stress/tafel.js');
const uhr=new Date(2026,11,10,22,30);
const auf=async()=>{const x=await U.auf(null,uhr,d=>{const q=ST.daten();Object.keys(q.T.kp).forEach(k=>{d.T.kp[k]=Object.assign({},q.T.kp[k],d.T.kp[k],{wr:q.T.kp[k].wr,sz:d.T.kp[k].sz||q.T.kp[k].sz})});d.T.runs.r99=q.T.runs.r99;});const p=x.page;
 await p.evaluate(({hr,hz,st})=>{const m=window.__post.filter(o=>o.art==='nacht'&&/^stress/.test(o.tag));m.slice(-2).forEach(o=>window.TrackHuelle.nacht({tag:o.tag,hr:hr.filter(q=>q[0]>=o.a&&q[0]<=o.b),hv:[],hz:hz.filter(q=>q[0]>=o.a&&q[0]<=o.b),st:st.filter(q=>q[0]>=o.a&&q[0]<=o.b)}));},{hr:ST.hr,hz:ST.hz,st:ST.st});await p.waitForTimeout(500);return x};
module.exports={auf,U,L};
if(require.main===module)(async()=>{
 const seite=async(n,sub)=>{const x=await auf(),p=x.page;await L.bereich(p,n);if(sub)await p.click('#v-'+n+' .subtabs [data-v="'+sub+'"]');await p.waitForTimeout(500);await U.lang(p,__dirname+'/ist-'+n+(sub?'-'+sub:'')+'.png');const s=await p.evaluate(()=>[...document.querySelectorAll('.view:not([hidden]) .subtabs button')].map(b=>b.dataset.v));console.log(n,sub||'',x.fehler.length,s.join());await x.browser.close()};
 const blatt=async(n,sel,sub)=>{const x=await auf(),p=x.page;if(sub){await L.bereich(p,sub[0]);await p.click('#v-'+sub[0]+' .subtabs [data-v="'+sub[1]+'"]');await p.waitForTimeout(300)}await p.setViewportSize({width:390,height:1700});await p.waitForTimeout(200);const ok=await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();return !!e},sel);await p.waitForTimeout(900);await p.screenshot({path:__dirname+'/ist-b-'+n+'.png'});console.log('Blatt',n,ok,x.fehler.length);await x.browser.close()};
 const w=process.argv[2];
 if(w==='1')await Promise.all([seite('heute'),seite('gewicht'),seite('gewicht','nacht')]);
 if(w==='2')await Promise.all([seite('gewicht','alter'),seite('gewicht','belastung'),seite('training','cardio')]);
 if(w==='3')await Promise.all([blatt('stress','[data-h="stress"]'),blatt('erholung','#v-heute [data-h="erh"], #v-heute [data-h="erholung"]')]);
})();
