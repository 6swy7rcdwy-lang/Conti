// Resoconto dell'anno: numeri uguali a quelli della Home, schede che si aprono e si chiudono. Solo dati inventati.
module.exports=async t=>{const p=await t.page({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(t.url);await p.waitForTimeout(1000);
  const run=(f,a)=>p.evaluate(f,a);
  const y=await run(()=>{const {S}=T_.g();T_.ev("mode='local'");S.acc.length=0;S.acc.push({id:'A',nome:'Banca Uno',tipo:'corrente'},{id:'C',nome:'Carta',tipo:'carta'});S.doc.length=0;S.rule.length=0;S.tx.length=0;
    const y=String(new Date().getFullYear()-1),p2=n=>String(n).padStart(2,'0');let i=0;const tx=(d,tipo,imp,desc,cat,conto)=>S.tx.push({id:'r'+(++i),data:d,tipo,importo:imp,descrizione:desc,categoria:cat,conto:conto||'A'});
    S.ric=[];for(let m=1;m<=12;m++){const M=y+'-'+p2(m);tx(M+'-27','entrata',2000,'Accredito stipendio ACME SRL','Stipendio');tx(M+'-02','uscita',700,'Affitto casa','Casa');
      for(const d of [5,12,19,26])tx(M+'-'+p2(d),'uscita',m===8?150:60,'Supermercato Uno','Spesa','C');tx(M+'-09','uscita',12.99,'Servizio streaming','Abbonamenti','C');
      if(m<=11)S.ric.push({k:'pay:'+M,v:'pay',r:{periodo:M,netto:2000,comp:[{desc:'Retribuzione',v:m<7?2600:2700}],tratt:[{desc:'Contributi INPS',v:250},{desc:'Ritenute IRPEF',v:m<7?350:450}],ferie:200-12*m,ferieG:12*m,perm:30,permG:2*m,unit:'ore',info:{tfr:180}}})}
    T_.ev('normAll')();T_.ev('calcStart')();T_.ev('renderAll')();return y});
  await p.waitForTimeout(500);
  const d=await run(y=>{const D=window.yrData(y);let inc=0,out=0;for(const m of D.ms){const s=T_.ms(m);inc+=s.inc;out+=s.out}
    return{n:D.ms.length,inc:D.inc,out:D.out,homeInc:inc,homeOut:out,saved:D.saved,top:D.cat[0][0],hi:D.hi,often:D.often&&[D.often.n,D.often.c],fx:D.fx.n>0,pay:D.pay&&[D.pay.fonte,D.pay.netto,D.pay.base0,D.pay.base1],big:D.cur.big&&D.cur.big.descrizione}},y);
  t.eq(d.n,12,'resoconto: dodici mesi');
  t.eq([d.inc,d.out],[d.homeInc,d.homeOut],'resoconto: entrate e uscite uguali alla somma dei mesi della Home');
  t.eq(d.saved,d.inc-d.out,'resoconto: messo da parte = entrate − uscite');
  t.eq([d.top,d.hi],['Casa',y+'-08'],'resoconto: prima categoria e mese più caro');
  t.eq(d.often,['Supermercato Uno',48],'resoconto: posto più frequente');
  t.ok(d.fx,'resoconto: spese fisse dalle ricorrenze');
  t.eq(d.pay,['bp',2200000,260000,270000],'resoconto: stipendio dalle buste paga (netto, base prima e dopo)');
  t.eq(d.big,'Affitto casa','resoconto: spesa più grande');
  // Conti → Resoconti degli anni, apertura e chiusura
  await p.evaluate(()=>{location.hash='#conti'});await p.waitForTimeout(800);
  t.ok(await run(y=>!document.querySelector('#yrBox').hidden&&!!document.querySelector(`#yrList [data-yr-open="${y}"]`),y),'Conti: c\'è «Resoconti degli anni» con l\'anno');
  await p.click(`#yrList [data-yr-open="${y}"]`);await p.waitForTimeout(600);
  const o=await run(()=>({open:!!document.querySelector('#yr'),cards:document.querySelectorAll('#yr .ycard').length,on:document.querySelectorAll('#yr .ycard.on').length,txt:document.querySelector('#yr').textContent}));
  t.ok(o.open&&o.cards>=10&&o.on===1,`schede aperte (${o.cards}), una alla volta`);
  t.ok(!/NaN|undefined|Infinity/.test(o.txt),'nessun numero sbagliato nelle schede');
  await p.click('#yr [data-yr=next]',{position:{x:200,y:400}});await p.waitForTimeout(300);
  t.eq(await run(()=>[...document.querySelectorAll('#yr .ycard')].findIndex(c=>c.classList.contains('on'))),1,'tocco a destra: scheda dopo');
  await p.keyboard.press('Escape');await p.waitForTimeout(200);
  t.ok(await run(()=>!document.querySelector('#yr')&&!document.documentElement.classList.contains('yr-open')),'Esc chiude il resoconto');
  t.eq(errs,[],'nessun errore nella pagina')};
