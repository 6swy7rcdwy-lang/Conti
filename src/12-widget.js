/* ---- Widget per iPhone (app Scriptable) ----
   Il widget è lo script conti-widget.js: l'app lo consegna già compilato con un codice (tok) e una chiave (key) solo suoi,
   che stanno in S.ric come {k:'widget',v:'on',r:{tok,key}} e si sincronizzano con il resto.
   Online ci sono solo il riepilogo e le spese in attesa, cifrati con quella chiave (tabelle widget e widget_in, supabase/widget.sql).
   Le spese scritte dal widget diventano movimenti con t.vl; quando arriva l'estratto si uniscono al movimento della banca (volo()). */
const wCfg=()=>((S.ric||[]).find(x=>x.k==='widget'&&x.r&&x.r.tok&&x.r.key)||{}).r||null;
let wBusy=false,wErr='',wSrc='';
const wHex=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',te_.encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const wKey=c=>dekImp(sunb64(c.key));
const wMsg=e=>/^(PGRST20[245]|42P01)$/.test(e.code||'')?'sul server manca lo spazio per il widget (va eseguito lo SQL del widget)':e.message;
const wTaken={get(){try{return new Set(JSON.parse(localStorage.getItem('conti.wtaken')||'[]'))}catch(e){return new Set()}},set(s){try{localStorage.setItem('conti.wtaken',JSON.stringify([...s].slice(-300)))}catch(e){}}};
/* Gli stessi numeri della Home, sempre del mese di oggi */
function widgetSummary(){if(mode==='demo'||!S.tx.length)return null;const td=today(),m=td.slice(0,7),H=homePlan(m),P=H.P;
  const next=ricAll().filter(it=>it.tipo==='uscita').flatMap(it=>ricDates(it,td,isoAdd(td,45)).map(d=>({d,n:String(it.name).slice(0,40),c:it.amt}))).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:b.c-a.c).slice(0,3);
  return{m,puoi:P.big<0?Math.min(P.big,P.end):P.big,parte:P.st.inc-P.st.out,next}}
// Spesa scritta dal widget -> movimento. I contanti non si contano: sono già nel prelievo.
function widgetTx(id,o){const a=Math.round(+o.a),d=toISO(o.d);if(!(a>0&&a<1e9)||!d)return null;const w=String(o.w||'').trim().slice(0,120),n=String(o.n||'').trim().slice(0,300);
  // una spesa scritta a mano è una spesa: «ricarica telefono» non deve finire tra i giroconti
  let cat=guessCat((w+' '+n).trim(),'uscita');if(/^(Giroconto|Contanti|Investimenti|Acquisto casa|Mutuo e prestiti)$/.test(cat))cat='Altro';
  return normTx({id,data:d,tipo:'uscita',importo:a/100,descrizione:w||n.slice(0,120)||'Spesa dal widget',nota:w?n:n.length>120?n:'',categoria:cat,conto:'',vl:true,escluso:!!o.c})}
/* Parte dopo ogni sincronizzazione riuscita: prende le spese in attesa e aggiorna il riepilogo */
async function widgetSync(){const c=wCfg();if(!c||wBusy||mode==='demo'||!sbOn())return;wBusy=true;wErr='';
  try{const key=await wKey(c),rows=await sbFetch('/rest/v1/widget_in?select=id,data')||[],have=new Set(),taken=wTaken.get(),del=[],add=[],wait=[];
    for(const t of S.tx){have.add(t.id);if(t.vlo)have.add(t.vlo.id)}
    for(const r of rows){if(have.has(r.id)||taken.has(r.id)){del.push(r.id);continue} // già presa: i dati sono stati appena sincronizzati, qui non serve più
      let t=null;try{t=widgetTx(r.id,JSON.parse(td_.decode(await aesD(key,JSON.parse(r.data)))))}catch(e){}
      if(t){add.push(t);wait.push(r.id);taken.add(r.id)}else del.push(r.id)}
    if(add.length){S.tx.push(...add);try{reconcile()}catch(e){console.warn(e)}await idb.set('dati',JSON.parse(JSON.stringify(S)));wTaken.set(taken);save('tx');renderAll();toast(add.length===1?`Dal widget: ${add[0].descrizione}, ${fm(ct(add[0].importo))}`:`Dal widget: ${add.length} spese aggiunte`)}
    if(del.length)await sbFetch('/rest/v1/widget_in?id=in.('+del.join(',')+')',{method:'DELETE'});
    const s=widgetSummary();if(s){s.ids=wait;const txt=JSON.stringify(s),sig=c.tok.slice(0,8)+txt;let last={};try{last=JSON.parse(localStorage.getItem('conti.wlast')||'{}')}catch(e){}
      if(last.sig!==sig||Date.now()-last.t>36e5){await wPut(c,key,{...s,t:Date.now()});try{localStorage.setItem('conti.wlast',JSON.stringify({sig,t:Date.now()}))}catch(e){}}}}
  catch(e){wErr=wMsg(e)}finally{wBusy=false;renderWidget()}}
async function wPut(c,key,s){const uid=SB.get().uid,data=JSON.stringify(await aesE(key,te_.encode(JSON.stringify(s)))),tok=await wHex(c.tok);
  await sbFetch('/rest/v1/widget?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:uid,tok,data,updated_at:new Date().toISOString()})})}
const wDrop=()=>{try{localStorage.removeItem('conti.wlast')}catch(e){}return sbFetch('/rest/v1/widget?user_id=eq.'+encodeURIComponent(SB.get()?.uid||''),{method:'DELETE'})};
async function widgetOn(){const c={tok:sb64(crypto.getRandomValues(new Uint8Array(32))),key:sb64(crypto.getRandomValues(new Uint8Array(32)))};
  await wPut(c,await wKey(c),{...(widgetSummary()||{}),t:Date.now()});ricPut('widget','on',c)}
async function widgetOff(){await wDrop();ricPut('widget','')}
const widgetScript=(src,c)=>src.replace('__URL__',SB.cfg().url).replace('__APIKEY__',SB.cfg().key).replace('__TOK__',c.tok).replace('__KEY__',c.key);
function renderWidget(){const el=$('#wgBox');if(!el)return;const c=wCfg(),sm=$('#wgSub');if(sm)sm.textContent=c&&sbOn()?'Attivo':'Quanto puoi spendere e spese al volo, dalla schermata Home';
  if(!sbOn()){el.innerHTML='<p class="note" style="margin:0">Per il widget serve l\'account: accedi qui sopra, in Account, poi torna qui.</p>';return}
  if(mode==='demo'){el.innerHTML='<p class="note" style="margin:0">Prima importa un estratto conto: il widget mostra i tuoi numeri.</p>';return}
  if(!c){el.innerHTML=`<p class="note" style="margin:0 0 12px">Mostra quanto puoi ancora spendere, quanto hai messo da parte nel mese e la prossima scadenza. Toccandolo aggiungi una spesa con una nota. Funziona con Scriptable, un'app gratuita. Online va solo un piccolo riepilogo, cifrato.</p><div class="row" style="margin:0"><button type="button" class="pri" id="wgOn">Attiva il widget</button></div><p class="note" id="wgMsg" style="margin:8px 0 0"></p>`;
    $('#wgOn').onclick=async e=>{const b=e.currentTarget;b.disabled=true;$('#wgMsg').textContent='Preparo il widget…';try{await widgetOn();renderWidget()}catch(er){b.disabled=false;$('#wgMsg').textContent='Non riesco ad attivarlo: '+wMsg(er)}};return}
  if($('#wgCopy')){$('#wgErr').textContent=wErr?'Widget non aggiornato: '+wErr:'';return}
  el.innerHTML=`<ol class="wgl"><li>Installa <a class="link" href="https://apps.apple.com/app/id1405459188" target="_blank" rel="noopener">Scriptable</a> dall'App Store.</li>
      <li><button type="button" class="pri" id="wgCopy" disabled>Copia lo script</button></li>
      <li>In Scriptable tocca <b>+</b>, incolla, dai allo script il nome <b>Conti</b> e avvialo con <b>▶</b>.</li>
      <li>Nella schermata Home tieni premuto su uno spazio vuoto, aggiungi un widget di <b>Scriptable</b>, poi tienilo premuto, scegli <b>Modifica widget</b> e in Script metti <b>Conti</b>.</li></ol>
    <p class="note" style="margin:12px 0 0">Lo script contiene la chiave del tuo widget: non mandarlo a nessuno. I numeri sono quelli dell'ultima volta che hai aperto Conti, meno le spese aggiunte dal widget. Le spese in contanti restano annotate ma non si contano, perché sono già nel prelievo.</p>
    <p class="note" id="wgErr" style="margin:8px 0 0">${wErr?esc('Widget non aggiornato: '+wErr):''}</p>
    <div class="row" style="margin:8px 0 0"><button type="button" class="ghost danger" id="wgOff">Disattiva il widget</button></div>`;
  const cp=$('#wgCopy');const ready=()=>{cp.disabled=false};
  if(wSrc)ready();else fetch('conti-widget.js?v='+encodeURIComponent(APPV)).then(r=>{if(!r.ok)throw 0;return r.text()}).then(s=>{wSrc=s;ready()}).catch(()=>{$('#wgErr').textContent='Non riesco a caricare lo script: controlla la connessione e riapri l\'app.'});
  cp.onclick=()=>{const cc=wCfg();if(!cc)return;navigator.clipboard.writeText(widgetScript(wSrc,cc)).then(()=>toast('Script copiato: ora incollalo in Scriptable'),()=>toast('Non riesco a copiare lo script: riprova'))};
  $('#wgOff').onclick=async e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Sicuro? Tocca di nuovo';return}try{await widgetSync();await widgetOff();el.innerHTML='';renderWidget();toast('Widget disattivato: lo script non funziona più')}catch(er){toast('Non riesco a disattivarlo: '+wMsg(er))}}}

/* Spese scritte al volo e poi arrivate con l'estratto: stesso importo, da 1 giorno prima a 7 giorni dopo.
   Resta il movimento della banca, con la nota; l'originale sta in x.vlo, così si può tornare indietro. */
function volo(){let n=0;const L=S.tx.filter(t=>t.vl&&t.tipo==='uscita'&&!t.escluso).sort((a,b)=>a.data.localeCompare(b.data));if(!L.length)return 0;
  const bank=S.tx.filter(t=>t.origine&&t.tipo==='uscita'&&!t.vlo&&!t.id.startsWith(CDX)&&t.categoria!=='Giroconto'),used=new Set(),gone=new Set();
  const cand=[];for(const t of L)for(const x of bank){if(ct(x.importo)!==ct(t.importo)||(t.conto&&t.conto!==x.conto)||(t.vn||[]).includes(x.id))continue;const g=dDiff(x.data,t.data);if(g<-1||g>7)continue;
    const A=dupWords(t.descrizione+' '+t.nota),B=dupWords(x.descrizione);cand.push({t,x,w:[...A].some(w=>B.has(w))?0:1,g:Math.abs(g)})}
  cand.sort((a,b)=>a.w-b.w||a.g-b.g);
  for(const {t,x} of cand){if(used.has(x.id)||gone.has(t.id))continue;used.add(x.id);gone.add(t.id);n++;
    x.vlo={...t,xn:x.nota,xc:x.categoria,xm:!!x.man};const txt=[t.descrizione==='Spesa dal widget'?'':t.descrizione,t.nota].filter(Boolean).join(' · ');x.nota=[x.nota,txt].filter(Boolean).join(' · ');if(t.tr&&!x.tr)x.tr=t.tr;
    if(!x.man&&t.categoria&&t.categoria!=='Altro'&&(t.man||x.categoria==='Altro')){x.categoria=t.categoria;x.man=true}}
  if(n){S.tx=S.tx.filter(t=>!gone.has(t.id));setTimeout(()=>{if(mode==='local')save('tx')},0)}return n}
// l'originale com'era prima dell'unione
const voloBack=x=>{const {xn,xc,xm,...o}=x.vlo;return normTx(o)};
function voloSplit(id){const x=S.tx.find(t=>t.id===id);if(!x||!x.vlo)return;const o=x.vlo,t=voloBack(x);t.vn=[...(t.vn||[]),x.id];x.nota=o.xn||'';x.categoria=o.xc||x.categoria;if(o.xm)x.man=true;else delete x.man;if(o.tr&&x.tr===o.tr)delete x.tr;delete x.vlo;S.tx.push(t);try{reconcile()}catch(e){console.warn(e)}save('tx');renderAll();closeSheet();toast('Separate: ora sono due spese diverse')}
// scritte dal widget e mai trovate: tutti i conti usati in quel periodo hanno già estratti che coprono quei giorni
function voloLost(){const L=S.tx.filter(t=>t.vl&&t.tipo==='uscita'&&!t.escluso);if(!L.length)return[];
  return L.filter(t=>{const last={},near=new Set();for(const x of S.tx){if(!x.origine||(t.conto&&x.conto!==t.conto))continue;if(!(last[x.conto]>=x.data))last[x.conto]=x.data;const g=dDiff(t.data,x.data);if(g>=0&&g<=60)near.add(x.conto)}
    return near.size>0&&[...near].every(c=>dDiff(last[c],t.data)>=10)})}
