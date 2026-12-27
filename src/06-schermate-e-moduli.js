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

