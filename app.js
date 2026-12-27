{
const RECOV=(()=>{const h=location.hash;if(!/access_token=|error_code=/.test(h))return null;const p=new URLSearchParams(h.slice(1));history.replaceState(null,'',location.pathname+'#impostazioni');
  if(p.get('error_code'))return{err:p.get('error_code')};return /^(recovery|invite)$/.test(p.get('type'))&&p.get('access_token')?{at:p.get('access_token'),rt:p.get('refresh_token'),exp:+p.get('expires_in')||3600}:null})();
addEventListener('hashchange',()=>{if(/access_token=|error_code=/.test(location.hash))location.reload()});
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
const ct=v=>Math.round((+v||0)*100);
const fm=c=>eur.format(c/100);const fn=c=>(c/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const addM=(m,k)=>{let y=+m.slice(0,4),mo=+m.slice(5,7)+k;while(mo<1){mo+=12;y--}while(mo>12){mo-=12;y++}return y+'-'+pad(mo)};
const MN=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const MNL=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const mLab=m=>MNL[+m.slice(5,7)-1]+' '+m.slice(0,4);
const dLab=d=>+d.slice(8,10)+' '+MN[+d.slice(5,7)-1]+(d.slice(0,4)===today().slice(0,4)?'':' '+d.slice(0,4));
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const parseAmt=s=>{s=String(s??'').trim().replace(/[€\s]/g,'');if(/,\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'');const v=parseFloat(s);return isFinite(v)?Math.round(v*100)/100:NaN};
const toISO=s=>{s=String(s||'').trim();let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+pad(m[2])+'-'+pad(m[3]);m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);if(m){let y=m[3].length===2?'20'+m[3]:m[3];return y+'-'+pad(m[2])+'-'+pad(m[1])}return ''};

const CAT_OUT=['Casa','Spesa','Bollette','Trasporti','Ristoranti','Abbonamenti','Salute','Cura personale','Svago','Shopping','Viaggi','Regali','Rate e prestiti','Contanti','Tasse','Altro'];
const CAT_IN=['Stipendio','Rimborsi','Interessi','Affitti incassati','Altre entrate'];
const COL={Giroconto:'#8b8aa3',Casa:'#7b3ff2',Spesa:'#ff8a1f',Bollette:'#e83ad6',Trasporti:'#5b6bff',Ristoranti:'#ff5a6e',Abbonamenti:'#b14cff',Salute:'#8fa2ff',Svago:'#ffb020',Shopping:'#ff4fa3',Viaggi:'#a48bff',Regali:'#f07be0',Tasse:'#8b8aa3','Rate e prestiti':'#d9480f',Contanti:'#c9a0ff',Investimenti:'#c04de8',Rimborsi:'#8a55ff','Cura personale':'#ff7ab8',Interessi:'#9b6bff',Stipendio:'#8a55ff','Altre entrate':'#b392ff','Affitti incassati':'#6a2ee0',Altro:'#6f6e86'};
const colOf=c=>COL[c]||(()=>{const h=[...String(c)].reduce((h,ch)=>(h*31+ch.charCodeAt(0))>>>0,7);return`hsl(${[18,32,345,325,300,280,262,245][h%8]} ${78+h%12}% ${58+(h>>4)%10}%)`})();
const ATYPES={corrente:'Conto corrente',carta:'Carta di credito',contanti:'Contanti',risparmio:'Risparmio',investimenti:'Investimenti',telepass:'Telepass / prepagata'};
const KW=[['Acquisto casa',/compravendita|rogito|saldo prezzo|estinzione anticipata/],['Mutuo e prestiti',/erogaz|netto ricavo|stipula (del )?mutuo|accensione (mutuo|finanziam|prestit)/],['Rate e prestiti',/rata (del )?(mutuo|finanziam|prestit)|rimborso (finanziament|prestit)|findomestic|\bagos\b|compass banca|cofidis|santander consumer|younited|klarna|scalapay|\bfloa\b|pagamento in 3 rate|rateizzaz|piano di rientro/],['Regali',/\bregal[oi]\b/],['Abbonamenti',/itunes|netflix|spotify|disney|prime video|amazon prime|dazn|now tv|\bsky\b|sky ?italia|apple\.com|icloud|google one|youtube|abbonament|audible|chatgpt|claude\.ai|paramount|mediaset ?infinity|timvision|tim vision|discovery ?\+|crunchyroll|deezer|tidal|apple music|apple tv|xbox game pass|playstation plus|nintendo switch online/],['Bollette',/enel|acea|a2a|hera|iren|edison|plenitude|sorgenia|e\.on|\btim\b|telecom|vodafone|wind ?tre|iliad|fastweb|bollett|fornitura|\bluce\b|\bgas\b|acqua|tari\b/],['Trasporti',/\beni\d*\b|enilive|telepass|autostrad|pedagg|trenitalia|italo|\batm\b|atac|benzin|carbur|\bq8\b|tamoil|esso|\bip\b|parcheg|easypark|uber|taxi|free ?now|unipol ?move|autoripar|officina|gommist|carrozzer|meccanic|revisione auto/],['Spesa',/esselunga|coop|conad|carrefour|lidl|eurospin|\bpam\b|despar|aldi|penny|\biper\b|supermerc|tigros|famila|bennet|crai/],['Ristoranti',/autogrill|chef express|old wild west|roadhouse|starbucks|kfc|poke|kebab|tavola calda|rosticc|birr|\bpub\b|gelat|pasticc|panific|focacc|ristor|pizzer|\bbar\b|caff|sushi|trattor|osteria|mcdonald|burger|deliveroo|glovo|just ?eat|maltus|birrific|enotec/],['Salute',/farmac|medic|ospedal|dentist|ticket sanit|analisi|palestra/],['Casa',/affitto|condomin|mutuo|ikea|leroy|brico|ferrament/],['Svago',/cinema|teatro|museo|concert|ticketone|vertical|arrampic|libreri|feltrinelli/],['Shopping',/amazon|zalando|decathlon|zara|mediaworld|unieuro|woopcase/],['Viaggi',/booking|airbnb|ryanair|easyjet|ita airways|hotel|ostello|hostel/],['Cura personale',/parrucch|barbier|hair|estetist|nail|profumer/],['Tasse',/f24|agenzia entrate|imposta|bollo|commission|\bcomm\. |interessi e competenze|competenze di (chiusura|liquidazione)|liq\.? ?comp\b|canone home banking|canone (conto|carta)|spese (transazioni|tenuta)/],['Stipendio',/stipend|emolument|retribuz/],['Giroconto',/giroconto|saldo carta|addebito carta|ricarica|pagamento utilizzo carte|addebito in c\/c|pocket|salvadanaio|accredita settimana/]];
const STOP=new Set('pagamento pos carta addebito sdd bonifico favore del della presso per con data valuta operazione nr num rif sepa direct debit acquisto mastercard visa contactless'.split(' '));
const mkey=d=>String(d||'').toLowerCase().replace(/[^a-zà-ù ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w)).slice(0,2).join(' ');
const ruleKey=d=>{const m=merch(d);return m&&m!=='Altro'?'m:'+m.toLowerCase():mkey(d)};const ruleFor=d=>{const a=ruleKey(d),b=mkey(d);return S.rule.find(x=>x.chiave===a)||(b?S.rule.find(x=>x.chiave===b):null)};
const guessCat=(desc,tipo)=>{const r=ruleFor(desc);if(r)return r.categoria;return classify(desc,tipo)};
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

/* ---------- render ---------- */
function storeUI(){const el=$('#store');
  el.innerHTML=mode==='demo'?`<p class="note" style="margin:0">Ora stai guardando dati di esempio, che non vengono salvati.</p>`:`<div class="row"><button id="showSaved">Dati salvati</button></div>`;
  $('#showSaved')&&($('#showSaved').onclick=()=>{const l=$('#savedDocs');l.hidden=!l.hidden;$('#showSaved').textContent=l.hidden?'Dati salvati':'Nascondi';renderSaved()});
  $('#filesNote').textContent='I dati restano in questa app. Con l\'account li ritrovi su tutti i dispositivi.';
}

const ring=(pct,id,label,col)=>{const r=38,C=2*Math.PI*r,p=Math.max(0,Math.min(1,pct||0));return`<svg viewBox="0 0 96 96" class="ring" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset=".55" stop-color="#e83ad6"/><stop offset="1" stop-color="#7b3ff2"/></linearGradient></defs><circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/>${p?`<circle cx="48" cy="48" r="${r}" fill="none" stroke="${col||`url(#${id})`}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90 48 48)"/>`:''}<text x="48" y="55" text-anchor="middle" class="rt">${label}</text></svg>`};
function renderFigs(){const unk=S.acc.filter(a=>!ZERO()&&a.noto===false&&S.tx.some(t=>t.conto===a.id));const s=monthStats(cur),p=[1,2,3].map(k=>monthStats(addM(cur,-k)));const pf=[1,2,3].map(k=>addM(cur,-k)).filter(m=>fullMonth(m,cur)).map(monthStats).filter(x=>x.out>0);const avg=pf.length>=2?pf.reduce((a,x)=>a+x.out,0)/pf.length:0;
  const saved=s.inc-s.out,rate=s.inc?saved/s.inc:null,spent=s.inc?s.out/s.inc:null,w=worthAt(cur),wp=worthAt(addM(cur,-1));const mn=MNL[+cur.slice(5)-1];
  const dl_=(a,b)=>{if(!b)return'';const d=Math.round((a-b)/b*100);return`<span class="${d>0?'up':'dn'}">${d>0?'+':''}${d}%</span>`};
  const dIn=p[0].inc?dl_(s.inc,p[0].inc).replace(/class="(up|dn)"/,(m,c)=>`class="${c==='up'?'dn':'up'}"`)+' sul mese prima':'';const dOut=avg?dl_(s.out,avg)+' sulla media':'';
  $('#figs').innerHTML=`<div class="tile" data-st="in"><span class="tl"><i style="background:var(--g-in)"></i>Entrate</span><b>${fm(s.inc)}</b><small>${dIn||'&nbsp;'}</small></div><div class="tile" data-st="out"><span class="tl"><i style="background:var(--g-out)"></i>Uscite</span><b>${fm(s.out)}</b><small>${dOut||'&nbsp;'}</small></div>`;}
const svg=$('#chart');
function chartMonths(){const ds=S.tx.filter(t=>!internal(t)).map(t=>t.data.slice(0,7)).sort();if(!ds.length)return[addM(cur,-2),addM(cur,-1),cur];let last=[ds.at(-1),cur].sort().at(-1),first=ds[0];if(first>cur)first=cur;
  if(first<addM(last,-11))first=addM(last,-11);const o=[];for(let m=first;m<=last;m=addM(m,1))o.push(m);while(o.length<3)o.unshift(addM(o[0],-1));return o}
const C_IN='#8a55ff',C_OUT='#ff8a1f',C_SAVE='#e83ad6',C_WORTH='#5b6bff';
function drawChart(){const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;const ms=chartMonths(),st=ms.map(monthStats),n=ms.length;const ref=[...ms].reverse().find(m=>st[ms.indexOf(m)].out||st[ms.indexOf(m)].inc)||cur;const part=ms.map((m,i)=>(st[i].out||st[i].inc)&&!fullMonth(m,ref));
  $('#legend').innerHTML=`<span><i class="dot" style="background:var(--g-in)"></i>Entrate</span><span><i class="dot" style="background:var(--g-out)"></i>Uscite</span>`+(part.some(Boolean)?`<span>Barre chiare: mese con dati parziali (manca qualche estratto conto)</span>`:'');
  const mx=Math.max(1,...st.map(s=>Math.max(s.out,s.inc)));const nice=x=>{const e=10**Math.floor(Math.log10(x)),f=x/e;return(f<=1?1:f<=2?2:f<=5?5:10)*e};const step=nice(mx/4),top_=Math.ceil(mx*1.12/step)*step;
  const L=W<520?46:58,R=8,T=34,B=28,cw=(W-L-R)/n,X=i=>L+cw*(i+.5),Y=v=>T+(H-T-B)*(1-v/top_);const k_=v=>v>=100000?(v/100000).toLocaleString('it-IT',{maximumFractionDigits:1})+'k':String(Math.round(v/100));
  const bw=Math.min(30,(cw-14)/2),rb=(x,v,c,op,tip)=>{const y=Y(v),h=Math.max(0,Y(0)-y);if(!v)return'';const r=Math.min(bw/2,h);return`<path d="M${x},${Y(0)} V${y+r} Q${x},${y} ${x+r},${y} H${x+bw-r} Q${x+bw},${y} ${x+bw},${y+r} V${Y(0)} Z" fill="${c}" fill-opacity="${op}" data-tip="${tip}"/>`};
  let h='';for(let v=0;v<=top_;v+=step)h+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-dasharray="${v?'2 4':''}"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${k_(v)} €</text>`;
  const si=ms.indexOf(cur);if(si>=0)h+=`<rect x="${X(si)-cw/2+2}" y="${T-30}" width="${cw-4}" height="${H-T-B+30}" rx="${Math.min(22,(cw-4)/2)}" fill="var(--ink)" fill-opacity=".06"/>`;
  st.forEach((s,i)=>{const op=part[i]?.4:1,x0=X(i)-bw-1,ml=mLab(ms[i]);h+=rb(x0,s.inc,'url(#gIn)',op,`${ml}: entrate ${fm(s.inc)}`)+rb(X(i)+1,s.out,'url(#gOut)',op,`${ml}: uscite ${fm(s.out)}`)});
  if(si>=0){const s=st[si];if(s.inc||s.out){const d=s.inc-s.out;h+=`<text x="${X(si)}" y="${Math.max(14,Y(Math.max(s.inc,s.out))-10)}" text-anchor="middle" class="sel" style="fill:${d>=0?'var(--t-pos)':'var(--t-neg)'}">${d>=0?'+':'−'}${fm(Math.abs(d))}</text>`}}
  ms.forEach((m,i)=>{if(W>=520||n<=7||i%2===(n-1)%2)h+=`<text x="${X(i)}" y="${H-7}" text-anchor="middle" class="${m===cur?'sel':''}">${MN[+m.slice(5)-1]}</text>`;
    h+=`<rect x="${X(i)-cw/2}" y="0" width="${cw}" height="${H}" fill="transparent" data-m="${m}" style="cursor:pointer"><title>${mLab(m)}: entrate ${fm(st[i].inc)}, uscite ${fm(st[i].out)}</title></rect>`});
  if(!S.tx.length)h+=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Nessun movimento: importa un PDF o aggiungine uno</text>`;
  svg.innerHTML=`<defs><linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b6bff"/><stop offset="1" stop-color="#6a2ee0" stop-opacity=".8"/></linearGradient><linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset="1" stop-color="#e83ad6" stop-opacity=".85"/></linearGradient></defs>`+h;const s=st[si]||{out:0,inc:0};const MNm=MNL[+cur.slice(5)-1];
  $('#chartTitle').textContent=s.inc||s.out?(s.out<=s.inc?`A ${MNm} ti sono rimasti ${fm(s.inc-s.out)}`:`A ${MNm} hai speso ${fm(s.out-s.inc)} più di quanto è entrato`):'Entrate e uscite mese per mese';}
svg.addEventListener('click',e=>{const m=e.target.dataset?.m;if(m){cur=m;aEnd='';renderAll()}});
const chartRO=new ResizeObserver(drawChart);chartRO.observe(svg);

function fullMonth(m,ref){const a=new Set(S.tx.filter(t=>!t.vl&&t.data.startsWith(m)).map(t=>t.conto));const r=[...new Set(S.tx.filter(t=>!t.vl&&t.data.startsWith(ref)).map(t=>t.conto))];return a.size>0&&r.every(c=>a.has(c))}
function renderShare(){const s=monthStats(cur),pm=[1,2,3].map(k=>addM(cur,-k)).filter(m=>fullMonth(m,cur)),p=pm.map(monthStats);const base=Math.max(s.inc,s.out)||1;
  const cats=Object.keys(s.cat).sort((a,b)=>s.cat[b]-s.cat[a]);const saved=Math.max(0,s.inc-s.out);
  const tot=s.out||1;
  const budC=S.bud.map(b=>b.categoria);const rows=[...new Set([...cats,...budC])];const mx=Math.max(1,...rows.map(c=>s.cat[c]||0));let tb=0,ts=0;
  $('#catTable').innerHTML=`<thead><tr><th>Categoria</th><th class="n">Speso</th><th class="n">Sulla media</th><th>Budget mensile (€)</th><th>Avanzamento</th></tr></thead><tbody>`+(rows.length?rows.map(c=>{const v=s.cat[c]||0,a=p.length?p.reduce((x,q)=>x+(q.cat[c]||0),0)/p.length:0,b=S.bud.find(x=>x.categoria===c),bv=b?ct(b.mensile):0;if(bv){tb+=bv;ts+=v}const d=a?Math.round((v-a)/a*100):null;const w=bv?Math.min(100,v/bv*100):v/mx*100;
    return`<tr><td><i class="dot" style="background:${colOf(c)}"></i>${esc(c)}</td><td class="n">${fm(v)}</td><td class="n">${d==null?'—':`<span class="${d>0?'up':'dn'}">${d>0?'+':''}${d}%</span>`}</td><td><input class="bud" data-c="${esc(c)}" inputmode="decimal" value="${bv?String(bv/100).replace('.',','):''}" placeholder="Budget" aria-label="Budget ${esc(c)}" style="max-width:8em"></td><td><div class="bar ${bv&&v>bv?'over':''}" title="${bv?fm(v)+' di '+fm(bv):''}"><i style="width:${w}%;background:${bv?`linear-gradient(90deg,${colOf(c)}88,${colOf(c)})`:'var(--mute)'};opacity:${bv?1:.35}"></i></div>${bv?`<small>${v>bv?'Sforato di '+fm(v-bv):'Restano '+fm(bv-v)}</small>`:''}</td></tr>`}).join(''):`<tr><td colspan="5" class="empty">Nessuna uscita in questo mese.</td></tr>`)+(tb?`<tr><td><b>Totale con budget</b></td><td class="n"><b>${fm(ts)}</b></td><td></td><td>${fm(tb)}</td><td><div class="bar ${ts>tb?'over':''}"><i style="width:${Math.min(100,ts/tb*100)}%;background:var(--grad)"></i></div></td></tr>`:'')+'</tbody>';
  for(const i of document.querySelectorAll('.bud'))i.onchange=()=>{const c=i.dataset.c,v=parseAmt(i.value);S.bud=S.bud.filter(b=>b.categoria!==c);if(i.value.trim()&&v>0)S.bud.push({categoria:c,mensile:v});save('bud');renderShare()};}

/* ---- Spese fisse, scadenze e previsione ---- */
const RIC_KW=/rata mutuo|finanziament|affitto|canone|abbonament|iliad|vodafone|windtre|wind tre|fastweb|kena mobile|ho\. mobile|netflix|spotify|disney|apple\.com\/bill|icloud|amazon prime|prime video|dazn|now tv|youtube premium|assicuraz|palestra|telepass/i;
const RIC_CATS=new Set(['Abbonamenti','Bollette','Stipendio','Rate e prestiti','Affitti incassati']),RIC_FREE=new Set(['Ristoranti','Spesa','Trasporti','Svago','Shopping','Regali']);
function ricPrefs(){const o={};for(const r of (S.ric||[]))o[r.k]=r.v;return o}
function ricSet(k,v){S.ric=(S.ric||[]).filter(r=>r.k!==k);if(v)S.ric.push({k,v});persist();renderAll()}
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0};
const p2=n=>String(n).padStart(2,'0');
/* Periodicità: settimanale (w) o ogni n mesi (m,n). Le scadenze sono ancorate al primo mese visto e al giorno abituale,
   limitato a fine mese (31 gen → 28/29 feb → 31 mar). */
const mIdx=d=>+d.slice(0,4)*12+ +d.slice(5,7)-1;
const dDiff=(a,b)=>Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/864e5);
const isEom=d=>+d.slice(8,10)===new Date(+d.slice(0,4),+d.slice(5,7),0).getDate();
const gcd=(a,b)=>b?gcd(b,a%b):a;
const PER_N=[1,2,3,4,6,12];
function weeklyish(L){if(L.length<4)return false;const ds=L.map(t=>t.data).sort(),md=med(L.map(t=>t.importo));if(L.some(t=>Math.abs(t.importo-md)>md*0.15))return false;
  for(let i=1;i<ds.length;i++){const g=dDiff(ds[i],ds[i-1]);if(g<5||g>9)return false}return true}
function ricPer(C,kw){if(weeklyish(C)&&!C.some(t=>t.categoria==='Contanti'))return{u:'w',n:1};const ms=[...new Set(C.map(t=>t.data.slice(0,7)))].sort().map(x=>mIdx(x+'-01'));
  if(ms.length<2){const d=C.map(t=>t.descrizione).join(' ');return /assicuraz|polizza|bollo auto|tassa automobil|\btari\b|\bimu\b/i.test(d)?{u:'m',n:12}:{u:'m',n:1}}
  let g=0;for(let i=1;i<ms.length;i++)g=gcd(ms[i]-ms[i-1],g);if(g<=1||!PER_N.includes(g))return{u:'m',n:1};
  // un mese saltato conta solo se quel conto ha movimenti in quel mese (estratto importato): altrimenti non si può dire e resta mensile
  const accs=new Set(C.map(t=>t.conto)),cov=new Set(S.tx.filter(t=>accs.has(t.conto)).map(t=>mIdx(t.data)));
  for(let x=ms[0]+1;x<ms.at(-1);x++)if(!ms.includes(x)&&!cov.has(x))return{u:'m',n:1};return{u:'m',n:g}}
function perLab(it,short){const p=it.per;if(p.u==='w')return'ogni settimana';const art=d=>[1,8,11].includes(d)?"l'"+d:'il '+d;
  return p.n===1?(short?'ogni mese':'ogni mese verso '+art(it.day)):p.n===12?'ogni anno':'ogni '+p.n+' mesi'}
const perEq=it=>it.per.u==='w'?Math.round(it.amt*52/12):Math.round(it.amt/it.per.n);
function ricOcc(it,from,to){const out=[];
  if(it.end&&it.end<to)to=isoAdd(it.end,1);
  if(it.per.u==='w'){let x=isoAdd(it.last,Math.ceil(dDiff(from,it.last)/7)*7);if(it.man&&x<it.a0)x=it.a0;for(let i=0;x<to&&i<60;i++,x=isoAdd(x,7)){const pd=it.txs.filter(t=>Math.abs(dDiff(t.data,x))<=3);out.push({d:x,paid:pd.length?pd:null})}return out}
  const n=it.per.n,a=mIdx(it.a0);let m=Math.max(mIdx(from),it.man?a:-1e9);m+=((a-m)%n+n)%n;
  for(let i=0;i<40;i++,m+=n){const y=Math.floor(m/12),mo=m%12+1,ym=y+'-'+p2(mo);const d=ym+'-'+p2(Math.min(it.day,new Date(y,mo,0).getDate()));if(d>=to)break;
    const pd=it.txs.filter(t=>t.data.startsWith(ym));if(ym+'-01'>=from.slice(0,7)+'-01')out.push({d,paid:pd.length?pd:null})}return out}
/* Ricorrenze aggiunte a mano: stanno in S.ric come {k:'man:<id>',v:'man',r:{…}} e si sincronizzano con il resto.
   Non creano movimenti: a ogni scadenza si abbina, se c'è, il movimento importato compatibile. */
const RIC_STOP=new Set(['bonifico','pagamento','addebito','accredito','sdd','sepa','rata','mese','canone','spesa','spese','del','della','per','con','dal','alla','carta','pos']);
const ricToks=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!RIC_STOP.has(w));
function ricMan(){return(S.ric||[]).filter(x=>x.v==='man'&&x.r).map(x=>({...x.r,k:x.k}))}
function ricMatch(list){const used=new Set(),td=today(),out=[];
  for(const r of list){const it={k:r.k,man:true,name:r.name,tipo:r.tipo,cat:r.cat,conto:r.conto,amt:r.amt,vari:!!r.vari,per:r.per,a0:r.a0,day:+r.a0.slice(8,10),last:r.a0,end:r.end||'',on:r.on!==false,sure:true,txs:[],amb:{},links:r.links||{},rate:r.rate||null};
    if(it.on){const occ=ricOcc({...it,txs:[]},it.a0,isoAdd(td,45)),win=it.per.u==='w'?3:10,tok=ricToks(r.name);
      for(const o of occ){const L=it.links[o.d];let pick=null;
        if(L&&L!=='-'){const t=S.tx.find(x=>x.id===L);if(t)pick=t}
        else if(!L){const okA=t=>{const c=ct(t.importo);return it.vari?Math.abs(c-it.amt)<=Math.max(300,it.amt*0.4):Math.abs(c-it.amt)<=Math.max(100,it.amt*0.05)};
          const base=S.tx.filter(t=>t.tipo===it.tipo&&!internal(t)&&!(t.tipo==='entrata'&&XSAL.test(t.descrizione))&&!used.has(t.id)&&(!it.conto||t.conto===it.conto)&&Math.abs(dDiff(t.data,o.d))<=win&&okA(t));
          const byName=tok.length?base.filter(t=>{const d=t.descrizione.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');return tok.some(w=>d.includes(w))}):[];
          const C=byName.length?byName:base.filter(t=>Math.abs(ct(t.importo)-it.amt)<=Math.max(1,it.amt*0.01));
          if(C.length===1)pick=C[0];else if(C.length>1)it.amb[o.d]=C.map(t=>t.id)}
        if(pick){used.add(pick.id);it.txs.push({id:pick.id,data:o.d,rd:pick.data,c:ct(pick.importo)})}}}
    it.ids=new Set(it.txs.map(t=>t.id));it.ms=new Set(it.txs.map(t=>t.data.slice(0,7)));out.push(it)}
  return out}
function perAdd(d,per,k){if(per.u==='w')return isoAdd(d,7*per.n*k);const m=addM(d.slice(0,7),per.n*k),dd=+d.slice(8,10),last=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();return m+'-'+pad(Math.min(dd,last))}
// rate: r.rate={n:numero totale,prev:rate pagate prima di quelle viste dall'app,tot:importo totale facoltativo}
function ricRate(it){const R=it.rate;if(!R||!(R.n>0))return null;const td=today();const seen=(it.txs||[]).filter(t=>t.data<=td);const paid=Math.min(R.n,(R.prev||0)+seen.length);
  const paidAmt=(R.prev||0)*it.amt+seen.reduce((a,t)=>a+t.c,0);const left=R.n-paid;const resid=R.tot?Math.max(0,R.tot-paidAmt):left*it.amt;return{n:R.n,paid,left,paidAmt,resid,tot:R.tot||paidAmt+resid,end:it.end}}
function ricAll(){return rcGet('ricAll',ricAll0)}
function ricAll0(){const M=ricMatch(ricMan()),taken=new Set(M.flatMap(it=>[...it.ids]));
  const D=ricDetect().filter(it=>![...it.ids].some(id=>taken.has(id)));return[...D,...M.filter(it=>it.on)].sort((a,b)=>b.amt-a.amt)}
function ricNext(it,after){return ricOcc(it,after,isoAdd(after,800)).find(o=>!o.paid&&o.d>=after)?.d||''}
const first0=C=>C.reduce((a,b)=>a.data<b.data?a:b).data;
// mensilità aggiuntive (tredicesima, quattordicesima): sono stipendio ma non sono lo stipendio del mese, quindi non chiudono la sua scadenza
const XSAL=/mens(ilit[aà])?\.? ?agg|tredicesim|quattordicesim|\b1[34](a|ª|°|esima)? mensilit|gratifica natalizia/i;
function ricDetect(){const P=ricPrefs(),g=new Map();
  // un servizio in abbonamento noto (Sky, Netflix…) scritto in modi diversi da conti diversi resta un'unica voce
  const svc=new Map();for(const t of S.tx){if(t.vl||internal(t)||t.tipo==='giroconto'||!(t.importo>0)||t.tipo==='entrata'&&XSAL.test(t.descrizione))continue;const sv=t.tipo==='uscita'&&String(t.descrizione).match(SUBS_KNOWN),sk=sv&&sv[0].toLowerCase().replace(/\s+/g,'');if(sk&&!svc.has(sk))svc.set(sk,ricMerch(t.descrizione));const k=t.tipo[0]+'|'+(sk?svc.get(sk):ricMerch(t.descrizione));if(!g.has(k))g.set(k,[]);g.get(k).push(t)}
  const out=[];
  for(const [gk,L] of g){const name=gk.slice(2);if(name==='Altro'||name==='Commissioni bancarie')continue;
    const util=L.some(t=>t.categoria==='Bollette'||/telepass/i.test(t.descrizione));const gm=new Set(L.map(t=>t.data.slice(0,7))).size,gkw=L.some(t=>RIC_KW.test(t.descrizione)||SUBS_KNOWN.test(t.descrizione)||RIC_CATS.has(t.categoria));
    if(!gkw&&((L.length/gm>1.5&&!weeklyish(L))||L.every(t=>RIC_FREE.has(t.categoria))))continue;let CL;
    if(util)CL=[L];else{CL=[];for(const t of [...L].sort((a,b)=>a.importo-b.importo)){const c=CL.find(c=>Math.abs(t.importo-c.ref)<=c.ref*0.15);if(c)c.push(t);else{const n=[t];n.ref=t.importo;CL.push(n)}}}
    for(const C of CL){const ms=new Set(C.map(t=>t.data.slice(0,7))),nm=ms.size,suf=util?'':'|'+Math.round(med(C.map(t=>t.importo)));let k=gk+suf;{const kO=gk[0]+'|'+merch(C[0].descrizione)+suf;if(kO!==k&&!(k in P)&&(kO in P))k=kO}
      const kw=C.some(t=>RIC_KW.test(t.descrizione)||SUBS_KNOWN.test(t.descrizione)||RIC_CATS.has(t.categoria));
      const dd=C.map(t=>+t.data.slice(8,10)),dsp=Math.min(Math.max(...dd)-Math.min(...dd),31-Math.max(...dd)+Math.min(...dd));
      const per=ricPer(C,kw);
      // copie dello stesso pagamento (stesso importo a pochi giorni, per esempio da due estratti dello stesso conto in formati diversi)
      // contano una volta sola: altrimenti una rata doppia in un mese sembra un pagamento qualsiasi e la ricorrenza sparisce
      const nU=ricUniq(C);
      let ok=(per.u==='w'&&(kw||!C.every(t=>RIC_FREE.has(t.categoria))))||(nm>=2&&nU/nm<=(util?2.5:1.5)&&(kw||dsp<=6||per.n>1))||(nm===1&&nU<=(util?2:1)&&kw);
      if(ok&&nm>=2&&!kw&&per.u==='m'){const sm=[...ms].sort(),acc=C[0].conto;for(let mm=addM(sm[0],per.n);mm<sm.at(-1);mm=addM(mm,per.n))if(!ms.has(mm)&&S.tx.some(t=>t.conto===acc&&t.data.startsWith(mm))){ok=false;break}}
      if(ok&&!kw&&nm<3&&!util&&C.every(t=>RX.person.test(t.descrizione.toLowerCase())&&/^(Altro|Altre entrate|Regali)$/.test(t.categoria)))ok=false;
      if(ok&&C.every(t=>t.categoria==='Rimborsi'))ok=false;
      if(ok&&!kw&&!util&&per.u==='m'&&per.n>1&&C.length<3)ok=false;
      if(P[k]==='no'||(!ok&&P[k]!=='si'))continue;
      const amt=util?Math.round(C.reduce((s,t)=>s+ct(t.importo),0)/nm):Math.round(med(C.map(t=>ct(t.importo))));
      const t0=C.reduce((a,b)=>a.data>b.data?a:b);
      const nm2=t0.categoria==='Stipendio'?'Stipendio':/rata mutuo/i.test(t0.descrizione)?'Rata mutuo':name;
      const amts=C.map(t=>t.importo),mA=med(amts);const first=C.reduce((a,b)=>a.data<b.data?a:b);
      const day=Math.round(med(C.map(t=>isEom(t.data)&&+t.data.slice(8,10)>=28?31:+t.data.slice(8,10))));
      const ov=(S.ric||[]).find(r=>r.k===k&&r.r);
      if(ov){const o=ov.r;out.push({k,name:o.name||nm2,tipo:t0.tipo,cat:o.cat||t0.categoria,conto:o.conto||t0.conto,amt:o.amt||amt,day:+o.a0?.slice(8,10)||Math.round(med(C.map(t=>+t.data.slice(8,10)))),last:t0.data,a0:o.a0||first0(C),per:o.per||ricPer(C,kw),vari:!!o.vari,end:o.end||'',rate:o.rate||null,sure:true,edited:true,ms,ids:new Set(C.map(t=>t.id)),txs:C.map(t=>({id:t.id,data:t.data,c:ct(t.importo)}))});ricGone(out.at(-1),C,P);continue}
      out.push({k,name:nm2,tipo:t0.tipo,cat:t0.categoria,conto:t0.conto,amt:per.u==='w'?Math.round(med(C.map(t=>ct(t.importo)))):amt,day,last:t0.data,a0:first.data,per,vari:util||(Math.max(...amts)-Math.min(...amts))>mA*0.1,
        sure:nm>=2||P[k]==='si'||(per.u==='w'&&C.length>=4)||(t0.tipo==='uscita'&&SUBS_KNOWN.test(t0.descrizione)),ms,ids:new Set(C.map(t=>t.id)),txs:C.map(t=>({id:t.id,data:t.data,c:ct(t.importo)}))});ricGone(out.at(-1),C,P)}}
  const seen={};for(const it of out){seen[it.name]=(seen[it.name]||0)+1}
  for(const it of out)if(seen[it.name]>1)it.name+=' ('+fm(it.amt).replace(/\s/g,' ')+')';
  return out.sort((a,b)=>b.amt-a.amt)}
/* Ricorrenze finite: dopo l'ultimo pagamento sono passate 2 scadenze di fila senza pagamento (4 se settimanale)
   e per quel conto l'estratto copre già quelle date (altrimenti potrebbe solo mancare l'import): la voce si chiude da sola.
   Vale per le riconosciute dagli estratti, anche se corrette; non se hai messo tu una data di fine o hai detto «È ancora attiva».
   Le scadenze si fermano dopo l'ultimo pagamento, così i mesi passati restano com'erano. */
const RIC_LOAN=/rata (del )?(mutuo|finanziam|prestit)|mutuo|finanziament|prestito|leasing/i;
// rate, mutui e finanziamenti: una voce che sparisce per errore è grave, quindi servono 3 scadenze saltate
const RIC_GONE_N=(u,loan)=>u==='w'?4:loan?3:2;
function ricUniq(C){const L=[...C].sort((a,b)=>a.data<b.data?-1:1),k=[];for(const t of L)if(!k.some(x=>x.importo===t.importo&&x.conto===t.conto&&Math.abs(dDiff(x.data,t.data))<=3))k.push(t);return k.length}
// servizi in abbonamento noti: bastano un pagamento e la categoria Abbonamenti per considerarli fissi, senza chiedere «Si ripete?»
const SUBS_KNOWN=/netflix|spotify|disney|prime video|amazon prime|dazn|now tv|\bsky\b|sky ?italia|icloud|google one|youtube premium|audible|paramount|mediaset ?infinity|timvision|tim vision|crunchyroll|deezer|tidal|apple music|apple tv/i;
function ricGone(it,C,P){if(it.end||it.man||(P||ricPrefs())['fine:'+it.k]==='no')return;const win=it.per.u==='w'?3:10,accs=new Set([...C.map(t=>t.conto),it.conto]);
  let cov='';for(const t of S.tx)if(accs.has(t.conto)&&t.data>cov)cov=t.data;const td=today(),lim=cov<td?cov:td,after=isoAdd(it.last,win);
  const miss=ricOcc({...it,txs:[],end:''},isoAdd(after,1),isoAdd(lim,1)).filter(o=>o.d>after&&isoAdd(o.d,win)<=lim);
  const loan=it.cat==='Rate e prestiti'||C.some(t=>t.categoria==='Rate e prestiti'||RIC_LOAN.test(t.descrizione));
  if(miss.length>=RIC_GONE_N(it.per.u,loan)){it.gone=it.last;it.end=after}}
function ricDates(it,from,to){return ricOcc(it,from,to).filter(o=>!o.paid&&o.d>=from&&o.d<to).map(o=>o.d)}
function isoAdd(iso,days){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
function varAvg(R){const fixed=new Set();for(const it of R)if(it.tipo==='uscita')for(const id of it.ids)fixed.add(id);const cm=today().slice(0,7);
  const months=[...new Set(S.tx.filter(t=>!t.vl&&!internal(t)).map(t=>t.data.slice(0,7)))].filter(m=>m<cm).sort();if(!months.length)return{v:0,f:0,n:0,rough:true,fixed,use:[]};
  const ref=months.at(-1);let use=months.filter(m=>fullMonth(m,ref)).slice(-6),rough=false;if(!use.length){use=months.slice(-6);rough=true}if(use.length<2)rough=true;
  let v=0,f=0,oo=0;for(const m of use){const fx=S.tx.filter(t=>t.data.startsWith(m)&&fixed.has(t.id)).reduce((s,t)=>s+ct(t.importo),0),o=oneOff(m,fixed);v+=Math.max(0,monthStats(m).out-fx-o);f+=fx;oo+=o}
  return{v:Math.round(v/use.length),f:Math.round(f/use.length),oo:Math.round(oo/use.length),n:use.length,rough,fixed,use}}
function varCats(VA){const out={},use=VA.use||[],n=use.length;if(!n)return[];
  for(const m of use){const cat=Object.assign({},monthStats(m).cat);for(const t of S.tx){if(!t.data.startsWith(m)||t.tipo!=='uscita'||internal(t))continue;const c=t.categoria||'Altro',v=ct(t.importo);if(VA.fixed.has(t.id)||v>=ONEOFF){if(c in cat)cat[c]-=v;continue}const o=(out[c]||={v:0,n:0,sh:{}});o.n++;const k=merch(t.descrizione)||t.descrizione;o.sh[k]=(o.sh[k]||0)+v}
    for(const c in cat){(out[c]||={v:0,n:0,sh:{}}).v+=cat[c]}}
  return Object.entries(out).map(([c,o])=>({c,v:Math.round(o.v/n),n:o.n/n,shv:Object.entries(o.sh).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({n:k,v:Math.round(v/n)})),get sh(){return this.shv.slice(0,3).map(x=>x.n)}})).filter(x=>x.v>=100).sort((a,b)=>b.v-a.v)}
const ONEOFF=30000;function oneOff(m,fixed){return S.tx.filter(t=>t.data.startsWith(m)&&t.tipo==='uscita'&&!internal(t)&&!fixed.has(t.id)&&ct(t.importo)>=ONEOFF).reduce((s,t)=>s+ct(t.importo),0)}
const MRE='gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre';
function monthBudget(m,fixed){const L=[];for(const t of S.tx){if(!internal(t))continue;const r=String(t.descrizione).toLowerCase().match(new RegExp('(?:spese|budget)\\s+(?:del\\s+|di\\s+)?(?:mese\\s+(?:di\\s+)?)?('+MRE+')'));if(!r)continue;
    const mi=MRE.split('|').indexOf(r[1])+1;let y=+t.data.slice(0,4);if(mi<+t.data.slice(5,7)-1)y++;if(`${y}-${p2(mi)}`!==m)continue;L.push(t)}
  if(!L.length)return null;const inn=L.filter(t=>t.tipo==='entrata'),src=inn.length?inn:L;const by={};for(const t of src){const a=t.tipo==='entrata'?t.conto:(t.contoDest||pairs()[t.id]?.to||'');(by[a]||=[]).push(t)}
  const [acc,ts]=Object.entries(by).sort((a,b)=>b[1].length-a[1].length)[0];const amt=Math.max(...ts.map(t=>ct(t.importo)));const when=ts.map(t=>t.data).sort()[0];
  const spent=S.tx.filter(t=>t.data.startsWith(m)&&t.conto===acc&&t.tipo==='uscita'&&!internal(t)&&!fixed.has(t.id)&&ct(t.importo)<ONEOFF).reduce((s,t)=>s+ct(t.importo),0);
  return{acc,amt,when,spent,left:amt-spent,name:accBy()[acc]?.nome||''}}
function monthPlan(R,VA){const td=today(),m=td.slice(0,7),to=addM(m,1)+'-01';const IN=R.filter(it=>it.tipo==='entrata'&&it.sure),OUT=R.filter(it=>it.tipo==='uscita');
  const occ=(L)=>L.flatMap(it=>ricDates(it,m+'-01',to).map(d=>({d,it}))).sort((x,y)=>x.d<y.d?-1:1);const st=monthStats(m),ein=occ(IN),eout=occ(OUT);
  const inExp=ein.reduce((s,o)=>s+o.it.amt,0),outExp=eout.reduce((s,o)=>s+o.it.amt,0),big=st.inc+inExp-st.out-outExp;
  const daysLeft=Math.max(1,Math.round((new Date(to+'T12:00:00')-new Date(td+'T12:00:00'))/864e5));
  const fxPaid=S.tx.filter(t=>t.data.startsWith(m)&&VA.fixed.has(t.id)).reduce((s,t)=>s+ct(t.importo),0);const oneM=oneOff(m,VA.fixed),varSpent=Math.max(0,st.out-fxPaid-oneM);const varRest=Math.max(0,VA.v-varSpent);
  const B=monthBudget(m,VA.fixed);const vr=B?Math.max(0,B.left):varRest;return{m,to,st,ein,eout,inExp,outExp,big,daysLeft,varSpent,varRest:vr,oneM,B,end:big-vr,OUT,mon:MNL[+m.slice(5,7)-1].toLowerCase()}}
const usedLab=VA=>VA.use.length?(VA.use.length===1?mLab(VA.use[0]).split(' ')[0].toLowerCase():MNL[+VA.use[0].slice(5,7)-1].slice(0,3).toLowerCase()+'–'+MNL[+VA.use.at(-1).slice(5,7)-1].slice(0,3).toLowerCase()):'';
function planText(P,VA){if(P.B){const B=P.B,head=`Il ${dLab(B.when)} hai spostato <b>${fm(B.amt)}</b> su ${esc(B.name)} per le spese di ${P.mon}: finora ne hai usati <b>${fm(B.spent)}</b>`;
    if(B.left<0)return`${head} e li hai superati di <b style="color:var(--t-neg)">${fm(-B.left)}</b>. Così chiudi il mese a <b style="color:var(${P.end>=0?'--t-pos':'--t-neg'})">${P.end>=0?'+':'−'}${fm(Math.abs(P.end))}</b>.`;
    if(P.end>=0)return`${head}, restano <b>${fm(B.left)}</b>. Anche se li usi tutti chiudi il mese a <b style="color:var(--t-pos)">+${fm(P.end)}</b>.`;
    if(P.big>0)return`${head}, restano <b>${fm(B.left)}</b>. Però le entrate di ${P.mon}, tolte le spese fisse, non bastano a coprirli tutti: se li usi tutti chiudi il mese a <b style="color:var(--t-neg)">−${fm(-P.end)}</b>. Per restare in pari fermati a <b>${fm(P.big)}</b>.`;
    return`${head}, restano <b>${fm(B.left)}</b>. Se li usi tutti chiudi il mese a <b style="color:var(--t-neg)">−${fm(-P.end)}</b>.`}if(!VA.n)return'';const per=VA.n>1?`nei mesi scorsi (${usedLab(VA)}) ne hai spesi in media <b>${fm(VA.v)}</b> al mese`:`a ${usedLab(VA)} ne hai spesi <b>${fm(VA.v)}</b>`;
  const intro=`Per le spese di tutti i giorni (escluse fisse e spese una tantum sopra ${fm(ONEOFF)}) ${per}; a ${P.mon} finora <b>${fm(P.varSpent)}</b>.`;
  if(P.end>=0)return`${intro} A questo ritmo ti bastano: dovresti chiudere il mese con circa <b style="color:var(--t-pos)">+${fm(P.end)}</b>.`;
  return`${intro} A questo ritmo te ne servirebbero ancora circa <b>${fm(P.varRest)}</b>${P.big>0?', più di quanto ti resta':''}: chiuderesti il mese a <b style="color:var(--t-neg)">−${fm(-P.end)}</b>.`}
function renderPlan(){const el=$('#rPlan');if(!el)return;if(mode==='demo'||!S.tx.length){el.hidden=true;return}const R=ricAll();if(!R.length){el.hidden=true;return}el.hidden=false;const VA=varAvg(R),P=monthPlan(R,VA);const BG=P.big<0?Math.min(P.big,P.end):P.big;
  el.innerHTML=`<h2>Da qui a fine ${P.mon}</h2><p class="pbl">${BG>=0?'Per chiudere il mese in pari puoi spendere ancora':'A fine mese rischi di andare sotto di'}</p><p class="pbig" style="color:var(${BG>=0?'--t-pos':'--t-neg'})">${fm(Math.abs(BG))}</p>
    <p class="note" style="margin:4px 0 10px">${P.big>0?`Circa ${fm(Math.round(P.big/P.daysLeft))} al giorno per i ${P.daysLeft} giorni che restano. `:''}Conta ${P.inExp?`le entrate in arrivo (<b>${fm(P.inExp)}</b>, ${P.ein.map(o=>esc(o.it.name)).join(', ')})`:'le entrate già arrivate'} e le spese fisse ancora da pagare (<b>${fm(P.outExp)}</b>).</p>
    <p style="margin:0;font-size:14px">${planText(P,VA)}</p><p style="margin:10px 0 0"><a class="link" href="#home">Vedi le scadenze ›</a></p>`}
const RIC_GR=[['w',1,'Settimanali'],['m',1,'Mensili'],['m',2,'Bimestrali'],['m',3,'Trimestrali'],['m',4,'Quadrimestrali'],['m',6,'Semestrali'],['m',12,'Annuali']];
let ricOpen=null;
function ricMonth(R,m){const from=m+'-01',to=addM(m,1)+'-01',td=today();const T={dueOut:0,paidOut:0,dueIn:0,paidIn:0};
  const items=R.map(it=>{const occ=ricOcc(it,from,to).filter(o=>o.d>=from&&o.d<to);const cnt=it.tipo==='uscita'||it.sure;
    const paidC=occ.reduce((s,o)=>s+(o.paid?o.paid.reduce((a,t)=>a+t.c,0):0),0),expC=occ.filter(o=>!o.paid).length*it.amt,due=paidC+expC;
    const late=occ.some(o=>!o.paid&&o.d<td),allPaid=occ.length&&occ.every(o=>o.paid),amb=occ.find(o=>!o.paid&&it.amb&&it.amb[o.d]);
    const st=!occ.length?'':allPaid?(it.tipo==='entrata'?'Ricevuto':'Pagato'):amb?'Quale movimento?':!it.sure?'Da confermare':late?(it.tipo==='entrata'?'Non ancora arrivato':'Scaduto'):occ.some(o=>o.paid)?'In parte':'Previsto';
    const d=occ.length?(occ.find(o=>!o.paid)||occ.at(-1)).d:ricNext(it,to);
    if(occ.length&&cnt){if(it.tipo==='uscita'){T.dueOut+=due;T.paidOut+=paidC}else{T.dueIn+=due;T.paidIn+=paidC}}
    return{it,occ,due,paidC,st,d,cnt,amb:amb?amb.d:''}});return{items,T}}
function renderRic(){const el=$('#ricBox');if(!el)return;if(mode==='demo'||!S.tx.length){el.hidden=true;return}const R=ricAll(),off=ricMatch(ricMan()).filter(it=>!it.on);el.hidden=false;
  const m=cur,{items:all,T}=ricMonth(R,m),A=accBy(),mon=MNL[+m.slice(5,7)-1].toLowerCase();
  const gone=all.filter(x=>x.it.gone&&!x.occ.length&&x.it.gone<m+'-01'),items=all.filter(x=>!gone.includes(x));
  const stc={Pagato:'ok',Ricevuto:'ok',Scaduto:'ko','Non ancora arrivato':'ko','Da confermare':'q','Quale movimento?':'q','In parte':'',Previsto:''};
  const row=x=>{const it=x.it,inn=it.tipo==='entrata';const amt=x.occ.length?x.due:it.amt;
    const r=`<div class="rr${x.occ.length?'':' off'}" data-rk="${esc(it.k)}" role="button" tabindex="0"><div class="rn"><b>${esc(it.name)}${it.man?'<i class="rman">a mano</i>':''}</b><small>${esc(it.cat||'')}${A[it.conto]?' · '+esc(A[it.conto].nome):''}${x.occ.length>1?' · '+x.occ.length+' volte':''}</small>${(q=>q?`<small class="rrate">Rata ${Math.min(q.n,q.paid+(x.occ.length&&!x.occ.every(o=>o.paid)?1:0))} di ${q.n} · ${q.left?`restano ${q.left} (${fm(q.resid)})${q.end?' fino a '+esc(mLab(q.end.slice(0,7)).toLowerCase()):''}`:'finite'}</small>`:'')(ricRate(it))}</div>
      <div class="rd">${x.occ.length?dLab(x.d):x.d?'prossima '+dLab(x.d):'—'}${x.st?(x.amb?`<button type="button" class="rst q rpick" data-pick="${esc(it.k)}" data-due="${x.amb}">Scegli il movimento</button>`:`<i class="rst ${stc[x.st]}">${x.st}</i>`):''}</div>
      <b class="rv${inn?' in':''}">${inn?'+':''}${fm(amt)}${it.vari&&!(x.occ.length&&x.occ.every(o=>o.paid))?'<i>stimato</i>':''}</b></div>`;
    return`<div class="sw"><div class="swa"><button type="button" data-rdel="${esc(it.k)}" tabindex="-1">Togli</button></div><div class="swf">${r}</div></div>`};
  const groups=RIC_GR.map(([u,n,lab])=>{const L=items.filter(x=>x.it.per.u===u&&x.it.per.n===n);if(!L.length)return'';const D=L.filter(x=>x.occ.length);
    const so=D.filter(x=>x.cnt&&x.it.tipo==='uscita').reduce((s,x)=>s+x.due,0),si=D.filter(x=>x.cnt&&x.it.tipo==='entrata').reduce((s,x)=>s+x.due,0);
    L.sort((a,b)=>(b.occ.length>0)-(a.occ.length>0)||(a.d<b.d?-1:1));const key=u+n;const open=ricOpen?ricOpen.has(key):D.length>0;
    return`<details class="rg" data-g="${key}"${open?' open':''}><summary><span class="rgl"><b>${lab}</b><small>${D.length?`${D.length} ${D.length===1?'scadenza':'scadenze'} a ${mon}`:`nessuna scadenza a ${mon}`} · ${L.length} ${L.length===1?'voce':'voci'}</small></span>
      <span class="rgt">${so?`<b>${fm(so)}</b>`:''}${si?`<b class="in">+${fm(si)}</b>`:''}${!so&&!si?'<b class="mu">—</b>':''}</span></summary><div class="rrl">${L.map(row).join('')}</div></details>`}).join('');
  el.innerHTML=`<div class="rhd"><h3>Scadenze di ${mon}</h3><button type="button" class="ghost radd" id="ricNew">Nuova</button></div>
    ${groups||'<p class="empty">Ancora nessuna ricorrenza: servono almeno due mesi di estratti, oppure aggiungine una con «Nuova».</p>'}
    ${off.length?`<details class="rg"><summary><span class="rgl"><b>Disattivate</b><small>${off.length} ${off.length===1?'voce':'voci'}: non contano nei totali</small></span></summary><div class="rrl">${off.map(it=>`<div class="rr off" data-rk="${esc(it.k)}" role="button" tabindex="0"><div class="rn"><b>${esc(it.name)}</b><small>${esc(perLab(it,1))}</small></div><div class="rd"></div><b class="rv">${fm(it.amt)}</b></div>`).join('')}</div></details>`:''}
    ${gone.length?`<details class="rg" data-gone><summary><span class="rgl"><b>Finite</b><small>${gone.length} ${gone.length===1?'voce':'voci'} non più pagate da ${gone.length===1?'2 scadenze':'almeno 2 scadenze'}: non contano più</small></span></summary><div class="rrl">${gone.map(({it})=>`<div class="rr off" data-rk="${esc(it.k)}" role="button" tabindex="0"><div class="rn"><b>${esc(it.name)}</b><small>pagata fino al ${dLab(it.gone)}</small></div><div class="rd"><button type="button" class="rpick" data-alive="${esc(it.k)}">È ancora attiva</button></div><b class="rv${it.tipo==='entrata'?' in':''}">${it.tipo==='entrata'?'+':''}${fm(it.amt)}</b></div>`).join('')}</div></details>`:''}
    <p class="note" style="margin:12px 0 0">Riconosciuti dagli estratti o aggiunti da te. Contano nel mese solo le voci che scadono in questo mese. Tocca una voce per correggerla, scorrila verso sinistra per toglierla.</p>`;
  el.querySelectorAll('details.rg[data-g]').forEach(d=>d.ontoggle=()=>{ricOpen=new Set([...el.querySelectorAll('details.rg[open][data-g]')].map(x=>x.dataset.g))});
  swipeList(el);
  el.onclick=e=>{if(e.target.id==='ricNew')return ricEdit(null);const pk=e.target.closest('[data-pick]');if(pk)return ricPick(pk.dataset.pick,pk.dataset.due);
    const al=e.target.closest('[data-alive]');if(al){ricSet('fine:'+al.dataset.alive,'no');return toast('Va bene: resta tra le ricorrenti')}
    const dl=e.target.closest('[data-rdel]');if(dl)return ricRemove(dl.dataset.rdel);const r=e.target.closest('[data-rk]');if(r)ricEdit(r.dataset.rk)};
  el.onkeydown=e=>{if(e.key==='Enter'){const r=e.target.closest('[data-rk]');if(r)ricEdit(r.dataset.rk)}}}
const RIC_PER_OPT=[['w1','Ogni settimana'],['m1','Ogni mese'],['m2','Ogni 2 mesi (bimestrale)'],['m3','Ogni 3 mesi (trimestrale)'],['m4','Ogni 4 mesi (quadrimestrale)'],['m6','Ogni 6 mesi (semestrale)'],['m12','Ogni anno']];
function ricPut(k,v,r){S.ric=(S.ric||[]).filter(x=>x.k!==k);if(v)S.ric.push(r?{k,v,r}:{k,v});persist();renderAll()}
function ricRemove(k){const old=(S.ric||[]).find(x=>x.k===k);const keep=old?JSON.parse(JSON.stringify(old)):null;
  if(k.startsWith('man:')){ricPut(k,'');toast('Ricorrenza eliminata',()=>{if(keep){S.ric.push(keep);persist();renderAll()}})}
  else{ricPut(k,'no');toast('Non è più tra le ricorrenti',()=>{S.ric=(S.ric||[]).filter(x=>x.k!==k);if(keep)S.ric.push(keep);persist();renderAll()})}}
function ricPick(k,due){const it=ricMatch(ricMan()).find(x=>x.k===k);if(!it||!it.amb[due])return;const A=accBy();
  $('#shBody').innerHTML=`<h3 style="margin:4px 0 6px">${esc(it.name)}: scadenza del ${dLab(due)}</h3><p class="note" style="margin:0 0 12px">Ci sono più movimenti che potrebbero essere questo pagamento. Quale è?</p>
    <div class="plist">${it.amb[due].map(id=>{const t=S.tx.find(x=>x.id===id);return`<button type="button" class="obtn rpk" data-id="${esc(id)}" style="display:flex;justify-content:space-between;gap:12px;text-align:left"><span>${dLab(t.data)} · ${esc(t.descrizione)}<small style="display:block;color:var(--mute)">${esc(A[t.conto]?.nome||'')}</small></span><b>${fm(ct(t.importo))}</b></button>`}).join('')}
    <button type="button" class="ghost rpk" data-id="-">Nessuno di questi</button></div>`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden';
  $('#shBody').querySelectorAll('.rpk').forEach(b=>b.onclick=()=>{const e=(S.ric||[]).find(x=>x.k===k);if(!e)return;e.r.links={...(e.r.links||{}),[due]:b.dataset.id};closeSheet();persist();renderAll();toast(b.dataset.id==='-'?'Va bene: la scadenza resta da pagare':'Abbinato')})}
function ricEdit(k){const R=ricAll(),man=ricMatch(ricMan()),it=k?(man.find(x=>x.k===k)||R.find(x=>x.k===k)):null;const isMan=!it||it.man;const td=today();
  const v=it?{name:it.name,tipo:it.tipo,amt:it.amt,vari:it.vari,per:it.per.u+it.per.n,a0:it.man?it.a0:(ricNext(it,addM(td.slice(0,7),0)+'-01')||it.a0),end:it.gone?'':it.end||'',conto:it.conto||'',cat:it.cat||'',on:it.on!==false,rate:it.rate||null}
    :{name:'',tipo:'uscita',amt:0,vari:false,per:'m1',a0:td,end:'',conto:S.acc[0]?.id||'',cat:'',on:true,rate:null};
  const before=it&&!it.man?(it.txs||[]).filter(t=>t.data<v.a0).length:0;const rP=v.rate?(v.rate.prev||0)+before:before;
  const cats=t=>[...new Set([...(t==='entrata'?CAT_IN:CAT_OUT),...S.tx.filter(x=>x.tipo===t).map(x=>x.categoria)])].filter(c=>c&&c!=='Giroconto');
  $('#shBody').innerHTML=`<h3 style="margin:4px 0 12px">${!it?'Nuova ricorrenza':isMan?'Modifica ricorrenza':'Correggi ricorrenza riconosciuta'}</h3>
    ${it&&!isMan?'<p class="note" style="margin:-6px 0 12px">L\'ho riconosciuta dai tuoi estratti. Se qualcosa non torna, correggilo qui: da ora vale la tua versione.</p>':''}
    <form id="ricF" class="edf" autocomplete="off">
      <label>Nome<input id="rfN" required maxlength="60" value="${esc(v.name)}" placeholder="Es. Affitto, Assicurazione auto"></label>
      <div class="seg" role="radiogroup" aria-label="Tipo"><label><input type="radio" name="rfT" value="uscita"${v.tipo==='uscita'?' checked':''}><span>Uscita</span></label><label><input type="radio" name="rfT" value="entrata"${v.tipo==='entrata'?' checked':''}><span>Entrata</span></label></div>
      <div class="row2"><label>Importo (€)<input id="rfA" inputmode="decimal" required value="${v.amt?String(v.amt/100).replace('.',','):''}" placeholder="0,00"></label><label>Ogni quanto<select id="rfP">${RIC_PER_OPT.map(([a,b])=>`<option value="${a}"${a===v.per?' selected':''}>${b}</option>`).join('')}</select></label></div>
      <label class="chk2"><input type="checkbox" id="rfV"${v.vari?' checked':''}> L'importo cambia ogni volta (è una stima)</label>
      <div class="row2"><label>${it&&!isMan?'Prossima scadenza':'Prima scadenza'}<input type="date" id="rfD" required value="${esc(v.a0)}"></label><label>Fino al (facoltativo)<input type="date" id="rfE" value="${esc(v.end)}"></label></div>
      <label class="chk2"><input type="checkbox" id="rfR"${v.rate?' checked':''}> È un pagamento a rate (finanziamento, mutuo, acquisto a rate)</label>
      <div class="rfrate" id="rfRB"${v.rate?'':' hidden'}><div class="row2"><label>Rate in tutto<input id="rfRn" inputmode="numeric" value="${v.rate&&!v.rate.tot?v.rate.n:''}" placeholder="Es. 24"></label><label>oppure importo totale (€)<input id="rfRt" inputmode="decimal" value="${v.rate&&v.rate.tot?String(v.rate.tot/100).replace('.',','):''}" placeholder="Es. 1200,00"></label></div>
        <label>Rate già pagate prima di questa scadenza<input id="rfRp" inputmode="numeric" value="${rP}"></label><p class="note" id="rfRI" style="margin:0"></p></div>
      <div class="row2"><label>Conto<select id="rfC"><option value="">Qualsiasi</option>${S.acc.map(a=>`<option value="${esc(a.id)}"${a.id===v.conto?' selected':''}>${esc(a.nome)}</option>`).join('')}</select></label><label>Categoria<select id="rfK"></select></label></div>
      ${isMan&&it?`<label class="chk2"><input type="checkbox" id="rfO"${v.on?' checked':''}> Attiva (se la togli resta salvata ma non conta)</label>`:''}
      <p class="note" id="rfM" style="margin:0"></p>
      <div class="row"><button type="submit" class="pri">Salva</button><button type="button" id="rfX">Annulla</button>${it?`<button type="button" class="ghost danger" id="rfDel">${isMan?'Elimina':'Non è ricorrente'}</button>`:''}</div>
      ${isMan?'<p class="note" style="margin:0">Quando importi un estratto, il pagamento che corrisponde (stesso conto, data vicina, importo simile e nome che compare nella descrizione) viene abbinato da solo alla scadenza: nessun movimento in più.</p>':''}
    </form>`;
  const fillCats=()=>{const t=document.querySelector('[name=rfT]:checked').value;$('#rfK').innerHTML=cats(t).map(c=>`<option${c===v.cat?' selected':''}>${esc(c)}</option>`).join('')};fillCats();
  document.querySelectorAll('[name=rfT]').forEach(i=>i.onchange=fillCats);
  const rInfo=()=>{const a=Math.round(parseAmt($('#rfA').value)*100),pv=$('#rfP').value,per={u:pv[0],n:+pv.slice(1)},d=$('#rfD').value,tot=Math.round(parseAmt($('#rfRt').value)*100)||0,nn=+$('#rfRn').value||(tot&&a?Math.round(tot/a):0),pd=+$('#rfRp').value||0;
    if(!(nn>0)||!/^\d{4}-\d\d-\d\d$/.test(d)){$('#rfRI').textContent='Scrivi quante rate sono in tutto, oppure l\'importo totale.';return null}const left=Math.max(0,nn-pd),end=left?perAdd(d,per,left-1):'';const sn=it?(it.txs||[]).filter(t=>t.data>=d&&t.data<=td).length:0,pn=Math.min(nn,pd+sn),ln=nn-pn;
    $('#rfRI').textContent=ln?`Pagate ${pn} di ${nn}, ne restano ${ln} (${fm(tot?Math.max(0,tot-pn*a):ln*a)}). L'ultima scade il ${dLab(end)}${dLab(end).includes(end.slice(0,4))?'':' '+end.slice(0,4)}.`:'Risultano già tutte pagate.';return{n:nn,pd,tot,end}};
  $('#rfR').onchange=()=>{$('#rfRB').hidden=!$('#rfR').checked;if($('#rfR').checked)rInfo()};['#rfRn','#rfRt','#rfRp','#rfA','#rfP','#rfD'].forEach(x=>$(x).addEventListener('input',()=>{if($('#rfR').checked)rInfo()}));if(v.rate)rInfo();
  $('#sheet').hidden=false;document.body.style.overflow='hidden';
  $('#rfX').onclick=closeSheet;if($('#rfDel'))$('#rfDel').onclick=()=>{closeSheet();ricRemove(k)};
  $('#ricF').onsubmit=e=>{e.preventDefault();const m=$('#rfM');const name=$('#rfN').value.trim(),amt=Math.round(parseAmt($('#rfA').value)*100),pv=$('#rfP').value,a0=$('#rfD').value,end=$('#rfE').value;
    if(!name)return m.textContent='Scrivi un nome.';if(!(amt>0))return m.textContent='Scrivi un importo.';if(!/^\d{4}-\d\d-\d\d$/.test(a0))return m.textContent='Scegli la data della scadenza.';if(end&&end<a0)return m.textContent='La data di fine viene prima della scadenza.';
    const r={name,tipo:document.querySelector('[name=rfT]:checked').value,amt,vari:$('#rfV').checked,per:{u:pv[0],n:+pv.slice(1)},a0,end,conto:$('#rfC').value,cat:$('#rfK').value};
    if($('#rfR').checked){const q=rInfo();if(!q)return m.textContent='Scrivi quante rate sono in tutto, oppure l\'importo totale.';const seenB=it&&!it.man?(it.txs||[]).filter(t=>t.data<a0).length:0;
      r.rate={n:q.n,prev:Math.max(0,q.pd-seenB),...(q.tot?{tot:q.tot}:{}),auto:!end||(it&&it.rate&&it.rate.auto&&end===it.end)};if(r.rate.auto)r.end=q.end||a0}
    if(isMan){const old=it?(S.ric||[]).find(x=>x.k===k)?.r:null;if($('#rfO'))r.on=$('#rfO').checked;if(old&&old.a0===a0&&JSON.stringify(old.per)===JSON.stringify(r.per))r.links=old.links;ricPut(k||'man:'+nid(),'man',r)}
    else ricPut(k,'si',r);
    closeSheet();toast(it?'Ricorrenza aggiornata':'Ricorrenza aggiunta')}}
/* Un solo calcolo per la Home: entrate e uscite del mese, già successe e previste. Lo usano il riquadro "Come chiudi il mese" e le prove. */
function homePlan(m){const R=ricAll(),VA=varAvg(R),cm=today().slice(0,7);const fxOf=mm=>S.tx.filter(t=>t.data.startsWith(mm)&&VA.fixed.has(t.id)).reduce((a,t)=>a+ct(t.importo),0);let o;
  if(m===cm){const P=monthPlan(R,VA);o={k:'now',P,inA:P.st.inc,inE:P.inExp,outA:P.st.out,fxPaid:Math.max(0,P.st.out-P.varSpent-P.oneM),varSpent:P.varSpent,oneM:P.oneM,fxE:P.outExp,varE:P.varRest,B:P.B}}
  else if(m<cm){const st=monthStats(m),fx=fxOf(m),one=oneOff(m,VA.fixed);o={k:'past',inA:st.inc,inE:0,outA:st.out,fxPaid:Math.min(fx,st.out),varSpent:Math.max(0,st.out-fx-one),oneM:Math.min(one,Math.max(0,st.out-fx)),fxE:0,varE:0}}
  else{const {T}=ricMonth(R,m);o={k:'next',inA:0,inE:T.dueIn,outA:0,fxPaid:0,varSpent:0,oneM:0,fxE:T.dueOut,varE:VA.n?VA.v:0}}
  o.R=R;o.VA=VA;o.m=m;o.inT=o.inA+o.inE;o.outT=o.outA+o.fxE+o.varE;o.end=o.inT-o.outT;o.fx=o.fxPaid+o.fxE;o.vr=o.varSpent+o.varE;return o}
function renderForecast(){const el=$('#planBox');if(!el)return;if(mode==='demo'||!S.tx.length){el.hidden=true;return}el.hidden=false;
  const m=cur,td=today(),cm=td.slice(0,7),mon=MNL[+m.slice(5,7)-1].toLowerCase();let per='m';try{per=localStorage.getItem('conti.prev')||'m'}catch(e){}if(m!==cm)per='m';
  const H=homePlan(m),{R,VA}=H;const last=S.tx.reduce((a,t)=>!t.vl&&t.data>a?t.data:a,'');const stale=m===cm&&last&&last<isoAdd(td,-10);
  const L=(a,b,c='')=>`<div class="pl${c}"><span>${a}</span><b>${b}</b></div>`,est=' <i>stima</i>',pc=v=>H.outT?Math.round(v/H.outT*100):0;
  const sgn=v=>`<b class="pbig" style="color:var(${v>=0?'--t-pos':'--t-neg'})">${v>=0?'+':'−'}${fm(Math.abs(v))}</b>`;
  let title,bigLab,big,sub='',lines='';
  if(per!=='m'){const days=per==='90'?90:30,to=isoAdd(td,days),occ=(Lx)=>Lx.flatMap(it=>ricDates(it,td,to).map(d=>({d,it})));
    const inE=occ(R.filter(it=>it.tipo==='entrata'&&it.sure)).reduce((s,o)=>s+o.it.amt,0),fxE=occ(R.filter(it=>it.tipo==='uscita')).reduce((s,o)=>s+o.it.amt,0),vE=Math.round(VA.v*days/30);
    title=`I prossimi ${days} giorni`;bigLab=`Dovresti ${inE-fxE-vE>=0?'mettere da parte':'andare sotto di'} circa`;big=inE-fxE-vE;
    lines=L('Entrate previste'+est,fm(inE),' est')+L('Spese fisse previste'+est,fm(fxE),' est')+L('Spese non fisse, al tuo ritmo'+est,fm(vE),' est')+L('Totale',`<span style="color:var(${big>=0?'--t-pos':'--t-neg'})">${big>=0?'+':'−'}${fm(Math.abs(big))}</span>`,' t')}
  else{title=H.k==='past'?`Com'è andato ${mon}`:`Come chiudi ${mon}`;bigLab=H.k==='past'?'Hai chiuso il mese a':H.k==='now'?'Se va come al solito, chiudi il mese a circa':'Se va come al solito, dovresti chiudere il mese a circa';big=H.end;
    if(H.k==='now'){const P=H.P;sub=(P.big>0&&H.end<0?`Per restare in pari puoi spendere ancora <b>${fm(P.big)}</b>, circa ${fm(Math.round(P.big/P.daysLeft))} al giorno. `:'')+planText(P,VA)}
    const fut=H.k!=='past';
    lines=`<div class="hpc"><h4>Entrate</h4>`+(H.k==='past'?L('Arrivate',fm(H.inA)):H.k==='now'?L('Arrivate',fm(H.inA))+L('In arrivo'+est,fm(H.inE),' est'):L('Previste'+est,fm(H.inE),' est'))+L('Totale entrate',`<span style="color:var(--t-in)">${fm(H.inT)}</span>`,' t')+
      `</div><div class="hpc"><h4>Uscite</h4>`+(H.k!=='next'?L(H.k==='past'?'Spese del mese':'Già spese',fm(H.outA))+L('fisse',fm(H.fxPaid),' s')+L('non fisse',fm(H.varSpent),' s')+(H.oneM?L(`straordinarie (da ${fm(ONEOFF)} in su)`,fm(H.oneM),' s'):''):'')+
      (fut?L((H.k==='now'?'Fisse ancora da pagare':'Spese fisse previste')+est,fm(H.fxE),' est')+L((H.k==='now'?'Non fisse ancora previste':'Spese non fisse, al tuo ritmo')+est,fm(H.varE),' est'):'')+
      L(`Totale uscite<small>fisse ${pc(H.fx)}% · non fisse ${pc(H.vr)}%${H.oneM?` · straordinarie ${pc(H.oneM)}%`:''}</small>`,`<span style="color:var(--t-out)">${fm(H.outT)}</span>`,' t')+'</div>'}
  el.innerHTML=`<h3>${title}</h3>${m===cm?`<div class="seg" role="radiogroup" aria-label="Periodo della previsione" style="margin:12px 0">${[['m','Questo mese'],['30','30 giorni'],['90','90 giorni']].map(([v,l])=>`<label><input type="radio" name="prevp" value="${v}"${v===per?' checked':''}><span>${l}</span></label>`).join('')}</div>`:''}
    <p class="pbl">${bigLab}</p><p style="margin:0">${sgn(big)}</p>${sub?`<p class="note" style="margin:6px 0 4px">${sub}</p>`:''}<div class="plist hplan">${lines}</div>
    ${m>=cm?`<p class="note" style="margin:12px 0 0">Le voci con <i>stima</i> vengono dalle scadenze qui sotto e da quanto spendi di solito${VA.rough?', con pochi mesi completi di dati: più estratti importi, più è precisa':''}.${stale?` Gli ultimi movimenti importati sono del ${dLab(last)}: importa gli estratti nuovi per un calcolo più preciso.`:''}</p>`:''}`;
  el.querySelectorAll('[name=prevp]').forEach(i=>i.onchange=()=>{try{localStorage.setItem('conti.prev',i.value)}catch(e){}renderForecast()})}
/* scorri verso sinistra per togliere, come in Mail */
function swCol(r,p){p=Math.max(0,Math.min(1,p));const b=r.querySelector('.swa button');const h=50-46*p,l=62-4*p;b.style.background=`linear-gradient(90deg,hsl(${Math.min(52,h+16)} 96% ${l+6}%),hsl(${h} 90% ${l}%))`;b.style.color=h>28?'#4a3600':'#fff'}
function swipeList(root){if(!root||root._sw)return;root._sw=1;let st=null,justSw=0;const W=92;
  const closeAll=ex=>root.querySelectorAll('.sw.open').forEach(r=>{if(r!==ex){r.classList.remove('open');r.querySelector('.swf').style.transform=''}});
  root.addEventListener('pointerdown',e=>{const f=e.target.closest('.swf');if(!f||e.target.closest('button'))return;const r=f.parentElement;closeAll(r);st={f,r,x:e.clientX,y:e.clientY,base:r.classList.contains('open')?-W:0,dx:0,h:null,raf:0}},{passive:true});
  root.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;if(st.h===null){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;st.h=Math.abs(dx)>Math.abs(dy);if(st.h){st.r.classList.add('drag');st.x=e.clientX-(dx>0?8:-8);try{st.f.setPointerCapture(e.pointerId)}catch(_){}}}
    if(!st.h)return;st.dx=e.clientX-st.x;if(st.raf)return;const s0=st;s0.raf=requestAnimationFrame(()=>{s0.raf=0;const w=s0.w||(s0.w=s0.f.offsetWidth);let x=Math.min(0,s0.base+s0.dx);x=Math.max(x,-w*.9);s0.f.style.transform=`translate3d(${x}px,0,0)`;s0.r.classList.toggle('full',x<-w*.55);s0.r.querySelector('.swa button').style.width=Math.max(84,-x-8)+'px';swCol(s0.r,-x/(w*.55))})},{passive:true});
  const end=()=>{if(!st)return;const {f,r,h}=st;if(st.raf)cancelAnimationFrame(st.raf);r.classList.remove('drag');const bb=r.querySelector('.swa button');const x=st.base+st.dx,w=f.offsetWidth;st=null;if(!h)return;justSw=Date.now();
    if(x<-w*.55){r.classList.add('gone');f.style.transform=`translateX(${-w}px)`;setTimeout(()=>r.querySelector('.swa button').click(),180);return}
    if(x<-W/2){r.classList.add('open');f.style.transform=`translateX(${-W}px)`;bb.style.width='';swCol(r,W/(w*.55))}else{r.classList.remove('open','full');f.style.transform='';bb.style.width=''}};
  root.addEventListener('pointerup',end);root.addEventListener('pointercancel',end);
  root.addEventListener('click',e=>{if(Date.now()-justSw<350&&!e.target.closest('.swa')){e.stopPropagation();e.preventDefault();return}if(e.target.closest('.swa'))return;const o=root.querySelector('.sw.open');if(o&&!e.target.closest('.sw.open .swa')){if(!e.target.closest('button')){closeAll(null);e.stopPropagation()}}},true)}
/* Dove puoi risparmiare: consigli calcolati solo su questo dispositivo, sugli stessi mesi e sulle stesse spese fisse della Home (varAvg). Non toccano mai casa, rate, bollette, tasse, salute e spese una tantum. */
const TIP_CATS=['Ristoranti','Svago','Shopping','Viaggi','Cura personale','Regali'];
const RLV={l:{lab:'Leggero',bar:1/3,bt:'Basta saltarne una su tre.',rN:4,rP:0,ab:1,sh:.1,shMin:8000,sp:0,bo:0},m:{lab:'Medio',bar:1/2,bt:'Basta saltarne una su due.',rN:2,rP:.25,ab:2,sh:.25,shMin:4000,sp:0,bo:0},a:{lab:'Alto',bar:2/3,bt:'Tienine una su tre.',rN:2,rP:.4,ab:9,sh:.4,shMin:2000,sp:.1,bo:.1}};
const rLevel=()=>{let v='l';try{v=localStorage.getItem('conti.risp')||'l'}catch(e){}return RLV[v]?v:'l'};
function saveTips(lv){const L=RLV[lv||rLevel()];const R=ricAll(),VA=varAvg(R),ms=VA.use;if(!ms.length)return{tips:[],ms,VA,inc:0};const n=ms.length,cm=today().slice(0,7);
  const T=S.tx.filter(t=>t.tipo==='uscita'&&!internal(t)&&!VA.fixed.has(t.id)&&ct(t.importo)<ONEOFF&&ms.some(m=>t.data.startsWith(m)));
  const inc=ms.reduce((a,m)=>a+monthStats(m).inc,0)/n,tips=[],r5=v=>Math.max(0,Math.round(v/500)*500),sum=(A,f)=>A.reduce((a,x)=>a+f(x),0);
  const sm=T.filter(t=>t.categoria==='Ristoranti'&&ct(t.importo)<1500),smN=sm.length/n,smV=sum(sm,t=>ct(t.importo))/n;
  if(smN>=4)tips.push({id:'bar',ic:'☕',c:'Ristoranti',t:'Bar e piccoli pasti',d:`In media ${Math.round(smN)} spese al mese sotto i 15 €, in tutto ${fm(smV)}. ${L.bt}`,v:r5(smV*L.bar)});
  const big=T.filter(t=>t.categoria==='Ristoranti'&&ct(t.importo)>=1500),bN=big.length/n,bV=sum(big,t=>ct(t.importo))/n;
  if(bN>=L.rN){const v=L.rP?bV*L.rP:bV/bN;tips.push({id:'rist',ic:'🍽',c:'Ristoranti',t:'Pranzi e cene fuori',d:`In media ${Math.round(bN)} al mese, in tutto ${fm(bV)}. ${L.rP?`Uno su ${Math.round(1/L.rP)} cucinato a casa, o un locale più semplice, vale:`:'Uno in meno al mese vale:'}`,v:r5(v)})}
  const ab=R.filter(it=>it.tipo==='uscita'&&!it.gone&&it.cat==='Abbonamenti'),abV=sum(ab,perEq);
  if(ab.length>=2){const am=ab.map(perEq).filter(v=>v>=500).sort((a,b)=>a-b);if(am.length){const k=Math.min(L.ab,am.length-(L.ab>2?1:0))||1;const v=L.ab===1?am[Math.floor((am.length-1)/2)]:sum(am.slice(0,k),x=>x);
    tips.push({id:'abb',ic:'▶',c:'Abbonamenti',t:'Abbonamenti',d:`Ne paghi ${ab.length}, in tutto ${fm(abV)} al mese: ${ab.slice(0,4).map(it=>esc(it.name)).join(', ')}${ab.length>4?'…':''}. ${L.ab===1?'Se uno non lo usi più, disdirlo vale circa:':L.ab===2?'Disdire i due che usi meno vale circa:':'Tenere solo quello che usi di più vale circa:'}`,v})}}
  const shV=sum(T.filter(t=>['Shopping','Svago','Cura personale','Regali'].includes(t.categoria)),t=>ct(t.importo))/n;
  if(shV>=L.shMin)tips.push({id:'shop',ic:'🛍',c:'Shopping',t:'Acquisti e svago',d:`In media ${fm(shV)} al mese, escluse le spese grandi. ${L.sh<.2?'Aspettare due giorni prima degli acquisti non necessari ne fa risparmiare circa un decimo:':L.sh<.3?'Un tetto mensile e niente acquisti d\'impulso valgono circa un quarto:':'Un budget fisso per lo svago e solo acquisti programmati valgono circa:'}`,v:r5(shV*L.sh)});
  if(L.sp){const spV=sum(T.filter(t=>t.categoria==='Spesa'),t=>ct(t.importo))/n;if(spV>=15000)tips.push({id:'spesa',ic:'🛒',c:'Spesa',t:'Spesa al supermercato',d:`In media ${fm(spV)} al mese. Lista fissa, offerte e marche del supermercato valgono circa un decimo:`,v:r5(spV*L.sp)})}
  if(L.bo){const bo=R.filter(it=>it.tipo==='uscita'&&!it.gone&&it.cat==='Bollette'),boV=sum(bo,perEq);if(boV>=5000)tips.push({id:'boll',ic:'💡',c:'Bollette',t:'Luce, gas e telefono',d:`Paghi circa ${fm(boV)} al mese di bollette. Confrontare una volta l'anno le offerte (per esempio sul Portale Offerte di ARERA) vale di solito un decimo:`,v:r5(boV*L.bo)})}
  if(n>=3){const last=ms.at(-1),prev=ms.slice(0,-1);for(const c of TIP_CATS){const vOf=m=>T.filter(t=>t.categoria===c&&t.data.startsWith(m)).reduce((a,t)=>a+ct(t.importo),0);const lv=vOf(last),av=prev.reduce((a,m)=>a+vOf(m),0)/prev.length;
    if(av>0&&lv>av*1.3&&lv-av>=3000)tips.push({id:'up:'+c,ic:'↗',c,t:`${c} in crescita`,d:`A ${MNL[+last.slice(5,7)-1].toLowerCase()} ${fm(lv)}, di solito ${fm(av)}: +${Math.round((lv-av)/av*100)}%. Tornare alla tua media vale:`,v:r5(lv-av)})}}
  const st=k=>(S.ric||[]).find(x=>x.k==='tip:'+k);for(const x of tips){const o=st(x.id);x.no=o&&o.v==='no';x.on=o&&o.v==='si'?o.r:null;
    if(x.on){x.now=S.tx.filter(t=>t.tipo==='uscita'&&!internal(t)&&(!VA.fixed.has(t.id)||x.c==='Bollette')&&ct(t.importo)<ONEOFF&&t.categoria===x.c&&t.data.startsWith(cm)).reduce((a,t)=>a+ct(t.importo),0)}}
  return{tips:tips.filter(x=>x.v>=500),ms,VA,inc}}
const fe=v=>Math.round(v/100).toLocaleString('it-IT')+' €';
function renderTips(){const el=$('#tips');if(!el)return;const box=$('#saveBox');if(mode==='demo'||!S.tx.length){box.hidden=true;return}box.hidden=false;
  const lv=rLevel(),{tips,ms,VA,inc}=saveTips(lv),act=tips.filter(x=>!x.no),tot=act.reduce((a,x)=>a+x.v,0),mon=MNL[+today().slice(5,7)-1].toLowerCase();
  $('#tipSum').textContent=tot?`Circa +${fe(tot)} al mese · livello ${RLV[lv].lab.toLowerCase()}`:'Piccoli ritocchi senza cambiare abitudini';
  if(!ms.length){el.innerHTML='<p class="empty">Servono almeno due mesi di estratti per darti consigli sulle tue spese.</p>';return}
  const card=x=>`<div class="tip${x.no?' no':''}"><span class="tic">${x.ic}</span><div class="ttx"><b>${esc(x.t)}</b><p>${x.d}</p>${x.on?`<p class="ton">Ci stai provando da ${esc(mLab(x.on.m).toLowerCase())}: a ${mon} finora ${fm(x.now)} in ${esc(x.c)}.</p>`:''}
    <div class="tbt">${x.no?`<button type="button" class="ghost" data-tip="${esc(x.id)}" data-v="">Rimetti</button>`:x.on?`<button type="button" class="ghost" data-tip="${esc(x.id)}" data-v="">Smetti di seguirlo</button>`:`<button type="button" class="tgo" data-tip="${esc(x.id)}" data-v="si">Ci provo</button><button type="button" class="ghost" data-tip="${esc(x.id)}" data-v="no">Non fa per me</button>`}</div></div><span class="tv">−${fe(x.v)}<small>al mese</small></span></div>`;
  const seg=`<div class="seg" role="radiogroup" aria-label="Quanto vuoi risparmiare" style="margin:0 0 12px">${Object.entries(RLV).map(([k,o])=>`<label><input type="radio" name="rlv" value="${k}"${k===lv?' checked':''}><span>${o.lab}</span></label>`).join('')}</div>`;
  el.innerHTML=seg+(tot?`<p class="pbl" style="margin:0">${lv==='l'?'Senza cambiare le tue abitudini':lv==='m'?'Con qualche attenzione in più':'Con un impegno deciso'} potresti mettere da parte circa</p><p class="pbig" style="color:var(--t-pos);margin:2px 0">+${fe(tot)} al mese</p><p class="note" style="margin:0 0 6px">${inc?`Il ${Math.max(1,Math.round(tot/inc*100))}% delle tue entrate, `:''}${fe(tot*12)} in un anno. Calcolato sulle spese di ${esc(usedLab(VA))}.</p>`:'<p class="note" style="margin:0 0 6px">Per ora non vedo spese di tutti i giorni da ritoccare. Ottimo.</p>')+
    `<p class="note tlock">🔒 Calcolato su questo dispositivo: i tuoi movimenti non vengono mandati a nessuno.</p>`+act.map(card).join('')+
    (ms.length<3?`<div class="tip soon"><span class="tic">↗</span><div class="ttx"><b>Spese sopra la tua media</b><p>Con almeno 3 mesi di estratti ti dirò anche quali categorie stanno crescendo rispetto al solito.</p></div></div>`:'')+
    (tips.some(x=>x.no)?`<details class="tnos"><summary>Messi da parte (${tips.filter(x=>x.no).length})</summary>${tips.filter(x=>x.no).map(card).join('')}</details>`:'')+
    `<p class="note" style="margin:12px 0 0">Non tocco mai mutuo, rate, casa, tasse, salute e spese una tantum${lv==='a'?'. Al livello Alto guardo anche spesa e bollette':', né le bollette'}.</p>`;
  el.querySelectorAll('[name=rlv]').forEach(i=>i.onchange=()=>{try{localStorage.setItem('conti.risp',i.value)}catch(e){}renderTips()});
  el.onclick=e=>{const b=e.target.closest('[data-tip]');if(!b)return;const k='tip:'+b.dataset.tip,v=b.dataset.v;S.ric=(S.ric||[]).filter(x=>x.k!==k);if(v==='si')S.ric.push({k,v,r:{m:today().slice(0,7)}});else if(v)S.ric.push({k,v});persist();renderTips()}}
let rKind='f',rSel='';function renderRecur(){const el=$('#recur');if(!el)return;const RA=ricAll(),VA=varAvg(RA),td=today(),R=RA.filter(it=>!it.gone);const OUT=R.filter(it=>it.tipo==='uscita'),IN=R.filter(it=>it.tipo==='entrata');
  if(!R.length){el.innerHTML='<p class="empty">Servono almeno due mesi di movimenti per riconoscere abbonamenti, bollette e rate.</p>';return}
  const F=OUT.reduce((s,it)=>s+perEq(it),0),V=VA.v,tot=F+V||1,pf=Math.round(F/tot*100);
  const next=it=>{const d=ricNext(it,td);return d&&d<isoAdd(td,400)?'prossima '+dLab(d):''};
  const art=d=>[1,8,11].includes(d)?"l'"+d:'il '+d;
  const row=it=>`<div class="rc" data-rk="${esc(it.k)}" role="button" tabindex="0" style="cursor:pointer" aria-label="Modifica ${esc(it.name)}"><div><b>${esc(it.name)}</b><small>${esc(it.cat||'')} · ${perLab(it)}${next(it)?' · '+next(it):''}</small>${it.sure?'':`<span class="rq">Si ripete ${perLab(it,1)}? <button type="button" class="ghost" data-rsi="${esc(it.k)}">Sì</button><button type="button" class="ghost" data-rno="${esc(it.k)}">No</button></span>`}</div><span class="ra">${fm(it.amt)}${it.per.u==='m'&&it.per.n===1?'':`<small>${fm(perEq(it))} al mese</small>`}</span>${it.sure?`<button type="button" class="ghost rxh" data-rno="${esc(it.k)}" aria-label="Non è fissa: togli ${esc(it.name)}">Togli</button>`:''}</div>`;
  const srow=it=>`<div class="sw"><div class="swa"><button type="button" data-rno="${esc(it.k)}" tabindex="-1">Togli</button></div><div class="swf">${row(it)}</div></div>`;
  const nNo=(S.ric||[]).filter(r=>r.v==='no').length;
  const VC=varCats(VA),nf=rKind==='v',FP=i=>`hsl(${[18,345,300,262,32,325,280,245][i%8]} ${82-(i>>3)*6}% ${62-(i>>3)*10}%)`;
  const OS=OUT.slice().sort((a,b)=>perEq(b)-perEq(a)),parts=nf?VC.map(x=>({id:x.c,n:x.c,v:x.v,c:colOf(x.c)})):OS.map((it,i)=>({id:it.k,n:it.name,v:perEq(it),c:FP(i)}));
  if(rSel&&!parts.some(x=>x.id===rSel))rSel='';const ptot=parts.reduce((a,x)=>a+x.v,0)||1,sp=parts.find(x=>x.id===rSel);
  const ap=x=>x<0.75?'meno di un pagamento al mese':Math.round(x)===1?'circa un pagamento al mese':`circa ${Math.round(x)} pagamenti al mese`;
  const vrow=x=>`<div class="rc"><div><b>${esc(x.c)}</b><small>${ap(x.n)}${x.sh.length?' · '+x.sh.map(esc).join(', '):''}</small></div><span class="ra">${fm(x.v)}<small>${Math.round(x.v/tot*100)}% delle spese</small></span></div>`;
  const seg=`<div class="seg" role="radiogroup" aria-label="Quali spese" style="margin:0 0 14px"><label><input type="radio" name="rkind" value="f"${nf?'':' checked'}><span>Fisse · ${pf}%</span></label><label><input type="radio" name="rkind" value="v"${nf?' checked':''}><span>Non fisse · ${100-pf}%</span></label></div>`;
  const pie=parts.length?`<div class="pie ${rSel?'sel':''}">${pieSvg(parts,ptot,sp?fm(sp.v):fm(nf?V:F),sp?(sp.n.length>22?sp.n.slice(0,21)+'…':sp.n):(nf?'non fisse al mese':'fisse al mese'),rSel)}<div class="leg">${parts.map(x=>`<button type="button" data-rs="${esc(x.id)}" class="${rSel===x.id?'on':''}"><i class="dot" style="background:${x.c}"></i><span>${esc(x.n)}</span><span class="v">${fm(x.v)}</span><span class="pct">${Math.round(x.v/tot*100)}%</span></button>`).join('')}</div></div>${rSel?`<button type="button" class="allbtn" data-rs="${esc(rSel)}">${nf?'Mostra tutte le categorie':'Mostra tutte le voci'}</button>`:`<p class="note" style="margin:10px 0 0">${nf?'Tocca una categoria per vedere dove spendi.':'Tocca una voce per vedere il dettaglio.'}</p>`}`:'';
  let body;if(nf){const L=rSel?VC.filter(x=>x.c===rSel):VC;body=`<h4>${rSel?esc(rSel):'Spese non fisse (stima)'}</h4><p class="note" style="margin:0 0 4px">Media al mese di ${esc(usedLab(VA))}${VA.rough?', stima ancora grezza':''}. Le spese una tantum sopra ${fe(ONEOFF)} non contano.</p>`+(L.map(vrow).join('')||'<p class="note">Nessuna.</p>')+(rSel&&L[0]?(()=>{const A=L[0].shv,sh=A.slice(0,8),R=A.slice(8),rv=R.reduce((a,x)=>a+x.v,0),all=A.reduce((a,x)=>a+x.v,0),rb=all-L[0].v;const mx=Math.max(sh[0]?.v||1,1);
      return`<h4>Dove spendi, in media al mese</h4>`+hbars(sh,mx,colOf(rSel))+(R.length?`<details class="shmore"><summary><span>Altri ${R.length} ${R.length===1?'negozio':'negozi'}</span><b>${fm(rv)}</b></summary>${hbars(R,mx,colOf(rSel))}</details>`:'')+`<p class="note" style="margin:6px 0 0">${rb>=100?`In tutto ${fm(all)}, meno ${fm(rb)} di rimborsi e resi: ${fm(L[0].v)} al mese.`:`In tutto ${fm(L[0].v)} al mese.`}</p>`})():'')}
  else{const L=rSel?OUT.filter(it=>it.k===rSel):[];body=rSel?`<h4>Dettaglio</h4>`+(L.map(srow).join('')||'<p class="note">Nessuna.</p>'):`<p class="note" style="margin:12px 0 0">Le scadenze del mese, con pagate e da pagare, sono nella <a href="#home">Home</a>.</p>`}
  el.innerHTML=`<p class="note" style="margin:-6px 0 12px">Riconosciute da sole guardando cosa si ripete e ogni quanto. Le voci che non arrivano ogni mese contano in media al mese.</p>
    ${seg}${pie}${body}
    ${nNo&&!rSel?`<p style="margin:10px 0 0"><button type="button" class="link" id="rRes" style="background:none;border:0;padding:0">Rimetti le ${nNo} voci tolte</button></p>`:''}`;
  el.querySelectorAll('[name=rkind]').forEach(i=>i.onchange=()=>{rKind=i.value;rSel='';renderRecur()});
  swipeList(el);el.onclick=e=>{const ps=e.target.closest('[data-rs],[data-pc]');if(ps){const k=ps.dataset.rs||ps.dataset.pc;rSel=rSel===k?'':k;return renderRecur()}const a=e.target.closest('[data-rno]'),b=e.target.closest('[data-rsi]');if(a&&a.dataset.rno.startsWith('man:'))return ricRemove(a.dataset.rno);if(a){ricSet(a.dataset.rno,'no');toast('Tolta dalle spese fisse',()=>ricSet(a.dataset.rno,''))}else if(b){ricSet(b.dataset.rsi,'si');toast('Segnata come spesa fissa')}else if(e.target.id==='rRes'){S.ric=(S.ric||[]).filter(r=>r.v!=='no');persist();renderAll()}else{const r=e.target.closest('[data-rk]');if(r)ricEdit(r.dataset.rk)}};el.onkeydown=e=>{if(e.key==='Enter'){const r=e.target.closest('[data-rk]');if(r&&e.target===r)ricEdit(r.dataset.rk)}}}

function sgn(t,id){const v=ct(t.importo);if(t.tipo==='entrata')return t.conto===id?v:0;if(t.tipo==='uscita')return t.conto===id?-v:0;return(t.conto===id?-v:0)+(t.contoDest===id?v:0)}
const known=a=>a.noto!==false||!!a.anchor;
function renderMissing(){const el=$('#miss');if(!el)return;const ms=[...new Set(S.tx.map(t=>t.data.slice(0,7)))].sort();const cm=today().slice(0,7);const L=[];if(ms.length){const lo=ms[0],hi=ms.filter(m=>m<cm).at(-1)||ms.at(-1);for(const a of S.acc){if(!S.tx.some(t=>t.conto===a.id))continue;const miss=[];for(let m=lo;m<=hi;m=addM(m,1))if(!S.tx.some(t=>t.conto===a.id&&t.data.startsWith(m)))miss.push(m);if(miss.length)L.push([a,miss])}}
  $('#missBox').hidden=!L.length;el.innerHTML=L.map(([a,m])=>`<div class="acc"><span><b>${esc(a.nome)}</b><small style="display:block;color:var(--mute);font-size:13px">${a.tipo==='telepass'?'se in quel mese non l\'hai usato, ignoralo':'manca'}</small></span><span style="text-align:right;color:var(--t-out);font-weight:600">${m.map(x=>esc(mLab(x))).join(', ')}</span></div>`).join('')}
function renderRisp(){if(!$('#rList'))return;const el=$('#rHero')||document.createElement('div');const cm=today().slice(0,7);let ms=[...new Set(S.tx.filter(t=>!internal(t)).map(t=>t.data.slice(0,7)))].sort();
  if(!ms.length){el.innerHTML='<p>Importa un estratto conto per vedere quanto metti da parte.</p>';$('#rMonths').hidden=true;return}$('#rMonths').hidden=false;const all=[];for(let m=ms[0];m<=ms.at(-1);m=addM(m,1))all.push(m);
  const per=(document.querySelector('[name=rper]:checked')||{}).value||'all';const sel=per==='all'?all:per==='c'?rngMonths():all.slice(-(+per));const st=sel.map(monthStats);const inc=st.reduce((a,x)=>a+x.inc,0),out=st.reduce((a,x)=>a+x.out,0),d=inc-out;
  const ref=all.at(-1),part=sel.filter(m=>!fullMonth(m,ref));const lab=sel.length===1?mLab(sel[0]):(sel[0].slice(0,4)===sel.at(-1).slice(0,4)?`${MNL[+sel[0].slice(5)-1]} – ${mLab(sel.at(-1))}`:`${mLab(sel[0])} – ${mLab(sel.at(-1))}`);const n=sel.length;
  el.innerHTML=`<p>${n===1?'A':per==='c'?'Da':'In'} ${n===1?esc(lab):per==='c'?`${esc(sel[0].slice(0,4)===sel.at(-1).slice(0,4)?MNL[+sel[0].slice(5)-1]:mLab(sel[0]))} a ${esc(mLab(sel.at(-1)))} (${n} mesi)`:`${n} mesi (${esc(lab)})`}</p><div class="big" style="color:${d>=0?'var(--t-pos)':'var(--t-neg)'}">${d>=0?'+':'−'}${fm(Math.abs(d))}</div><p>${d>=0?`hai messo da parte ${(()=>{const q=inc?Math.round(d/inc*100):0;return(/^(8\d?|11)$/.test(String(q))?'l\'':'il ')+'<b>'+q+'%</b>'})()} di quello che è entrato`:`hai speso più di quanto è entrato`}${n>1?` · in media ${d>=0?'+':'−'}${fm(Math.abs(d)/n)} al mese`:''}</p><div class="rk"><span>Entrate<b style="color:var(--t-in)">${fm(inc)}</b></span><span>Uscite<b style="color:var(--t-out)">${fm(out)}</b></span></div>${part.length?`<p class="note" style="margin-top:12px">${part.length===n?'Dati':'Alcuni mesi hanno dati'} parziali: mancano degli estratti (vedi sotto).</p>`:''}`;
  const rows=all.slice().reverse();let mx=1;const S2={};for(const m of rows){const x=monthStats(m);S2[m]=x.inc-x.out;mx=Math.max(mx,Math.abs(S2[m]))}let cum=0;const cumOf={};for(const m of all){cum+=S2[m];cumOf[m]=cum}
  $('#rList').innerHTML=rows.map(m=>{const v=S2[m],w=Math.abs(v)/mx*50;return`<div class="rrow${fullMonth(m,ref)?'':' part'}${sel.includes(m)?'':' outr'}"><span>${esc(MN[+m.slice(5)-1][0].toUpperCase()+MN[+m.slice(5)-1].slice(1))} ${m.slice(0,4)}${fullMonth(m,ref)?'':'<small>parziale</small>'}</span><div class="bw"><i style="${v>=0?`left:50%;width:${w}%;background:var(--c-pos)`:`right:50%;width:${w}%;background:var(--c-neg)`}"></i></div><span class="v" style="color:${v>=0?'var(--t-pos)':'var(--t-neg)'}">${v>=0?'+':'−'}${fm(Math.abs(v))}<small>totale ${cumOf[m]>=0?'+':'−'}${fm(Math.abs(cumOf[m]))}</small></span></div>`}).join('')+`<p class="note" style="margin-top:10px">Ogni mese: entrate meno spese, come nella Home. "Totale" è quanto hai messo da parte dal primo mese importato fino a quel mese. Non contano l'acquisto della casa, il mutuo e i soldi passati tra i tuoi conti.</p>`}
document.querySelectorAll('[name=rper]').forEach(i=>i.onchange=()=>{syncRng();renderRisp()});
for(const k of['a','r'])for(const f of['From','To'])if($('#'+k+f))$('#'+k+f).onchange=()=>{const a=$('#'+k+'From').value,b=$('#'+k+'To').value;if(a&&b){setRng(a,b);syncRng();renderRisp();renderAnalysis()}};
function renderAccounts(){renderMissing();if($('#accSum'))$('#accSum').textContent=S.acc.length?S.acc.length+(S.acc.length===1?' conto':' conti'):'';try{renderRisp()}catch(e){reportErr(e)}const b=balances();const K=S.acc.filter(known);const tot=K.reduce((s,a)=>s+(b[a.id]||0),0);
  $('#accList').innerHTML=S.acc.length?S.acc.map(a=>`<button type="button" class="acc accb" data-ae="${esc(a.id)}" aria-label="Modifica ${esc(a.nome)}"><span style="text-align:left"><b>${esc(a.nome)}</b><small style="display:block;color:var(--mute);font-size:13px;font-weight:400">${esc(ATYPES[a.tipo]||a.tipo)}</small></span><span style="color:var(--mute);font-size:13px;text-align:right">${(()=>{const n=S.doc.filter(d=>d.conto===a.id).length;return n+' '+(n===1?'estratto':'estratti')})()}</span></button>`).join(''):`<p class="empty">Nessun conto. Aggiungine uno qui sotto, oppure importa un estratto conto: il conto si crea da solo.</p>`;
  const opts=S.acc.map(a=>`<option value="${esc(a.id)}">${esc(a.nome)}</option>`).join('');
  const keep=[$('#fAcc').value,$('#fTo').value,$('#fA').value];$('#fAcc').innerHTML=opts;$('#fTo').innerHTML=opts;$('#fA').innerHTML='<option value="">Tutti</option>'+opts;
  [$('#fAcc'),$('#fTo'),$('#fA')].forEach((s,i)=>{if(keep[i]&&[...s.options].some(o=>o.value===keep[i]))s.value=keep[i]});}

function txText(t){const A=accBy(),d=t.origine&&S.doc.find(x=>x.id===t.origine);return(t.descrizione+' '+t.nota+' '+t.categoria+' '+String(t.importo).replace('.',',')+' '+(A[t.conto]?.nome||'')+' '+(A[t.contoDest]?.nome||'')+' '+(d?d.nome+' '+(d.emittente||''):'')+' '+(t.documento||'')).toLowerCase()}
function anomalies(){const ok=new Set((S.ric||[]).filter(r=>r.v==='ok'&&r.k.startsWith('anom:')).map(r=>r.k.slice(5)));const out=[],seen=new Set(),dd=(a,b)=>Math.abs(new Date(a)-new Date(b))/864e5;
  const add=(t,why,o)=>{if(ok.has(t.id)||seen.has(t.id))return;seen.add(t.id);out.push({t,why,o})};
  const by=new Map();for(const t of S.tx){const k=[t.conto,t.tipo,ct(t.importo),t.data,mkey(t.descrizione)].join('|');(by.get(k)||by.set(k,[]).get(k)).push(t)}
  for(const L of by.values())if(L.length>1){const docs=new Set(L.map(t=>t.origine||'man'));if(docs.size>1)for(const t of L.filter(x=>(x.origine||'man')!==(L[0].origine||'man')))add(t,'Possibile doppione: uguale a un movimento di un altro estratto',L[0])}
  const man=S.tx.filter(t=>!t.origine&&!internal(t));for(const m of man){const o=S.tx.find(t=>t.origine&&t.conto===m.conto&&t.tipo===m.tipo&&ct(t.importo)===ct(m.importo)&&dd(t.data,m.data)<=3);if(o)add(m,'Scritto a mano e arrivato anche dall\'estratto: forse è lo stesso',o)}
  for(const t of voloLost())add(t,'Scritta dal widget, ma negli estratti non c\'è una spesa con questo importo: se l\'importo era diverso, eliminala');
  const grpM=new Map();for(const t of S.tx){if(t.tipo!=='uscita'||internal(t))continue;const k=mkey(t.descrizione);if(!k)continue;(grpM.get(k)||grpM.set(k,[]).get(k)).push(t)}
  for(const L of grpM.values()){if(L.length<4)continue;for(const t of L){const v=L.filter(x=>x!==t).map(x=>ct(x.importo)).sort((a,b)=>a-b);const med=v[v.length>>1];if(v[v.length-1]<=v[0]*1.3&&ct(t.importo)>=med*2&&ct(t.importo)-med>=2000)add(t,`Importo insolito: di solito qui paghi sempre circa ${fm(med)}`)}}
  return out.sort((a,b)=>b.t.data.localeCompare(a.t.data))}
function renderAnom(){const el=$('#anBox');if(!el)return;const L=anomalies();el.hidden=!L.length;if(!L.length){el.innerHTML='';return}const open=el.open;const A=accBy();
  el.innerHTML=`<summary><span class="rgl"><b>Da controllare</b><small>${L.length} ${L.length===1?'movimento':'movimenti'} con qualcosa di strano</small></span></summary><div class="anl">${L.map(({t,why})=>`<div class="anr" data-row="${esc(t.id)}" role="button" tabindex="0"><div class="rn"><b>${esc(t.descrizione)}</b><small>${esc(dLab(t.data))} · ${esc(A[t.conto]?.nome||'—')}</small><small class="anw">${esc(why)}</small></div><div class="anv"><b>${t.tipo==='entrata'?'+':'−'}${fm(ct(t.importo))}</b><button type="button" class="ghost" data-anok="${esc(t.id)}">Va bene così</button></div></div>`).join('')}</div>`;el.open=open}
function filtered(){const q=$('#q').value.trim().toLowerCase(),per=$('#fPer').value,fa=$('#fA').value,fc=$('#fC').value,ft=$('#fT').value;
  const lo=per==='m'?cur:per==='3'?addM(cur,-2):per==='y'?cur.slice(0,4)+'-01':'0000',hi=per==='y'?cur.slice(0,4)+'-12':per==='all'?'9999':cur;
  return S.tx.filter(t=>{const m=t.data.slice(0,7);if(m<lo||m>hi)return false;if(fa&&t.conto!==fa&&t.contoDest!==fa)return false;if(fc&&(t.categoria||'')!==fc)return false;if(ft&&t.tipo!==ft)return false;
    if(q&&!txText(t).includes(q))return false;return true}).sort((a,b)=>b.data.localeCompare(a.data)||b.id.localeCompare(a.id))}
function renderTable(){const A=accBy(),L=filtered();let i=0,o=0;for(const t of L){if(internal(t))continue;if(t.tipo==='entrata')i+=txIn(t);else o+=ct(t.importo)}
  const cats=[...new Set(S.tx.map(t=>t.categoria||''))].filter(Boolean).sort();const fc=$('#fC').value;$('#fC').innerHTML='<option value="">Tutte</option>'+cats.map(c=>`<option ${c===fc?'selected':''}>${esc(c)}</option>`).join('');
  const fa=$('#fA').value,cnt={};for(const t of S.tx)cnt[t.conto]=(cnt[t.conto]||0)+1;
  $('#accChips').innerHTML=S.acc.length>1?`<button class="chip ${fa?'':'on'}" data-fa="">Tutti</button>`+S.acc.map(a=>`<button class="chip ${fa===a.id?'on':''}" data-fa="${esc(a.id)}">${esc(a.nome)} <span>${cnt[a.id]||0}</span></button>`).join(''):'';
  const nx=L.filter(internal).length;$('#resSum').innerHTML=`<span class="tin"><small>Entrate</small>+${fm(i)}</span><span class="tout"><small>Uscite</small>−${fm(o)}</span><span class="tdif ${i-o>=0?'p':'m'}"><small>Differenza</small>${i-o>=0?'+':'−'}${fm(Math.abs(i-o))}</span>`;$('#resCnt').textContent=`${L.length} movimenti${nx?` · ${nx} tra i tuoi conti o non contati (in grigio)`:''}`;
  const grp=(document.querySelector('[name=grp]:checked')||{}).value||'acc';const ord=Object.fromEntries(S.acc.map((a,k)=>[a.id,k]));
  const LL=grp==='acc'?[...L].sort((a,b)=>(ord[a.conto]??99)-(ord[b.conto]??99)||b.data.localeCompare(a.data)):L;const vis=LL.slice(0,shown);
  const gk=t=>grp==='acc'?t.conto:t.data.slice(0,7);const sums={};for(const t of LL){const g=sums[gk(t)]||={n:0,i:0,o:0};g.n++;if(internal(t))continue;if(t.tipo==='entrata')g.i+=txIn(t);else g.o+=ct(t.importo)}
  const PR=pairs();const row=t=>{const cls=t.tipo==='entrata'&&!internal(t)?'i':internal(t)?'t':'o';const sign=t.tipo==='entrata'?'+':t.tipo==='giroconto'?'':'−';
    const link=t.tipo==='giroconto'&&t.contoDest?'→ '+(A[t.contoDest]?.nome||'—'):PR[t.id]?(PR[t.id].from===t.conto?'→ '+(A[PR[t.id].to]?.nome||'—'):'← '+(A[PR[t.id].from]?.nome||'—')):'';const c=t.categoria||'Altro';
    return`<tr class="r ${cls}" data-row="${esc(t.id)}"><td class="dt">${dLab(t.data).replace(' ',' <br>')}</td><td class="ds"><b>${esc(t.descrizione)}</b><span class="meta"><span class="cp" style="--cc:${colOf(c)}">${esc(c)}</span>${grp==='acc'?'':`<span class="ac">${esc(A[t.conto]?.nome||'—')}</span>`}${link?`<span class="ac">${esc(link)}</span>`:''}${t.vl?'<span class="ac">dal widget</span>':''}${(t.vl||t.vlo)&&t.nota?`<span class="ac">${esc(t.nota.length>48?t.nota.slice(0,47)+'…':t.nota)}</span>`:''}${t.escluso?'<span class="ac x">non contato</span>':''}${t.tr&&!t.escluso?`<span class="ac">${t.tipo==='uscita'?'da rimborsare':t.trv?'con rimborso':'rimborso'}</span>`:''}</span></td><td class="am">${sign}${fm(ct(t.importo))}</td></tr>`};
  let body='',lastG=null;for(const t of vis){if(gk(t)!==lastG){lastG=gk(t);const g=sums[lastG];body+=`<tr class="gh"><td colspan="3"><b>${esc(grp==='acc'?A[t.conto]?.nome||'Senza conto':mLab(lastG))}</b><span><em class="ti">+${fm(g.i)}</em><em class="to">−${fm(g.o)}</em><em>${g.n} mov.</em></span></td></tr>`}body+=row(t)}
  $('#txTable').innerHTML=`<thead><tr><th>Data</th><th>Descrizione · categoria</th><th class="am">Importo</th></tr></thead><tbody>`+(L.length?body:`<tr><td colspan="3" class="empty">Nessun movimento con questi filtri.</td></tr>`)+'</tbody>';
  $('#more').hidden=LL.length<=shown;renderAnom()}

function catList(){const t=document.querySelector('[name=tipo]:checked').value;const used=[...new Set(S.tx.filter(x=>x.tipo===t).map(x=>x.categoria))];$('#catList').innerHTML=[...new Set([...(t==='entrata'?CAT_IN:CAT_OUT),...used])].filter(Boolean).map(c=>`<option value="${esc(c)}">`).join('');$('#toWrap').hidden=t!=='giroconto';$('#catWrap').hidden=t==='giroconto';ricFormSync()}
function ricFormSync(){const t=document.querySelector('[name=tipo]:checked').value;const ok=t!=='giroconto'&&!editTx;$('#ricChk').hidden=!ok;$('#ricWrap').hidden=!(ok&&$('#fRic').checked);$('#ricChk').lastChild.textContent=t==='entrata'?' È un\'entrata ricorrente (stipendio, affitto incassato…)':' È una spesa ricorrente (abbonamento, affitto, rata…)';if(!$('#fRP').options.length)$('#fRP').innerHTML=RIC_PER_OPT.map(([a,b])=>`<option value="${a}"${a==='m1'?' selected':''}>${b}</option>`).join('')}
$('#fRic').onchange=ricFormSync;
const BANKS=/bcc|credito cooperativo|intesa|unicredit|bper|bnl|mps|monte dei paschi|banco|banca|fineco|mediolanum|credem|poste|bancoposta|ing\b|widiba|chebanca|crédit|credit agricole|sella/i,APPS=/revolut|n26|hype|satispay|paypal|bunq|wise|illimity|buddybank|tinaba/i;
function docGroup(x){const A=accBy(),a=A[x.conto],nm=a?.nome||x.emittente||'Altro',t=(x.tipo||'')+' '+(x.emittente||'')+' '+nm;
  const kind=a?.tipo==='carta'||/carta|card|visa|mastercard|amex|bankamericard/i.test(t)?'Carta':/telepass/i.test(t)?'Telepass':APPS.test(t)?'App':BANKS.test(t)?'Banca':/bollett|enel|iren|eni|plenitude|a2a|hera|acea|tim|vodafone|wind|iliad|fastweb/i.test(t)?'Bollette':'Altro';return{nm,kind}}
const KIND_ORD=['Banca','App','Carta','Telepass','Bollette','Altro'];
function renderDocs(){if(!S.doc.length){$('#docs').innerHTML=`<p class="note">Ancora nessuno. Funziona con gli estratti conto e le carte delle principali banche, le bollette, gli estratti Telepass e le ricevute degli abbonamenti. Puoi importare anche un CSV esportato dalla banca.</p>`;return}
  const G={};for(const x of S.doc){const g=docGroup(x);const k=g.kind+'|'+g.nm;(G[k]||={...g,d:[]}).d.push(x)}
  const gs=Object.values(G).sort((a,b)=>KIND_ORD.indexOf(a.kind)-KIND_ORD.indexOf(b.kind)||a.nm.localeCompare(b.nm));
  $('#docs').innerHTML=gs.map(g=>`<div class="dgrp"><div class="dgh"><span class="pill kind">${g.kind}</span><b>${esc(g.nm)}</b><small>${g.d.length} ${g.d.length===1?'documento':'documenti'}</small></div>`+g.d.sort((a,b)=>(b.periodo||b.importato||'').localeCompare(a.periodo||a.importato||'')).map(x=>{const solo=!S.doc.some(d=>d!==x&&d.conto===x.conto);const n=S.tx.filter(t=>t.origine===x.id||(x.file&&t.documento===x.file)||(solo&&x.conto&&!t.origine&&(t.conto===x.conto||t.contoDest===x.conto))).length;
    const ds=S.tx.filter(t=>t.origine===x.id).map(t=>t.data).sort();const per=x.periodo||(ds.length?(ds[0].slice(0,7)===ds.at(-1).slice(0,7)?mLab(ds[0].slice(0,7)):dLab(ds[0])+' – '+dLab(ds.at(-1))):'');
    return`<div class="acc doc"><div style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.nome)}</b><small style="display:block;color:var(--mute);font-size:13px">${per?esc(per)+' · ':''}${n} moviment${n===1?'o':'i'} · importato il ${dLab(x.importato||today())}</small></div><div class="row" style="flex-wrap:nowrap;gap:6px">${x.pdf||x.file?`<button class="ghost" data-opendoc="${esc(x.id)}">Apri</button>`:''}<button class="ghost" data-rmdoc="${esc(x.id)}">Rimuovi</button></div></div>`}).join('')+`</div>`).join('')+`<p class="note">Rimuovi toglie il PDF e tutti i movimenti importati da lì.</p>`}
const docClick=async e=>{const ob=e.target.closest('[data-opendoc]');if(ob){const doc=S.doc.find(d=>d.id===ob.dataset.opendoc);let by=null;try{by=await idb.get('pdf:'+doc.id)}catch(_){}
    if(!by)return toast('Il PDF non è salvato nell\'app: reimportalo per poterlo riaprire');const u=URL.createObjectURL(new Blob([by],{type:'application/pdf'}));const w=window.open(u,'_blank');if(!w)location.href=u;setTimeout(()=>URL.revokeObjectURL(u),60000);return}
  const b=e.target.closest('[data-rmdoc]');if(!b)return;const doc=S.doc.find(d=>d.id===b.dataset.rmdoc);if(!doc)return;
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Conferma rimozione';b.style.color='var(--warn)';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='Rimuovi';b.style.color=''}},4000);return}
  const solo=!S.doc.some(d=>d!==doc&&d.conto===doc.conto);const gone=S.tx.filter(t=>t.origine===doc.id||(doc.file&&t.documento===doc.file)||(solo&&doc.conto&&!t.origine&&(t.conto===doc.conto||t.contoDest===doc.conto)));const back=gone.filter(t=>t.vlo).map(voloBack);S.tx=S.tx.filter(t=>!gone.includes(t)).concat(back);S.doc=S.doc.filter(d=>d!==doc);
  const accGone=S.acc.filter(a=>a.id===doc.conto&&!S.tx.some(t=>t.conto===a.id||t.contoDest===a.id));S.acc=S.acc.filter(a=>!accGone.includes(a));
  let keep=null;try{keep=await idb.get('pdf:'+doc.id);await idb.del('pdf:'+doc.id)}catch(_){}
  save('tx');save('doc');if(accGone.length)save('acc');renderAll();toast(`Rimosso ${doc.nome}: ${gone.length} movimenti tolti`,()=>{if(keep)idb.set('pdf:'+doc.id,keep);S.tx=S.tx.filter(t=>!back.some(b=>b.id===t.id));S.tx.push(...gone);S.doc.push(doc);S.acc.push(...accGone);save('tx');save('doc');save('acc');renderAll()})};
$('#docs').addEventListener('click',docClick);$('#savedDocs').addEventListener('click',docClick);$('#savedDocs').addEventListener('click',e=>{const k=e.target.closest('[data-skind]');if(k){savedKind=k.dataset.skind;renderSaved();return}const m=e.target.closest('[data-mo]');if(m){const v=m.dataset.mo;openSec.has(v)?openSec.delete(v):openSec.add(v);renderSaved()}});
function docPer(x){const ds=S.tx.filter(t=>t.origine===x.id).map(t=>t.data).sort();const k=ds.length?ds.at(-1).slice(0,7):(x.importato||today()).slice(0,7);return{k,lab:mLab(k)}}
function docTx(x){const solo=!S.doc.some(d=>d!==x&&d.conto===x.conto);return S.tx.filter(t=>t.origine===x.id||(x.file&&t.documento===x.file)||(solo&&x.conto&&!t.origine&&(t.conto===x.conto||t.contoDest===x.conto)))}
function docPer(x){const ds=docTx(x).map(t=>t.data).sort();const k=ds.length?ds.at(-1).slice(0,7):(x.importato||today()).slice(0,7);return{k,lab:mLab(k)}}
const openSec=new Set();let savedKind='Tutti';
const ICO_DOC='<svg viewBox="0 0 24 24" class="dico" aria-hidden="true"><path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',ICO_DL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
function renderSaved(){const el=$('#savedDocs');if(!el||el.hidden)return;if(!S.doc.length){el.innerHTML='<p class="empty">Nessun PDF salvato. Importali dalla pagina Aggiungi.</p>';return}
  const all=S.doc.map(x=>({x,g:docGroup(x),p:docPer(x)}));const kinds=KIND_ORD.filter(k=>all.some(d=>d.g.kind===k));if(savedKind!=='Tutti'&&!kinds.includes(savedKind))savedKind='Tutti';
  const L=all.filter(d=>savedKind==='Tutti'||d.g.kind===savedKind);const Y={};for(const d of L){const y=d.p.k.slice(0,4);((Y[y]||={})[d.p.k]||=[]).push(d)}
  const row=({x,g})=>{const n=docTx(x).length;return`<div class="drow"><div style="min-width:0"><b>${esc(g.nm)}</b><small>${esc(x.nome)} · ${n} moviment${n===1?'o':'i'}</small></div>${x.pdf||x.file?`<button class="ghost ic" data-opendoc="${esc(x.id)}" aria-label="Apri ${esc(x.nome)}">${ICO_DL}</button>`:''}<button class="ghost" data-rmdoc="${esc(x.id)}">Rimuovi</button></div>`};
  el.innerHTML=`<div class="chips" style="margin-bottom:12px">${['Tutti',...kinds].map(k=>`<button type="button" class="chip ${k===savedKind?'on':''}" data-skind="${k}">${k}</button>`).join('')}</div>`+
    Object.keys(Y).sort().reverse().map(y=>`<h3 class="yr">${y}</h3><div class="mlist">`+Object.keys(Y[y]).sort().reverse().map(m=>{const ds=Y[y][m],op=openSec.has(m);return`<div class="mrow ${op?'open':''}"><button type="button" class="mh" data-mo="${m}">${ICO_DOC}<span><b>${esc(MNL[+m.slice(5)-1][0].toUpperCase()+MNL[+m.slice(5)-1].slice(1))}</b><small>${esc([...new Set(ds.map(d=>d.g.nm))].join(' · '))}</small></span><em>${ds.length}</em><i>›</i></button>${op?`<div class="mb">${ds.map(row).join('')}</div>`:''}</div>`}).join('')+`</div>`).join('')}
function renderAll(){const own=!RC;if(own)RC={};try{renderAll0()}finally{if(own)RC=null}}
function renderAll0(){calcStart();if(mode!=='demo'&&S.doc.length){const ok=S.doc.filter(x=>docTx(x).length);if(ok.length!==S.doc.length){for(const d of S.doc)if(!ok.includes(d))idb.del('pdf:'+d.id).catch(()=>{});S.doc=ok;save('doc')}}for(const f of [renderDocs,renderSaved,renderSteps,()=>{$('#mLabel').textContent=mLab(cur)},storeUI,renderFigs,renderRic,drawChart,renderShare,renderForecast,renderPlan,renderRecur,renderTips,renderAccounts,renderPay,renderTrips,renderTable,catList,()=>{if(typeof renderAnalysis==='function')renderAnalysis()},renderStart,()=>{if(typeof renderYear==='function')renderYear()}])try{f()}catch(e){reportErr(e)}}
function reportErr(e){console.error(e);try{toast('Errore: '+(e&&e.message||e)+' · mandami uno screenshot')}catch(_){}}
window.addEventListener('error',e=>reportErr(e.error||e.message));addEventListener('unhandledrejection',e=>{const r=e.reason;if(r&&(r.name==='AbortError'||/abort|network|fetch|load failed/i.test(r.message||'')))return console.warn(r);reportErr(r)});

/* ---------- schermate e primi passi ---------- */
const VIEWS=['home','spese','movimenti','aggiungi','conti','impostazioni'];
function showView(){let v=location.hash.slice(1);if(!VIEWS.includes(v))v='home';for(const el of document.querySelectorAll('.view'))el.hidden=el.dataset.v!==v;for(const a of document.querySelectorAll('.tabs a'))a.classList.toggle('on',a.getAttribute('href')==='#'+v);document.body.dataset.v=v;$('#gear')?.classList.toggle('on',v==='impostazioni');window.scrollTo(0,0);if(v==='home')drawChart()}
window.addEventListener('hashchange',showView);
function go(v){if(location.hash==='#'+v)showView();else location.hash=v}
function renderSteps(){const el=$('#steps');
  if(mode==='demo'){el.hidden=false;el.innerHTML=`<div><h3>Questo è un esempio</h3><p class="note" style="margin:0">Guardati intorno: i numeri sono inventati. Quando vuoi, parti con i tuoi dati: basta importare un estratto conto.</p></div><button class="pri" id="goStart">Inizia</button>`;$('#goStart').onclick=()=>{S={acc:[],tx:[],bud:[],rule:[],doc:[]};cur=today().slice(0,7);mode='local';persist();renderAll();go('aggiungi')};return}
  el.hidden=true}
/* ---------- toast ---------- */
let tT;function toast(msg,undo){$('#toastTxt').textContent=msg;const b=$('#toastBtn');b.hidden=!undo;b.onclick=()=>{undo();$('#toast').style.display='none'};$('#toast').style.display='flex';clearTimeout(tT);tT=setTimeout(()=>$('#toast').style.display='none',undo?7000:4500)}
const needFolder=()=>{if(mode==='demo'){S={acc:[],tx:[],bud:[],rule:[],doc:[]};mode='local';persist();renderAll();toast('Dati di esempio tolti: da qui in poi salvo i tuoi.')}return false};

/* ---------- forms ---------- */
document.querySelectorAll('[name=tipo]').forEach(r=>r.onchange=catList);
$('#fDate').value=today();
$('#txForm').onsubmit=e=>{e.preventDefault();if(needFolder())return;const tipo=document.querySelector('[name=tipo]:checked').value,v=parseAmt($('#fAmt').value),msg=$('#fMsg');
  if(!(v>0))return msg.textContent='Scrivi un importo maggiore di zero.';if(!S.acc.length){S.acc.push({id:'principale',nome:'Conto principale',tipo:'corrente',saldoIniziale:0});save('acc');renderAccounts()}if(tipo==='giroconto'&&$('#fTo').value===$('#fAcc').value)return msg.textContent='Scegli due conti diversi.';
  if(!editTx&&tipo!=='giroconto'&&$('#fRic').checked&&$('#fRE').value&&$('#fRE').value<$('#fDate').value)return msg.textContent='La data di fine della ricorrenza deve venire dopo questa.';
  const desc=$('#fDesc').value.trim();let cat=tipo==='giroconto'?'Giroconto':($('#fCat').value.trim()||guessCat(desc,tipo));
  const o=normTx({id:editTx||nid(),data:$('#fDate').value,tipo,importo:v,descrizione:desc,categoria:cat,conto:$('#fAcc').value,contoDest:tipo==='giroconto'?$('#fTo').value:'',nota:$('#fNote').value.trim(),documento:editTx?S.tx.find(t=>t.id===editTx)?.documento||'':'',escluso:$('#fEx').checked});
  if(editTx){const old=S.tx.find(t=>t.id===editTx);if(old&&old.categoria!==cat){learn(desc,cat);o.man=true}else if(old&&old.man)o.man=true;S.tx=S.tx.map(t=>t.id===editTx?o:t)}else S.tx.push(o);
  const rec=!editTx&&tipo!=='giroconto'&&$('#fRic').checked;
  save('tx');if(rec){const pv=$('#fRP').value,end=$('#fRE').value;ricPut('man:'+nid(),'man',{name:desc,tipo,amt:Math.round(v*100),vari:$('#fRV').checked,per:{u:pv[0],n:+pv.slice(1)},a0:o.data,end,conto:o.conto,cat:o.categoria,on:true,links:{[o.data]:o.id},...((n,pd)=>n>0?{rate:{n,prev:Math.min(pd,n-1),auto:!end},...(end?{}:{end:perAdd(o.data,{u:pv[0],n:+pv.slice(1)},Math.max(0,n-pd-1))})}:{})(parseInt($('#fRN').value)||0,parseInt($('#fRPp').value)||0)})}
  msg.textContent='';toast(editTx?'Movimento aggiornato':rec?'Aggiunto anche ai movimenti ricorrenti':'Movimento aggiunto');resetForm();cur=o.data.slice(0,7);renderAll()};
function resetForm(){editTx=null;$('#txForm').reset();$('#fDate').value=today();$('#formTitle').textContent='Aggiungi a mano';$('#fSave').textContent='Aggiungi movimento';$('#fCancel').hidden=true;catList();ricFormSync()}
$('#fCancel').onclick=resetForm;
function learn(desc,cat){const k=ruleKey(desc);if(!k||!cat)return;S.rule=S.rule.filter(r=>r.chiave!==k);S.rule.push({chiave:k,categoria:cat});save('rule')}
const docLab=d=>{if(!d)return'';const A=accBy();const who=d.emittente||A[d.conto]?.nome||'';const per=d.periodo||(d.from?mLab(d.from.slice(0,7)):'');const kind=d.tipo==='carta'?'Estratto carta':d.tipo==='telepass'?'Nota spese':/\.(csv|txt)$/i.test(d.nome)?'File CSV':'Estratto';return [kind,who].filter(Boolean).join(' ')+(per?' · '+per:'')};
function txSheet(id){const t=S.tx.find(x=>x.id===id);if(!t)return;const A=accBy(),P=pairs()[t.id];const doc=t.origine?S.doc.find(d=>d.id===t.origine):null;const cls=t.tipo==='entrata'&&!internal(t)?'var(--t-in)':internal(t)?'var(--mute)':'var(--t-out)';
  const rows=[['Data',new Date(t.data+'T12:00').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'})],['Tipo',t.tr&&!t.escluso?(t.tipo==='uscita'?'Da rimborsare':t.trv?'Stipendio con rimborso':'Rimborso di una trasferta'):internal(t)?(t.escluso?'Non contato':'Tra i tuoi conti'):t.tipo==='entrata'?'Entrata':'Uscita'],['Categoria',t.categoria||'Altro'],['Conto',A[t.conto]?.nome||'—'],...(t.tipo==='giroconto'&&t.contoDest?[['Verso',A[t.contoDest]?.nome||'—']]:P?[[P.from===t.conto?'Verso':'Da',A[P.from===t.conto?P.to:P.from]?.nome||'—']]:[]),...(doc?[[/\.(csv|txt)$/i.test(doc.nome)?'Dal file':'Dal PDF',docLab(doc)]]:[]),...(t.vl?[['Scritta da','Widget'+(t.escluso?', in contanti':', in attesa dell\'estratto')]]:[]),...(t.nota?[['Nota',t.nota]]:[])];
  const catRow=t.tipo==='giroconto'?'':`<div class="catrow"><span>Categoria</span><button type="button" class="catbtn" data-pick="${esc(t.id)}">${esc(t.categoria||'Altro')} <em>Cambia</em></button></div>`;
  $('#shBody').innerHTML=`<p class="note" style="margin:0 0 4px">${esc(t.descrizione)}</p><div class="big" style="color:${cls};margin-bottom:10px">${t.tipo==='entrata'?'+':t.tipo==='giroconto'?'':'−'}${fm(ct(t.importo))}</div><div class="strows">${rows.map(([a,b])=>a==='Categoria'&&catRow?catRow:`<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>${tripPart(t)}${t.vlo?`<p class="note" style="margin:12px 0 0">Unita alla spesa che avevi scritto dal widget il ${dLab(t.vlo.data)}. <button type="button" class="link" data-vsplit="${esc(t.id)}" style="background:none;border:0;padding:0;min-height:0">Non è la stessa spesa</button></p>`:''}<div class="row txact" style="margin-top:16px"><button class="pri" data-e="${esc(t.id)}">Modifica</button><button data-xc="${esc(t.id)}">${t.escluso?'Conta di nuovo':'Non contare'}</button><button data-d="${esc(t.id)}" style="color:var(--warn)">Elimina</button></div>`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden'}
const closeSheet=()=>{$('#sheet').hidden=true;document.body.style.overflow='';$('#shClose').hidden=false};
$('#shBody').addEventListener('click',e=>{const vs=e.target.closest('[data-vsplit]');if(vs)return voloSplit(vs.dataset.vsplit);const pk=e.target.closest('[data-pick]');if(pk)return catPicker(pk.dataset.pick);const ch=e.target.closest('[data-setcat]');if(ch)return setCat(ch.dataset.id,ch.dataset.setcat);
  const al=e.target.closest('[data-all]');if(al){const ids=al.dataset.all.split(',');const cat=al.dataset.c;for(const t of S.tx)if(ids.includes(t.id)){t.categoria=cat;t.man=true}save('tx');renderAll();closeSheet();toast(`Cambiati ${ids.length+1} movimenti in ${cat}`);return}
  const on=e.target.closest('[data-one]');if(on){closeSheet();const t=S.tx.find(x=>x.id===on.dataset.one);if(t)toast('Spostato in '+(t.categoria==='Giroconto'?'Tra i miei conti':t.categoria)+'. Vale anche per i prossimi import.');return}const ed=e.target.closest('.txact [data-e]');if(ed)return txEdit(ed.dataset.e);const bk=e.target.closest('[data-back]');if(bk)return txSheet(bk.dataset.back);
  const b=e.target.closest('.txact button');if(!b)return;closeSheet();txAction(b)});
function txEdit(id){const t=S.tx.find(x=>x.id===id);if(!t)return;const A=S.acc.map(a=>`<option value="${esc(a.id)}">${esc(a.nome)}</option>`).join('');
  $('#shBody').innerHTML=`<h3 style="margin:4px 0 12px">Modifica movimento</h3><form id="edF" class="edf">
    <div class="seg full" role="radiogroup" aria-label="Tipo">${[['uscita','Uscita'],['entrata','Entrata'],['giroconto','Tra i miei conti']].map(([v,l])=>`<label><input type="radio" name="edT" value="${v}"${t.tipo===v?' checked':''}><span>${l}</span></label>`).join('')}</div>
    <div class="catrow" id="edCatW"><span>Categoria</span><button type="button" class="catbtn" id="edCat">${esc(t.categoria==='Giroconto'?'Tra i miei conti':t.categoria||'Altro')} <em>Cambia</em></button></div>
    <label>Descrizione<input id="edD" value="${esc(t.descrizione)}" maxlength="120"></label>
    <div class="row2"><label>Importo (€)<input id="edA" inputmode="decimal" value="${esc((+t.importo).toFixed(2).replace('.',','))}"></label><label>Data<input id="edDt" type="date" value="${esc(t.data)}"></label></div>
    <label><span id="edAccL">Conto</span><select id="edAcc">${A}</select></label>
    <label id="edToW">Verso il conto<select id="edTo"><option value="">—</option>${A}</select></label>
    <label>Nota<input id="edN" value="${esc(t.nota)}" placeholder="Facoltativa"></label>
    <p class="msg" id="edMsg" style="margin:0"></p>
    <div class="row"><button type="submit" class="pri">Salva</button><button type="button" class="ghost" id="edBack">Annulla</button></div></form>`;
  $('#edAcc').value=t.conto;$('#edTo').value=t.contoDest||'';
  const sync=()=>{const ty=document.querySelector('[name=edT]:checked').value;$('#edToW').hidden=ty!=='giroconto';$('#edCatW').hidden=ty==='giroconto';$('#edAccL').textContent=ty==='giroconto'?'Dal conto':'Conto'};sync();
  document.querySelectorAll('[name=edT]').forEach(r=>r.onchange=sync);
  $('#edBack').onclick=()=>txSheet(id);
  $('#edCat').onclick=()=>{if(!saveEd(true))return;catPicker(id)};
  const saveEd=quiet=>{const ty=document.querySelector('[name=edT]:checked').value,v=parseAmt($('#edA').value),msg=$('#edMsg');
    if(!(v>0)){msg.textContent='Scrivi un importo maggiore di zero.';return false}if(!$('#edDt').value){msg.textContent='Scegli la data.';return false}
    if(ty==='giroconto'&&(!$('#edTo').value||$('#edTo').value===$('#edAcc').value)){msg.textContent='Scegli due conti diversi.';return false}
    Object.assign(t,{tipo:ty,importo:Math.round(v*100)/100,data:$('#edDt').value,descrizione:$('#edD').value.trim()||t.descrizione,conto:$('#edAcc').value,contoDest:ty==='giroconto'?$('#edTo').value:'',nota:$('#edN').value.trim(),man:true});
    if(ty==='giroconto')t.categoria='Giroconto';else if(t.categoria==='Giroconto'&&t.tipo!=='giroconto'&&ty==='entrata')t.categoria='Altre entrate';
    save('tx');renderAll();if(!quiet){closeSheet();toast('Movimento aggiornato')}return true};
  $('#edF').onsubmit=e=>{e.preventDefault();saveEd(false)}}
function catPicker(id){const t=S.tx.find(x=>x.id===id);if(!t)return;const base=t.tipo==='entrata'?CAT_IN:CAT_OUT;const used=S.tx.filter(x=>x.tipo===t.tipo).map(x=>x.categoria);
  const cats=[...new Set([...base,...used,...(t.tipo==='uscita'?['Investimenti']:[]),'Giroconto'])].filter(c=>c&&c!=='Acquisto casa'&&c!=='Mutuo e prestiti'||c===t.categoria);
  $('#shBody').innerHTML=`<p class="note" style="margin:0 0 4px">${esc(t.descrizione)}</p><h3 style="margin:4px 0 12px">Scegli la categoria</h3><div class="chips">${cats.map(c=>`<button type="button" class="chip${c===t.categoria?' on':''}" data-setcat="${esc(c)}" data-id="${esc(id)}">${esc(c==='Giroconto'?'Tra i miei conti':c)}</button>`).join('')}</div>
    <form id="newCat" class="row" style="margin-top:14px"><input id="newCatN" placeholder="Oppure scrivine una nuova" aria-label="Nuova categoria" style="flex:1;min-width:10em" maxlength="30"><button type="submit">Usa</button></form>
    <div class="row" style="margin-top:14px"><button type="button" class="ghost" data-back="${esc(id)}">Indietro</button></div>`;
  $('#newCat').onsubmit=e=>{e.preventDefault();const v=$('#newCatN').value.trim();if(v)setCat(id,v.charAt(0).toUpperCase()+v.slice(1))}}
function setCat(id,cat){const t=S.tx.find(x=>x.id===id);if(!t)return;const old=t.categoria;const k=ruleKey(t.descrizione);
  const sim=S.tx.filter(x=>x!==t&&x.tipo===t.tipo&&x.categoria!==cat&&ruleKey(x.descrizione)===k);
  t.categoria=cat;t.man=true;learn(t.descrizione,cat);save('tx');renderAll();
  const name=merch(t.descrizione);const lab=cat==='Giroconto'?'Tra i miei conti':cat;
  if(sim.length){$('#shBody').innerHTML=`<h3 style="margin:4px 0 8px">Fatto: ${esc(lab)}</h3><p style="margin:0 0 14px">Ci sono altri <b>${sim.length}</b> movimenti simili${name&&name!=='Altro'?` (${esc(name)})`:''}. Li cambio tutti in <b>${esc(lab)}</b>?</p>
      <div class="row"><button type="button" class="pri" data-all="${sim.map(x=>esc(x.id)).join(',')}" data-c="${esc(cat)}">Sì, cambia tutti</button><button type="button" data-one="${esc(id)}">Solo questo</button></div><p class="note" style="margin:12px 0 0">Dai prossimi estratti li metto da solo in ${esc(lab)}.</p>`;return}
  closeSheet();toast(`Spostato in ${lab}. Vale anche per i prossimi import.`,()=>{t.categoria=old;save('tx');renderAll()})}
$('#txTable').onclick=e=>{const r=e.target.closest('[data-row]');if(r){txSheet(r.dataset.row);return}const b=e.target.closest('button');if(!b)return;txAction(b)};
function txAction(b){
  if(b.dataset.xc){const t=S.tx.find(x=>x.id===b.dataset.xc);t.escluso=!t.escluso;save('tx');renderAll();toast(t.escluso?'Non lo conto più in entrate e uscite':'Lo conto di nuovo')}
  if(b.dataset.d){if(needFolder())return;const t=S.tx.find(x=>x.id===b.dataset.d);S.tx=S.tx.filter(x=>x!==t);save('tx');renderAll();toast('Movimento eliminato',()=>{S.tx.push(t);save('tx');renderAll()})}
  if(b.dataset.e){txSheet(b.dataset.e);txEdit(b.dataset.e);return}
  if(b.dataset.eOld){const t=S.tx.find(x=>x.id===b.dataset.e);editTx=t.id;document.querySelector(`[name=tipo][value=${t.tipo}]`).checked=true;catList();$('#fAmt').value=String(t.importo).replace('.',',');$('#fDate').value=t.data;$('#fDesc').value=t.descrizione;$('#fCat').value=t.categoria==='Giroconto'&&t.tipo!=='giroconto'?'Giroconto':t.categoria;$('#fAcc').value=t.conto;$('#fTo').value=t.contoDest;$('#fNote').value=t.nota;$('#fEx').checked=!!t.escluso;$('#formTitle').textContent='Modifica movimento';$('#fSave').textContent='Salva modifiche';$('#fCancel').hidden=false;go('aggiungi')}};
$('#more').onclick=()=>{shown+=50;renderTable()};
$('#anBox').onclick=e=>{const b=e.target.closest('[data-anok]');if(b){e.preventDefault();const id=b.dataset.anok;ricPut('anom:'+id,'ok');toast('Segnato come corretto',()=>ricPut('anom:'+id,null));return}const r=e.target.closest('[data-row]');if(r)txSheet(r.dataset.row)};
$('#pdfIn2').onchange=async e=>{const F=[...e.target.files];e.target.value='';if(!F.length)return;const box=$('#movImp');box.hidden=false;box.innerHTML=`<p class="note">Importo ${F.length===1?esc(F[0].name):F.length+' file'}…</p>`;const n0=imports.length;
  await handleFiles(F);const J=imports.slice(0,imports.length-n0);
  box.innerHTML=J.map(j=>`<p class="note"><b>${esc(j.name)}</b>: ${j.error?esc(j.error):j.done?(j.done.already?'era già stato importato, nessun movimento nuovo':`${j.done.n} nuov${j.done.n===1?'o':'i'}${j.done.dup?`, ${j.done.dup} già presenti`:''}`):'nessun movimento trovato'}</p>`).join('')+'<button type="button" class="ghost" id="movImpX">Chiudi</button>';$('#movImpX').onclick=()=>{box.hidden=true};shown=50;renderTable()};
document.querySelectorAll('[name=grp]').forEach(r=>r.onchange=()=>{shown=50;renderTable()});
$('#accChips').addEventListener('click',e=>{const b=e.target.closest('[data-fa]');if(!b)return;$('#fA').value=b.dataset.fa;shown=50;renderTable()});
['#q','#fPer','#fA','#fC','#fT'].forEach(s=>$(s).addEventListener('input',()=>{shown=50;renderTable()}));
$('#mPrev').onclick=()=>{cur=addM(cur,-1);renderAll()};$('#mNext').onclick=()=>{cur=addM(cur,1);renderAll()};
$('#aType').innerHTML=Object.entries(ATYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('#accForm').onsubmit=e=>{e.preventDefault();if(needFolder())return;const nome=$('#aName').value.trim();if(!nome)return;const o={id:editAcc||nid(),nome,tipo:$('#aType').value,saldoIniziale:parseAmt($('#aOpen').value)||0,noto:true};if(editAcc){const old=S.acc.find(a=>a.id===editAcc);o.saldoIniziale=old.saldoIniziale;o.anchor={d:today(),v:parseAmt($('#aOpen').value)||0}}
  if(editAcc)S.acc=S.acc.map(a=>a.id===editAcc?o:a);else S.acc.push(o);save('acc');resetAcc();renderAll()};
function resetAcc(){editAcc=null;$('#aDel').hidden=true;if($('#accDet'))$('#accDet').open=false;$('#aOpenL').hidden=false;$('#aOpenL').firstChild.textContent='Saldo di partenza (€)';$('#accForm').reset();$('#aSave').textContent='Aggiungi conto';$('#aCancel').hidden=true;$('#aMsg').textContent=''}
$('#aDel').onclick=()=>{const id=editAcc;if(!id)return;const a=S.acc.find(x=>x.id===id);const n=S.tx.filter(t=>t.conto===id||t.contoDest===id).length,nd=S.doc.filter(d=>d.conto===id).length;
  $('#shBody').innerHTML=`<h2 style="margin:0 0 8px">Eliminare ${esc(a.nome)}?</h2><p>Spariscono il conto, <b>${n} moviment${n===1?'o':'i'}</b>${nd?` e <b>${nd} PDF</b>`:''}. Per riaverli dovrai reimportare gli estratti conto.</p><p class="note">Se vuoi solo correggere nome o tipo non serve eliminarlo.</p><div class="row" style="margin-top:16px"><button type="button" class="pri" id="delNo">No, tienilo</button><button type="button" id="delYes" style="color:#fff;background:var(--warn);border:0">Sì, elimina</button></div>`;$('#sheet').hidden=false;document.body.style.overflow='hidden';
  $('#delNo').onclick=()=>{$('#sheet').hidden=true;document.body.style.overflow=''};$('#delYes').onclick=()=>{$('#sheet').hidden=true;document.body.style.overflow='';const c=$('#aCancel');c.dataset.del='1';c.dataset.sure='1';c.onclick();$('#accDet').open=false}};
$('#aCancel').onclick=()=>{const c=$('#aCancel');if(editAcc&&c.dataset.del==='1'){const id=editAcc;const gone=S.tx.filter(t=>t.conto===id||t.contoDest===id);
  if(gone.length&&c.dataset.sure!=='1'){c.dataset.sure='1';c.textContent=`Tocca di nuovo: elimino anche ${gone.length} moviment${gone.length===1?"o":"i"}`;setTimeout(()=>{if(c.dataset.sure==='1'){c.dataset.sure='';c.textContent='Elimina conto'}},5000);return}
  c.dataset.sure='';const a=S.acc.find(x=>x.id===id);const dGone=S.doc.filter(d=>d.conto===id);S.acc=S.acc.filter(x=>x.id!==id);S.tx=S.tx.filter(t=>!gone.includes(t));S.doc=S.doc.filter(d=>!dGone.includes(d));save('acc');save('tx');save('doc');resetAcc();renderAll();
  c.dataset.del='';toast(`Conto eliminato${gone.length?` con ${gone.length} moviment${gone.length===1?"o":"i"}`:''}`,()=>{S.acc.push(a);S.tx.push(...gone);S.doc.push(...dGone);save('acc');save('tx');save('doc');renderAll()});return}resetAcc()};
$('#accList').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.af){$('#fA').value=b.dataset.af;$('#fPer').value='all';renderTable();go('movimenti')}
  if(b.dataset.ae){const a=S.acc.find(x=>x.id===b.dataset.ae);editAcc=a.id;$('#aName').value=a.nome;$('#aType').value=a.tipo;$('#aOpen').value=String(((balances()[a.id]||0)/100).toFixed(2)).replace('.',',');$('#aOpenL').firstChild.textContent='Saldo di oggi (€)';$('#aSave').textContent='Salva conto';$('#aOpenL').hidden=true;$('#accDet').open=true;$('#accDet').scrollIntoView({behavior:'smooth',block:'start'});$('#aCancel').hidden=false;$('#aCancel').textContent='Annulla';$('#aCancel').dataset.del='';$('#aDel').hidden=false;$('#aMsg').textContent='Puoi cambiare nome o tipo del conto.';setTimeout(()=>$('#aOpen').focus(),50)}};
$('#accForm').addEventListener('keydown',e=>{if(e.key==='Escape')resetAcc()});

/* ---------- trasferte: schermate ----------
   Dal movimento: «Da rimborsare» lo mette in una trasferta (nuova o aperta). La scheda della trasferta propone le altre spese di quei giorni.
   Home: riquadro «Da ricevere» con le trasferte aperte e, se serve, la domanda sullo stipendio più alto del solito. */
const tripGet=id=>tripList().find(x=>x.id===id);
function tripPut(id,r){const k='trip:'+id;S.ric=(S.ric||[]).filter(x=>x.k!==k);if(r)S.ric.push({k,v:'trip',r});try{reconcile()}catch(e){console.warn(e)}persist();renderAll()}
const tripOpen=()=>tripList().map(x=>({x,s:tripStat(x)})).filter(o=>!o.s.chiusa).sort((a,b)=>(a.s.first||a.x.creata).localeCompare(b.s.first||b.x.creata));
const tripFree=t=>t&&!t.id.startsWith(TRX)&&!t.id.startsWith(CDX)&&t.tipo!=='giroconto'&&!(internal(t)&&!t.tr);
const isSal=t=>t.tipo==='entrata'&&(t.categoria==='Stipendio'||RX.salary.test(t.descrizione.toLowerCase()));
// stipendio più alto del solito con una trasferta aperta: quanto c'è in più rispetto alla mediana degli ultimi stipendi dello stesso conto
function tripSalExtra(s){const prev=S.tx.filter(p=>isSal(p)&&p.conto===s.conto&&p.data<s.data&&!p.trv&&!XSAL.test(p.descrizione)&&dDiff(s.data,p.data)<=200).sort((a,b)=>b.data.localeCompare(a.data)).slice(0,6).map(p=>ct(p.importo)).sort((a,b)=>a-b);
  if(prev.length<2)return 0;const med=prev[Math.floor(prev.length/2)];const ex=ct(s.importo)-med;return ex>=2000&&ex>=med*0.03?ex:0}
function tripAsk(){const O=tripOpen().filter(o=>o.s.E>0);if(!O.length)return null;const P=typeof payAll==='function'?payAll():[];
  for(const s of S.tx.filter(t=>isSal(t)&&!t.tr&&!t.trno&&!internal(t)&&!XSAL.test(t.descrizione)).sort((a,b)=>b.data.localeCompare(a.data))){
    if(P.some(p=>paySalary(p)===s))continue;const C=O.filter(o=>s.data>=o.s.first&&dDiff(s.data,o.s.last)<=100);if(!C.length)continue;
    const ex=tripSalExtra(s);if(!ex)continue;return{s,o:C[0],ex,prop:Math.min(ex,C[0].s.due)}}return null}
function renderTrips(){const el=$('#tripBox');if(!el)return;if(mode==='demo'){el.hidden=true;return}const O=tripOpen(),ask=tripAsk();
  const recent=tripList().map(x=>({x,s:tripStat(x)})).filter(o=>o.s.chiusa&&(o.s.lastR?.data||o.s.last||o.x.creata)>=addM(today().slice(0,7),-1)+'-01');
  if(!O.length&&!ask&&!recent.length){el.hidden=true;el.innerHTML='';return}el.hidden=false;const due=O.reduce((a,o)=>a+o.s.due,0);
  const row=o=>`<div class="rc" data-trip="${esc(o.x.id)}" role="button" tabindex="0" style="cursor:pointer"><div><b>${esc(o.x.nome)}</b><small>${o.s.out.length} ${o.s.out.length===1?'spesa':'spese'} anticipate${o.s.first?' · '+dLab(o.s.first)+(o.s.last!==o.s.first?' – '+dLab(o.s.last):''):''}${o.s.R?' · rimborsati '+fm(o.s.R):''}</small></div><span class="ra">${o.s.chiusa?(o.s.R>=o.s.E?'Rimborsata':'Chiusa'):fm(o.s.due)}<small>${o.s.chiusa?(o.s.R>o.s.E?'+'+fm(o.s.R-o.s.E)+' in più':o.s.R<o.s.E?fm(o.s.E-o.s.R)+' a tuo carico':'in pari'):'da ricevere'}</small></span></div>`;
  el.innerHTML=`<div class="rhd"><h3>Rimborsi da ricevere</h3>${O.length?`<span class="tripdue">${fm(due)}</span>`:''}</div>
    <p class="note" style="margin:-4px 0 6px">Le spese anticipate non contano tra le tue spese finché aspetti il rimborso.</p>
    ${ask?`<div class="tripask"><p>Lo stipendio del ${dLab(ask.s.data)} (${fm(ct(ask.s.importo))}) è più alto del solito di <b>${fm(ask.ex)}</b>. C'è dentro il rimborso di «${esc(ask.o.x.nome)}»?</p>
      <div class="row"><label class="tripv">Rimborso (€)<input id="tripAskV" inputmode="decimal" value="${esc(fn(ask.prop))}"></label><button class="pri" data-askyes="${esc(ask.s.id)}" data-trip-id="${esc(ask.o.x.id)}">Sì</button><button class="ghost" data-askno="${esc(ask.s.id)}">No</button></div></div>`:''}
    <div class="triplist">${O.map(row).join('')}${recent.map(row).join('')}</div>`;
  el.onclick=e=>{const y=e.target.closest('[data-askyes]');if(y){const s=S.tx.find(t=>t.id===y.dataset.askyes),v=parseAmt($('#tripAskV').value);if(!s)return;if(!(v>0)||v>s.importo){toast('Scrivi un importo tra 0 e '+fm(ct(s.importo)));return}s.tr=y.dataset.tripId;s.trv=v;tripPut(y.dataset.tripId,tripGet(y.dataset.tripId));toast('Rimborso abbinato: dallo stipendio conto '+fm(ct(s.importo)-ct(v))+' come entrata');return}
    const n=e.target.closest('[data-askno]');if(n){const s=S.tx.find(t=>t.id===n.dataset.askno);if(s){s.trno=true;save('tx');renderAll()}return}
    const r=e.target.closest('[data-trip]');if(r)tripSheet(r.dataset.trip)}}
// parte della scheda di un movimento
function tripPart(t){if(t.id.startsWith(TRX)){const x=tripGet(t.id.slice(TRX.length));return x?`<div class="tripact"><p class="note">Calcolato dalla trasferta «${esc(x.nome)}»: cambia quando cambiano le sue spese o i rimborsi.</p><button type="button" data-tripopen="${esc(x.id)}">Apri la trasferta</button></div>`:''}
  if(!tripFree(t))return'';const x=t.tr?tripGet(t.tr):null;
  if(x)return`<div class="tripact"><p class="note">${t.tipo==='uscita'?`Spesa da rimborsare per «${esc(x.nome)}»: non conta tra le tue spese.`:t.trv?`Dentro c'è il rimborso di «${esc(x.nome)}» (${fm(ct(t.trv))}): come entrata conta ${fm(txIn(t))}.`:`Rimborso di «${esc(x.nome)}»: non conta come entrata.`}</p><div class="row"><button type="button" data-tripopen="${esc(x.id)}">Apri la trasferta</button><button type="button" class="ghost" data-tripun="${esc(t.id)}">${t.tipo==='uscita'?'Non è da rimborsare':'Non è un rimborso'}</button></div></div>`;
  if(t.tipo==='uscita')return`<div class="tripact"><button type="button" data-tripmark="${esc(t.id)}">Da rimborsare</button></div>`;
  return tripOpen().some(o=>o.s.E>0)?`<div class="tripact"><button type="button" data-tripmark="${esc(t.id)}">È un rimborso di una trasferta</button></div>`:''}
function tripPick(id){const t=S.tx.find(x=>x.id===id);if(!t)return;const O=tripOpen(),sal=t.tipo==='entrata'&&isSal(t);
  const def=t.tipo==='entrata'?0:'Trasferta '+MNL[+t.data.slice(5,7)-1];
  $('#shBody').innerHTML=`<h3 style="margin:4px 0 6px">${t.tipo==='uscita'?'Da rimborsare':'Rimborso di quale trasferta?'}</h3><p class="note" style="margin:0 0 12px">${esc(t.descrizione)} · ${fm(ct(t.importo))}</p>
    ${sal?`<label>Quanta parte di questo stipendio è rimborso (€)<input id="tpV" inputmode="decimal" value="${esc(fn(Math.min(tripSalExtra(t)||ct(t.importo),O[0]?.s.due||ct(t.importo))))}"></label>`:''}
    ${O.length?`<div class="tpl">${O.map(o=>`<button type="button" class="tpo" data-tpto="${esc(o.x.id)}"><b>${esc(o.x.nome)}</b><small>${o.s.out.length} spese · ${o.s.E?fm(o.s.due)+' da ricevere':'ancora vuota'}</small></button>`).join('')}</div>`:''}
    ${t.tipo==='uscita'?`<form id="tpNew" class="edf" style="margin-top:12px"><label>${O.length?'Oppure una nuova trasferta':'Nome della trasferta'}<input id="tpN" value="${esc(def)}" maxlength="40" placeholder="Es. Trasferta Milano"></label><div class="row"><button class="pri" type="submit">Crea e aggiungi</button><button type="button" class="ghost" data-back="${esc(t.id)}">Annulla</button></div></form>`:`<div class="row" style="margin-top:12px"><button type="button" class="ghost" data-back="${esc(t.id)}">Annulla</button></div>`}`;
  const put=tid=>{if(sal){const v=parseAmt($('#tpV').value);if(!(v>0)||v>t.importo){toast('Scrivi un importo tra 0 e '+fm(ct(t.importo)));return}t.trv=v}else delete t.trv;t.tr=tid;delete t.trno;tripPut(tid,tripGet(tid));tripSheet(tid);toast(t.tipo==='uscita'?'Aggiunta: non conta più tra le spese':'Rimborso abbinato')};
  $('#shBody').querySelectorAll('[data-tpto]').forEach(b=>b.onclick=()=>put(b.dataset.tpto));
  const f=$('#tpNew');if(f)f.onsubmit=e=>{e.preventDefault();const nome=$('#tpN').value.trim()||def;const tid=nid();S.ric=(S.ric||[]).filter(x=>x.k!=='trip:'+tid);S.ric.push({k:'trip:'+tid,v:'trip',r:{nome,creata:today(),chiusa:false}});put(tid)}}
function tripSheet(id){const x=tripGet(id);if(!x)return closeSheet();const s=tripStat(x),A=accBy();
  const lo=s.first?new Date(new Date(s.first+'T12:00').getTime()-3*864e5).toISOString().slice(0,10):'',hi=s.last?new Date(new Date(s.last+'T12:00').getTime()+3*864e5).toISOString().slice(0,10):'';
  const sug=s.first?S.tx.filter(t=>t.tipo==='uscita'&&!t.tr&&tripFree(t)&&!internal(t)&&t.data>=lo&&t.data<=hi).sort((a,b)=>a.data.localeCompare(b.data)).slice(0,40):[];
  const li=(t,rm)=>`<div class="rc"><div><b>${esc(t.descrizione)}</b><small>${dLab(t.data)} · ${esc(A[t.conto]?.nome||'')}${t.trv?' · stipendio di '+fm(ct(t.importo)):''}</small></div><span class="ra">${fm(t.trv?ct(t.trv):ct(t.importo))}</span>${rm?`<button type="button" class="ghost rx" data-tripun="${esc(t.id)}" data-stay="${esc(id)}" aria-label="Togli">Togli</button>`:''}</div>`;
  const st=s.chiusa?(s.R>s.E?`Rimborsata con ${fm(s.R-s.E)} in più: la differenza conta come entrata.`:s.R<s.E?`Chiusa: ${fm(s.E-s.R)} non rimborsati contano come spesa (${esc(s.cat)}).`:'Rimborsata tutta: sei in pari.'):s.E?`Aspetti ancora ${fm(s.due)}. Quando arriva il rimborso, con un bonifico o nello stipendio, la chiudo da sola.`:'Ancora nessuna spesa.';
  $('#shBody').innerHTML=`<p class="note" style="margin:0 0 4px">Trasferta</p><form id="tsN" class="tsn"><input id="tsNome" value="${esc(x.nome)}" maxlength="40" aria-label="Nome della trasferta"><button type="submit" class="ghost">Rinomina</button></form>
    <div class="strows"><div><span>Spese anticipate</span><b>${fm(s.E)}</b></div><div><span>Rimborsato</span><b>${fm(s.R)}</b></div><div><span>${s.chiusa?'Stato':'Da ricevere'}</span><b>${s.chiusa?(s.R>=s.E?'Rimborsata':'Chiusa'):fm(s.due)}</b></div></div>
    <p class="note" style="margin:10px 0 4px">${st}</p>
    <h4 class="payh">Spese</h4><div class="payl">${s.out.map(t=>li(t,true)).join('')||'<p class="note">Nessuna spesa.</p>'}</div>
    ${s.inn.length?`<h4 class="payh">Rimborsi</h4><div class="payl">${s.inn.map(t=>li(t,true)).join('')}</div>`:''}
    ${sug.length?`<h4 class="payh">Altre spese di quei giorni</h4><p class="note" style="margin:0 0 6px">Spunta quelle della trasferta e aggiungile tutte insieme.</p><div class="payl tsug">${sug.map(t=>`<label class="rc"><input type="checkbox" value="${esc(t.id)}"><div><b>${esc(t.descrizione)}</b><small>${dLab(t.data)} · ${esc(t.categoria||'Altro')}</small></div><span class="ra">${fm(ct(t.importo))}</span></label>`).join('')}</div><div class="row" style="margin-top:8px"><button type="button" class="pri" id="tsAdd">Aggiungi le spese scelte</button></div>`:''}
    <div class="row" style="margin-top:16px">${s.chiusa&&x.chiusa?`<button type="button" data-tripreopen="${esc(id)}">Riapri</button>`:!s.chiusa&&s.E?`<button type="button" data-tripclose="${esc(id)}">Non mi rimborsano altro</button>`:''}<button type="button" class="ghost" data-tripdel="${esc(id)}" style="color:var(--warn)">Elimina la trasferta</button></div>`;
  $('#tsN').onsubmit=e=>{e.preventDefault();const n=$('#tsNome').value.trim();if(!n)return;tripPut(id,{...tripGet(id),nome:n});tripSheet(id);toast('Nome cambiato')};
  const ad=$('#tsAdd');if(ad)ad.onclick=()=>{const ids=[...$('#shBody').querySelectorAll('.tsug input:checked')].map(i=>i.value);if(!ids.length)return toast('Spunta almeno una spesa');for(const t of S.tx)if(ids.includes(t.id))t.tr=id;tripPut(id,tripGet(id));tripSheet(id);toast(`${ids.length} ${ids.length===1?'spesa aggiunta':'spese aggiunte'}`)};
  $('#sheet').hidden=false;document.body.style.overflow='hidden'}
$('#shBody').addEventListener('click',e=>{const b=e.target.closest('[data-tripmark],[data-tripopen],[data-tripun],[data-tripclose],[data-tripreopen],[data-tripdel]');if(!b)return;e.stopPropagation();const d=b.dataset;
  if(d.tripmark)return tripPick(d.tripmark);if(d.tripopen)return tripSheet(d.tripopen);
  if(d.tripun){const t=S.tx.find(x=>x.id===d.tripun);if(!t)return;const was=t.tr;delete t.tr;delete t.trv;if(t.tipo==='entrata')t.trno=true;tripPut(was,tripGet(was));return d.stay?tripSheet(d.stay):txSheet(t.id)}
  if(d.tripclose){tripPut(d.tripclose,{...tripGet(d.tripclose),chiusa:true});tripSheet(d.tripclose);toast('Trasferta chiusa: la parte non rimborsata conta come spesa');return}
  if(d.tripreopen){tripPut(d.tripreopen,{...tripGet(d.tripreopen),chiusa:false});tripSheet(d.tripreopen);return}
  if(d.tripdel){const x=tripGet(d.tripdel);const old=S.tx.filter(t=>t.tr===d.tripdel).map(t=>[t.id,t.trv]);tripPut(d.tripdel,null);closeSheet();toast('Trasferta eliminata: le spese tornano normali',()=>{for(const [i,v] of old){const t=S.tx.find(y=>y.id===i);if(t){t.tr=d.tripdel;if(v)t.trv=v}}tripPut(d.tripdel,x)})}},true);
/* ---------- busta paga: lettura e riassunto ---------- */
// Legge il cedolino dal testo del PDF (righe con posizione). Regole generali: colonne «Trattenute» e «Competenze», righe dei totali e del netto.
// Tarato su Zucchetti e sul Libro Unico (LUL) di CL System; per gli altri programmi paghe vale la stessa idea (intestazioni delle colonne e parole dei totali).
// Nel LUL i totali e il netto stanno sotto la loro etichetta, nella riga dopo: si prende il numero più vicino in orizzontale.
const PAY_NUM=/^-?\d{1,3}(?:\.\d{3})*,\d{2,5}$|^-?\d+,\d{2,5}$/;
const payN=s=>{const m=String(s).replace(/[€\s]/g,'').match(/^(-?)([\d.]+),(\d+)$/);return m?Math.round(+(m[1]+m[2].replace(/\./g,'')+'.'+m[3])*100)/100:NaN};
const payTxt=s=>String(s).replace(/\b([A-Z]{2,})s(?=[A-Z]{2,})/g,'$1 ').replace(/\b([A-Z]{2,})s(?=[A-Z]{2,})/g,'$1 ');
const isPay=text=>{const t=payTxt(text).toLowerCase();return /\bnetto\b/.test(t)&&/trattenute/.test(t)&&/competenze/.test(t)&&/(irpef|inps|contribut)/.test(t)};
const PAY_MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
function payParse(rows,text){const T=payTxt(text);const R=rows.map(r=>r&&r.map(i=>({...i,s:payTxt(i.s).trim()})));
  const out={comp:[],tratt:[],fig:[],info:{}};let colT=null,colC=null,colB=null,inV=false;
  const low=s=>s.toLowerCase();
  // periodo: «Marzo 2026» (il primo mese con anno nel documento)
  const pm=T.toLowerCase().match(new RegExp('\\b('+PAY_MESI.join('|')+')\\s+(20\\d\\d)\\b'));if(pm)out.periodo=pm[2]+'-'+pad(PAY_MESI.indexOf(pm[1])+1);
  {const dm=T.match(/\b(\d{2})[-\/](\d{2})[-\/](20\d\d)\b/g);if(dm&&out.periodo){const L=dm.map(s=>s.replace(/(\d{2})[-\/](\d{2})[-\/](\d{4})/,'$3-$2-$1')).filter(d=>d.slice(0,7)===out.periodo||d.slice(0,7)===addM(out.periodo,1));if(L.length)out.data=L.sort().at(-1)}}
  const kind=T.match(/tredicesima|quattordicesima|13\S? mensilit|14\S? mensilit/i);if(kind)out.extra=kind[0];
  for(let k=0;k<R.length;k++){const r=R[k];if(!r){inV=false;continue}const line=low(r.map(i=>i.s).join(' '));
    const hT=r.find(i=>/^trattenute$/i.test(i.s)),hC=r.find(i=>/^competenze$/i.test(i.s));
    // nome del dipendente: sotto «Cognome e nome», solo parole (il numero di matricola si salta)
    if(out.chi==null){const hn=r.find(i=>/^(cognome[ s]?e[ s]?nome|nome[ s]?e[ s]?cognome|cognome[ s]?nome)$/i.test(i.s));if(hn&&R[k+1]){const nx=r.filter(i=>i.x>hn.x+(hn.w||0)).sort((a,b)=>a.x-b.x)[0],lim=nx?nx.x-2:1e9;
      const ws=R[k+1].filter(i=>i.x>=hn.x-40&&i.x<lim&&/^[A-Za-zÀ-ÖØ-öø-ÿ' ]{2,}$/.test(i.s)).map(i=>i.s);if(ws.length)out.chi=ws.join(' ').replace(/\s+/g,' ').trim().toLowerCase().replace(/(^|[\s'])\S/g,c=>c.toUpperCase())}}
    if(hT&&hC){colT=hT;colC=hC;colB=r.find(i=>/^importo base$|^base$|^imponibile$/i.test(i.s))||null;inV=true;continue}
    const nums=r.filter(i=>PAY_NUM.test(i.s.replace(/€/,'').trim()));
    const next=()=>{for(let j=k+1;j<R.length&&j<k+3;j++){const q=R[j];if(!q)break;const n=q.filter(i=>PAY_NUM.test(i.s.replace(/€/,'').trim()));if(n.length)return payN(n.at(-1).s)}return NaN};
    // etichette senza numeri accanto: il valore sta sotto (righe dopo), il più vicino in orizzontale
    const below=it=>{const c=it.x+(it.w||0)/2;for(let j=k+1;j<R.length&&j<k+4;j++){const q=R[j];if(!q)break;const n=q.filter(i=>PAY_NUM.test(i.s)).map(i=>[i,Math.abs(i.x+(i.w||0)/2-c)]).sort((a,b)=>a[1]-b[1]);if(n.length&&n[0][1]<45)return payN(n[0][0].s)}return NaN};
    // ore di lavoro al giorno (per dire le ore di ferie e permessi anche in giorni): dal divisore orario mensile (LUL, 173 = 8 ore); senza, 8
    if(!nums.length&&out.oreG==null){const dv=r.find(i=>/^div\.?\s?orario$/i.test(i.s));if(dv){const v=below(dv),h=v/21.625;if(h>=3&&h<=10)out.oreG=Math.round(h*2)/2}}
    if(!nums.length&&colT){const tt=r.filter(i=>/^totale$/i.test(i.s));for(const it of tt){const v=below(it);if(!isFinite(v))continue;const c=it.x+(it.w||0)/2,dC=Math.abs(c-colC.x-(colC.w||0)/2),dT=Math.abs(c-colT.x-(colT.w||0)/2);if(Math.min(dC,dT)<60){if(dC<dT)out.totC=v;else out.totT=v;inV=false}}
      const qt=r.find(i=>/^quota (mese|tfr)$/i.test(i.s));if(qt&&out.info.tfr==null&&/t\.?f\.?r/i.test(T)){const v=below(qt);if(isFinite(v))out.info.tfr=v}
      const nt=r.find(i=>/^netto( del mese| a pagare| in busta)?$/i.test(i.s));if(nt&&out.netto==null){const v=below(nt);if(isFinite(v)){out.netto=v;inV=false}}
      for(const it of r.filter(i=>/^arrotondamento\b/i.test(i.s))){const v=below(it);if(isFinite(v))out.arr=Math.round(((out.arr||0)+(/m\.?\s?p\.?$|prec/i.test(it.s)?-v:v))*100)/100}}
    // totali e netto (anche fuori dalla tabella)
    if(/totale competenze/.test(line)){const v=nums.length?payN(nums.at(-1).s):NaN;if(isFinite(v))out.totC=v}
    if(/totale trattenute/.test(line)){const v=nums.length?payN(nums.at(-1).s):NaN;if(isFinite(v))out.totT=v}
    if(/arrotondamento/.test(line)&&!/arrotond\. /.test(line)){const it=r.find(i=>/arrotondamento/i.test(i.s));const n=nums.filter(i=>i.x>it.x);if(n.length)out.arr=payN(n.at(-1).s)}
    if(/netto (del mese|a pagare|in busta|da pagare)|netto mese/.test(line)){const it=r.find(i=>/netto/i.test(i.s));const n=nums.filter(i=>i.x>it.x);const v=n.length?payN(n.at(-1).s):next();if(isFinite(v))out.netto=v}
    if(/totale competenze|progressivi|conguaglio|^ratei/.test(line))inV=false;
    // ratei: «Ferie  residuo  spettante  goduto  saldo  ORE» (il saldo è l'ultimo numero prima dell'unità)
    if(r[0]&&/^(ferie|perm|rol|ex ?fest|p\.a\.r)/i.test(r[0].s)&&nums.length>=2){const u=r.find(i=>/^(ore|gg|giorni)$/i.test(i.s)),stop=u||r.find(i=>/arrotond/i.test(i.s));const n=nums.filter(i=>!stop||i.x<stop.x);
      if(n.length){const v=payN(n.at(-1).s),k=/^ferie/i.test(r[0].s)?'ferie':'perm';if(out[k]==null){out[k]=v;if(n.length>=4){out[k+'G']=payN(n.at(-2).s);out[k+'Sp']=payN(n.at(-3).s)}}if(u)out.unit=/^ore$/i.test(u.s)?'ore':'giorni';else if(!out.unit&&n.length>=3)out.unit=payN(n.at(-3).s)>40?'ore':'giorni'}}
    if(!inV||!colT||!nums.length)continue;
    // riga di una voce: codice facoltativo, descrizione, numeri; l'ultimo numero sta nella colonna Trattenute o Competenze
    const words=r.filter(i=>!PAY_NUM.test(i.s)&&!/^[*()€%]$/.test(i.s));
    let cod='';const w0=words[0];if(w0&&/^[A-Z0-9]{4,7}$/.test(w0.s)&&/\d/.test(w0.s)){cod=w0.s;words.shift()}else if(w0&&/^\d{2,5}\s+\S/.test(w0.s)){cod=w0.s.match(/^\d+/)[0];words[0]={...w0,s:w0.s.replace(/^\d+\s+/,'')}}
    const c0=Math.min(colT.x,colC.x);let desc=words.filter(i=>i.x<(colB?colB.x-6:c0-60)).map(i=>i.s).filter(s=>!/^(MP|GG|ORE|C\/Ditta)$/i.test(s)).join(' ').replace(/\s+/g,' ').trim();
    const last=nums.at(-1),re=last.x+(last.w||0),v=payN(last.s);if(!isFinite(v)||!/,\d\d$/.test(last.s))continue;
    // riga di soli numeri sotto le etichette dell'imposta (LUL): l'ultimo numero in colonna è la ritenuta IRPEF o le addizionali
    if(!desc&&re>=c0-6&&R[k-1]){const pl=low(R[k-1].map(i=>i.s).join(' '));desc=/imposta (netta|lorda)/.test(pl)?'Ritenute IRPEF':/regionale|comunale/.test(pl)?'Addizionali regionale e comunale':''}
    if(!desc||(!v&&re>=c0-6))continue;
    const ccT=colT.x+(colT.w||0),ccC=colC.x+(colC.w||0),fig=r.some(i=>i.s==='(');
    const it={cod,desc,v};
    if(fig){out.fig.push(it);continue}
    if(re<c0-6){const d=low(desc);if(/imponibile irpef/.test(d))out.info.imponibile=v;else if(/irpef lorda/.test(d))out.info.irpefLorda=v;else if(/detrazion/.test(d))out.info.detr=(out.info.detr||0)+v;else if(/quota t\.?f\.?r/.test(d))out.info.tfr=v;continue}
    if(Math.abs(re-ccC)<Math.abs(re-ccT))out.comp.push(it);else out.tratt.push(it)}
  // quota TFR anche fuori tabella
  if(out.info.tfr==null){const m=T.match(/Quota T\.?F\.?R\.?\s+([\d.]+,\d\d)/i);if(m)out.info.tfr=payN(m[1])}
  const sum=L=>Math.round(L.reduce((a,x)=>a+x.v,0)*100)/100;
  out.sumC=sum(out.comp);out.sumT=sum(out.tratt);
  // i conti tornano? netto = competenze − trattenute ± arrotondamento
  const C=out.totC??out.sumC,Tt=out.totT??out.sumT;out.ok=out.netto!=null&&Math.abs(C-Tt+(out.arr||0)-out.netto)<0.02&&Math.abs(out.sumC-C)<0.02&&Math.abs(out.sumT-Tt)<0.02;
  return out}
const PAY_GRP=[
  ['rimb','Rimborsi spese',/rimborso spese|rimb\.? ?spese|indennit[aà] chilometric|rimborso (km|chilometric|pasti|viagg|trasfert)|spese (non )?documentate|nota spese|note spese/],
  ['tras','Trasferte',/trasfert|ore viaggio|diaria|missione|^tr-/],
  ['agg','Mensilità aggiuntive',/tredicesim|quattordicesim|mensilit[aà] agg|\b1[34]\S* mensilit/],
  ['str','Straordinari e maggiorazioni',/straordinar|maggiori prestazioni|maggioraz|reperibil|turn[io]\b|notturn|festiv[oi] lavorat/],
  ['prem','Premi e bonus',/premio|bonus|una tantum|incentiv|welfare|gratifica/],
  ['fis','Rimborsi del fisco (730)',/730|conguaglio irpef|credito irpef|trattamento integrativo/],
  ['ass','Ferie, permessi e festività',/festivit|ferie|permess|assenz|sciopero|malattia|lutto/],
  ['base','Stipendio base',/retribuzion|stipendio|paga base|minimo|superminimo|contingenz|scatt|elemento|anticipo/]];
const PAY_TGRP=[['inps','Contributi INPS e fondi',/contribut|inps|\bivs\b|cigs|fondo|previdenz|metasalute|sanitar|fap\b/],['irpef','IRPEF e altre imposte',/irpef|ritenut|imposta/],['add','Addizionali regionale e comunale',/addiz/],['ass','Assenze non pagate',/assenz|sciopero|aspettativ|permesso non retribuit/],['rec','Recupero anticipi',/recupero anticip/]];
function payGroups(p){
  const comp=p.comp.map(x=>({...x})),tratt=p.tratt.map(x=>({...x}));
  // anticipo dello stipendio: il «recupero anticipo» toglie la retribuzione già pagata il mese prima; la coppia si annulla
  for(const t of tratt.filter(x=>/recupero anticip|assenz\w* (mensil\w* )?retribuit|^assenz[ae]$/i.test(x.desc))){const pl=/^assenz[ae]$/i.test(t.desc);const i=comp.findIndex(c=>!c.gone&&Math.abs(c.v-t.v)<0.01&&!/anticipo/i.test(c.desc)&&(!pl||/permess|ferie|rol|festiv|malatt/i.test(c.desc)));if(i>=0){comp[i].gone=true;t.gone=true}}
  const C=comp.filter(x=>!x.gone),Tr=tratt.filter(x=>!x.gone);
  const grp=(L,G,def)=>{const o=new Map();for(const x of L){const d=x.desc.toLowerCase();const g=G.find(([,,re])=>re.test(d))||[def[0],def[1]];if(!o.has(g[0]))o.set(g[0],{k:g[0],l:g[1],v:0,it:[]});const e=o.get(g[0]);e.v=Math.round((e.v+x.v)*100)/100;e.it.push(x)}return[...o.values()].sort((a,b)=>b.v-a.v)};
  // la quota dipendente dei buoni pasto e piccoli recuperi vanno in «Altre trattenute»
  const gc=grp(C,PAY_GRP,['altro','Altre voci']),gt=grp(Tr,PAY_TGRP,['altro','Altre trattenute']);
  const lordo=Math.round(C.reduce((a,x)=>a+x.v,0)*100)/100,tr=Math.round(Tr.reduce((a,x)=>a+x.v,0)*100)/100;
  const rimb=(gc.find(g=>g.k==='rimb')||{v:0}).v,fis=(gc.find(g=>g.k==='fis')||{v:0}).v;
  return{gc,gt,lordo,tr,rimb,fis,tax:Math.round(gt.filter(g=>['inps','irpef','add'].includes(g.k)).reduce((a,g)=>a+g.v,0)*100)/100}}
// Le buste paga stanno in S.ric come {k:'pay:<AAAA-MM>[-agg]',v:'pay',r:{…}} (solo cifre e voci, niente codice fiscale né IBAN) e si sincronizzano.
// Buste paga di un'altra persona (nome diverso dall'intestatario degli estratti): chiave 'pay:<AAAA-MM>[-agg]~<nome>', tenute a parte.
// payAll() = solo le tue (stipendio, trasferte, resoconto); payAll('*') = tutte; payAll('<nome>') = quelle di quella persona.
const payWho=k=>k.includes('~')?k.slice(k.indexOf('~')+1):'';
const payAll=(who='')=>(S.ric||[]).filter(x=>x.v==='pay'&&x.r&&x.k.startsWith('pay:')&&(who==='*'||payWho(x.k)===who)).map(x=>({...x.r,k:x.k})).sort((a,b)=>(a.periodo+(a.extra?'z':'')).localeCompare(b.periodo+(b.extra?'z':'')));
const paySlug=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
// è tua? nome uguale all'intestatario degli estratti conto; senza estratti, uguale al nome delle buste paga già tue (la prima persona letta sei tu)
function payMine(chi){if(!chi)return true;let O=[];try{O=ownerToks([])}catch(e){}if(O.length)return isOwn(chi,O);
  const mine=payAll().map(p=>p.chi).filter(Boolean);return!mine.length||mine.some(c=>paySlug(c)===paySlug(chi))}
// il PDF della busta paga resta nell'app (come gli estratti conto): idb 'pdf:bp:<chiave>', sincronizzato cifrato come gli altri PDF
const payPdfId=k=>'bp:'+k;
const payDocs=()=>(S.ric||[]).filter(x=>x.v==='pay'&&x.r&&x.r.pdf).map(x=>({id:payPdfId(x.k),pdf:true}));
// ore di ferie o permessi anche in giorni, tra parentesi: «(5 giorni)», «(2,5 giorni)»; ore al giorno lette dalla busta paga, altrimenti 8
const payGG=(ore,oreG)=>{const g=Math.round((ore||0)/(oreG||8)*2)/2;return`(${g.toLocaleString('it-IT')} ${g===1?'giorno':'giorni'})`};
const payPeople=()=>{const m=new Map();for(const p of payAll('*')){const w=payWho(p.k);if(w&&!m.has(w))m.set(w,p.chi||w)}return[...m].map(([id,nome])=>({id,nome}))};
function payStore(p){const k='pay:'+p.periodo+(p.extra?'-agg':'')+(payMine(p.chi)?'':'~'+paySlug(p.chi));const r={chi:p.chi||'',periodo:p.periodo,data:p.data||'',extra:p.extra||'',netto:p.netto,totC:p.totC??null,totT:p.totT??null,arr:p.arr||0,ok:!!p.ok,comp:p.comp,tratt:p.tratt,ferie:p.ferie??null,perm:p.perm??null,ferieG:p.ferieG??null,permG:p.permG??null,unit:p.unit||'',oreG:p.oreG||null,info:p.info||{},letta:today()};
  S.ric=(S.ric||[]).filter(x=>x.k!==k);S.ric.push({k,v:'pay',r});return k}
// lo stipendio arrivato sul conto per questa busta paga: stesso importo del netto, tra l'inizio del mese e la metà del mese dopo
function paySalary(p){const n=ct(p.netto);if(!n)return null;const a=p.periodo+'-01',b=addM(p.periodo,1)+'-20';
  return S.tx.filter(t=>t.tipo==='entrata'&&ct(t.importo)===n&&t.data>=a&&t.data<=b&&!t.id.startsWith(TRX)).sort((x,y)=>Math.abs(dDiff(x.data,p.data||a))-Math.abs(dDiff(y.data,p.data||a)))[0]||null}
const payLab=p=>(p.extra?p.extra.replace(/^./,c=>c.toUpperCase())+' · ':'')+mLab(p.periodo).replace(/^./,c=>c.toUpperCase());
const payHow={base:'La paga del contratto per il mese.',rimb:'Soldi che avevi anticipato tu (viaggi, pasti, chilometri): non sono stipendio e non hanno tasse.',tras:'Pagate in più perché eri fuori sede: sono stipendio.',agg:'Tredicesima o quattordicesima.',str:'Ore o prestazioni in più rispetto al normale.',prem:'Premi decisi dall\'azienda o dagli accordi.',fis:'Tasse che ti restituiscono dopo il 730.',ass:'Giorni di ferie, permessi o festività pagati a parte.',altro:'',
  inps:'Vanno alla tua pensione e alle assicurazioni dei lavoratori.',irpef:'L\'imposta sul reddito, già scontata delle detrazioni per lavoro dipendente.',add:'Tasse di regione e comune dell\'anno prima, pagate a rate.',assT:'Giorni non pagati, per esempio uno sciopero.',altroT:'Piccole voci, come la tua quota dei buoni pasto o gli arrotondamenti.'};
function payText(p,g,prev,gp){const L=[],lc=s=>/^.[a-zà-ù]/.test(s)?s[0].toLowerCase()+s.slice(1):s;const pc=v=>Math.round(v*100)+'%';const taxBase=g.lordo-g.rimb-g.fis;
  L.push(`Su <b>${fm(ct(g.lordo))}</b> lordi ti arrivano <b>${fm(ct(p.netto))}</b>. Tasse e contributi pesano <b>${fm(ct(g.tax))}</b>${taxBase>0?`, il ${pc(g.tax/taxBase)} dello stipendio`:''}.`);
  if(g.rimb)L.push(`Dentro ci sono <b>${fm(ct(g.rimb))}</b> di rimborsi spese: non sono stipendio, ti restituiscono soldi che avevi anticipato. Lo stipendio vero è quindi <b>${fm(ct(p.netto-g.rimb))}</b>.`);
  if(prev){const d=p.netto-prev.netto;if(Math.abs(d)>=1){const ch=[];const by=new Map(gp.gc.map(x=>[x.k,x.v]));for(const x of g.gc){const dv=x.v-(by.get(x.k)||0);if(Math.abs(dv)>=20)ch.push([lc(x.l),dv])}for(const x of gp.gc)if(!g.gc.some(y=>y.k===x.k)&&x.v>=20)ch.push([lc(x.l),-x.v]);
    const bt=new Map(gp.gt.map(x=>[x.k,x.v]));for(const x of g.gt){const dv=x.v-(bt.get(x.k)||0);if(Math.abs(dv)>=20)ch.push([lc(x.l)+(dv>0?' (più trattenute)':' (meno trattenute)'),-dv])}
    ch.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));L.push(`Rispetto a ${MNL[+prev.periodo.slice(5)-1]} ricevi <b>${fm(Math.abs(ct(d)))} ${d>0?'in più':'in meno'}</b>${ch.length?': '+ch.slice(0,3).map(([l,v])=>`${l} ${v>0?'+':'−'}${fm(Math.abs(ct(v)))}`).join(', '):''}.`)}else L.push(`Netto uguale a ${MNL[+prev.periodo.slice(5)-1]}.`)}
  return L}
function paySheet(k){const all=payAll(payWho(k)),i=all.findIndex(x=>x.k===k),p=all[i];if(!p)return;const prev=all.slice(0,i).reverse().find(x=>!x.extra&&!p.extra&&x.periodo<p.periodo)||null;const g=payGroups(p),gp=prev?payGroups(prev):null;
  const sal=payWho(k)?null:paySalary(p),trip=sal&&sal.tr?tripList().find(x=>x.id===sal.tr):null;const lordoP=v=>g.lordo?Math.round(v/g.lordo*100)+'%':'';
  const grpRows=(G,tr)=>G.map(x=>`<div class="rc"><div><b>${esc(x.l)}</b><small>${esc(x.it.map(i=>i.desc.replace(/\s+MP$/,'')).join(', '))}${payHow[tr&&(x.k==='ass'||x.k==='altro')?x.k+'T':x.k]?' · '+esc(payHow[tr&&(x.k==='ass'||x.k==='altro')?x.k+'T':x.k]):''}</small></div><span class="ra">${tr?'−':''}${fm(ct(x.v))}${tr?`<small>${lordoP(x.v)} del lordo</small>`:''}</span></div>`).join('');
  const h=n=>Math.round(n||0),gg=n=>p.unit==='ore'?' '+payGG(n,p.oreG):'';
  const extra=[p.ferie!=null?['Ferie che ti restano',`${h(p.ferie)} ${p.unit||'ore'}${gg(p.ferie)}`]:null,p.perm!=null?['Permessi che ti restano',`${h(p.perm)} ${p.unit||'ore'}${gg(p.perm)}`]:null,p.info&&p.info.tfr?['TFR messo da parte questo mese',fm(ct(p.info.tfr))]:null,sal?['Arrivato sul conto',dLab(sal.data)+(trip?` · rimborso abbinato a «${trip.nome}»`:'')]:null].filter(Boolean);
  $('#shBody').innerHTML=`<p class="note" style="margin:0 0 4px">Busta paga${payWho(k)&&p.chi?' di '+esc(p.chi):''} · ${esc(payLab(p))}</p><div class="big" style="color:var(--t-in);margin-bottom:6px">${fm(ct(p.netto))}</div>
    <p class="chk ${p.ok?'ok':'ko'}" style="margin:0 0 12px">${p.ok?'✓ I conti tornano: competenze meno trattenute fanno il netto':'⚠ Non riesco a far tornare i totali: controlla le cifre sul PDF'}</p>
    <div class="payx">${payText(p,g,prev,gp).map(s=>`<p>${s}</p>`).join('')}</div>
    <h4 class="payh">Da dove viene <span>${fm(ct(g.lordo))}</span></h4><div class="payl">${grpRows(g.gc,false)}</div>
    <h4 class="payh">Dove va <span>−${fm(ct(g.tr))}</span></h4><div class="payl">${grpRows(g.gt,true)}</div>
    ${extra.length?`<div class="strows" style="margin-top:12px">${extra.map(([a,b])=>`<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>`:''}
    <div class="row" style="margin-top:16px">${p.pdf?`<button class="ghost" data-payopen="${esc(k)}">Apri il PDF</button>`:''}<button class="ghost" data-paydel="${esc(k)}" style="color:var(--warn)">Togli questa busta paga</button></div>`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden'}
$('#shBody').addEventListener('click',async e=>{const o=e.target.closest('[data-payopen]');if(o){let by=null;try{by=await idb.get('pdf:'+payPdfId(o.dataset.payopen))}catch(_){}
    if(!by)return toast('Il PDF di questa busta paga non è nell\'app: ricaricalo per poterlo riaprire');const u=URL.createObjectURL(new Blob([by],{type:'application/pdf'}));const w=window.open(u,'_blank');if(!w)location.href=u;setTimeout(()=>URL.revokeObjectURL(u),60000);return}
  const b=e.target.closest('[data-paydel]');if(!b)return;const k=b.dataset.paydel;const old=(S.ric||[]).find(x=>x.k===k);let keep=null;try{keep=await idb.get('pdf:'+payPdfId(k));if(keep)await idb.del('pdf:'+payPdfId(k))}catch(_){}
  S.ric=(S.ric||[]).filter(x=>x.k!==k);closeSheet();persist();renderAll();toast('Busta paga tolta',()=>{if(old){S.ric.push(old);if(keep)idb.set('pdf:'+payPdfId(k),keep).catch(()=>{});persist();renderAll()}})});
async function payImport(job,pr){const p=payParse(pr.rows,pr.text);if(!p.periodo||p.netto==null)throw new Error('Sembra una busta paga, ma non trovo il mese o il netto. Mandami il PDF e lo sistemo.');
  if(mode==='demo')needFolder();const k=payStore(p);if(job.bytes){try{await idb.set('pdf:'+payPdfId(k),job.bytes);const e=S.ric.find(x=>x.k===k);e.r.pdf=true;e.r.kb=Math.round(job.bytes.length/1024)}catch(e){toast('PDF della busta paga non tenuto nell\'app: '+e.message)}}try{reconcile()}catch(e){console.warn(e)}persist();job.done={pay:k};job.bytes=null;job.status='';renderImports();renderAll();if(job.single)paySheet(k)}
// statistiche dell'anno: totali, medie, aumenti dello stipendio base, rimborsi, ferie e permessi godute
let payYear='',payNumsOpen=false,payPer='';
function payStats(y,who=''){const L=payAll(who).filter(p=>p.periodo.startsWith(y));if(!L.length)return null;const G=L.map(p=>({p,g:payGroups(p)}));const sum=f=>Math.round(G.reduce((a,x)=>a+(f(x)||0),0)*100)/100;
  const gv=(x,k)=>(x.g.gc.find(c=>c.k===k)||{v:0}).v,tv=(x,k)=>(x.g.gt.find(c=>c.k===k)||{v:0}).v;
  const nor=G.filter(x=>!x.p.extra),base=nor.map(x=>gv(x,'base')).filter(v=>v>0),rM=G.filter(x=>x.g.rimb>0);const last=G.filter(x=>!x.p.extra).at(-1)||G.at(-1);
  return{y,who,chi:who?(L.find(p=>p.chi)||{}).chi||'':'',n:L.length,G,netto:sum(x=>x.p.netto),lordo:sum(x=>x.g.lordo),tax:sum(x=>x.g.tax),rimb:sum(x=>x.g.rimb),rimbN:rM.length,tras:sum(x=>gv(x,'tras')),prem:sum(x=>gv(x,'prem')),str:sum(x=>gv(x,'str')),agg:sum(x=>gv(x,'agg')),
    irpef:sum(x=>tv(x,'irpef')),inps:sum(x=>tv(x,'inps')),add:sum(x=>tv(x,'add')),tfr:sum(x=>x.p.info&&x.p.info.tfr),
    netVero:nor.length?Math.round(nor.reduce((a,x)=>a+x.p.netto-x.g.rimb-gv(x,'fis'),0)/nor.length*100)/100:0,base0:base[0]||0,base1:base.at(-1)||0,
    m0:nor[0]?.p.periodo,m1:nor.at(-1)?.p.periodo,ferie:last.p.ferie,perm:last.p.perm,ferieG:last.p.ferieG,permG:last.p.permG,unit:last.p.unit||'ore',oreG:last.p.oreG||8,lastM:last.p.periodo}}
function payStatsHtml(st){if(!st||st.n<2)return'';const pc=(a,b)=>b?(a>=b?'+':'−')+Math.abs(Math.round((a-b)/b*1000)/10).toLocaleString('it-IT')+'%':'';const F=v=>fm(ct(v));const mm=m=>MNL[+m.slice(5)-1];
  const G=v=>st.unit==='ore'&&v!=null?' '+payGG(v,st.oreG):'',H=v=>v==null?'—':`${Math.round(v)} ${st.unit}${G(v)}`;
  const rows=[
    ['Netto ricevuto',F(st.netto),`${st.n} buste paga · in media ${F(st.netto/st.n)} al mese`],
    ['Stipendio netto vero, in media',F(st.netVero),'al mese, senza rimborsi spese e rimborsi del 730'],
    ...(st.base0&&st.base1&&st.m0!==st.m1?[['Aumento dello stipendio base',st.base1>st.base0?'+'+F(st.base1-st.base0):st.base1<st.base0?'−'+F(st.base0-st.base1):'nessuno',`${F(st.base0)} a ${mm(st.m0)} → ${F(st.base1)} a ${mm(st.m1)}${st.base1!==st.base0?' ('+pc(st.base1,st.base0)+')':''}`]]:[]),
    ['Tasse e contributi',F(st.tax),`il ${Math.round(st.tax/Math.max(1,st.lordo-st.rimb)*100)}% del lordo · IRPEF ${F(st.irpef)} · INPS ${F(st.inps)} · addizionali ${F(st.add)}`],
    ...(st.rimb?[['Rimborsi spese',F(st.rimb),`in ${st.rimbN} ${st.rimbN===1?'mese':'mesi'} · in media ${F(st.rimb/st.rimbN)} ogni volta${st.tras?' · indennità di trasferta '+F(st.tras):''}`]]:[]),
    ...(st.prem||st.str||st.agg?[['Premi, straordinari e mensilità in più',F(st.prem+st.str+st.agg),[st.prem?'premi '+F(st.prem):'',st.str?'straordinari '+F(st.str):'',st.agg?'tredicesima e quattordicesima '+F(st.agg):''].filter(Boolean).join(' · ')]]:[]),
    ...(st.ferieG!=null?[['Ferie godute',H(st.ferieG),`fino a ${mm(st.lastM)} · ne restano ${H(st.ferie)}`]]:st.ferie!=null?[['Ferie che ti restano',H(st.ferie),`a ${mm(st.lastM)}`]]:[]),
    ...(st.permG!=null?[['Permessi goduti',H(st.permG),`fino a ${mm(st.lastM)} · ne restano ${H(st.perm)}`]]:[]),
    ...(st.tfr?[['TFR messo da parte',F(st.tfr),'lo ricevi quando lasci il lavoro']]:[])];
  const chart=payChart(st);
  return`<div class="pstat"><h3>${st.who?'Lo stipendio di '+esc(st.chi||'questa persona'):'Il tuo stipendio'} nel ${st.y}</h3>${chart}
    <details class="paymore" id="payNums"${payNumsOpen?' open':''}><summary>I numeri del ${st.y}</summary>${rows.map(([a,b,c])=>`<div class="rc"><div><b>${a}</b><small>${esc(c)}</small></div><span class="ra">${b}</span></div>`).join('')}</details></div>`}
// colonne del netto mese per mese (la parte di rimborsi spese in un altro colore) con la linea della media
function payChart(st){const G=st.G,W=360,H=210,l=46,r=8,t=14,b=26,iw=W-l-r,ih=H-t-b;const v=G.map(x=>x.p.netto),avg=v.reduce((a,x)=>a+x,0)/v.length;
  const top=Math.ceil(Math.max(...v)*1.04/250)*250,lo=Math.max(0,Math.floor(Math.min(...v)*0.85/500)*500),Y=x=>t+ih-(x-lo)/(top-lo||1)*ih;
  const step=(top-lo)<=1500?250:500,ticks=[];for(let y=lo;y<=top;y+=step)ticks.push(y);const n=G.length,bw=Math.min(22,iw/n*0.6);
  const k=y=>y>=1000?(y/1000).toLocaleString('it-IT',{maximumFractionDigits:2})+'k':String(y);
  return`<svg class="paych" viewBox="0 0 ${W} ${H}" role="img" aria-label="Netto di ogni mese e media">
    <defs><linearGradient id="pcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b6bff"/><stop offset="1" stop-color="#6a2ee0"/></linearGradient></defs>
    ${ticks.map(y=>`<line x1="${l}" x2="${W-r}" y1="${Y(y)}" y2="${Y(y)}" class="pcgrid"/><text x="${l-6}" y="${Y(y)+4}" text-anchor="end" class="pct">${k(y)} €</text>`).join('')}
    ${G.map((x,i)=>{const cx=l+iw*(i+.5)/n,net=x.p.netto,rb=x.g.rimb,y1=Y(net),y0=Y(net-rb);return`<rect x="${cx-bw/2}" y="${y0}" width="${bw}" height="${Math.max(0,t+ih-y0)}" rx="${Math.min(6,bw/2)}" fill="url(#pcg)"/>${rb?`<rect x="${cx-bw/2}" y="${y1}" width="${bw}" height="${y0-y1}" rx="${Math.min(6,bw/2)}" class="pcrb"/>`:''}<text x="${cx}" y="${H-8}" text-anchor="middle" class="pct">${esc(MN[+x.p.periodo.slice(5)-1])}</text>`}).join('')}
    <line x1="${l}" x2="${W-r}" y1="${Y(avg)}" y2="${Y(avg)}" class="pcavg"/></svg>
    <p class="note pckey"><span><i class="pk1"></i>netto</span>${st.rimb?'<span><i class="pk2"></i>rimborsi spese</span>':''}<span><i class="pk3"></i>media <b>${fm(Math.round(avg*100))}</b></span></p>`}
function renderPay(){const el=$('#payBox');if(!el)return;if(mode==='demo'){el.hidden=true;return}el.hidden=false;const PP=payPeople();if(payPer&&!PP.some(x=>x.id===payPer))payPer='';const L=payAll(payPer);
  $('#paySum').textContent=L.length?`${L.length} ${L.length===1?'busta paga':'buste paga'}, l'ultima di ${mLab(L.at(-1).periodo)}. Tocca un mese per il riassunto.`:'Carica i PDF delle buste paga: li leggo sul telefono e ti spiego ogni mese.';$('#payN').textContent=L.length?'· '+L.length:'';
  const ys=[...new Set(L.map(p=>p.periodo.slice(0,4)))].sort();if(!ys.includes(payYear))payYear=ys.at(-1)||'';
  $('#payStats').innerHTML=(PP.length?`<div class="seg" role="radiogroup" aria-label="Di chi" style="margin:12px 0 0"><label><input type="radio" name="payP" value=""${payPer?'':' checked'}><span>Le tue</span></label>${PP.map(x=>`<label><input type="radio" name="payP" value="${esc(x.id)}"${x.id===payPer?' checked':''}><span>${esc(x.nome)}</span></label>`).join('')}</div>`:'')+(ys.length>1?`<div class="seg" role="radiogroup" aria-label="Anno" style="margin:12px 0 0">${ys.map(y=>`<label><input type="radio" name="payY" value="${y}"${y===payYear?' checked':''}><span>${y}</span></label>`).join('')}</div>`:'')+payStatsHtml(payStats(payYear,payPer));
  $('#payListW').hidden=!L.length;$('#payList').innerHTML=L.slice().reverse().map(p=>{const g=payGroups(p);return`<div class="rc" data-pay="${esc(p.k)}" role="button" tabindex="0" style="cursor:pointer"><div><b>${esc(payLab(p))}</b><small>Lordo ${fm(ct(g.lordo))} · trattenute ${fm(ct(g.tr))}${g.rimb?` · rimborsi ${fm(ct(g.rimb))}`:''}</small></div><span class="ra">${fm(ct(p.netto))}<small>netto</small></span></div>`}).join('');
  el.onclick=e=>{const r=e.target.closest('[data-pay]');if(r)paySheet(r.dataset.pay)};el.onchange=e=>{if(e.target.name==='payY'){payYear=e.target.value;renderPay()}if(e.target.name==='payP'){payPer=e.target.value;payYear='';renderPay()}};const nd=$('#payNums');if(nd)nd.ontoggle=()=>{payNumsOpen=nd.open}}
$('#payIn')&&($('#payIn').onchange=async e=>{const F=[...e.target.files];e.target.value='';if(!F.length)return;const n0=payAll('*').length;toast(F.length===1?'Leggo la busta paga…':`Leggo ${F.length} buste paga…`);await handleFiles(F,{onlyPay:true});
  const bad=imports.filter(j=>F.includes(j.file)&&(j.error||!(j.done&&j.done.pay)));const n=payAll('*').length-n0;
  if(bad.length)toast(bad.length===F.length?'Non sembra una busta paga: '+(bad[0].error||'controlla il PDF'):`${F.length-bad.length} lette, ${bad.length} non riconosciute`);else if(F.length>1)toast(n>0?`${F.length} buste paga lette`:'Buste paga aggiornate')});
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
    {const fk=t=>[t.tipo,ct(t.importo),t.data,mkey(t.descrizione)].join('|');const pool=new Map();if(job.acc!=='new')for(const t of S.tx)if(t.conto===job.acc&&!t.vl){const k=fk(t);(pool.get(k)||pool.set(k,[]).get(k)).push(t)}
    const fk2=t=>[t.tipo,ct(t.importo),t.data].join('|'),pool2=new Map();for(const L of pool.values())for(const t of L)(pool2.get(fk2(t))||pool2.set(fk2(t),[]).get(fk2(t))).push(t);
    const take=(L,t)=>{if(!L)return null;const i=L.indexOf(t);if(i>=0)L.splice(i,1);return t};
    for(const it of job.items){let dup=take(pool.get(fk(it)),(pool.get(fk(it))||[])[0]);if(dup)take(pool2.get(fk2(it)),dup);else{const L2=pool2.get(fk2(it));const c=L2&&L2.find(t=>dupNear(t.descrizione,it.descrizione));if(c){take(L2,c);take(pool.get(fk(c)),c);dup=c}}if(dup){it.on=false;it.flag='Forse già presente: '+dup.descrizione}else if(it.categoria==='Giroconto')it.flag='Giroconto: non conta come spesa'}}
    job.status='';if(job.items.length){needFolder();await commitJob(job)}}
  catch(e){job.status='';const m=e&&e.message||String(e);job.error=e&&e.name==='PasswordException'||/password/i.test(m)?'Questo PDF è protetto da password: aprilo, salvalo senza password e riprova.':/invalid pdf|pdf structure|missing pdf|unexpected|bad xref|formaterror/i.test(m)?'Questo file non sembra un PDF valido o è danneggiato. Prova a scaricarlo di nuovo dalla banca.':m;console.warn(e)}
  renderImports()}}
function renderImports(){const opts=j=>S.acc.map(a=>`<option value="${esc(a.id)}" ${j.acc===a.id?'selected':''}>${esc(a.nome)}</option>`).join('')+`<option value="new" ${j.acc==='new'?'selected':''}>Nuovo: ${esc(j.hint||j.issuer||j.name.replace(/\.pdf$/i,''))}</option>`;
  const cats=[...new Set([...CAT_OUT,...CAT_IN,'Giroconto',...S.tx.map(t=>t.categoria)])].filter(Boolean);
  const A=accBy();const fin=imports.filter(j=>j.done||j.error).length;
  $('#imports').innerHTML=(fin>1?`<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="ghost" data-clear="1" style="min-height:0">Pulisci elenco</button></div>`:'')+(()=>{const P=imports.filter(j=>j.done&&j.done.pay);if(!P.length)return'';const ok=P.filter(j=>{const x=payAll('*').find(y=>y.k===j.done.pay);return x&&x.ok}).length,oth=P.filter(j=>payWho(j.done.pay)).length;return`<div class="imp done paydone" data-j="${P[0].id}"><div class="dh"><span class="ok">✓</span><div style="min-width:0"><b>${P.length===1?'1 busta paga letta':P.length+' buste paga lette'}</b><small>${ok===P.length?'I conti tornano in tutte':`I conti tornano in ${ok} su ${P.length}`}${oth?` · ${oth===1?'una è':oth+' sono'} di un'altra persona, a parte dalle tue`:''}</small></div></div><div class="row" style="margin-top:8px"><button class="ghost" data-gopay="1">Vedi in Conti</button></div></div>`})()+imports.filter(j=>!(j.done&&j.done.pay)).map(j=>j.done?`<div class="imp done" data-j="${j.id}"><div class="dh"><span class="ok">✓</span><div style="min-width:0"><b>${esc(A[j.done.acc]?.nome||j.name)}</b><small>${esc(/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(j.name)?[j.kind==='carta'?'Estratto carta':'Estratto',j.period].filter(Boolean).join(' · ')||'Estratto conto':j.name)}</small></div></div>
   <p class="meta" style="margin:8px 0 4px">${j.done.already?(/\.(csv|txt)$/i.test(j.name)?'Questo CSV':/\.xlsx?$/i.test(j.name)?'Questo file Excel':'Questo PDF')+' era già stato importato: nessun movimento nuovo'+(j.done.back?'. Il file è tornato nell\'elenco dei documenti':''):`${j.done.n} moviment${j.done.n===1?'o':'i'} importat${j.done.n===1?'o':'i'}`}${j.done.dup&&!j.done.already?` · ${j.done.dup} già presenti, saltati`:''}${j.done.already?'':` · entrate ${fm(j.done.inc)} · uscite ${fm(j.done.out)}`}</p>${j.done.already?'':j.done.chk.st==='ok'?`<p class="chk ok">✓ ${esc(j.done.chk.msg)}</p>`:j.done.chk.st==='ko'?`<p class="chk ko">⚠ ${esc(j.done.chk.msg)}</p>`:`<p class="chk">${/\.(csv|txt|xlsx?)$/i.test(j.name)?'Il file non ha totali da confrontare':'Questo PDF non riporta totali da confrontare'}</p>`}
   <div class="row" style="margin-top:8px"><button class="ghost" data-det="1">Vedi dettaglio</button>${j.done.already?'':'<button class="ghost" data-undo="1">Annulla import</button>'}</div></div>`:`<div class="imp" data-j="${j.id}"><h3>${esc(j.name)}</h3>`+(j.status?`<p class="meta">${esc(j.status)}</p>`:j.error?`<p class="msg">${esc(j.error)}</p><button data-x="1">Chiudi</button>`:
   `<p class="meta">${esc([j.kind,j.issuer,j.period].filter(Boolean).join(' · '))} · ${j.items.length} movimenti trovati${j.simple?' con la lettura semplice: controlla segni e categorie':''}</p>${j.warn?`<p class="msg">${esc(j.warn)}</p>`:''}${!j.items.length?`<p class="msg">Non ho riconosciuto movimenti in questo file. Premi "Copia il testo letto" e incollalo a chi ti aiuta con l'app, oppure attiva la lettura più precisa in Conti, poi Altre opzioni.</p><div class="row"><button data-copy="1">Copia il testo letto</button><button data-x="1">Scarta</button></div>`:`
   <label style="max-width:22em">Conto<select data-acc="1">${opts(j)}</select></label>
   <div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th></th><th>Data</th><th>Descrizione</th><th>Categoria</th><th class="n">Importo</th></tr></thead><tbody>${j.items.map((it,i)=>`<tr><td><input type="checkbox" data-on="${i}" ${it.on?'checked':''} aria-label="Importa" style="width:22px;min-height:22px"></td><td style="white-space:nowrap">${dLab(it.data)}</td><td>${esc(it.descrizione)}${it.flag?`<small class="flag">${esc(it.flag)}</small>`:''}</td><td><select data-cat="${i}">${[...new Set([it.categoria,...cats])].map(c=>`<option ${c===it.categoria?'selected':''}>${esc(c)}</option>`).join('')}</select></td><td class="n ${it.tipo==='entrata'?'i':'o'}">${it.tipo==='entrata'?'+':'−'}${fm(ct(it.importo))}</td></tr>`).join('')}</tbody></table></div>
   <div class="row" style="margin-top:12px"><button class="pri" data-ok="1">Salva ${j.items.filter(x=>x.on).length} movimenti</button><button data-x="1">Scarta</button></div>`}`)+`</div>`).join('');}
$('#imports').addEventListener('change',e=>{const box=e.target.closest('.imp');if(!box)return;const j=imports.find(x=>x.id===box.dataset.j);const t=e.target;
  if(t.dataset.acc)j.acc=t.value;if(t.dataset.on!=null){j.items[+t.dataset.on].on=t.checked;renderImports()}if(t.dataset.cat!=null){const it=j.items[+t.dataset.cat];it.categoria=t.value;learn(it.descrizione,t.value)}});
$('#imports').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const box=b.closest('.imp');const j=imports.find(x=>x.id===box.dataset.j);
  if(b.dataset.gopay){const P=imports.filter(j=>j.done&&j.done.pay),w=P.length&&P.every(j=>payWho(j.done.pay)===payWho(P[0].done.pay))?payWho(P[0].done.pay):'';payPer=w;payYear='';try{renderPay()}catch(e){}go('conti');setTimeout(()=>{const e=$('#payBox');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})},60);return}
  if(b.dataset.x){imports=imports.filter(x=>x!==j);renderImports()}
  if(b.dataset.copy){navigator.clipboard.writeText((j.text||'').slice(0,6000)).then(()=>toast('Testo copiato'),()=>{$('#out').hidden=false;$('#outTxt').value=(j.text||'').slice(0,6000);go('conti')})}
  if(b.dataset.ok){b.disabled=true;await commitJob(j)}
  if(b.dataset.det){$('#fA').value=j.done.acc;$('#fPer').value='all';renderTable();go('movimenti')}
  if(b.dataset.undo){const d=S.doc.find(x=>x.id===j.id);imports=imports.filter(x=>x!==j);renderImports();if(d){const rb=document.createElement('button');rb.dataset.rmdoc=d.id;rb.dataset.sure='1';$('#docs').append(rb);rb.click()}}
  if(b.dataset.clear){imports=imports.filter(x=>!x.done&&!x.error);renderImports()}});
const drop=$('#drop');['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('on')}));['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('on')}));
drop.addEventListener('drop',e=>handleFiles([...e.dataTransfer.files]));$('#pdfIn').onchange=e=>{handleFiles([...e.target.files]);e.target.value=''};

/* ---------- CSV / JSON ---------- */
const CSV_BANKS=[['isybank','Isybank'],['postepay','Postepay'],['buddybank','Buddybank'],['webank','Webank'],['chebanca','CheBanca!'],['illimity','illimity'],['bbva','BBVA'],['nexi','Nexi'],['american express','American Express'],['amex','American Express'],['credit agricole','Crédit Agricole'],['deutsche bank','Deutsche Bank'],['banco bpm','Banco BPM'],['banca mediolanum','Mediolanum'],['monte dei paschi','MPS'],['bper','BPER'],['revolut','Revolut'],['bcc','BCC'],['intesa','Intesa Sanpaolo'],['unicredit','UniCredit'],['fineco','Fineco'],['n26','N26'],['hype','Hype'],['bancoposta','BancoPosta'],['poste','Poste'],['bnl','BNL'],['mediolanum','Mediolanum'],['ing','ING'],['credem','Credem'],['mps','MPS'],['paypal','PayPal'],['satispay','Satispay'],['widiba','Widiba'],['bancobpm','Banco BPM'],['sella','Banca Sella'],['wise','Wise']];
const csvAmt=s=>{s=String(s??'').replace(/[A-Za-z€$£\s]/g,'');const neg=/^\(.*\)$/.test(s)||/\d-$/.test(s);const v=parseAmt(s.replace(/[()]/g,'').replace(/(\d)-$/,'$1').replace(/^\+/,''));return neg?-Math.abs(v):v};
const csvDate=s=>{const t=String(s??'').trim();if(/^\d{5}(\.\d+)?$/.test(t)&&+t>30000&&+t<80000){const d=new Date(Date.UTC(1899,11,30)+Math.floor(+t)*864e5);return d.toISOString().slice(0,10)}const d=toISO(s);if(d)return d;const m=String(s||'').toLowerCase().match(/(\d{1,2})\s+([a-zà-ù]{3})[a-zà-ù]*\.?\s+(\d{4})/);return m&&MONS[m[2]]?`${m[3]}-${p2(MONS[m[2]])}-${p2(m[1])}`:''};
/* Excel (.xlsx): è uno zip di file XML. Leggo il primo foglio senza librerie esterne. */
async function unzipEntries(bytes){const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let e=bytes.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('Il file Excel non è leggibile.');
  const n=dv.getUint16(e+10,true);let o=dv.getUint32(e+16,true);const out={};
  for(let i=0;i<n;i++){if(dv.getUint32(o,true)!==0x02014b50)break;const meth=dv.getUint16(o+10,true),csz=dv.getUint32(o+20,true),nl=dv.getUint16(o+28,true),xl=dv.getUint16(o+30,true),cl=dv.getUint16(o+32,true),lo=dv.getUint32(o+42,true);
    const name=td_.decode(bytes.subarray(o+46,o+46+nl));out[name]={meth,csz,lo};o+=46+nl+xl+cl}
  return async name=>{const z=out[name];if(!z)return null;const l=z.lo;const data=bytes.subarray(l+30+dv.getUint16(l+26,true)+dv.getUint16(l+28,true),l+30+dv.getUint16(l+26,true)+dv.getUint16(l+28,true)+z.csz);
    if(z.meth===0)return td_.decode(data);if(z.meth!==8)throw new Error('Il file Excel usa una compressione che non conosco.');
    return td_.decode(new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()))}}
async function xlsxRows(bytes){const get=await unzipEntries(bytes);const P=x=>new DOMParser().parseFromString(x,'application/xml');
  let sheet='xl/worksheets/sheet1.xml';try{const wb=P(await get('xl/workbook.xml')||''),rel=P(await get('xl/_rels/workbook.xml.rels')||'');const s0=wb.getElementsByTagName('sheet')[0];
    const rid=s0&&(s0.getAttribute('r:id')||s0.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'));const r=[...rel.getElementsByTagName('Relationship')].find(x=>x.getAttribute('Id')===rid);
    if(r){const t=r.getAttribute('Target').replace(/^\/?(xl\/)?/,'');sheet='xl/'+t}}catch(e){}
  const sx=await get(sheet);if(!sx)throw new Error('Nel file Excel non trovo il foglio dei movimenti.');
  const ss=[];const sst=await get('xl/sharedStrings.xml');if(sst)for(const si of P(sst).getElementsByTagName('si'))ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join(''));
  const colN=ref=>{let n=0;for(const c of ref.replace(/\d+/g,''))n=n*26+c.charCodeAt(0)-64;return n-1};const rows=[];
  for(const r of P(sx).getElementsByTagName('row')){const row=[];for(const c of r.getElementsByTagName('c')){const t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0]?.textContent??'';
      const val=t==='s'?ss[+v]??'':t==='inlineStr'?[...c.getElementsByTagName('t')].map(x=>x.textContent).join(''):t==='b'?(v==='1'?'VERO':'FALSO'):v;const i=c.getAttribute('r')?colN(c.getAttribute('r')):row.length;row[i]=val}
    rows.push(Array.from(row,x=>x??''))}
  return rows.filter(r=>r.some(x=>String(x).trim()))}
/* Excel vecchio (.xls). Le banche chiamano ".xls" tre cose diverse: il vero formato binario di Excel 97-2003 (BIFF dentro un contenitore OLE),
   una pagina HTML con una tabella, oppure un XML "SpreadsheetML". Li riconosco dal contenuto e li leggo tutti qui, senza librerie e senza mandare nulla fuori dal dispositivo. */
function cfbStream(bytes,names){const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);const bad=()=>{throw new Error('Il file Excel è danneggiato o non è leggibile.')};
  if(bytes.length<512)bad();const ssz=1<<dv.getUint16(30,true),msz=1<<dv.getUint16(32,true);if(ssz<128||ssz>65536||msz>ssz)bad();
  const nSec=Math.floor((bytes.length-ssz)/ssz)+1,sec=s=>{const o=(s+1)*ssz;if(s<0||o+ssz>bytes.length+ssz||o>=bytes.length)bad();return bytes.subarray(o,Math.min(o+ssz,bytes.length))};
  const u32=(b,i)=>new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(i,true);
  const difat=[];for(let i=0;i<109;i++)difat.push(dv.getUint32(76+i*4,true));
  for(let s=dv.getUint32(68,true),n=0;s<0xFFFFFFFA&&n<nSec;n++){const b=sec(s);for(let i=0;i<ssz/4-1;i++)difat.push(u32(b,i*4));s=u32(b,ssz-4)}
  const fat=[];for(const s of difat){if(s>=0xFFFFFFFA)continue;const b=sec(s);for(let i=0;i<ssz/4;i++)fat.push(u32(b,i*4))}
  const chain=(s,t)=>{const out=[];while(s<0xFFFFFFFA){if(out.length>t.length)bad();out.push(s);s=t[s];if(s===undefined)bad()}return out};
  const read=(s,size)=>{const out=new Uint8Array(chain(s,fat).length*ssz);let o=0;for(const c of chain(s,fat)){const b=sec(c);out.set(b,o);o+=ssz}return size==null?out:out.subarray(0,size)};
  const dir=read(dv.getUint32(48,true)),dd=new DataView(dir.buffer,dir.byteOffset,dir.byteLength),ents=[];
  for(let o=0;o+128<=dir.length;o+=128){const nl=dd.getUint16(o+64,true);ents.push({name:String.fromCharCode(...new Uint16Array(dir.slice(o,o+Math.max(0,nl-2)).buffer)),type:dir[o+66],start:dd.getUint32(o+116,true),size:dd.getUint32(o+120,true)})}
  const root=ents.find(e=>e.type===5),cut=dv.getUint32(56,true);
  const e=ents.find(x=>x.type===2&&names.includes(x.name));if(!e)return null;
  if(e.size>=cut)return read(e.start,e.size);
  const mfat=[];if(dv.getUint32(60,true)<0xFFFFFFFA){const m=read(dv.getUint32(60,true));for(let i=0;i+4<=m.length;i+=4)mfat.push(u32(m,i))}
  const ms=read(root.start,root.size),out=new Uint8Array(chain(e.start,mfat).length*msz);let o=0;for(const c of chain(e.start,mfat)){out.set(ms.subarray(c*msz,c*msz+msz),o);o+=msz}return out.subarray(0,e.size)}
function biffRows(wb){const dv=new DataView(wb.buffer,wb.byteOffset,wb.byteLength);const recs=[];
  for(let o=0;o+4<=wb.length;){const t=dv.getUint16(o,true),l=dv.getUint16(o+2,true);recs.push({t,o:o+4,l});o+=4+l}
  let ver=0x600,d1904=false,cp=new TextDecoder('windows-1252');const sst=[],xf=[],fmts={},sheets=[];let cur=null,inGlobals=false,pendStr=null;
  const isDateFmt=id=>{if((id>=14&&id<=22)||(id>=45&&id<=47)||(id>=27&&id<=36)||(id>=50&&id<=58))return true;const f=fmts[id];if(!f)return false;const s=f.replace(/"[^"]*"|\[[^\]]*\]|\\./g,'');if(/general|standard/i.test(s))return false;return /[dy]/i.test(s)||/m/i.test(s)&&!/^[#0.,%\s]*$/.test(s)&&!/h|s/i.test(s)};
  const serial=v=>{const d=new Date(Date.UTC(1899,11,30)+(Math.floor(v)+(d1904?1462:0))*864e5);return isNaN(d)?String(v):p2(d.getUTCDate())+'/'+p2(d.getUTCMonth()+1)+'/'+d.getUTCFullYear()};
  const num=(x,v)=>isFinite(v)&&isDateFmt(xf[x]??0)&&v>0&&v<200000?serial(v):String(Math.round(v*1e8)/1e8);
  const rk=r=>{let v;if(r&2)v=r>>2;else{const b=new DataView(new ArrayBuffer(8));b.setUint32(4,r&0xFFFFFFFC,true);v=b.getFloat64(0,true)}return r&1?v/100:v};
  // stringa Unicode di BIFF8; segs = confini dei record CONTINUE, dove ricompare il byte delle opzioni
  const ustr=(buf,o,segs,len16=true)=>{const b=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);const cch=len16?b.getUint16(o,true):buf[o];o+=len16?2:1;
    if(ver<0x600){return{s:cp.decode(buf.subarray(o,o+cch)),o:o+cch}}
    let fl=buf[o++];let runs=0,ext=0;if(fl&8){runs=b.getUint16(o,true);o+=2}if(fl&4){ext=b.getUint32(o,true);o+=4}
    let s='',left=cch;while(left>0){const end=segs?(segs.find(x=>x>o)??buf.length):buf.length;const w=fl&1?2:1;const n=Math.min(left,Math.floor((end-o)/w));
      if(fl&1)for(let i=0;i<n;i++)s+=String.fromCharCode(b.getUint16(o+i*2,true));else for(let i=0;i<n;i++)s+=String.fromCharCode(buf[o+i]);o+=n*w;left-=n;if(left>0){if(o>=buf.length)break;fl=buf[o++]}}
    return{s,o:o+runs*4+ext}};
  const sub=r=>wb.subarray(r.o,r.o+r.l),D=r=>new DataView(wb.buffer,wb.byteOffset+r.o,r.l);
  const set=(r,c,v)=>{if(!cur)return;(cur[r]||(cur[r]=[]))[c]=v};
  for(let i=0;i<recs.length;i++){const r=recs[i],d=D(r);
    switch(r.t){
      case 0x0809:case 0x0409:case 0x0209:case 0x0009:{ver=r.l>=2?d.getUint16(0,true):0x200;const dt=r.l>=4?d.getUint16(2,true):0x10;if(dt===5){inGlobals=true;cur=null}else{inGlobals=false;cur=dt===0x10?[]:null}break}
      case 0x000A:if(cur)sheets.push(cur);cur=null;break;
      case 0x002F:if(inGlobals)throw new Error('Il file Excel è protetto da password: aprilo, togli la password e importalo di nuovo.');break;
      case 0x0042:if(r.l>=2){const c=d.getUint16(0,true);try{cp=new TextDecoder(c===1200?'utf-16le':c===65001?'utf-8':'windows-'+(c===32768||c===367||c===0x8000?1252:c))}catch(e){}}break;
      case 0x0022:d1904=r.l>=2&&d.getUint16(0,true)===1;break;
      case 0x00E0:case 0x0043:xf.push(r.l>=4?d.getUint16(2,true):0);break;
      case 0x041E:case 0x001E:{if(ver>=0x600){fmts[d.getUint16(0,true)]=ustr(sub(r),2).s}else if(r.t===0x041E){fmts[d.getUint16(0,true)]=cp.decode(sub(r).subarray(3,3+sub(r)[2]))}break}
      case 0x00FC:{const parts=[sub(r)];let j=i+1;while(recs[j]&&recs[j].t===0x003C){parts.push(sub(recs[j]));j++}i=j-1;
        const buf=new Uint8Array(parts.reduce((a,p)=>a+p.length,0)),segs=[];let o=0;for(const p of parts){if(o)segs.push(o);buf.set(p,o);o+=p.length}
        const n=new DataView(buf.buffer).getUint32(4,true);o=8;for(let k=0;k<n&&o<buf.length;k++){const x=ustr(buf,o,segs);sst.push(x.s);o=x.o}break}
      case 0x00FD:set(d.getUint16(0,true),d.getUint16(2,true),sst[d.getUint32(6,true)]??'');break;
      case 0x0204:case 0x00D6:set(d.getUint16(0,true),d.getUint16(2,true),ustr(sub(r),6).s);break;
      case 0x0203:set(d.getUint16(0,true),d.getUint16(2,true),num(d.getUint16(4,true),d.getFloat64(6,true)));break;
      case 0x027E:set(d.getUint16(0,true),d.getUint16(2,true),num(d.getUint16(4,true),rk(d.getUint32(6,true))));break;
      case 0x00BD:{const row=d.getUint16(0,true),c0=d.getUint16(2,true),n=(r.l-6)/6;for(let k=0;k<n;k++)set(row,c0+k,num(d.getUint16(4+k*6,true),rk(d.getUint32(6+k*6,true))));break}
      case 0x0205:set(d.getUint16(0,true),d.getUint16(2,true),d.getUint8(7)?'':d.getUint8(6)?'VERO':'FALSO');break;
      case 0x0006:{const row=d.getUint16(0,true),col=d.getUint16(2,true);if(d.getUint16(12,true)===0xFFFF){const k=d.getUint8(6);if(k===0)pendStr=[row,col];else if(k===1)set(row,col,d.getUint8(8)?'VERO':'FALSO')}else set(row,col,num(d.getUint16(4,true),d.getFloat64(6,true)));break}
      case 0x0207:if(pendStr){set(pendStr[0],pendStr[1],ver>=0x600?ustr(sub(r),0).s:cp.decode(sub(r).subarray(2,2+d.getUint16(0,true))));pendStr=null}break;
    }}
  if(cur)sheets.push(cur);
  const sh=sheets.find(s=>s.some(r=>r&&r.some(x=>String(x??'').trim())));if(!sh)throw new Error('Nel file Excel non trovo il foglio dei movimenti.');
  return Array.from(sh,r=>Array.from(r||[],x=>x??'')).filter(r=>r.some(x=>String(x).trim()))}
function htmlRows(txt){const doc=new DOMParser().parseFromString(txt,'text/html');const rows=[];
  for(const tb of doc.querySelectorAll('table')){if(tb.querySelector('table'))continue;
    for(const tr of tb.rows){const row=[];for(const c of tr.cells){row.push(c.textContent.replace(/ /g,' ').replace(/\s+/g,' ').trim());for(let k=1;k<Math.min(+c.colSpan||1,50);k++)row.push('')}if(row.some(x=>x))rows.push(row)}}
  return rows}
function xmlRows(txt){const doc=new DOMParser().parseFromString(txt,'application/xml');if(doc.getElementsByTagName('parsererror').length)throw new Error('Il file Excel non è leggibile.');
  const SS='urn:schemas-microsoft-com:office:spreadsheet';const ws=[...doc.getElementsByTagNameNS('*','Worksheet')];const rows=[];
  for(const w of ws.length?ws:[doc]){let y=0;for(const r of w.getElementsByTagNameNS('*','Row')){const ri=+(r.getAttributeNS(SS,'Index')||r.getAttribute('ss:Index')||0);if(ri)y=ri-1;const row=[];let x=0;
      for(const c of r.getElementsByTagNameNS('*','Cell')){const ci=+(c.getAttributeNS(SS,'Index')||c.getAttribute('ss:Index')||0);if(ci)x=ci-1;const dEl=c.getElementsByTagNameNS('*','Data')[0];
        let v=dEl?dEl.textContent.trim():'';const ty=dEl&&(dEl.getAttributeNS(SS,'Type')||dEl.getAttribute('ss:Type'));if(ty==='DateTime')v=v.slice(0,10);row[x]=v;x+=1+(+(c.getAttributeNS(SS,'MergeAcross')||c.getAttribute('ss:MergeAcross')||0))}
      rows[y]=Array.from(row,v=>v??'');y++}
    if(rows.some(r=>r&&r.some(x=>x)))break}
  return Array.from(rows,r=>r||[]).filter(r=>r.some(x=>String(x).trim()))}
const decodeText=buf=>{if(buf[0]===0xFF&&buf[1]===0xFE)return new TextDecoder('utf-16le').decode(buf);if(buf[0]===0xFE&&buf[1]===0xFF)return new TextDecoder('utf-16be').decode(buf);
  let t=new TextDecoder('utf-8').decode(buf);if(t.includes('�'))t=new TextDecoder('windows-1252').decode(buf);return t.replace(/^﻿/,'')};
async function xlsParse(bytes,fname){
  if(bytes[0]===0xD0&&bytes[1]===0xCF&&bytes[2]===0x11&&bytes[3]===0xE0){const wb=cfbStream(bytes,['Workbook','Book','WORKBOOK','BOOK']);if(!wb)throw new Error('Nel file Excel non trovo il foglio dei movimenti.');return rowsParse(biffRows(wb),fname)}
  if(bytes[0]===0x50&&bytes[1]===0x4B)return rowsParse(await xlsxRows(bytes),fname);
  const txt=decodeText(bytes),t0=txt.slice(0,4000);
  if(/<\?xml|<Workbook|urn:schemas-microsoft-com:office:spreadsheet/i.test(t0)&&/<(ss:)?Row[\s>]/.test(txt)&&!/<html/i.test(t0))return rowsParse(xmlRows(txt),fname);
  if(/<(table|tr|html)[\s>]/i.test(txt))return rowsParse(htmlRows(txt),fname);
  return csvParse(txt,fname)}
async function sheetParse(f){const nm=f.name.toLowerCase();
  if(/\.xls$/.test(nm))return xlsParse(new Uint8Array(await f.arrayBuffer()),f.name);
  if(/\.xlsx$/.test(nm))return rowsParse(await xlsxRows(new Uint8Array(await f.arrayBuffer())),f.name);
  const buf=new Uint8Array(await f.arrayBuffer());let txt=new TextDecoder('utf-8').decode(buf);if(txt.includes('\uFFFD'))txt=new TextDecoder('windows-1252').decode(buf);return csvParse(txt,f.name)}
function csvParse(txt,fname){txt=txt.replace(/^﻿/,'');const first=txt.split(/\r?\n/).find(l=>/data|date/i.test(l))||txt.split('\n')[0];
  const sep=[';',',','\t','|'].map(c=>[c,first.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const rows=[];let row=[],f='',q=false;for(let i=0;i<txt.length;i++){const c=txt[i];if(q){if(c==='"'&&txt[i+1]==='"'){f+='"';i++}else if(c==='"')q=false;else f+=c}else if(c==='"')q=true;else if(c===sep){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x.trim()))rows.push(row);row=[]}else f+=c}
  row.push(f);if(row.some(x=>x.trim()))rows.push(row);return rowsParse(rows,fname)}
function rowsParse(rows,fname){rows=rows.map(r=>r.map(x=>String(x??'')));
  const low=r=>r.map(x=>String(x).trim().toLowerCase());
  const hi=rows.findIndex(r=>{const h=low(r);return h.some(x=>/^(data|date|started date|completed date|data operazione|data contabile|data valuta|data registrazione|giorno)/.test(x))&&h.some(x=>/importo|amount|ammontare|entrate|uscite|dare|avere|addebit|accredit|debit|credit|movimento/.test(x))});
  if(hi<0)throw new Error('Non trovo le colonne con data e importo. Servono almeno una colonna "Data" e una "Importo" (o "Entrate" e "Uscite").');
  const h=low(rows[hi]);const col=(...re)=>{for(const r of re){const i=h.findIndex(x=>r.test(x));if(i>=0)return i}return -1};
  const cardL=h.some(x=>/^data acquisto/.test(x))&&h.some(x=>/^importo.*eur/.test(x));
  const iD=cardL?col(/^data acquisto/):col(/^data (operazione|contabile|registrazione)/,/^started date/,/^completed date/,/^data$/,/^date$/,/^data/,/date/,/giorno/);
  const iDe=col(/^descrizione( operazione)?$/,/^description$/,/causale|descr|dettagl|operazione|beneficiar|esercente|merchant|controparte|narrative|memo|note/);
  const iPy=col(/payee|beneficiar|controparte|counterparty|ordinante|esercente|merchant|^nome$|^name$|^partner/),iRf=col(/payment reference|riferimento|^reference$|descrizione.?(completa|estesa)|causale|^memo$|^note$|^dettagli/),iTx=col(/transaction type|tipo (operazione|transazione|movimento)|tipologia/);
  const both=x=>/addebit.*accredit|accredit.*addebit|dare.*avere|avere.*dare|entrate.*uscite|uscite.*entrate/.test(x);
  const colN=(...re)=>{for(const r of re){const i=h.findIndex(x=>r.test(x)&&!both(x));if(i>=0)return i}return -1};
  const iIn=colN(/^entrate/,/^avere/,/accredit/,/^credit/,/importo entrate/,/^in$/);
  const iOut=colN(/^uscite/,/^dare/,/addebit/,/^debit/,/importo uscite/,/^out$/);
  const iA=col(/^importo.*\beur/,/^importo$/,/^amount$/,/^ammontare$/,/importo/,/amount/,/movimento/,{test:both});
  const iFee=col(/^fee$/,/commission/);const iSt=col(/^state$/,/^stato$/);const iT=col(/^tipo$/,/^type$/,/segno/);const iCo=col(/^conto$/,/^account$/,/^product$/);const iCat=col(/^categoria$/,/^category$/);
  if(iD<0||(iA<0&&iIn<0&&iOut<0))throw new Error('Non trovo le colonne con data e importo.');
  const hay=(fname.replace(/[_.-]+/g,' ')+' '+rows.slice(0,hi+1).flat().join(' ')).toLowerCase();
  let issuer=(CSV_BANKS.find(([k])=>new RegExp('(^|[^a-z])'+k+'([^a-z]|$)').test(hay))||[])[1]||'';
  if(!issuer&&h.includes('started date')&&h.includes('product'))issuer='Revolut';
  const items=[];
  for(const r of rows.slice(hi+1)){const t1=r.map(x=>String(x).trim()).filter(Boolean);if(t1.length&&t1.length<=2&&/^(lista |elenco )?(autorizzazion|movimenti (non contabilizzati|in attesa))/i.test(t1[0]))break;
    const data=csvDate(r[iD]);if(!data)continue;if(iSt>=0&&/revert|declin|pending|annullat|rifiutat/i.test(r[iSt]||''))continue;
    let v;if(iIn>=0||iOut>=0){const a=iIn>=0?Math.abs(csvAmt(r[iIn])||0):0,b=iOut>=0?Math.abs(csvAmt(r[iOut])||0):0;v=a-b;if(!a&&!b&&iA>=0)v=csvAmt(r[iA])}else v=csvAmt(r[iA]);
    if(!isFinite(v)||!v)continue;if(iT>=0&&/^(d|dare|addebito|uscita|debit|-)$/i.test(String(r[iT]).trim()))v=-Math.abs(v);if(iT>=0&&/^(a|avere|accredito|entrata|credit|\+)$/i.test(String(r[iT]).trim()))v=Math.abs(v);
    let fee=iFee>=0?Math.abs(csvAmt(r[iFee])||0):0;if(cardL&&fee){v=v<0?v-fee:v+fee;fee=0}let desc='';for(const ix of [iPy,iDe,iRf]){if(ix<0)continue;const x=String(r[ix]||'').replace(/\s+/g,' ').trim();if(!x)continue;const dl=desc.toLowerCase(),xl=x.toLowerCase();if(dl.includes(xl))continue;desc=xl.includes(dl)&&dl?x:(desc?desc+' ':'')+x}
    if(iTx>=0){const ty=String(r[iTx]||'').trim();if(/refund|rimbors|storno|reso|transfer|bonific|ricarica|top.?up|withdraw|prelievo|direct debit|addebito diretto|sdd/i.test(ty)&&!desc.toLowerCase().includes(ty.toLowerCase()))desc+=(desc?' · ':'')+ty}
    desc=desc.slice(0,140)||'Movimento';
    items.push({date:data,desc,type:v>0?'in':'out',amount:Math.abs(v),category:iCat>=0?String(r[iCat]||'').trim():''});
    if(fee)items.push({date:data,desc:'Commissione '+desc.slice(0,60),type:'out',amount:fee,category:'Tasse'})}
  const iHo=col(/^titolare$/,/^intestatario$/,/^cardholder$/);const hos=iHo>=0?[...new Set(rows.slice(hi+1).map(r=>String(r[iHo]||'').replace(/\s+/g,' ').trim()).filter(Boolean))]:[];
  const accN=iCo>=0?[...new Set(rows.slice(hi+1).map(r=>String(r[iCo]||'').trim()).filter(Boolean))]:[];
  const hint=issuer||(accN.length===1&&!/^current|^savings$/i.test(accN[0])?accN[0]:'')||fname.replace(/\.(csv|txt|xlsx?)$/i,'').replace(/[_-]+/g,' ').replace(/\b\d[\d ]*\b/g,'').replace(/\b(movimenti|estratto|conto|export|lista|elenco|transazioni|transactions|statement)\b/gi,'').replace(/[<>"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
  const ds=items.map(x=>x.date).sort();
  return{kind:cardL||/carta|card/i.test(hay)?'carta':'csv',issuer,period:ds.length?dLab(ds[0])+' – '+dLab(ds.at(-1)):'',account_hint:cardL&&!issuer?'Carta di credito':hint||'Conto importato',...(hos.length===1&&/^[a-zà-ù' ]{5,60}$/i.test(hos[0])?{holder:hos[0]}:{}),items}}
const mobile=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
async function offer(filename,data,mime){const file=new File([data],filename,{type:mime});
  if(mobile&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return true}catch(e){if(e.name==='AbortError')return false}}
  try{const u=URL.createObjectURL(file);const a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true}catch(e){}
  $('#out').hidden=false;$('#outTxt').value=data;return false}
$('#dlCsv').onclick=()=>{const A=accBy(),q=s=>'"'+String(s??'').replace(/"/g,'""')+'"';const rows=[['data','tipo','descrizione','categoria','conto','conto_destinazione','importo','nota','documento'].join(';'),...[...S.tx].sort((a,b)=>a.data.localeCompare(b.data)).map(t=>[t.data,t.tipo,q(t.descrizione),q(t.categoria),q(A[t.conto]?.nome),q(A[t.contoDest]?.nome),String(t.importo.toFixed(2)).replace('.',','),q(t.nota),q(t.documento)].join(';'))];offer('movimenti.csv','﻿'+rows.join('\n'),'text/csv')};
$('#copy').onclick=()=>navigator.clipboard.writeText($('#outTxt').value).then(()=>toast('Copiato'),()=>toast('Seleziona il testo e copialo a mano'));

/* ---------- base64 ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};

$('#wipe').onclick=()=>{const b=$('#wipe');if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tocca di nuovo per cancellare tutto';setTimeout(()=>{b.dataset.sure='';b.textContent='Cancella tutti i dati'},5000);return}
  const old=S;for(const d of old.doc)idb.del('pdf:'+d.id).catch(()=>{});S={acc:[],tx:[],bud:[],rule:old.rule,doc:[]};mode='local';for(const k of ['acc','tx','bud','doc'])save(k);renderAll();b.dataset.sure='';b.textContent='Cancella tutti i dati';toast('Dati cancellati (le categorie imparate restano, i PDF sono tolti)',()=>{S=old;for(const k of ['acc','tx','bud','doc'])save(k);renderAll()})};

/* ---------- analisi ---------- */
const MERCH_RX=/^(pagamento (pos|tramite pos|con carta|utenze|a favore di)|acquisto (pos|carta)|effetti ritirati \(pagati\)|addebito (diretto|sdd|sepa|rid)( sdd| core| b2c)?|addebito diretto|sdd|rid|vostra disposizione|vs disposizione a favore di|(a )?(vostro|vs\.?|v\/s) favore( di| da)?|rimborso finanziamenti|bonifico( istantaneo| sepa| ordinario| europeo)?( a favore di| tramite internet banking| disposto a favore di| verso| a| per| da)?|accredito (bonifico )?da|giroconto (a|da|verso)|commissioni|pos|carta|op\.?|operazione)\s*/i;
const RIC_GEN=new Set('bonifico bonifici effetti ritirati pagati accredito accrediti vostro vostra nostro dispos permanente addebito addebiti diretto diretta sepa sdd dd core b2b b2c direct debit rid disposizione disp vostra vs ns pagamento pagamenti pag pos carta utenze utenza bollettino bollettini cbill pagopa pago pa a al alla favore di da per verso del della canone canoni fattura fatt bolletta domiciliazione domiciliata autorizzazione incasso mav rav op operazione ore acquisto acquisti online web internet'.split(' '));
const RIC_NOISE=new Set('ita it italy italia ue eu europe europa ab ltd limited inc gmbh bv sa sarl llc plc srl spa snc sas co com net org www genova milano roma torino napoli bologna firenze ge mi rm to na bo fi stockholm amsterdam dublin dublino luxembourg lussemburgo london londra paris parigi berlin gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre gen feb mar apr mag giu lug ago set ott nov dic'.split(' '));
function ricName(d){const raw=String(d||'');if(/rata mutuo|mutuo n|rata del mutuo/i.test(raw))return'Rata mutuo';if(/finanziament|prestito/i.test(raw))return'Rata prestito';if(/commission/i.test(raw))return'Commissioni bancarie';if(/telepass/i.test(raw))return'Telepass';
  let x=raw.toLowerCase().replace(/\b\d{1,2}[\/.\-]\d{1,2}([\/.\-]\d{2,4})?\b/g,' ').replace(/\b\d{1,2}[:.]\d{2}\b/g,' ').replace(/\.(com|it|eu|net|org|co\.uk|io)\b/g,' ').replace(/\b(s\.?p\.?a|s\.?r\.?l|s\.?a\.?s|s\.?n\.?c|b\.?v)\.?(?=\s|$)/g,' ');
  x=x.replace(/\b(rif|riferimento|fatt|fattura|mandato|numero|num|nr|n|id|cro|trn|causale|periodo|scadenza|codice|cod|ordine|contratto|cliente|utente)\b[.:]?.*$/,' ');
  let w=x.split(/[^a-zà-ù]+/).filter(t=>t&&!RIC_NOISE.has(t));while(w.length&&(RIC_GEN.has(w[0])||w[0].length<2))w.shift();
  w=[...new Set(w.filter(t=>!RIC_GEN.has(t)))].slice(0,2);return w.length?w.join(' ').replace(/(^|\s)\S/g,c=>c.toUpperCase()):merch(raw)}
function ricMerch(d){const m=merch(d);const w=m.toLowerCase().split(/\s+/);return m==='Altro'||w.some(t=>RIC_GEN.has(t.replace(/[.:]$/,''))||RIC_NOISE.has(t)||t.replace(/[^a-zà-ù]/g,'').length<2)?ricName(d):m}
function merch(d){let x=String(d||'').replace(/([a-z])(\d)/gi,'$1 $2').replace(/\d{6,}\S*/g,' ').replace(/\b(s\.?p\.?a\.?|s\.?r\.?l\.?|sas|snc|s\.?b\.?|spa|srl)\b.*$/i,'').replace(/[*#:]/g,' ').replace(/\s+/g,' ').trim();for(let i=0;i<4;i++)x=x.replace(MERCH_RX,'').trim();
  if(/rata mutuo|mutuo n|rata del mutuo/i.test(d))return'Rata mutuo';if(/finanziament|prestito/i.test(d))return'Rata prestito';if(/commission/i.test(d))return'Commissioni bancarie';if(/telepass/i.test(d))return'Telepass';
  const w=x.split(' ').filter(t=>t&&!/\d/.test(t)&&!/^(ita?|italy|italia|genova|milano|roma|torino|napoli|ge|mi|rm)$/i.test(t)).slice(0,2).join(' ');return w?w.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()):'Altro'}
let aCat='';const curRef=()=>cur;
let aEnd='';
function getRng(){let r={};try{r=JSON.parse(localStorage.getItem('conti.rng')||'{}')}catch(e){}const ms=[...new Set(S.tx.filter(t=>!internal(t)).map(t=>t.data.slice(0,7)))].sort();const lo=ms[0]||cur,hi=ms.at(-1)||cur;let a=r.a||addM(hi,-2),b=r.b||hi;if(a<lo)a=lo;if(b>hi)b=hi;if(a>b)[a,b]=[b,a];return{a,b}}
function setRng(a,b){try{localStorage.setItem('conti.rng',JSON.stringify({a,b}))}catch(e){}}
function rngMonths(){const{a,b}=getRng(),o=[];for(let m=a;m<=b;m=addM(m,1))o.push(m);return o}
function syncRng(){for(const k of['a','r']){const on=(document.querySelector(`[name=${k}per]:checked`)||{}).value==='c';const box=$('#'+k+'Rng');if(!box)continue;box.hidden=!on;if(on){const{a,b}=getRng();$('#'+k+'From').value=a;$('#'+k+'To').value=b}}}
function aRange(){const ds=S.tx.filter(t=>!internal(t)).map(t=>t.data.slice(0,7)).sort();return ds.length?[ds[0],ds.at(-1)]:[curRef(),curRef()]}
function aMonths(){const [lo,hi]=aRange();let cur=aEnd||curRef();if(cur>hi)cur=hi;if(cur<lo)cur=lo;const v=(document.querySelector('[name=aper]:checked')||{}).value||'m';if(v==='c')return rngMonths();if(v==='m')return[cur];if(v==='all'){const ds=S.tx.filter(t=>t.data>=START_).map(t=>t.data.slice(0,7)).sort();if(!ds.length)return[cur];const o=[];for(let m=ds[0];m<=ds.at(-1);m=addM(m,1))o.push(m);return o}const n=+v,o=[];for(let k=n-1;k>=0;k--){const m=addM(cur,-k);if(m>=lo)o.push(m)}if(!o.length)o.push(cur);return o}
function spendTx(ms,all){const set=new Set(ms);return S.tx.filter(t=>(all||t.data>=START_)&&set.has(t.data.slice(0,7))&&t.tipo==='uscita'&&!internal(t))}
let tipT;const showTip=(e,t)=>{const b=$('#tipBox');if(!b)return;if(!t){b.style.display='none';return}b.textContent=t;b.style.display='block';b.style.whiteSpace='nowrap';b.style.maxWidth=(innerWidth-24)+'px';if(b.scrollWidth>innerWidth-24)b.style.whiteSpace='normal';const w=b.offsetWidth;clearTimeout(tipT);if(e.pointerType&&e.pointerType!=='mouse')tipT=setTimeout(()=>showTip(e,''),2500);b.style.left=Math.min(innerWidth-12-w/2,Math.max(12+w/2,e.clientX))+'px';b.style.top=e.clientY+'px'};
document.addEventListener('pointermove',e=>{const el=e.target.closest?.('[data-tip]');showTip(e,el?el.dataset.tip:'')});
document.addEventListener('pointerdown',e=>{const el=e.target.closest?.('[data-tip]');showTip(e,el?el.dataset.tip:'')});addEventListener('scroll',()=>showTip({},''),{passive:true,capture:true});
function pieSvg(parts,tot,center,sub,sel=aCat){const R=80,r=54,C=95;let a=-Math.PI/2,o='';const gap=parts.length>1?0.012:0;
  const MINF=parts.length>1?0.022:0,vis=parts.filter(p=>p.v>0),raw=vis.map(p=>p.v/tot),big=raw.filter(f=>f>=MINF).reduce((x,y)=>x+y,0),nSm=raw.filter(f=>f<MINF).length,k=big>0?(1-nSm*MINF)/big:1;
  for(const p of vis){const f=p.v/tot,fd=f<MINF?MINF:f*k;const a2=a+fd*2*Math.PI;if(f>=.999){o+=`<circle cx="${C}" cy="${C}" r="${(R+r)/2}" fill="none" stroke="${p.c}" stroke-width="${R-r}" data-tip="${esc(p.n)}: ${fm(p.v)} (100%)"/>`;break}
    const s1=a+gap,s2=a2-gap,L=(s2-s1)>Math.PI?1:0,pt=(rad,an)=>`${(C+rad*Math.cos(an)).toFixed(2)} ${(C+rad*Math.sin(an)).toFixed(2)}`;
    o+=`<path class="${sel===(p.id||p.n)?'on':''}" data-pc="${esc(p.id||p.n)}" data-tip="${esc(p.n)}: ${fm(p.v)} (${Math.round(f*100)}%)" fill="${p.c}" d="M${pt(R,s1)} A${R} ${R} 0 ${L} 1 ${pt(R,s2)} L${pt(r,s2)} A${r} ${r} 0 ${L} 0 ${pt(r,s1)}Z"/>`;a=a2}
  return`<svg class="pie" viewBox="0 0 190 190" role="img" aria-label="Torta delle spese">${o}<text x="95" y="93" text-anchor="middle" class="pc" font-size="17">${esc(center)}</text><text x="95" y="112" text-anchor="middle" class="ps">${esc(sub)}</text></svg>`}
function hbars(list,max,col){return list.map(x=>`<div class="hb" ${x.ids?`data-shop="${esc(x.n)}" role="button" tabindex="0" style="cursor:pointer"`:`data-tip="${esc(x.n)}: ${fm(x.v)}${x.k?` in ${x.k} ${x.k===1?'pagamento':'pagamenti'}`:''}"`}><span>${x.dot?`<i class="dot" style="background:${x.dot}"></i>`:''}${esc(x.n)}${x.k?` <small>· ${x.k}×</small>`:''}</span><span class="v">${fm(x.v)}</span><div class="bar"><i style="width:${Math.max(1.5,x.v/max*100)}%;background:${col||x.dot||'var(--grad)'}"></i></div></div>`).join('')}
function renderAnalysis(){if(!$('#anaBox'))return;const ms=aMonths(),T=spendTx(ms,true),A=accBy();const tot=T.reduce((a,t)=>a+ct(t.importo),0);const nM=ms.length;
  const per=(document.querySelector('[name=aper]:checked')||{}).value||'m';const cap=x=>x[0].toUpperCase()+x.slice(1);$('#aPerLab').textContent=nM===1?cap(mLab(ms[0])):`${cap(MN[+ms[0].slice(5)-1])} ${ms[0].slice(0,4)} – ${MN[+ms.at(-1).slice(5)-1]} ${ms.at(-1).slice(0,4)}`;$('#aPerSub').textContent=per==='m'?'Un mese':per==='c'?`Periodo scelto: ${nM} ${nM===1?'mese':'mesi'}`:per==='all'?`Tutti i dati: ${nM} ${nM===1?'mese':'mesi'}`:(nM<+per?`${nM} ${nM===1?'mese':'mesi'} con dati (prima non ci sono movimenti)`:`${per} mesi`);const [_lo,_hi]=aRange();$('#aPrev').disabled=per==='all'||per==='c'||ms[0]<=_lo;$('#aNext').disabled=per==='all'||per==='c'||ms.at(-1)>=_hi;const _pre=ms[0]+'-01'<START_&&START_!=='0000-00-00';$('#aWarn').hidden=!_pre;if(_pre)$('#aWarn').textContent=`Attenzione: prima di ${mLab(START_.slice(0,7))} non hai importato tutti i conti, quindi questi numeri possono essere incompleti.`;
  const isRf=t=>t.tipo==='entrata'&&t.categoria==='Rimborsi'&&!internal(t);const inc=S.tx.filter(t=>ms.includes(t.data.slice(0,7))&&t.tipo==='entrata'&&!internal(t)&&!isRf(t)).reduce((a,t)=>a+txIn(t),0);
  const rfT=S.tx.filter(t=>ms.includes(t.data.slice(0,7))&&isRf(t)).reduce((a,t)=>a+ct(t.importo),0);
  // mese in corso: alle entrate arrivate si aggiungono quelle previste (come nella Home), altrimenti la percentuale non ha senso
  let incE=0;if(ms.includes(today().slice(0,7))){try{const R=ricAll();incE=monthPlan(R,varAvg(R)).inExp}catch(e){}}const incT=inc+incE;const rfNote=rfT?` Ti sono tornati <b>${fm(rfT)}</b> di rimborsi e resi: la spesa vera è <b>${fm(Math.max(0,tot-rfT))}</b>.`:'';
  const days=nM===1?(ms[0]===today().slice(0,7)?+today().slice(8,10):new Date(+ms[0].slice(0,4),+ms[0].slice(5,7),0).getDate()):nM*30.4;
  const big=T.reduce((m,t)=>!m||ct(t.importo)>ct(m.importo)?t:m,null);
  const mvals=ms.map(m=>[m,spendTx([m],true).reduce((a,t)=>a+ct(t.importo),0)]).filter(x=>x[1]);const mTop=mvals.reduce((a,x)=>!a||x[1]>a[1]?x:a,null);const nMd=Math.max(1,mvals.length);
  $('#aSum').innerHTML=!T.length?'':nM===1?`A ${esc(mLab(ms[0]))} hai speso <b>${fm(tot)}</b> in ${T.length} pagamenti${incT?`, cioè il ${Math.round(Math.max(0,tot-rfT)/incT*100)}% ${incE?'delle entrate previste del mese':'di quello che è entrato'}`:''}.${rfNote}`:`In questi ${nMd} ${nMd===1?'mese':'mesi'} hai speso <b>${fm(tot)}</b>, in media <b>${fm(tot/nMd)}</b> al mese${mTop&&nMd>1?`. Il mese più caro è stato ${esc(mLab(mTop[0]))}`:''}.${rfNote}`;
  const pIn=incT?Math.round(tot/incT*100)+'%'+(incE?'<i class="est" title="Con le entrate previste del mese">stima</i>':''):'<span class="na">nessuna entrata</span>',pLab='Delle entrate';
  $('#aKpi').innerHTML=(nM>1?[['Totale speso',fm(tot)],['Media al mese',fm(tot/nMd)],[pLab,pIn]]:[['Totale speso',fm(tot)],['Al giorno',fm(tot/days)],[pLab,pIn]]).map(([a,b])=>`<div class="kpi"><small>${a}</small><b>${b}</b></div>`).join('');
  if(!T.length){for(const id of ['#aPie','#aShop','#aAcc','#aDow'])$(id).innerHTML='<p class="empty">Nessuna spesa in questo periodo.</p>';$('#aIns').innerHTML='';renderTrend(ms);return}
  // categorie
  const bc={};for(const t of T){const c=t.categoria||'Altro';bc[c]=(bc[c]||0)+ct(t.importo)}let cats=Object.entries(bc).sort((a,b)=>b[1]-a[1]).map(([n,v])=>({n,v,c:colOf(n)}));
  if(aCat&&!bc[aCat])aCat='';const parts=cats;
  const selV=aCat?bc[aCat]:0;
  $('#aPie').innerHTML=`<div class="pie ${aCat?'sel':''}">${pieSvg(parts,tot,aCat?fm(selV):fm(tot),aCat?aCat:'spese totali')}<div class="leg">${cats.map(x=>`<button type="button" data-ac="${esc(x.n)}" class="${aCat===x.n?'on':''}"><i class="dot" style="background:${x.c}"></i><span>${esc(x.n)}</span><span class="v">${fm(x.v)}</span><span class="pct">${Math.round(x.v/tot*100)}%</span></button>`).join('')}</div></div>${aCat?`<button type="button" class="allbtn" data-ac="${esc(aCat)}">Mostra tutte le categorie</button>`:'<p class="note" style="margin:10px 0 0">Tocca una categoria per vedere i suoi negozi e il suo andamento.</p>'}`;
  // negozi
  const TT=aCat?T.filter(t=>(t.categoria||'Altro')===aCat):T;const bm={};for(const t of TT){const k=merch(t.descrizione);(bm[k]||={n:k,v:0,k:0,ids:[],dot:colOf(t.categoria||'Altro')});bm[k].v+=ct(t.importo);bm[k].k++;bm[k].ids.push(t.id)}window._shops=bm;
  const shops=Object.values(bm).sort((a,b)=>b.v-a.v);const top=shops.slice(0,10);
  $('#aShopT').textContent=aCat?`Dove spendi di più in ${aCat}`:'Dove spendi di più';$('#aShop').innerHTML=`<p class="note" style="margin:-4px 0 10px">${aCat?'Solo i negozi di questa categoria. ':''}Tocca una voce per vedere i pagamenti.</p>`+hbars(top,top[0]?.v||1)+(shops.length>10?`<p class="note">Altri ${shops.length-10} posti: ${fm(shops.slice(10).reduce((a,x)=>a+x.v,0))}</p>`:'');
  // conti
  const ba={};for(const t of TT){ba[t.conto]=(ba[t.conto]||0)+ct(t.importo)}const accs=Object.entries(ba).map(([id,v])=>({n:A[id]?.nome||'Senza conto',v})).sort((a,b)=>b.v-a.v);
  $('#aAcc').innerHTML=hbars(accs.map(x=>({...x,n:`${x.n} · ${Math.round(x.v/(aCat?selV:tot)*100)}%`})),accs[0]?.v||1,'var(--c-out)');
  // giorni
  const DN=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'],bd=Array(7).fill(0),kd=Array(7).fill(0);for(const t of TT){const d=(new Date(t.data+'T12:00').getDay()+6)%7;bd[d]+=ct(t.importo);kd[d]++}const mxd=Math.max(1,...bd);
  $('#aDow').innerHTML=`<div class="vb" style="height:110px">${bd.map((v,i)=>`<div data-tip="${DN[i]}: ${fm(v)} in ${kd[i]} pagamenti"><i style="height:${v/mxd*100}%"></i></div>`).join('')}</div><div class="vbl">${DN.map(d=>`<span>${d}</span>`).join('')}</div>`;
  renderTrend(ms);
  // osservazioni
  const ins=[];const c0=cats[0];ins.push(`La voce che pesa di più è <b>${esc(c0.n)}</b>: ${fm(c0.v)}, il ${Math.round(c0.v/tot*100)}% delle spese.`);
  if(cats.length>2){const t3=cats.slice(0,3).reduce((a,x)=>a+x.v,0);ins.push(`Le prime 3 categorie (${cats.slice(0,3).map(x=>esc(x.n)).join(', ')}) fanno il ${Math.round(t3/tot*100)}% del totale.`)}
  if(shops[0])ins.push(`Il posto dove hai speso di più è <b>${esc(shops[0].n)}</b>: ${fm(shops[0].v)} in ${shops[0].k} ${shops[0].k===1?'pagamento':'pagamenti'}.`);
  if(big)ins.push(`La spesa singola più alta è stata ${fm(ct(big.importo))} il ${dLab(big.data)} (${esc(merch(big.descrizione))}).`);
  const small=T.filter(t=>ct(t.importo)<1500);if(small.length>=8){const sv=small.reduce((a,t)=>a+ct(t.importo),0);ins.push(`Le piccole spese sotto i 15 € sono ${small.length} e in totale fanno ${fm(sv)}.`)}
  const prevMs=ms.map(m=>addM(m,-nM)),PT=spendTx(prevMs),pa=new Set(PT.map(t=>t.conto));if(PT.length&&[...new Set(T.map(t=>t.conto))].every(c=>pa.has(c))&&prevMs.every(m=>PT.some(t=>t.data.startsWith(m)))){const pc={};for(const t of PT){const c=t.categoria||'Altro';pc[c]=(pc[c]||0)+ct(t.importo)}const ch=cats.map(x=>({n:x.n,d:x.v-(pc[x.n]||0),p:pc[x.n]||0})).filter(x=>x.p>0).sort((a,b)=>b.d-a.d);
    if(ch[0]&&ch[0].d>0)ins.push(`Rispetto al periodo prima, la categoria cresciuta di più è <b>${esc(ch[0].n)}</b>: +${fm(ch[0].d)}.`);const dn=ch.at(-1);if(dn&&dn.d<0)ins.push(`La più calata è <b>${esc(dn.n)}</b>: ${fm(dn.d)}.`)}
  if(inc){const r=Math.round((inc-tot)/inc*100);ins.push(r>=0?`Hai messo da parte il ${r}% di quello che è entrato.`:`Hai speso ${fm(tot-inc)} più di quello che è entrato.`)}
  $('#aIns').innerHTML=ins.map(x=>`<li>${x}</li>`).join('')}
function renderTrend(ms){const all=ms.length>1?ms:(()=>{const o=[];for(let k=5;k>=0;k--){const m=addM(ms[0],-k);if(m>=aRange()[0])o.push(m)}return o})();const sel=new Set(ms);const vals=all.map(m=>spendTx([m],true).filter(t=>!aCat||(t.categoria||'Altro')===aCat).reduce((a,t)=>a+ct(t.importo),0));const mx=Math.max(1,...vals);const nz=vals.filter(v=>v>0);const avg=nz.length?nz.reduce((a,v)=>a+v,0)/nz.length:0;const iMax=vals.indexOf(Math.max(...vals));
  $('#aTrendT').textContent=aCat?`Andamento di ${aCat}`:'Andamento mese per mese';
  $('#aTrend').innerHTML=`<div class="vb">${avg?`<span class="avg" style="bottom:${avg/mx*100}%"></span>`:''}${all.map((m,i)=>`<div class="${sel.has(m)?'':'dim'}" data-tip="${mLab(m)}: ${fm(vals[i])}">${i===iMax&&vals[i]?`<em>${fm(vals[i]).replace(/,\d\d/,'')}</em>`:''}<i style="height:${vals[i]/mx*100}%"></i></div>`).join('')}</div><div class="vbl">${all.map(m=>`<span>${MN[+m.slice(5,7)-1]}</span>`).join('')}</div><p class="note" style="margin:10px 0 0">${avg?`La linea tratteggiata è la media dei mesi con spese: ${fm(avg)}. `:''}I mesi più chiari sono fuori dal periodo scelto.</p>`}
document.querySelectorAll('[name=aper]').forEach(i=>i.onchange=()=>{syncRng();renderAnalysis()});
function aMove(d){const per=(document.querySelector('[name=aper]:checked')||{}).value||'m';if(per==='all'||per==='c')return;const ms=aMonths(),[lo,hi]=aRange(),n=per==='m'?1:+per;let e=addM(ms.at(-1),d*n);if(e>hi)e=hi;if(d<0&&addM(e,-(n-1))<lo)e=addM(lo,n-1)>hi?hi:addM(lo,n-1);if(e===ms.at(-1))return;aEnd=e;renderAnalysis();window.scrollTo({top:0,behavior:'smooth'})}
$('#aPrev').onclick=()=>aMove(-1);$('#aNext').onclick=()=>aMove(1);
{let sx=0,sy=0;const box=$('#anaBox');box.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});box.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5&&!e.target.closest('svg'))aMove(dx>0?-1:1)},{passive:true})}

$('#aPie').addEventListener('click',e=>{const b=e.target.closest('[data-ac],[data-pc]');if(!b)return;const n=b.dataset.ac||b.dataset.pc;if(n==='Altre categorie')return;aCat=aCat===n?'':n;renderAnalysis()});

/* ---------- esporta Excel ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=t[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}})();
function zip(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const le=(n,b)=>{const a=new Uint8Array(b);for(let i=0;i<b;i++)a[i]=(n>>>(8*i))&255;return a};
  for(const[name,str]of files){const nm=enc.encode(name),data=enc.encode(str),crc=CRC(data);const head=[le(0x04034b50,4),le(20,2),le(0x0800,2),le(0,2),le(0,2),le(0x21,2),le(crc,4),le(data.length,4),le(data.length,4),le(nm.length,2),le(0,2),nm];
    cd.push([le(0x02014b50,4),le(20,2),le(20,2),le(0x0800,2),le(0,2),le(0,2),le(0x21,2),le(crc,4),le(data.length,4),le(data.length,4),le(nm.length,2),le(0,2),le(0,2),le(0,2),le(0,2),le(0,4),le(off,4),nm]);
    for(const h of head){parts.push(h);off+=h.length}parts.push(data);off+=data.length}
  let cdl=0;for(const c of cd)for(const h of c){parts.push(h);cdl+=h.length}parts.push(le(0x06054b50,4),le(0,2),le(0,2),le(cd.length,2),le(cd.length,2),le(cdl,4),le(off,4),le(0,2));
  const tot=parts.reduce((a,p)=>a+p.length,0),out=new Uint8Array(tot);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out}
function xlsx(sheets){const x=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');
  const col=i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26}return s};
  const cell=(v,r,c,st)=>{const ref=col(c)+r;if(v==null||v==='')return'';if(typeof v==='number')return`<c r="${ref}" s="${st||0}"><v>${v}</v></c>`;if(v instanceof Date)return`<c r="${ref}" s="2"><v>${Math.round((v-Date.UTC(1899,11,30))/864e5)}</v></c>`;return`<c r="${ref}" t="inlineStr" s="${st||0}"><is><t xml:space="preserve">${x(v)}</t></is></c>`};
  const ws=sh=>{const cols=sh.w.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('');const rows=[sh.head,...sh.rows].map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>cell(v,ri+1,ci,ri===0?3:(typeof v==='number'?(sh.pct?.includes(ci)?4:1):0))).join('')}</row>`).join('');
    return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${rows}</sheetData>${sh.rows.length?`<autoFilter ref="A1:${col(sh.head.length-1)}${sh.rows.length+1}"/>`:''}</worksheet>`};
  const F=[['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${x(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00 &quot;€&quot;;[Red]-#,##0.00 &quot;€&quot;"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF7B3FF2"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="165" applyNumberFormat="1"/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="9" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,ws(s)])];
  return zip(F)}
function buildWorkbook(){const A=accBy(),P=pairs(),eu=c=>Math.round(c)/100,D=d=>new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10)));
  const tx=[...S.tx].sort((a,b)=>a.data.localeCompare(b.data));
  const mov={name:'Movimenti',w:[12,12,48,16,20,20,14,24,26],head:['Data','Tipo','Descrizione','Categoria','Conto','Verso / da conto','Importo','Nota','Documento'],rows:tx.map(t=>{const p=P[t.id];const other=t.tipo==='giroconto'?A[t.contoDest]?.nome:p?A[p.from===t.conto?p.to:p.from]?.nome:'';const tipo=internal(t)?'Tra i tuoi conti':t.tipo==='entrata'?'Entrata':'Uscita';const doc=t.origine?S.doc.find(d=>d.id===t.origine)?.nome:t.documento;
    return[D(t.data),tipo,t.descrizione,t.categoria,A[t.conto]?.nome||'',other||'',eu(t.tipo==='entrata'?ct(t.importo):-ct(t.importo)),t.nota,doc||'']})};
  const ms=[...new Set(tx.map(t=>t.data.slice(0,7)))].sort();const st=ms.map(monthStats);
  const mesi={name:'Mesi',w:[18,14,14,14,12,22],head:['Mese','Entrate','Uscite','Differenza','% speso','In risparmi e investimenti'],pct:[4],rows:ms.map((m,i)=>{const s=st[i];return[mLab(m),eu(s.inc),eu(s.out),eu(s.inc-s.out),s.inc?Math.round(s.out/s.inc*1000)/1000:'',eu(s.toSave)]})};
  const cats=[...new Set(st.flatMap(s=>Object.keys(s.cat)))].sort((a,b)=>st.reduce((x,s)=>x+(s.cat[b]||0),0)-st.reduce((x,s)=>x+(s.cat[a]||0),0));
  const cat={name:'Categorie',w:[20,...ms.map(()=>14),14],head:['Categoria',...ms.map(mLab),'Totale'],rows:cats.map(c=>[c,...st.map(s=>eu(s.cat[c]||0)),eu(st.reduce((x,s)=>x+(s.cat[c]||0),0))])};
  const b=balances();const conti={name:'Conti',w:[22,20,16,16],head:['Conto','Tipo','Saldo di partenza','Saldo attuale'],rows:S.acc.map(a=>[a.nome,ATYPES[a.tipo]||a.tipo,eu(ct(a.saldoIniziale)),eu(b[a.id]||0)])};
  return xlsx([mov,mesi,cat,conti])}
$('#dlXlsx').onclick=async()=>{if(!S.tx.length)return toast('Non ci sono ancora movimenti da esportare');const data=buildWorkbook();await offer(`Conti ${today()}.xlsx`,data,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')};

function renderStart(){const el=$('#startM');if(!el)return;let man='';try{man=localStorage.getItem('conti.inizio')||''}catch(e){}el.value=START_.slice(0,7)==='0000-00'?'':START_.slice(0,7);
  const n=S.tx.filter(t=>t.data<START_).length;$('#startNote').textContent=(man?'Scelto da te. ':'Scelto in automatico: il primo mese in cui hai importato tutti i conti. ')+(n?`Prima di questa data i mesi si vedono lo stesso, ma sono segnati come parziali e non entrano nelle medie e nei confronti.`:'')}
$('#startM').onchange=e=>{const v=e.target.value;try{if(v)localStorage.setItem('conti.inizio',v+'-01');else localStorage.removeItem('conti.inizio')}catch(_){}renderAll();toast(v?'Punto di partenza: '+mLab(v):'Punto di partenza automatico')};
$('#startAuto').onclick=()=>{try{localStorage.removeItem('conti.inizio')}catch(_){}renderAll();toast('Punto di partenza automatico')};
/* ---------- statistiche entrate/uscite ---------- */
function statSheet(kind){const ms=chartMonths().filter(m=>m<=cur);const st=ms.map(monthStats);const val=s=>kind==='out'?s.out:kind==='in'?s.inc:s.inc-s.out;
  const col=kind==='out'?'var(--c-out)':kind==='in'?'var(--c-in)':'var(--c-save)',name=kind==='out'?'Uscite':kind==='in'?'Entrate':'Messo da parte';
  const i0=ms.indexOf(cur),now=i0>=0?val(st[i0]):0,prevIdx=ms.map((m,i)=>i).filter(i=>i<i0&&(st[i].out||st[i].inc)&&fullMonth(ms[i],cur));const prev=prevIdx.map(i=>val(st[i]));
  const avg=prev.length?prev.reduce((a,b)=>a+b,0)/prev.length:null;const mx=Math.max(1,...ms.map((m,i)=>Math.abs(val(st[i]))));
  const bars=`<div class="vb" style="height:140px">${avg!=null&&avg>0?`<span class="avg" style="bottom:${avg/mx*100}%"></span>`:''}${ms.map((m,i)=>{const v=val(st[i]);return`<div class="${m===cur?'':'dim'}" data-tip="${mLab(m)}: ${fm(v)}"><i style="height:${Math.max(0,v)/mx*100}%;background:${col}"></i></div>`}).join('')}</div><div class="vbl">${ms.map(m=>`<span>${MN[+m.slice(5)-1]}</span>`).join('')}</div>`;
  const rows=[];const pc=(a,b)=>b?`${a>=b?'+':''}${Math.round((a-b)/Math.abs(b)*100)}%`:'';
  if(avg!=null){rows.push(['Media dei mesi precedenti',fm(avg)+` (${prev.length} ${prev.length===1?'mese':'mesi'})`]);rows.push(['Rispetto alla media',`${now-avg>=0?'+':'−'}${fm(Math.abs(now-avg))} · ${pc(now,avg)}`]);
    const all=[...prevIdx,i0].filter(i=>i>=0);const hi=all.reduce((a,i)=>val(st[i])>val(st[a])?i:a,all[0]),lo=all.reduce((a,i)=>val(st[i])<val(st[a])?i:a,all[0]);rows.push(['Mese più alto',`${mLab(ms[hi])}: ${fm(val(st[hi]))}`]);rows.push(['Mese più basso',`${mLab(ms[lo])}: ${fm(val(st[lo]))}`])}
  if(i0>=0&&cur===today().slice(0,7)&&kind==='out'){const d=+today().slice(8,10),dm=new Date(+cur.slice(0,4),+cur.slice(5,7),0).getDate();rows.push(['Al giorno, finora',fm(now/d)]);rows.push(['Proiezione a fine mese',fm(now/d*dm)])}
  else if(kind==='out'){const dm=new Date(+cur.slice(0,4),+cur.slice(5,7),0).getDate();rows.push(['Media al giorno',fm(now/dm)])}
  if(kind==='save'&&i0>=0){const s=st[i0];rows.push(['Percentuale messa da parte',s.inc?Math.round((s.inc-s.out)/s.inc*100)+'%':'—']);if(s.toSave)rows.push(['Spostati su risparmi e investimenti',fm(s.toSave)])}
  let brk='';const cs=i0>=0?st[i0]:{cat:{},icat:{}};const map=kind==='in'?cs.icat:cs.cat;
  if(kind!=='save'){const pm={};for(const i of prevIdx){const m2=kind==='in'?st[i].icat:st[i].cat;for(const c in m2)pm[c]=(pm[c]||0)+m2[c]}
    const cats=[...new Set([...Object.keys(map),...Object.keys(pm)])].sort((a,b)=>(map[b]||0)-(map[a]||0));
    brk=`<h3 style="margin:18px 0 8px">${kind==='in'?'Da dove arrivano':'Per categoria'}</h3><table class="stt"><thead><tr><th>${kind==='in'?'Voce':'Categoria'}</th><th class="n">${esc(MNL[+cur.slice(5)-1])}</th>${prev.length?'<th class="n">Media</th>':''}</tr></thead><tbody>${cats.map(c=>{const a=prev.length?(pm[c]||0)/prev.length:null,v=map[c]||0;return`<tr><td><i class="dot" style="background:${kind==='in'?'var(--c-in)':colOf(c)}"></i>${esc(c)}</td><td class="n">${fm(v)}</td>${a!=null?`<td class="n">${fm(a)}${a?` <small class="${(v-a)*(kind==='out'?1:-1)>0?'up':'dn'}">${pc(v,a)}</small>`:''}</td>`:''}</tr>`}).join('')}</tbody></table>`;
    if(kind==='in'){const T=S.tx.filter(t=>t.tipo==='entrata'&&!internal(t));const sal=T.filter(t=>t.categoria==='Stipendio');if(sal.length){const days=sal.map(t=>+t.data.slice(8,10)).sort((a,b)=>a-b);brk+=`<p class="note" style="margin-top:12px">Lo stipendio arriva di solito intorno al giorno ${days[Math.floor(days.length/2)]} del mese.</p>`}}}
  $('#shBody').innerHTML=`<h2 style="margin:0 0 4px">${name} di ${esc(mLab(cur))}</h2><div class="big" style="color:${kind==='out'?'var(--t-out)':kind==='in'?'var(--t-in)':now<0?'var(--t-neg)':'var(--t-pos)'};margin-bottom:14px">${fm(now)}</div>${i0>=0&&(st[i0].out||st[i0].inc)&&!fullMonth(cur,S.tx.map(t=>t.data.slice(0,7)).sort().at(-1)||cur)?`<p class="note" style="margin:-6px 0 12px">Mese con dati parziali: manca l'estratto di qualche conto.</p>`:''}${bars}${rows.length?`<div class="strows">${rows.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`:''}${avg==null?`<p class="note" style="margin-top:12px">Quando importerai gli estratti dei mesi precedenti qui vedrai media, confronti e mesi migliori e peggiori.</p>`:''}${brk}`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden'}
function shopSheet(n){const x=(window._shops||{})[n];if(!x)return;const A=accBy();const L=x.ids.map(id=>S.tx.find(t=>t.id===id)).filter(Boolean).sort((a,b)=>b.data.localeCompare(a.data));
  $('#shBody').innerHTML=`<h2 style="margin:0 0 4px">${esc(n)}</h2><div class="big" style="color:var(--t-out);margin-bottom:12px">${fm(x.v)}</div><p class="note" style="margin:-6px 0 10px">${L.length} ${L.length===1?'pagamento':'pagamenti'}. Tocca un pagamento per i dettagli.</p>${L.map(t=>`<button type="button" class="acc" data-txs="${esc(t.id)}" style="width:100%;border:0;background:none;text-align:left;border-bottom:1px solid var(--line);border-radius:0;padding:10px 2px"><span><b style="font-weight:600">${esc(dLab(t.data))}</b> · ${esc(A[t.conto]?.nome||'')}<small style="display:block;color:var(--mute);font-size:13px;font-weight:400;white-space:normal">${esc(t.descrizione)}</small></span><span class="n" style="color:var(--t-out)">${fm(ct(t.importo))}</span></button>`).join('')}`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden'}
$('#aShop').addEventListener('click',e=>{const r=e.target.closest('[data-shop]');if(r)shopSheet(r.dataset.shop)});
$('#shBody').addEventListener('click',e=>{const r=e.target.closest('[data-txs]');if(r)txSheet(r.dataset.txs)});
$('#figs').addEventListener('click',e=>{const f=e.target.closest('[data-st]');if(f&&!e.target.closest('a'))statSheet(f.dataset.st)});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('#shClose'))closeSheet()});
/* ---------- tema ---------- */
{let t='auto';try{t=localStorage.getItem('conti.tema')||'auto'}catch(e){}const r=document.querySelector(`[name=tema][value=${t}]`);if(r)r.checked=true;
 const mq=matchMedia('(prefers-color-scheme: dark)');const metaFix=()=>{const th=document.documentElement.dataset.theme;const dark=th?th==='dark':mq.matches;for(const m of document.querySelectorAll('meta[name=theme-color]')){m.content=dark?'#15141d':'#ffffff';m.removeAttribute('media')}};
 {let st='';try{st=localStorage.getItem('conti.stile')||''}catch(e){}const r2=document.querySelector(`[name=stile][value="${st}"]`);if(r2)r2.checked=true;
 document.querySelectorAll('[name=stile]').forEach(i=>i.onchange=()=>{const v=i.value;if(v)document.documentElement.dataset.style=v;else delete document.documentElement.dataset.style;try{v?localStorage.setItem('conti.stile',v):localStorage.removeItem('conti.stile')}catch(e){}drawChart()})}
 document.querySelectorAll('[name=tema]').forEach(i=>i.onchange=()=>{const v=i.value;if(v==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=v;try{localStorage.setItem('conti.tema',v)}catch(e){}metaFix();drawChart()});
 mq.addEventListener?.('change',metaFix);metaFix()}
/* ---------- boot ---------- */
S=makeDemo();cur=addM(cur,-1);renderAll();showView();
try{localStorage.removeItem('conti.apikey')}catch(e){} // la lettura con chiave Anthropic è stata tolta: la chiave non resta sul dispositivo
(async()=>{try{const d=await idb.get('dati');if(d&&Array.isArray(d.acc)){cur=today().slice(0,7);S={acc:d.acc||[],tx:d.tx||[],bud:d.bud||[],rule:d.rule||[],doc:d.doc||[],ric:d.ric||[]};normAll();mode='local'}}catch(e){}
  navigator.storage?.persist?.().catch(()=>{});renderAll();dataLoaded=true;setTimeout(()=>window.syncNow?.(false),800)})();
const APPV='27 dic 2026, 11:30';
async function hardRefresh(){try{const rs=await navigator.serviceWorker?.getRegistrations?.()||[];await Promise.all(rs.map(r=>r.unregister()));const ks=await caches?.keys?.()||[];await Promise.all(ks.map(k=>caches.delete(k)))}catch(e){}location.replace(location.pathname+'?v='+Date.now()+location.hash)}
async function checkVer(){if(location.protocol!=='https:')return;try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(j.v&&j.v!==APPV){const last=+(sessionStorage.getItem('conti.hr')||0);if(Date.now()-last>60000){sessionStorage.setItem('conti.hr',Date.now());toast('Arriva la nuova versione…');setTimeout(hardRefresh,600)}}}catch(e){}}
$('#forceUp').onclick=()=>{toast('Aggiorno l\'app…');setTimeout(hardRefresh,300)};

/* ---------- cartella automatica ---------- */
const AF={get(){try{return JSON.parse(localStorage.getItem('conti.af')||'{}')}catch(e){return{}}},set(o){try{localStorage.setItem('conti.af',JSON.stringify(Object.assign(AF.get(),o)))}catch(e){}},
  seen(){try{return new Set(JSON.parse(localStorage.getItem('conti.afseen')||'[]'))}catch(e){return new Set()}},addSeen(ks){const s=AF.seen();for(const k of ks)s.add(k);try{localStorage.setItem('conti.afseen',JSON.stringify([...s].slice(-3000)))}catch(e){}}};
let afBusy=false,afLast=0,gTok=null;
/* Google Drive spento per ora (19 dic 2026, scelta dell'utente): il codice resta qui. Per rimetterlo: GDRIVE=true e, in index.html, i domini Google nella Content-Security-Policy
   (script-src https://accounts.google.com/gsi/client; style-src https://accounts.google.com/gsi/style; connect-src https://www.googleapis.com https://accounts.google.com https://oauth2.googleapis.com; frame-src https://accounts.google.com). */
const GDRIVE=false;
function afMode(){const m=AF.get().mode||'off';return m==='drive'&&!GDRIVE?'off':m}
const GCID='142705361333-b4e6s6s6rkimgons3u45v8u9k60d6u2e.apps.googleusercontent.com';/* ID client OAuth pubblico dell'app (non è un segreto) */
const GSCOPE='https://www.googleapis.com/auth/drive.readonly';
function gToken(){if(gTok&&gTok.exp>Date.now()+60000)return gTok.t;try{const o=JSON.parse(localStorage.getItem('conti.gtok')||'null');if(o&&o.exp>Date.now()+60000){gTok=o;return o.t}}catch(e){}return''}
function gLogin(){const cid=AF.get().cid||GCID;if(!cid)return Promise.reject(new Error('Manca l\'ID client Google'));return loadScript('https://accounts.google.com/gsi/client').then(()=>new Promise((ok,ko)=>{const c=google.accounts.oauth2.initTokenClient({client_id:cid,scope:GSCOPE,callback:r=>{if(r.error)return ko(new Error(r.error_description||r.error));gTok={t:r.access_token,exp:Date.now()+(+r.expires_in||3600)*1000};try{localStorage.setItem('conti.gtok',JSON.stringify(gTok))}catch(e){}ok(gTok.t)},error_callback:e=>ko(new Error(e.message||e.type||'accesso annullato'))});c.requestAccessToken({prompt:AF.get().gok?'':'consent'})}))}
async function gApi(path,tok,raw){const r=await fetch('https://www.googleapis.com/drive/v3/'+path,{headers:{Authorization:'Bearer '+tok}});if(r.status===401){gTok=null;localStorage.removeItem('conti.gtok');throw new Error('accesso scaduto')}if(!r.ok)throw new Error('Google Drive ha risposto '+r.status);return raw?r.blob():r.json()}
async function gFolders(tok){const q=encodeURIComponent("mimeType='application/vnd.google-apps.folder' and trashed=false");return(await gApi(`files?q=${q}&fields=files(id,name)&pageSize=300&orderBy=name`,tok)).files||[]}
async function afScanDrive(tok){const c=AF.get();const q=encodeURIComponent(`'${c.fid}' in parents and mimeType='application/pdf' and trashed=false`);const fs=(await gApi(`files?q=${q}&fields=files(id,name,size,modifiedTime)&pageSize=1000`,tok)).files||[];const seen=AF.seen();const nw=fs.filter(f=>!seen.has('g:'+f.id+':'+f.modifiedTime));const out=[];
  for(const f of nw){const b=await gApi(`files/${f.id}?alt=media`,tok,true);out.push([new File([b],f.name,{type:'application/pdf'}),'g:'+f.id+':'+f.modifiedTime])}return out}
async function afScanLocal(h){const out=[],seen=AF.seen();const walk=async(d,depth)=>{for await(const [n,e] of d.entries()){if(e.kind==='file'&&/\.pdf$/i.test(n)){const f=await e.getFile();const k='l:'+n+':'+f.size+':'+f.lastModified;if(!seen.has(k))out.push([f,k])}else if(e.kind==='directory'&&depth<2)await walk(e,depth+1)}};await walk(h,0);return out}
async function afRun(user){const c=AF.get(),m=afMode();if(m==='off'||afBusy)return;if(!user&&Date.now()-afLast<60000)return;afBusy=true;afLast=Date.now();let L=[];
  try{if(m==='drive'){if(!c.fid)throw new Error('scegli la cartella in Impostazioni');let t=gToken();if(!t){if(!user){afBanner(true);return}t=await gLogin()}L=await afScanDrive(t)}
    else{const h=await idb.get('pdfdir');if(!h)throw new Error('scegli la cartella in Impostazioni');let ok=await h.queryPermission?.({mode:'read'})==='granted';if(!ok){if(!user){afBanner(true);return}ok=await h.requestPermission({mode:'read'})==='granted'}if(!ok)throw new Error('permesso negato');L=await afScanLocal(h)}
    afBanner(false);AF.set({last:Date.now()});
    if(!L.length){if(user)toast('Cartella controllata: nessun PDF nuovo');renderAF();return}
    toast(`Cartella: importo ${L.length} ${L.length===1?'PDF nuovo':'PDF nuovi'}…`);await handleFiles(L.map(x=>x[0]));AF.addSeen(L.map(x=>x[1]));toast(`Cartella: ${L.length} ${L.length===1?'PDF importato':'PDF importati'}`);renderAF()}
  catch(e){if(user)toast('Cartella: '+e.message);else afBanner(true)}finally{afBusy=false}}
function afBanner(on){const b=$('#afBan');if(!b)return;const c=AF.get();b.hidden=!on||afMode()==='off';if(!b.hidden)b.innerHTML=`<span>📁 Nuovi estratti nella cartella <b>${esc(c.fname||'')}</b>?</span><button type="button" class="pri" id="afGo">Controlla</button>`;const g=$('#afGo');if(g)g.onclick=()=>afRun(true)}
function renderAF(){const box=$('#afBox');if(!box)return;const c=AF.get(),m=afMode();const r=document.querySelector(`[name=afm][value=${m}]`);if(r)r.checked=true;const last=c.last?`Ultimo controllo: ${new Date(c.last).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}.`:'';
  if(m==='off'){box.innerHTML='<p class="note">Spenta: importi i PDF solo con "Importa PDF".</p>';return}
  if(m==='local'){if(!window.showDirectoryPicker){box.innerHTML=`<p class="note">La cartella del PC funziona su computer con Chrome o Edge.${GDRIVE?' Su iPhone usa Google Drive.':''}</p>`;return}
    box.innerHTML=`<p class="note">${c.fname?`Cartella: <b>${esc(c.fname)}</b>. L'app la controlla ogni volta che la apri (anche le sottocartelle). ${last}`:'Scegli la cartella dove salvi gli estratti conto.'}</p><div class="row"><button type="button" class="pri" id="afPick">${c.fname?'Cambia cartella':'Scegli cartella'}</button>${c.fname?'<button type="button" id="afNow">Controlla adesso</button>':''}</div>`;
    $('#afPick').onclick=async()=>{try{const h=await window.showDirectoryPicker({mode:'read',id:'pdf'});await idb.set('pdfdir',h);AF.set({fname:h.name});renderAF();afRun(true)}catch(e){if(e.name!=='AbortError')toast(e.message)}};if($('#afNow'))$('#afNow').onclick=()=>afRun(true);return}
  const hasId=!!(c.cid||GCID);box.innerHTML=`${hasId?'':'<p class="note">L\'accesso a Google Drive non è ancora configurato in questa versione dell\'app.</p>'}
   <div class="row" style="margin-top:4px"><button type="button" class="pri gbtn2" id="afG"${hasId?'':' disabled'}><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2 5-4.4 6.6v5.5h7.1c4.1-3.8 6.5-9.4 6.5-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.1 15.5 46 24 46z"/><path fill="#FBBC05" d="M11.8 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.7H4.5C3 17.1 2 20.4 2 24s1 6.9 2.5 9.9l7.3-5.7z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 6.9 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>${gToken()?'Scegli la cartella':'Accedi con Google'}</button>${c.fid?'<button type="button" id="afNow">Controlla adesso</button>':''}</div>
   <div id="afFold"></div><p class="note" style="margin-top:8px">${c.fid?`Cartella: <b>${esc(c.fname)}</b>. L'app la controlla quando la apri; se l'accesso a Google è scaduto ti chiede un tocco su "Controlla" nella Home. ${last}`:hasId?'Accedi e scegli la cartella dove metti gli estratti. L\'app può solo leggere i file, non modificarli né cancellarli.':''}</p>
   <details class="more" style="margin-top:6px"><summary>Avanzate</summary><label class="full" style="display:block;margin:8px 0">ID client Google${GCID?' (lascia vuoto per usare quello dell\'app)':''}<input id="afCid" value="${esc(c.cid||'')}" placeholder="123….apps.googleusercontent.com" autocomplete="off" style="width:100%"></label>
   <details class="more"><summary>Come ottengo l'ID client</summary><ol class="note" style="padding-left:20px;margin:8px 0">
   <li>Apri <b>console.cloud.google.com</b> con il tuo account Google e crea un progetto, per esempio "Conti".</li>
   <li>Vai in <b>API e servizi → Libreria</b>, cerca <b>Google Drive API</b> e tocca <b>Abilita</b>.</li>
   <li>Vai in <b>Google Auth Platform</b> (schermata di consenso OAuth): tipo <b>Esterno</b>, nome app "Conti", la tua email. In <b>Pubblico → Utenti di test</b> aggiungi la tua email.</li>
   <li>Vai in <b>Client → Crea client</b>: tipo <b>Applicazione web</b>. In <b>Origini JavaScript autorizzate</b> scrivi <b>${esc(location.origin)}</b>. Tocca Crea.</li>
   <li>Copia l'<b>ID client</b> e incollalo qui sopra.</li></ol><p class="note">Al primo accesso Google dirà che l'app non è verificata: è normale per un'app personale, tocca <b>Avanzate → Vai a Conti</b>. L'app chiede solo di leggere i file di Drive, non può modificarli né cancellarli.</p></details></details>`;
  $('#afCid').onchange=e=>{AF.set({cid:e.target.value.trim(),gok:false});gTok=null;localStorage.removeItem('conti.gtok');renderAF()};
  $('#afG').onclick=async()=>{try{const t=gToken()||await gLogin();AF.set({gok:true});const L=await gFolders(t);$('#afFold').innerHTML=L.length?`<label style="display:block;margin-top:10px">Cartella con gli estratti<select id="afSel" style="width:100%"><option value="">Scegli…</option>${L.map(f=>`<option value="${esc(f.id)}"${f.id===c.fid?' selected':''}>${esc(f.name)}</option>`).join('')}</select></label>`:'<p class="note">Nel tuo Drive non ci sono cartelle: creane una e mettici i PDF.</p>';const sel=$('#afSel');if(sel)sel.onchange=()=>{const o=sel.selectedOptions[0];if(!o.value)return;AF.set({fid:o.value,fname:o.textContent});renderAF();afRun(true)}}catch(e){toast('Google Drive: '+e.message)}};
  if($('#afNow'))$('#afNow').onclick=()=>afRun(true)}
if(!GDRIVE){const d=document.querySelector('[name=afm][value=drive]');if(d)d.closest('label').remove();const w=$('#afWrap');if(w&&!window.showDirectoryPicker)w.hidden=true}
document.querySelectorAll('[name=afm]').forEach(i=>i.onchange=()=>{AF.set({mode:i.value});renderAF();afBanner(false);if(i.value!=='off')afRun(false)});
let instEv=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;$('#instBox').hidden=false});window.addEventListener('appinstalled',()=>{$('#instBox').hidden=true;toast('Conti installato: lo trovi nel menu Start')});$('#instBtn').onclick=async()=>{if(!instEv)return;instEv.prompt();await instEv.userChoice.catch(()=>{});instEv=null;$('#instBox').hidden=true};
window.afRun=afRun;window.afScanLocal=afScanLocal;renderAF();setTimeout(()=>afRun(false),2500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')afRun(false)});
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

/* ---------- resoconto dell'anno (dal 18 dic 2026) ----------
   Schede a tutto schermo da sfogliare, sull'anno appena finito. Solo calcoli già usati dall'app:
   entrate e uscite come la Home (monthStats), spese fisse dalle ricorrenze, stipendio dalle buste paga (payStats).
   Compare in Home dal 15 dicembre al 31 gennaio; sempre in Conti → «Resoconti degli anni». */
{
const YR_MIN=3; // mesi con movimenti perché un anno abbia il suo resoconto
const GIORNI=['la domenica','il lunedì','il martedì','il mercoledì','il giovedì','il venerdì','il sabato'];
const yrNow=()=>{const t=today(),m=+t.slice(5,7),d=+t.slice(8,10);return m===12&&d>=15?t.slice(0,4):m===1?String(+t.slice(0,4)-1):''};
function yrMonths(y){const st=START_.slice(0,7),cm=today().slice(0,7),o=[];for(let i=1;i<=12;i++){const m=y+'-'+pad(i);if(m>cm)break;if(m<st)continue;const s=monthStats(m);if(s.inc||s.out)o.push(m)}return o}
function yrYears(){const cy=today().slice(0,4),now=yrNow();return[...new Set(S.tx.map(t=>t.data.slice(0,4)))].filter(y=>(y<cy||y===now)&&yrMonths(y).length>=YR_MIN).sort().reverse()}
const sumBy=(L,f)=>L.reduce((a,x)=>a+(f(x)||0),0);
const pc=(a,b)=>b?Math.round(a/b*100):0;

function yrData(y){const ms=yrMonths(y);if(ms.length<YR_MIN)return null;const st=ms.map(monthStats),set=new Set(ms),cm=today().slice(0,7);
  const inc=sumBy(st,s=>s.inc),out=sumBy(st,s=>s.out),cat={};for(const s of st)for(const c in s.cat)cat[c]=(cat[c]||0)+s.cat[c];
  const T=S.tx.filter(t=>set.has(t.data.slice(0,7))),spend=T.filter(t=>t.tipo==='uscita'&&!internal(t));
  // spese fisse: le ricorrenze riconosciute (o aggiunte a mano), con i loro movimenti dell'anno
  let R=[];try{R=ricAll().filter(it=>it.tipo==='uscita')}catch(e){}
  const fixed=new Set();const fx=R.map(it=>{const I=it.ids instanceof Set?it.ids:new Set(it.ids||[]);const L=spend.filter(t=>I.has(t.id));L.forEach(t=>fixed.add(t.id));return{n:it.name,v:sumBy(L,t=>ct(t.importo)),ab:L.some(t=>t.categoria==='Abbonamenti')}}).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  const ab=fx.filter(x=>x.ab);
  // mesi: il mese in corso non conta per il più caro e il più leggero; se mancano estratti un mese non vale come «leggero»
  const done=ms.filter(m=>m<cm),ref=done.at(-1)||ms.at(-1),full=done.filter(m=>fullMonth(m,ref)),pool=full.length>=2?full:done.length>=2?done:ms;
  const mOut=m=>st[ms.indexOf(m)].out,hi=pool.reduce((a,m)=>mOut(m)>mOut(a)?m:a),lo=pool.reduce((a,m)=>mOut(m)<mOut(a)?m:a),avg=out/ms.length;
  let why='';{const sh=monthStats(hi).cat;let best=0;for(const c in sh){const d=sh[c]-(cat[c]||0)/ms.length;if(d>best){best=d;why=c}}}
  // posti: negozi e locali (niente fisse, bollette, rate, contanti)
  const NOSHOP=new Set(['Rate e prestiti','Bollette','Tasse','Contanti','Abbonamenti','Casa']),sh={};
  for(const t of spend){if(fixed.has(t.id)||NOSHOP.has(t.categoria))continue;const k=merch(t.descrizione);if(!k||k==='Altro')continue;const o=(sh[k]||={n:k,c:0,v:0});o.c++;o.v+=ct(t.importo)}
  const shops=Object.values(sh),often=shops.filter(x=>x.c>=4).sort((a,b)=>b.c-a.c||b.v-a.v)[0]||null,most=shops.filter(x=>x!==often&&x.c>=2).sort((a,b)=>b.v-a.v).slice(0,2);
  // curiosità
  const wd=[0,0,0,0,0,0,0];let wdT=0;for(const t of spend){const v=ct(t.importo);if(fixed.has(t.id)||v>=ONEOFF)continue;wd[new Date(t.data+'T12:00:00').getDay()]+=v;wdT+=v}
  const wi=wd.indexOf(Math.max(...wd));const days=new Set(spend.map(t=>t.data));
  const d0=ms[0]+'-01',lastDay=ms.at(-1)+'-'+pad(new Date(+ms.at(-1).slice(0,4),+ms.at(-1).slice(5,7),0).getDate()),d1=lastDay<today()?lastDay:today();
  let nd=0,zero=0;for(let d=d0;d<=d1;d=isoAdd(d,1)){nd++;if(!days.has(d))zero++}
  const big=spend.reduce((a,t)=>!a||ct(t.importo)>ct(a.importo)?t:a,null);
  const docs=S.doc.filter(x=>{try{return docTx(x).some(t=>t.data.startsWith(y))}catch(e){return false}}).length;
  // stipendio: dalle buste paga se ci sono, altrimenti dagli accrediti riconosciuti come stipendio
  let P=null;try{P=payStats(y)}catch(e){}
  const pay=P&&P.n?{fonte:'bp',netto:ct(P.netto),n:P.n,mesi:P.G.map(x=>({l:x.p.extra?(/quattordic|14/i.test(x.p.extra)?'14ª':'13ª'):MN[+x.p.periodo.slice(5)-1][0].toUpperCase(),nm:x.p.extra?x.p.extra.toLowerCase()+' di '+mesL(x.p.periodo):mesL(x.p.periodo),v:ct(x.p.netto),x:!!x.p.extra})),
      nor:P.G.filter(x=>!x.p.extra).length,base0:ct(P.base0),base1:ct(P.base1),m0:P.m0,m1:P.m1,prem:ct(P.prem),agg:ct(P.agg),tfr:ct(P.tfr),rimb:ct(P.rimb),rimbN:P.rimbN,
      ferieG:P.ferieG,ferie:P.ferie,permG:P.permG,unit:P.unit,oreG:P.oreG||8}
    :(()=>{const v=st.map(s=>s.icat.Stipendio||0),tot=sumBy(v,x=>x);return tot?{fonte:'mov',netto:tot,n:v.filter(Boolean).length,nor:v.filter(Boolean).length,mesi:ms.map((m,i)=>({l:MN[+m.slice(5)-1][0].toUpperCase(),nm:mesL(m),v:v[i]}))}:null})();
  let trips=null;try{const L=tripList().map(x=>tripStat(x)).filter(s=>s.first.startsWith(y));if(L.length)trips={n:L.length,R:sumBy(L,s=>s.R)}}catch(e){}
  return{y,ms,full:ms.length===12,inc,out,saved:inc-out,cat:Object.entries(cat).sort((a,b)=>b[1]-a[1]),avg,mesi:ms.map(m=>({m,v:mOut(m),cur:m>=cm})),hi,lo,why,
    fx:{tot:sumBy(fx,x=>x.v),n:fx.length,voci:fx.slice(0,3),ab:{n:ab.length,tot:sumBy(ab,x=>x.v)}},often,most,
    cur:{wd:wdT?{g:GIORNI[wi],p:pc(wd[wi],wdT)}:null,zero,nd,big,mov:T.length,docs},pay,trips}}

/* ---------- schede ---------- */
const E=c=>fm(c).replace(/,00(?=\s*€)/,'');const EU=c=>fm(Math.round(c/100)*100).replace(/,00(?=\s*€)/,'');
const N=(c,suf=' €',dec=0)=>`<span class="yn" data-v="${dec?c:Math.round(c/100)}" data-s="${suf}" data-d="${dec}"></span>`;
const mesL=m=>MNL[+m.slice(5)-1].toLowerCase();
const BGS=[
 [['o',-30,-10,90,'vi'],['o',60,70,80,'or']],[['o',55,-15,85,'mg'],['a',-70,84,110,'vi']],[['o',-20,60,70,'or'],['o',70,-10,60,'vi']],
 [['a',62,-22,110,'or'],['o',-30,75,70,'mg']],[['o',40,80,90,'vi'],['o',-40,-20,60,'or']],[['o',-25,-25,110,'mg'],['a',55,78,90,'vi']],
 [['o',65,10,75,'or'],['o',-35,85,75,'vi']],[['o',-40,-30,80,'mg'],['o',60,75,70,'or']],[['o',50,-25,95,'vi'],['o',-30,70,60,'mg']],
 [['o',-30,20,80,'or'],['a',60,76,100,'vi']],[['o',60,-20,80,'mg'],['o',-40,75,85,'vi']],[['o',-30,-10,90,'or'],['o',55,65,95,'vi']]];
const COLV={or:'#ff8a1f',mg:'#e83ad6',vi:'#7b3ff2'};
const bg=i=>'<div class="ybg" aria-hidden="true">'+BGS[i%BGS.length].map(([t,x,y,s,c])=>t==='o'
  ?`<div class="yorb" style="left:${x}%;top:${y}%;width:${s*6}px;height:${s*6}px;background:radial-gradient(circle,${COLV[c]}b3,transparent 68%)"></div>`
  :`<svg class="yarc" style="left:${x}%;top:${y}%;width:${s*5}px;height:${s*5}px" viewBox="0 0 1024 1024"><path d="M720 330 A 270 270 0 1 0 720 694" stroke="${COLV[c]}" stroke-width="60" fill="none" stroke-linecap="round"/></svg>`).join('')+'</div>';
const LOGO='<svg class="ylogo" viewBox="0 0 1024 1024" aria-hidden="true"><path d="M720 330 A 270 270 0 1 0 720 694" fill="none" stroke="url(#yrg)" stroke-width="120" stroke-linecap="round"/><circle cx="760" cy="512" r="58" fill="currentColor"/></svg>';

function yrCards(D){let k=0;const A=()=>`ya" style="--i:${k++}`;const C=[];const add=f=>C.push(()=>{k=0;return f()});
  const per=D.full?'':`Da ${mesL(D.ms[0])} a ${mesL(D.ms.at(-1))}: prima mancano gli estratti conto. `;
  add(()=>`<div class="ygrow"></div>${LOGO.replace('class="ylogo"',`class="ylogo ${A()}"`)}
    <div class="ykick ${A()}">Il resoconto dell'anno</div><h1 class="ybig ygt ${A()}">Il tuo ${D.y}<span class="yu">.</span></h1>
    <p class="ysub ${A()}">${per}Stipendio, spese, quanto hai messo da parte e qualche curiosità, in ${'§'} schede.</p><div class="ygrow"></div>
    <p class="yfoot ${A()}">Tocca a destra per andare avanti, a sinistra per tornare. Tieni premuto per fermare.</p>`);
  const P=D.pay;
  if(P){const avg=P.netto/Math.max(1,P.nor);const mx=P.mesi.reduce((a,x)=>x.v>a.v?x:a,P.mesi[0]);
    add(()=>`<div class="ykick ${A()}">Stipendio</div><h2 class="${A()}">Quest'anno ti sono arrivati</h2>
      <div class="ybig ygt ${A()}">${N(P.netto)}</div>
      <p class="ysub ${A()}">netti${P.fonte==='bp'?` da <b>${P.n} ${P.n===1?'busta paga':'buste paga'}</b>`:''}, in media <b>${EU(avg)}</b> al mese${P.netto<=D.inc?`: il <b>${pc(P.netto,D.inc)}%</b> di tutte le entrate`:''}.</p><div class="ygrow"></div>
      ${P.mesi.length>=2?`<div class="ycols ${A()}">${P.mesi.map(x=>`<div><i data-h="${x.v}" class="${x.x?'mg':''}"></i><span>${esc(x.l)}</span></div>`).join('')}</div>
      <p class="yfoot ${A()}">${P.mesi.some(x=>x.x)?'In magenta le mensilità in più. ':''}Il mese più ricco: <b>${esc(mx.nm)}</b>, ${EU(mx.v)}.</p>`:''}`);
    if(P.fonte==='bp'&&(P.base0&&P.base1&&P.m0!==P.m1||P.tfr||P.prem)){const up=P.base1-P.base0;
      add(()=>`<div class="ykick ${A()}">Busta paga</div>${P.base0&&P.base1&&P.m0!==P.m1?`<h2 class="${A()}">${up>0?'Il tuo stipendio è cresciuto':up<0?'Il tuo stipendio è sceso':'Il tuo stipendio è rimasto uguale'}</h2>
        ${up?`<div class="ybig ${up>0?'ypos':'yneg'} ${A()}">${up>0?'+':'−'}${N(Math.abs(up)/P.base0*100*100,'%',1)}</div>`:''}
        <p class="ysub ${A()}">Lo stipendio base (lordo) è passato da <b>${E(P.base0)}</b> a ${mesL(P.m0)} a <b>${E(P.base1)}</b> a ${mesL(P.m1)}${up?`: <b>${up>0?'+':'−'}${E(Math.abs(up))}</b> al mese`:''}.</p><div class="ygrow"></div>
        <div class="yduo"><div class="${A()}"><div class="ylab"><span>A ${mesL(P.m0)}</span><b>${E(P.base0)}</b></div><div class="yt"><div class="yf" style="background:color-mix(in srgb,var(--ink) 18%,transparent)" data-w="${P.base0/Math.max(P.base0,P.base1)*100}"></div></div></div>
          <div class="${A()}"><div class="ylab"><span>A ${mesL(P.m1)}</span><b>${E(P.base1)}</b></div><div class="yt"><div class="yf" style="background:var(--g-in)" data-w="${P.base1/Math.max(P.base0,P.base1)*100}"></div></div></div></div>`
        :`<h2 class="${A()}">La tua busta paga</h2><div class="ygrow"></div>`}
        <div class="ytiles">${P.prem+P.agg?`<div class="ytile ${A()}"><div class="yk">Premi e mensilità in più</div><div class="yv">${N(P.prem+P.agg)}</div><div class="ys">${pc(P.prem+P.agg,P.netto)}% del netto</div></div>`:''}
          ${P.tfr?`<div class="ytile ${A()}"><div class="yk">TFR maturato</div><div class="yv">${N(P.tfr)}</div><div class="ys">lo ricevi quando lasci il lavoro</div></div>`:''}</div>`)}
    if(P.fonte==='bp'&&P.ferieG!=null){const gg=v=>P.unit==='ore'?Math.round(v/(P.oreG||8)):Math.round(v),g=gg(P.ferieG),tot=g+gg(P.ferie||0);
      add(()=>`<div class="ykick ${A()}">Tempo per te</div><h2 class="${A()}">Ti sei preso</h2>
        <div class="ybig ygt ${A()}">${N(g*100,'')}<span class="yu" style="font-size:.42em"> ${g===1?'giorno':'giorni'}</span></div>
        <p class="ysub ${A()}">di ferie${P.unit==='ore'?` (${Math.round(P.ferieG)} ore)`:''}${tot>g?`, su <b>${tot}</b> (<b>${pc(g,tot)}%</b>)`:''}${P.permG?`, più <b>${Math.round(P.permG)} ${P.unit}</b>${P.unit==='ore'?' '+payGG(P.permG,P.oreG):''} di permessi`:''}.</p>
        ${tot&&tot<=42?`<div class="ydays ${A()}">${Array.from({length:tot},(_,i)=>`<i class="${i<g?'on':''}" style="background-position:${tot>1?i/(tot-1)*100:0}% 0"></i>`).join('')}</div>
        <div class="yleg ${A()}"><span><i style="background:var(--grad)"></i>Godute</span><span><i style="background:var(--field)"></i>Ancora da godere</span></div>`:''}<div class="ygrow"></div>
        ${P.rimb||D.trips?`<div class="ytile ${A()}"><div class="yk">Rimborsi spese</div><div class="yv">${N(P.rimb||D.trips.R)}</div><div class="ys">${D.trips?`${D.trips.n} ${D.trips.n===1?'trasferta':'trasferte'}, che non hanno contato tra le tue spese`:`in ${P.rimbN} ${P.rimbN===1?'mese':'mesi'}`}</div></div>`:''}`)}}
  add(()=>`<div class="ykick ${A()}">Entrate e uscite</div><h2 class="${A()}">Quanto è entrato, quanto è uscito</h2><div class="ygrow"></div>
    <div class="yduo"><div class="${A()}"><div class="ylab"><span>Entrate</span><b class="yl">${N(D.inc)}</b></div><div class="yt yt2"><div class="yf" style="background:var(--g-in)" data-w="${D.inc>=D.out?100:pc(D.inc,D.out)}"></div></div></div>
      <div class="${A()}"><div class="ylab"><span>Uscite</span><b class="yl">${N(D.out)}</b></div><div class="yt yt2"><div class="yf" style="background:var(--g-out)" data-w="${D.out>=D.inc?100:pc(D.out,D.inc)}"></div></div></div></div>
    <p class="ysub ${A()}">${D.inc?`Hai speso il <b>${pc(D.out,D.inc)}%</b> di quello che è entrato, `:''}in media <b>${EU(D.avg)}</b> al mese.</p><div class="ygrow"></div>`);
  add(()=>{const p=D.inc?pc(D.saved,D.inc):0,pos=D.saved>=0;return`<div class="ykick ${A()}">Messo da parte</div><h2 class="${A()}">${pos?'Alla fine dell\'anno ti restano':'Quest\'anno hai speso più di quanto è entrato'}</h2>
    <div class="ybig ${pos?'ypos':'yneg'} ${A()}">${pos?'+':'−'}${N(Math.abs(D.saved))}</div><div class="ygrow"></div>
    ${pos&&D.inc?`<div class="yring ${A()}"><svg viewBox="0 0 220 220"><circle class="yrt" cx="110" cy="110" r="92"/><circle class="yrf" cx="110" cy="110" r="92" data-p="${Math.max(0,Math.min(100,p))}"/></svg><div class="yrc"><div><b>${N(p*100,'%')}</b><small>delle entrate</small></div></div></div><div class="ygrow"></div>`:''}
    <p class="ysub ${A()}">In media <b>${pos?'+':'−'}${EU(Math.abs(D.saved)/D.ms.length)}</b> al mese.${pos&&D.avg?` Messi in fila, valgono <b>${(D.saved/D.avg).toLocaleString('it-IT',{maximumFractionDigits:1})} mesi</b> delle tue spese.`:''}</p>`});
  if(D.cat.length)add(()=>{const T=D.cat.slice(0,5),top=T[0][1];return`<div class="ykick ${A()}">Categorie</div><h2 class="${A()}">Dove sono andati i tuoi soldi</h2><div class="ygrow"></div>
    <div class="yrows">${T.map(([c,v],i)=>`<div class="yrow ${A()}"><span class="yl"><span class="yrank">${i+1}</span>${esc(c)}</span><span class="yr">${EU(v)}<small>${pc(v,D.out)}%</small></span><div class="ytr"><div class="yfi" data-w="${v/top*100}"></div></div></div>`).join('')}</div><div class="ygrow"></div>
    ${D.cat.length>5?`<p class="yfoot ${A()}">Le prime cinque categorie fanno il <b>${pc(sumBy(T,x=>x[1]),D.out)}%</b> delle uscite.</p>`:''}`});
  if(D.often||D.most.length)add(()=>{const o=D.often,L=D.most,m0=L[0]?.v||1;return`<div class="ykick ${A()}">I tuoi posti</div>
    ${o?`<h2 class="${A()}">Il posto dove sei andato più spesso</h2><div class="ybig ygt ${A()}">${N(o.c*100,'')}<span class="yu" style="font-size:.4em"> volte</span></div>
      <p class="ysub ${A()}">da <b>${esc(o.n)}</b>, per <b>${E(o.v)}</b> in tutto: <b>${E(Math.round(o.v/o.c))}</b> a volta.</p>`:`<h2 class="${A()}">Dove hai speso di più</h2>`}<div class="ygrow"></div>
    ${L.length?`<div class="yrows">${L.map(x=>`<div class="yrow ${A()}"><span class="yl">${esc(x.n)}</span><span class="yr">${EU(x.v)}<small>${x.c} volte · ${pc(x.v,D.out)}%</small></span><div class="ytr"><div class="yfi yin" data-w="${x.v/m0*100}"></div></div></div>`).join('')}</div>
      <p class="yfoot ${A()}">Dove hai speso di più, senza contare le spese fisse.</p>`:''}`});
  if(D.mesi.filter(x=>!x.cur).length>=2)add(()=>{const hv=monthStats(D.hi).out,lv=monthStats(D.lo).out;return`<div class="ykick ${A()}">Mese per mese</div><h2 class="${A()}">Il mese più caro è stato ${mesL(D.hi)}</h2>
    <div class="ybig yneg ${A()}">${N(hv)}</div><p class="ysub ${A()}"><b>+${pc(hv-D.avg,D.avg)}%</b> rispetto a un mese medio${D.why?`, soprattutto per <b>${esc(D.why)}</b>`:''}.</p><div class="ygrow"></div>
    <div class="ycols ${A()}">${D.mesi.map(x=>`<div><i data-h="${x.v}" class="${x.m===D.hi?'hi':x.m===D.lo?'lo':''}${x.cur?' cur':''}"></i><span>${MN[+x.m.slice(5)-1][0].toUpperCase()}</span></div>`).join('')}</div>
    ${D.lo!==D.hi?`<div class="ytile ${A()}"><div class="yk">Il mese più leggero</div><div class="yv ypos">${MNL[+D.lo.slice(5)-1].replace(/^./,c=>c.toUpperCase())}, ${EU(lv)}</div><div class="ys">${pc(D.avg-lv,D.avg)}% sotto la media${D.mesi.some(x=>x.cur)?' · il mese in corso non conta':''}</div></div>`:''}`});
  if(D.fx.n)add(()=>{const F=D.fx,p=pc(F.tot,D.out);return`<div class="ykick ${A()}">Spese fisse</div><h2 class="${A()}">Le spese che tornano sempre</h2>
    <div class="ybig ygt ${A()}">${N(F.tot)}</div><p class="ysub ${A()}">in <b>${F.n} ${F.n===1?'spesa ricorrente':'spese ricorrenti'}</b>, il <b>${p}%</b> delle uscite dell'anno.</p>
    <div class="ysplit ${A()}"><div style="background:var(--g-out)" data-w="${p}"></div><div style="background:var(--g-in);opacity:.55" data-w="${100-p}"></div></div>
    <div class="yleg ${A()}"><span><i style="background:var(--g-out)"></i>Fisse ${p}%</span><span><i style="background:var(--g-in);opacity:.55"></i>Tutto il resto ${100-p}%</span></div><div class="ygrow"></div>
    <div class="yrows">${F.voci.map(x=>`<div class="yrow ${A()}"><span class="yl">${esc(x.n)}</span><span class="yr">${EU(x.v)}<small>${pc(x.v,F.tot)}% delle fisse</small></span></div>`).join('')}</div>
    ${F.ab.n?`<div class="ytile ${A()}"><div class="yk">Abbonamenti</div><div class="yv">${N(F.ab.tot)}</div><div class="ys">${F.ab.n} ${F.ab.n===1?'abbonamento':'abbonamenti'}, in media ${E(Math.round(F.ab.tot/D.ms.length))} al mese</div></div>`:''}`});
  add(()=>{const c=D.cur,L=[];if(c.wd&&c.wd.p)L.push(['G',`Il giorno in cui spendi di più è <b>${c.wd.g}</b>: il <b>${c.wd.p}%</b> delle spese di tutti i giorni.`]);
    if(c.nd)L.push(['0',`Hai passato <b>${c.zero} ${c.zero===1?'giorno':'giorni'}</b> senza spendere nulla, il <b>${pc(c.zero,c.nd)}%</b> dei giorni.`]);
    if(c.big)L.push(['↑',`La spesa più grande: <b>${E(ct(c.big.importo))}</b> il ${+c.big.data.slice(8)} ${mesL(c.big.data.slice(0,7))}, in ${esc(c.big.categoria||'Altro')} (${pc(ct(c.big.importo),D.out)}% delle uscite).`]);
    L.push(['#',`<b>${c.mov.toLocaleString('it-IT')} movimenti</b>${c.docs?` letti da <b>${c.docs} ${c.docs===1?'documento':'documenti'}</b>`:''}, messi in ordine dall'app.`]);
    return`<div class="ykick ${A()}">Curiosità</div><h2 class="${A()}">Qualche cosa che forse non sapevi</h2><div class="ygrow"></div>
    <div class="yrows" style="gap:20px">${L.map(([i,t])=>`<div class="yfact ${A()}"><div class="yic">${i}</div><p>${t}</p></div>`).join('')}</div><div class="ygrow"></div>`});
  add(()=>{const pos=D.saved>=0,P=D.pay;const T=[P?['Stipendi netti',E(P.netto),'']:null,['Messo da parte',(pos?'+':'−')+EU(Math.abs(D.saved)),D.inc?pc(D.saved,D.inc)+'% delle entrate':'',pos?'ypos':'yneg'],['Entrate',EU(D.inc),''],['Uscite',EU(D.out),D.inc?pc(D.out,D.inc)+'% delle entrate':''],
      D.cat[0]?['Prima categoria',esc(D.cat[0][0]),pc(D.cat[0][1],D.out)+'% delle uscite']:null,P&&P.ferieG!=null?['Ferie',`${P.unit==='ore'?Math.round(P.ferieG/(P.oreG||8)):Math.round(P.ferieG)} giorni`,'']:D.fx.n?['Spese fisse',EU(D.fx.tot),pc(D.fx.tot,D.out)+'% delle uscite']:null].filter(Boolean).slice(0,6);
    return`<div class="ykick ${A()}">Il tuo ${D.y} in breve</div><h2 class="${A()}">Un anno in ${T.length===6?'sei':T.length===5?'cinque':'quattro'} numeri</h2>
    <div class="ytiles">${T.map(([k,v,s,c])=>`<div class="ytile ${A()}"><div class="yk">${k}</div><div class="yv ${c||''}">${v}</div>${s?`<div class="ys">${s}</div>`:''}</div>`).join('')}</div><div class="ygrow"></div>
    <div class="yshare ${A()}"><button type="button" class="ybtn" data-yr="again">Rivedi</button><button type="button" class="ybtn pri" data-yr="save">Salva immagine</button></div>`});
  const H=C.map(f=>f());H[0]=H[0].replace('§',H.length-1);return{H,T:null}}

/* ---------- immagine da condividere (riepilogo) ---------- */
async function yrImage(D){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');try{await document.fonts.ready}catch(e){}
  g.fillStyle='#15141d';g.fillRect(0,0,W,H);const orb=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col+'99');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
  orb(120,140,520,'#7b3ff2');orb(980,1220,560,'#ff8a1f');orb(1000,260,380,'#e83ad6');
  const gr=g.createLinearGradient(80,0,W-80,0);gr.addColorStop(0,'#ff8a1f');gr.addColorStop(.55,'#e83ad6');gr.addColorStop(1,'#7b3ff2');
  g.save();g.translate(80,96);g.scale(.11,.11);g.lineWidth=120;g.lineCap='round';g.strokeStyle=gr;g.beginPath();g.arc(512,512,270,-Math.PI*.29,Math.PI*.29,true);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(760,512,58,0,7);g.fill();g.restore();
  g.fillStyle='#a7a5be';g.font='600 34px Poppins, sans-serif';g.fillText('Conti',210,170);
  g.fillStyle=gr;g.font='700 112px Poppins, sans-serif';g.fillText('Il mio '+D.y,80,330);
  const pos=D.saved>=0,T=[D.pay?['Stipendi netti',E(D.pay.netto)]:['Entrate',EU(D.inc)],['Messo da parte',(pos?'+':'−')+EU(Math.abs(D.saved)),pos?'#3fd39c':'#ff5f73'],['Uscite',EU(D.out)],[D.inc?'Risparmiato':'Mesi',D.inc?pc(D.saved,D.inc)+'%':String(D.ms.length)],
    D.cat[0]?['Prima categoria',D.cat[0][0]]:null,D.fx.n?['Spese fisse',pc(D.fx.tot,D.out)+'% delle uscite']:null].filter(Boolean).slice(0,6);
  T.forEach(([k,v,col],i)=>{const x=80+(i%2)*470,y=420+Math.floor(i/2)*270;g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.roundRect?g.roundRect(x,y,450,240,36):g.rect(x,y,450,240);g.fill();
    g.fillStyle='#a7a5be';g.font='500 32px Inter, sans-serif';g.fillText(k,x+36,y+70);g.fillStyle=col||'#f4f2fb';let f=64;g.font=`700 ${f}px Poppins, sans-serif`;while(g.measureText(v).width>390&&f>30){f-=4;g.font=`700 ${f}px Poppins, sans-serif`}g.fillText(v,x+36,y+160)});
  g.fillStyle='#a7a5be';g.font='400 28px Inter, sans-serif';g.fillText('Il resoconto dell\'anno, fatto con Conti',80,H-80);
  return new Promise(ok=>c.toBlob(ok,'image/png'))}

/* ---------- motore delle schede ---------- */
const RM=matchMedia('(prefers-reduced-motion: reduce)');const DUR=8000;let Y=null;
const digits=s=>s.replace(/\d/g,d=>`<span class="yd">${d}</span>`);
const fmtN=(v,d)=>v.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d}); // come fm: niente punto nelle cifre da quattro
function yrOpen(y){const D=yrData(y);if(!D){toast('Servono almeno '+YR_MIN+' mesi di movimenti per il resoconto');return}
  yrClose(true);const {H}=yrCards(D);
  const el=document.createElement('div');el.id='yr';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Il tuo '+D.y);
  el.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="yrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset=".55" stop-color="#e83ad6"/><stop offset="1" stop-color="#7b3ff2"/></linearGradient></defs></svg>
    <div class="ydeck"><div class="ybars">${H.map(()=>'<i><b></b></i>').join('')}</div>
    <div class="yyear"><svg viewBox="0 0 1024 1024" aria-hidden="true"><path d="M720 330 A 270 270 0 1 0 720 694" fill="none" stroke="url(#yrg)" stroke-width="120" stroke-linecap="round"/><circle cx="760" cy="512" r="58" fill="currentColor"/></svg>Il tuo ${D.y}</div>
    <div class="ytop"><button type="button" class="yib" data-yr="pause" aria-label="Pausa">❚❚</button><button type="button" class="yib ycl" data-yr="close">Chiudi</button></div>
    ${H.map((h,i)=>`<section class="ycard${i===H.length-1?' ylast':''}">${bg(i)}${h}</section>`).join('')}
    <div class="ytap"><div data-yr="prev"></div><div data-yr="next"></div></div></div>`;
  document.body.appendChild(el);document.documentElement.classList.add('yr-open');
  Y={el,D,cards:[...el.querySelectorAll('.ycard')],bars:[...el.querySelectorAll('.ybars i b')],cur:-1,t0:0,paused:false,pauseAt:0,raf:0};
  // tocchi: sinistra indietro, destra avanti, tenendo premuto si ferma
  let ht=0,held=false;
  el.addEventListener('pointerdown',e=>{const z=e.target.closest('[data-yr=prev],[data-yr=next]');if(!z)return;held=false;clearTimeout(ht);ht=setTimeout(()=>{held=true;yrPause(true)},280)});
  el.addEventListener('pointerup',e=>{clearTimeout(ht);const z=e.target.closest('[data-yr]');if(held){held=false;yrPause(false);return}if(!z)return;const a=z.dataset.yr;
    if(a==='next')yrGo(Y.cur+1);else if(a==='prev')yrGo(Y.cur-1);else if(a==='close')yrClose();else if(a==='pause')yrPause(!Y.paused);else if(a==='again')yrGo(0);else if(a==='save')yrSave()});
  el.addEventListener('pointercancel',()=>{clearTimeout(ht);if(held){held=false;yrPause(false)}});
  yrGo(0);const tick=now=>{if(!Y)return;if(!Y.paused&&Y.cur>=0){const p=Math.min(1,(now-Y.t0)/DUR);Y.bars[Y.cur].style.width=p*100+'%';if(p>=1&&Y.cur<Y.cards.length-1)yrGo(Y.cur+1)}Y.raf=requestAnimationFrame(tick)};Y.raf=requestAnimationFrame(tick);
}
function yrClose(quiet){if(!Y)return;cancelAnimationFrame(Y.raf);Y.el.remove();Y=null;document.documentElement.classList.remove('yr-open')}
function yrPause(v){if(!Y||v===Y.paused)return;Y.paused=v;if(v)Y.pauseAt=performance.now();else Y.t0+=performance.now()-Y.pauseAt;const b=Y.el.querySelector('[data-yr=pause]');b.textContent=v?'▶':'❚❚';b.setAttribute('aria-label',v?'Riprendi':'Pausa')}
function yrReset(c){c.querySelectorAll('.yn').forEach(e=>{const v=+e.dataset.v,d=+e.dataset.d;e.innerHTML=digits(fmtN((RM.matches?v:v*.6)/(d?100:1),d))+e.dataset.s});
  if(RM.matches)return;c.querySelectorAll('.yfi,.yf,.ysplit div').forEach(e=>e.style.width=0);c.querySelectorAll('.ycols i').forEach(e=>e.style.height=0);c.querySelectorAll('.ydays i').forEach(e=>e.classList.remove('show'));
  c.querySelectorAll('.yrf').forEach(e=>{const L=2*Math.PI*92;e.style.strokeDasharray=L;e.style.strokeDashoffset=L})}
function yrPlay(c){const run=()=>{if(!Y||!c.classList.contains('on'))return;
    c.querySelectorAll('.yn').forEach(el=>{const v=+el.dataset.v,d=+el.dataset.d,s=el.dataset.s,dv=d?100:1;if(RM.matches){el.innerHTML=digits(fmtN(v/dv,d))+s;return}
      const from=v*.6,st=performance.now(),T=1500;const step=now=>{const p=Math.min(1,(now-st)/T),e=1-Math.pow(1-p,3);el.innerHTML=digits(fmtN((from+(v-from)*e)/dv,d))+s;if(p<1&&el.isConnected&&c.classList.contains('on'))requestAnimationFrame(step)};requestAnimationFrame(step)});
    c.querySelectorAll('.yfi,.yf,.ysplit div').forEach(e=>e.style.width=e.dataset.w+'%');
    c.querySelectorAll('.ycols').forEach(g=>{const is=[...g.querySelectorAll('i')],m=Math.max(1,...is.map(i=>+i.dataset.h));is.forEach((i,j)=>setTimeout(()=>i.style.height=Math.max(2,+i.dataset.h/m*100)+'%',RM.matches?0:j*40))});
    c.querySelectorAll('.ydays i').forEach((e,j)=>setTimeout(()=>e.classList.add('show'),RM.matches?0:300+j*45));
    c.querySelectorAll('.yrf').forEach(e=>{const L=2*Math.PI*92;e.style.strokeDasharray=L;e.style.strokeDashoffset=L*(1-e.dataset.p/100)})};
  RM.matches?run():setTimeout(run,450)}
function yrGo(i){if(!Y)return;if(i<0)i=0;if(i>=Y.cards.length)return;const C=Y.cards;if(Y.cur>=0)C[Y.cur].classList.remove('on');Y.cur=i;yrReset(C[i]);void C[i].offsetWidth;C[i].classList.add('on');yrPlay(C[i]);
  Y.bars.forEach((b,j)=>b.style.width=j<i?'100%':'0');Y.t0=performance.now();if(Y.paused)Y.pauseAt=Y.t0}
async function yrSave(){if(!Y)return;const D=Y.D;const b=await yrImage(D);if(!b)return;const name=`conti-${D.y}.png`,f=new File([b],name,{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Il mio '+D.y});return}}catch(e){if(e&&e.name==='AbortError')return}
  const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
document.addEventListener('keydown',e=>{if(!Y)return;if(e.key==='Escape')yrClose();else if(e.key==='ArrowRight')yrGo(Y.cur+1);else if(e.key==='ArrowLeft')yrGo(Y.cur-1)});

/* ---------- dove si apre ---------- */
function renderYear(){const ban=$('#yrBan'),box=$('#yrBox');let Ls=[];try{Ls=S.tx.length?yrYears():[]}catch(e){console.warn(e)}const now=yrNow();
  if(ban){const on=!!now&&Ls.includes(now);ban.hidden=!on;if(on){ban.innerHTML=`<svg class="ylogo" viewBox="0 0 1024 1024" aria-hidden="true"><defs><linearGradient id="yrgb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset=".55" stop-color="#e83ad6"/><stop offset="1" stop-color="#7b3ff2"/></linearGradient></defs><path d="M720 330 A 270 270 0 1 0 720 694" fill="none" stroke="url(#yrgb)" stroke-width="120" stroke-linecap="round"/><circle cx="760" cy="512" r="58" fill="currentColor"/></svg><div><b>Il tuo ${now} è pronto</b><small>Stipendio, spese e risparmi, scheda dopo scheda</small></div><span class="ygo">Guarda</span>`;ban.onclick=()=>yrOpen(now)}}
  if(box){box.hidden=!Ls.length;$('#yrList').innerHTML=Ls.map(y=>{const ms=yrMonths(y);return`<div class="rc" data-yr-open="${y}" role="button" tabindex="0" style="cursor:pointer"><div><b>Il tuo ${y}</b><small>${ms.length===12?'Tutto l\'anno':`Da ${mesL(ms[0])} a ${mesL(ms.at(-1))}`}${y===today().slice(0,4)?' · fino a oggi':''}</small></div><span class="ra">Guarda ›</span></div>`}).join('');
    box.onclick=e=>{const r=e.target.closest('[data-yr-open]');if(r)yrOpen(r.dataset.yrOpen)};box.onkeydown=e=>{const r=e.target.closest('[data-yr-open]');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();yrOpen(r.dataset.yrOpen)}}}}
window.renderYear=renderYear;window.yrOpen=yrOpen;window.yrData=yrData;
try{renderYear()}catch(e){console.warn(e)}
}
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
/* Animazioni del 18 dic (dal video): lavorano sul DOM già disegnato, senza toccare i calcoli. Spente con "riduci movimento". */
{
const R=document.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)');
const on=()=>!RM.matches;

/* 1. Cambio pagina: la pagina attuale svanisce in fretta, poi entra la nuova (in CSS). Niente istantanee della pagina:
   su iPhone le View Transitions sfocate pesano troppo e fanno perdere fotogrammi. */
let leaving=0;
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||!on()||e.defaultPrevented)return;
  const v=a.getAttribute('href').slice(1);if(!VIEWS.includes(v)||location.hash==='#'+v)return;
  const cur=document.querySelector('.view:not([hidden])');if(!cur)return;
  e.preventDefault();clearTimeout(leaving);
  history.pushState(null,'','#'+v);for(const t of document.querySelectorAll('.tabs a'))t.classList.toggle('on',t===a);vaPill();
  cur.classList.add('va-leave');
  leaving=setTimeout(()=>{cur.classList.remove('va-leave');mark();showView();vaEnter()},150);
},true);
window.addEventListener('hashchange',()=>{vaPill();vaEnter()});

/* 2. Capsula del menu: scivola come una goccia, il bordo davanti parte prima e quello dietro lo segue */
const tabs=document.querySelector('.tabs');let P=null,G=null;
function vaPill(now){
  if(!tabs)return;
  if(!on()){P?.remove();P=null;G=null;tabs.classList.remove('va-has');return}
  const a=tabs.querySelector('a.on');if(!a){P&&(P.style.opacity=0);return}
  const fresh=!P;if(fresh){P=document.createElement('i');P.className='va-pill';tabs.prepend(P)}
  // copia l'aspetto della voce scelta nello stile attuale, poi lo toglie alla voce
  a.style.transition=a.style.animation='none';tabs.classList.remove('va-has');
  const tipo=R.dataset.style==='tipo',cs=getComputedStyle(a,tipo?'::before':null),ra=a.getBoundingClientRect(),rt=tabs.getBoundingClientRect();
  let x=ra.left-rt.left-tabs.clientLeft,y=ra.top-rt.top-tabs.clientTop,w,h;
  if(tipo){x+=parseFloat(cs.left)+(parseFloat(cs.marginLeft)||0);y+=parseFloat(cs.top)+(parseFloat(cs.marginTop)||0);w=parseFloat(cs.width);h=parseFloat(cs.height)}
  else{w=ra.width;h=ra.height}
  Object.assign(P.style,{background:cs.backgroundColor==='rgba(0, 0, 0, 0)'?cs.backgroundImage:cs.backgroundColor,boxShadow:cs.boxShadow,borderRadius:cs.borderRadius,opacity:1});
  a.style.transition=a.style.animation='';tabs.classList.add('va-has');
  const to={x,y,w,h};
  if(!fresh&&!now&&G&&(G.x!==x||G.y!==y)&&P.animate){
    const f=G,hz=Math.abs(x-f.x)>=Math.abs(y-f.y),k=hz?['x','w']:['y','h'],p0=f[k[0]],e0=p0+f[k[1]],p1=to[k[0]],e1=p1+to[k[1]],fw=p1>p0;
    const lead=.72,trail=.28,mp=p0+(p1-p0)*(fw?trail:lead),me=e0+(e1-e0)*(fw?lead:trail);
    const fr=(px,py,pw,ph)=>({transform:`translate(${px}px,${py}px)`,width:pw+'px',height:ph+'px'});
    const mid=hz?fr(mp,f.y+(y-f.y)/2,me-mp,f.h+(h-f.h)/2):fr(f.x+(x-f.x)/2,mp,f.w+(w-f.w)/2,me-mp);
    P.getAnimations().forEach(an=>an.cancel());
    P.animate([fr(f.x,f.y,f.w,f.h),{...mid,offset:.45},fr(x,y,w,h)],{duration:480,easing:'cubic-bezier(.4,0,.2,1)'});
  }
  Object.assign(P.style,{transform:`translate(${x}px,${y}px)`,width:w+'px',height:h+'px'});G=to;
}
addEventListener('resize',()=>vaPill(true));
new MutationObserver(()=>vaPill(true)).observe(R,{attributes:true,attributeFilter:['data-style','data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>vaPill(true));
RM.addEventListener?.('change',()=>vaPill(true));

/* 3-6. Quando la pagina entra o cambia mese: grafico, anelli, liste, cifre */
const ease=t=>1-Math.pow(1-t,3);
const NUM=/^([+−-]?\s?)([\d.]+)(,\d+)?(\s?(?:€|%))$/;
function vaCountUp(el){
  if(el.dataset.vaShown===el.textContent||el.children.length)return; // già contata, in corsa o con altro dentro
  const txt=el.textContent.trim(),m=NUM.exec(txt);if(!m)return;
  const grp=m[2].includes('.'),end=parseInt(m[2].replace(/\./g,''),10),cents=m[3]||'';
  if(!(end>=10))return;
  // salgono solo gli euro interi, da poco sotto il valore e con lo stesso numero di cifre; i centesimi restano fermi.
  // Ogni cifra sta in una casella larga quanto la cifra finale: il numero non cambia larghezza mentre sale.
  const f=new Intl.NumberFormat('it-IT',{maximumFractionDigits:0,useGrouping:grp?'always':false}),fin=f.format(end);
  const from=Math.max(Math.floor(end*.6),10**(String(end).length-1)),D=1500,t0=performance.now()+140;
  el.classList.add('va-num');
  el.innerHTML=esc(m[1])+[...fin].map(c=>/\d/.test(c)?`<span class="vd">${c}</span>`:esc(c)).join('')+esc(cents+m[4]);
  const ds=[...el.querySelectorAll('.vd')];ds.forEach(d=>d.style.width=d.getBoundingClientRect().width+'px');
  const show=v=>{const dg=String(v).padStart(ds.length,'0');ds.forEach((d,i)=>{if(d.textContent!==dg[i])d.textContent=dg[i]})};
  show(from);el.dataset.vaShown=el.textContent;
  const step=t=>{if(!el.isConnected)return;const k=Math.max(0,Math.min(1,(t-t0)/D));if(k<1){show(Math.round(from+(end-from)*ease(k)));el.dataset.vaShown=el.textContent;requestAnimationFrame(step)}else{el.textContent=txt;el.dataset.vaShown=txt}};
  requestAnimationFrame(step);
}
function vaRing(svg){
  const c=svg.querySelectorAll('circle')[1];if(!c||c._va)return;c._va=1;
  const [len,C]=c.getAttribute('stroke-dasharray').split(' ').map(Number);const t0=performance.now()+120,D=1400;
  const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/D));c.setAttribute('stroke-dasharray',`${len*ease(k)} ${C}`);if(k<1)requestAnimationFrame(step)};
  c.setAttribute('stroke-dasharray',`0 ${C}`);requestAnimationFrame(step);
}
function vaChart(){
  const ps=[...document.querySelectorAll('#chart path[data-tip]')];if(!ps.length)return;
  const xs=[...new Set(ps.map(p=>Math.round(parseFloat(p.getAttribute('d').slice(1)))))].sort((a,b)=>a-b);
  ps.forEach(p=>{const i=xs.indexOf(Math.round(parseFloat(p.getAttribute('d').slice(1))));p.style.setProperty('--va-d',(i*0.045).toFixed(3)+'s')});
  document.querySelector('#chart')?.style.setProperty('--va-t',(.5+xs.length*.045).toFixed(2)+'s');
}
const CAS='.leg>button,.hb,.sw,ul.ins>li,.vbl>span,.rrow,tbody>tr';
function vaCascade(root){
  let i=0;for(const el of root.querySelectorAll(CAS)){if(el.closest('[hidden]')||el._vaC)continue;el._vaC=1;
    if(i<18){el.style.setProperty('--va-d',(i*0.035).toFixed(3)+'s');el.classList.add('va-cas')}i++}
}
const BIG='.tile b,.kpi b,.rhero .big,.pbig';
function vaEnter(root){
  if(!on())return;root=root||document.querySelector('.view:not([hidden])');if(!root)return;
  vaChart();root.querySelectorAll('svg.ring').forEach(vaRing);vaCascade(root);root.querySelectorAll(BIG).forEach(vaCountUp);
}
/* app.js ridisegna con innerHTML: guardo cosa arriva di nuovo, ma solo subito dopo un cambio di pagina o di mese
   (non mentre si scrive in una ricerca o si tocca un filtro) */
let q=0,tIn=performance.now();function mark(){tIn=performance.now()}
window.addEventListener('hashchange',mark);
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"],#mPrev,#mNext,#chart [data-m]'))mark()},true);
new MutationObserver(ms=>{if(!on()||performance.now()-tIn>900)return;
  if(ms.every(m=>m.target.closest?.('.va-num')))return;
  if(!q)q=requestAnimationFrame(()=>{q=0;vaEnter()});
}).observe(document.querySelector('main'),{childList:true,subtree:true});
window.addEventListener('load',()=>{vaPill(true);vaEnter()});setTimeout(()=>{vaPill(true);vaEnter()},300);
}
}
