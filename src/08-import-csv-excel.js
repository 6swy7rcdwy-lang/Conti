/* ---------- CSV / JSON ---------- */
const CSV_BANKS=[['isybank','Isybank'],['postepay','Postepay'],['buddybank','Buddybank'],['webank','Webank'],['chebanca','CheBanca!'],['illimity','illimity'],['bbva','BBVA'],['nexi','Nexi'],['american express','American Express'],['amex','American Express'],['credit agricole','Crédit Agricole'],['deutsche bank','Deutsche Bank'],['banco bpm','Banco BPM'],['banca mediolanum','Mediolanum'],['monte dei paschi','MPS'],['bper','BPER'],['revolut','Revolut'],['bcc','BCC'],['intesa','Intesa Sanpaolo'],['unicredit','UniCredit'],['fineco','Fineco'],['n26','N26'],['hype','Hype'],['bancoposta','BancoPosta'],['poste','Poste'],['bnl','BNL'],['mediolanum','Mediolanum'],['ing','ING'],['credem','Credem'],['mps','MPS'],['paypal','PayPal'],['satispay','Satispay'],['widiba','Widiba'],['bancobpm','Banco BPM'],['sella','Banca Sella'],['wise','Wise']];
const csvAmt=s=>{s=String(s??'').replace(/[A-Za-z€$£\s]/g,'');const neg=/^\(.*\)$/.test(s)||/\d-$/.test(s);const v=parseAmt(s.replace(/[()]/g,'').replace(/(\d)-$/,'$1').replace(/^\+/,''));return neg?-Math.abs(v):v};
const csvDate=s=>{const t=String(s??'').trim();if(/^\d{5}(\.\d+)?$/.test(t)&&+t>30000&&+t<80000){const d=new Date(Date.UTC(1899,11,30)+Math.floor(+t)*864e5);return d.toISOString().slice(0,10)}const d=toISO(s);if(d)return d;const m=String(s||'').toLowerCase().match(/(\d{1,2})\s+([a-zà-ù]{3})[a-zà-ù]*\.?\s+(\d{4})/);return m&&MONS[m[2]]?`${m[3]}-${p2(MONS[m[2]])}-${p2(m[1])}`:''};
/* Excel (.xlsx): è uno zip di file XML. Leggo il primo foglio senza librerie esterne. */
async function unzipEntries(bytes){const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let e=bytes.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('Il file Excel non è leggibile.');
  const n=dv.getUint16(e+10,true);let o=dv.getUint32(e+16,true);const out={};
  for(let i=0;i<n;i++){if(dv.getUint32(o,true)!==0x02014b50)break;const meth=dv.getUint16(o+10,true),csz=dv.getUint32(o+20,true),nl=dv.getUint16(o+28,true),xl=dv.getUint16(o+30,true),cl=dv.getUint16(o+32,true),lo=dv.getUint32(o+42,true);
    const name=td_.decode(bytes.subarray(o+46,o+46+nl));out[name]={meth,csz,lo};o+=46+nl+xl+cl}
  return async name=>{const z=out[name];if(!z)return null;const l=z.lo;const data=bytes.subarray(l+30+dv.getUint16(l+26,true)+dv.getUint16(l+28,true),l+30+dv.getUint16(l+26,true)+dv.getUint16(l+28,true)+z.csz);
    if(z.meth===0)return td_.decode(data);if(z.meth!==8)throw new Error('Il file Excel usa una compressione che non conosco.');
    return td_.decode(new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()))}}
async function xlsxRows(bytes){const get=await unzipEntries(bytes);const P=x=>new DOMParser().parseFromString(x,'application/xml');
  let sheet='xl/worksheets/sheet1.xml';try{const wb=P(await get('xl/workbook.xml')||''),rel=P(await get('xl/_rels/workbook.xml.rels')||'');const s0=wb.getElementsByTagName('sheet')[0];
    const rid=s0&&(s0.getAttribute('r:id')||s0.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'));const r=[...rel.getElementsByTagName('Relationship')].find(x=>x.getAttribute('Id')===rid);
    if(r){const t=r.getAttribute('Target').replace(/^\/?(xl\/)?/,'');sheet='xl/'+t}}catch(e){}
  const sx=await get(sheet);if(!sx)throw new Error('Nel file Excel non trovo il foglio dei movimenti.');
  const ss=[];const sst=await get('xl/sharedStrings.xml');if(sst)for(const si of P(sst).getElementsByTagName('si'))ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join(''));
  const colN=ref=>{let n=0;for(const c of ref.replace(/\d+/g,''))n=n*26+c.charCodeAt(0)-64;return n-1};const rows=[];
  for(const r of P(sx).getElementsByTagName('row')){const row=[];for(const c of r.getElementsByTagName('c')){const t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0]?.textContent??'';
      const val=t==='s'?ss[+v]??'':t==='inlineStr'?[...c.getElementsByTagName('t')].map(x=>x.textContent).join(''):t==='b'?(v==='1'?'VERO':'FALSO'):v;const i=c.getAttribute('r')?colN(c.getAttribute('r')):row.length;row[i]=val}
    rows.push(Array.from(row,x=>x??''))}
  return rows.filter(r=>r.some(x=>String(x).trim()))}
/* Excel vecchio (.xls). Le banche chiamano ".xls" tre cose diverse: il vero formato binario di Excel 97-2003 (BIFF dentro un contenitore OLE),
   una pagina HTML con una tabella, oppure un XML "SpreadsheetML". Li riconosco dal contenuto e li leggo tutti qui, senza librerie e senza mandare nulla fuori dal dispositivo. */
function cfbStream(bytes,names){const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);const bad=()=>{throw new Error('Il file Excel è danneggiato o non è leggibile.')};
  if(bytes.length<512)bad();const ssz=1<<dv.getUint16(30,true),msz=1<<dv.getUint16(32,true);if(ssz<128||ssz>65536||msz>ssz)bad();
  const nSec=Math.floor((bytes.length-ssz)/ssz)+1,sec=s=>{const o=(s+1)*ssz;if(s<0||o+ssz>bytes.length+ssz||o>=bytes.length)bad();return bytes.subarray(o,Math.min(o+ssz,bytes.length))};
  const u32=(b,i)=>new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(i,true);
  const difat=[];for(let i=0;i<109;i++)difat.push(dv.getUint32(76+i*4,true));
  for(let s=dv.getUint32(68,true),n=0;s<0xFFFFFFFA&&n<nSec;n++){const b=sec(s);for(let i=0;i<ssz/4-1;i++)difat.push(u32(b,i*4));s=u32(b,ssz-4)}
  const fat=[];for(const s of difat){if(s>=0xFFFFFFFA)continue;const b=sec(s);for(let i=0;i<ssz/4;i++)fat.push(u32(b,i*4))}
  const chain=(s,t)=>{const out=[];while(s<0xFFFFFFFA){if(out.length>t.length)bad();out.push(s);s=t[s];if(s===undefined)bad()}return out};
  const read=(s,size)=>{const out=new Uint8Array(chain(s,fat).length*ssz);let o=0;for(const c of chain(s,fat)){const b=sec(c);out.set(b,o);o+=ssz}return size==null?out:out.subarray(0,size)};
  const dir=read(dv.getUint32(48,true)),dd=new DataView(dir.buffer,dir.byteOffset,dir.byteLength),ents=[];
  for(let o=0;o+128<=dir.length;o+=128){const nl=dd.getUint16(o+64,true);ents.push({name:String.fromCharCode(...new Uint16Array(dir.slice(o,o+Math.max(0,nl-2)).buffer)),type:dir[o+66],start:dd.getUint32(o+116,true),size:dd.getUint32(o+120,true)})}
  const root=ents.find(e=>e.type===5),cut=dv.getUint32(56,true);
  const e=ents.find(x=>x.type===2&&names.includes(x.name));if(!e)return null;
  if(e.size>=cut)return read(e.start,e.size);
  const mfat=[];if(dv.getUint32(60,true)<0xFFFFFFFA){const m=read(dv.getUint32(60,true));for(let i=0;i+4<=m.length;i+=4)mfat.push(u32(m,i))}
  const ms=read(root.start,root.size),out=new Uint8Array(chain(e.start,mfat).length*msz);let o=0;for(const c of chain(e.start,mfat)){out.set(ms.subarray(c*msz,c*msz+msz),o);o+=msz}return out.subarray(0,e.size)}
function biffRows(wb){const dv=new DataView(wb.buffer,wb.byteOffset,wb.byteLength);const recs=[];
  for(let o=0;o+4<=wb.length;){const t=dv.getUint16(o,true),l=dv.getUint16(o+2,true);recs.push({t,o:o+4,l});o+=4+l}
  let ver=0x600,d1904=false,cp=new TextDecoder('windows-1252');const sst=[],xf=[],fmts={},sheets=[];let cur=null,inGlobals=false,pendStr=null;
  const isDateFmt=id=>{if((id>=14&&id<=22)||(id>=45&&id<=47)||(id>=27&&id<=36)||(id>=50&&id<=58))return true;const f=fmts[id];if(!f)return false;const s=f.replace(/"[^"]*"|\[[^\]]*\]|\\./g,'');if(/general|standard/i.test(s))return false;return /[dy]/i.test(s)||/m/i.test(s)&&!/^[#0.,%\s]*$/.test(s)&&!/h|s/i.test(s)};
  const serial=v=>{const d=new Date(Date.UTC(1899,11,30)+(Math.floor(v)+(d1904?1462:0))*864e5);return isNaN(d)?String(v):p2(d.getUTCDate())+'/'+p2(d.getUTCMonth()+1)+'/'+d.getUTCFullYear()};
  const num=(x,v)=>isFinite(v)&&isDateFmt(xf[x]??0)&&v>0&&v<200000?serial(v):String(Math.round(v*1e8)/1e8);
  const rk=r=>{let v;if(r&2)v=r>>2;else{const b=new DataView(new ArrayBuffer(8));b.setUint32(4,r&0xFFFFFFFC,true);v=b.getFloat64(0,true)}return r&1?v/100:v};
  // stringa Unicode di BIFF8; segs = confini dei record CONTINUE, dove ricompare il byte delle opzioni
  const ustr=(buf,o,segs,len16=true)=>{const b=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);const cch=len16?b.getUint16(o,true):buf[o];o+=len16?2:1;
    if(ver<0x600){return{s:cp.decode(buf.subarray(o,o+cch)),o:o+cch}}
    let fl=buf[o++];let runs=0,ext=0;if(fl&8){runs=b.getUint16(o,true);o+=2}if(fl&4){ext=b.getUint32(o,true);o+=4}
    let s='',left=cch;while(left>0){const end=segs?(segs.find(x=>x>o)??buf.length):buf.length;const w=fl&1?2:1;const n=Math.min(left,Math.floor((end-o)/w));
      if(fl&1)for(let i=0;i<n;i++)s+=String.fromCharCode(b.getUint16(o+i*2,true));else for(let i=0;i<n;i++)s+=String.fromCharCode(buf[o+i]);o+=n*w;left-=n;if(left>0){if(o>=buf.length)break;fl=buf[o++]}}
    return{s,o:o+runs*4+ext}};
  const sub=r=>wb.subarray(r.o,r.o+r.l),D=r=>new DataView(wb.buffer,wb.byteOffset+r.o,r.l);
  const set=(r,c,v)=>{if(!cur)return;(cur[r]||(cur[r]=[]))[c]=v};
  for(let i=0;i<recs.length;i++){const r=recs[i],d=D(r);
    switch(r.t){
      case 0x0809:case 0x0409:case 0x0209:case 0x0009:{ver=r.l>=2?d.getUint16(0,true):0x200;const dt=r.l>=4?d.getUint16(2,true):0x10;if(dt===5){inGlobals=true;cur=null}else{inGlobals=false;cur=dt===0x10?[]:null}break}
      case 0x000A:if(cur)sheets.push(cur);cur=null;break;
      case 0x002F:if(inGlobals)throw new Error('Il file Excel è protetto da password: aprilo, togli la password e importalo di nuovo.');break;
      case 0x0042:if(r.l>=2){const c=d.getUint16(0,true);try{cp=new TextDecoder(c===1200?'utf-16le':c===65001?'utf-8':'windows-'+(c===32768||c===367||c===0x8000?1252:c))}catch(e){}}break;
      case 0x0022:d1904=r.l>=2&&d.getUint16(0,true)===1;break;
      case 0x00E0:case 0x0043:xf.push(r.l>=4?d.getUint16(2,true):0);break;
      case 0x041E:case 0x001E:{if(ver>=0x600){fmts[d.getUint16(0,true)]=ustr(sub(r),2).s}else if(r.t===0x041E){fmts[d.getUint16(0,true)]=cp.decode(sub(r).subarray(3,3+sub(r)[2]))}break}
      case 0x00FC:{const parts=[sub(r)];let j=i+1;while(recs[j]&&recs[j].t===0x003C){parts.push(sub(recs[j]));j++}i=j-1;
        const buf=new Uint8Array(parts.reduce((a,p)=>a+p.length,0)),segs=[];let o=0;for(const p of parts){if(o)segs.push(o);buf.set(p,o);o+=p.length}
        const n=new DataView(buf.buffer).getUint32(4,true);o=8;for(let k=0;k<n&&o<buf.length;k++){const x=ustr(buf,o,segs);sst.push(x.s);o=x.o}break}
      case 0x00FD:set(d.getUint16(0,true),d.getUint16(2,true),sst[d.getUint32(6,true)]??'');break;
      case 0x0204:case 0x00D6:set(d.getUint16(0,true),d.getUint16(2,true),ustr(sub(r),6).s);break;
      case 0x0203:set(d.getUint16(0,true),d.getUint16(2,true),num(d.getUint16(4,true),d.getFloat64(6,true)));break;
      case 0x027E:set(d.getUint16(0,true),d.getUint16(2,true),num(d.getUint16(4,true),rk(d.getUint32(6,true))));break;
      case 0x00BD:{const row=d.getUint16(0,true),c0=d.getUint16(2,true),n=(r.l-6)/6;for(let k=0;k<n;k++)set(row,c0+k,num(d.getUint16(4+k*6,true),rk(d.getUint32(6+k*6,true))));break}
      case 0x0205:set(d.getUint16(0,true),d.getUint16(2,true),d.getUint8(7)?'':d.getUint8(6)?'VERO':'FALSO');break;
      case 0x0006:{const row=d.getUint16(0,true),col=d.getUint16(2,true);if(d.getUint16(12,true)===0xFFFF){const k=d.getUint8(6);if(k===0)pendStr=[row,col];else if(k===1)set(row,col,d.getUint8(8)?'VERO':'FALSO')}else set(row,col,num(d.getUint16(4,true),d.getFloat64(6,true)));break}
      case 0x0207:if(pendStr){set(pendStr[0],pendStr[1],ver>=0x600?ustr(sub(r),0).s:cp.decode(sub(r).subarray(2,2+d.getUint16(0,true))));pendStr=null}break;
    }}
  if(cur)sheets.push(cur);
  const sh=sheets.find(s=>s.some(r=>r&&r.some(x=>String(x??'').trim())));if(!sh)throw new Error('Nel file Excel non trovo il foglio dei movimenti.');
  return Array.from(sh,r=>Array.from(r||[],x=>x??'')).filter(r=>r.some(x=>String(x).trim()))}
function htmlRows(txt){const doc=new DOMParser().parseFromString(txt,'text/html');const rows=[];
  for(const tb of doc.querySelectorAll('table')){if(tb.querySelector('table'))continue;
    for(const tr of tb.rows){const row=[];for(const c of tr.cells){row.push(c.textContent.replace(/ /g,' ').replace(/\s+/g,' ').trim());for(let k=1;k<Math.min(+c.colSpan||1,50);k++)row.push('')}if(row.some(x=>x))rows.push(row)}}
  return rows}
function xmlRows(txt){const doc=new DOMParser().parseFromString(txt,'application/xml');if(doc.getElementsByTagName('parsererror').length)throw new Error('Il file Excel non è leggibile.');
  const SS='urn:schemas-microsoft-com:office:spreadsheet';const ws=[...doc.getElementsByTagNameNS('*','Worksheet')];const rows=[];
  for(const w of ws.length?ws:[doc]){let y=0;for(const r of w.getElementsByTagNameNS('*','Row')){const ri=+(r.getAttributeNS(SS,'Index')||r.getAttribute('ss:Index')||0);if(ri)y=ri-1;const row=[];let x=0;
      for(const c of r.getElementsByTagNameNS('*','Cell')){const ci=+(c.getAttributeNS(SS,'Index')||c.getAttribute('ss:Index')||0);if(ci)x=ci-1;const dEl=c.getElementsByTagNameNS('*','Data')[0];
        let v=dEl?dEl.textContent.trim():'';const ty=dEl&&(dEl.getAttributeNS(SS,'Type')||dEl.getAttribute('ss:Type'));if(ty==='DateTime')v=v.slice(0,10);row[x]=v;x+=1+(+(c.getAttributeNS(SS,'MergeAcross')||c.getAttribute('ss:MergeAcross')||0))}
      rows[y]=Array.from(row,v=>v??'');y++}
    if(rows.some(r=>r&&r.some(x=>x)))break}
  return Array.from(rows,r=>r||[]).filter(r=>r.some(x=>String(x).trim()))}
const decodeText=buf=>{if(buf[0]===0xFF&&buf[1]===0xFE)return new TextDecoder('utf-16le').decode(buf);if(buf[0]===0xFE&&buf[1]===0xFF)return new TextDecoder('utf-16be').decode(buf);
  let t=new TextDecoder('utf-8').decode(buf);if(t.includes('�'))t=new TextDecoder('windows-1252').decode(buf);return t.replace(/^﻿/,'')};
async function xlsParse(bytes,fname){
  if(bytes[0]===0xD0&&bytes[1]===0xCF&&bytes[2]===0x11&&bytes[3]===0xE0){const wb=cfbStream(bytes,['Workbook','Book','WORKBOOK','BOOK']);if(!wb)throw new Error('Nel file Excel non trovo il foglio dei movimenti.');return rowsParse(biffRows(wb),fname)}
  if(bytes[0]===0x50&&bytes[1]===0x4B)return rowsParse(await xlsxRows(bytes),fname);
  const txt=decodeText(bytes),t0=txt.slice(0,4000);
  if(/<\?xml|<Workbook|urn:schemas-microsoft-com:office:spreadsheet/i.test(t0)&&/<(ss:)?Row[\s>]/.test(txt)&&!/<html/i.test(t0))return rowsParse(xmlRows(txt),fname);
  if(/<(table|tr|html)[\s>]/i.test(txt))return rowsParse(htmlRows(txt),fname);
  return csvParse(txt,fname)}
async function sheetParse(f){const nm=f.name.toLowerCase();
  if(/\.xls$/.test(nm))return xlsParse(new Uint8Array(await f.arrayBuffer()),f.name);
  if(/\.xlsx$/.test(nm))return rowsParse(await xlsxRows(new Uint8Array(await f.arrayBuffer())),f.name);
  const buf=new Uint8Array(await f.arrayBuffer());let txt=new TextDecoder('utf-8').decode(buf);if(txt.includes('\uFFFD'))txt=new TextDecoder('windows-1252').decode(buf);return csvParse(txt,f.name)}
function csvParse(txt,fname){txt=txt.replace(/^﻿/,'');const first=txt.split(/\r?\n/).find(l=>/data|date/i.test(l))||txt.split('\n')[0];
  const sep=[';',',','\t','|'].map(c=>[c,first.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const rows=[];let row=[],f='',q=false;for(let i=0;i<txt.length;i++){const c=txt[i];if(q){if(c==='"'&&txt[i+1]==='"'){f+='"';i++}else if(c==='"')q=false;else f+=c}else if(c==='"')q=true;else if(c===sep){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x.trim()))rows.push(row);row=[]}else f+=c}
  row.push(f);if(row.some(x=>x.trim()))rows.push(row);return rowsParse(rows,fname)}
function rowsParse(rows,fname){rows=rows.map(r=>r.map(x=>String(x??'')));
  const low=r=>r.map(x=>String(x).trim().toLowerCase());
  const hi=rows.findIndex(r=>{const h=low(r);return h.some(x=>/^(data|date|started date|completed date|data operazione|data contabile|data valuta|data registrazione|giorno)/.test(x))&&h.some(x=>/importo|amount|ammontare|entrate|uscite|dare|avere|addebit|accredit|debit|credit|movimento/.test(x))});
  if(hi<0)throw new Error('Non trovo le colonne con data e importo. Servono almeno una colonna "Data" e una "Importo" (o "Entrate" e "Uscite").');
  const h=low(rows[hi]);const col=(...re)=>{for(const r of re){const i=h.findIndex(x=>r.test(x));if(i>=0)return i}return -1};
  const cardL=h.some(x=>/^data acquisto/.test(x))&&h.some(x=>/^importo.*eur/.test(x));
  const iD=cardL?col(/^data acquisto/):col(/^data (operazione|contabile|registrazione)/,/^started date/,/^completed date/,/^data$/,/^date$/,/^data/,/date/,/giorno/);
  const iDe=col(/^descrizione( operazione)?$/,/^description$/,/causale|descr|dettagl|operazione|beneficiar|esercente|merchant|controparte|narrative|memo|note/);
  const iPy=col(/payee|beneficiar|controparte|counterparty|ordinante|esercente|merchant|^nome$|^name$|^partner/),iRf=col(/payment reference|riferimento|^reference$|descrizione.?(completa|estesa)|causale|^memo$|^note$|^dettagli/),iTx=col(/transaction type|tipo (operazione|transazione|movimento)|tipologia/);
  const both=x=>/addebit.*accredit|accredit.*addebit|dare.*avere|avere.*dare|entrate.*uscite|uscite.*entrate/.test(x);
  const colN=(...re)=>{for(const r of re){const i=h.findIndex(x=>r.test(x)&&!both(x));if(i>=0)return i}return -1};
  const iIn=colN(/^entrate/,/^avere/,/accredit/,/^credit/,/importo entrate/,/^in$/);
  const iOut=colN(/^uscite/,/^dare/,/addebit/,/^debit/,/importo uscite/,/^out$/);
  const iA=col(/^importo.*\beur/,/^importo$/,/^amount$/,/^ammontare$/,/importo/,/amount/,/movimento/,{test:both});
  const iFee=col(/^fee$/,/commission/);const iSt=col(/^state$/,/^stato$/);const iT=col(/^tipo$/,/^type$/,/segno/);const iCo=col(/^conto$/,/^account$/,/^product$/);const iCat=col(/^categoria$/,/^category$/);
  if(iD<0||(iA<0&&iIn<0&&iOut<0))throw new Error('Non trovo le colonne con data e importo.');
  const hay=(fname.replace(/[_.-]+/g,' ')+' '+rows.slice(0,hi+1).flat().join(' ')).toLowerCase();
  let issuer=(CSV_BANKS.find(([k])=>new RegExp('(^|[^a-z])'+k+'([^a-z]|$)').test(hay))||[])[1]||'';
  if(!issuer&&h.includes('started date')&&h.includes('product'))issuer='Revolut';
  const items=[];
  for(const r of rows.slice(hi+1)){const t1=r.map(x=>String(x).trim()).filter(Boolean);if(t1.length&&t1.length<=2&&/^(lista |elenco )?(autorizzazion|movimenti (non contabilizzati|in attesa))/i.test(t1[0]))break;
    const data=csvDate(r[iD]);if(!data)continue;if(iSt>=0&&/revert|declin|pending|annullat|rifiutat/i.test(r[iSt]||''))continue;
    let v;if(iIn>=0||iOut>=0){const a=iIn>=0?Math.abs(csvAmt(r[iIn])||0):0,b=iOut>=0?Math.abs(csvAmt(r[iOut])||0):0;v=a-b;if(!a&&!b&&iA>=0)v=csvAmt(r[iA])}else v=csvAmt(r[iA]);
    if(!isFinite(v)||!v)continue;if(iT>=0&&/^(d|dare|addebito|uscita|debit|-)$/i.test(String(r[iT]).trim()))v=-Math.abs(v);if(iT>=0&&/^(a|avere|accredito|entrata|credit|\+)$/i.test(String(r[iT]).trim()))v=Math.abs(v);
    let fee=iFee>=0?Math.abs(csvAmt(r[iFee])||0):0;if(cardL&&fee){v=v<0?v-fee:v+fee;fee=0}let desc='';for(const ix of [iPy,iDe,iRf]){if(ix<0)continue;const x=String(r[ix]||'').replace(/\s+/g,' ').trim();if(!x)continue;const dl=desc.toLowerCase(),xl=x.toLowerCase();if(dl.includes(xl))continue;desc=xl.includes(dl)&&dl?x:(desc?desc+' ':'')+x}
    if(iTx>=0){const ty=String(r[iTx]||'').trim();if(/refund|rimbors|storno|reso|transfer|bonific|ricarica|top.?up|withdraw|prelievo|direct debit|addebito diretto|sdd/i.test(ty)&&!desc.toLowerCase().includes(ty.toLowerCase()))desc+=(desc?' · ':'')+ty}
    desc=desc.slice(0,140)||'Movimento';
    items.push({date:data,desc,type:v>0?'in':'out',amount:Math.abs(v),category:iCat>=0?String(r[iCat]||'').trim():''});
    if(fee)items.push({date:data,desc:'Commissione '+desc.slice(0,60),type:'out',amount:fee,category:'Tasse'})}
  const iHo=col(/^titolare$/,/^intestatario$/,/^cardholder$/);const hos=iHo>=0?[...new Set(rows.slice(hi+1).map(r=>String(r[iHo]||'').replace(/\s+/g,' ').trim()).filter(Boolean))]:[];
  const accN=iCo>=0?[...new Set(rows.slice(hi+1).map(r=>String(r[iCo]||'').trim()).filter(Boolean))]:[];
  const hint=issuer||(accN.length===1&&!/^current|^savings$/i.test(accN[0])?accN[0]:'')||fname.replace(/\.(csv|txt|xlsx?)$/i,'').replace(/[_-]+/g,' ').replace(/\b\d[\d ]*\b/g,'').replace(/\b(movimenti|estratto|conto|export|lista|elenco|transazioni|transactions|statement)\b/gi,'').replace(/[<>"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
  const ds=items.map(x=>x.date).sort();
  return{kind:cardL||/carta|card/i.test(hay)?'carta':'csv',issuer,period:ds.length?dLab(ds[0])+' – '+dLab(ds.at(-1)):'',account_hint:cardL&&!issuer?'Carta di credito':hint||'Conto importato',...(hos.length===1&&/^[a-zà-ù' ]{5,60}$/i.test(hos[0])?{holder:hos[0]}:{}),items}}
const mobile=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
async function offer(filename,data,mime){const file=new File([data],filename,{type:mime});
  if(mobile&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return true}catch(e){if(e.name==='AbortError')return false}}
  try{const u=URL.createObjectURL(file);const a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true}catch(e){}
  $('#out').hidden=false;$('#outTxt').value=data;return false}
$('#dlCsv').onclick=()=>{const A=accBy(),q=s=>'"'+String(s??'').replace(/"/g,'""')+'"';const rows=[['data','tipo','descrizione','categoria','conto','conto_destinazione','importo','nota','documento'].join(';'),...[...S.tx].sort((a,b)=>a.data.localeCompare(b.data)).map(t=>[t.data,t.tipo,q(t.descrizione),q(t.categoria),q(A[t.conto]?.nome),q(A[t.contoDest]?.nome),String(t.importo.toFixed(2)).replace('.',','),q(t.nota),q(t.documento)].join(';'))];offer('movimenti.csv','﻿'+rows.join('\n'),'text/csv')};
$('#copy').onclick=()=>navigator.clipboard.writeText($('#outTxt').value).then(()=>toast('Copiato'),()=>toast('Seleziona il testo e copialo a mano'));

