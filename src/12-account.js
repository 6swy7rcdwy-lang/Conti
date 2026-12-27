/* ---- Account e sincronizzazione cifrata (Supabase) ---- */
const SB_URL='https://kfivsetovvjeibretirn.supabase.co',SB_KEY='sb_publishable_CYiIQcyHfB9r9Bw5J5czbQ_EOrQcL4j';
const SB={cfg(){let o={};try{o=JSON.parse(localStorage.getItem('conti.sbcfg')||'{}')}catch(e){}return{url:String(o.url||SB_URL).replace(/\/+$/,''),key:o.key||SB_KEY}},
  get(){try{return JSON.parse(localStorage.getItem('conti.sb')||'null')}catch(e){return null}},
  set(o){try{o?localStorage.setItem('conti.sb',JSON.stringify(o)):localStorage.removeItem('conti.sb')}catch(e){}}};
let sbKey=null,syncing=false,syncAgain=false,sbT=null,sbLast=0,sbErr='';
const te_=new TextEncoder(),td_=new TextDecoder();
const sb64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s)};
const sunb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pbk(pw,salt,it,bits){const k=await crypto.subtle.importKey('raw',te_.encode(pw),'PBKDF2',false,['deriveBits','deriveKey']);const p={name:'PBKDF2',salt:te_.encode(salt),iterations:it,hash:'SHA-256'};
  if(bits)return sb64(await crypto.subtle.deriveBits(p,k,256));return crypto.subtle.deriveKey(p,k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function gz(bytes,inv){const s=new Blob([bytes]).stream().pipeThrough(inv?new DecompressionStream('gzip'):new CompressionStream('gzip'));return new Uint8Array(await new Response(s).arrayBuffer())}
/* Cifratura: i dati sono cifrati con una chiave casuale (DEK). La DEK è salvata online solo "avvolta" due volte:
   kp = cifrata con la chiave della password, kr = cifrata con la chiave di recupero. Il server non vede mai né la password né la DEK. */
let sbKind='pw';
async function aesE(key,bytes){const iv=crypto.getRandomValues(new Uint8Array(12));return{iv:sb64(iv),ct:sb64(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes))}}
async function aesD(key,o){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:sunb64(o.iv)},key,sunb64(o.ct)))}
const dekImp=raw=>crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
const RCA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRecCode(){const b=crypto.getRandomValues(new Uint8Array(24));return Array.from(b,x=>RCA[x&31]).join('').match(/.{4}/g).join('-')}
const normRec=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/[O]/g,'0').replace(/[I]/g,'1');
const recKEK=(code,email)=>pbk(normRec(code),'conti-rec|'+email,310000);
async function seal(obj,W){const raw=te_.encode(JSON.stringify(obj));const z=!!window.CompressionStream;const e=await aesE(sbKey,z?await gz(raw):raw);return JSON.stringify(W?{v:2,z,...e,kp:W.kp,kr:W.kr}:{v:1,z,...e})}
async function unseal(txt,key){const o=typeof txt==='string'?JSON.parse(txt):txt;let pt;try{pt=await aesD(key||sbKey,o)}catch(e){throw new Error('non riesco a leggere i dati online: la password non corrisponde. Esci e accedi di nuovo.')}return JSON.parse(td_.decode(o.z?await gz(pt,true):pt))}
async function setDek(raw){sbKey=await dekImp(raw);sbKind='dek';await idb.set('synckey',sbKey).catch(()=>{});await idb.set('synckind','dek').catch(()=>{})}
let recShow=null;
const SBMSG={invalid_credentials:'Email o password sbagliate.',user_already_exists:'Esiste già un account con questa email: usa "Accedi".',email_exists:'Esiste già un account con questa email: usa "Accedi".',email_not_confirmed:'Prima conferma l\'email dal link che ti è arrivato, poi accedi.',over_request_rate_limit:'Troppi tentativi: riprova tra qualche minuto.',over_email_send_rate_limit:'Troppi tentativi: riprova tra qualche minuto.',validation_failed:'Controlla che l\'email sia scritta bene.',email_address_invalid:'Controlla che l\'email sia scritta bene.',signup_disabled:'Le nuove registrazioni sono chiuse.',PGRST205:'sul server manca la tabella dei dati (lo SQL non è stato eseguito).','42P01':'sul server manca la tabella dei dati (lo SQL non è stato eseguito).','42501':'il server non dà i permessi sulla tabella (manca l\'ultima riga dello SQL).'};
async function sbFetch(path,opt={},auth=true){const c=SB.cfg();const h={apikey:c.key,'Content-Type':'application/json',...(opt.headers||{})};if(auth)h.Authorization='Bearer '+await sbToken();
  let r;try{r=await fetch(c.url+path,{...opt,headers:h})}catch(e){const er=new Error('connessione assente');er.net=true;throw er}
  const txt=await r.text();let j=null;try{j=txt?JSON.parse(txt):null}catch(e){}
  if(!r.ok){const code=j&&(j.error_code||j.code||j.error);const e=new Error(SBMSG[code]||(/invalid login/i.test(j&&(j.msg||j.error_description)||'')?SBMSG.invalid_credentials:(j&&(j.msg||j.message||j.error_description||j.error))||('errore '+r.status)));e.status=r.status;e.code=code;throw e}return j}
function sbSess(j){const o={...(SB.get()||{}),at:j.access_token,rt:j.refresh_token,exp:Date.now()+((+j.expires_in||3600)-60)*1000};if(j.user){o.uid=j.user.id;o.email=j.user.email||o.email}SB.set(o);return o}
async function sbToken(){const s=SB.get();if(!s||!s.rt)throw new Error('non sei connesso');if(s.at&&Date.now()<s.exp)return s.at;
  try{return sbSess(await sbFetch('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:s.rt})},false)).at}
  catch(e){if(!e.net&&e.status>=400&&e.status<500){SB.set(null);sbKey=null;idb.del('synckey').catch(()=>{});renderSB();const er=new Error('accesso scaduto: accedi di nuovo');throw er}throw e}}
const EMPTY=()=>({acc:[],tx:[],bud:[],rule:[],doc:[],ric:[]});
const snap=()=>mode==='demo'?EMPTY():JSON.parse(JSON.stringify({acc:S.acc,tx:S.tx,bud:S.bud,rule:S.rule,doc:S.doc,ric:S.ric||[]}));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const SKEYS={acc:x=>x.id,tx:x=>x.id,doc:x=>x.id,rule:x=>x.chiave,bud:x=>x.categoria,ric:x=>x.k};
function merge3(B,L,R){const out={};for(const k in SKEYS){const f=SKEYS[k],m=a=>new Map((a||[]).map(x=>[f(x),x]));const b=m(B[k]),l=m(L[k]),r=m(R[k]);const res=[];
  for(const id of new Set([...l.keys(),...r.keys()])){const x=l.get(id),y=r.get(id),z=b.get(id);
    if(x&&y)res.push(z&&same(x,z)?y:x);                    // modificato su entrambi: vince questo dispositivo
    else if(x){if(!z||!same(x,z))res.push(x)}               // tolto sull'altro dispositivo: resta solo se cambiato qui
    else if(!z||!same(y,z))res.push(y)}                     // tolto qui: resta solo se cambiato sull'altro
  out[k]=res}return out}
function mergeFirst(L,R){const map={};const acc=[...R.acc];for(const a of L.acc){const m=acc.find(b=>b.id===a.id||b.nome.toLowerCase()===a.nome.toLowerCase());if(m)map[a.id]=m.id;else acc.push(a)}
  const fx=id=>map[id]||id,kk=t=>[t.data,t.tipo,(+t.importo).toFixed(2),t.conto,t.descrizione].join('|');
  const tx=[...R.tx],have=new Set(tx.map(kk)),ids=new Set(tx.map(t=>t.id));
  for(const t0 of L.tx){const t={...t0,conto:fx(t0.conto),contoDest:t0.contoDest?fx(t0.contoDest):''};if(ids.has(t.id)||have.has(kk(t)))continue;tx.push(t);have.add(kk(t))}
  const doc=[...R.doc];for(const d of L.doc)if(!doc.some(x=>x.id===d.id||(x.nome===d.nome&&x.periodo===d.periodo)))doc.push({...d,conto:fx(d.conto)});
  const rule=[...R.rule];for(const r of L.rule)if(!rule.some(x=>x.chiave===r.chiave))rule.push(r);
  const bud=[...R.bud];for(const b of L.bud)if(!bud.some(x=>x.categoria===b.categoria))bud.push(b);
  const ric=[...(R.ric||[])];for(const r of (L.ric||[]))if(!ric.some(x=>x.k===r.k))ric.push(r);
  return{acc,tx,bud,rule,doc,ric}}
function sbOn(){return !!(SB.cfg().url&&SB.cfg().key&&SB.get()?.rt&&sbKey)}
function sbSchedule(){if(!sbOn()||!dataLoaded)return;if(syncing){syncAgain=true;return}clearTimeout(sbT);sbT=setTimeout(()=>syncNow(false),3000)}
async function syncNow(user){if(!sbOn()||!dataLoaded)return;if(syncing){syncAgain=true;return}syncing=true;sbErr='';sbStatus();
  try{const uid=SB.get().uid;let done=false;
    for(let tries=0;tries<5&&!done;tries++){
      const rows=await sbFetch('/rest/v1/vault?select=rev,data');const row=rows&&rows[0];
      let base=null;try{base=await idb.get('syncbase')}catch(e){}if(!base||base.uid!==uid)base=null;
      const ro=row?JSON.parse(row.data):null;let W=ro&&ro.v===2?{kp:ro.kp,kr:ro.kr}:null;
      if(W&&sbKind!=='dek'){let raw;try{raw=await aesD(sbKey,W.kp)}catch(e){throw new Error('la password non apre i dati online: esci e accedi di nuovo')}await setDek(raw)}
      if(ro&&ro.v!==2&&sbKind==='dek')throw new Error('i dati online sono in un formato vecchio: aggiorna l\'app sugli altri dispositivi');
      const local=snap(),localTxt=JSON.stringify(local);let next=local,remote=null;
      if(row){remote=base&&row.rev===base.rev&&W?base.snap:await unseal(ro);
        if(!(base&&row.rev===base.rev))next=base?merge3(base.snap,local,remote):mergeFirst(local,remote)}
      if(!same(next,local)){if(JSON.stringify(snap())!==localTxt)continue;S={...S,...JSON.parse(JSON.stringify(next))};normAll();if(mode==='demo'){cur=today().slice(0,7)}mode='local';persist();renderAll();next=snap()}
      if(row&&W&&same(next,remote)){await idb.set('syncbase',{uid,rev:row.rev,snap:next});done=true;break}
      if(!row&&!next.tx.length&&!next.acc.length&&!next.doc.length){done=true;break}
      let mig=null;if(!W){const raw=crypto.getRandomValues(new Uint8Array(32)),code=newRecCode(),em=SB.get().email;W={kp:await aesE(sbKey,raw),kr:await aesE(await recKEK(code,em),raw)};mig={raw,code,old:sbKey};sbKey=await dekImp(raw)}
      let data;try{data=await seal(next,W)}finally{if(mig)sbKey=mig.old}
      const fin=async()=>{if(mig){await setDek(mig.raw);recShow=mig.code}};
      if(!row){try{await sbFetch('/rest/v1/vault',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({rev:1,data})})}catch(e){if(e.status===409)continue;throw e}
        await fin();await idb.set('syncbase',{uid,rev:1,snap:next});done=true;break}
      const r=await sbFetch('/rest/v1/vault?rev=eq.'+row.rev,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({rev:row.rev+1,data,updated_at:new Date().toISOString()})});
      if(!r||!r.length)continue;await fin();await idb.set('syncbase',{uid,rev:row.rev+1,snap:next});done=true}
    if(done){sbLast=Date.now();try{localStorage.setItem('conti.sblast',sbLast)}catch(e){}if(user)toast('Dati sincronizzati')}}
  catch(e){sbErr=e.message;if(user)toast('Sincronizzazione: '+e.message)}
  finally{syncing=false;sbStatus();if(recShow){const c=recShow;recShow=null;showRecCode(c,true)}if(syncAgain){syncAgain=false;sbSchedule()}else if(!sbErr){pdfSync();widgetSync()}}}
function sbStatus(){const el=$('#sbSt');if(!el)return;if(syncing){el.textContent='Sincronizzo…';return}
  const t=+(localStorage.getItem('conti.sblast')||0);const hm=d=>new Date(d).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  el.textContent=(sbErr?'Non sincronizzato: '+sbErr:t?'Ultima sincronizzazione: '+hm(t):'Non ancora sincronizzato')+(sbErr?'':pdfErr?' · PDF non sincronizzati: '+pdfErr:pdfBusy?' · sincronizzo i PDF…':pdfN!=null?` · ${pdfN} PDF nell'account, cifrati`+(pdfMiss?`. ${pdfMiss} ${pdfMiss===1?'documento non ha':'documenti non hanno'} più il file: reimportali da Aggiungi per riaverli (i movimenti non si duplicano)`:''):'')}
async function sbLogin(email,pw,create){email=email.trim().toLowerCase();
  const apw=await pbk(pw,'conti-auth|'+email,200000,true);
  const j=create?await sbFetch('/auth/v1/signup',{method:'POST',body:JSON.stringify({email,password:apw})},false):await sbFetch('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password:apw})},false);
  if(!j||!j.access_token)throw new Error('Account creato, ma il server chiede la conferma via email (Confirm email è ancora acceso): apri la mail, poi torna qui e premi "Accedi".');
  const key=await pbk(pw,'conti-enc|'+email,310000);SB.set(null);sbSess(j);SB.set({...SB.get(),email});sbKey=key;sbKind='pw';await idb.set('synckey',key).catch(()=>{});await idb.set('synckind','pw').catch(()=>{});await idb.del('syncbase').catch(()=>{});
  try{localStorage.removeItem('conti.sblast')}catch(e){}renderSB();await syncNow(true)}
async function sbLogout(wipe){const s=SB.get();
  if(wipe){await pdfWipe();await wDrop().catch(()=>{});await sbFetch('/rest/v1/vault?user_id=eq.'+encodeURIComponent(s.uid),{method:'DELETE'})}
  try{await sbFetch('/auth/v1/logout',{method:'POST'})}catch(e){}
  SB.set(null);sbKey=null;sbKind='pw';for(const k of ['synckey','synckind','syncbase'])await idb.del(k).catch(()=>{});try{localStorage.removeItem('conti.sblast');localStorage.removeItem('conti.pdfknown')}catch(e){}renderSB()}
function renderSB(){try{renderWidget()}catch(e){}const w=$('#sbWrap'),b=$('#sbBox');if(!w)return;const c=SB.cfg();w.hidden=!(c.url&&c.key);if(w.hidden)return;const s=SB.get();{const h=w.querySelector('summary small');if(h)h.textContent=s&&s.recover?'Scegli la nuova password':s&&s.uid?'Connesso come '+(s.email||'')+' · sincronizzazione e chiave di recupero':'Accedi per avere i dati su tutti i dispositivi';if(s&&s.recover)w.open=true}
  if(s&&s.recover){b.innerHTML=`<p style="margin:0 0 12px">Stai scegliendo la password di <b>${esc(s.email||'')}</b>.</p><div class="row"><button type="button" class="pri" id="rcGo">Continua</button><button type="button" id="rcStop">Annulla</button></div>`;
    $('#rcGo').onclick=()=>showRecover();$('#rcStop').onclick=async()=>{await sbLogout(false)};return}
  if(sbOn()){b.innerHTML=`<p style="margin:0 0 6px">Connesso come <b>${esc(s.email||'')}</b>. I dati si sincronizzano da soli tra i dispositivi dove accedi.</p><p class="note" id="sbSt" style="margin:0 0 12px"></p>
    <div class="row"><button type="button" class="pri" id="sbNow">Sincronizza ora</button><button type="button" id="sbOut">Esci</button></div>
    <details class="more" style="margin-top:12px"><summary>Chiave di recupero</summary><p class="note">Serve se dimentichi la password: con la chiave e un link via email scegli una password nuova e ritrovi tutti i dati online. Se l'hai persa, creane una nuova: quella vecchia smette di funzionare.</p>
      <form id="rkForm" style="display:grid;gap:8px;max-width:24em"><input type="password" id="rkPw" autocomplete="current-password" placeholder="La tua password" aria-label="La tua password" required minlength="8"><div class="row"><button type="submit" class="ghost">Crea una nuova chiave</button></div><p class="note" id="rkMsg" style="margin:0"></p></form></details>
    <details class="more" style="margin-top:12px"><summary>Cancella il mio account</summary><p class="note">Cancella l'account, i tuoi dati sul server e tutto quello che c'è su questo dispositivo: movimenti, conti, PDF e impostazioni. Non si può annullare: prima puoi scaricare una copia.</p>
      <div class="row"><button type="button" class="ghost" id="sbCopy">Scarica una copia</button><button type="button" class="ghost danger" id="sbKill">Cancella account e dati</button></div>
      <p class="note" style="margin:12px 0 0">Vuoi solo togliere i dati dal server? <button type="button" class="link" id="sbDel" style="background:none;border:0;padding:0;min-height:0">Cancella solo i dati online</button> (qui restano tutti).</p></details>`;
    sbStatus();$('#sbNow').onclick=()=>syncNow(true);$('#rkForm').onsubmit=async e=>{e.preventDefault();const m=$('#rkMsg');m.textContent='Preparo la chiave…';try{const code=await newRecoveryKey($('#rkPw').value);m.textContent='';$('#rkPw').value='';showRecCode(code,false)}catch(er){m.textContent=er.message}};
    $('#sbOut').onclick=async()=>{await sbLogout(false);toast('Sei uscito. I dati restano su questo dispositivo.')};
    $('#sbCopy').onclick=()=>fullBackup();$('#sbKill').onclick=async e=>{const bt=e.currentTarget;if(!bt.dataset.sure){bt.dataset.sure='1';bt.textContent='Sicuro? Tocca di nuovo per cancellare tutto';return}bt.disabled=true;try{await deleteEverything()}catch(er){bt.disabled=false;toast('Non riesco a cancellare: '+er.message)}};
    $('#sbDel').onclick=async e=>{const bt=e.currentTarget;if(!bt.dataset.sure){bt.dataset.sure='1';bt.textContent='Sicuro? Tocca di nuovo';return}try{await sbLogout(true);toast('Dati online cancellati. Su questo dispositivo restano.')}catch(er){toast('Non riesco a cancellare: '+er.message)}};return}
  b.innerHTML=`<p class="note" style="margin:-6px 0 12px">Facoltativo. Accedi con email e password per avere gli stessi dati su iPhone e PC. Prima di partire i dati vengono cifrati su questo dispositivo con la tua password: online restano illeggibili, anche per chi gestisce il server, e ognuno vede solo i suoi.</p>
    <form id="sbForm" method="post" action="#" style="display:grid;gap:8px;max-width:24em"><input type="email" id="sbEmail" name="email" autocomplete="email" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Email" required aria-label="Email" value="${esc(s&&s.email||'')}">
    <input type="password" id="sbPw" name="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Password (almeno 8 caratteri)" required minlength="8" aria-label="Password">
    <input type="password" id="sbPw2" name="password2" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Ripeti la password" aria-label="Ripeti la password" hidden>
    <div class="row"><button type="submit" class="pri" id="sbIn">Accedi</button><button type="button" id="sbNew">Crea account</button></div><p class="note" id="sbMsg" style="margin:0"></p></form>
    <p class="note" style="margin:10px 0 0">Quando crei l'account ricevi una <b>chiave di recupero</b>: se dimentichi la password, con quella ritrovi i dati online. <button type="button" class="link" id="sbForgot" style="background:none;border:0;padding:0;min-height:0">Ho dimenticato la password</button></p>`;
  let creating=false;const msg=$('#sbMsg');
  const go_=async create=>{const em=$('#sbEmail').value,pw=$('#sbPw').value;if(!/^\S+@\S+\.\S+$/.test(em.trim()))return msg.textContent='Scrivi un\'email valida.';if(pw.length<8)return msg.textContent='La password deve avere almeno 8 caratteri.';
    if(create&&pw!==$('#sbPw2').value)return msg.textContent='Le due password non sono uguali.';msg.textContent=create?'Creo l\'account…':'Accedo…';
    try{await sbLogin(em,pw,create)}catch(e){msg.textContent=e.message}};
  $('#sbForm').onsubmit=e=>{e.preventDefault();go_(creating)};
  $('#sbForgot').onclick=async()=>{const em=$('#sbEmail').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(em)){msg.textContent='Scrivi prima la tua email qui sopra, poi tocca di nuovo "Ho dimenticato la password".';$('#sbEmail').focus();return}
    msg.textContent='Invio l\'email…';try{await sbFetch('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',body:JSON.stringify({email:em})},false);msg.textContent='Ti ho mandato un\'email. Apri il link su questo dispositivo: ti chiederò la chiave di recupero e una password nuova.'}catch(e){msg.textContent=e.message}};
  $('#sbNew').onclick=()=>{if(!creating){creating=true;$('#sbPw2').hidden=false;$('#sbPw').autocomplete='new-password';$('#sbIn').textContent='Crea account';$('#sbNew').textContent='Ho già un account';$('#sbPw2').focus();return}
    creating=false;$('#sbPw2').hidden=true;$('#sbPw').autocomplete='current-password';$('#sbIn').textContent='Accedi';$('#sbNew').textContent='Crea account'}}

/* ---- Chiave di recupero ---- */
function showRecCode(code,first){const sh=$('#shBody');
  sh.innerHTML=`<h2 style="margin:0 0 8px">La tua chiave di recupero</h2><p style="margin:0 0 12px">${first?'I tuoi dati online ora sono protetti anche da questa chiave. ':''}Se un giorno dimentichi la password, ti serve questa chiave per ritrovare i dati online. <b>Te la mostro solo adesso.</b></p>
    <div style="font:600 17px/1.5 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;text-align:center;padding:16px;border-radius:16px;background:var(--field);user-select:all;-webkit-user-select:all;word-break:break-word" id="rcCode">${esc(code)}</div>
    <div class="row" style="margin:12px 0"><button type="button" id="rcCopy">Copia</button><button type="button" id="rcDl">Scarica come file</button></div>
    <p class="note" style="margin:0 0 12px">Salvala in un posto sicuro e diverso dal telefono: per esempio nelle Password di iPhone, in un gestore di password o stampata. Non mandarla per email o chat e non darla a nessuno: né io né il server la conosciamo.</p>
    <label class="chk2" style="margin:0 0 12px"><input type="checkbox" id="rcOk"> L'ho salvata in un posto sicuro</label>
    <button type="button" class="pri" id="rcDone" disabled>Fatto</button>`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden';$('#shClose').hidden=true;
  $('#rcCopy').onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('Chiave copiata')}catch(e){toast('Non riesco a copiare: selezionala e copiala a mano')}};
  $('#rcDl').onclick=()=>offer('Conti-chiave-di-recupero.txt','Conti - chiave di recupero\n\nAccount: '+(SB.get()?.email||'')+'\nChiave: '+code+'\n\nServe solo se dimentichi la password. Tienila al sicuro e non darla a nessuno.\n','text/plain');
  $('#rcOk').onchange=e=>{$('#rcDone').disabled=!e.target.checked};$('#rcDone').onclick=()=>{$('#shClose').hidden=false;closeSheet()}}
async function vaultRow(){const r=await sbFetch('/rest/v1/vault?select=rev,data');return r&&r[0]||null}
async function newRecoveryKey(pw){const s=SB.get();if(pw.length<8)throw new Error('Scrivi la tua password.');const row=await vaultRow();if(!row)throw new Error('Non ci sono ancora dati online: la chiave arriva alla prima sincronizzazione.');
  const o=JSON.parse(row.data);if(o.v!==2)throw new Error('Prima sincronizza i dati, poi riprova.');let raw;try{raw=await aesD(await pbk(pw,'conti-enc|'+s.email,310000),o.kp)}catch(e){throw new Error('Password sbagliata.')}
  const code=newRecCode();o.kr=await aesE(await recKEK(code,s.email),raw);
  const r=await sbFetch('/rest/v1/vault?rev=eq.'+row.rev,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({rev:row.rev+1,data:JSON.stringify(o),updated_at:new Date().toISOString()})});
  if(!r||!r.length)throw new Error('I dati sono cambiati proprio ora: riprova.');const b=await idb.get('syncbase').catch(()=>null);if(b&&b.rev===row.rev)await idb.set('syncbase',{...b,rev:row.rev+1});return code}
async function showRecover(){const s=SB.get();if(!s||!s.recover)return;const sh=$('#shBody');let row=null;try{row=await vaultRow()}catch(e){}
  if(!row){sh.innerHTML=`<h2 style="margin:0 0 8px">Scegli la tua password</h2><p class="note" style="margin:0 0 12px">Account: <b>${esc(s.email||'')}</b>. Con questa password accedi da tutti i tuoi dispositivi.</p>
    <form id="rcF" style="display:grid;gap:8px"><input type="password" id="rcP1" autocomplete="new-password" placeholder="Password (almeno 8 caratteri)" aria-label="Password" required minlength="8"><input type="password" id="rcP2" autocomplete="new-password" placeholder="Ripeti la password" aria-label="Ripeti la password" required minlength="8">
    <button type="submit" class="pri">Salva la password</button><p class="note" id="rcM" style="margin:0"></p></form>`;
    $('#sheet').hidden=false;document.body.style.overflow='hidden';const m=$('#rcM');
    $('#rcF').onsubmit=async e=>{e.preventDefault();const a=$('#rcP1').value;if(a.length<8)return m.textContent='La password deve avere almeno 8 caratteri.';if(a!==$('#rcP2').value)return m.textContent='Le due password non sono uguali.';m.textContent='Salvo…';try{await doRecover('',a);closeSheet();toast('Password salvata: sei dentro')}catch(er){m.textContent=er.message}};return}
  sh.innerHTML=`<h2 style="margin:0 0 8px">Scegli una password nuova</h2><p class="note" style="margin:0 0 12px">Account: <b>${esc(s.email||'')}</b>. Scrivi la chiave di recupero che hai salvato quando hai creato l'account: serve per aprire i tuoi dati online.</p>
    <form id="rcF" style="display:grid;gap:8px"><input id="rcK" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Chiave di recupero (XXXX-XXXX-…)" aria-label="Chiave di recupero" required>
    <input type="password" id="rcP1" autocomplete="new-password" placeholder="Password nuova (almeno 8 caratteri)" aria-label="Password nuova" required minlength="8"><input type="password" id="rcP2" autocomplete="new-password" placeholder="Ripeti la password nuova" aria-label="Ripeti la password nuova" required minlength="8">
    <button type="submit" class="pri">Cambia password e ritrova i dati</button><p class="note" id="rcM" style="margin:0"></p></form>
    <details class="more" style="margin-top:14px"><summary>Non ho la chiave di recupero</summary><p class="note">Senza la chiave i dati online non si possono aprire: nessuno può farlo, nemmeno chi gestisce il server. Puoi però ripartire: cambio la password, cancello i dati online illeggibili e ci rimetto quelli che hai su questo dispositivo${S.tx.length?` (<b>${S.tx.length} movimenti</b>)`:' (qui ora non ce ne sono)'}. Poi ti do una chiave nuova.</p>
      <button type="button" class="ghost danger" id="rcReset">Ricomincia con i dati di questo dispositivo</button></details>`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden';const m=$('#rcM');
  const pws=()=>{const a=$('#rcP1').value,b=$('#rcP2').value;if(a.length<8)throw new Error('La password deve avere almeno 8 caratteri.');if(a!==b)throw new Error('Le due password non sono uguali.');return a};
  $('#rcF').onsubmit=async e=>{e.preventDefault();try{const pw=pws();m.textContent='Controllo la chiave…';await doRecover($('#rcK').value,pw);closeSheet();toast('Password cambiata: i tuoi dati sono di nuovo qui')}catch(er){m.textContent=er.message}};
  $('#rcReset').onclick=async e=>{const bt=e.currentTarget;let pw;try{pw=pws()}catch(er){m.textContent=er.message+' (scrivila qui sopra)';return}if(!bt.dataset.sure){bt.dataset.sure='1';bt.textContent='Sicuro? I dati online verranno sostituiti';return}
    bt.disabled=true;try{await doReset(pw);closeSheet();toast('Password cambiata. Ricarico i dati di questo dispositivo')}catch(er){bt.disabled=false;m.textContent=er.message}}}
async function setAuthPw(pw,email){await sbFetch('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:await pbk(pw,'conti-auth|'+email,200000,true)})})}
async function doRecover(code,pw){const s=SB.get(),em=s.email;
  const row=await vaultRow();if(row&&normRec(code).length<24)throw new Error('La chiave è più lunga: controlla di averla scritta tutta.');
  if(!row){await setAuthPw(pw,em);sbKey=await pbk(pw,'conti-enc|'+em,310000);sbKind='pw';await idb.set('synckey',sbKey);await idb.set('synckind','pw');SB.set({...SB.get(),recover:0});renderSB();syncNow(false);return}
  const o=JSON.parse(row.data);if(o.v!==2||!o.kr)throw new Error('Questi dati online non hanno una chiave di recupero: usa "Non ho la chiave di recupero" qui sotto.');
  let raw;try{raw=await aesD(await recKEK(code,em),o.kr)}catch(e){throw new Error('La chiave di recupero non è giusta. Controlla lettere e numeri.')}
  const oldKp=o.kp;o.kp=await aesE(await pbk(pw,'conti-enc|'+em,310000),raw);
  const r=await sbFetch('/rest/v1/vault?rev=eq.'+row.rev,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({rev:row.rev+1,data:JSON.stringify(o),updated_at:new Date().toISOString()})});if(!r||!r.length)throw new Error('I dati sono cambiati proprio ora: riprova.');
  try{await setAuthPw(pw,em)}catch(e){o.kp=oldKp;await sbFetch('/rest/v1/vault?rev=eq.'+(row.rev+1),{method:'PATCH',body:JSON.stringify({rev:row.rev+2,data:JSON.stringify(o)})}).catch(()=>{});throw e}
  await idb.del('syncbase').catch(()=>{});await setDek(raw);SB.set({...SB.get(),recover:0});try{localStorage.removeItem('conti.sblast')}catch(e){}renderSB();await syncNow(false)}
async function doReset(pw){const s=SB.get(),em=s.email;await setAuthPw(pw,em);await pdfWipe().catch(()=>{});await wDrop().catch(()=>{});await sbFetch('/rest/v1/vault?user_id=eq.'+encodeURIComponent(s.uid),{method:'DELETE'});
  for(const k of ['syncbase'])await idb.del(k).catch(()=>{});try{localStorage.removeItem('conti.pdfknown');localStorage.removeItem('conti.sblast')}catch(e){}
  sbKey=await pbk(pw,'conti-enc|'+em,310000);sbKind='pw';await idb.set('synckey',sbKey);await idb.set('synckind','pw');SB.set({...SB.get(),recover:0});renderSB();await syncNow(false)}

/* ---- PDF nell'account: cifrati sul dispositivo con la stessa chiave dei dati, su Supabase Storage (bucket privato "pdf") ---- */
let pdfBusy=false,pdfErr='',pdfN=null,pdfMiss=0;
async function pdfName(id){const h=new Uint8Array(await crypto.subtle.digest('SHA-256',te_.encode('conti-pdf|'+id)));return Array.from(h.slice(0,20),x=>x.toString(16).padStart(2,'0')).join('')}
async function sbRaw(path,opt={}){const c=SB.cfg();let r;try{r=await fetch(c.url+'/storage/v1/'+path,{...opt,headers:{apikey:c.key,Authorization:'Bearer '+await sbToken(),...(opt.headers||{})}})}catch(e){const er=new Error('connessione assente');er.net=true;throw er}
  if(!r.ok){let j=null;try{j=await r.json()}catch(e){}const m=j&&(j.message||j.error)||('errore '+r.status);const e=new Error(/bucket not found/i.test(m)?'sul server manca lo spazio per i PDF (va eseguito lo SQL dei PDF)':m);e.status=r.status;e.nf=/not.?found/i.test(m);throw e}return r}
async function pdfList(){const uid=SB.get().uid;const out=[];for(let off=0;;off+=1000){const r=await sbRaw('object/list/pdf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefix:uid,limit:1000,offset:off})});const a=await r.json();out.push(...a.filter(x=>x.id||x.metadata));if(a.length<1000)break}return out}
const pkGet=()=>{try{return new Set(JSON.parse(localStorage.getItem('conti.pdfknown')||'[]'))}catch(e){return new Set()}},pkSet=s=>{try{localStorage.setItem('conti.pdfknown',JSON.stringify([...s]))}catch(e){}};
async function pdfSync(){if(pdfBusy||!sbOn()||sbKind!=='dek'||mode==='demo')return;pdfBusy=true;pdfErr='';const uid=SB.get().uid;let up=0,down=0,miss=0;
  try{const rem=new Set((await pdfList()).map(x=>x.name));const known=pkGet(),mine=new Map();for(const d of [...S.doc,...payDocs()])mine.set(await pdfName(d.id),d);
    for(const [nm,d] of mine){let loc=null;try{loc=await idb.get('pdf:'+d.id)}catch(e){}
      if(loc&&!rem.has(nm)){if(loc.byteLength>48e6)continue;const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},sbKey,loc));const body=new Uint8Array(12+ct.length);body.set(iv);body.set(ct,12);
        await sbRaw('object/pdf/'+uid+'/'+nm,{method:'POST',headers:{'Content-Type':'application/octet-stream','x-upsert':'true'},body});rem.add(nm);up++}
      else if(!loc&&!rem.has(nm)&&(d.pdf||d.kb))miss++;
      else if(!loc&&rem.has(nm)){const b=new Uint8Array(await (await sbRaw('object/authenticated/pdf/'+uid+'/'+nm)).arrayBuffer());let pt;try{pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},sbKey,b.slice(12)))}catch(e){continue}
        await idb.set('pdf:'+d.id,pt);down++}
      known.add(nm)}
    const gone=[...rem].filter(nm=>!mine.has(nm)&&known.has(nm));if(gone.length){await sbRaw('object/pdf',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:gone.map(n=>uid+'/'+n)})});for(const n of gone){known.delete(n);rem.delete(n)}}
    pkSet(known);pdfN=[...rem].filter(n=>mine.has(n)).length;pdfMiss=miss;if(down)renderAll()}
  catch(e){pdfErr=e.message}finally{pdfBusy=false;sbStatus()}}
async function pdfWipe(){if(!SB.get()?.uid)return;const uid=SB.get().uid;let a;try{a=await pdfList()}catch(e){if(e.status===400||e.status===404)return;throw e}if(a.length)await sbRaw('object/pdf',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:a.map(x=>uid+'/'+x.name)})})}
(async()=>{try{sbKey=await idb.get('synckey')||null;sbKind=await idb.get('synckind')||'pw'}catch(e){}
  if(RECOV&&RECOV.err){setTimeout(()=>toast('Il link per cambiare la password è scaduto o già usato: chiedine un altro.'),800)}
  else if(RECOV){try{sbSess({access_token:RECOV.at,refresh_token:RECOV.rt,expires_in:RECOV.exp});const u=await sbFetch('/auth/v1/user');SB.set({...SB.get(),uid:u.id,email:u.email,recover:1});sbKey=null}catch(e){SB.set(null);setTimeout(()=>toast('Non riesco ad aprire il link: '+e.message),800)}}
  renderSB();if(SB.get()?.recover)setTimeout(()=>{go('impostazioni');showRecover()},700);else setTimeout(()=>syncNow(false),1500)})();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-sbLast>20000)syncNow(false)});
window.syncNow=syncNow;window.merge3=merge3;window.mergeFirst=mergeFirst;

/* ---- Copia completa dei dati e cancellazione dell'account ---- */
async function fullBackup(){const pdf={};for(const d of [...S.doc,...payDocs()]){try{const b=await idb.get('pdf:'+d.id);if(b)pdf[d.id]=sb64(b)}catch(e){}}
  const imp={};for(const k of ['conti.inizio','conti.tema','conti.stile','conti.risp','conti.rng','conti.prev'])try{const v=localStorage.getItem(k);if(v!=null)imp[k]=v}catch(e){}
  const o={app:'Conti',formato:1,esportato:new Date().toISOString(),dati:snap(),pdf,impostazioni:imp};
  return offer('conti-dati-'+today()+'.json',JSON.stringify(o),'application/json')}
async function restoreBackup(o){const old=S;S={acc:[],tx:[],bud:[],rule:[],doc:[],ric:[],...o.dati};normAll();mode='local';
  for(const [id,b] of Object.entries(o.pdf||{}))try{await idb.set('pdf:'+id,sunb64(b))}catch(e){}
  for(const [k,v] of Object.entries(o.impostazioni||{}))if(/^conti\./.test(k))try{localStorage.setItem(k,v)}catch(e){}
  persist();renderAll();toast(`Copia ripristinata: ${S.tx.length} movimenti`,()=>{S=old;persist();renderAll()})}
$('#dlAll').onclick=()=>fullBackup().then(()=>toast('Copia dei dati pronta'),e=>toast('Non riesco a creare la copia: '+e.message));
$('#bkIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const o=JSON.parse(await f.text());if(o.app!=='Conti'||!o.dati)throw new Error('non è una copia di Conti');await restoreBackup(o)}catch(er){toast('Non riesco a ripristinare: '+er.message)}};
async function deleteEverything(){const s=SB.get();let note='';
  if(sbOn()){await pdfWipe().catch(()=>{});await wDrop().catch(()=>{});try{await sbFetch('/rest/v1/rpc/delete_my_account',{method:'POST',body:'{}'})}catch(e){if(e.status===404||/delete_my_account|PGRST202/i.test(e.message+e.code)){await sbFetch('/rest/v1/vault?user_id=eq.'+encodeURIComponent(s.uid),{method:'DELETE'});note=' (sul server resta solo l\'email di accesso)'}else throw e}}
  SB.set(null);sbKey=null;try{await idb.clear()}catch(e){}
  try{for(const k of Object.keys(localStorage))if(/^conti\./.test(k))localStorage.removeItem(k)}catch(e){}
  try{sessionStorage.setItem('conti.bye','Account e dati cancellati'+note)}catch(e){}location.replace(location.pathname+'#home');location.reload()}
try{const bye=sessionStorage.getItem('conti.bye');if(bye){sessionStorage.removeItem('conti.bye');setTimeout(()=>toast(bye),600)}}catch(e){}

checkVer();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkVer()});
if(location.search.includes('v='))history.replaceState(null,'',location.pathname+location.hash);
if('serviceWorker' in navigator&&location.protocol==='https:'){const had=!!navigator.serviceWorker.controller;let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl){rl=true;location.reload()}});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{const up=()=>reg.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')up()});setInterval(up,30*60*1000)}).catch(()=>{})}

