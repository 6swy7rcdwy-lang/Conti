// «A vostro favore» = soldi in arrivo. Dati inventati.
module.exports=async t=>{const p=await t.page();await p.goto(t.url);await p.waitForTimeout(1000);
  // 1. lettura PDF senza colonne Dare/Avere e importo senza segno: la causale decide
  const rows=['01/12/2026 01/12/2026 250,00 Bonifico a vs favore *BIANCHI LUCA RESTITUZIONE CENA','02/12/2026 02/12/2026 40,00 Bonifico a V/S favore VERDI ANNA','03/12/2026 03/12/2026 -650,00 Vs disposizione a favore di *NERI PAOLO AFFITTO','04/12/2026 04/12/2026 30,00 Pagamento POS BAR CENTRALE'];
  const r=await p.evaluate(txt=>T_.ev('fallbackParse')(txt).items.map(i=>i.type+' '+i.amount),rows.join('\n'));
  t.eq(r,['in 250','in 40','out 650','out 30'],'PDF: «a vs favore» è un\'entrata, «Vs disposizione a favore di» un\'uscita');
  // 2. nome del negozio: non «Vs Favore» ma chi manda i soldi
  const m=await p.evaluate(()=>['Bonifico a vs favore *BIANCHI LUCA RESTITUZIONE','BONIFICO A VOSTRO FAVORE DA BETA SPA STIPENDIO'].map(d=>T_.ev('merch')(d)));
  t.eq(m,['Bianchi Luca','Beta'],'merch: salta «a vs favore» e prende il nome');
  // 3. movimenti già salvati come spesa vengono corretti; le correzioni manuali no
  const out=await p.evaluate(()=>{const {S}=T_.g();S.tx.length=0;S.rule.length=0;
    S.tx.push({id:'f1',data:'2026-12-01',tipo:'uscita',importo:250,descrizione:'Bonifico a vs favore *BIANCHI LUCA RESTITUZIONE CENA',categoria:'Altro',conto:'A'},
      {id:'f2',data:'2026-12-02',tipo:'uscita',importo:80,descrizione:'Bonifico a vs favore *ROSSI SARA',categoria:'Altro',conto:'A',man:1},
      {id:'f3',data:'2026-12-03',tipo:'uscita',importo:650,descrizione:'Vs disposizione a favore di *NERI PAOLO AFFITTO',categoria:'Casa',conto:'A'});
    T_.ev('reconcile')();return S.tx.map(x=>x.id+' '+x.tipo+' '+x.categoria)});
  t.eq(out,['f1 entrata Rimborsi','f2 uscita Altro','f3 uscita Casa'],'reconcile: «a vs favore» salvato come spesa diventa entrata');
  // 4. formato «Movimenti» (uscite col «-», entrate senza segno, descrizione su più righe)
  const mv=['Movimenti','Data contabile Data valuta Importo Descrizione','16/12/2026 3.000,00 Saldo finale al 16/12/2026','15/12/2026 15/12/2026 90,00 Bonifico a vs favore *VERDI ANNA','Regalo compleanno','14/12/2026 14/12/2026 -300,00 Addebito rata mutuo *999/1 Scad.:14/12/2026','14/10/2026 14/10/2026 80.000,00 Erogazione mutuo *Accens. Mutuo 999','10/10/2026 10/10/2026 -500,00 Carta Oro ******1234 DIRECT ISSUING','09/10/2026 09/10/2026 -1,50 Comm. richiesta incasso SEPA B2C'];
  const r4=await p.evaluate(txt=>T_.ev('fallbackParse')(txt).items.map(i=>i.type+' '+i.amount),mv.join('\n'));
  t.eq(r4,['in 90','out 300','in 80000','out 500','out 1.5'],'formato con uscite «-»: gli importi senza segno sono entrate');
  const c4=await p.evaluate(()=>[['Carta Oro 1234 DIRECT ISSUING','uscita'],['Comm. richiesta incasso SEPA B2C','uscita'],['Interessi e competenze Liq.comp.','uscita'],['Erogazione mutuo Accens. Mutuo 999','entrata']].map(([d,t])=>T_.ev('classify')(d,t)));
  t.eq(c4,['Giroconto','Tasse','Tasse','Mutuo e prestiti'],'categorie: addebito carta, commissioni abbreviate, competenze, erogazione');
  // 5. stesso movimento da due estratti diversi dello stesso conto: ne resta uno; i pagamenti identici dello stesso estratto restano tutti
  const r5=await p.evaluate(()=>{const {S}=T_.g();S.tx.length=0;S.rule.length=0;S.acc.length=0;S.acc.push({id:'A',nome:'Banca',tipo:'corrente'},{id:'K',nome:'Carta',tipo:'carta'});S.doc.length=0;
    S.doc.push({id:'d1',nome:'globali.pdf',conto:'A',intestatario:'MARIO ROSSI'},{id:'d0',nome:'altro.pdf',conto:'K',intestatario:'ROSSI MARIO'},{id:'d2',nome:'stampa.pdf',conto:'A',intestatario:'QUOTA CONDOMINIALE'});
    const x=(id,o,data,tipo,imp,desc,extra={})=>S.tx.push({id,data,tipo,importo:imp,descrizione:desc,categoria:T_.ev('guessCat')(desc,tipo),conto:'A',origine:o,...extra});
    x('a1','d1','2026-11-16','uscita',800,'Pagamento utilizzo carte Carta Oro 1234 DIRECT ISSUING');
    x('a2','d1','2026-11-17','entrata',200,'Bonifico a Vostro favore Bonifico a vs favore VERDI ANNA rimborso');
    x('a3','d1','2026-11-20','uscita',5,'Pagamento POS BAR SOLE');x('a4','d1','2026-11-20','uscita',5,'Pagamento POS BAR SOLE');
    x('a5','d1','2026-12-09','uscita',150,'Vostra disposizione Vs dispos permanente a favore di AMM.NE VIA ROMA QUOTA CONDOMINIALE',{categoria:'Giroconto'});
    x('b1','d2','2026-11-16','uscita',800,'Carta Oro 1234 DIRECT ISSUING');
    x('b2','d2','2026-11-17','uscita',200,'Bonifico a vs favore VERDI ANNA rimborso');
    x('b3','d2','2026-11-20','uscita',5,'Effetti ritirati BAR SOLE');x('b4','d2','2026-11-20','uscita',5,'Effetti ritirati BAR SOLE');
    x('b5','d2','2026-12-09','uscita',150,'Vs dispos permanente a favore di AMM.NE VIA ROMA QUOTA CONDOMINIALE');
    x('b6','d2','2026-12-15','uscita',90,'Bonifico a vs favore VERDI ANNA');
    T_.ev('reconcile')();return S.tx.map(t=>t.id+' '+t.tipo+' '+t.categoria).sort()});
  t.eq(r5,['a1 uscita Carta di credito','a2 entrata Rimborsi','a3 uscita Ristoranti','a4 uscita Ristoranti','a5 uscita Casa','b6 entrata Altre entrate'],'doppioni tra estratti tolti, pagamenti identici dello stesso estratto tenuti, intestatario letto male ignorato');
  // 6. estratto conto che si apre con l'addebito della carta: resta un estratto conto (non una carta), segni giusti
  const r6=await p.evaluate(txt=>{const r=T_.ev('fallbackParse')(txt);return[r.kind,...r.items.map(i=>i.type+' '+i.amount)]},['Banca Esempio','Movimenti','Conto 123 conti correnti ROSSI MARIO','Saldo contabile 1.000,00','Data contabile Data valuta Importo Descrizione','17/12/2026 17/12/2026 -800,00 Bankamericard visa ****1 DIRECT ISSUING','17/12/2026 17/12/2026 1.900,00 Emolumenti BETA SPA','16/12/2026 16/12/2026 -50,00 Addebito diretto Luce Esempio'].join('\n'));
  t.eq(r6,['estratto conto','out 800','in 1900','out 50'],'estratto conto con l\'addebito carta in cima: non diventa una carta');
  // 7. la tredicesima non chiude la scadenza dello stipendio del mese
  const r7=await p.evaluate(()=>{const {S}=T_.g();S.tx.length=0;S.doc.length=0;S.rule.length=0;S.ric&&(S.ric.length=0);S.acc.length=0;S.acc.push({id:'A',nome:'Banca',tipo:'corrente'});
    for(const m of ['09','10','11'])S.tx.push({id:'s'+m,data:'2026-'+m+'-27',tipo:'entrata',importo:2000,descrizione:'Emolumenti BETA SPA stipendio',categoria:'Stipendio',conto:'A'});
    S.tx.push({id:'x12',data:'2026-12-15',tipo:'entrata',importo:1900,descrizione:'Emolumenti BETA SPA ACCREDITO MENS. AGG. DI DICEMBRE',categoria:'Stipendio',conto:'A'});
    const it=T_.ev('ricDetect')().find(r=>r.tipo==='entrata');return it?[it.ids?[...it.ids].includes('x12'):(it.txs||[]).some(x=>x.id==='x12')]:['nessuna']});
  t.eq(r7,[false],'la tredicesima non conta come stipendio del mese');
  // 8. saldo della carta: spese nel mese N (estratto della carta), addebito sul conto nel mese N+1
  const r8=await p.evaluate(()=>{const {S}=T_.g(),E=T_.ev;S.tx.length=0;S.doc.length=0;S.rule.length=0;S.acc.length=0;S.acc.push({id:'A',nome:'Banca',tipo:'corrente'});
    const deb={id:'d1',data:'2026-11-16',tipo:'uscita',importo:700,descrizione:'Pagamento utilizzo carte Carta Oro ****1 DIRECT ISSUING',categoria:'Giroconto',conto:'A',origine:'db'};
    const st=()=>S.tx.map(t=>t.id+' '+t.importo+' '+t.categoria+(t.id.startsWith('cdx-')?' '+t.data:'')).sort().join(', ');
    S.tx.push(deb);E('reconcile')();const a=st();
    S.acc.push({id:'K',nome:'Carta di credito',tipo:'carta'});
    S.tx.push({id:'k1',data:'2026-10-05',tipo:'uscita',importo:400,descrizione:'Pagamento POS Bar Sole',categoria:'Ristoranti',conto:'K',origine:'dk'},{id:'k2',data:'2026-10-28',tipo:'uscita',importo:250,descrizione:'Negozio Uno',categoria:'Shopping',conto:'K',origine:'dk'},{id:'k0',data:'2026-10-02',tipo:'entrata',importo:900,descrizione:'Addebito in c/c',categoria:'Giroconto',conto:'K',origine:'dk'});
    E('reconcile')();const b=st();
    S.tx.push({id:'k3',data:'2026-10-29',tipo:'uscita',importo:50,descrizione:'Negozio Due',categoria:'Shopping',conto:'K',origine:'dk'});E('reconcile')();const c=st();
    return[a,b,c]});
  t.eq(r8,['d1 700 Carta di credito','cdx-d1 50 Carta di credito 2026-10-28, d1 700 Giroconto, k0 900 Giroconto, k1 400 Ristoranti, k2 250 Shopping','d1 700 Giroconto, k0 900 Giroconto, k1 400 Ristoranti, k2 250 Shopping, k3 50 Shopping'],'saldo carta: senza estratto è spesa, con estratto è giroconto, la differenza diventa spesa e sparisce quando arriva il movimento mancante');
};
