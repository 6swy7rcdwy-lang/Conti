/* ---------- PDF import ---------- */
const PDFV='lib/';
const loadScript=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>ko(new Error('Non riesco a caricare il lettore PDF'));document.head.append(s)});
let pdfP=null;const getPdf=()=>pdfP??=(async()=>{await loadScript(PDFV+'pdf.min.js');await loadScript(PDFV+'pdf.worker.min.js');window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFV+'pdf.worker.min.js';return window.pdfjsLib})();
async function pdfRead(bytes,maxImg){const lib=await getPdf();const doc=await lib.getDocument({data:bytes.slice(),isEvalSupported:false}).promise;const lines=[],rows=[];
  for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();const its=tc.items.filter(it=>it.str&&it.str.trim()).map(it=>{const t=it.transform,rot=Math.abs(t[1])>Math.abs(t[0]);return{x:rot?(t[1]>0?t[5]:-t[5]):t[4],y:rot?(t[1]>0?-t[4]:t[4]):t[5],w:it.width||0,s:it.str}}).sort((a,b)=>b.y-a.y||a.x-b.x);
    const pr=[];for(const it of its){const r=pr.find(r=>Math.abs(r.y-it.y)<=3.5);if(r)r.items.push(it);else pr.push({y:it.y,items:[it]})}
    for(const r of pr){r.items.sort((a,b)=>a.x-b.x);rows.push(r.items);lines.push(r.items.map(i=>i.s).join('  '))}lines.push('--- fine pagina '+p+' ---');rows.push(null)}
  const text=lines.join('\n');const imgs=[];
  if(text.replace(/---.*---/g,'').trim().length<150&&maxImg){for(let p=1;p<=Math.min(doc.numPages,maxImg);p++){const pg=await doc.getPage(p);const vp=pg.getViewport({scale:1.6});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;imgs.push(await new Promise(r=>c.toBlob(r,'image/jpeg',.85)))}}
  return{text,rows,imgs,pages:doc.numPages}}
const MONS={gen:1,feb:2,mar:3,apr:4,mag:5,giu:6,lug:7,ago:8,set:9,ott:10,nov:11,dic:12};
const AMT_RE=/^([+-]?)(?:€)?(\d{1,3}(?:[.'’]\d{3})+|\d+)(,\d{2})(?:€|eur)?(-?)$/i;
function amtOf(w){const m=w.replace(/\s/g,'').match(AMT_RE);if(!m)return null;return{v:parseFloat(m[2].replace(/[.'’]/g,'')+'.'+m[3].slice(1)),sign:m[1]==='-'||m[4]==='-'?-1:m[1]==='+'?1:0}}
function words(row){const out=[];for(const it of row){const parts=it.s.split(/\s+/).filter(Boolean);const tot=it.s.length||1;let off=0;for(const p of parts){const k=it.s.indexOf(p,off);out.push({s:p,x:it.x+(it.w||tot*5)*((k+p.length/2)/tot)});off=k+p.length}}
  const m=[];for(let i=0;i<out.length;i++){const w=out[i];if((w.s==='-'||w.s==='+')&&out[i+1]&&amtOf(out[i+1].s)){out[i+1].s=w.s+out[i+1].s;continue}if(/^(€|eur|euro)$/i.test(w.s))continue;m.push(w)}return m}
function dateAt(ws,i){const w=ws[i]?.s;if(!w)return null;let m=w.match(/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?$/);if(m&&+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31)return{d:+m[1],mo:+m[2],y:m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):0,n:1};
  m=w.match(/^(\d{1,2})$/);const mo=ws[i+1]&&MONS[ws[i+1].s.slice(0,3).toLowerCase()];if(m&&mo){const y=ws[i+2]&&/^\d{4}$/.test(ws[i+2].s)?+ws[i+2].s:0;return{d:+m[1],mo,y,n:y?3:2}}
  m=w.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m)return{d:+m[3],mo:+m[2],y:+m[1],n:1};return null}
const IN_RE=/accredit|stipend|emolument|a vostro favore|\bvs\.? favore|v\/s favore|bonifico in (?:entrata|arrivo)|a tuo favore|bonifico a favore|bonifico ricevuto|rimborso|interessi creditori|versamento|ricarica ricevuta|storno/i;
const SKIP_RE=/saldo\s+(iniziale|finale|contabile|disponibile|precedente|al\b)|^totale|totale (movimenti|addebiti|accrediti|uscite|entrate)|riporto/i;
// Lista movimenti carta esportata dal portale (colonne: data acquisto, data registrazione, descrizione, importo originale, importo EURO, commissioni, valuta). Importi col punto decimale, negativo = spesa.
function cardListParse(text){if(!/lista movimenti/i.test(text)||!/data acquisto/i.test(text)||!/registrazione/i.test(text)||!/importo\s+euro|\beuro\b/i.test(text))return null;
  const L=text.split('\n').map(l=>l.trim());let i=L.findIndex(l=>/^lista movimenti$/i.test(l));if(i<0)return null;const end=L.findIndex((l,k)=>k>i&&/^totale movimenti\b/i.test(l));const stop=end<0?L.length:end;
  const DT=/^(\d{2})\/(\d{2})\/(\d{4})\b/,NUM=/^[+-]?\d{1,3}(,\d{3})*\.\d{2}$|^[+-]?\d+\.\d{2}$/,TIME=/^\d{1,2}:\d{2}(:\d{2})?$/;const items=[];let cur=null;
  const num=w=>parseFloat(w.replace(/,/g,''));
  for(let k=i+1;k<stop;k++){const l=L[k];if(!l||/^(data|data acquisto|registrazione)\b/i.test(l))continue;let ws=l.split(/\s{2,}|\s(?=[+-]?\d[\d,]*\.\d{2}\b)/).map(x=>x.trim()).filter(Boolean);
    const m=l.match(DT);if(m){cur={date:`${m[3]}-${m[2]}-${m[1]}`,desc:[],nums:[]};items.push(cur);ws=ws.slice(1);if(ws[0]&&DT.test(ws[0]))ws=ws.slice(1)}
    if(!cur)continue;for(const w of ws){if(TIME.test(w)||/^[A-Z]{3}$/.test(w)&&cur.nums.length&&/^(EUR|USD|GBP|CHF)$/.test(w))continue;if(NUM.test(w)){cur.nums.push(num(w));continue}const t=w.replace(/^\d{1,2}:\d{2}(:\d{2})?\s+/,'');if(t&&!TIME.test(t))cur.desc.push(t)}}
  const out=[];for(const it of items){if(it.nums.length<2)continue;const eur=it.nums[1],fee=it.nums[2]||0;const v=Math.round((Math.abs(eur)+Math.abs(fee))*100)/100;if(!v)continue;
    out.push({date:it.date,desc:it.desc.join(' ').replace(/\s{2,}/g,' ').trim()||'Movimento carta',amount:v,type:eur<0?'out':'in'})}
  if(!out.length)return null;const hm=text.match(/intestatario\s+([A-ZÀ-Ù' ]{5,60})\n/i);
  return{holder:hm?hm[1].trim():'',kind:'carta',issuer:'',account_hint:'Carta di credito',period:'',opening_balance:null,items:out.map(x=>({...x,desc:cleanDesc(x.desc)}))}}
function fallbackParse(text,rows){{const cl=cardListParse(text);if(cl)return cl}rows=rows||text.split('\n').map(l=>l.trim()?[{x:0,w:l.length*5,s:l}]:null);
  let cols=null,obX=null,ob=null;const years={};const items=[];let last=null,cont=0;
  for(const row of rows){if(!row){last=null;continue}const ws=words(row);if(!ws.length)continue;
    const low=ws.map(w=>w.s.toLowerCase());const colX=re=>{const i=low.findIndex(s=>re.test(s));return i<0?null:ws[i].x};
    if(obX==null){const si=low.findIndex((w,i)=>w==='saldo'&&low[i+1]==='iniziale');if(si>=0)obX=ws[si].x}else if(ob==null){const z=ws.map(w=>({x:w.x,a:amtOf(w.s)})).filter(z=>z.a).sort((a,b)=>Math.abs(a.x-obX)-Math.abs(b.x-obX))[0];if(z&&Math.abs(z.x-obX)<80)ob=z.a.v*(z.a.sign<0?-1:1)}const dx=colX(/^(dare|addebiti|addebito|uscite|uscita|importo\s*dare)$/),ax=colX(/^(avere|accrediti|accredito|entrate|entrata)$/);if(dx!=null&&ax!=null){cols={dare:dx,avere:ax,saldo:colX(/^saldo$/)};last=null;continue}
        let di=-1,dt=null;for(let i=0;i<Math.min(8,ws.length);i++){dt=dateAt(ws,i);if(dt){di=i;break}}
    const amts=ws.map((w,i)=>({i,x:w.x,a:amtOf(w.s)})).filter(z=>z.a);
    if(!dt){if(last&&!amts.length&&cont<3){const t=ws.map(w=>w.s).join(' ');if(t.length<90&&!SKIP_RE.test(t)&&!/^pag(ina|\.)/i.test(t)){last.desc+=' '+t;cont++}}continue}
    if(!amts.length){if(last&&cont<3&&di>=0&&di<=1){const t=ws.map(w=>w.s).join(' ');if(t.length<90&&!SKIP_RE.test(t)){last.desc+=' '+t;cont++;continue}}last=null;continue}
    if(dt.y)years[dt.y]=(years[dt.y]||0)+1;
    let j=di+dt.n;const d2=dateAt(ws,j);if(d2)j+=d2.n;
    const desc=ws.slice(j).filter(w=>!amtOf(w.s)&&!/^\d{1,2}:\d{2}(:\d{2})?$/.test(w.s)).map(w=>w.s).join(' ').trim();if(!desc||SKIP_RE.test(desc)){last=null;continue}
    let pick=amts[0],type=null;
    if(cols){const near=z=>{const c=[['out',cols.dare],['in',cols.avere],['saldo',cols.saldo]].filter(c=>c[1]!=null).sort((a,b)=>Math.abs(a[1]-z.x)-Math.abs(b[1]-z.x));return c[0][0]};const mv=amts.map(z=>({z,k:near(z)})).filter(o=>o.k!=='saldo');if(mv.length){pick=mv[0].z;type=mv[0].k}}
    if(!type)type=pick.a.sign<0?'out':pick.a.sign>0?'in':IN_RE.test(desc)?'in':'out';
    if(!pick.a.v)continue;last={dt,desc,amount:pick.a.v,type,sg:cols?0:pick.a.sign};items.push(last);cont=0}
  const yTop=+Object.keys(years).sort((a,b)=>years[b]-years[a])[0]||+today().slice(0,4);const ty=today();
  const out=items.map(it=>{let y=it.dt.y||yTop;let iso=y+'-'+pad(it.dt.mo)+'-'+pad(it.dt.d);if(!it.dt.y&&iso>ty)iso=(y-1)+iso.slice(4);return{date:iso,desc:it.desc.replace(/\s{2,}/g,' '),amount:it.amount,type:it.type,sg:it.sg}});
  const obm=text.match(/saldo\s+(?:iniziale|precedente|contabile iniziale)\s*(?:al\s+\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4})?[^\d\n-]{0,40}(-?[\d.]+,\d{2})/i);if(ob==null&&obm)ob=parseAmt(obm[1]);
  const hc={};for(const l of text.split('\n').slice(0,80)){const m=l.match(/(?:^|cliente|intestatario|titolare|contratto:?|conti? corrent[ei]|nome:?)\s*([A-ZÀ-Ù]{3,})\s+([A-ZÀ-Ù]{3,})(?:\s|$)/);const kw=/(cliente|intestatario|titolare|contratto:?|conti? corrent[ei]|nome:?)\s*[A-ZÀ-Ù]{3,}\s+[A-ZÀ-Ù]{3,}/.test(l)?5:1;if(m&&!/ESTRATTO|CONTO|SALDO|DATA|BANCA|CARTA|TOTALE|NOTA|SPESE|MOVIMENTI|VIA/.test(m[1]+m[2])&&!HOLD_STOP.test(m[1])&&!HOLD_STOP.test(m[2])){const k=m[1]+' '+m[2];hc[k]=(hc[k]||0)+kw}}
  const holder=Object.keys(hc).sort((a,b)=>hc[b]-hc[a])[0];
  if(holder){const [h1,h2]=holder.toLowerCase().split(' ');for(const it of out){const d=it.desc.toLowerCase();if(d.includes(h1)&&d.includes(h2)&&/bonific|pagamento|disposizione|giroconto|trasferimento|ricarica/.test(d))it.category='Giroconto'}}
  {const hd=new Set(out.filter(i=>i.type==='out'&&/compravendita|rogito|saldo prezzo|estinzione anticipata/i.test(i.desc)).map(i=>i.date));for(const it of out)if(it.type==='out'&&hd.has(it.date)&&(it.amount>=5000||/compravendita|rogito|saldo prezzo|estinzione anticipata/i.test(it.desc)))it.category='Acquisto casa'}
  for(const it of out)it.desc=cleanDesc(it.desc);
  const head=text.slice(0,3000).toLowerCase();const iss=ISSUERS.map(([re,n])=>{const m=head.search(re);return[m,n]}).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>[null,x[1]])[0];const issuer=iss?iss[1]:'';
  let kind=/carta di credito|estratto conto carta|bankamericard|nexi|american express|cartimpronta|data acquisto/.test(head.slice(0,1500))&&!/movimenti globali|conto corrente|conti correnti|saldo contabile|data contabile/.test(head.slice(0,1500))?'carta':/telepass|pedagg/.test(head.slice(0,1500))&&!/movimenti globali|conto corrente|estratto conto|credito cooperativo|banca|bank/.test(head.slice(0,1500))?'telepass':'estratto conto';
  if(kind==='carta'){const m=text.match(/saldo precedente[^\n\d]{0,30}?([\d.]+,\d{2})/i);ob=m?-parseAmt(m[1]):null}else if(kind!=='estratto conto')ob=null;if(kind==='carta'){for(const it of out)if(it.sg)it.type=it.sg<0?'in':'out'}
  // estratto conto con le uscite segnate «-»: un importo senza segno è un'entrata (es. «Erogazione mutuo», «Bonifico a vs favore»)
  else if(out.filter(i=>i.sg<0).length>=Math.max(3,out.filter(i=>!i.sg).length*1.5))for(const it of out)if(it.sg===0)it.type='in';
  for(const it of out)delete it.sg;let res=out;if(kind==='telepass'&&out.length>2&&out.filter(i=>/pedaggio|parcheggio|sosta|area c|traghett/i.test(i.desc)).length>=out.length*.6){const tot=Math.round(out.reduce((a,i)=>a+(i.type==='out'?i.amount:-i.amount),0)*100)/100;const ds=out.map(i=>i.date).sort();res=[{date:ds.at(-1),desc:`Telepass pedaggi e soste (${out.length} transiti, ${dLab(ds[0])} - ${dLab(ds.at(-1))})`,amount:tot,type:'out',category:'Trasporti'}]}
  return{holder:holder||'',kind,issuer:kind==='telepass'?'Telepass':issuer,account_hint:kind==='telepass'?'Telepass':issuer?issuer+(kind==='carta'&&!/carta|card/i.test(issuer)?' carta':''):kind==='carta'?'Carta di credito':'Conto corrente',period:'',opening_balance:ob,items:res}}
const ISSUERS=[[/revolut/,'Revolut'],[/credito cooperativo|\bbcc\b/,'BCC'],[/intesa sanpaolo/,'Intesa Sanpaolo'],[/unicredit/,'UniCredit'],[/fineco/,'Fineco'],[/bper/,'BPER'],[/banco bpm/,'Banco BPM'],[/poste ?italiane|bancoposta/,'BancoPosta'],[/\bn26\b/,'N26'],[/\bhype\b/,'Hype'],[/\bing\b/,'ING'],[/mediolanum/,'Mediolanum'],[/credem/,'Credem'],[/monte dei paschi|\bmps\b/,'MPS'],[/bankamericard/,'Bankamericard'],[/american express/,'American Express'],[/\bnexi\b/,'Nexi'],[/satispay/,'Satispay'],[/paypal/,'PayPal'],[/telepass/,'Telepass']];
function cleanDesc(d){return d.replace(/^(\S+) \1\b/i,'$1').replace(/\*?INSTANT DEL \d{2}\/\d{2}\/\d{4}( ORE( \d{1,2}:\d{2})?)?/i,'').replace(/\bID\.(BON:)?\s*\S*/gi,'').replace(/SDD (Core|Finanziario|Utenze-Servizi)\S*\s*-?\s*Rich(iesta)?\.?\s*Incass?o?\s*(SEPA)?/i,'Addebito diretto').replace(/Fattura pagata n\.?/i,'').replace(/Bonifico tramite Internet Banking/i,'Bonifico').replace(/\bBEN\b/,'a').replace(/\s+(ID transazione:|Carta:|A: ).*$/i,'').replace(/\b(?=[A-Z0-9]*\d)[A-Z0-9*/.]{12,}\b/g,'').replace(/\*/g,'').replace(/\s{2,}/g,' ').trim().slice(0,110)}
const PROMPT=(text,accs)=>`Sei un contabile domestico italiano. Ti do il testo estratto da un PDF che può essere: estratto conto bancario, estratto carta di credito o prepagata, bolletta (luce, gas, acqua, telefono, internet, rifiuti), estratto Telepass, ricevuta o fattura di un abbonamento, altro.
Estrai i movimenti di denaro.
- Estratto conto o carta: un elemento per ogni movimento elencato. Ignora saldi iniziali/finali, totali e riepiloghi.
- Bolletta, fattura, ricevuta di abbonamento: un solo elemento con il totale da pagare; data = data di addebito o scadenza (altrimenti data di emissione); descrizione = fornitore + servizio + periodo (es. "Enel luce e gas set-ott 2026").
- Telepass: un elemento per ogni addebito periodico (pedaggi, parcheggi, canone), non ogni singolo casello.
- type "out" per uscite, "in" per entrate. amount sempre positivo in euro (numero, punto decimale). date in formato YYYY-MM-DD.
- category: una tra ${[...CAT_OUT,...CAT_IN].join(', ')}, oppure "Giroconto" per spostamenti tra conti propri, ricariche e saldo della carta di credito.
- desc: breve e leggibile, con il nome dell'esercente o del fornitore.
Conti già presenti dell'utente: ${accs||'nessuno'}.
Rispondi solo con JSON: {"kind":"estratto conto|carta|bolletta|telepass|abbonamento|altro","issuer":"banca o fornitore","account_hint":"nome breve del conto o della carta a cui si riferisce, es. Intesa conto corrente","period":"periodo coperto","opening_balance":"saldo iniziale del periodo come numero (solo estratti conto e carte, altrimenti null)","items":[{"date":"2026-11-03","desc":"Esselunga","amount":54.2,"type":"out","category":"Spesa"}]}
Testo del documento:
<<<
${text.slice(0,90000)}
>>>`;
let imports=[];
async function commitJob(j){let acc=j.acc;if(acc==='new'){const a={id:nid(),nome:j.hint||j.issuer||j.name.replace(/\.pdf$/i,'').slice(0,40)||'Conto',tipo:/carta|card/i.test(j.kind+j.hint)?'carta':/telepass/i.test(j.kind+j.hint)?'telepass':'corrente',saldoIniziale:j.open||0,noto:j.openKnown!==false||/telepass/i.test(j.kind+j.hint)};S.acc.push(a);acc=a.id;save('acc')}
    const rel='';
    const kk=t=>[t.data,t.tipo,ct(t.importo),t.conto,t.descrizione].join('|');const have=new Map();for(const t of S.tx){const k=kk(t);have.set(k,(have.get(k)||0)+1)}const sel=j.items.filter(x=>{const k=kk({...x,conto:acc}),n=have.get(k)||0;if(n){have.set(k,n-1);return false}return x.on});const dup=j.items.filter(x=>x.on||/^Forse già/.test(x.flag||'')).length-sel.length;for(const it of sel)S.tx.push(normTx({id:it.id,data:it.data,tipo:it.tipo,importo:it.importo,descrizione:it.descrizione,categoria:it.categoria,conto:acc,nota:'',documento:rel,origine:j.id}));
    if(!sel.length&&j.items.length){let back=false;if(j.bytes){const ids=new Set(j.items.map(x=>[x.data,x.tipo,ct(x.importo)].join('|')));const cand=S.doc.filter(d=>d.conto===acc&&(d.nome===j.name||S.tx.some(t=>t.origine===d.id&&ids.has([t.data,t.tipo,ct(t.importo)].join('|')))));
      for(const d of cand.sort((a,b)=>(b.nome===j.name)-(a.nome===j.name))){let has=null;try{has=await idb.get('pdf:'+d.id)}catch(e){}if(has)break;try{await idb.set('pdf:'+d.id,j.bytes);d.pdf=true;d.kb=Math.round(j.bytes.length/1024);save('doc');back=true;if(sbOn())pdfSync()}catch(e){}break}}
      j.done={n:0,dup,acc,inc:0,out:0,chk:{st:'na'},already:true,back};j.bytes=null;renderImports();renderAll();return}
    let inApp=false;if(j.bytes){try{await idb.set('pdf:'+j.id,j.bytes);inApp=true}catch(e){toast('PDF non tenuto nell\'app: '+e.message)}}
    S.doc.push({id:j.id,file:rel,nome:j.name,tipo:j.kind,emittente:j.issuer,...(j.holder?{intestatario:j.holder}:{}),periodo:j.period,conto:acc,...(j.openKnown?{open:j.open}:{}),from:j.items.map(x=>x.data).sort()[0]||'',importato:today(),movimenti:sel.length,pdf:inApp,kb:j.bytes?Math.round(j.bytes.length/1024):0});
    try{reconcile()}catch(e){console.warn(e)}save('tx');save('doc');if(sel.length)cur=sel.map(x=>x.data).sort().at(-1).slice(0,7);
    const on=j.items;j.done={n:sel.length,dup,acc,inc:on.filter(x=>x.tipo==='entrata').reduce((a,x)=>a+ct(x.importo),0),out:on.filter(x=>x.tipo==='uscita').reduce((a,x)=>a+ct(x.importo),0),chk:verify(j)};j.bytes=null;renderImports();renderAll()}
function verify(j){const t=j.text||'';if(!t)return{st:'na'};const on=j.items;const I=on.filter(x=>x.tipo==='entrata').reduce((a,x)=>a+ct(x.importo),0),O=on.filter(x=>x.tipo==='uscita').reduce((a,x)=>a+ct(x.importo),0);const C=v=>ct(parseAmt(v));
  const res=(exp,got,what)=>Math.abs(exp-got)<=1?{st:'ok',msg:`Quadra con ${what} del PDF`}:{st:'ko',msg:`Non quadra con ${what} del PDF: differenza di ${fm(Math.abs(exp-got))}`};
  let m=t.match(/^\s*totale\s+(-?[\d.]+,\d{2})\s*€?\s+([\d.]+,\d{2})\s*€?\s+([\d.]+,\d{2})\s*€?\s+(-?[\d.]+,\d{2})/im);if(m){const r1=res(C(m[2]),O,'il totale uscite');const r2=res(C(m[3]),I,'il totale entrate');return r1.st==='ok'&&r2.st==='ok'?{st:'ok',msg:'Entrate e uscite quadrano con i totali del PDF'}:r1.st!=='ok'?r1:r2}
  if(j.kind==='carta'){m=t.match(/totale movimenti\s+(-?[\d,]*\.\d{2})\s+EUR/i);if(m)return res(Math.round(Math.abs(parseFloat(m[1].replace(/,/g,'')))*100),O-I,'il totale movimenti')}
  if(j.kind==='carta'){m=t.match(/saldo (?:finale|attuale)[^\d\n]{0,40}?([\d.]+,\d{2})/i);if(m)return res(-C(m[1]),ct(j.open)+I-O,'il saldo finale')}
  if(j.kind==='telepass'){m=t.match(/importo totale[^\d\n]{0,40}?([\d.]+,\d{2})/i);if(m)return res(C(m[1]),O-I,'il totale')}
  m=t.match(/saldo (?:finale|contabile finale|disponibile finale|al \d{1,2}[\/.]\d{1,2}[\/.]\d{2,4})[^\d\n-]{0,30}(-?[\d.]+,\d{2})/i);if(m&&j.open)return res(C(m[1]),ct(j.open)+I-O,'il saldo finale');
  return{st:'na'}}
async function handleFiles(files,opt={}){for(const f of files){const isCsv=/\.(csv|txt|xlsx?)$/i.test(f.name)||/csv|spreadsheet|excel/i.test(f.type);
  const job={id:nid(),file:f,name:f.name,status:isCsv?(/\.xlsx?$/i.test(f.name)?'Leggo il file Excel…':'Leggo il CSV…'):'Leggo il PDF…',items:[],acc:''};imports.unshift(job);renderImports();
  try{let res=null,text='';
    if(isCsv)res=await sheetParse(f);else{const bytes=new Uint8Array(await f.arrayBuffer());job.bytes=bytes;
    if(!res){job.status='Leggo il PDF…';renderImports();const pr=await pdfRead(bytes,0);text=pr.text;job.text=text;if(opt.onlyPay&&!isPay(text))throw new Error('Questo PDF non sembra una busta paga: gli estratti conto si importano da Aggiungi.');if(isPay(text)){job.single=files.length===1;job.status='Leggo la busta paga…';renderImports();await payImport(job,pr);continue}if(!text.replace(/---.*---/g,'').trim())throw new Error('Il PDF sembra una scansione senza testo: l\'app legge solo i PDF con il testo. Scarica di nuovo l\'estratto dal sito della banca, oppure esporta i movimenti in Excel o CSV.');res=fallbackParse(text,pr.rows);job.simple=true}}
    job.kind=String(res.kind||'');job.holder=/telepass|bollett/i.test(job.kind)?'':String(res.holder||'').slice(0,60);job.issuer=String(res.issuer||'');job.period=String(res.period||'');job.hint=String(res.account_hint||res.issuer||'').slice(0,60);const ob=typeof res.opening_balance==='number'?res.opening_balance:parseAmt(res.opening_balance);job.open=isFinite(ob)?ob:0;job.openKnown=isFinite(ob)&&res.opening_balance!=null;
    const m=S.acc.find(a=>job.hint&&(a.nome.toLowerCase().includes(job.hint.toLowerCase())||job.hint.toLowerCase().includes(a.nome.toLowerCase())));job.acc=m?m.id:'new';
    job.items=(Array.isArray(res.items)?res.items:[]).map(x=>{const tipo=x.type==='in'?'entrata':'uscita';const desc=String(x.desc||'').slice(0,120);const amt=Math.abs(+x.amount||parseAmt(x.amount)||0);let cat=String(x.category||'');const rule=ruleFor(desc);if(rule)cat=rule.categoria;else if(!cat)cat=guessCat(desc,tipo);return{id:nid(),data:toISO(x.date)||today(),tipo,importo:amt,descrizione:desc,categoria:cat,on:amt>0}}).filter(x=>x.importo>0);
    {const fk=t=>[t.tipo,ct(t.importo),t.data,mkey(t.descrizione)].join('|');const pool=new Map();if(job.acc!=='new')for(const t of S.tx)if(t.conto===job.acc){const k=fk(t);(pool.get(k)||pool.set(k,[]).get(k)).push(t)}
    const fk2=t=>[t.tipo,ct(t.importo),t.data].join('|'),pool2=new Map();for(const L of pool.values())for(const t of L)(pool2.get(fk2(t))||pool2.set(fk2(t),[]).get(fk2(t))).push(t);
    const take=(L,t)=>{if(!L)return null;const i=L.indexOf(t);if(i>=0)L.splice(i,1);return t};
    for(const it of job.items){let dup=take(pool.get(fk(it)),(pool.get(fk(it))||[])[0]);if(dup)take(pool2.get(fk2(it)),dup);else{const L2=pool2.get(fk2(it));const c=L2&&L2.find(t=>dupNear(t.descrizione,it.descrizione));if(c){take(L2,c);take(pool.get(fk(c)),c);dup=c}}if(dup){it.on=false;it.flag='Forse già presente: '+dup.descrizione}else if(it.categoria==='Giroconto')it.flag='Giroconto: non conta come spesa'}}
    job.status='';if(job.items.length){needFolder();await commitJob(job)}}
  catch(e){job.status='';const m=e&&e.message||String(e);job.error=e&&e.name==='PasswordException'||/password/i.test(m)?'Questo PDF è protetto da password: aprilo, salvalo senza password e riprova.':/invalid pdf|pdf structure|missing pdf|unexpected|bad xref|formaterror/i.test(m)?'Questo file non sembra un PDF valido o è danneggiato. Prova a scaricarlo di nuovo dalla banca.':m;console.warn(e)}
  renderImports()}}
function renderImports(){const opts=j=>S.acc.map(a=>`<option value="${esc(a.id)}" ${j.acc===a.id?'selected':''}>${esc(a.nome)}</option>`).join('')+`<option value="new" ${j.acc==='new'?'selected':''}>Nuovo: ${esc(j.hint||j.issuer||j.name.replace(/\.pdf$/i,''))}</option>`;
  const cats=[...new Set([...CAT_OUT,...CAT_IN,'Giroconto',...S.tx.map(t=>t.categoria)])].filter(Boolean);
  const A=accBy();const fin=imports.filter(j=>j.done||j.error).length;
  $('#imports').innerHTML=(fin>1?`<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="ghost" data-clear="1" style="min-height:0">Pulisci elenco</button></div>`:'')+imports.map(j=>j.done&&j.done.pay?payImpCard(j):j.done?`<div class="imp done" data-j="${j.id}"><div class="dh"><span class="ok">✓</span><div style="min-width:0"><b>${esc(A[j.done.acc]?.nome||j.name)}</b><small>${esc(/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(j.name)?[j.kind==='carta'?'Estratto carta':'Estratto',j.period].filter(Boolean).join(' · ')||'Estratto conto':j.name)}</small></div></div>
   <p class="meta" style="margin:8px 0 4px">${j.done.already?(/\.(csv|txt)$/i.test(j.name)?'Questo CSV':/\.xlsx?$/i.test(j.name)?'Questo file Excel':'Questo PDF')+' era già stato importato: nessun movimento nuovo'+(j.done.back?'. Il file è tornato nell\'elenco dei documenti':''):`${j.done.n} moviment${j.done.n===1?'o':'i'} importat${j.done.n===1?'o':'i'}`}${j.done.dup&&!j.done.already?` · ${j.done.dup} già presenti, saltati`:''}${j.done.already?'':` · entrate ${fm(j.done.inc)} · uscite ${fm(j.done.out)}`}</p>${j.done.already?'':j.done.chk.st==='ok'?`<p class="chk ok">✓ ${esc(j.done.chk.msg)}</p>`:j.done.chk.st==='ko'?`<p class="chk ko">⚠ ${esc(j.done.chk.msg)}</p>`:`<p class="chk">${/\.(csv|txt|xlsx?)$/i.test(j.name)?'Il file non ha totali da confrontare':'Questo PDF non riporta totali da confrontare'}</p>`}
   <div class="row" style="margin-top:8px"><button class="ghost" data-det="1">Vedi dettaglio</button>${j.done.already?'':'<button class="ghost" data-undo="1">Annulla import</button>'}</div></div>`:`<div class="imp" data-j="${j.id}"><h3>${esc(j.name)}</h3>`+(j.status?`<p class="meta">${esc(j.status)}</p>`:j.error?`<p class="msg">${esc(j.error)}</p><button data-x="1">Chiudi</button>`:
   `<p class="meta">${esc([j.kind,j.issuer,j.period].filter(Boolean).join(' · '))} · ${j.items.length} movimenti trovati${j.simple?' con la lettura semplice: controlla segni e categorie':''}</p>${j.warn?`<p class="msg">${esc(j.warn)}</p>`:''}${!j.items.length?`<p class="msg">Non ho riconosciuto movimenti in questo file. Premi "Copia il testo letto" e incollalo a chi ti aiuta con l'app, oppure attiva la lettura più precisa in Conti, poi Altre opzioni.</p><div class="row"><button data-copy="1">Copia il testo letto</button><button data-x="1">Scarta</button></div>`:`
   <label style="max-width:22em">Conto<select data-acc="1">${opts(j)}</select></label>
   <div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th></th><th>Data</th><th>Descrizione</th><th>Categoria</th><th class="n">Importo</th></tr></thead><tbody>${j.items.map((it,i)=>`<tr><td><input type="checkbox" data-on="${i}" ${it.on?'checked':''} aria-label="Importa" style="width:22px;min-height:22px"></td><td style="white-space:nowrap">${dLab(it.data)}</td><td>${esc(it.descrizione)}${it.flag?`<small class="flag">${esc(it.flag)}</small>`:''}</td><td><select data-cat="${i}">${[...new Set([it.categoria,...cats])].map(c=>`<option ${c===it.categoria?'selected':''}>${esc(c)}</option>`).join('')}</select></td><td class="n ${it.tipo==='entrata'?'i':'o'}">${it.tipo==='entrata'?'+':'−'}${fm(ct(it.importo))}</td></tr>`).join('')}</tbody></table></div>
   <div class="row" style="margin-top:12px"><button class="pri" data-ok="1">Salva ${j.items.filter(x=>x.on).length} movimenti</button><button data-x="1">Scarta</button></div>`}`)+`</div>`).join('');}
$('#imports').addEventListener('change',e=>{const box=e.target.closest('.imp');if(!box)return;const j=imports.find(x=>x.id===box.dataset.j);const t=e.target;
  if(t.dataset.acc)j.acc=t.value;if(t.dataset.on!=null){j.items[+t.dataset.on].on=t.checked;renderImports()}if(t.dataset.cat!=null){const it=j.items[+t.dataset.cat];it.categoria=t.value;learn(it.descrizione,t.value)}});
$('#imports').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const box=b.closest('.imp');const j=imports.find(x=>x.id===box.dataset.j);
  if(b.dataset.pay)return paySheet(b.dataset.pay);
  if(b.dataset.x){imports=imports.filter(x=>x!==j);renderImports()}
  if(b.dataset.copy){navigator.clipboard.writeText((j.text||'').slice(0,6000)).then(()=>toast('Testo copiato'),()=>{$('#out').hidden=false;$('#outTxt').value=(j.text||'').slice(0,6000);go('conti')})}
  if(b.dataset.ok){b.disabled=true;await commitJob(j)}
  if(b.dataset.det){$('#fA').value=j.done.acc;$('#fPer').value='all';renderTable();go('movimenti')}
  if(b.dataset.undo){const d=S.doc.find(x=>x.id===j.id);imports=imports.filter(x=>x!==j);renderImports();if(d){const rb=document.createElement('button');rb.dataset.rmdoc=d.id;rb.dataset.sure='1';$('#docs').append(rb);rb.click()}}
  if(b.dataset.clear){imports=imports.filter(x=>!x.done&&!x.error);renderImports()}});
const drop=$('#drop');['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('on')}));['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('on')}));
drop.addEventListener('drop',e=>handleFiles([...e.dataTransfer.files]));$('#pdfIn').onchange=e=>{handleFiles([...e.target.files]);e.target.value=''};

