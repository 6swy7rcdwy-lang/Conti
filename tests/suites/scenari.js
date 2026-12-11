// Scenari inventati: giroconti tra conti propri, abbinamenti, rimborsi, investimenti, spese fisse.
// Il risultato atteso è in dati/scenari-atteso.json (rigeneralo con AGGIORNA=1 solo dopo aver controllato a mano le differenze).
const fs=require('fs'),path=require('path');
module.exports=async t=>{const p=await t.page();await p.goto(t.url);await p.waitForTimeout(1000);
const out=await p.evaluate(()=>{const E=T_.ev;const S=T_.g().S;let i=0;
 const tx=(data,tipo,imp,desc,conto,extra={})=>({id:'t'+(++i),data,tipo,importo:imp,descrizione:desc,categoria:E('guessCat')(desc,tipo),conto,...extra});
 S.acc.length=0;S.acc.push({id:'A',nome:'Banca Uno',tipo:'conto'},{id:'B',nome:'Neo Bank',tipo:'conto'},{id:'C',nome:'Broker',tipo:'investimenti'});
 S.doc.length=0;S.doc.push({id:'d1',nome:'a.pdf',intestatario:'MARIO ROSSI'},{id:'d2',nome:'b.pdf',intestatario:'ROSSI MARIO'});
 S.rule.length=0;S.ric&&(S.ric.length=0);
 const T=[
  tx('2026-11-03','uscita',300,'Bonifico a favore di ROSSI MARIO giro fondi','A',{k:'own1'}),
  tx('2026-11-03','entrata',300,'Bonifico da Rossi Mario','B',{k:'own2'}),
  tx('2026-11-05','uscita',90,'Bonifico a favore di ROSSI LUCA regalo','A',{k:'notown'}),
  tx('2026-11-07','uscita',250,'Bonifico istantaneo disposto','A',{k:'pair1'}),
  tx('2026-11-08','entrata',250,'Bonifico in entrata SEPA','B',{k:'pair2'}),
  tx('2026-11-10','uscita',120,'Bonifico a Verdi Anna','A',{k:'np1'}),
  tx('2026-11-11','entrata',120,'Stipendio novembre ACME','B',{k:'np2'}),
  tx('2026-11-01','uscita',80,'ZALANDO SE Berlin','B',{k:'zal'}),
  tx('2026-11-12','entrata',80,'ZALANDO SE Berlin','B',{k:'zalr'}),
  tx('2026-11-15','uscita',200,'Addebito PAC Fondo Eurizon','A',{k:'pac'}),
  tx('2026-11-20','entrata',15,'Dividendo ENEL','C',{k:'div'}),
  tx('2026-11-21','uscita',60,'Ristorante Il Gambero','A',{k:'rist'}),
  tx('2026-11-22','entrata',30,'Storno Ristorante Il Gambero','A',{k:'rist_r'}),
  tx('2026-11-25','entrata',50,'Bonifico da Bianchi Luca','A',{k:'friend',man:true,categoria:'Regali'}),
  tx('2026-11-27','uscita',50,'Bonifico a favore di Bianchi Luca','A'),
  tx('2026-11-27','entrata',50,'Bonifico da Verdi Anna','B'),
  tx('2026-11-26','uscita',40,'Rimborso finanziamento Findomestic rata','A',{k:'rata'}),
 ];
 for(const m of ['2026-09','2026-10','2026-11']){
  T.push(tx(m+'-27','uscita',650,'Bonifico a Neri Paolo','A',{k:'pers'+m}));
  T.push(tx(m+'-02','entrata',1800,'Accredito stipendio ACME SRL','A',{k:'sal'+m}));
  if(m!=='2026-11')T.push(tx(m+'-05','uscita',400,'Bonifico a Gialli Sara','A',{k:'pers2'+m}));
  T.push(tx(m+'-14','uscita',35,'Esselunga','A',{k:'ess'+m}));
 }
 S.tx.length=0;S.tx.push(...T);E('normAll')();
 const by={};for(const t of S.tx)by[t.k||t.id]=t;
 const ms=T_.ms('2026-11');const R=E('ricDetect')();
 return {cats:Object.fromEntries(Object.entries(by).map(([k,t])=>[k,t.categoria+(t.rc?'/rc='+t.rc:'')])),ms:{inc:ms.inc/100,out:ms.out/100,toSave:ms.toSave/100,inv:ms.inv/100,rimb:ms.rimb/100,cat:Object.fromEntries(Object.entries(ms.cat).map(([a,v])=>[a,v/100]))},ric:R.map(r=>r.name+' '+r.tipo+' '+r.amt/100)}});

  const f=path.join(t.dati,'scenari-atteso.json');
  if(process.env.AGGIORNA){fs.writeFileSync(f,JSON.stringify(out,null,1));console.log('  risultato salvato come atteso');return}
  const exp=JSON.parse(fs.readFileSync(f,'utf8'));
  for(const k of Object.keys(exp.cats))t.eq(out.cats[k],exp.cats[k],'movimento '+k);
  for(const k of Object.keys(exp.ms))t.eq(out.ms[k],exp.ms[k],'novembre: '+k);
  t.eq(out.ric,exp.ric,'spese fisse riconosciute')};
