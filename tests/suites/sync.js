// Sincronizzazione cifrata tra dispositivi, PDF nell'account, chiave di recupero e password dimenticata.
// Usa un finto Supabase dentro il test: il server vero non viene mai contattato.
const fs=require('fs'),path=require('path');
module.exports=async t=>{
const DB={users:{},rows:{},files:{},log:[]};let n=0;
async function mock(route){const req=route.request();const u=new URL(req.url());const auth=req.headers()['authorization']||'';const raw=req.postDataBuffer();let body=null;try{body=raw&&req.headers()['content-type']!=='application/octet-stream'?JSON.parse(raw.toString()):null}catch(e){}
  const tok=t=>({access_token:'at:'+t.id,refresh_token:'rt:'+t.id,expires_in:3600,user:{id:t.id,email:t.email}});
  const J=(s,o)=>route.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:o==null?'':JSON.stringify(o)});
  if(req.method()==='OPTIONS')return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
  DB.log.push(req.method()+' '+u.pathname);
  if(u.pathname==='/auth/v1/signup'){if(DB.users[body.email])return J(422,{error_code:'user_already_exists'});const t={id:'u'+(++n),email:body.email,pw:body.password};DB.users[body.email]=t;return J(200,tok(t))}
  if(u.pathname==='/auth/v1/token'){if(u.searchParams.get('grant_type')==='password'){const t=DB.users[body.email];if(!t||t.pw!==body.password)return J(400,{error_code:'invalid_credentials'});return J(200,tok(t))}
    const t=Object.values(DB.users).find(x=>'rt:'+x.id===body.refresh_token);return t?J(200,tok(t)):J(400,{error_code:'refresh_token_not_found'})}
  if(u.pathname==='/auth/v1/recover'){DB.recover=(DB.recover||[]).concat([[body.email,u.searchParams.get('redirect_to')]]);return J(200,{})}
  if(u.pathname==='/auth/v1/logout')return J(204,null);
  const uid=auth.replace('Bearer at:','');const usr=Object.values(DB.users).find(x=>x.id===uid);if(!usr)return J(401,{message:'JWT'});
  if(u.pathname==='/auth/v1/user'){if(req.method()==='PUT'){usr.pw=body.password}return J(200,{id:usr.id,email:usr.email})}
  if(u.pathname==='/rest/v1/vault'){const row=DB.rows[uid];
    if(req.method()==='GET')return J(200,row?[{rev:row.rev,data:row.data}]:[]);
    if(req.method()==='POST'){if(row)return J(409,{code:'23505'});DB.rows[uid]={rev:body.rev,data:body.data};return J(201,null)}
    if(req.method()==='PATCH'){const rv=+u.searchParams.get('rev').replace('eq.','');if(!row||row.rev!==rv)return J(200,[]);Object.assign(row,body);return J(200,[{rev:row.rev}])}
    if(req.method()==='DELETE'){delete DB.rows[uid];return J(204,null)}}
  if(u.pathname.startsWith('/storage/v1/')){if(DB.noBucket)return J(400,{statusCode:'404',error:'Bucket not found',message:'Bucket not found'});
    const P=u.pathname.slice(12);
    if(P==='object/list/pdf'){if(body.prefix!==uid)return J(200,[]);return J(200,Object.keys(DB.files).filter(k=>k.startsWith(uid+'/')).map(k=>({name:k.split('/')[1],id:'x',metadata:{}})))}
    if(P==='object/pdf'&&req.method()==='DELETE'){for(const k of body.prefixes){if(!k.startsWith(uid+'/'))return J(403,{message:'denied'});delete DB.files[k]}return J(200,[])}
    let m=P.match(/^object\/(?:authenticated\/)?pdf\/([^/]+)\/([^/]+)$/);if(m){if(m[1]!==uid)return J(403,{message:'denied'});const k=m[1]+'/'+m[2];
      if(req.method()==='POST'){DB.files[k]=raw;return J(200,{Key:'pdf/'+k})}
      if(req.method()==='GET'){if(!DB.files[k])return J(400,{statusCode:'404',error:'not_found',message:'Object not found'});return route.fulfill({status:200,contentType:'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:DB.files[k]})}}}
  return J(404,{})}

const mk=()=>t.page({bypassCSP:true},async c=>{await c.addInitScript(()=>localStorage.setItem('conti.sbcfg',JSON.stringify({url:'https://mock.sb',key:'pk'})));await c.route('https://mock.sb/**',mock)});
const U=t.url,ok=(c,m)=>t.ok(c,m);
const cnt=p=>p.evaluate(()=>{const {S,mode}=T_.g();return [S.tx.length,S.acc.length,S.doc.length,mode]});
const pdfs=p=>p.evaluate(async()=>{const {S}=T_.g();let k=0;for(const d of S.doc){if(await T_.ev("idb.get('pdf:'+"+JSON.stringify(d.id)+")"))k++}return k});
const login=async(p,em,pw,create)=>{await p.goto(U+'#impostazioni');await p.waitForTimeout(900);await p.evaluate(()=>document.querySelector('#sbWrap').open=true);await p.fill('#sbEmail',em);await p.fill('#sbPw',pw);if(create){await p.click('#sbNew');await p.fill('#sbPw2',pw)}await p.click('#sbIn');await p.waitForTimeout(3500)};
const importa=async(p,files)=>{await p.goto(U+'#aggiungi');await p.waitForTimeout(1200);for(const f of files){await p.setInputFiles('#pdfIn',path.join(t.dati,f));await p.waitForTimeout(1800)}
  // i CSV non hanno un PDF: ne mettiamo uno finto per ogni documento, per provare la sincronizzazione dei PDF
  await p.evaluate(async()=>{for(const d of T_.g().S.doc)await T_.ev('idb').set('pdf:'+d.id,new TextEncoder().encode('%PDF-1.4 prova '+d.id))})};
const A=await mk();await importa(A,['fineco_movimenti.csv','n26-csv-transactions.csv']);const a0=await cnt(A);ok(a0[0]>30&&a0[2]===2,'A ha importato i due CSV '+a0);
await login(A,'t@example.com','segreta123',true);
const sheet=await A.$eval('#sheet',e=>!e.hidden);const code=sheet?await A.$eval('#rcCode',e=>e.textContent):'';ok(sheet&&/^[A-Z2-9]{4}(-[A-Z2-9]{4}){5}$/.test(code),'chiave di recupero mostrata dopo la creazione dell\'account');
ok(await A.$eval('#rcDone',e=>e.disabled),'"Fatto" disattivo finché non si conferma di averla salvata');await A.check('#rcOk');await A.click('#rcDone');
const row=DB.rows.u1;const o=JSON.parse(row.data);ok(o.v===2&&o.kp&&o.kr,'dati online nel formato v2 con chiave avvolta due volte');
ok(!/Fineco|ACME|t@example|segreta/i.test(row.data),'niente in chiaro nei dati online');ok(DB.users['t@example.com'].pw!=='segreta123','la password vera non arriva al server');
await A.waitForTimeout(2500);const fk=Object.keys(DB.files);ok(fk.length===2,'PDF caricati nell\'account: '+fk.length);ok(fk.every(k=>!DB.files[k].toString('latin1').includes('%PDF')),'PDF cifrati prima di partire');
ok(fk.every(k=>k.startsWith('u1/')&&!/fineco|n26/i.test(k)),'nomi dei file senza informazioni');
const B=await mk();await login(B,'t@example.com','sbagliata1');ok(/sbagliat/i.test(await B.$eval('#sbMsg',e=>e.textContent)),'password sbagliata rifiutata');
await login(B,'t@example.com','segreta123');await B.waitForTimeout(2500);const b0=await cnt(B);ok(b0[0]===a0[0]&&b0[2]===2,'il secondo dispositivo riceve i dati '+b0);ok(await pdfs(B)===2,'il secondo dispositivo riceve i PDF');ok(!(await B.$eval('#sheet',e=>!e.hidden)),'il secondo dispositivo non mostra di nuovo la chiave');
// modifiche contemporanee
await A.evaluate(()=>{const {S}=T_.g();S.tx[0].nota='da A';T_.ev("save('tx')")});await B.evaluate(()=>{const {S}=T_.g();S.tx[1].nota='da B';T_.ev("save('tx')")});
await A.evaluate(()=>syncNow(true));await A.waitForTimeout(1200);await B.evaluate(()=>syncNow(true));await B.waitForTimeout(1200);await A.evaluate(()=>syncNow(true));await A.waitForTimeout(1200);
const ha=await A.evaluate(()=>JSON.stringify(T_.g().S.tx)),hb=await B.evaluate(()=>JSON.stringify(T_.g().S.tx));ok(ha===hb&&ha.includes('da A')&&ha.includes('da B'),'modifiche su due dispositivi unite senza perdite');
// password dimenticata
const C=await mk();await C.goto(U+'#impostazioni');await C.waitForTimeout(900);await C.evaluate(()=>document.querySelector('#sbWrap').open=true);await C.fill('#sbEmail','t@example.com');await C.click('#sbForgot');await C.waitForTimeout(600);ok(DB.recover&&DB.recover[0][0]==='t@example.com'&&DB.recover[0][1]===U,'email di recupero chiesta, con ritorno all\'app');
await C.goto(U+'#access_token=at:u1&expires_in=3600&refresh_token=rt:u1&token_type=bearer&type=recovery');await C.waitForTimeout(2000);
ok(!(await C.evaluate(()=>location.hash.includes('access_token'))),'token tolto subito dall\'indirizzo');ok(await C.$eval('#sheet',e=>!e.hidden),'si apre il modulo per la password nuova');
await C.fill('#rcK','AAAA-BBBB-CCCC-DDDD-EEEE-FFFF');await C.fill('#rcP1','nuovapass1');await C.fill('#rcP2','nuovapass1');await C.click('#rcF button[type=submit]');await C.waitForTimeout(2500);ok(/non è giusta/.test(await C.$eval('#rcM',e=>e.textContent)),'chiave sbagliata rifiutata');
const pw0=DB.users['t@example.com'].pw;await C.fill('#rcK',code.toLowerCase().replace(/-/g,' '));await C.click('#rcF button[type=submit]');await C.waitForTimeout(5000);
ok(DB.users['t@example.com'].pw!==pw0,'password cambiata');const c0=await cnt(C);ok(c0[0]===a0[0],'dati ritrovati con la chiave (anche scritta in minuscolo e con spazi)');ok(await pdfs(C)===2,'PDF ritrovati');
await A.evaluate(()=>syncNow(true));await A.waitForTimeout(1500);ok(/Ultima sincronizzazione/.test(await A.$eval('#sbSt',e=>e.textContent)),'gli altri dispositivi continuano a sincronizzare');
const D=await mk();await login(D,'t@example.com','segreta123');ok(/sbagliat/i.test(await D.$eval('#sbMsg',e=>e.textContent)),'la vecchia password non vale più');await login(D,'t@example.com','nuovapass1');await D.waitForTimeout(2000);ok((await cnt(D))[0]===a0[0],'la nuova password funziona');
// nuova chiave
await D.goto(U+'#impostazioni');await D.waitForTimeout(600);await D.evaluate(()=>document.querySelectorAll('#sbBox details').forEach(d=>d.open=true));await D.fill('#rkPw','sbagliata9');await D.click('#rkForm button');await D.waitForTimeout(1500);ok(/sbagliata/i.test(await D.$eval('#rkMsg',e=>e.textContent)),'nuova chiave: password sbagliata rifiutata');
await D.fill('#rkPw','nuovapass1');await D.click('#rkForm button');await D.waitForTimeout(1500);const code2=await D.$eval('#rcCode',e=>e.textContent);ok(code2&&code2!==code,'nuova chiave creata');await D.check('#rcOk');await D.click('#rcDone');
await A.evaluate(()=>syncNow(true));await A.waitForTimeout(1500);
const kr=JSON.parse(DB.rows.u1.data).kr;const chk=await D.evaluate(async([c1,c2,kr])=>{const tr=async c=>{try{await T_.ev('aesD')(await T_.ev('recKEK')(c,'t@example.com'),kr);return true}catch(e){return false}};return [await tr(c1),await tr(c2)]},[code,code2,kr]);ok(!chk[0]&&chk[1],'la vecchia chiave non vale più, la nuova sì (anche dopo la sincronizzazione di un altro dispositivo)');
// documento tolto -> PDF tolto dal server
await A.evaluate(()=>{const d=T_.g().S.doc[0];T_.ev("S.tx=S.tx.filter(t=>t.doc!=="+JSON.stringify(d.id)+");S.doc=S.doc.filter(x=>x.id!=="+JSON.stringify(d.id)+");save('tx');save('doc');renderAll()")});await A.waitForTimeout(400);await A.evaluate(()=>syncNow(true));await A.waitForTimeout(2500);ok(Object.keys(DB.files).length===1,'PDF di un documento rimosso tolto anche online');
// dati del vecchio formato (v1)
const E=await mk();await importa(E,['n26-csv-transactions.csv']);
DB.users['v@example.com']={id:'u9',email:'v@example.com',pw:await E.evaluate(()=>T_.ev('pbk')('vecchia123','conti-auth|v@example.com',200000,true))};
DB.rows.u9={rev:3,data:await E.evaluate(async()=>{const k=await T_.ev('pbk')('vecchia123','conti-enc|v@example.com',310000);const iv=crypto.getRandomValues(new Uint8Array(12));const raw=new TextEncoder().encode(JSON.stringify({acc:[],tx:[{id:'old1',data:'2026-10-01',tipo:'uscita',importo:5,descrizione:'Vecchio',categoria:'Altro',conto:''}],bud:[],rule:[],doc:[],ric:[]}));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,raw);const b=u=>btoa(String.fromCharCode(...new Uint8Array(u)));return JSON.stringify({v:1,z:false,iv:b(iv),ct:b(ct)})})};
await login(E,'v@example.com','vecchia123');await E.waitForTimeout(2500);const ro=JSON.parse(DB.rows.u9.data);ok(ro.v===2&&DB.rows.u9.rev===4,'dati del vecchio formato convertiti');ok(await E.$eval('#sheet',e=>!e.hidden),'dopo la conversione viene mostrata la chiave');ok(await E.evaluate(()=>T_.g().S.tx.some(t=>t.id==='old1')),'dati vecchi e locali uniti');
// senza chiave: si riparte dai dati del dispositivo
const G=await mk();await G.goto(U+'#access_token=at:u9&expires_in=3600&refresh_token=rt:u9&type=recovery');await G.waitForTimeout(2000);await G.fill('#rcP1','ripartenza1');await G.fill('#rcP2','ripartenza1');await G.evaluate(()=>document.querySelector('#shBody details').open=true);await G.click('#rcReset');await G.click('#rcReset');await G.waitForTimeout(3000);ok(!DB.rows.u9,'senza chiave: dati online illeggibili cancellati');
// invito dalla dashboard di Supabase: la persona sceglie la password
DB.users['i@example.com']={id:'u7',email:'i@example.com',pw:'casuale'};const I=await mk();await I.goto(U+'#access_token=at:u7&expires_in=3600&refresh_token=rt:u7&type=invite');await I.waitForTimeout(2000);
ok(await I.$('#rcK')===null&&await I.$('#rcP1')!==null,'invito: si chiede solo la password');await I.fill('#rcP1','invitato12');await I.fill('#rcP2','invitato12');await I.click('#rcF button[type=submit]');await I.waitForTimeout(2500);
ok(DB.users['i@example.com'].pw!=='casuale'&&DB.users['i@example.com'].pw!=='invitato12','invito: password salvata (derivata, non in chiaro)');ok(/Connesso come/.test(await I.$eval('#sbBox',e=>e.innerText)),'invito: dentro l\'account');
// link scaduto
const L=await mk();await L.goto(U+'#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid');await L.waitForTimeout(1500);ok(/scaduto/.test(await L.$eval('#toastTxt',e=>e.textContent)),'link scaduto: messaggio chiaro');
// spazio PDF mancante sul server
DB.noBucket=true;await A.evaluate(()=>syncNow(true));await A.waitForTimeout(1500);ok(/manca lo spazio per i PDF/.test(await A.$eval('#sbSt',e=>e.textContent)),'spazio PDF mancante: messaggio chiaro, i dati si sincronizzano comunque');
};
