// genera un PDF di testo con righe posizionate: [[x,y,testo],...]
module.exports=function(items,{w=595,h=842}={}){const esc=s=>String(s).replace(/[\\()]/g,m=>'\\'+m);
  const content='BT /F1 9 Tf\n'+items.map(([x,y,t])=>`1 0 0 1 ${x} ${h-y} Tm (${esc(t)}) Tj`).join('\n')+'\nET';
  const objs=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>',`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>`,`<</Length ${Buffer.byteLength(content,'latin1')}>>stream\n${content}\nendstream`,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'];
  let out='%PDF-1.4\n';const off=[];objs.forEach((o,i)=>{off.push(Buffer.byteLength(out,'latin1'));out+=`${i+1} 0 obj\n${o}\nendobj\n`});
  const x=Buffer.byteLength(out,'latin1');out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${objs.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;return Buffer.from(out,'latin1')};
