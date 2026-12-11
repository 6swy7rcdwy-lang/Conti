// Import di CSV inventati (formato Fineco e N26): giroconti tra conti propri, rimborsi, investimenti, quote condivise.
// Atteso in dati/csv-atteso.json (rigeneralo con AGGIORNA=1 solo dopo aver controllato a mano le differenze).
const fs=require('fs'),path=require('path');
module.exports=async t=>{const p=await t.page();await p.goto(t.url+'#aggiungi');await p.waitForTimeout(1200);const msg=[];
  for(const f of ['fineco_movimenti.csv','n26-csv-transactions.csv']){await p.setInputFiles('#pdfIn',path.join(t.dati,f));
    for(let i=0;i<20;i++){await p.waitForTimeout(300);if(await p.$eval('#imports .imp',e=>/done|Chiudi/.test(e.className+e.innerText)).catch(()=>false))break}
    msg.push((await p.$eval('#imports .imp',e=>e.innerText)).split('\n').filter(Boolean).slice(0,3).join(' | '))}
  const out=await p.evaluate(()=>{const {S}=T_.g();const A=Object.fromEntries(S.acc.map(a=>[a.id,a.nome]));
    const tx=S.tx.slice().sort((a,b)=>(a.data+a.descrizione).localeCompare(b.data+b.descrizione)).map(t=>[t.data,t.tipo,t.importo,t.categoria+(t.rc?'('+t.rc+')':''),A[t.conto],t.descrizione.slice(0,50)].join(' | '));
    const ms={};for(const m of ['2026-09','2026-10','2026-11']){const s=T_.ms(m);const c={};for(const k in s.cat)c[k]=s.cat[k]/100;ms[m]={inc:s.inc/100,out:s.out/100,save:s.toSave/100,rimb:s.rimb/100,cat:c}}
    return{conti:S.acc.map(a=>a.nome).sort(),tx,ms,fisse:T_.ev('ricDetect')().map(r=>r.name+' '+r.tipo+' '+r.amt/100)}});
  out.msg=msg;const f=path.join(t.dati,'csv-atteso.json');
  if(process.env.AGGIORNA){fs.writeFileSync(f,JSON.stringify(out,null,1));console.log('  risultato salvato come atteso');return}
  const exp=JSON.parse(fs.readFileSync(f,'utf8'));
  t.eq(out.msg,exp.msg,'messaggi di import');t.eq(out.conti,exp.conti,'conti creati');
  exp.tx.forEach((x,i)=>t.eq(out.tx[i],x,'movimento '+(i+1)));t.eq(out.tx.length,exp.tx.length,'numero di movimenti');
  for(const m in exp.ms)t.eq(out.ms[m],exp.ms[m],'totali di '+m);t.eq(out.fisse,exp.fisse,'spese fisse')};
