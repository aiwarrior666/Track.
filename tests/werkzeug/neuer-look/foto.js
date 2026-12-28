// node foto.js <a|b|c> [lang] [schaerfe]
const {chromium}=require('playwright');(async()=>{const [f,art='kurz',s='2']=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900},deviceScaleFactor:+s});p.on('pageerror',e=>console.log('FEHLER',e.message));
await p.goto('file://'+__dirname+'/'+f+'.html#'+art);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);const n=['start','schlaf','training'];const e=await p.$$('.s');for(let i=0;i<e.length;i++)await e[i].screenshot({path:__dirname+'/b/'+f+'-'+art+'-'+n[i]+'.png'});
await p.screenshot({path:__dirname+'/b/'+f+'-'+art+'.png',fullPage:true});await b.close()})();
