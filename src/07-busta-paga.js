/* ---------- busta paga: lettura e riassunto ---------- */
// Legge il cedolino dal testo del PDF (righe con posizione). Regole generali: colonne «Trattenute» e «Competenze», righe dei totali e del netto.
// Tarato su Zucchetti; per gli altri programmi paghe vale la stessa idea (intestazioni delle colonne e parole dei totali).
const PAY_NUM=/^-?\d{1,3}(?:\.\d{3})*,\d{2,5}$|^-?\d+,\d{2,5}$/;
const payN=s=>{const m=String(s).replace(/[€\s]/g,'').match(/^(-?)([\d.]+),(\d+)$/);return m?Math.round(+(m[1]+m[2].replace(/\./g,'')+'.'+m[3])*100)/100:NaN};
const payTxt=s=>String(s).replace(/\b([A-Z]{2,})s(?=[A-Z]{2,})/g,'$1 ').replace(/\b([A-Z]{2,})s(?=[A-Z]{2,})/g,'$1 ');
const isPay=text=>{const t=payTxt(text).toLowerCase();return /netto (del mese|a pagare|in busta|da pagare|busta)|netto mese/.test(t)&&/trattenute/.test(t)&&/competenze/.test(t)&&/(irpef|inps|contribut)/.test(t)};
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
    if(hT&&hC){colT=hT;colC=hC;colB=r.find(i=>/^importo base$|^base$|^imponibile$/i.test(i.s))||null;inV=true;continue}
    const nums=r.filter(i=>PAY_NUM.test(i.s.replace(/€/,'').trim()));
    const next=()=>{for(let j=k+1;j<R.length&&j<k+3;j++){const q=R[j];if(!q)break;const n=q.filter(i=>PAY_NUM.test(i.s.replace(/€/,'').trim()));if(n.length)return payN(n.at(-1).s)}return NaN};
    // totali e netto (anche fuori dalla tabella)
    if(/totale competenze/.test(line)){const v=nums.length?payN(nums.at(-1).s):NaN;if(isFinite(v))out.totC=v}
    if(/totale trattenute/.test(line)){const v=nums.length?payN(nums.at(-1).s):NaN;if(isFinite(v))out.totT=v}
    if(/arrotondamento/.test(line)&&!/arrotond\. /.test(line)){const it=r.find(i=>/arrotondamento/i.test(i.s));const n=nums.filter(i=>i.x>it.x);if(n.length)out.arr=payN(n.at(-1).s)}
    if(/netto (del mese|a pagare|in busta|da pagare)|netto mese/.test(line)){const it=r.find(i=>/netto/i.test(i.s));const n=nums.filter(i=>i.x>it.x);const v=n.length?payN(n.at(-1).s):next();if(isFinite(v))out.netto=v}
    if(/totale competenze|progressivi|conguaglio|^ratei/.test(line))inV=false;
    // ratei: «Ferie  residuo  spettante  goduto  saldo  ORE» (il saldo è l'ultimo numero prima dell'unità)
    if(r[0]&&/^(ferie|perm|rol|ex ?fest|p\.a\.r)/i.test(r[0].s)&&nums.length>=2){const u=r.find(i=>/^(ore|gg|giorni)$/i.test(i.s)),stop=u||r.find(i=>/arrotond/i.test(i.s));const n=nums.filter(i=>!stop||i.x<stop.x);
      if(n.length){const v=payN(n.at(-1).s),k=/^ferie/i.test(r[0].s)?'ferie':'perm';if(out[k]==null)out[k]=v;if(u)out.unit=/^ore$/i.test(u.s)?'ore':'giorni'}}
    if(!inV||!colT||!nums.length)continue;
    // riga di una voce: codice facoltativo, descrizione, numeri; l'ultimo numero sta nella colonna Trattenute o Competenze
    const words=r.filter(i=>!PAY_NUM.test(i.s)&&!/^[*()€%]$/.test(i.s));
    let cod='';const w0=words[0];if(w0&&/^[A-Z0-9]{4,7}$/.test(w0.s)&&/\d/.test(w0.s)){cod=w0.s;words.shift()}
    const desc=words.filter(i=>i.x<(colB?colB.x-6:colT.x-60)).map(i=>i.s).filter(s=>!/^(MP|GG|ORE|C\/Ditta)$/i.test(s)).join(' ').replace(/\s+/g,' ').trim();if(!desc)continue;
    const last=nums.at(-1),re=last.x+(last.w||0),v=payN(last.s);if(!isFinite(v)||!/,\d\d$/.test(last.s))continue;
    const ccT=colT.x+(colT.w||0),ccC=colC.x+(colC.w||0),fig=r.some(i=>i.s==='(');
    const it={cod,desc,v};
    if(fig){out.fig.push(it);continue}
    if(re<colT.x-6){const d=low(desc);if(/imponibile irpef/.test(d))out.info.imponibile=v;else if(/irpef lorda/.test(d))out.info.irpefLorda=v;else if(/detrazion/.test(d))out.info.detr=(out.info.detr||0)+v;else if(/quota t\.?f\.?r/.test(d))out.info.tfr=v;continue}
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
  ['tras','Trasferte',/trasfert|ore viaggio|diaria|missione/],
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
  for(const t of tratt.filter(x=>/recupero anticip|assenz\w* (mensil\w* )?retribuit/i.test(x.desc))){const i=comp.findIndex(c=>!c.gone&&Math.abs(c.v-t.v)<0.01&&!/anticipo/i.test(c.desc));if(i>=0){comp[i].gone=true;t.gone=true}}
  const C=comp.filter(x=>!x.gone),Tr=tratt.filter(x=>!x.gone);
  const grp=(L,G,def)=>{const o=new Map();for(const x of L){const d=x.desc.toLowerCase();const g=G.find(([,,re])=>re.test(d))||[def[0],def[1]];if(!o.has(g[0]))o.set(g[0],{k:g[0],l:g[1],v:0,it:[]});const e=o.get(g[0]);e.v=Math.round((e.v+x.v)*100)/100;e.it.push(x)}return[...o.values()].sort((a,b)=>b.v-a.v)};
  // la quota dipendente dei buoni pasto e piccoli recuperi vanno in «Altre trattenute»
  const gc=grp(C,PAY_GRP,['altro','Altre voci']),gt=grp(Tr,PAY_TGRP,['altro','Altre trattenute']);
  const lordo=Math.round(C.reduce((a,x)=>a+x.v,0)*100)/100,tr=Math.round(Tr.reduce((a,x)=>a+x.v,0)*100)/100;
  const rimb=(gc.find(g=>g.k==='rimb')||{v:0}).v,fis=(gc.find(g=>g.k==='fis')||{v:0}).v;
  return{gc,gt,lordo,tr,rimb,fis,tax:Math.round(gt.filter(g=>g.k!=='altro').reduce((a,g)=>a+g.v,0)*100)/100}}
// Le buste paga stanno in S.ric come {k:'pay:<AAAA-MM>[-agg]',v:'pay',r:{…}} (solo cifre e voci, niente codice fiscale né IBAN) e si sincronizzano.
const payAll=()=>(S.ric||[]).filter(x=>x.v==='pay'&&x.r&&x.k.startsWith('pay:')).map(x=>({...x.r,k:x.k})).sort((a,b)=>(a.periodo+(a.extra?'z':'')).localeCompare(b.periodo+(b.extra?'z':'')));
function payStore(p){const k='pay:'+p.periodo+(p.extra?'-agg':'');const r={periodo:p.periodo,data:p.data||'',extra:p.extra||'',netto:p.netto,totC:p.totC??null,totT:p.totT??null,arr:p.arr||0,ok:!!p.ok,comp:p.comp,tratt:p.tratt,ferie:p.ferie??null,perm:p.perm??null,unit:p.unit||'',info:p.info||{},letta:today()};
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
function paySheet(k){const all=payAll(),i=all.findIndex(x=>x.k===k),p=all[i];if(!p)return;const prev=all.slice(0,i).reverse().find(x=>!x.extra&&!p.extra&&x.periodo<p.periodo)||null;const g=payGroups(p),gp=prev?payGroups(prev):null;
  const sal=paySalary(p),trip=sal&&sal.tr?tripList().find(x=>x.id===sal.tr):null;const lordoP=v=>g.lordo?Math.round(v/g.lordo*100)+'%':'';
  const grpRows=(G,tr)=>G.map(x=>`<div class="rc"><div><b>${esc(x.l)}</b><small>${esc(x.it.map(i=>i.desc.replace(/\s+MP$/,'')).join(', '))}${payHow[tr&&(x.k==='ass'||x.k==='altro')?x.k+'T':x.k]?' · '+esc(payHow[tr&&(x.k==='ass'||x.k==='altro')?x.k+'T':x.k]):''}</small></div><span class="ra">${tr?'−':''}${fm(ct(x.v))}${tr?`<small>${lordoP(x.v)} del lordo</small>`:''}</span></div>`).join('');
  const h=n=>Math.round(n||0),gg=n=>p.unit==='ore'?` (circa ${Math.round((n||0)/8)} giorni)`:'';
  const extra=[p.ferie!=null?['Ferie che ti restano',`${h(p.ferie)} ${p.unit||'ore'}${gg(p.ferie)}`]:null,p.perm!=null?['Permessi che ti restano',`${h(p.perm)} ${p.unit||'ore'}${gg(p.perm)}`]:null,p.info&&p.info.tfr?['TFR messo da parte questo mese',fm(ct(p.info.tfr))]:null,sal?['Arrivato sul conto',dLab(sal.data)+(trip?` · rimborso abbinato a «${trip.nome}»`:'')]:null].filter(Boolean);
  $('#shBody').innerHTML=`<p class="note" style="margin:0 0 4px">Busta paga · ${esc(payLab(p))}</p><div class="big" style="color:var(--t-in);margin-bottom:6px">${fm(ct(p.netto))}</div>
    <p class="chk ${p.ok?'ok':'ko'}" style="margin:0 0 12px">${p.ok?'✓ I conti tornano: competenze meno trattenute fanno il netto':'⚠ Non riesco a far tornare i totali: controlla le cifre sul PDF'}</p>
    <div class="payx">${payText(p,g,prev,gp).map(s=>`<p>${s}</p>`).join('')}</div>
    <h4 class="payh">Da dove viene <span>${fm(ct(g.lordo))}</span></h4><div class="payl">${grpRows(g.gc,false)}</div>
    <h4 class="payh">Dove va <span>−${fm(ct(g.tr))}</span></h4><div class="payl">${grpRows(g.gt,true)}</div>
    ${extra.length?`<div class="strows" style="margin-top:12px">${extra.map(([a,b])=>`<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>`:''}
    <div class="row" style="margin-top:16px"><button class="ghost" data-paydel="${esc(k)}" style="color:var(--warn)">Togli questa busta paga</button></div>`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden'}
$('#shBody').addEventListener('click',e=>{const b=e.target.closest('[data-paydel]');if(!b)return;const k=b.dataset.paydel;const old=(S.ric||[]).find(x=>x.k===k);S.ric=(S.ric||[]).filter(x=>x.k!==k);closeSheet();persist();renderAll();toast('Busta paga tolta',()=>{if(old){S.ric.push(old);persist();renderAll()}})});
async function payImport(job,pr){const p=payParse(pr.rows,pr.text);if(!p.periodo||p.netto==null)throw new Error('Sembra una busta paga, ma non trovo il mese o il netto. Mandami il PDF e lo sistemo.');
  if(mode==='demo')needFolder();const k=payStore(p);try{reconcile()}catch(e){console.warn(e)}persist();job.done={pay:k};job.bytes=null;job.status='';renderImports();renderAll();if(job.single)paySheet(k)}
function renderPay(){const el=$('#payBox');if(!el)return;const L=payAll();el.hidden=!L.length;if(!L.length)return;
  $('#paySum').textContent=`${L.length} ${L.length===1?'mese':'mesi'} · ultimo ${mLab(L.at(-1).periodo)}`;
  $('#payList').innerHTML=L.slice().reverse().map(p=>{const g=payGroups(p);return`<div class="rc" data-pay="${esc(p.k)}" role="button" tabindex="0" style="cursor:pointer"><div><b>${esc(payLab(p))}</b><small>Lordo ${fm(ct(g.lordo))} · trattenute ${fm(ct(g.tr))}${g.rimb?` · rimborsi ${fm(ct(g.rimb))}`:''}</small></div><span class="ra">${fm(ct(p.netto))}<small>netto</small></span></div>`}).join('');
  el.onclick=e=>{const r=e.target.closest('[data-pay]');if(r)paySheet(r.dataset.pay)}}
function payImpCard(j){const p=payAll().find(x=>x.k===j.done.pay);if(!p)return'';const g=payGroups(p);
  return`<div class="imp done" data-j="${j.id}"><div class="dh"><span class="ok">✓</span><div style="min-width:0"><b>Busta paga · ${esc(payLab(p))}</b><small>${esc(j.name)}</small></div></div>
   <p class="meta" style="margin:8px 0 4px">Netto ${fm(ct(p.netto))} · lordo ${fm(ct(g.lordo))} · trattenute ${fm(ct(g.tr))}${g.rimb?` · rimborsi spese ${fm(ct(g.rimb))}`:''}</p>${p.ok?'<p class="chk ok">✓ Competenze meno trattenute fanno il netto</p>':'<p class="chk ko">⚠ I totali non tornano: controlla il PDF</p>'}
   <div class="row" style="margin-top:8px"><button class="ghost" data-pay="${esc(p.k)}">Vedi il riassunto</button></div></div>`}
