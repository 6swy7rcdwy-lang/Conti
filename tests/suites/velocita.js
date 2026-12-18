// Velocità: con molti movimenti un ridisegno completo resta rapido, e i calcoli tenuti in memoria
// durante il ridisegno danno esattamente le stesse pagine del calcolo rifatto ogni volta.
// Solo dati inventati.
module.exports=async t=>{const p=await t.page();await p.goto(t.url);await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>T_.ev(`(()=>{mode='local';let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647;
    S.acc=[{id:'a1',nome:'Conto A',tipo:'corrente'},{id:'a2',nome:'Conto B',tipo:'corrente'},{id:'a3',nome:'Carta',tipo:'carta'},{id:'a4',nome:'Telepass',tipo:'telepass'}];S.tx=[];S.doc=[];S.rule=[];S.ric=[];
    const cats=['Spesa','Ristoranti','Trasporti','Bollette','Abbonamenti','Casa','Salute','Altro','Giroconto'],shops=['Supermercato Uno','Negozio Due','Discount Tre','Streaming Esempio','Musica Esempio','Luce Esempio','Benzina Esempio','Shop Online','Bar Esempio','Bonifico giroconto'];
    const now=new Date();for(let i=0;i<3000;i++){const d=new Date(now-r()*730*864e5).toISOString().slice(0,10),out=r()<0.85;
      S.tx.push({id:'x'+i,data:d,tipo:out?'uscita':'entrata',importo:Math.round(r()*15000)/100,descrizione:out?shops[i%10]+' pagamento pos':(i%3?'Stipendio':'Bonifico giroconto'),categoria:out?cats[i%9]:(i%3?'Stipendio':'Giroconto'),conto:'a'+(1+i%4),contoDest:'',nota:'',documento:''})}
    for(let i=0;i<40;i++){const o=S.tx[i*7];if(o.tipo==='uscita')S.tx.push({...o,id:'g'+i,tipo:'entrata',conto:o.conto==='a1'?'a2':'a1',categoria:'Giroconto'})}
    const H=()=>[...document.querySelectorAll('main .view')].map(v=>v.innerHTML).join('');const start=cur,diff=[],T=[];
    for(const k of [0,-2]){cur=addM(start,k);renderAll0();const a=H();const t0=performance.now();renderAll();T.push(performance.now()-t0);if(H()!==a)diff.push(cur)}
    cur=start;renderAll();return{diff,ms:Math.round(Math.max(...T))}})()`));
  t.eq(r.diff,[],'i calcoli tenuti in memoria danno le stesse pagine');
  t.ok(r.ms<2000,`ridisegno completo con 3.000 movimenti in meno di 2 s (${r.ms} ms)`)};
