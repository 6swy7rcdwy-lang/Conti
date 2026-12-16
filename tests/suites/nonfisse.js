// Spese non fisse: rate, mutuo, affitto, bollette e assicurazioni non finiscono mai tra le non fisse,
// anche quando non sono abbinate a una ricorrenza (es. una rata in più o un pagamento annuale). Dati inventati.
module.exports=async t=>{const p=await t.page();await p.goto(t.url);await p.waitForTimeout(1000);
  const r=await p.evaluate(()=>{const {S}=T_.g();const E=T_.ev;let i=0;S.acc.length=0;S.acc.push({id:'A',nome:'Banca Uno',tipo:'conto'});S.doc.length=0;S.rule.length=0;S.ric&&(S.ric.length=0);S.tx.length=0;
    const tx=(data,imp,desc,cat)=>S.tx.push({id:'n'+(++i),data,tipo:'uscita',importo:imp,descrizione:desc,categoria:cat||E('guessCat')(desc,'uscita'),conto:'A'});
    for(const m of ['06','07','08','09','10','11']){tx(`2026-${m}-03`,62.4,'Pagamento POS Supermercato Centro');tx(`2026-${m}-12`,25,'Pagamento POS Pizzeria Da Gino','Ristoranti');
      tx(`2026-${m}-20`,233.24,'Addebito rata mutuo n. 123456','Rate e prestiti');tx(`2026-${m}-28`,80,'Addebito SDD Luce Gas Italia bolletta','Bollette');
      S.tx.push({id:'in'+m,data:`2026-${m}-27`,tipo:'entrata',importo:1800,descrizione:'Accredito stipendio ACME SRL',categoria:'Stipendio',conto:'A'})}
    tx('2026-10-21',233.24,'Addebito rata mutuo n. 123456 copia','Rate e prestiti');   // rata in più, non abbinata
    tx('2026-09-15',96,'Rata finanziamento elettrodomestico','Altro');                  // rata con categoria sbagliata
    tx('2026-08-10',240,'Pagamento polizza assicurazione auto','Trasporti');            // annuale
    tx('2026-07-05',180,'Bonifico affitto box luglio','Casa');                       // un bonifico d'affitto da solo non basta: resta non fisso finché non si ripete
    tx('2026-10-02',150,'Bonifico a Mario Bianchi rata condominio','Altro');        // bonifico a una persona: non si forza tra le fisse
    tx('2026-11-07',140,'Pagamento TARI comune','Bollette');
    const R=E('ricAll')(),V0=E('varAvg')([]),VA=E('varAvg')(R),C=E('varCats')(VA),C0=E('varCats')(V0);
    return{cats:C.map(x=>x.c),sum:C.reduce((a,x)=>a+x.v,0),v:VA.v,xf:VA.xf,xl:VA.xl.map(x=>x.name.toLowerCase()),n:VA.use.length,
      rate:C.find(x=>x.c==='Rate e prestiti'),boll:C.find(x=>x.c==='Bollette'),
      plan:E('monthPlan')(R,VA).outExp,c0:C0.map(x=>x.c),v0:V0.v,xf0:V0.xf,p0:E('monthPlan')([],V0).outExp}});
  t.eq(r.n,6,'stima su 6 mesi interi');
  t.ok(!r.cats.includes('Rate e prestiti'),'nessuna rata tra le non fisse ('+r.cats.join(', ')+')');
  t.ok(!r.cats.includes('Bollette'),'nessuna bolletta tra le non fisse');
  t.ok(r.cats.includes('Spesa')&&r.cats.includes('Ristoranti'),'spesa e ristoranti restano non fisse');
  t.ok(!r.cats.includes('Trasporti'),'assicurazione non è non fissa ('+r.cats.join(', ')+')');
  t.eq(r.sum,r.v,'la lista delle non fisse somma alla stima');
  t.eq(r.v,6240+2500+2500,'non fisse: spesa, pizzeria e il bonifico a una persona (62,40 + 25,00 + 150/6 al mese)');
  t.ok(r.plan>0,'la previsione del mese tiene conto delle fisse');
  // anche senza nessuna ricorrenza riconosciuta, rate, bollette, affitto e assicurazioni restano fisse
  t.eq(r.c0.slice().sort(),['Altro','Casa','Ristoranti','Spesa'],'senza ricorrenze: tra le non fisse solo spesa e ristoranti ('+r.c0.join(', ')+')');
  t.eq(r.v0,8740+Math.round((18000+15000)/6),'senza ricorrenze: la stima delle non fisse non cambia');
  const X0=Math.round((23324*7+8000*6+9600+24000+14000)/6);t.ok(Math.abs(r.xf0-X0)<=2,`senza ricorrenze: rate e bollette contano tra le fisse, in media al mese (${r.xf0} ≈ ${X0})`);
  t.eq(r.p0,0,'senza ricorrenze: «Fisse ancora da pagare» resta uguale alle scadenze (nessuna), le fisse non abbinate non si aggiungono');};
