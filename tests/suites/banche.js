// Formati di esportazione (CSV ed Excel) delle banche italiane più diffuse.
// I file sono inventati: le colonne seguono i formati descritti da progetti open source che li importano, i movimenti sono finti.
const zlib=require('zlib');const mkpdf=require('../dati/mkpdf.js');
// .xlsx minimo: zip con fogli XML, celle numeriche per date (seriali Excel) e importi
function xlsx(rows,{compress=true}={}){const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');const ss=[];const si=s=>{let i=ss.indexOf(s);if(i<0){ss.push(s);i=ss.length-1}return i};
  const L=n=>{let s='';n++;while(n){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
  const sheet='<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+rows.map((r,y)=>`<row r="${y+1}">`+r.map((v,x)=>v===''||v==null?'':typeof v==='number'?`<c r="${L(x)}${y+1}"><v>${v}</v></c>`:`<c r="${L(x)}${y+1}" t="s"><v>${si(v)}</v></c>`).join('')+'</row>').join('')+'</sheetData></worksheet>';
  const files={'[Content_Types].xml':'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
    'xl/workbook.xml':'<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Movimenti" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/foglio1.xml"/></Relationships>',
    'xl/worksheets/foglio1.xml':sheet,
    'xl/sharedStrings.xml':'<?xml version="1.0" encoding="UTF-8"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+ss.map(s=>`<si><t xml:space="preserve">${esc(s)}</t></si>`).join('')+'</sst>'};
  const parts=[],cen=[];let off=0;
  for(const [name,txt] of Object.entries(files)){const raw=Buffer.from(txt,'utf8'),data=compress?zlib.deflateRawSync(raw):raw,nm=Buffer.from(name);const crc=zlib.crc32?zlib.crc32(raw):0;
    const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(compress?8:0,8);h.writeUInt32LE(crc>>>0,14);h.writeUInt32LE(data.length,18);h.writeUInt32LE(raw.length,22);h.writeUInt16LE(nm.length,26);
    const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(compress?8:0,10);c.writeUInt32LE(crc>>>0,16);c.writeUInt32LE(data.length,20);c.writeUInt32LE(raw.length,24);c.writeUInt16LE(nm.length,28);c.writeUInt32LE(off,42);
    parts.push(h,nm,data);cen.push(c,nm);off+=30+nm.length+data.length}
  const cd=Buffer.concat(cen),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(cen.length/2,8);e.writeUInt16LE(cen.length/2,10);e.writeUInt32LE(cd.length,12);e.writeUInt32LE(off,16);
  return Buffer.concat([...parts,cd,e])}
const ser=d=>{const [y,m,g]=d.split('-').map(Number);return Math.round((Date.UTC(y,m-1,g)-Date.UTC(1899,11,30))/864e5)};
const CASI=[
 {nome:'Intesa Sanpaolo (Excel)',file:'ListaMovimenti_Intesa.xlsx',rows:[['Intesa Sanpaolo - Lista movimenti'],['Conto','100000/1000 - Conto di prova'],['Periodo','01/11/2026 - 30/11/2026'],[],['Data contabile','Data valuta','Descrizione','Accrediti','Addebiti','Descrizione estesa'],
   [ser('2026-11-03'),ser('2026-11-03'),'Pagamento POS',null,23.4,'PAGAMENTO POS ESSELUNGA MILANO'],[ser('2026-11-05'),ser('2026-11-05'),'Bonifico in entrata',1650,null,'BONIFICO DA ACME SRL STIPENDIO NOVEMBRE'],[ser('2026-11-10'),ser('2026-11-10'),'Addebito SDD',null,1234.56,'ADDEBITO SDD RATA MUTUO 12/2026']],
   n:3,inc:1650,out:1257.96,banca:'Intesa Sanpaolo',cat:{'ESSELUNGA':'Spesa','STIPENDIO':'Stipendio','RATA MUTUO':'Rate e prestiti'}},
 {nome:'Intesa Sanpaolo (CSV, accenti Windows)',file:'movimenti_intesa.csv',latin1:true,text:'Data operazione;Data valuta;Descrizione;Ordinante/Beneficiario;Importo;Causale\n02/11/2026;02/11/2026;Pagamento POS;Caffè Società Sportiva;-3,50;POS\n04/11/2026;04/11/2026;Bonifico;Rossi Immobiliare S.r.l.;-750,00;Canone di locazione novembre\n06/11/2026;06/11/2026;Accredito;INPS;980,00;Pensione\n',
   n:3,inc:980,out:753.5,banca:'Intesa Sanpaolo',cat:{'Caffè':'Ristoranti'},desc:'Caffè Società'},
 {nome:'UniCredit (Dare/Avere)',file:'unicredit_movimenti.csv',text:'Data;Data valuta;Causale;Descrizione;Dare;Avere\n03/11/2026;03/11/2026;PAGAMENTO CARTA;NETFLIX.COM;12,99;\n07/11/2026;07/11/2026;BONIFICO A VOSTRO FAVORE;BETA SPA EMOLUMENTI;;2.100,00\n09/11/2026;09/11/2026;PRELIEVO BANCOMAT;ATM MILANO;100,00;\n',
   n:3,inc:2100,out:112.99,banca:'UniCredit',cat:{'NETFLIX':'Abbonamenti','EMOLUMENTI':'Stipendio','PRELIEVO':'Contanti'}},
 {nome:'BancoPosta (Excel, intestazione alla riga 12)',file:'ListaMovimentiBancoPosta.xlsx',rows:[['Poste Italiane'],['Lista movimenti'],[' Conto BancoPosta n.','000000000'],[' Intestato a','MARIO ROSSI'],[' Tipo(operazioni)','Tutte'],[' Dal','01/11/2026'],[' Al','30/11/2026'],[],[],[],[],
   ['Data Contabile','Data Valuta','Addebiti','Accrediti','Descrizione operazioni'],[ser('2026-11-02'),ser('2026-11-02'),'45,10','','PAGAMENTO POSTAMAT CONAD'],[ser('2026-11-15'),ser('2026-11-15'),'','1.300,00','ACCREDITO STIPENDIO GAMMA SRL'],[ser('2026-11-20'),ser('2026-11-20'),'89,90','','ADDEBITO DIRETTO ENEL ENERGIA']],
   n:3,inc:1300,out:135,banca:'BancoPosta',cat:{'CONAD':'Spesa','ENEL':'Bollette'}},
 {nome:'BPER',file:'bper_lista_movimenti.csv',text:'Data operazione;Data valuta;Causale ABI;Descrizione;Importo\n05/11/2026;05/11/2026;43;PAGAMENTO POS AUTOGRILL;-8,40\n12/11/2026;12/11/2026;48;BONIFICO DA DELTA SRL STIPENDIO;1.780,00\n18/11/2026;18/11/2026;50;ADDEBITO TIM;-29,90\n',
   n:3,inc:1780,out:38.3,banca:'BPER',cat:{'AUTOGRILL':'Ristoranti','TIM':'Bollette'}},
 {nome:'Banco BPM',file:'movimenti_banco_bpm.csv',text:'Data;Descrizione;Importo;Divisa\n01/11/2026;PAGAMENTO CARTA ZARA ITALIA;-59,90;EUR\n10/11/2026;STORNO PAGAMENTO ZARA ITALIA;59,90;EUR\n15/11/2026;BONIFICO A FAVORE DI BIANCHI LUCA REGALO;-50,00;EUR\n',
   n:3,inc:59.9,out:109.9,banca:'Banco BPM',cat:{'STORNO':'Rimborsi'}},
 {nome:'ING (Uscite/Entrate con migliaia)',file:'ING_movimenti.csv',text:'Data contabile;Data valuta;Uscite;Entrate;Causale;Descrizione operazione\n04/11/2026;04/11/2026;1.250,00;;Bonifico;AFFITTO NOVEMBRE\n08/11/2026;08/11/2026;;25,00;Accredito;CASHBACK\n',
   n:2,inc:25,out:1250,banca:'ING'},
 {nome:'Hype',file:'hype_movimenti.csv',text:'Data operazione;Data contabile;Tipologia;Nome;Descrizione;Importo ( € )\n2026-11-02;2026-11-02;Pagamento;Spotify;Abbonamento;-10,99\n2026-11-03;2026-11-03;Ricarica;Ricarica carta;Da conto;100,00\n',
   n:2,inc:100,out:10.99,banca:'Hype',cat:{'Spotify':'Abbonamenti'}},
 {nome:'Fineco (Excel)',file:'movimenti_fineco.xlsx',rows:[['Conto Corrente: 0000000 Intestazione: CONTO DI PROVA'],['Periodo dal: 01/11/2026 al: 30/11/2026'],[],['Data_Operazione','Data_Valuta','Entrate','Uscite','Descrizione','Descrizione_Completa','Stato','Moneymap'],
   ['03/11/2026','03/11/2026','',-35.2,'Pagamento Visa Debit','COOP LOMBARDIA','Contabilizzato','Spesa'],['05/11/2026','05/11/2026',1500,'','Bonifico','BONIFICO SEPA DA OMEGA SRL STIPENDIO','Contabilizzato','Stipendio']],
   n:2,inc:1500,out:35.2,banca:'Fineco',nonCompresso:true},
 {nome:'Colonna unica "Addebiti/Accrediti"',file:'credem_movimenti.csv',text:'Data;Valuta;Descrizione;Addebiti/Accrediti\n02/11/2026;02/11/2026;PAGAMENTO POS FARMACIA CENTRALE;-18,00\n03/11/2026;03/11/2026;BONIFICO DA ZETA SRL;250,00\n',
   n:2,inc:250,out:18,banca:'Credem',cat:{'FARMACIA':'Salute'}},
 {nome:'Carta con segno D/A e meno in fondo',file:'estratto_carta_nexi.csv',text:'Data;Descrizione;Importo;Segno\n05/11/2026;AMAZON MARKETPLACE;45,00;D\n09/11/2026;RIMBORSO AMAZON MARKETPLACE;45,00;A\n11/11/2026;TRENITALIA;19,90-;\n',
   n:3,inc:45,out:64.9,banca:'Nexi'},
];
module.exports=async t=>{const p=await t.page();await p.goto(t.url+'#aggiungi');await p.waitForTimeout(1200);
  for(const c of CASI){await p.evaluate(()=>{const {S}=T_.g();S.tx.length=0;S.acc.length=0;S.doc.length=0});
    const buf=c.rows?xlsx(c.rows,{compress:!c.nonCompresso}):Buffer.from(c.text,c.latin1?'latin1':'utf8');
    const r=await p.evaluate(async([b64,name])=>{const bin=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));const f=new File([bin],name);try{const res=await T_.ev('sheetParse')(f);return{res}}catch(e){return{err:e.message}}},[buf.toString('base64'),c.file]);
    if(r.err){t.ok(false,`${c.nome}: ${r.err}`);continue}
    const it=r.res.items,inc=Math.round(it.filter(x=>x.type==='in').reduce((a,x)=>a+x.amount,0)*100)/100,out=Math.round(it.filter(x=>x.type==='out').reduce((a,x)=>a+x.amount,0)*100)/100;
    t.ok(it.length===c.n&&inc===c.inc&&out===c.out,`${c.nome}: ${it.length} movimenti, entrate ${inc}, uscite ${out}`+(it.length===c.n&&inc===c.inc&&out===c.out?'':` (attesi ${c.n}, ${c.inc}, ${c.out})`));
    t.ok(r.res.issuer===c.banca,`${c.nome}: banca riconosciuta "${r.res.issuer}"`);
    t.ok(it.every(x=>/^2026-11-\d\d$/.test(x.date)),`${c.nome}: date lette (${it.map(x=>x.date).join(', ')})`);
    if(c.desc)t.ok(it.some(x=>x.desc.includes(c.desc)),`${c.nome}: lettere accentate corrette`);
    for(const [k,cat] of Object.entries(c.cat||{})){const x=it.find(x=>x.desc.toUpperCase().includes(k.toUpperCase()));const got=x&&await p.evaluate(([d,tp])=>T_.ev('classify')(d,tp),[x.desc,x.type==='in'?'entrata':'uscita']);t.ok(got===cat,`${c.nome}: "${k}" → ${cat}${got===cat?'':' (ottenuto '+got+')'}`)}}
  const old=await p.evaluate(async()=>{try{await T_.ev('sheetParse')(new File([new Uint8Array([0xd0,0xcf,0x11,0xe0])],'vecchio.xls'));return''}catch(e){return e.message}});t.ok(/salvalo come \.xlsx o \.csv/.test(old),'file .xls vecchio: spiega come salvarlo');
  // PDF di banche non ancora tarate: lettura generica con colonne Dare/Avere, con segno, Entrate/Uscite
  const P=[{nome:'PDF con colonne Dare/Avere e saldi',n:4,inc:1650,out:191.5,quadra:true,rows:[[40,60,'BANCA DI PROVA S.p.A.'],[40,75,'Estratto conto corrente al 30/11/2026'],[40,130,'Data'],[95,130,'Valuta'],[150,130,'Descrizione operazioni'],[430,130,'Dare'],[500,130,'Avere'],[40,150,'SALDO INIZIALE'],[500,150,'1.000,00'],
      [40,165,'03/11/2026'],[95,165,'03/11/2026'],[150,165,'PAGAMENTO POS ESSELUNGA MILANO'],[430,165,'23,40'],[40,180,'05/11/2026'],[95,180,'05/11/2026'],[150,180,'BONIFICO DA ACME SRL STIPENDIO'],[500,180,'1.650,00'],
      [40,195,'10/11/2026'],[95,195,'10/11/2026'],[150,195,'ADDEBITO SDD ENEL ENERGIA'],[430,195,'68,10'],[40,210,'12/11/2026'],[95,210,'12/11/2026'],[150,210,'PRELIEVO BANCOMAT'],[430,210,'100,00'],[40,230,'SALDO FINALE'],[500,230,'2.458,50']]},
    {nome:'PDF con importi col segno',n:3,inc:1650,out:91.5,rows:[[40,60,'Movimenti del conto'],[40,100,'Data'],[110,100,'Descrizione'],[480,100,'Importo'],[40,120,'03/11/2026'],[110,120,'Pagamento POS Esselunga'],[480,120,'-23,40'],[40,135,'05/11/2026'],[110,135,'Bonifico da Acme Srl stipendio'],[480,135,'+1.650,00'],[40,150,'10/11/2026'],[110,150,'Addebito SDD Enel Energia'],[480,150,'-68,10']]},
    {nome:'Lista movimenti carta (portale carte, importi col punto)',n:3,inc:15,out:126.9,quadra:true,rows:[[20,40,'Intestatario'],[100,40,'MARIO ROSSI'],[20,52,'Numero Carta'],[100,52,'512345******0000'],[20,64,'Plafond'],[100,64,'1,500.00'],[169,64,'EUR'],
      [250,100,'Lista Movimenti'],[84,115,'Data'],[304,115,'Importo'],[354,115,'Importo'],[10,127,'Data acquisto'],[171,127,'Descrizione operazioni'],[416,127,'Commissioni'],[527,127,'Valuta'],[71,139,'registrazione'],[303,139,'originale'],[356,139,'EURO'],
      [6,160,'14/11/2026'],[66,160,'15/11/2026'],[137,172,'SUPERMERCATO PROVA MILANO ITA'],[302,172,'-45.30'],[352,172,'-45.30'],[427,172,'0.00'],[524,172,'EUR'],[12,184,'18:31:00'],
      [6,200,'12/11/2026'],[66,200,'13/11/2026'],[124,200,'NEGOZIO ESEMPIO ONLINE'],[302,212,'-80.00'],[352,212,'-80.00'],[427,212,'1.60'],[524,212,'EUR'],[12,224,'17:07:00'],[200,224,'MI'],
      [6,240,'10/11/2026'],[66,240,'11/11/2026'],[138,252,'RIMBORSO NEGOZIO ESEMPIO ITA'],[305,252,'15.00'],[355,252,'15.00'],[427,252,'0.00'],[524,252,'EUR'],[12,264,'09:00:00'],
      [6,280,'05/11/2026'],[66,280,'06/11/2026'],[138,292,'ABBONAMENTO STREAMING ESEMPIO'],[305,292,'0.00'],[355,292,'0.00'],[427,292,'0.00'],[524,292,'EUR'],[12,304,'02:56:03'],
      [334,330,'Totale Movimenti'],[461,330,'-111.90'],[554,330,'EUR'],
      [238,360,'Lista Autorizzazioni'],[109,375,'Data'],[363,375,'Importo'],[416,375,'Importo EURO'],[15,387,'Data acquisto'],[200,387,'Descrizione operazioni'],[91,399,'registrazione'],[361,399,'originale'],
      [21,415,'16/11/2026'],[182,427,'BAR DI PROVA MILANO ITA'],[370,427,'0.00'],[437,427,'-6.20'],[503,427,'0.00'],[27,439,'11:52:13'],[317,460,'Totale Autorizzazioni'],[461,460,'-6.20'],[554,460,'EUR']]},
    {nome:'PDF con colonne Uscite/Entrate e date brevi',n:3,inc:1200,out:55.5,rows:[[40,60,'Lista movimenti'],[40,100,'Data'],[100,100,'Descrizione'],[400,100,'Uscite'],[480,100,'Entrate'],[40,120,'02/11/26'],[100,120,'PAGAMENTO CARTA CONAD'],[400,120,'45,50'],[40,135,'06/11/26'],[100,135,'ACCREDITO STIPENDIO'],[480,135,'1.200,00'],[40,150,'09/11/26'],[100,150,'PAGAMENTO CARTA BAR SPORT'],[400,150,'10,00']]}];
  for(const c of P){await p.evaluate(()=>{const {S}=T_.g();S.tx.length=0;S.acc.length=0;S.doc.length=0;T_.ev("save('tx');save('acc');save('doc')")});
    await p.setInputFiles('#pdfIn',[{name:'estratto.pdf',mimeType:'application/pdf',buffer:mkpdf(c.rows)}]);let st='';for(let i=0;i<30;i++){await p.waitForTimeout(300);st=await p.$eval('#imports .imp',e=>e.className+'|'+e.innerText.replace(/\n+/g,' · '));if(/done|Chiudi/.test(st))break}
    const r=await p.evaluate(()=>{const {S}=T_.g();return{n:S.tx.length,inc:Math.round(S.tx.filter(t=>t.tipo==='entrata').reduce((a,t)=>a+t.importo,0)*100)/100,out:Math.round(S.tx.filter(t=>t.tipo==='uscita').reduce((a,t)=>a+t.importo,0)*100)/100}});
    t.ok(r.n===c.n&&r.inc===c.inc&&r.out===c.out,`${c.nome}: ${r.n} movimenti, entrate ${r.inc}, uscite ${r.out}`+(r.n===c.n&&r.inc===c.inc&&r.out===c.out?'':` (attesi ${c.n}, ${c.inc}, ${c.out})`));
    if(c.quadra)t.ok(/Quadra|tornano/.test(st),`${c.nome}: controllo con i saldi del PDF`)}
  // import completo di un Excel dalla pagina Aggiungi
  await p.evaluate(()=>{const {S}=T_.g();S.tx.length=0;S.acc.length=0;S.doc.length=0;T_.ev("save('tx');save('acc');save('doc')")});
  await p.setInputFiles('#pdfIn',[{name:'ListaMovimenti_Intesa.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:xlsx(CASI[0].rows)}]);await p.waitForTimeout(2000);
  t.ok(/3 movimenti importati/.test(await p.$eval('#imports .imp',e=>e.innerText)),'Excel importato dalla pagina Aggiungi')};
