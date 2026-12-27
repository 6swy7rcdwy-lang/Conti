/* ---------- state ---------- */
const FILES={acc:['conti.json','conti'],tx:['movimenti.json','movimenti'],bud:['budget.json','budget'],rule:['regole.json','regole'],doc:['documenti.json','documenti']};
let S={acc:[],tx:[],bud:[],rule:[],doc:[]};
let mode='demo';
let cur=today().slice(0,7),shown=50,editTx=null,editAcc=null;

function makeDemo(){
  const D={acc:[],tx:[],bud:[],rule:[],doc:[]};
  [['a1','Conto corrente','corrente',2400],['a2','Carta di credito','carta',0],['a3','Conto risparmio','risparmio',5000],['a4','Contanti','contanti',120]].forEach(([id,nome,tipo,s])=>D.acc.push({id,nome,tipo,saldoIniziale:s}));
  let seed=11;const r=()=>(seed=seed*16807%2147483647)/2147483647;const t0=today(),cm=t0.slice(0,7);
  const add=(data,tipo,importo,descrizione,categoria,conto,contoDest)=>{if(data>t0)return;D.tx.push({id:'e'+D.tx.length,data,tipo,importo:Math.round(importo*100)/100,descrizione,categoria,conto,contoDest:contoDest||'',nota:'',documento:''})};
  for(let k=-7;k<=0;k++){const m=addM(cm,k),d=n=>m+'-'+pad(n),rd=()=>d(2+Math.floor(r()*26));
    add(d(1),'uscita',650,'Affitto','Casa','a1');add(d(27),'entrata',1850,'Stipendio','Stipendio','a1');
    add(d(28),'giroconto',300,'Accantonamento mensile','Giroconto','a1','a3');
    if(k%2===0)add(d(12),'uscita',95+r()*70,'Enel luce e gas','Bollette','a1');
    add(d(15),'uscita',29.9,'Fastweb internet','Bollette','a1');add(d(5),'uscita',13.99,'Netflix','Abbonamenti','a2');add(d(9),'uscita',10.99,'Spotify','Abbonamenti','a2');
    add(d(3),'uscita',39,'Palestra','Salute','a1');add(d(6),'uscita',28+r()*30,'Telepass pedaggi','Trasporti','a1');
    for(const w of [4,11,18,25])add(d(w),'uscita',55+r()*55,['Esselunga','Coop','Lidl'][Math.floor(r()*3)],'Spesa','a2');
    for(let i=0;i<3;i++)add(rd(),'uscita',18+r()*45,['Pizzeria Da Gino','Sushi','Aperitivo','Trattoria'][Math.floor(r()*4)],'Ristoranti','a2');
    add(rd(),'uscita',45+r()*30,'Benzina Q8','Trasporti','a2');add(rd(),'uscita',8+r()*20,'Bar caffè','Ristoranti','a4');
    if(r()<.6)add(rd(),'uscita',20+r()*60,['Cinema','Concerto','Libreria'][Math.floor(r()*3)],'Svago','a2');
    if(r()<.4)add(rd(),'uscita',30+r()*90,['Amazon','Decathlon','Zara'][Math.floor(r()*3)],'Shopping','a2');
    if(k===-2)add(d(14),'uscita',220,'Weekend a Firenze','Viaggi','a2');if(k===-4)add(d(20),'uscita',85,'Visita dentista','Salute','a1');if(k===-1)add(d(19),'entrata',62,'Rimborso spese','Rimborsi','a1');
    const card=D.tx.filter(t=>t.conto==='a2'&&t.data.startsWith(m)).reduce((s,t)=>s+t.importo,0);add(d(28),'giroconto',card,'Saldo carta di credito','Giroconto','a1','a2');
  }
  D.bud=[['Spesa',380],['Ristoranti',140],['Trasporti',120],['Svago',80],['Shopping',100]].map(([categoria,mensile])=>({categoria,mensile}));
  return D;
}

/* ---------- storage ---------- */
const fileText=k=>JSON.stringify({app:'Conti',versione:1,aggiornato:new Date().toISOString(),[FILES[k][1]]:S[k]},null,2);
function normTx(t){const r_=normTx0(t);if(r_.tipo==='entrata'&&/erogaz|netto ricavo|stipula (del )?mutuo/i.test(r_.descrizione)&&r_.categoria!=='Mutuo e prestiti'&&!t._keep&&!r_.man)r_.categoria='Mutuo e prestiti';if(r_.tipo==='uscita'&&!t._keep&&!r_.man&&/compravendita|rogito|saldo prezzo|estinzione anticipata/i.test(r_.descrizione))r_.categoria='Acquisto casa';if(r_.tipo==='uscita'&&!t._keep&&!r_.man&&r_.categoria!=='Giroconto'&&/telepass/i.test(r_.descrizione)&&/addebito diretto|sdd|incasso/i.test(r_.descrizione)&&(S.acc||[]).some(a=>a.tipo==='telepass'&&a.id!==r_.conto))r_.categoria='Giroconto';return r_}
function normTx0(t){return{id:String(t.id||nid()),data:toISO(t.data)||today(),tipo:['entrata','uscita','giroconto'].includes(t.tipo)?t.tipo:'uscita',importo:Math.abs(+t.importo||0),descrizione:String(t.descrizione||''),categoria:String(t.categoria||''),conto:String(t.conto||''),contoDest:String(t.contoDest||''),nota:String(t.nota||''),documento:String(t.documento||''),origine:String(t.origine||''),escluso:!!t.escluso,...(t.man?{man:true}:{}),...(t.rc?{rc:String(t.rc)}:{}),...(t.tr?{tr:String(t.tr)}:{}),...(t.tr&&+t.trv>0?{trv:Math.round(+t.trv*100)/100}:{}),...(t.trno?{trno:true}:{}),...(t.vl?{vl:true}:{}),...(Array.isArray(t.vn)&&t.vn.length?{vn:t.vn.map(String)}:{}),...(t.vlo&&t.vlo.id?{vlo:t.vlo}:{})}}
function normAll(){S.tx=S.tx.map(normTx);try{reconcile()}catch(e){console.warn(e)}S.acc=S.acc.map(a=>({id:String(a.id||nid()),nome:String(a.nome||'Conto'),tipo:ATYPES[a.tipo]?a.tipo:'corrente',saldoIniziale:+a.saldoIniziale||0,noto:a.noto!=null?!!a.noto:!(!+a.saldoIniziale&&(a.tipo==='corrente'||a.tipo==='risparmio')),...(a.anchor&&a.anchor.d?{anchor:{d:String(a.anchor.d),v:+a.anchor.v||0}}:{})}));S.bud=S.bud.filter(b=>b&&b.categoria).map(b=>({categoria:String(b.categoria),mensile:+b.mensile||0}));}
const idb=(()=>{let p;const open=()=>p??=new Promise((ok,ko)=>{const r=indexedDB.open('conti',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
  const run=async(m,f)=>{const d=await open();return new Promise((ok,ko)=>{const t=d.transaction('kv',m);const q=f(t.objectStore('kv'));t.oncomplete=()=>ok(q.result);t.onerror=()=>ko(t.error)})};
  return{get:k=>run('readonly',s=>s.get(k)),set:(k,v)=>run('readwrite',s=>s.put(v,k)),del:k=>run('readwrite',s=>s.delete(k)),clear:()=>run('readwrite',s=>s.clear())}})();
let pT;var dataLoaded=false;
function persist(){if(mode==='demo')return;try{sbSchedule()}catch(e){}clearTimeout(pT);pT=setTimeout(()=>{pT=null;idb.set('dati',JSON.parse(JSON.stringify(S))).catch(e=>toast('Non riesco a salvare sul dispositivo: '+e.message))},200)}
function flushNow(){if(!pT)return;clearTimeout(pT);pT=null;try{idb.set('dati',JSON.parse(JSON.stringify(S))).catch(()=>{})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushNow()});addEventListener('pagehide',flushNow);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persisted().then(p=>p||navigator.storage.persist()).catch(()=>{})}catch(e){}
const timers={};
function save(k){if(mode==='demo')return;persist();storeUI()}
/* ---------- derived ---------- */
const accBy=()=>Object.fromEntries(S.acc.map(a=>[a.id,a]));
const ZERO=()=>'';try{localStorage.removeItem('conti.zero')}catch(e){}
function anchorOf(a){const z=ZERO();if(z)return{d:z+'-01',v:0,incl:true,k:9};const L=[{d:'0000-00-00',v:ct(a.saldoIniziale),incl:true,k:0}];for(const d of S.doc)if(d.conto===a.id&&typeof d.open==='number'&&d.from)L.push({d:d.from,v:ct(d.open),incl:true,k:1});if(a.anchor)L.push({d:a.anchor.d,v:ct(a.anchor.v),incl:false,k:2});
  return L.sort((x,y)=>x.d.localeCompare(y.d)||x.k-y.k).at(-1)}
function balances(upto){const b={},an={};for(const a of S.acc){an[a.id]=anchorOf(a);b[a.id]=an[a.id].v}const on=(id,d)=>{const x=an[id];if(!x)return false;if(upto&&d>upto)return false;return x.incl?d>=x.d:d>x.d};
  for(const t of S.tx){const v=ct(t.importo);if(t.tipo==='entrata'){if(on(t.conto,t.data))b[t.conto]+=v}else if(t.tipo==='uscita'){if(on(t.conto,t.data))b[t.conto]-=v}else{if(on(t.conto,t.data))b[t.conto]-=v;if(t.contoDest&&on(t.contoDest,t.data))b[t.contoDest]+=v}}return b}
function worthAt(m){let w=S.acc.reduce((s,a)=>s+ct(a.saldoIniziale),0);for(const t of S.tx){if(t.data.slice(0,7)>m)continue;const v=ct(t.importo);if(t.tipo==='entrata')w+=v;else if(t.tipo==='uscita')w-=v;else if(!t.contoDest)w-=v}return w}
let START_='0000-00-00';
function autoStart(){const ms=[...new Set(S.tx.filter(t=>!internal(t)).map(t=>t.data.slice(0,7)))].sort();if(!ms.length)return'0000-00-00';const last=ms.at(-1);const f=ms.find(m=>fullMonth(m,last))||ms[0];return f+'-01'}
function calcStart(){let v='';try{v=localStorage.getItem('conti.inizio')||''}catch(e){}START_=/^\d{4}-\d{2}-\d{2}$/.test(v)?v:autoStart();return START_}
function monthStats(m){return rcGet('ms|'+m,()=>monthStats0(m))}
function monthStats0(m){const r={inc:0,out:0,cat:{},icat:{},toSave:0,inv:0,rimb:0};const A=accBy(),P=pairs(),RF=[];
  for(const t of S.tx){if(!t.data.startsWith(m))continue;const v=ct(t.importo);
    if(t.categoria==='Investimenti'&&!t.escluso&&t.tipo!=='giroconto'){const sg=t.tipo==='uscita'?v:-v;r.inv+=sg;r.toSave+=sg;continue}
    if(t.tr&&!t.trv)continue;
    if(t.tipo==='entrata'&&t.categoria==='Rimborsi'&&!internal(t)){RF.push([t.rc||'',v]);continue}
    if(internal(t)){const dest=t.tipo==='giroconto'?A[t.contoDest]:(t.tipo==='entrata'?A[t.conto]:null);if((dest&&(dest.tipo==='risparmio'||dest.tipo==='investimenti'))||(t.tipo==='uscita'&&!P[t.id]&&/\bpac\b|invest|risparmi|salvadanai|fondo pensione/i.test(t.descrizione)))r.toSave+=v;continue}
    if(t.tipo==='entrata'){const w=txIn(t);r.inc+=w;r.icat[t.categoria||'Altre entrate']=(r.icat[t.categoria||'Altre entrate']||0)+w}else{r.out+=v;const c=t.categoria||'Altro';r.cat[c]=(r.cat[c]||0)+v}}
  // rimborsi e resi: tolgono la spesa della loro categoria (o di Altro); l'eventuale eccedenza conta come entrata
  for(const [c0,v] of RF){let left=v;for(const c of [c0,'Altro'].filter(Boolean)){const take=Math.min(left,Math.max(0,r.cat[c]||0));if(take){r.cat[c]-=take;r.out-=take;r.rimb+=take;left-=take}if(!left)break}
    if(left){r.inc+=left;r.icat['Rimborsi']=(r.icat['Rimborsi']||0)+left}}
  for(const c in r.cat)if(r.cat[c]<=0)delete r.cat[c];
  return r}

