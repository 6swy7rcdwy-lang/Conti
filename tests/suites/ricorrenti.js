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
  t.ok(h.vis&&/Movimenti ricorrenti/.test(h.txt),'Home: sezione Movimenti ricorrenti visibile');
  t.eq(h.groups,['Settimanali','Mensili','Bimestrali','Trimestrali'],'Home: gruppi per periodicità nell\'ordine giusto');
  t.ok(/Pagato/.test(h.txt)&&/Ricevuto/.test(h.txt),'Home: stato pagato/ricevuto');
  const order=await p.evaluate(()=>[...document.querySelectorAll('.view[data-v=home] .hero>*')].filter(e=>!e.hidden).map(e=>e.id||e.className.split(' ')[0]));
  t.ok(order.indexOf('ricBox')===order.indexOf('figs')+1,'Home: subito sotto grafico e riepiloghi ('+order.join(', ')+')');
  t.eq(await p.evaluate(()=>[...document.querySelectorAll('.tabs a')].map(a=>a.textContent.trim())),['Home','Spese','Movimenti','Aggiungi','Conti'],'menu nell\'ordine Home, Spese, Movimenti, Aggiungi, Conti')};
