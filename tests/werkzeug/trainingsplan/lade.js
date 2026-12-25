// lädt den Kern mit den echten Helfern der App
const fs=require('fs');process.env.TZ='Europe/Berlin';const H=fs.readFileSync(process.env.APP||'/home/user/Track./index.html','utf8').split('\n');
const nimm=re=>{const z=H.find(l=>re.test(l));if(!z)throw new Error('fehlt '+re);return z};
const vor=[/^const pad =/,/^const keyOf =/,/^const parseKey =/,/^const (addDays|clamp) =/].map(nimm);
module.exports=(datei)=>{const kern=fs.readFileSync(datei||__dirname+'/kern.js','utf8');const extra=['clamp','addDays'].map(n=>nimm(new RegExp('(const|function) '+n+'\\b')));
 const namen=[...kern.matchAll(/^(?:const|function|let) (?:\[)?((?:tp|TP)[A-Za-z_0-9]*)/gm)].map(m=>m[1]).concat([...kern.matchAll(/, (tp[A-Za-z]+) = \(/g)].map(m=>m[1]),[...kern.matchAll(/, (tp[A-Za-z]+) = [a-z]+ =>/g)].map(m=>m[1]));
 const code=[...new Set([...vor.slice(0,3),...extra,nimm(/^const vdot =/),'const kg = v => (Math.round(v*10)/10).toFixed(1).replace(".",",");'])].join('\n')+'\n'+kern+'\nreturn{keyOf,parseKey,addDays,clamp,vdot,'+[...new Set(namen)].join(',')+'}';return new Function(code)()};
