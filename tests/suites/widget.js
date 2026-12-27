// Widget per iPhone: attivazione, riepilogo cifrato, spese dal widget, unione con l'estratto. Lo script vero gira in un finto Scriptable, il server è finto.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),vm=require('vm');
module.exports=async t=>{const DB={rows:{},w:{},in:[],sql:true,off:false};const U={id:'u1',email:'w@example.com'};const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
  const rpc=(n,b)=>{const uid=Object.keys(DB.w).find(k=>DB.w[k].tok===sha(b.t));if(n==='widget_leggi')return uid?{data:DB.w[uid].data,in:DB.in.filter(x=>x.user_id===uid).map(({id,data})=>({id,data}))}:null;
    if(!uid)return false;if(!DB.in.some(x=>x.id===b.i))DB.in.push({id:b.i,user_id:uid,data:b.d});return true};
  const mock=async r=>{const q=r.request(),u=new URL(q.url()),m=q.method();let b=null;try{b=JSON.parse(q.postData())}catch(e){}const J=(s,o)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:o==null?'':JSON.stringify(o)});
    if(m==='OPTIONS')return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});const p=u.pathname;
    if(p.startsWith('/auth/v1/'))return J(200,{access_token:'a',refresh_token:'r',expires_in:3600,user:U});
    if(p==='/rest/v1/vault'){const row=DB.rows.u1;if(m==='GET')return J(200,row?[row]:[]);if(m==='POST'){DB.rows.u1={rev:b.rev,data:b.data};return J(201)}if(!row||row.rev!==+u.searchParams.get('rev').slice(3))return J(200,[]);Object.assign(row,b);return J(200,[{rev:row.rev}])}
    if(p.startsWith('/rest/v1/widget')&&!DB.sql)return J(404,{code:'PGRST205',message:'x'});
    if(p==='/rest/v1/widget'){if(m==='DELETE'){delete DB.w.u1;DB.in=[];return J(204)}DB.w.u1={tok:b.tok,data:b.data};return J(201)}
    if(p==='/rest/v1/widget_in'){if(m==='DELETE'){const ids=u.searchParams.get('id').slice(4,-1).split(',');DB.in=DB.in.filter(x=>!ids.includes(x.id));return J(204)}return J(200,DB.in.map(({id,data})=>({id,data})))}
    if(p==='/storage/v1/object/list/pdf')return J(200,[]);return J(404,{})};
  const mk=()=>t.page({bypassCSP:true,permissions:['clipboard-read','clipboard-write']},async c=>{await c.addInitScript(()=>localStorage.setItem('conti.sbcfg',JSON.stringify({url:'https://mock.sb',key:'pk'})));await c.route('https://mock.sb/**',mock)});
  const p=await mk();const run=(f,a)=>p.evaluate(f,a),wait=ms=>p.waitForTimeout(ms);
  await p.goto(t.url+'#impostazioni');await wait(900);
  t.ok(/serve l'account/.test(await p.$eval('#wgBox',e=>e.textContent)),'senza account il riquadro spiega che serve l\'accesso');
  // un mese in corso con stipendio e qualche spesa della banca
  const td=await run(()=>T_.ev('today')()),iso=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
  await run(td=>{const {S}=T_.g();T_.ev("mode='local'");S.acc.length=0;S.acc.push({id:'A',nome:'Banca Uno',tipo:'corrente'});S.rule.length=0;S.ric=[];S.bud.length=0;S.doc.length=0;S.doc.push({id:'D1',nome:'uno.csv',conto:'A',tipo:'estratto conto'});S.tx.length=0;
    S.tx.push(...[['s1',td.slice(0,8)+'01','entrata',2000,'Accredito stipendio ACME','Stipendio'],['s2',td.slice(0,8)+'01','uscita',300,'Supermercato Uno','Spesa']].map(([id,data,tipo,importo,descrizione,categoria])=>({id,data,tipo,importo,descrizione,categoria,conto:'A',nota:'',origine:'D1'})));T_.ev("save('tx');renderAll()")},td);
  await run(()=>document.querySelector('#sbWrap').open=true);await p.fill('#sbEmail',U.email);await p.fill('#sbPw','segreta123');await p.click('#sbNew');await p.fill('#sbPw2','segreta123');await p.click('#sbIn');await wait(3500);await p.check('#rcOk');await p.click('#rcDone');
  await run(()=>document.querySelector('#wgWrap').open=true);
  DB.sql=false;await p.click('#wgOn');await wait(500);t.ok(/va eseguito lo SQL del widget/.test(await p.$eval('#wgMsg',e=>e.textContent)),'tabella mancante sul server: messaggio chiaro');DB.sql=true;
  await p.click('#wgOn');await p.waitForSelector('#wgCopy:not([disabled])');await p.click('#wgCopy');await wait(300);const src=await run(()=>navigator.clipboard.readText());
  t.ok(!/__(URL|APIKEY|TOK|KEY)__/.test(src)&&src.includes('https://mock.sb'),'script copiato già compilato');
  const sync=async()=>{await run(()=>syncNow(true));await wait(1200)};const state=()=>run(()=>{const m=T_.ev('today')().slice(0,7);return{out:T_.ms(m).out,tx:T_.g().S.tx.map(x=>({...x})),sum:T_.ev('widgetSummary')()}});
  await sync();const s0=await state();
  t.ok(!/ACME|puoi|Supermercato/.test(JSON.stringify(DB.w)+DB.rows.u1.data)&&!JSON.stringify(DB.w).includes(src.match(/TOK = '([^']+)'/)[1]),'online niente in chiaro, nemmeno il codice dello script');

  // finto Scriptable
  const files={};let shown=null,said=[],answers=[];
  const el=()=>{const e={kids:[],addText(s){const x={text:s};e.kids.push(x);return x},addStack(){const x=el();e.kids.push(x);return x},addImage(){return{}},addSpacer(){},setPadding(){},centerAlignContent(){},topAlignContent(){},layoutVertically(){}};return e};
  const texts=e=>e.kids.flatMap(k=>k.kids?texts(k):[k.text]);
  const scriptable=async(cfg)=>{shown=null;said=[];const font=new Proxy({},{get:()=>()=>({})});class Any{};class Alert{constructor(){this.f=[]}addTextField(ph,v){this.f.push(v);return{setDecimalPadKeyboard(){}}}addAction(){}addCancelAction(){}textFieldValue(i){return this.f[i]}async presentAlert(){said.push([this.title,this.message]);if(!this.f.length)return 0;const a=answers.shift();if(!a)return-1;this.f=a.f;return a.k}}
    class ListWidget{constructor(){Object.assign(this,el())}async presentMedium(){shown=this}};class Color{constructor(h){this.h=h}static dynamic(){return{}}static white(){return{}}};
    class Request{constructor(u){this.u=u}async loadString(){if(DB.off)throw new Error('nessuna connessione');if(this.headers.apikey!=='pk'){this.response={statusCode:401};return'{}'}this.response={statusCode:200};return JSON.stringify(rpc(this.u.split('/').pop(),JSON.parse(this.body)))}}
    class DrawContext{setFillColor(){}fillEllipse(){}getImage(){return{}}};
    const FM={joinPath:(a,b)=>a+'/'+b,documentsDirectory:()=>'/d',readString:f=>{if(!(f in files))throw new Error('no');return files[f]},writeString:(f,s)=>{files[f]=s}};
    const c=vm.createContext({FileManager:{local:()=>FM},Alert,ListWidget,Color,Request,DrawContext,Font:font,Size:Any,Rect:Any,URLScheme:{forRunningScript:()=>'scriptable:///run/Conti'},UUID:{string:()=>crypto.randomUUID().toUpperCase()},config:{runsInWidget:!!cfg,widgetFamily:cfg||null},Script:{name:()=>'Conti',setWidget:w=>shown=w,complete(){}}});
    await vm.runInContext('(async()=>{'+src+'\nglobalThis.T={gcm,amount,b64e,b64d}})()',c);return c.T};
  const T=await scriptable();t.ok(said[0][0]==='Tutto pronto'&&shown,'primo avvio: conferma e anteprima');
  // cifratura dello script uguale a quella standard
  let same=true;for(const n of [0,1,15,16,17,64,333]){const k=crypto.randomBytes(32),iv=crypto.randomBytes(12),d=crypto.randomBytes(n),c=crypto.createCipheriv('aes-256-gcm',k,iv),o=Buffer.concat([c.update(d),c.final()]),r=T.gcm(Uint8Array.from(k),Uint8Array.from(iv),Uint8Array.from(d),true);if(!Buffer.from(r.out).equals(o)||!Buffer.from(r.tag).equals(c.getAuthTag())||Buffer.from(T.b64d(T.b64e(Uint8Array.from(d)))).compare(d))same=false}
  t.ok(same,'AES-GCM dello script identico a quello di Node');
  t.eq(['12,50','12.5','1.234,56','1.234','7','0','abc','12,345','-3',''].map(T.amount),[1250,1250,123456,123400,700,0,0,1234500,0,0],'importi scritti in modi diversi');
  const num=c=>String(Math.round(Math.abs(c)/100)).replace(/\B(?=(\d{3})+$)/g,'.')+' €';
  for(const f of ['small','medium','large','accessoryRectangular','accessoryInline','accessoryCircular']){await scriptable(f);t.ok(texts(shown).join('|').includes(num(s0.sum.puoi)),`widget ${f}: mostra quanto si può ancora spendere`)}
  // aggiunta con errore di importo, poi giusta
  answers=[{f:['abc','Bar Test','Caffè con Àngela 🎂'],k:0},{f:['12,50','Bar Test','Caffè con Àngela 🎂'],k:0}];await scriptable();
  t.ok(DB.in.length===1&&!/Bar|Caff/.test(DB.in[0].data)&&/Aggiunta: 12,50/.test(said.at(-1)[0]),'spesa spedita, cifrata');
  await scriptable('medium');t.ok(texts(shown).join('|').includes(num(s0.sum.puoi-1250)),'il widget la toglie subito, prima che si apra l\'app');
  // senza connessione resta in coda, poi parte
  DB.off=true;answers=[{f:['8','Edicola',''],k:0}];await scriptable();t.ok(DB.in.length===1&&/salvata sul telefono/.test(said.at(-1)[1]),'senza connessione: resta sul telefono');DB.off=false;await scriptable('small');t.ok(DB.in.length===2,'con la connessione parte da sola');
  answers=[{f:['5','Mercato','mele'],k:1}];await scriptable();
  // l'app le prende
  await sync();let s=await state();const by=n=>s.tx.find(x=>x.descrizione===n);
  t.eq([by('Bar Test')?.nota,by('Bar Test')?.importo,by('Bar Test')?.categoria,by('Bar Test')?.data],['Caffè con Àngela 🎂',12.5,'Ristoranti',td],'in Conti con nota, categoria e data');
  t.eq(s.out,s0.out+2050,'contano carta e conto, non i contanti');t.ok(by('Mercato')?.escluso&&by('Mercato').nota==='mele','contanti annotati ma non contati');
  await scriptable('medium');t.ok(texts(shown).join('|').includes(num(s0.sum.puoi-2050)),'widget: le spese già prese non si tolgono due volte');
  await wait(3500);await sync();t.eq([DB.in.length,(await state()).tx.length],[0,s.tx.length],'prese una volta sola e tolte dal server');
  await scriptable('medium');t.ok(texts(shown).join('|').includes(num(s0.sum.puoi-2050)),'widget: stesso numero anche dopo');
  await run(()=>T_.ev('renderAll')());await run(()=>{const x=T_.g().S.tx.find(x=>x.descrizione==='Bar Test');T_.ev('txSheet')(x.id)});t.ok(/Widget, in attesa dell'estratto/.test(await p.$eval('#shBody',e=>e.textContent)),'scheda: spesa in attesa dell\'estratto');await run(()=>T_.ev('closeSheet')());
  // arriva l'estratto: due spese da 12,50, vince quella con la parola in comune; niente doppio conteggio
  await run(([a,b])=>{const {S}=T_.g();S.doc.push({id:'D2',nome:'due.csv',conto:'A',tipo:'estratto conto'});for(const [id,data,imp,d] of [['b1',a,12.5,'Pagamento POS Cartoleria Rossi'],['b2',b,12.5,'Pagamento POS BAR TEST SRL'],['b3',b,8,'Pagamento POS 0012']])S.tx.push(T_.ev('normTx')({id,data,tipo:'uscita',importo:imp,descrizione:d,categoria:'Altro',conto:'A',origine:'D2'}));T_.ev('reconcile')();T_.ev("save('tx');renderAll()")},[td,iso(td,2)]);
  s=await state();const g=id=>s.tx.find(x=>x.id===id);
  t.eq([g('b2').nota,g('b2').categoria,g('b1').nota,g('b3').nota],['Bar Test · Caffè con Àngela 🎂','Ristoranti','','Edicola'],'l\'estratto prende nota e categoria dalla spesa giusta');
  t.ok(!s.tx.some(x=>x.vl&&!x.escluso),'nessuna spesa contata due volte');
  const tot=()=>run(()=>T_.g().S.tx.filter(x=>x.tipo==='uscita'&&!T_.ev('internal')(x)).reduce((a,x)=>a+Math.round(x.importo*100),0));t.eq(await tot(),30000+1250+1250+800,'totale uscite: solo i movimenti della banca');
  await run(()=>T_.ev('reconcile')());await sync();t.eq(await tot(),33300,'rifare il controllo e sincronizzare non cambia niente');
  // non è la stessa: si separano e restano separate
  await run(()=>T_.ev('txSheet')('b3'));await p.click('#shBody [data-vsplit]');await run(()=>T_.ev('reconcile')());s=await state();t.eq([g('b3').nota,s.tx.filter(x=>x.descrizione==='Edicola').length],['',1],'«Non è la stessa spesa» le separa');
  // estratto rimosso: tornano le spese scritte dal widget
  await run(()=>{const b=document.createElement('button');b.dataset.rmdoc='D2';b.dataset.sure='1';document.querySelector('#docs').append(b);b.click()});await wait(500);s=await state();
  t.eq(s.tx.filter(x=>x.vl).map(x=>x.descrizione+'|'+x.nota).sort(),['Bar Test|Caffè con Àngela 🎂','Edicola|','Mercato|mele'],'tolto l\'estratto, le spese del widget tornano com\'erano');
  // importo sbagliato: segnalata in «Da controllare»
  await run(d=>{const {S}=T_.g();for(const x of S.tx)if(x.vl)x.data=d;S.tx.push(T_.ev('normTx')({id:'z',data:T_.ev('today')(),tipo:'uscita',importo:99,descrizione:'Altro negozio',categoria:'Altro',conto:'A',origine:'D1'}));S.tx.push(T_.ev('normTx')({id:'z0',data:d,tipo:'uscita',importo:98,descrizione:'Altro negozio',categoria:'Altro',conto:'A',origine:'D1'}))},iso(td,-15));
  t.eq(await run(()=>T_.ev('anomalies')().filter(x=>/widget/.test(x.why)).length),2,'spese del widget mai trovate negli estratti: segnalate da controllare');
  // secondo dispositivo e disattivazione
  await run(()=>T_.ev("save('tx')"));await sync();const q=await mk();await q.goto(t.url+'#impostazioni');await q.waitForTimeout(900);await q.evaluate(()=>document.querySelector('#sbWrap').open=true);await q.fill('#sbEmail',U.email);await q.fill('#sbPw','segreta123');await q.click('#sbIn');await q.waitForTimeout(3500);
  t.ok(await q.evaluate(()=>!!document.querySelector('#wgCopy')),'sul secondo dispositivo il widget risulta già attivo');
  await run(()=>document.querySelector('#wgWrap').open=true);await p.click('#wgOff');await p.click('#wgOff');await wait(800);t.ok(!DB.w.u1&&await p.$('#wgOn')!==null,'disattivato: riepilogo tolto dal server');
  await scriptable('small');answers=[{f:['3','x',''],k:0}];await scriptable();t.ok(DB.in.length===0&&/disattivato/.test(said.at(-1)[1]),'dopo la disattivazione lo script non può più scrivere');
};
