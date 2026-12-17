// Pagina Movimenti e doppioni: due operazioni identiche restano due, reimportare lo stesso file non duplica.
// Solo dati inventati.
const mkpdf=require('../dati/mkpdf.js');
const csv=(rows)=>Buffer.from('Data;Descrizione;Importo\n'+rows.join('\n')+'\n','utf8');
module.exports=async t=>{const p=await t.page();await p.goto(t.url+'#aggiungi');await p.waitForTimeout(1200);
  await p.evaluate(()=>{T_.ev("mode='local'");const {S}=T_.g();S.tx.length=0;S.acc.length=0;S.doc.length=0;S.rule.length=0;S.ric&&(S.ric.length=0);T_.ev('renderAll()')});
  const imp=async(name,rows,sel='#pdfIn')=>{await p.setInputFiles(sel,{name,mimeType:'text/csv',buffer:csv(rows)});
    for(let i=0;i<30;i++){await p.waitForTimeout(250);const ok=await p.evaluate(n=>{const j=T_.ev('imports').find(x=>x.name===n);return j&&(j.done||j.error)},name);if(ok)break}
    return p.evaluate(n=>{const j=T_.ev('imports').find(x=>x.name===n);return j.done||{err:j.error}},name)};
  const A=['01/11/2026;Caffè Bar Centrale;-1,20','01/11/2026;Caffè Bar Centrale;-1,20','02/11/2026;Stipendio Ditta Esempio;1500,00','03/11/2026;Supermercato Esempio;-45,30'];
  const r1=await imp('esempio_novembre.csv',A);
  const n1=await p.evaluate(()=>T_.g().S.tx.length);
  t.eq([r1.n,n1],[4,4],'due caffè identici nello stesso estratto: restano due movimenti');
  const r2=await imp('esempio_novembre.csv',A);
  t.eq([r2.n,!!r2.already,await p.evaluate(()=>T_.g().S.tx.length)],[0,true,4],'reimportare lo stesso file: nessun doppione');
  // estratto successivo che si sovrappone: i movimenti già presenti si saltano, i due caffè nuovi del 4/11 entrano entrambi
  const B=['03/11/2026;Supermercato Esempio;-45,30','04/11/2026;Caffè Bar Centrale;-1,20','04/11/2026;Caffè Bar Centrale;-1,20','05/11/2026;Farmacia Esempio;-12,00'];
  const r3=await imp('esempio_novembre_2.csv',B);
  t.eq([r3.n,r3.dup,await p.evaluate(()=>T_.g().S.tx.length)],[3,1,7],'estratto sovrapposto: 1 saltato, i 2 caffè uguali nuovi entrano tutti e due');
  // un terzo caffè uguale in un file che ne riporta tre (due già presenti): ne entra solo uno
  const r4=await imp('esempio_novembre_3.csv',['01/11/2026;Caffè Bar Centrale;-1,20','01/11/2026;Caffè Bar Centrale;-1,20','01/11/2026;Caffè Bar Centrale;-1,20']);
  t.eq([r4.n,r4.dup],[1,2],'tre caffè uguali di cui due già presenti: ne entra uno solo');
  t.eq(await p.evaluate(()=>T_.ev('anomalies')().filter(a=>/doppione/.test(a.why)).length)>0,true,'il terzo caffè arrivato da un altro file finisce in "Da controllare"');

  // pagina Movimenti
  await p.evaluate(()=>T_.ev("go('movimenti')"));await p.waitForTimeout(300);
  await p.selectOption('#fPer','all');t.ok((await p.$eval('#fPer',e=>e.selectedOptions[0].textContent))==='Tutti i periodi','periodo "Tutti i periodi"');
  await p.check('[name=grp][value=date]',{force:true});await p.waitForTimeout(150);
  t.ok(/novembre 2026/i.test(await p.$eval('#txTable .gh',e=>e.innerText)),'raggruppati per mese');
  const tot=async()=>p.$eval('#resSum',e=>e.innerText.replace(/\s+/g,' '));
  await p.fill('#q','farmacia');await p.waitForTimeout(150);
  t.ok(/12,00/.test(await tot())&&(await p.$$('#txTable tr.r')).length===1,'la ricerca filtra righe e totali');
  await p.fill('#q','esempio_novembre_2');await p.waitForTimeout(150);t.eq((await p.$$('#txTable tr.r')).length,3,'si cerca anche per documento');
  await p.fill('#q','');await p.evaluate(()=>document.querySelector('details.more').open=true);await p.selectOption('#fT','entrata');await p.waitForTimeout(150);t.ok(/\+1500,00/.test(await tot())&&/Uscite −0,00/.test(await tot()),'filtro entrate: i totali seguono il filtro');
  await p.selectOption('#fT','');
  // anomalie
  const box=await p.$('#anBox');t.ok(box&&await box.isVisible(),'riquadro "Da controllare" visibile');
  await p.evaluate(()=>document.querySelector('#anBox').open=true);const why=await p.$eval('#anBox .anw',e=>e.innerText);t.ok(/doppione/i.test(why),'con il motivo: '+why);
  await p.click('#anBox [data-anok]');await p.waitForTimeout(200);t.ok(await p.$eval('#anBox',e=>e.hidden),'"Va bene così" la toglie dal riquadro');
  // importare da Movimenti, stesso flusso
  const r5=await imp('esempio_dicembre.csv',['01/12/2026;Palestra Esempio;-30,00'],'#pdfIn2');await p.waitForTimeout(300);
  t.eq(r5.n,1,'import dalla pagina Movimenti');t.ok(/esempio_dicembre\.csv: 1 nuovo/.test(await p.$eval('#movImp',e=>e.innerText)),'esito mostrato in Movimenti');

  // PDF tolto dal dispositivo (app reinstallata): reimportarlo lo rimette al suo documento senza duplicare i movimenti
  const rows=[[40,60,'Movimenti del conto'],[40,100,'Data'],[110,100,'Descrizione'],[480,100,'Importo'],[40,120,'03/11/2026'],[110,120,'Pagamento POS Negozio Prova'],[480,120,'-23,40'],[40,135,'05/11/2026'],[110,135,'Bonifico da Acme Srl stipendio'],[480,135,'+1.650,00']];
  await p.evaluate(()=>T_.ev("go('aggiungi')"));const pdf={name:'prova_reinstallo.pdf',mimeType:'application/pdf',buffer:mkpdf(rows)};
  const wait=async()=>{for(let i=0;i<30;i++){await p.waitForTimeout(250);const d=await p.evaluate(()=>{const j=T_.ev('imports')[0];return j&&j.name==='prova_reinstallo.pdf'&&(j.done||j.error)?(j.done||{err:j.error}):null});if(d)return d}};
  await p.setInputFiles('#pdfIn',pdf);const d1=await wait();const n0=await p.evaluate(()=>T_.g().S.tx.length);
  const did=await p.evaluate(async()=>{const d=T_.g().S.doc.find(x=>x.nome==='prova_reinstallo.pdf');await T_.ev('idb').del('pdf:'+d.id);return d.id});
  await p.setInputFiles('#pdfIn',pdf);const d2=await wait();
  const back=await p.evaluate(async id=>!!(await T_.ev('idb').get('pdf:'+id)),did);
  t.ok(d1.n===2&&d2.already&&d2.back&&back&&(await p.evaluate(()=>T_.g().S.tx.length))===n0,'PDF reimportato dopo aver reinstallato l\'app: il file torna, nessun movimento doppio')
  // torta delle spese: ogni categoria ha il suo spicchio, anche le piccolissime, e la selezione evidenzia quello giusto
  const pie=await p.evaluate(()=>{const {S}=T_.g();const C=['Casa','Ristoranti','Trasporti','Spesa','Abbonamenti','Regali','Bollette','Svago','Tasse','Salute','Shopping'];C.forEach((c,i)=>S.tx.push({id:'pie'+i,data:'2026-12-02',tipo:'uscita',importo:i===8?1.9:[370,227,203,129,37,20,9.99,8,0,15,12][i],descrizione:'Prova '+c,categoria:c,conto:S.acc[0].id}));
    T_.ev("cur='2026-12';go('spese');renderAll()");const L=document.querySelectorAll('#aPie .leg button').length,P=document.querySelectorAll('#aPie path');return{L,P:P.length}});await p.waitForTimeout(300);
  pie.tiny=await p.evaluate(()=>{const x=document.querySelector('#aPie path[data-pc="Tasse"]');const bb=x&&x.getBBox();return bb?Math.max(bb.width,bb.height):0});
  t.ok(pie.L>=11&&pie.P===pie.L&&pie.tiny>=8,`torta: ${pie.P} spicchi per ${pie.L} categorie, il più piccolo largo ${Math.round(pie.tiny)}`);
  await p.click('#aPie .leg button[data-ac="Abbonamenti"]');await p.waitForTimeout(900);/* la ghiera gira fino alla fetta */t.ok(await p.$('#aPie path.on[data-pc="Abbonamenti"]')!==null,'categoria scelta: il suo spicchio è evidenziato');
  // ghiera: la fetta scelta finisce in alto; trascinando in tondo cambia categoria; il centro torna a tutte
  const gh=async()=>p.evaluate(()=>{const g=document.querySelector('#aPie svg.ghiera .rot'),o=document.querySelector('#aPie path.on');return{rot:g?.getAttribute('transform')||'',on:o?.dataset.pc||'',t:[...document.querySelectorAll('#aPie svg text')].map(x=>x.textContent).join('|')}});
  let G=await gh();t.ok(/rotate\(-?[\d.]+ 95 95\)/.test(G.rot)&&G.on==='Abbonamenti'&&/% del totale/.test(G.t),`ghiera: «Abbonamenti» in alto con percentuale (${G.t})`);
  await p.$eval('#aPie svg.ghiera',e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);const bb=await (await p.$('#aPie svg.ghiera')).boundingBox(),cx=bb.x+bb.width/2,cy=bb.y+bb.height/2,R=bb.width/2*67/95;
  await p.mouse.move(cx,cy-R);await p.mouse.down();for(let k=1;k<=24;k++){const a=-Math.PI/2+k*Math.PI/24;await p.mouse.move(cx+R*Math.cos(a),cy+R*Math.sin(a));await p.waitForTimeout(10)}await p.waitForTimeout(150);await p.mouse.up();await p.waitForTimeout(800);
  G=await gh();const sh=await p.evaluate(()=>document.querySelector('#aShopT').textContent);t.ok(G.on&&G.on!=='Abbonamenti'&&sh.includes(G.on),`ghiera: girata di mezzo giro passa a «${G.on}» e la pagina si aggiorna (${sh})`);
  await p.mouse.click(cx,cy);await p.waitForTimeout(800);G=await gh();t.ok(!G.on&&/rotate\(0\.000 95 95\)|rotate\(-?0 95 95\)/.test(G.rot.replace('-0.000','0.000'))&&/spese totali/.test(G.t),`ghiera: tocco al centro, torna a tutte (${G.rot})`)};
