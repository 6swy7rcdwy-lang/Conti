// Facoltativa e solo in locale: prova gli estratti conto veri della cartella CONTI_PDF_DIR.
// I PDF non vengono copiati né salvati da nessuna parte e non vanno mai messi nel repository.
const fs=require('fs'),path=require('path');
module.exports=async t=>{const dir=process.env.CONTI_PDF_DIR;if(!dir){console.log('  (saltata: imposta CONTI_PDF_DIR)');return}
  const files=fs.readdirSync(dir).filter(f=>{const b=Buffer.alloc(5);const fd=fs.openSync(path.join(dir,f),'r');fs.readSync(fd,b,0,5,0);fs.closeSync(fd);return b.toString()==='%PDF-'||/\.csv$/i.test(f)});const p=await t.page();await p.goto(t.url+'#aggiungi');await p.waitForTimeout(1200);
  for(const f of files){const buf=fs.readFileSync(path.join(dir,f));const isPdf=buf.slice(0,5).toString()==='%PDF-';
    await p.setInputFiles('#pdfIn',[{name:isPdf?f.replace(/(\.pdf)?$/i,'.pdf'):f,mimeType:isPdf?'application/pdf':'text/csv',buffer:buf}]);
    let st='';for(let i=0;i<60;i++){await p.waitForTimeout(400);st=await p.$eval('#imports .imp',e=>e.className+'|'+e.innerText.replace(/\n+/g,' · ')).catch(()=>'');if(/done|Chiudi/.test(st))break}
    const good=/done/.test(st)&&!/non tornano|0 movimenti/.test(st);t.ok(good,`${f}: ${st.split('|')[1]?.slice(0,110)}`);if(good)console.log('  · '+f+': '+st.split('|')[1].slice(0,110))}};
