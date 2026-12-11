// Sicurezza: niente codice eseguito da nomi o causali malevoli, nessuna chiamata a siti esterni, CSP rispettata, file strani gestiti.
module.exports=async t=>{const ext=new Set(),csp=[];
  const p=await t.page({},async c=>{await c.addInitScript(()=>{window.__x=0;window.alert=()=>{window.__x++};document.addEventListener('securitypolicyviolation',e=>(window.__csp=window.__csp||[]).push(e.violatedDirective+' '+e.blockedURI))})});
  p.on('request',r=>{const h=new URL(r.url()).hostname;if(h!=='127.0.0.1')ext.add(h)});p.on('dialog',d=>{t.ok(false,'si è aperta una finestra di dialogo');d.dismiss()});
  await p.goto(t.url+'#aggiungi');await p.waitForTimeout(1200);
  const imp=async(name,mimeType,text)=>{await p.setInputFiles('#pdfIn',[{name,mimeType,buffer:Buffer.from(text,'latin1')}]);
    for(let i=0;i<25;i++){await p.waitForTimeout(300);const s=await p.$eval('#imports .imp',e=>e.className+'|'+e.innerText).catch(()=>'');if(/done|Chiudi|Non |non /.test(s))break}
    return (await p.$eval('#imports .imp',e=>e.innerText)).replace(/\n+/g,' | ')};
  const csv='Data;Descrizione;Importo\n01/12/2026;<img src=x onerror=alert(1)><b>bold</b> Shop;-10,00\n02/12/2026;Ristorante <svg onload=alert(2)>;-20,00\n03/12/2026;" onmouseover=alert(3) x=";5,00\n';
  t.ok(/3 movimenti importati/.test(await imp('<img src=y onerror=alert(4)>.csv','text/csv',csv)),'CSV con codice nelle causali importato come testo');
  t.ok(/non è un PDF|non riesco|Non riesco|PDF/i.test(await imp('finto.pdf','application/pdf','ciao non sono un pdf')),'PDF finto: messaggio chiaro');
  t.ok(/Data|vuoto|nessun|Non /i.test(await imp('vuoto.csv','text/csv','')),'CSV vuoto: messaggio chiaro');
  t.ok(/colonne con data e importo/.test(await imp('strano.csv','text/csv','a;b;c\n1;2;3\n')),'CSV senza colonne giuste: messaggio chiaro');
  // PDF minimo valido: pdf.js deve funzionare con la CSP (nessun movimento atteso)
  const pdf=`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 44>>stream\nBT /F1 12 Tf 20 100 Td (Documento di prova) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`;
  const r=await imp('prova.pdf','application/pdf',pdf);t.ok(/riconosciuto|0 movimenti|Non ho trovato|nessun movimento/i.test(r),'PDF valido letto da pdf.js sotto CSP ('+r.slice(0,90)+')');
  for(const v of ['home','movimenti','spese','conti','impostazioni','aggiungi']){await p.goto(t.url+'#'+v);await p.waitForTimeout(600);await p.mouse.move(200,300);await p.mouse.move(200,500)}
  await p.goto(t.url+'#movimenti');await p.waitForTimeout(600);await p.evaluate(()=>T_.ev('txSheet')(T_.g().S.tx[0].id));await p.waitForTimeout(400);
  t.eq(await p.evaluate(()=>window.__x),0,'nessun alert eseguito');
  t.eq(await p.evaluate(()=>document.querySelectorAll('img[src=x],img[src=y],svg[onload],[onmouseover]').length),0,'nessun tag iniettato nella pagina');
  t.eq(await p.evaluate(()=>window.__csp||[]),[],'nessuna violazione della Content-Security-Policy');
  t.ok(await p.evaluate(()=>document.fonts.check('600 16px Poppins')&&document.fonts.check('400 16px Inter')),'font locali caricati');
  t.eq([...ext],[],'nessuna richiesta a siti esterni senza account')};
