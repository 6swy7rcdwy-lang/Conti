#!/usr/bin/env node
/* Test di regressione di Conti.
   Uso:  node tests/run.js            -> tutte le prove
         node tests/run.js causali csv -> solo alcune
   Facoltativo: CONTI_PDF_DIR=/cartella/con/pdf node tests/run.js pdf
   (prova gli estratti conto veri: restano sul tuo computer, non vanno mai nel repository).
   Le prove usano solo dati inventati e un finto Supabase: non toccano mai il server vero. */
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..');
const ALL=['sorgenti','causali','segno','scenari','csv','banche','xls','ricorrenti','trasferte','movimenti','sicurezza','sync','widget','velocita','resoconto','layout'];
const want=process.argv.slice(2);const list=want.length?want:ALL.concat(process.env.CONTI_PDF_DIR?['pdf']:[]);

function prepare(){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'conti-test-'));
  const skip=new Set(['.git','tests','node_modules','.github']);
  const cp=(a,b)=>{for(const f of fs.readdirSync(a)){if(skip.has(f)&&a===ROOT)continue;const s=path.join(a,f),d=path.join(b,f);if(fs.statSync(s).isDirectory()){fs.mkdirSync(d);cp(s,d)}else fs.copyFileSync(s,d)}};cp(ROOT,dir);
  const p=path.join(dir,'app.js');let s=fs.readFileSync(p,'utf8');const mark='window.syncNow=syncNow;';
  if(s.split(mark).length!==2)throw new Error('punto di aggancio per i test non trovato in app.js');
  // aggancio per i test: dà accesso alle funzioni interne solo nella copia di prova
  s=s.replace(mark,mark+'window.T_={ev:(code)=>eval(code),g:()=>({S,mode}),ms:m=>monthStats(m)};');fs.writeFileSync(p,s);return dir}
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.mjs':'text/javascript'};
function serve(dir){return new Promise(r=>{const srv=http.createServer((q,res)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';const p=path.join(dir,path.normalize(f));
  if(!p.startsWith(dir)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(p).pipe(res)});
  srv.listen(0,'127.0.0.1',()=>r(srv))})}

(async()=>{const dir=prepare();const srv=await serve(dir);const URL_=`http://127.0.0.1:${srv.address().port}/index.html`;
  const browser=await chromium.launch();let fails=0,oks=0;const t0=Date.now();
  for(const name of list){const file=path.join(__dirname,'suites',name+'.js');if(!fs.existsSync(file)){console.log(`\n✗ prova sconosciuta: ${name}`);fails++;continue}
    console.log(`\n— ${name}`);const errs=[];const ctxs=[];
    const ctx={url:URL_,dati:path.join(__dirname,'dati'),
      async page(opt={},init){const c=await browser.newContext({viewport:{width:390,height:844},...opt});ctxs.push(c);if(init)await init(c);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));return p},
      ok(c,msg){if(c){oks++;if(process.env.VERBOSE)console.log('  ✓ '+msg)}else{fails++;console.log('  ✗ '+msg)}},
      eq(a,b,msg){const A=JSON.stringify(a),B=JSON.stringify(b);this.ok(A===B,msg+(A===B?'':`\n      atteso:   ${B}\n      ottenuto: ${A}`))}};
    try{await require(file)(ctx)}catch(e){fails++;console.log('  ✗ la prova si è interrotta: '+(e.stack||e).toString().split('\n').slice(0,3).join(' | '))}
    ctx.ok(errs.length===0,'nessun errore JavaScript nella pagina'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
    for(const c of ctxs)await c.close().catch(()=>{})}
  await browser.close();srv.close();fs.rmSync(dir,{recursive:true,force:true});
  console.log(`\n${fails?'✗':'✓'} ${oks} controlli superati, ${fails} falliti (${((Date.now()-t0)/1000).toFixed(0)} s)`);process.exit(fails?1:0)})();
