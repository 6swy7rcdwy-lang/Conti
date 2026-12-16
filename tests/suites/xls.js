// File .xls: vero Excel 97-2003 (BIFF8 in contenitore OLE), pagine HTML e XML SpreadsheetML salvate con estensione .xls.
// Tutti i dati sono inventati. I due .xls binari sono creati da tests/dati/mkxls.py con xlwt e LibreOffice (lettori indipendenti dal nostro).
const fs=require('fs'),path=require('path');
module.exports=async t=>{const p=await t.page();await p.goto(t.url+'#aggiungi');await p.waitForTimeout(1200);
  const parse=async(buf,name)=>p.evaluate(async([b64,name])=>{const bin=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));try{return{res:await T_.ev('sheetParse')(new File([bin],name))}}catch(e){return{err:e.message}}},[Buffer.from(buf).toString('base64'),name]);
  const sum=(it,ty)=>Math.round(it.filter(x=>x.type===ty).reduce((a,x)=>a+x.amount,0)*100)/100;
  const check=(nome,r,n,inc,out)=>{if(r.err)return t.ok(false,`${nome}: ${r.err}`);const it=r.res.items;const a=[it.length,sum(it,'in'),sum(it,'out')];t.eq(a,[n,inc,out],`${nome}: movimenti, entrate, uscite`);
    t.ok(it.every(x=>/^2026-11-\d\d$/.test(x.date)),`${nome}: date lette (${[...new Set(it.map(x=>x.date))].slice(0,4).join(', ')}…)`);return it};
  // 1) lista movimenti della carta (xlwt): data acquisto, importo in euro + commissioni, niente autorizzazioni né righe a zero
  let r=await parse(fs.readFileSync(path.join(t.dati,'lista_movimenti_carta.xls')),'ListaMovimenti_1_excel.xls');
  let it=check('Lista movimenti carta (.xls Excel 97)',r,4,15,185.65);
  if(it){t.eq(it.map(x=>x.date),['2026-11-14','2026-11-12','2026-11-10','2026-11-08'],'Lista movimenti carta: usa la data di acquisto');
    t.ok(it.some(x=>x.amount===81.6&&/NEGOZIO ESEMPIO/.test(x.desc)),'Lista movimenti carta: commissione nello stesso movimento');
    t.ok(it.some(x=>x.amount===58.75),'Lista movimenti carta: importo in euro, non quello in valuta');
    t.ok(!it.some(x=>/BAR DI PROVA/.test(x.desc)),'Lista movimenti carta: le autorizzazioni non si importano');
    t.ok(r.res.kind==='carta'&&r.res.account_hint==='Carta di credito','Lista movimenti carta: riconosciuta come carta di credito')}
  // 2) conto lungo salvato da LibreOffice: 400 righe, stringhe condivise divise su più record, accenti e Unicode
  r=await parse(fs.readFileSync(path.join(t.dati,'movimenti_conto_lungo.xls')),'movimenti_conto.xls');
  it=check('Conto lungo (.xls di LibreOffice)',r,400,11800,27000);
  if(it){t.ok(it.some(x=>x.desc.includes('CITTÀ DI PROVA CAFFÈ')),'Conto lungo: lettere accentate');t.ok(it.some(x=>x.desc.includes('ŁÓDŹ €')),'Conto lungo: caratteri Unicode');
    t.ok(it.some(x=>x.desc.includes('NUMERO 0399')),'Conto lungo: anche le ultime stringhe (dopo i record CONTINUE)')}
  // 3) pagina HTML salvata come .xls (molti portali bancari), in Windows-1252
  const html='<html><head><meta http-equiv="Content-Type" content="text/html; charset=windows-1252"></head><body><table><tr><td><table><tr><td>Banca di Prova</td></tr></table></td></tr></table>'+
    '<table border="1"><tr><th>Data operazione</th><th>Data valuta</th><th>Descrizione</th><th>Importo</th></tr><tr><td>03/11/2026</td><td>03/11/2026</td><td>PAGAMENTO POS CAFFÈ CENTRALE</td><td>-3,50</td></tr>'+
    '<tr><td>05/11/2026</td><td>05/11/2026</td><td>BONIFICO DA ACME SRL STIPENDIO</td><td>1.650,00</td></tr><tr><td colspan="2">06/11/2026</td><td>ADDEBITO SDD ENEL ENERGIA</td><td>-68,10</td></tr><tr><td colspan="3">Saldo contabile</td><td>1.578,40</td></tr></table></body></html>';
  r=await parse(Buffer.from(html,'latin1'),'movimenti.xls');it=check('Tabella HTML con estensione .xls',r,3,1650,71.6);
  if(it)t.ok(it.some(x=>x.desc.includes('CAFFÈ')),'Tabella HTML: lettere accentate');
  // 4) XML SpreadsheetML (Excel 2003) con estensione .xls, celle saltate con ss:Index
  const xml='<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Movimenti"><Table>'+
    '<Row><Cell><Data ss:Type="String">Lista movimenti</Data></Cell></Row><Row><Cell><Data ss:Type="String">Data</Data></Cell><Cell><Data ss:Type="String">Descrizione</Data></Cell><Cell><Data ss:Type="String">Dare</Data></Cell><Cell><Data ss:Type="String">Avere</Data></Cell></Row>'+
    '<Row><Cell><Data ss:Type="DateTime">2026-11-02T00:00:00.000</Data></Cell><Cell><Data ss:Type="String">PAGAMENTO CARTA CONAD</Data></Cell><Cell><Data ss:Type="Number">45.5</Data></Cell></Row>'+
    '<Row><Cell><Data ss:Type="DateTime">2026-11-06T00:00:00.000</Data></Cell><Cell><Data ss:Type="String">ACCREDITO STIPENDIO</Data></Cell><Cell ss:Index="4"><Data ss:Type="Number">1200</Data></Cell></Row></Table></Worksheet></Workbook>';
  r=await parse(Buffer.from(xml),'export.xls');check('XML SpreadsheetML con estensione .xls',r,2,1200,45.5);
  // 5) un .xlsx rinominato in .xls e un testo separato da tabulazioni con estensione .xls
  r=await parse(Buffer.from('Data\tDescrizione\tImporto\n04/11/2026\tPAGAMENTO POS FARMACIA\t-18,00\n'),'lista.xls');check('Testo con tabulazioni e estensione .xls',r,1,0,18);
  // 6) file rotti o protetti: messaggio chiaro, nessun blocco
  r=await parse(new Uint8Array([0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1,1,2,3]),'rotto.xls');t.ok(r.err&&/non è leggibile|danneggiato/.test(r.err),'.xls danneggiato: messaggio chiaro ('+(r.err||'nessun errore')+')');
  // 7) import completo dalla pagina Aggiungi
  await p.evaluate(()=>{const {S}=T_.g();S.tx.length=0;S.acc.length=0;S.doc.length=0;T_.ev("save('tx');save('acc');save('doc')")});
  await p.setInputFiles('#pdfIn',[{name:'ListaMovimenti_1_excel.xls',mimeType:'application/vnd.ms-excel',buffer:fs.readFileSync(path.join(t.dati,'lista_movimenti_carta.xls'))}]);
  let st='';for(let i=0;i<20;i++){await p.waitForTimeout(300);st=await p.$eval('#imports .imp',e=>e.innerText).catch(()=>'');if(/importat|Chiudi/.test(st))break}
  t.ok(/4 movimenti importati/.test(st),'.xls importato dalla pagina Aggiungi ('+st.replace(/\n+/g,' · ').slice(0,120)+')')};
