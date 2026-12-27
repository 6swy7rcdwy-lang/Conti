/* ---- Riconoscimento: regole generali, valide per qualsiasi banca e persona ---- */
const RX={
  cardPay:/saldo (carta|estratto)|direct issuing|utilizzo carte\b|addebito (carta|saldo|estratto conto carta)|pagamento utilizzo carte|addebito in c\/c|rimborso carta|pagamento (della )?carta di credito|addebito rendiconto|addebito e\/c carta/,
  save:/pocket|salvadanai|\bspaces?\b|\bvault\b|round.?up|arrotondament|accantonament|obiettivo di risparmio|risparmio automatico|accredita settimana|savings? account|conto risparmio|\bsalvadanaio\b/,
  invOut:/\bpac\b|piano di accumulo|investiper|\betf\b|\bbroker|directa|degiro|trade ?republic|scalable|moneyfarm|conto deposito|deposito vincolato|binance|coinbase|bitpanda|young platform|kraken|crypto|investiment|sottoscrizione (di )?(fondo|quote|titoli|pac)|fondo pensione|previdenza complementare|buon[oi] fruttifer|\bbtp\b|acquisto titoli|gestione patrimon|polizza vita|unit.?linked|amundi|eurizon|anima sgr|fideuram|azimut|etoro|plus500|robo.?advisor/,
  invIn:/disinvest|riscatto (quote|fondo|polizza)|rimborso (quote|titoli)|vendita titoli|liquidazione (quote|fondo)|scadenza (titoli|btp|buono)/,
  divid:/dividend|cedol|interessi e competenze|interessi (attivi|creditori|maturati|lordi|netti)|interest (earned|paid)|rendimento conto deposito/,
  refund:/storno|stornat|\breso\b|rimborso(?! (finanziament|mutuo|quote|titoli|rata|prestito|carta))|refund|reimburs|cashback|nota spese|rimb\.? ?spese|trasferta|chargeback|restituzion|\bquota\b|la (mia|tua) parte|\bsplit|splitwise|tricount|dividiamo|\bmet[aà]\b/,
  salary:/stipend|emolument|retribuz|cedolino|payroll|salary|pensione|\binps\b|accredito competenze|busta paga|\btfr\b/,
  rentIn:/canone (di )?locazione|affitto/,
  xfer:/bonific|giroconto|trasferiment|transfer|ricarica|top.?up|pagamento da|pagamento a|disposizione|accredito da|versamento|instant/,
  person:/bonific|disposizione|pagamento a favore di|a favore di|pagamento a [a-z]+ [a-z]+/
};
// «a vostro favore», «a vs favore», «v/s favore»: soldi in arrivo (non «Vs disposizione a favore di», che è un'uscita)
const FAV_IN=/\b(?:vs\.?|v\/s|vostro|tuo)\s+favore\b/i;
const CAT_IN_ONLY=new Set(['Stipendio','Interessi','Altre entrate','Affitti incassati']);
function classify(desc,tipo){const d=String(desc||'').toLowerCase();
  if(/compravendita|rogito|saldo prezzo|estinzione anticipata/.test(d)&&tipo!=='entrata')return'Acquisto casa';
  if(tipo==='entrata'&&/erogaz|netto ricavo|stipula (del )?mutuo|accensione (mutuo|finanziam|prestit)/.test(d))return'Mutuo e prestiti';
  if(RX.cardPay.test(d)||RX.save.test(d))return'Giroconto';
  if(tipo==='entrata'){if(/\b730\b|agenzia (delle )?entrate|rimborso irpef|credito d.imposta|conguaglio fiscale/.test(d))return'Altre entrate';if(/^(top.?up|ricarica)\b|top.?up (by|da|from)|apple pay top|ricarica da carta/.test(d))return'Giroconto';if(RX.divid.test(d))return'Interessi';if(RX.invIn.test(d))return'Investimenti';if(RX.salary.test(d))return'Stipendio';if(RX.refund.test(d))return'Rimborsi';if(RX.rentIn.test(d))return'Affitti incassati'}
  else{if(RX.invOut.test(d))return'Investimenti';if(/prelievo|prelevament|cash withdrawal|atm withdrawal|\bprel\.? ?(bancomat|atm|contanti)/.test(d)&&!/pagamento|acquisto|pos\b/.test(d))return'Contanti';if(/assicurazione auto|rc ?auto|polizza auto|unipol ?sai|genertel|prima assicuraz|\bverti\b|linear assicuraz|conte\.it|allianz direct|zurich connect/.test(d))return'Trasporti'}
  for(const[c,re]of KW){if(!re.test(d))continue;if(tipo!=='entrata'&&CAT_IN_ONLY.has(c))continue;if(c==='Giroconto'||c==='Acquisto casa'||c==='Mutuo e prestiti')return c;
    if(tipo==='entrata'){if(c==='Regali'||c==='Stipendio'||c==='Interessi')return c;if(CAT_OUT.includes(c))return'Rimborsi';continue}return c}
  return tipo==='entrata'?'Altre entrate':'Altro'}
const HOLD_STOP=/^(GENOVA|MILANO|ROMA|TORINO|NAPOLI|BOLOGNA|FIRENZE|VENEZIA|BARI|PALERMO|EST|OVEST|NORD|SUD|CENTRO|ITALIA|ITALY|PIAZZA|CORSO|VIALE|LARGO|SPA|SRL|SNC|SAS|IBAN|BIC|SWIFT|FILIALE|AGENZIA|PERIODO|PAGINA|DETTAGLIO|ENTRATE|USCITE|EURO|EUR|CODICE|CLIENTE|NUMERO|CAUSALE|DESCRIZIONE|IMPORTO|VALUTA|DARE|AVERE|TELEPASS|CASELLO|USCITA|ENTRATA|AUTOSTRADA|AUTOSTRADE|TANGENZIALE|BARRIERA|FATTURA|BOLLETTA|CONSUMI|FORNITURA|LUCE|GAS|ACQUA|ENERGIA|SERVIZIO|CLIENTI|GENTILE|SIGNOR|SIGNORA|SIG|SIGRA|DOTT|INTESTATARIO|TITOLARE|PROSPETTO|RIEPILOGO|SINTESI|LIMITED|LTD|BANK|REVOLUT|EUROPE|UAB)$/i;
// intestatario: per ogni conto vale quello più frequente nei suoi estratti (un estratto letto male non deve far diventare giroconto i movimenti che lo contengono)
const ownerToks=(bad)=>{const o=[];const toks=d=>String(d.intestatario||'').toLowerCase().split(/\s+/).filter(w=>w.length>2),key=h=>[...h].sort().join(' '),cnt={};
  const D=S.doc.filter(d=>!/telepass|bollett/i.test(d.tipo||'')&&toks(d).length>=2);for(const d of D){const k=key(toks(d));cnt[k]=(cnt[k]||0)+1}
  // per ogni conto vale l'intestatario più frequente (contato su tutti gli estratti): un estratto letto male non fa diventare giroconto i movimenti che contengono quel nome
  const best={};for(const d of D){const v=cnt[key(toks(d))];if(!(best[d.conto]>=v))best[d.conto]=v}
  for(const d of D){const h=toks(d);if(cnt[key(h)]<best[d.conto]){if(bad&&!bad.some(x=>key(x)===key(h)))bad.push(h);continue}if(!h.some(w=>HOLD_STOP.test(w))&&!o.some(x=>key(x)===key(h)))o.push(h)}return o};
const isOwn=(d,O)=>{d=String(d).toLowerCase();return O.some(h=>h.every(w=>d.includes(w)))};
const CARD_BILL=/\b(bankamericard|cartasi|carta ?si|american express|amex|diners)\b|direct issuing|utilizzo carte\b|e\/c carta|estratto conto carta/;
// Saldo della carta: nel mese N si spende con la carta (estratto della carta), nel mese N+1 il conto paga il saldo.
// Per ogni addebito si cerca l'estratto della carta che si chiude 5-40 giorni prima: se il totale combacia l'addebito è un giroconto;
// se l'addebito è più alto di oltre 1 € la differenza diventa una spesa «Carta di credito» nel mese N; senza estratto l'addebito intero conta come spesa.
// Le differenze sono movimenti con id «cdx-<addebito>», rifatti a ogni controllo. Le correzioni manuali vincono sempre.
const CDX='cdx-';
function cardCheck(t){const K=new Set(S.acc.filter(a=>a.tipo==='carta').map(a=>a.id));if(!K.size)return{st:'none'};
  const by=new Map();for(const x of S.tx){if(!K.has(x.conto)||x.id.startsWith(CDX)||!x.origine)continue;(by.get(x.origine)||by.set(x.origine,[]).get(x.origine)).push(x)}
  let best=null;for(const [o,L] of by){const to=L.reduce((m,x)=>x.data>m?x.data:m,'');const gap=dDiff(t.data,to);if(gap<5||gap>40)continue;
    const sum=L.reduce((a,x)=>x.categoria==='Giroconto'||x.tipo==='giroconto'?a:a+(x.tipo==='uscita'?ct(x.importo):-ct(x.importo)),0);
    const c={sum,to,conto:L[0].conto,diff:ct(t.importo)-sum};if(!best||Math.abs(c.diff)<Math.abs(best.diff))best=c}
  return best?{st:'ok',...best}:{st:'none'}}
const PROT=new Set(['Acquisto casa','Mutuo e prestiti']);
// Stesso movimento letto da due estratti diversi dello stesso conto (es. «Movimenti globali» e «Movimenti» della stessa banca):
// stessa data, stesso tipo, stesso importo, descrizione scritta in modo diverso ma con almeno una parola in comune.
// Dentro lo stesso estratto i pagamenti identici restano tutti; quelli con la stessa descrizione li gestisce già l'import (e «Da controllare»).
const DUP_GEN=new Set('bonifico vostra vostro disposizione favore addebito diretto effetti ritirati pagati pagamento commissioni richiesta incasso sepa core info aggiuntive tramite internet banking instant data ordine'.split(' '));
const dupWords=d=>new Set(String(d||'').toLowerCase().replace(/[^a-zà-ù0-9 ]+/g,' ').split(' ').filter(w=>w.length>=4&&!DUP_GEN.has(w)&&!/^\d+$/.test(w)));
const dupNear=(a,b)=>{const A=dupWords(a),B=dupWords(b);if(!A.size||!B.size)return true;for(const w of A)if(B.has(w))return true;return false};
function dedupDocs(){const pos=new Map(S.doc.map((d,i)=>[d.id,i]));const G=new Map();
  for(const t of S.tx){if(!t.origine||!pos.has(t.origine))continue;const k=[t.conto,t.data,t.tipo,ct(t.importo)].join('|');(G.get(k)||G.set(k,[]).get(k)).push(t)}
  const del=new Set();
  for(const L of G.values()){if(L.length<2||new Set(L.map(t=>t.origine)).size<2)continue;
    const by=new Map();for(const t of L)(by.get(t.origine)||by.set(t.origine,[]).get(t.origine)).push(t);
    const kept=[];for(const o of [...by.keys()].sort((a,b)=>pos.get(a)-pos.get(b))){
      for(const t of by.get(o).sort((a,b)=>(b.man?1:0)-(a.man?1:0))){const i=kept.findIndex(x=>!x.used&&x.o!==o&&mkey(x.t.descrizione)!==mkey(t.descrizione)&&dupNear(x.t.descrizione,t.descrizione));
        if(i<0){kept.push({t,o});continue}const x=kept[i];x.used=true;
        if(t.man&&!x.t.man){del.add(x.t.id);x.t=t}else del.add(t.id)}}}
  if(del.size){S.tx=S.tx.filter(t=>!del.has(t.id));setTimeout(()=>{if(mode==='local')save('tx')},0)}return del.size}
function reconcile(){
  // 0. «a vostro favore» è sempre un'entrata: corregge i movimenti importati come spesa (prima dei doppioni, così si riconoscono)
  let nFav=0;for(const t of S.tx)if(t.tipo==='uscita'&&!t.man&&FAV_IN.test(t.descrizione)){t.tipo='entrata';t.categoria=classify(t.descrizione,'entrata');nFav++}
  // movimenti rimasti in «Altro» da import vecchi: se oggi le regole li riconoscono (Sky, competenze bancarie…) prendono la categoria giusta
  for(const t of S.tx)if(t.tipo==='uscita'&&!t.man&&t.categoria==='Altro'&&!ruleFor(t.descrizione)){const c=classify(t.descrizione,'uscita');if(c!=='Altro'&&CAT_OUT.includes(c)){t.categoria=c;nFav++}}
  if(nFav)setTimeout(()=>{if(mode==='local')save('tx')},0);
  const nDup=dedupDocs();volo();const CDXW=new Map();const BADH=[];const O=ownerToks(BADH),dd=(a,b)=>Math.abs(new Date(a)-new Date(b))/864e5;let n=0;const set=(t,c)=>{if(t.man||t.categoria===c||PROT.has(t.categoria))return;t.categoria=c;n++};
  const rk=t=>S.rule.some(r=>r.chiave===ruleKey(t.descrizione));
  for(const t of S.tx){if(t.man||rk(t)||t.tipo==='giroconto')continue;const d=t.descrizione.toLowerCase();
    // 0b. il conto paga l'estratto della carta di credito (nome del circuito, senza acquisto): non è una spesa, le spese sono già nell'estratto della carta
    if(t.tipo==='uscita'&&(CARD_BILL.test(d)||RX.cardPay.test(d))&&!/\b(pos|acquisto|pagopa|apple ?pay|google ?pay)\b/.test(d)&&(S.acc.find(a=>a.id===t.conto)||{}).tipo!=='carta'){const r=cardCheck(t);set(t,r.st==='ok'?'Giroconto':'Carta di credito');if(r.st==='ok'&&r.diff>100)CDXW.set(CDX+t.id,{t,r});continue}
    // 1a. giroconto messo per colpa di un intestatario letto male: torna alla sua categoria
    if(t.categoria==='Giroconto'&&BADH.length&&isOwn(d,BADH)&&!(O.length&&isOwn(d,O))&&classify(t.descrizione,t.tipo)!=='Giroconto'){t.categoria=classify(t.descrizione,t.tipo);n++;continue}
    // 1. bonifici verso o da se stessi (intestatario dell'estratto)
    if(O.length&&isOwn(d,O)&&RX.xfer.test(d)&&!RX.invOut.test(d))set(t,'Giroconto');
    // 2. investimenti finiti nei giroconti (PAC, broker)
    else if(t.categoria==='Giroconto'&&t.tipo==='uscita'&&RX.invOut.test(d)&&!(O.length&&isOwn(d,O)))set(t,'Investimenti')}
  // differenze tra addebito della carta e spese dell'estratto della carta
  {let ch=0;const have=new Map(S.tx.filter(x=>x.id.startsWith(CDX)).map(x=>[x.id,x]));
    for(const [id,{t,r}] of CDXW){const v=r.diff/100,old=have.get(id);have.delete(id);if(old&&old.man)continue;
      const nx={id,data:r.to,tipo:'uscita',importo:v,descrizione:`Carta di credito: spese non presenti nell'estratto della carta (addebito del ${dLab(t.data)} di ${fm(ct(t.importo))})`,categoria:old?old.categoria:'Carta di credito',conto:r.conto,nota:'',documento:'',origine:t.origine||'',escluso:false};
      if(!old){S.tx.push(normTx(nx));ch++}else if(old.importo!==v||old.data!==r.to||old.conto!==r.conto){Object.assign(old,{importo:v,data:r.to,conto:r.conto,descrizione:nx.descrizione});ch++}}
    for(const [id,x] of have)if(!x.man){S.tx.splice(S.tx.indexOf(x),1);ch++}
    if(ch){n+=ch;setTimeout(()=>{if(mode==='local')save('tx')},0)}}
  // 3. stesso importo uscito da un conto ed entrato in un altro entro 3 giorni, con causali da trasferimento
  const outs=S.tx.filter(t=>t.tipo==='uscita'&&!t.man&&!internal(t)&&RX.xfer.test(t.descrizione.toLowerCase())),ins=S.tx.filter(t=>t.tipo==='entrata'&&!t.man&&!internal(t));const used=new Set();
  const cp=d=>{const m=String(d).toLowerCase().match(/(?:favore(?: di)?|\bda|\bfrom|\bto|\ba)\s+([a-zà-ù']{3,})\s+([a-zà-ù']{3,})/);return m&&!/^(conto|carta|vostro|vs|nostro|banca|bonifico|sepa|favore|pocket|revolut|n26|hype)$/.test(m[1])?[m[1],m[2]]:null};
  const foreign=(t,other)=>{if(!O.length)return false;const n=cp(t.descrizione);if(!n||isOwn(n.join(' '),O))return false;const od=other.descrizione.toLowerCase();return!n.every(w=>od.includes(w))};
  for(const o of outs){const v=ct(o.importo);if(v<1000)continue;const m=ins.find(i=>!used.has(i.id)&&i.conto!==o.conto&&ct(i.importo)===v&&dd(i.data,o.data)<=3&&!foreign(i,o)&&!foreign(o,i)&&(RX.xfer.test(i.descrizione.toLowerCase())||RX.save.test(i.descrizione.toLowerCase()))&&!RX.salary.test(i.descrizione.toLowerCase()));
    if(m&&!rk(o)&&!rk(m)){used.add(m.id);set(o,'Giroconto');set(m,'Giroconto')}}
  // 4. rimborsi e resi: entrata dallo stesso negozio di una spesa recente
  const mk=d=>merch(String(d).replace(/\s·.*$/,'').replace(/\b(refund|storno|stornato|rimborso|reso|rimb\.?|chargeback|cashback)\b/gi,' '));
  const byM={};for(const t of S.tx)if(t.tipo==='uscita'&&!internal(t)){const k=mk(t.descrizione);if(k&&k!=='Altro')(byM[k]||=[]).push(t)}
  for(const t of S.tx){if(t.tipo!=='entrata'||t.man||internal(t)||rk(t))continue;const k=mk(t.descrizione);const L=k&&k!=='Altro'?byM[k]:null;
    const sp=L&&L.filter(u=>u.data<=t.data&&dd(u.data,t.data)<=120&&ct(u.importo)>=ct(t.importo)).sort((a,b)=>b.data.localeCompare(a.data))[0];
    if(sp&&(t.categoria==='Altre entrate'||t.categoria==='Rimborsi'||CAT_OUT.includes(t.categoria))){set(t,'Rimborsi');if(t.rc!==sp.categoria){t.rc=sp.categoria;n++}}
    else if(t.categoria==='Rimborsi'&&!t.rc){const tail=t.descrizione.replace(/^.*?(rimbors\w*|refund|storno|reso)( (delle |di |per )?spese)?/i,'');let c=classify(tail,'uscita');if(!c||c==='Altro'){const w=tail.toLowerCase();c=/\bcasa\b|arred|mobili|trasloc|condomin/.test(w)?'Casa':/viagg|trasfert|volo|hotel|albergo/.test(w)?'Viaggi':/medic|visita|farmac|dentist/.test(w)?'Salute':/cena|pranzo|pizza|ristor/.test(w)?'Ristoranti':/benzin|carbur|pedagg|treno|taxi/.test(w)?'Trasporti':c}if(c&&c!=='Altro'&&CAT_OUT.includes(c)){t.rc=c;n++}}}
  // 5. trasferte: rimborsi con bonifico abbinati da soli, differenze ricalcolate
  try{tripCheck()}catch(e){console.warn(e)}
  return n}
// t.tr senza t.trv: spesa anticipata per una trasferta, o il suo rimborso con bonifico: non è né spesa né entrata
const internal=t=>t.tipo==='giroconto'||t.categoria==='Giroconto'||t.escluso||t.categoria==='Mutuo e prestiti'||t.categoria==='Acquisto casa'||t.categoria==='Investimenti'||(!!t.tr&&!t.trv);
// entrata che conta davvero: da uno stipendio che contiene un rimborso (t.trv) si toglie la parte del rimborso
const txIn=t=>t.trv?Math.max(0,ct(t.importo)-ct(t.trv)):ct(t.importo);
/* ---------- trasferte e spese da rimborsare ----------
   Una trasferta sta in S.ric come {k:'trip:<id>',v:'trip',r:{nome,creata,chiusa}} e si sincronizza con il resto.
   Spesa con t.tr: soldi anticipati, non conta. Entrata con t.tr: il rimborso, non conta; con t.trv (rimborso dentro lo stipendio) conta solo il resto.
   Si chiude da sola quando il rimborso copre le spese, oppure a mano («non mi rimborsano altro»).
   Differenze: movimento «trx-<trasferta>», rifatto a ogni controllo: parte non rimborsata di una trasferta chiusa (spesa, alla data dell'ultima spesa)
   oppure rimborso oltre le spese (entrata «Altre entrate», alla data dell'ultimo rimborso). */
const TRX='trx-';
const tripList=()=>(S.ric||[]).filter(x=>x.v==='trip'&&x.r&&x.k.startsWith('trip:')).map(x=>({...x.r,id:x.k.slice(5)}));
function tripStat(x){const id=x.id,out=S.tx.filter(t=>t.tr===id&&t.tipo==='uscita').sort((a,b)=>a.data.localeCompare(b.data)),inn=S.tx.filter(t=>t.tr===id&&t.tipo==='entrata').sort((a,b)=>a.data.localeCompare(b.data));
  const E=out.reduce((a,t)=>a+ct(t.importo),0),R=inn.reduce((a,t)=>a+(t.trv?Math.min(ct(t.trv),ct(t.importo)):ct(t.importo)),0);
  const cat={},acc={};for(const t of out){const c=t.categoria&&CAT_OUT.includes(t.categoria)?t.categoria:'Viaggi';cat[c]=(cat[c]||0)+ct(t.importo);acc[t.conto]=(acc[t.conto]||0)+ct(t.importo)}
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]||'';
  const chiusa=!!x.chiusa||(R>0&&R>=E);
  return{out,inn,E,R,due:chiusa?0:Math.max(0,E-R),chiusa,auto:!x.chiusa&&chiusa,first:out[0]?.data||'',last:out.at(-1)?.data||'',lastR:inn.at(-1)||null,cat:top(cat)||'Viaggi',acc:top(acc)}}
const TRIP_KW=/rimbors|trasfert|nota spese|note spese|missione|indennit/;
function tripCheck(){let ch=0;const T=tripList(),ids=new Set(T.map(x=>x.id));
  for(const t of S.tx)if(t.tr&&!ids.has(t.tr)){delete t.tr;delete t.trv;ch++}
  // rimborso con bonifico a parte: stesso importo di quanto manca (o del totale), oppure causale da rimborso con una sola trasferta aperta
  const open=()=>T.map(x=>({x,s:tripStat(x)})).filter(o=>!o.s.chiusa&&o.s.E>0);
  // busta paga con rimborsi spese: lo stipendio con lo stesso netto contiene il rimborso; va alla trasferta aperta più vecchia
  if(open().length&&typeof payAll==='function')for(const p of payAll()){const g=payGroups(p);if(!g.rimb)continue;const s=paySalary(p);if(!s||s.tr||s.trno)continue;
    const C=open().filter(o=>s.data>=o.s.first).sort((a,b)=>a.s.first.localeCompare(b.s.first));if(C.length){s.tr=C[0].x.id;s.trv=g.rimb;ch++}}
  if(open().length)for(const t of S.tx.filter(t=>t.tipo==='entrata'&&!t.tr&&!t.trno&&!internal(t)&&!t.id.startsWith(TRX)&&!t.id.startsWith(CDX)).sort((a,b)=>a.data.localeCompare(b.data))){
    const d=t.descrizione.toLowerCase();if(t.categoria==='Stipendio'||RX.salary.test(d)||(t.categoria==='Rimborsi'&&t.rc&&!TRIP_KW.test(d)))continue;
    const v=ct(t.importo),C=open().filter(o=>t.data>=o.s.first&&dDiff(t.data,o.s.last)<=120);if(!C.length)continue;
    const m=C.find(o=>v===o.s.due)||C.find(o=>v===o.s.E)||(TRIP_KW.test(d)&&C.length===1?C[0]:null);
    if(m){t.tr=m.x.id;ch++}}
  const have=new Map(S.tx.filter(x=>x.id.startsWith(TRX)).map(x=>[x.id,x]));
  for(const x of T){const s=tripStat(x),id=TRX+x.id;let nx=null;
    if(s.chiusa&&s.R<s.E)nx={tipo:'uscita',importo:(s.E-s.R)/100,data:s.last,categoria:s.cat,conto:s.acc,descrizione:`${x.nome}: parte non rimborsata`};
    else if(s.R>s.E&&s.lastR)nx={tipo:'entrata',importo:(s.R-s.E)/100,data:s.lastR.data,categoria:'Altre entrate',conto:s.lastR.conto,descrizione:`${x.nome}: rimborso oltre le spese`};
    const old=have.get(id);have.delete(id);
    if(!nx){if(old){S.tx.splice(S.tx.indexOf(old),1);ch++}continue}
    if(!old){S.tx.push(normTx({id,...nx,nota:'',documento:'',origine:'',escluso:false}));ch++}
    else if(old.tipo!==nx.tipo||old.importo!==nx.importo||old.data!==nx.data||old.conto!==nx.conto||old.descrizione!==nx.descrizione){Object.assign(old,{...nx,categoria:old.man&&old.tipo===nx.tipo?old.categoria:nx.categoria});ch++}}
  for(const [,old] of have){S.tx.splice(S.tx.indexOf(old),1);ch++}
  if(ch)setTimeout(()=>{if(mode==='local')save('tx')},0);return ch}
// Calcoli pesanti tenuti in memoria solo durante un ridisegno completo (renderAll): i dati non cambiano a metà ridisegno,
// quindi i risultati sono identici, ma ogni calcolo si fa una volta sola invece di decine.
let RC=null;const rcGet=(k,f)=>{if(!RC)return f();if(!(k in RC))RC[k]=f();return RC[k]};
function pairs(){return rcGet('pairs',pairs0)}
function pairs0(){const P={},used=new Set(),dd=(a,b)=>Math.abs(new Date(a)-new Date(b))/864e5;const outs=S.tx.filter(t=>t.tipo==='uscita').sort((a,b)=>a.data.localeCompare(b.data));
  for(const o of outs){if(o.tr)continue;const vo=ct(o.importo);let best=null,bd=99;for(const i of S.tx){if(i.tipo!=='entrata'||i.tr||i.conto===o.conto||used.has(i.id)||ct(i.importo)!==vo)continue;const d=dd(o.data,i.data);const ok=(internal(o)||internal(i))&&d<=(internal(o)&&internal(i)?40:4);if(ok&&d<bd){best=i;bd=d}}
    if(best){used.add(best.id);P[o.id]={from:o.conto,to:best.conto,other:best.id};P[best.id]={from:o.conto,to:best.conto,other:o.id}}}return P}

