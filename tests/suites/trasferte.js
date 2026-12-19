// Trasferte e rimborsi: spese anticipate fuori dalle spese, rimborso con bonifico o dentro lo stipendio, differenze; lettura della busta paga.
// Solo dati inventati.
module.exports=async t=>{const p=await t.page();await p.goto(t.url);await p.waitForTimeout(1000);
  const run=f=>p.evaluate(f);
  await run(()=>{const {S}=T_.g();T_.ev("mode='local'");S.acc.length=0;S.acc.push({id:'A',nome:'Banca Uno',tipo:'corrente'},{id:'B',nome:'Carta',tipo:'corrente'});S.doc.length=0;S.rule.length=0;S.ric=[];S.tx.length=0;let i=0;
    window.tx_=(data,tipo,imp,desc,cat,conto)=>{const o={id:'x'+(++i),data,tipo,importo:imp,descrizione:desc,categoria:cat,conto:conto||'A'};S.tx.push(o);return o.id};
    for(const m of ['01','02','03'])tx_(`2026-${m}-27`,'entrata',2000,'Accredito stipendio ACME SRL','Stipendio');
    window.ids_=[tx_('2026-02-10','uscita',300,'Hotel Centrale','Viaggi','B'),tx_('2026-02-10','uscita',120,'Trenitalia','Trasporti'),tx_('2026-02-11','uscita',80,'Trattoria Da Mario','Ristoranti')];
    tx_('2026-02-11','uscita',50,'Supermercato Uno','Spesa');tx_('2026-02-12','uscita',40,'Bar Stazione','Ristoranti');tx_('2026-02-25','uscita',60,'Libreria','Svago')});
  const st=()=>run(()=>{const ms=T_.ms;const E=T_.ev;const tr=E('tripList')().map(x=>({nome:x.nome,...(s=>({E:s.E,R:s.R,due:s.due,chiusa:s.chiusa}))(E('tripStat')(x))}));
    return{feb:[ms('2026-02').out,ms('2026-02').inc],mar:[ms('2026-03').out,ms('2026-03').inc],tr,trx:T_.g().S.tx.filter(x=>x.id.startsWith('trx-')).map(x=>[x.tipo,x.importo,x.data,x.categoria])}});
  const base=await st();
  t.eq(base.feb,[65000,200000],'senza trasferta: a febbraio 650 € di spese');
  // 1) tre spese segnate «da rimborsare»
  await run(()=>{const {S}=T_.g();S.ric.push({k:'trip:T1',v:'trip',r:{nome:'Trasferta Milano',creata:'2026-02-10',chiusa:false}});for(const t of S.tx)if(ids_.includes(t.id))t.tr='T1';T_.ev('reconcile')()});
  let s=await st();
  t.eq(s.feb,[15000,200000],'spese della trasferta fuori dalle spese di febbraio (650 − 500)');
  t.eq(s.tr,[{nome:'Trasferta Milano',E:50000,R:0,due:50000,chiusa:false}],'trasferta aperta: 500 € da ricevere');
  t.eq(await run(()=>Object.keys(T_.ev('pairs')()).length),0,'le spese anticipate non diventano giroconti');
  // 2) rimborso con bonifico dello stesso importo: abbinato da solo, non è un'entrata, la trasferta si chiude
  await run(()=>{window.rb_=tx_('2026-03-10','entrata',500,'Bonifico a vostro favore ACME SRL','Altre entrate');T_.ev('reconcile')()});
  s=await st();
  t.eq([s.mar,s.tr[0].chiusa,s.trx],[[0,200000],true,[]],'bonifico di 500 €: abbinato, non conta come entrata, trasferta chiusa in pari');
  // 3) rimborso più basso + chiusura a mano: la differenza è una spesa, nella categoria più pesante, alla data dell'ultima spesa
  await run(()=>{const {S}=T_.g();const r=S.tx.find(x=>x.id===rb_);r.importo=450;T_.ev('reconcile')()});
  s=await st();t.eq([s.tr[0].due,s.tr[0].chiusa],[5000,false],'rimborso di 450: restano 50 € da ricevere');
  await run(()=>{const {S}=T_.g();S.ric.find(x=>x.k==='trip:T1').r.chiusa=true;T_.ev('reconcile')()});
  s=await st();t.eq([s.trx,s.feb[0]],[[['uscita',50,'2026-02-11','Viaggi']],20000],'chiusa a mano: 50 € a tuo carico in Viaggi, a febbraio');
  // 4) rimborso più alto: l'eccedenza è un'entrata
  await run(()=>{const {S}=T_.g();S.ric.find(x=>x.k==='trip:T1').r.chiusa=false;S.tx.find(x=>x.id===rb_).importo=520;T_.ev('reconcile')()});
  s=await st();t.eq([s.trx,s.mar[1],s.feb[0]],[[['entrata',20,'2026-03-10','Altre entrate']],202000,15000],'rimborso di 520: 20 € in più contano come entrata a marzo');
  // 5) rimborso dentro lo stipendio: niente bonifico, stipendio di marzo più alto del solito
  await run(()=>{const {S}=T_.g();S.tx.splice(S.tx.findIndex(x=>x.id===rb_),1);S.tx.find(x=>x.data==='2026-03-27').importo=2500;T_.ev('reconcile')()});
  const ask=await run(()=>{const a=T_.ev('tripAsk')();return a&&[a.s.data,a.ex,a.prop]});
  t.eq(ask,['2026-03-27',50000,50000],'stipendio di marzo 500 € più alto: chiede se c\'è il rimborso e propone 500 €');
  await run(()=>{const {S}=T_.g();const sal=S.tx.find(x=>x.data==='2026-03-27');sal.tr='T1';sal.trv=500;T_.ev('reconcile')()});
  s=await st();t.eq([s.mar[1],s.tr[0].chiusa,s.trx],[200000,true,[]],'«Sì»: dello stipendio conta 2.000 €, trasferta chiusa');
  t.eq(await run(()=>T_.ev('tripAsk')()),null,'dopo la risposta non chiede più');
  // 6) eliminare la trasferta riporta tutto com'era
  await run(()=>{const {S}=T_.g();S.ric=S.ric.filter(x=>x.k!=='trip:T1');T_.g().S.ric=S.ric;T_.ev('S.ric=T_.g().S.ric')});
  await run(()=>{const {S}=T_.g();S.ric=[];T_.ev('reconcile')()});s=await st();
  t.eq([s.feb,s.mar[1],s.trx],[[65000,200000],250000,[]],'trasferta eliminata: spese e stipendio tornano normali');
  // 7) la scheda del movimento e il riquadro in Home si disegnano
  await run(()=>{const {S}=T_.g();S.ric.push({k:'trip:T2',v:'trip',r:{nome:'Trasferta Roma',creata:'2026-02-10',chiusa:false}});S.tx.find(x=>x.id===ids_[0]).tr='T2';T_.ev('reconcile')();T_.ev('renderAll')();T_.ev('txSheet')(ids_[1])});
  t.ok(await p.$eval('#shBody',e=>/Da rimborsare/.test(e.textContent)),'scheda del movimento: pulsante «Da rimborsare»');
  t.ok(await p.$eval('#tripBox',e=>!e.hidden&&/Trasferta Roma/.test(e.textContent)&&/300,00/.test(e.textContent)),'Home: «Rimborsi da ricevere» con la trasferta aperta');
  await run(()=>T_.ev('tripSheet')('T2'));
  t.ok(await p.$eval('#shBody',e=>e.querySelectorAll('.tsug input').length===4),'scheda della trasferta: propone le altre 4 spese di quei giorni');
  // 8) busta paga: righe inventate come le legge pdf.js (colonne Trattenute e Competenze)
  const bp=await run(()=>{const R=(y,...a)=>a.map(([s,x,w])=>({s,x,y,w:w||String(s).length*4}));const rows=[
      R(700,['Aprile 2026',430,46],['30-04-2026',432,40]),
      R(600,['VOCIsVARIABILIsDELsMESE',86,77],['TRATTENUTE',448,36],['COMPETENZE',518,37]),
      R(590,['Z00020',39,27],['Retribuzione Ordinaria',69,82],['2.000,00',537,32]),
      R(580,['002646',39,27],['Rimborso spese',69,56],['300,00',544,25]),
      R(570,['002600',39,27],['Indennità chilometrica',69,80],['50,00',549,20]),
      R(560,['000657',39,27],['Indennità di trasferta',69,76],['40,00',549,20]),
      R(550,['Z00000',39,27],['Contributo IVS',69,53],['2.040,00',284,31],['187,48',469,24]),
      R(540,['F02000',39,27],['Imponibile IRPEF',69,63],['1.852,52',284,31]),
      R(530,['F03020',39,27],['Ritenute IRPEF',69,55],['300,00',469,24]),
      R(520,['F09110',39,27],['Addizionale regionale',69,77],['Residuo',322,29],['200,00',402,25],['20,00',473,20]),
      R(510,['Ferie',30,19],['10,00000',122,34],['160,00000',188,38],['40,00000',252,33],['130,00000',317,37],['ORE',374,16]),
      R(500,['TOTALEsCOMPETENZE',423,57],['2.390,00',547,31]),
      R(490,['TOTALEsTRATTENUTE',424,54],['507,48',547,31]),
      R(480,['ARROTONDAMENTO',425,52],['0,48',562,16]),
      R(470,['NETTOsDELsMESE',487,47]),R(460,['1.883,00',510,44],['€',557,6])];
    const text=rows.map(r=>r.map(i=>i.s).join('  ')).join('\n')+'\nIRPEF';const E=T_.ev;const x=E('payParse')(rows,text),g=E('payGroups')(x);
    return{is:E('isPay')(text),per:x.periodo,netto:x.netto,ok:x.ok,ferie:x.ferie,rimb:g.rimb,lordo:g.lordo,tr:g.tr,grp:g.gc.map(y=>y.k)}});
  const ps=await run(()=>{const E=T_.ev,{S}=T_.g();const mk=(per,base,rimb)=>({periodo:per,netto:base*0.75+rimb,comp:[{desc:'Retribuzione Ordinaria',v:base},...(rimb?[{desc:'Rimborso spese',v:rimb}]:[])],tratt:[{desc:'Ritenute IRPEF',v:base*0.15},{desc:'Contributo IVS',v:base*0.1}],ferie:100,ferieG:40,unit:'ore',info:{tfr:100}});
    S.ric=[{k:'pay:2026-01',v:'pay',r:mk('2026-01',2000,0)},{k:'pay:2026-02',v:'pay',r:mk('2026-02',2100,300)},{k:'pay:2026-03',v:'pay',r:mk('2026-03',2100,100)}];const s=E('payStats')('2026');
    return[s.n,s.base0,s.base1,s.rimb,s.rimbN,s.tax,s.tfr,s.ferieG,Math.round(s.netVero*100)/100]});
  t.eq(ps,[3,2000,2100,400,2,1550,300,40,1550],'statistiche dell\'anno: aumento 2.000→2.100, rimborsi 400 in 2 mesi, tasse, TFR, ferie godute, netto vero medio');
  t.eq(bp,{is:true,per:'2026-04',netto:1883,ok:true,ferie:130,rimb:350,lordo:2390,tr:507.48,grp:['base','rimb','tras']},'busta paga: netto, totali che tornano, ferie, rimborsi spese 350 € (spese + km), trasferta a parte');
  // 9) Libro Unico (LUL): competenze prima delle trattenute, codice dentro la descrizione, totali e netto sotto l'etichetta (dati inventati)
  const lul=await run(()=>{const R=(y,...a)=>a.map(([s,x,w])=>({s,x,y,w}));const rows=[
      R(800,['COGNOME E NOME',227,47],['S.',478,4]),R(790,['000123',195,28],['ROSSI',228,25],['ANNA',258,20]),
      R(785,['DIV.ORARIO',24,29]),R(784,['108',281,14],['50,00',545,24]),R(783,['173,00',27,28]),
      R(770,['FERIE',22,24],['10,00',89,24],['100,00',137,29],['40,00',190,29],['70,00',252,24]),
      R(760,['CODICE',26,22],['DESCRIZIONE',120,40],['COMPETENZE',438,41],['TRATTENUTE',513,40]),
      R(750,['300 RETRIBUZIONE DEL',36,96],['MESE',137,19],['173,00',315,28],['11,5607',382,33],['2.000,00',454,38]),
      R(740,['304 PERMESSI ROL/PAR',36,96],['4,00',324,19],['46,24',468,24]),
      R(730,['320 ASSENZE',36,53],['4,00',324,19],['46,24',545,24]),
      R(720,['563 TR-NAZ (23,49 FF)',36,101],['1,00',324,19],['23,49',468,24]),
      R(715,['6584 BUONO VITTO',31,80],['11,00',319,24],['88,00',391,24]),
      R(710,['844 RIMBORSO SPESE',36,87],['30,00',468,24]),
      R(700,['1001 INPS',31,44],['9,490',243,24],['2.000,00',300,43],['189,80',540,29]),
      R(695,['1401 INAIL',31,48],['0,00',550,19]),
      R(690,['IMPONIBILE MESE',38,44],['IMPOSTA NETTA',299,40]),R(680,['1.810,20',55,39],['250,00',319,29],['250,00',540,29]),
      R(670,['QUOTA MESE',160,32],['TOTALE',442,19],['TOTALE',520,19]),R(660,['150,00',180,29],['2.099,73',454,38],['486,04',540,29]),
      R(650,['ARROTONDAMENTO M.P.',422,61],['NETTO',523,17]),R(640,['0370962',36,34],['0,20',473,19],['1.613,50',531,38]),
      R(630,['ARROTONDAMENTO MESE',422,64],['MESE E ANNO',518,34]),R(620,['Conservazione',30,38],['0,01',473,19],['GIUGNO 2026',507,62])];
    const text=rows.map(r=>r.map(i=>i.s).join('  ')).join('\n')+'\nTFR';window.__lul={rows,text};const E=T_.ev;const x=E('payParse')(rows,text),g=E('payGroups')(x);
    return{is:E('isPay')(text),per:x.periodo,chi:x.chi,netto:x.netto,ok:x.ok,ferie:[x.ferie,x.ferieG,x.unit],tfr:x.info.tfr,oreG:x.oreG,gg:[E('payGG')(40.33,x.oreG),E('payGG')(20,8),E('payGG')(114,8)],lordo:g.lordo,tr:g.tr,gc:g.gc.map(y=>y.k),gt:g.gt.map(y=>y.k)}});
  t.eq(lul,{is:true,per:'2026-06',chi:'Rossi Anna',netto:1613.5,ok:true,ferie:[70,40,'ore'],tfr:150,oreG:8,gg:['(5 giorni)','(2,5 giorni)','(14,5 giorni)'],lordo:2053.49,tr:439.8,gc:['base','rimb','tras'],gt:['irpef','inps']},'busta paga LUL: nome, netto e totali sotto l\'etichetta, IRPEF senza descrizione, ore al giorno dal divisore orario e ore di permesso in giorni, permessi e assenze che si annullano, trasferta «TR-»');
  // 10) busta paga di un'altra persona: tenuta a parte, niente doppioni se la ricarichi, le tue restano quelle del resoconto
  const pp=await run(()=>{const E=T_.ev,{S}=T_.g();const d0=S.doc;S.doc=[{id:'d1',conto:'Conto prova',intestatario:'Bianchi Luca',tipo:'Banca'}];
    const mk=(per,chi,n)=>({chi,periodo:per,netto:n,ok:true,comp:[{desc:'Retribuzione Ordinaria',v:n+300}],tratt:[{desc:'Ritenute IRPEF',v:300}],info:{}});
    S.ric=[{k:'pay:2026-05',v:'pay',r:mk('2026-05','',1500)},{k:'pay:2026-06',v:'pay',r:mk('2026-06','',1500)}];
    const k1=E('payStore')(mk('2026-06','Rossi Anna',1613.5)),k2=E('payStore')(mk('2026-06','Rossi Anna',1613.5)),k3=E('payStore')(mk('2026-06','Luca Bianchi',1550));
    E('renderPay')();const seg=document.querySelector('#payStats').textContent;
    const r=[k1,k2,k3,E('payAll')().length,E('payAll')('*').length,E('payAll')().at(-1).netto,E('payStats')('2026').n,E('payStats')('2026','rossi-anna').n,/Rossi Anna/.test(seg)&&/Le tue/.test(seg)];S.doc=d0;S.ric=[];return r});
  t.eq(pp,['pay:2026-06~rossi-anna','pay:2026-06~rossi-anna','pay:2026-06',2,3,1550,2,1,true],'buste paga di un\'altra persona: a parte, senza doppioni; la tua di giugno sostituisce quella vecchia');
  // 11) il PDF della busta paga resta nell'app e si riapre dal riassunto, come gli estratti conto (eval solo fuori dalle attese: la CSP lo blocca dopo un await)
  await run(()=>{const E=T_.ev;window.__m0=T_.g().mode;E("mode='local'");T_.g().S.ric=[];window.__f={imp:E('payImport'),idb:E('idb'),sheet:E('paySheet'),close:E('closeSheet'),docs:E('payDocs')}});
  const pdf=await run(async()=>{const F=window.__f,{S}=T_.g();await F.imp({bytes:new Uint8Array([37,80,68,70,45,49]),single:false},window.__lul);const k=S.ric[0].k;const by=await F.idb.get('pdf:bp:'+k);
    F.sheet(k);const btn=!!document.querySelector('#shBody [data-payopen]');F.close();const r=[k,S.ric[0].r.pdf,by&&by.length,btn,F.docs().length];await F.idb.del('pdf:bp:'+k);S.ric.length=0;return r});
  await run(()=>T_.ev('mode='+JSON.stringify(window.__m0)));
  t.eq(pdf,['pay:2026-06',true,6,true,1],'busta paga: il PDF resta nell\'app, «Apri il PDF» nel riassunto, va nella sincronizzazione dei PDF');
};
