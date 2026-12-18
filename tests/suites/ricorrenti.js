// Movimenti ricorrenti: periodicità vere, scadenze ancorate (fine mese), stato pagato/da pagare e totali del mese.
module.exports=async t=>{const p=await t.page();await p.goto(t.url);await p.waitForTimeout(1000);
  // 1) scadenze calcolate da una ricorrenza nota
  const occ=await p.evaluate(()=>{const E=T_.ev;const it=(u,n,a0,day)=>({per:{u,n},a0,day,last:a0,txs:[]});const r=(x,a,b)=>E('ricOcc')(x,a,b).map(o=>o.d);
    return{bim:r(it('m',2,'2026-01-15',15),'2026-01-01','2026-07-01'),tri:r(it('m',3,'2026-01-15',15),'2026-01-01','2027-01-01'),men31:r(it('m',1,'2027-01-31',31),'2027-01-01','2027-05-01'),
      bis:r(it('m',1,'2028-01-31',31),'2028-02-01','2028-03-01'),ann:r(it('m',12,'2026-03-10',10),'2026-01-01','2028-12-31'),sett:r({per:{u:'w',n:1},last:'2026-11-26',txs:[]},'2026-12-01','2027-01-01'),
      feb:r(it('m',2,'2026-01-15',15),'2026-02-01','2026-03-01')}});
  t.eq(occ.bim,['2026-01-15','2026-03-15','2026-05-15'],'bimestrale dal 15 gennaio: gennaio, marzo, maggio');
  t.eq(occ.feb,[],'bimestrale: a febbraio nessuna scadenza');
  t.eq(occ.tri,['2026-01-15','2026-04-15','2026-07-15','2026-10-15'],'trimestrale dal 15 gennaio: gennaio, aprile, luglio, ottobre');
  t.eq(occ.men31,['2027-01-31','2027-02-28','2027-03-31','2027-04-30'],'mensile dal 31 gennaio: 28 febbraio, poi di nuovo 31 marzo');
  t.eq(occ.bis,['2028-02-29'],'anno bisestile: 29 febbraio');
  t.eq(occ.ann,['2026-03-10','2027-03-10','2028-03-10'],'annuale: solo a marzo, ogni anno');
  t.eq(occ.sett,['2026-12-03','2026-12-10','2026-12-17','2026-12-24','2026-12-31'],'settimanale: ogni 7 giorni, anche a cavallo del mese');
  // 2) riconoscimento dallo storico (dati inventati)
  const R=await p.evaluate(()=>{const {S}=T_.g();const E=T_.ev;let i=0;S.acc.length=0;S.acc.push({id:'A',nome:'Banca Uno',tipo:'conto'});S.doc.length=0;S.rule.length=0;S.ric&&(S.ric.length=0);S.tx.length=0;
    const tx=(data,tipo,imp,desc)=>S.tx.push({id:'r'+(++i),data,tipo,importo:imp,descrizione:desc,categoria:E('guessCat')(desc,tipo),conto:'A'});
    // un movimento qualsiasi ogni mese: l'estratto di quel mese c'è
    for(let m=1;m<=12;m++){const mm=String(m).padStart(2,'0');tx(`2026-${mm}-02`,'uscita',30+m,'Pagamento POS Supermercato Centro');tx(`2026-${mm}-27`,'entrata',1800,'Accredito stipendio ACME SRL');tx(`2026-${mm}-05`,'uscita',12.99,'Netflix.com')}
    for(const m of ['01','03','05','07','09','11'])tx(`2026-${m}-18`,'uscita',[66,71,58,62,69,74][+m>>1],'Addebito SDD Enel Energia bolletta');
    for(const m of ['01','04','07','10'])tx(`2026-${m}-10`,'uscita',180,'Bonifico condominio Via Verdi rata trimestrale');
    for(let d=new Date('2026-09-04');d<new Date('2026-12-01');d.setDate(d.getDate()+7))tx(d.toISOString().slice(0,10),'uscita',40,'Bonifico a Neri Paola pulizie');
    E('normAll')();return E('ricDetect')().map(it=>({n:it.name,p:it.per.u+it.per.n,a:it.a0,day:it.day,sure:it.sure,vari:it.vari}))});
  const per=n=>(R.find(x=>x.n.toLowerCase().includes(n))||{}).p;
  t.eq(per('stipendio'),'m1','stipendio: mensile');t.eq(per('netflix'),'m1','Netflix: mensile');t.eq(per('enel'),'m2','bolletta luce ogni 2 mesi: bimestrale');t.eq(per('condominio'),'m3','condominio: trimestrale');t.eq(per('neri'),'w1','pulizie ogni settimana: settimanale');
  t.ok(!R.some(x=>/supermercato/i.test(x.n)),'la spesa al supermercato non diventa un abbonamento');t.ok(R.find(x=>/enel/i.test(x.n)).vari,'bolletta con importi diversi: segnata come stimata');
  // 3) totali del mese: a dicembre niente bolletta (bimestrale), niente condominio (trimestrale)
  const M=await p.evaluate(()=>{const E=T_.ev;const R=E('ricDetect')();const f=m=>{const r=E('ricMonth')(R,m);return{T:r.T,due:r.items.filter(x=>x.occ.length).map(x=>x.it.name).sort()}};return{dic:f('2026-12'),nov:f('2026-11'),gen:f('2027-01')}});
  t.ok(!M.dic.due.some(n=>/enel|condominio/i.test(n)),'dicembre: bolletta bimestrale e condominio trimestrale non entrano nel totale');
  t.ok(M.gen.due.some(n=>/enel/i.test(n))&&M.gen.due.some(n=>/condominio/i.test(n)),'gennaio: bolletta e condominio di nuovo in scadenza');
  t.ok(M.nov.T.paidOut===M.nov.T.dueOut&&M.nov.T.dueOut>0,'novembre (già negli estratti): tutto pagato, niente da pagare');
  t.eq(M.nov.T.paidIn,180000,'novembre: stipendio ricevuto');
  // 4) la sezione in Home
  await p.evaluate(()=>{T_.ev("mode='local';cur='2026-11';renderAll()")});await p.waitForTimeout(300);
  const h=await p.evaluate(()=>{const b=document.querySelector('#ricBox');return{vis:!b.hidden,txt:b.innerText,groups:[...b.querySelectorAll('details.rg .rgl b')].map(x=>x.textContent)}});
  t.ok(h.vis&&/Scadenze di/.test(h.txt),'Home: sezione Scadenze (ricorrenti) visibile');
  t.eq(h.groups,['Settimanali','Mensili','Bimestrali','Trimestrali'],'Home: gruppi per periodicità nell\'ordine giusto');
  t.ok(/Pagato/.test(h.txt)&&/Ricevuto/.test(h.txt),'Home: stato pagato/ricevuto');
  const order=await p.evaluate(()=>[...document.querySelectorAll('.view[data-v=home] .hero>*')].filter(e=>!e.hidden).map(e=>e.id||e.className.split(' ')[0]));
  t.ok(order.indexOf('ricBox')===order.indexOf('planBox')+1&&order.indexOf('planBox')===order.indexOf('figs')+1,'Home: scadenze subito sotto il riquadro Come chiudi il mese ('+order.join(', ')+')');
  t.eq(await p.evaluate(()=>[...document.querySelectorAll('.tabs a')].map(a=>a.textContent.trim())),['Home','Spese','Movimenti','Aggiungi','Conti'],'menu nell\'ordine Home, Spese, Movimenti, Aggiungi, Conti')
  // 5) ricorrenza aggiunta a mano dalla Home, abbinata da sola ai movimenti importati
  await p.evaluate(()=>{const {S}=T_.g();const E=T_.ev;for(const m of ['09','10','11'])S.tx.push({id:'aff'+m,data:`2026-${m}-01`,tipo:'uscita',importo:750,descrizione:'Bonifico SEPA a favore di Rossi Immobiliare canone',categoria:'Casa',conto:'A'});E("cur='2026-11';renderAll()")});await p.waitForTimeout(200);
  await p.click('#ricNew');await p.fill('#rfN','Affitto Rossi Immobiliare');await p.fill('#rfA','750');await p.selectOption('#rfP','m1');await p.fill('#rfD','2026-09-01');await p.fill('#rfE','2027-02-28');await p.selectOption('#rfC','A');await p.click('#ricF button[type=submit]');await p.waitForTimeout(300);
  const man=await p.evaluate(()=>{const E=T_.ev;const R=E('ricAll')();const aff=R.filter(it=>/rossi/i.test(it.name));const f=m=>{const r=E('ricMonth')(R,m);const x=r.items.find(x=>x.it.man);return{st:x&&x.st,occ:x?x.occ.length:0,T:r.T}};
    return{n:aff.length,man:aff[0]&&aff[0].man,ids:aff[0]?[...aff[0].ids].sort():[],nov:f('2026-11'),dic:f('2026-12'),mar:f('2027-03'),ric:T_.g().S.ric.filter(x=>x.v==='man').length,tx:T_.g().S.tx.length}});
  t.eq(man.ric,1,'ricorrenza a mano salvata (si sincronizza con il resto)');t.eq(man.n,1,'una sola voce: quella riconosciuta da sola lascia il posto alla tua, niente doppioni');
  t.eq(man.ids,['aff09','aff10','aff11'],'i tre bonifici già importati sono abbinati alle scadenze');t.eq(man.nov.st,'Pagato','novembre: pagato');t.ok(man.dic.st!=='Pagato','dicembre: non ancora pagato ('+man.dic.st+')');
  t.eq(man.mar.occ,0,'dopo la data di fine nessuna scadenza');
  // un nuovo estratto con il pagamento di dicembre: si abbina, nessun movimento in più, il residuo scende
  const before=await p.evaluate(()=>{const E=T_.ev;return E('ricMonth')(E('ricAll')(),'2026-12').T});
  await p.evaluate(()=>{const {S}=T_.g();S.tx.push({id:'aff12',data:'2026-12-02',tipo:'uscita',importo:750,descrizione:'Bonifico SEPA a favore di Rossi Immobiliare canone',categoria:'Casa',conto:'A'})});
  const after=await p.evaluate(()=>{const E=T_.ev;return E('ricMonth')(E('ricAll')(),'2026-12').T});
  t.ok(after.paidOut-before.paidOut===75000&&after.dueOut===before.dueOut,'pagamento importato: abbinato alla scadenza, da pagare sceso di 750 €, dovuto invariato');
  // due movimenti possibili: si chiede quale
  await p.evaluate(()=>{const {S}=T_.g();S.tx.push({id:'dupA',data:'2027-01-01',tipo:'uscita',importo:750,descrizione:'Bonifico Rossi Immobiliare',categoria:'Casa',conto:'A'},{id:'dupB',data:'2027-01-03',tipo:'uscita',importo:750,descrizione:'Bonifico Rossi Immobiliare deposito',categoria:'Casa',conto:'A'});T_.ev("cur='2027-01';renderAll()")});await p.waitForTimeout(200);
  t.ok(await p.$('.rpick')!==null,'due movimenti possibili: si chiede di scegliere');await p.click('.rpick');await p.click('.rpk[data-id=dupB]');await p.waitForTimeout(200);
  t.eq(await p.evaluate(()=>{const E=T_.ev;const it=E('ricAll')().find(x=>x.man);return[...it.ids].includes('dupB')&&![...it.ids].includes('dupA')}),true,'scelta salvata: abbinato il movimento indicato');
  // modifica, disattiva, elimina
  await p.click('#ricBox [data-rk^="man:"]');await p.fill('#rfA','800');await p.uncheck('#rfO');await p.click('#ricF button[type=submit]');await p.waitForTimeout(200);
  const off=await p.evaluate(()=>({att:T_.ev('ricAll')().some(x=>x.man),txt:document.querySelector('#ricBox').innerText}));t.ok(!off.att&&/Disattivate/.test(off.txt),'ricorrenza disattivata: resta salvata ma non conta');
  await p.evaluate(()=>document.querySelectorAll('#ricBox details').forEach(d=>d.open=true));await p.click('#ricBox [data-rk^="man:"]');await p.click('#rfDel');await p.waitForTimeout(200);t.eq(await p.evaluate(()=>T_.g().S.ric.filter(x=>x.v==='man').length),0,'ricorrenza eliminata');
  // correggere una ricorrenza riconosciuta
  const k=await p.evaluate(()=>T_.ev('ricAll')().find(x=>/condominio/i.test(x.name)).k);await p.evaluate(k=>T_.ev('ricEdit')(k),k);await p.selectOption('#rfP','m6');await p.click('#ricF button[type=submit]');await p.waitForTimeout(200);
  t.eq(await p.evaluate(k=>{const it=T_.ev('ricAll')().find(x=>x.k===k);return it.per.u+it.per.n+(it.edited?' corretta':'')},k),'m6 corretta','ricorrenza riconosciuta corretta a mano (semestrale)')
  // 6) spunta "Si ripete" nel modulo Aggiungi
  await p.evaluate(()=>T_.ev("go('aggiungi')"));await p.waitForTimeout(200);
  t.ok(await p.isVisible('#ricChk')&&!(await p.isVisible('#ricWrap')),'Aggiungi: spunta "Si ripete" visibile, campi nascosti finché non la metti');
  await p.check('#fRic');t.ok(await p.isVisible('#fRP'),'con la spunta compaiono periodicità e data di fine');
  await p.fill('#fAmt','12,99');await p.fill('#fDate','2026-12-05');await p.fill('#fDesc','Abbonamento Palestra Fit');await p.selectOption('#fRP','m1');
  const n0=await p.evaluate(()=>T_.g().S.tx.length);await p.click('#fSave');await p.waitForTimeout(300);
  const g=await p.evaluate(()=>{const {S}=T_.g();const r=S.ric.find(x=>x.v==='man'&&/Palestra/.test(x.r.name));const it=T_.ev('ricAll')().find(x=>x.man&&/Palestra/.test(x.name));const x=T_.ev('ricMonth')(T_.ev('ricAll')(),'2026-12').items.find(y=>y.it===it||y.it.k===it.k);return{n:S.tx.length,amt:r&&r.r.amt,per:r&&r.r.per.u+r.r.per.n,st:x&&x.st,chk:document.querySelector('#fRic').checked}});
  t.eq(g.n,n0+1,'salvato un solo movimento');t.eq([g.amt,g.per],[1299,'m1'],'ricorrenza mensile creata con il suo importo');t.eq(g.st,'Pagato','il movimento appena scritto conta come pagato per dicembre');t.eq(g.chk,false,'modulo pulito dopo il salvataggio');
  await p.check('[name=tipo][value=giroconto]',{force:true});t.ok(!(await p.isVisible('#ricChk')),'tra conti: niente spunta ricorrente')
  // 7) altra banca, descrizioni SEPA/SDD che cambiano ogni mese: le bollette restano riconosciute e divise per periodicità
  const oth=await p.evaluate(()=>{const {S}=T_.g();S.tx.length=0;S.ric.length=0;S.acc.length=0;S.acc.push({id:'X',nome:'Banca Prova',tipo:'corrente'});let i=0;
    const tx=(data,imp,desc,cat)=>S.tx.push({id:'o'+(++i),data,tipo:'uscita',importo:imp,descrizione:desc,categoria:cat||T_.ev('guessCat')(desc,'uscita'),conto:'X'});
    const M=['2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];
    M.forEach((m,j)=>{tx(m+'-05',[61.2,58.9,64.3,70.1,66.4,59.8][j],`Addebito SEPA DD a favore di ENEL ENERGIA SPA Rif. 20261${j}0045${j}`,'Bollette');
      tx(m+'-12',29.9,`ADDEBITO DIRETTO SEPA CORE TIM SPA MANDATO IT${j}ZZZ fattura 7X00${j}`,'Bollette');
      tx(m+'-03',[34.1,48.7,22.9,61.3,40.2,29.5][j],`PAGAMENTO POS ${String(j+1).padStart(2,'0')}/${m.slice(5)}/2026 ORE 1${j}:30 ESSELUNGA MILANO`,'Spesa');
      tx(m+'-20',12.99,j%2?'Pag. POS NETFLIX.COM AMSTERDAM':'Pagamento carta NETFLIX.COM','Abbonamenti');
      if(j%2===0)tx(m+'-15',[88.4,91.2,86.7][j/2],`Addebito Diretto Sepa - Acquedotto Esempio S.p.A. fatt. n. 2026/${j}`,'Bollette')});
    T_.ev("cur='2026-12';renderAll()");const R=T_.ev('ricAll')();return{names:R.map(x=>x.name+' '+x.per.u+x.per.n).sort(),groups:[...document.querySelectorAll('#ricBox .rgl b')].map(e=>e.textContent)}});
  t.eq(oth.names,['Acquedotto Esempio m2','Enel Energia m1','Netflix m1','Tim m1'],'altra banca: Enel, TIM e Netflix mensili, acquedotto bimestrale (descrizioni diverse ogni mese)');
  t.ok(oth.groups.includes('Mensili')&&oth.groups.includes('Bimestrali'),'nella Home i gruppi Mensili e Bimestrali compaiono')
  // 8) pagamenti a rate: quante pagate, quante restano, residuo e ultima rata; le scadenze si fermano lì
  await p.evaluate(()=>{const {S}=T_.g();S.ric.length=0;T_.ev("go('aggiungi')")});await p.waitForTimeout(200);
  await p.check('[name=tipo][value=uscita]',{force:true});await p.check('#fRic');await p.fill('#fAmt','100');await p.fill('#fDate','2026-09-10');await p.fill('#fDesc','Finanziamento Divano Prova');await p.selectOption('#fAcc','X');await p.selectOption('#fRP','m1');await p.fill('#fRN','12');await p.click('#fSave');await p.waitForTimeout(300);
  await p.evaluate(()=>{const {S}=T_.g();S.tx.push({id:'fin10',data:'2026-10-10',tipo:'uscita',importo:100,descrizione:'Finanziamento Divano Prova rata',categoria:'Rate e prestiti',conto:'X'},{id:'fin11',data:'2026-11-10',tipo:'uscita',importo:100,descrizione:'Finanziamento Divano Prova rata',categoria:'Rate e prestiti',conto:'X'})});
  const rt=await p.evaluate(()=>{const E=T_.ev;const it=E('ricAll')().find(x=>x.man&&/Divano/.test(x.name));const q=E('ricRate')(it);return{end:it.end,q:[q.paid,q.left,q.resid/100],dopo:E('ricMonth')(E('ricAll')(),'2027-09').items.filter(x=>x.it.k===it.k&&x.occ.length).length,ago:E('ricMonth')(E('ricAll')(),'2027-08').items.filter(x=>x.it.k===it.k&&x.occ.length).length}});
  t.eq(rt.end,'2027-08-10','12 rate dal 10 settembre: l\'ultima è il 10 agosto 2027');t.eq(rt.q,[3,9,900],'pagate 3 di 12 (dai movimenti abbinati), ne restano 9 per 900 €');t.eq([rt.ago,rt.dopo],[1,0],'scadenze fino all\'ultima rata, poi basta');
  await p.evaluate(()=>T_.ev("cur='2026-12';go('home');renderAll()"));await p.waitForTimeout(200);
  t.ok(/Rata 4 di 12 · restano 9/.test(await p.$eval('#ricBox',e=>e.innerText)),'nella Home: "Rata 4 di 12 · restano 9"');
  // dal modulo: importo totale invece del numero di rate, con rate pagate prima
  await p.evaluate(()=>{const k=T_.ev('ricAll')().find(x=>/Divano/.test(x.name)).k;T_.ev('ricEdit')(k)});await p.waitForTimeout(200);
  await p.fill('#rfRn','');await p.fill('#rfRt','1500');await p.fill('#rfRp','2');await p.fill('#rfE','');await p.waitForTimeout(100);const info=await p.$eval('#rfRI',e=>e.innerText);await p.click('#ricF button[type=submit]');await p.waitForTimeout(250);
  const rt2=await p.evaluate(()=>{const E=T_.ev;const it=E('ricAll')().find(x=>/Divano/.test(x.name));const q=E('ricRate')(it);return{end:it.end,q:[q.n,q.paid,q.left,q.resid/100]}});
  t.ok(/Pagate 5 di 15, ne restano 10 \(1000,00.€\)/.test(info),'il modulo calcola subito: '+info);t.eq(rt2.q,[15,5,10,1000],'1500 € a 100 € = 15 rate: 2 prima + 3 abbinate = 5 pagate, residuo 1000 €');t.eq(rt2.end,'2027-09-10','ultima rata ricalcolata: 13 rate dal 10 settembre 2026');
  // 9) spese non fisse stimate: stessi numeri della previsione "Quanto puoi ancora spendere"
  const vb=await p.evaluate(()=>{const E=T_.ev;const {S}=T_.g();S.tx.push({id:'off1',data:E('today')().slice(0,8)+'01',tipo:'uscita',importo:400,descrizione:'Officina Prova tagliando',categoria:'Manutenzione auto',conto:'X'});T_.ev("cur=today().slice(0,7);renderAll()");const R=E('ricAll')(),VA=E('varAvg')(R),P=E('monthPlan')(R,VA),T=E('ricMonth')(R,E('today')().slice(0,7)).T;const txt=document.querySelector('#planBox')?.innerText||'';const H=E('homePlan')(E('today')().slice(0,7));
    return{txt,H:[H.outT,H.end,H.inT],ok:txt.includes(E('fm')(P.varSpent))&&txt.includes(E('fm')(P.varRest))&&txt.includes(E('fm')(P.st.out+P.outExp+P.varRest)),tot:P.st.out+P.outExp+P.varRest,end:P.end,inc:P.st.inc+P.inExp}});
  t.ok(/Non fisse ancora previste/.test(vb.txt)&&/stima/.test(vb.txt)&&vb.ok,'Home: un solo riquadro con già spese, previste e totale del mese, dallo stesso calcolo della previsione');t.eq(vb.H,[vb.tot,vb.end,vb.inc],'homePlan dà gli stessi totali di monthPlan');
  t.eq(vb.inc-vb.tot,vb.end,'entrate previste meno totale uscite previste = "chiudi il mese a" della previsione');
  // 10) una spesa fissa bimestrale pesa solo nei mesi in cui scade, sia in "Come chiudi" sia in Scadenze
  const bim=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g(),cm=E('today')().slice(0,7),add=E('addM');const ms=[cm,add(cm,1),add(cm,2),add(cm,3)];
    const before=ms.map(m=>E('homePlan')(m).fxE);S.ric.push({k:'man:bim',v:'man',r:{name:'Acquedotto Prova',tipo:'uscita',amt:12000,vari:false,per:{u:'m',n:2},a0:cm+'-28',end:'',conto:'X',cat:'Bollette',on:true,links:{}}});
    const after=ms.map(m=>E('homePlan')(m).fxE);T_.ev(`cur='${cm}';renderAll()`);const inList=/Acquedotto Prova/.test(document.querySelector('#ricBox').innerText);
    T_.ev(`cur='${add(cm,1)}';renderAll()`);const row=document.querySelector('#ricBox .rr[data-rk="man:bim"]');const due1=row?row.classList.contains('off')&&/prossima/.test(row.innerText):null;
    S.ric=S.ric.filter(x=>x.k!=='man:bim');T_.ev(`cur='${cm}';renderAll()`);return{d:after.map((v,i)=>Math.round(v-before[i])),inList,due1}});
  t.eq(bim.d,[12000,0,12000,0],'bimestrale da 120 €: conta questo mese, non il prossimo, di nuovo fra due mesi');
  t.ok(bim.inList&&bim.due1===true,'Scadenze: la bimestrale è nella lista del mese in cui scade e il mese dopo è grigia con «prossima …» '+JSON.stringify([bim.inList,bim.due1]));
  // 11) Dove puoi risparmiare: solo spese di tutti i giorni, calcolato sul dispositivo, "Non fa per me" lo toglie dal totale
  const sv=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g();const VA=E('varAvg')(E('ricAll')());const m=VA.use.at(-1);if(!m)return null;
    for(const mm of VA.use)for(let i=0;i<12;i++)S.tx.push({id:'bar'+i+mm,data:mm+'-'+String(i+2).padStart(2,'0'),tipo:'uscita',importo:4.5,descrizione:'Bar Prova '+i,categoria:'Ristoranti',conto:'X'});
    for(let i=0;i<6;i++)S.tx.push({id:'ca'+i,data:m+'-'+String(i+2).padStart(2,'0'),tipo:'uscita',importo:9,descrizione:'Ferramenta Prova '+i,categoria:'Casa',conto:'X'});
    const a=E('saveTips')('l');const lvT=['l','m','a'].map(l=>E('saveTips')(l).tips.reduce((x,y)=>x+y.v,0));const bar=a.tips.find(x=>x.id==='bar');S.ric.push({k:'tip:bar',v:'no'});const b=E('saveTips')();
    S.tx=S.tx.filter(t=>!/^(bar|ca)\d/.test(t.id));S.ric=S.ric.filter(x=>x.k!=='tip:bar');
    return{lvT,bar:!!bar,v:bar&&bar.v,casa:a.tips.some(x=>x.c==='Casa'),no:b.tips.find(x=>x.id==='bar')?.no,n:VA.use.length}});
  t.ok(sv&&sv.bar&&sv.v>0&&!sv.casa,'risparmio: le piccole spese al bar diventano un consiglio, la Casa mai '+JSON.stringify(sv));
  t.ok(sv&&sv.no===true,'risparmio: «Non fa per me» viene ricordato e la voce esce dal totale');
  t.ok(sv&&sv.lvT[0]<sv.lvT[1]&&sv.lvT[1]<sv.lvT[2],'risparmio: livello Leggero < Medio < Alto '+JSON.stringify(sv&&sv.lvT));
  // 12) ricorrenze finite: 2 scadenze saltate di fila, con l'estratto che copre quelle date, e la voce si chiude da sola
  const gn=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g(),cm=E('today')().slice(0,7),add=E('addM');S.tx.length=0;S.ric.length=0;S.acc.length=0;
    S.acc.push({id:'G',nome:'Banca Uno',tipo:'corrente'},{id:'H',nome:'Banca Due',tipo:'corrente'});let i=0;const tx=(c,m,d,imp,desc,cat)=>S.tx.push({id:'g'+(++i),data:m+'-'+d,tipo:'uscita',importo:imp,descrizione:desc,categoria:cat,conto:c});
    const M=k=>add(cm,-k);
    for(let k=8;k>=1;k--)tx('G',M(k),'20',20+k,'Pagamento POS Supermercato Prova','Spesa');           // estratti della Banca Uno fino al mese scorso
    for(let k=8;k>=3;k--)tx('G',M(k),'05',12.99,'Netflix.com','Abbonamenti');                         // smette 3 mesi fa: 2 scadenze saltate
    for(let k=8;k>=2;k--)tx('G',M(k),'07',9.99,'Spotify AB','Abbonamenti');                           // smette 2 mesi fa: 1 sola scadenza saltata
    for(let k=8;k>=3;k--)tx('H',M(k),'09',35,'Palestra Prova abbonamento','Svago');                   // Banca Due: estratti fermi 3 mesi fa
    E("cur=today().slice(0,7);go('home');renderAll()");
    const R=E('ricAll')(),f=n=>R.find(x=>new RegExp(n,'i').test(x.name));const nf=f('netflix'),sp=f('spotify'),gy=f('palestra');
    const box=document.querySelector('#ricBox'),fin=box.querySelector('details[data-gone]');
    const plan=E('homePlan')(cm).fxE,spese=document.querySelector('#recur')?.innerText||'';
    const past=E('ricMonth')(R,M(4)).items.find(x=>x.it===nf);
    return{nf:nf&&nf.gone,nfEnd:nf&&nf.end,sp:sp&&sp.gone,gy:gy&&gy.gone,inFin:fin?fin.textContent:'',nfCur:E('ricMonth')(R,cm).items.find(x=>x.it===nf).occ.length,past:past&&past.st,plan,
      last:M(3)+'-05',inSpese:/Netflix/.test(spese),spSpese:/Spotify/.test(spese)}});
  t.eq(gn.nf,gn.last,'Netflix non pagato da 2 mesi (estratti presenti): ricorrenza finita, ultimo pagamento '+gn.last);
  t.ok(!gn.sp,'Spotify saltato un solo mese: resta tra le ricorrenti');
  t.ok(!gn.gy,'palestra su un conto con gli estratti fermi: non si chiude, potrebbe solo mancare l\'import');
  t.ok(/Finite/.test(gn.inFin)&&/Netflix/.test(gn.inFin)&&!/Spotify/.test(gn.inFin)&&/È ancora attiva/.test(gn.inFin),'Home: Netflix nel gruppo chiuso «Finite» con «È ancora attiva»');
  t.eq(gn.nfCur,0,'questo mese Netflix non ha più scadenze né importi da pagare');t.eq(gn.past,'Pagato','i mesi passati restano com\'erano: Netflix pagato 4 mesi fa');
  t.ok(!gn.inSpese&&gn.spSpese,'Spese fisse: Netflix tolto, Spotify resta');
  // «È ancora attiva»: resta tra le ricorrenti e non si chiude più da sola
  await p.evaluate(()=>document.querySelector('#ricBox details[data-gone]').open=true);await p.click('#ricBox [data-alive]');await p.waitForTimeout(200);
  const al=await p.evaluate(()=>{const it=T_.ev('ricAll')().find(x=>/netflix/i.test(x.name));return{gone:!!it.gone,end:it.end||'',fin:!!document.querySelector('#ricBox details[data-gone]'),saved:T_.g().S.ric.some(r=>r.k==='fine:'+it.k&&r.v==='no')}});
  t.eq(al,{gone:false,end:'',fin:false,saved:true},'«È ancora attiva»: torna tra le ricorrenti e la scelta si salva (si sincronizza)');
  // una data di fine scelta da te vale sempre
  const ue=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g();S.ric=S.ric.filter(r=>!r.k.startsWith('fine:'));const it=E('ricAll')().find(x=>/netflix/i.test(x.name));const e='2099-01-31';
    S.ric.push({k:it.k,v:'si',r:{name:it.name,amt:it.amt,per:it.per,a0:it.a0,end:e}});const it2=E('ricAll')().find(x=>x.k===it.k);S.ric=S.ric.filter(r=>r.k!==it.k);return{gone:!!it2.gone,end:it2.end}});
  t.eq(ue,{gone:false,end:'2099-01-31'},'con una tua data «Fino al» non si chiude da sola');
  // in Spese → Spese fisse si tocca una voce della torta e poi la voce si corregge (importo, ogni quanto, scadenza)
  await p.evaluate(()=>{T_.ev("mode='local';renderAll()");location.hash='#spese'});await p.waitForTimeout(500);
  const ed=await p.evaluate(()=>{document.getElementById('recur').closest('details').open=true;const pc=document.querySelector('#recur [data-rs],#recur [data-pc]');if(!pc)return'nessuna voce nella torta';pc.dispatchEvent(new MouseEvent('click',{bubbles:true}));const r=document.querySelector('#recur .rc[data-rk]');if(!r)return'nessuna voce';r.querySelector('b').click();const h=document.querySelector('#shBody h3');return h?h.textContent:'niente'});
  t.ok(/ricorrenza/i.test(ed),'Spese fisse: toccando una voce si apre la sua scheda per correggerla ('+ed+')');
  // 13) due rate di mutuo dello stesso conto; un estratto in un altro formato ripete alcune rate: restano entrambe
  const mu=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g(),cm=E('today')().slice(0,7),add=E('addM');S.tx.length=0;S.ric.length=0;S.acc.length=0;S.acc.push({id:'B',nome:'Banca Mutuo',tipo:'corrente'});let i=0;
    const tx=(m,d,imp,desc)=>S.tx.push({id:'mu'+(++i),data:m+'-'+d,tipo:'uscita',importo:imp,descrizione:desc,categoria:'Rate e prestiti',conto:'B'});const M=k=>add(cm,-k);
    for(let k=3;k>=1;k--){tx(M(k),'14',546.5,'Addebito rata mutuo Scad.:14');tx(M(k),'20',233.24,'Addebito rata mutuo Scad.:20')}
    tx(M(3),'20',233.24,'Rimborso finanziamenti Addebito rata mutuo Scad.:20');tx(M(1),'21',233.24,'Rimborso finanziamenti Addebito rata mutuo Scad.:20');tx(M(1),'14',546.5,'Rimborso finanziamenti Addebito rata mutuo Scad.:14');
    for(let k=3;k>=0;k--)tx(k?M(k):cm,'02',5,'Canone conto');
    return E('ricAll')().filter(x=>/mutuo/i.test(x.name)).map(x=>x.amt).sort((a,b)=>a-b)});
  t.eq(mu,[23324,54650],'rate di mutuo ripetute da un altro estratto: le due rate (233,24 € e 546,50 €) restano tra le ricorrenti');
  // una rata di mutuo si chiude da sola solo dopo 3 scadenze saltate, non 2
  const lo=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g(),cm=E('today')().slice(0,7),add=E('addM');S.tx.length=0;S.ric.length=0;S.acc.length=0;S.acc.push({id:'L',nome:'Banca Prestito',tipo:'corrente'});let i=0;
    const tx=(m,d,imp,desc,cat)=>S.tx.push({id:'lo'+(++i),data:m+'-'+d,tipo:'uscita',importo:imp,descrizione:desc,categoria:cat,conto:'L'});const M=k=>add(cm,-k);
    for(let k=8;k>=1;k--)tx(M(k),'25',10+k,'Pagamento POS Supermercato','Spesa');
    for(let k=8;k>=3;k--)tx(M(k),'05',150,'Addebito rata finanziamento Auto Prova','Rate e prestiti');   // 2 saltate: resta
    for(let k=8;k>=4;k--)tx(M(k),'06',80,'Addebito rata prestito Divano Prova','Rate e prestiti');      // 3 saltate: finita
    const R=E('ricDetect')(true),f=n=>R.find(x=>new RegExp(n,'i').test(x.name));const a=R.find(x=>x.amt===15000),d=R.find(x=>x.amt===8000);return{auto:!!a?.gone,div:!!d?.gone,n:[!!a,!!d]}});
  t.eq(lo,{auto:false,div:true,n:[true,true]},'rate e finanziamenti: 2 scadenze saltate non bastano, con 3 la voce si chiude');
  // un abbonamento noto (Sky, Netflix…) è fisso già dal primo pagamento, senza «Si ripete?»; un negozio qualsiasi no
  const sk=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g(),cm=E('today')().slice(0,7),add=E('addM');S.tx.length=0;S.ric.length=0;S.acc.length=0;S.acc.push({id:'S',nome:'Banca Sky',tipo:'corrente'});let i=0;
    const tx=(m,d,imp,desc,tipo)=>{tipo=tipo||'uscita';S.tx.push({id:'sk'+(++i),data:m+'-'+d,tipo,importo:imp,descrizione:desc,categoria:E('guessCat')(desc,tipo),conto:'S'})};
    tx(add(cm,-1),'03',29.9,'Sky Pagamento Canoni Sca, Www.sky.it');tx(add(cm,-1),'05',18,'Pagamento POS Ferramenta Rossi');tx(add(cm,-1),'08',7.99,'Paramount+ abbonamento mensile');
    const R=E('ricAll')(),f=n=>R.find(x=>new RegExp(n,'i').test(x.name));return{sky:f('sky')?.sure,cat:f('sky')?.cat,par:f('paramount')?.sure,fer:f('ferramenta')?.sure||false}});
  t.eq(sk,{sky:true,cat:'Abbonamenti',par:true,fer:false},'Sky e Paramount+ sono fissi dal primo pagamento, la ferramenta no');
  // «Delle entrate» nel mese in corso conta anche le entrate previste (come la Home), non solo quelle già arrivate
  const kp=await p.evaluate(async()=>{const E=T_.ev,{S}=T_.g(),cm=E('today')().slice(0,7),add=E('addM');S.tx.length=0;S.ric.length=0;S.acc.length=0;S.acc.push({id:'K',nome:'Banca KPI',tipo:'corrente'});let i=0;
    const tx=(m,d,imp,desc,tipo,cat)=>S.tx.push({id:'kp'+(++i),data:m+'-'+d,tipo,importo:imp,descrizione:desc,categoria:cat,conto:'K'});
    for(let k=3;k>=1;k--){tx(add(cm,-k),'27',2000,'Accredito stipendio ACME','entrata','Stipendio');tx(add(cm,-k),'10',300,'Pagamento POS Supermercato','uscita','Spesa')}
    tx(cm,'01',500,'Pagamento POS Supermercato','uscita','Spesa');E("cur=today().slice(0,7);renderAll()");location.hash='#spese';await new Promise(r=>setTimeout(r,400));
    return[...document.querySelectorAll('#aKpi .kpi')].map(k=>k.innerText.replace(/\s+/g,' ').trim()).join(' | ')});
  t.ok(/Delle entrate 25% ?stima/i.test(kp),'mese in corso: «Delle entrate» con stima = 500 € su 2000 € di stipendio previsto ('+kp+')');
  // Sky scritto in due modi su due conti diversi: una sola voce fissa, anche se la categoria è Altro
  const sk2=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g(),cm=E('today')().slice(0,7),add=E('addM');S.tx.length=0;S.ric.length=0;S.acc.length=0;S.acc.push({id:'R',nome:'App',tipo:'corrente'},{id:'C',nome:'Carta',tipo:'carta'});let i=0;
    const tx=(m,d,imp,desc,c,cat)=>S.tx.push({id:'s2'+(++i),data:m+'-'+d,tipo:'uscita',importo:imp,descrizione:desc,categoria:cat,conto:c});
    tx(add(cm,-3),'03',29.9,'SKY ITALIA SRL MILANO','C','Altro');tx(add(cm,-2),'03',29.9,'Sky','R','Abbonamenti');tx(add(cm,-1),'03',29.9,'Sky','R','Abbonamenti');
    const R=E('ricAll')().filter(x=>/sky/i.test(x.name));const VA=E('varAvg')(E('ricAll')());return{n:R.length,ids:R[0]?[...R[0].ids].length:0,sure:R[0]?.sure,altro:E('varCats')(VA).some(x=>x.c==='Altro')}});
  t.eq(sk2,{n:1,ids:3,sure:true,altro:false},'Sky da due conti con nomi diversi: una sola voce fissa con tutti e 3 i pagamenti, niente in Altro');
  // movimenti vecchi rimasti in «Altro»: Sky (anche un solo pagamento) diventa abbonamento fisso, le competenze bancarie vanno in Tasse
  const oa=await p.evaluate(()=>{const E=T_.ev,{S}=T_.g(),cm=E('today')().slice(0,7),add=E('addM');S.tx.length=0;S.ric.length=0;S.acc.length=0;S.rule.length=0;S.acc.push({id:'Q',nome:'Banca Q',tipo:'corrente'});
    S.tx.push({id:'al1',data:add(cm,-1)+'-05',tipo:'uscita',importo:29.9,descrizione:'PAGAMENTO POS SKYITALIA SRL MILANO',categoria:'Altro',conto:'Q'},{id:'al2',data:add(cm,-1)+'-30',tipo:'uscita',importo:23.58,descrizione:'Interessi e competenze di liquidazione',categoria:'Altro',conto:'Q'},{id:'al3',data:add(cm,-1)+'-12',tipo:'uscita',importo:40,descrizione:'Pagamento POS Negozio Qualsiasi',categoria:'Altro',conto:'Q'});
    E('reconcile()');const R=E('ricAll')(),VA=E('varAvg')(R);const c=id=>S.tx.find(t=>t.id===id).categoria;return{sky:c('al1'),int:c('al2'),neg:c('al3'),fissa:VA.fixed.has('al1')}});
  t.eq(oa,{sky:'Abbonamenti',int:'Tasse',neg:'Altro',fissa:true},'vecchi movimenti in Altro: Sky diventa abbonamento fisso, gli interessi e competenze vanno in Tasse, il resto non cambia')};

