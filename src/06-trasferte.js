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
