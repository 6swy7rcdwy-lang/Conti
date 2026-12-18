#!/usr/bin/env node
/* Prepara una nuova versione in un colpo solo:
   - data della versione in src/ (APPV), in index.html (etichetta in fondo alle Impostazioni) e in version.json;
   - nome della cache conti-vNN +1 in sw.js e nei ?v= di index.html;
   - app.js ricomposto da src/.
   Uso:  node tools/rilascio.js                      (data e ora di adesso, ora italiana)
         node tools/rilascio.js "18 dic 2026, 12:40" */
const fs=require('fs'),path=require('path');const ROOT=path.resolve(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),wr=(f,s)=>fs.writeFileSync(path.join(ROOT,f),s);
const MN=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return `${+p.day} ${MN[p.month-1]} ${p.year}, ${p.hour}:${p.minute}`};
const V=process.argv[2]||now();if(!/^\d{1,2} [a-z]{3} \d{4}, \d{2}:\d{2}$/.test(V))throw new Error('Data non valida: usa per esempio "18 dic 2026, 12:40"');
const srcF=fs.readdirSync(path.join(ROOT,'src')).filter(f=>/^\d\d-.*\.js$/.test(f)).map(f=>'src/'+f).find(f=>/const APPV='[^']*'/.test(rd(f)));
if(!srcF)throw new Error('APPV non trovato in src/');const old=rd(srcF).match(/const APPV='([^']*)'/)[1];
wr(srcF,rd(srcF).replace(/const APPV='[^']*'/,`const APPV='${V}'`));
wr('version.json',JSON.stringify({v:V}));
let ix=rd('index.html');const lab=/Versione dell'app: [^.<]*\./;if(!lab.test(ix))throw new Error("etichetta «Versione dell'app» non trovata in index.html");ix=ix.replace(lab,`Versione dell'app: ${V}.`);
const n=+rd('sw.js').match(/const C='conti-v(\d+)'/)[1],nn=n+1;ix=ix.split(`conti-v${n}`).join(`conti-v${nn}`);wr('index.html',ix);
wr('sw.js',rd('sw.js').replace(`const C='conti-v${n}'`,`const C='conti-v${nn}'`));
wr('app.js',require('./build.js')());
console.log(`Versione: ${old} → ${V}\nCache: conti-v${n} → conti-v${nn}\napp.js ricomposto da src/`);
