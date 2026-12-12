// Pagina Movimenti e doppioni: due operazioni identiche restano due, reimportare lo stesso file non duplica.
// Solo dati inventati.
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
};
