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
