/* ---- Spese fisse, scadenze e previsione ---- */
const RIC_KW=/rata mutuo|finanziament|affitto|canone|abbonament|iliad|vodafone|windtre|wind tre|fastweb|kena mobile|ho\. mobile|netflix|spotify|disney|apple\.com\/bill|icloud|amazon prime|prime video|dazn|now tv|youtube premium|assicuraz|palestra|telepass/i;
const RIC_CATS=new Set(['Abbonamenti','Bollette','Stipendio','Rate e prestiti','Affitti incassati']),RIC_FREE=new Set(['Ristoranti','Spesa','Trasporti','Svago','Shopping','Regali']);
function ricPrefs(){const o={};for(const r of (S.ric||[]))o[r.k]=r.v;return o}
function ricSet(k,v){S.ric=(S.ric||[]).filter(r=>r.k!==k);if(v)S.ric.push({k,v});persist();renderAll()}
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0};
const p2=n=>String(n).padStart(2,'0');
/* Periodicità: settimanale (w) o ogni n mesi (m,n). Le scadenze sono ancorate al primo mese visto e al giorno abituale,
   limitato a fine mese (31 gen → 28/29 feb → 31 mar). */
const mIdx=d=>+d.slice(0,4)*12+ +d.slice(5,7)-1;
const dDiff=(a,b)=>Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/864e5);
const isEom=d=>+d.slice(8,10)===new Date(+d.slice(0,4),+d.slice(5,7),0).getDate();
const gcd=(a,b)=>b?gcd(b,a%b):a;
const PER_N=[1,2,3,4,6,12];
function weeklyish(L){if(L.length<4)return false;const ds=L.map(t=>t.data).sort(),md=med(L.map(t=>t.importo));if(L.some(t=>Math.abs(t.importo-md)>md*0.15))return false;
  for(let i=1;i<ds.length;i++){const g=dDiff(ds[i],ds[i-1]);if(g<5||g>9)return false}return true}
function ricPer(C,kw){if(weeklyish(C)&&!C.some(t=>t.categoria==='Contanti'))return{u:'w',n:1};const ms=[...new Set(C.map(t=>t.data.slice(0,7)))].sort().map(x=>mIdx(x+'-01'));
  if(ms.length<2){const d=C.map(t=>t.descrizione).join(' ');return /assicuraz|polizza|bollo auto|tassa automobil|\btari\b|\bimu\b/i.test(d)?{u:'m',n:12}:{u:'m',n:1}}
  let g=0;for(let i=1;i<ms.length;i++)g=gcd(ms[i]-ms[i-1],g);if(g<=1||!PER_N.includes(g))return{u:'m',n:1};
  // un mese saltato conta solo se quel conto ha movimenti in quel mese (estratto importato): altrimenti non si può dire e resta mensile
  const accs=new Set(C.map(t=>t.conto)),cov=new Set(S.tx.filter(t=>accs.has(t.conto)).map(t=>mIdx(t.data)));
  for(let x=ms[0]+1;x<ms.at(-1);x++)if(!ms.includes(x)&&!cov.has(x))return{u:'m',n:1};return{u:'m',n:g}}
function perLab(it,short){const p=it.per;if(p.u==='w')return'ogni settimana';const art=d=>[1,8,11].includes(d)?"l'"+d:'il '+d;
  return p.n===1?(short?'ogni mese':'ogni mese verso '+art(it.day)):p.n===12?'ogni anno':'ogni '+p.n+' mesi'}
const perEq=it=>it.per.u==='w'?Math.round(it.amt*52/12):Math.round(it.amt/it.per.n);
function ricOcc(it,from,to){const out=[];
  if(it.end&&it.end<to)to=isoAdd(it.end,1);
  if(it.per.u==='w'){let x=isoAdd(it.last,Math.ceil(dDiff(from,it.last)/7)*7);if(it.man&&x<it.a0)x=it.a0;for(let i=0;x<to&&i<60;i++,x=isoAdd(x,7)){const pd=it.txs.filter(t=>Math.abs(dDiff(t.data,x))<=3);out.push({d:x,paid:pd.length?pd:null})}return out}
  const n=it.per.n,a=mIdx(it.a0);let m=Math.max(mIdx(from),it.man?a:-1e9);m+=((a-m)%n+n)%n;
  for(let i=0;i<40;i++,m+=n){const y=Math.floor(m/12),mo=m%12+1,ym=y+'-'+p2(mo);const d=ym+'-'+p2(Math.min(it.day,new Date(y,mo,0).getDate()));if(d>=to)break;
    const pd=it.txs.filter(t=>t.data.startsWith(ym));if(ym+'-01'>=from.slice(0,7)+'-01')out.push({d,paid:pd.length?pd:null})}return out}
/* Ricorrenze aggiunte a mano: stanno in S.ric come {k:'man:<id>',v:'man',r:{…}} e si sincronizzano con il resto.
   Non creano movimenti: a ogni scadenza si abbina, se c'è, il movimento importato compatibile. */
const RIC_STOP=new Set(['bonifico','pagamento','addebito','accredito','sdd','sepa','rata','mese','canone','spesa','spese','del','della','per','con','dal','alla','carta','pos']);
const ricToks=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!RIC_STOP.has(w));
function ricMan(){return(S.ric||[]).filter(x=>x.v==='man'&&x.r).map(x=>({...x.r,k:x.k}))}
function ricMatch(list){const used=new Set(),td=today(),out=[];
  for(const r of list){const it={k:r.k,man:true,name:r.name,tipo:r.tipo,cat:r.cat,conto:r.conto,amt:r.amt,vari:!!r.vari,per:r.per,a0:r.a0,day:+r.a0.slice(8,10),last:r.a0,end:r.end||'',on:r.on!==false,sure:true,txs:[],amb:{},links:r.links||{},rate:r.rate||null};
    if(it.on){const occ=ricOcc({...it,txs:[]},it.a0,isoAdd(td,45)),win=it.per.u==='w'?3:10,tok=ricToks(r.name);
      for(const o of occ){const L=it.links[o.d];let pick=null;
        if(L&&L!=='-'){const t=S.tx.find(x=>x.id===L);if(t)pick=t}
        else if(!L){const okA=t=>{const c=ct(t.importo);return it.vari?Math.abs(c-it.amt)<=Math.max(300,it.amt*0.4):Math.abs(c-it.amt)<=Math.max(100,it.amt*0.05)};
          const base=S.tx.filter(t=>t.tipo===it.tipo&&!internal(t)&&!(t.tipo==='entrata'&&XSAL.test(t.descrizione))&&!used.has(t.id)&&(!it.conto||t.conto===it.conto)&&Math.abs(dDiff(t.data,o.d))<=win&&okA(t));
          const byName=tok.length?base.filter(t=>{const d=t.descrizione.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');return tok.some(w=>d.includes(w))}):[];
          const C=byName.length?byName:base.filter(t=>Math.abs(ct(t.importo)-it.amt)<=Math.max(1,it.amt*0.01));
          if(C.length===1)pick=C[0];else if(C.length>1)it.amb[o.d]=C.map(t=>t.id)}
        if(pick){used.add(pick.id);it.txs.push({id:pick.id,data:o.d,rd:pick.data,c:ct(pick.importo)})}}}
    it.ids=new Set(it.txs.map(t=>t.id));it.ms=new Set(it.txs.map(t=>t.data.slice(0,7)));out.push(it)}
  return out}
function perAdd(d,per,k){if(per.u==='w')return isoAdd(d,7*per.n*k);const m=addM(d.slice(0,7),per.n*k),dd=+d.slice(8,10),last=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();return m+'-'+pad(Math.min(dd,last))}
// rate: r.rate={n:numero totale,prev:rate pagate prima di quelle viste dall'app,tot:importo totale facoltativo}
function ricRate(it){const R=it.rate;if(!R||!(R.n>0))return null;const td=today();const seen=(it.txs||[]).filter(t=>t.data<=td);const paid=Math.min(R.n,(R.prev||0)+seen.length);
  const paidAmt=(R.prev||0)*it.amt+seen.reduce((a,t)=>a+t.c,0);const left=R.n-paid;const resid=R.tot?Math.max(0,R.tot-paidAmt):left*it.amt;return{n:R.n,paid,left,paidAmt,resid,tot:R.tot||paidAmt+resid,end:it.end}}
function ricAll(){return rcGet('ricAll',ricAll0)}
function ricAll0(){const M=ricMatch(ricMan()),taken=new Set(M.flatMap(it=>[...it.ids]));
  const D=ricDetect().filter(it=>![...it.ids].some(id=>taken.has(id)));return[...D,...M.filter(it=>it.on)].sort((a,b)=>b.amt-a.amt)}
function ricNext(it,after){return ricOcc(it,after,isoAdd(after,800)).find(o=>!o.paid&&o.d>=after)?.d||''}
const first0=C=>C.reduce((a,b)=>a.data<b.data?a:b).data;
// mensilità aggiuntive (tredicesima, quattordicesima): sono stipendio ma non sono lo stipendio del mese, quindi non chiudono la sua scadenza
const XSAL=/mens(ilit[aà])?\.? ?agg|tredicesim|quattordicesim|\b1[34](a|ª|°|esima)? mensilit|gratifica natalizia/i;
function ricDetect(){const P=ricPrefs(),g=new Map();
  // un servizio in abbonamento noto (Sky, Netflix…) scritto in modi diversi da conti diversi resta un'unica voce
  const svc=new Map();for(const t of S.tx){if(t.vl||internal(t)||t.tipo==='giroconto'||!(t.importo>0)||t.tipo==='entrata'&&XSAL.test(t.descrizione))continue;const sv=t.tipo==='uscita'&&String(t.descrizione).match(SUBS_KNOWN),sk=sv&&sv[0].toLowerCase().replace(/\s+/g,'');if(sk&&!svc.has(sk))svc.set(sk,ricMerch(t.descrizione));const k=t.tipo[0]+'|'+(sk?svc.get(sk):ricMerch(t.descrizione));if(!g.has(k))g.set(k,[]);g.get(k).push(t)}
  const out=[];
  for(const [gk,L] of g){const name=gk.slice(2);if(name==='Altro'||name==='Commissioni bancarie')continue;
    const util=L.some(t=>t.categoria==='Bollette'||/telepass/i.test(t.descrizione));const gm=new Set(L.map(t=>t.data.slice(0,7))).size,gkw=L.some(t=>RIC_KW.test(t.descrizione)||SUBS_KNOWN.test(t.descrizione)||RIC_CATS.has(t.categoria));
    if(!gkw&&((L.length/gm>1.5&&!weeklyish(L))||L.every(t=>RIC_FREE.has(t.categoria))))continue;let CL;
    if(util)CL=[L];else{CL=[];for(const t of [...L].sort((a,b)=>a.importo-b.importo)){const c=CL.find(c=>Math.abs(t.importo-c.ref)<=c.ref*0.15);if(c)c.push(t);else{const n=[t];n.ref=t.importo;CL.push(n)}}}
    for(const C of CL){const ms=new Set(C.map(t=>t.data.slice(0,7))),nm=ms.size,suf=util?'':'|'+Math.round(med(C.map(t=>t.importo)));let k=gk+suf;{const kO=gk[0]+'|'+merch(C[0].descrizione)+suf;if(kO!==k&&!(k in P)&&(kO in P))k=kO}
      const kw=C.some(t=>RIC_KW.test(t.descrizione)||SUBS_KNOWN.test(t.descrizione)||RIC_CATS.has(t.categoria));
      const dd=C.map(t=>+t.data.slice(8,10)),dsp=Math.min(Math.max(...dd)-Math.min(...dd),31-Math.max(...dd)+Math.min(...dd));
      const per=ricPer(C,kw);
      // copie dello stesso pagamento (stesso importo a pochi giorni, per esempio da due estratti dello stesso conto in formati diversi)
      // contano una volta sola: altrimenti una rata doppia in un mese sembra un pagamento qualsiasi e la ricorrenza sparisce
      const nU=ricUniq(C);
      let ok=(per.u==='w'&&(kw||!C.every(t=>RIC_FREE.has(t.categoria))))||(nm>=2&&nU/nm<=(util?2.5:1.5)&&(kw||dsp<=6||per.n>1))||(nm===1&&nU<=(util?2:1)&&kw);
      if(ok&&nm>=2&&!kw&&per.u==='m'){const sm=[...ms].sort(),acc=C[0].conto;for(let mm=addM(sm[0],per.n);mm<sm.at(-1);mm=addM(mm,per.n))if(!ms.has(mm)&&S.tx.some(t=>t.conto===acc&&t.data.startsWith(mm))){ok=false;break}}
      if(ok&&!kw&&nm<3&&!util&&C.every(t=>RX.person.test(t.descrizione.toLowerCase())&&/^(Altro|Altre entrate|Regali)$/.test(t.categoria)))ok=false;
      if(ok&&C.every(t=>t.categoria==='Rimborsi'))ok=false;
      if(ok&&!kw&&!util&&per.u==='m'&&per.n>1&&C.length<3)ok=false;
      if(P[k]==='no'||(!ok&&P[k]!=='si'))continue;
      const amt=util?Math.round(C.reduce((s,t)=>s+ct(t.importo),0)/nm):Math.round(med(C.map(t=>ct(t.importo))));
      const t0=C.reduce((a,b)=>a.data>b.data?a:b);
      const nm2=t0.categoria==='Stipendio'?'Stipendio':/rata mutuo/i.test(t0.descrizione)?'Rata mutuo':name;
      const amts=C.map(t=>t.importo),mA=med(amts);const first=C.reduce((a,b)=>a.data<b.data?a:b);
      const day=Math.round(med(C.map(t=>isEom(t.data)&&+t.data.slice(8,10)>=28?31:+t.data.slice(8,10))));
      const ov=(S.ric||[]).find(r=>r.k===k&&r.r);
      if(ov){const o=ov.r;out.push({k,name:o.name||nm2,tipo:t0.tipo,cat:o.cat||t0.categoria,conto:o.conto||t0.conto,amt:o.amt||amt,day:+o.a0?.slice(8,10)||Math.round(med(C.map(t=>+t.data.slice(8,10)))),last:t0.data,a0:o.a0||first0(C),per:o.per||ricPer(C,kw),vari:!!o.vari,end:o.end||'',rate:o.rate||null,sure:true,edited:true,ms,ids:new Set(C.map(t=>t.id)),txs:C.map(t=>({id:t.id,data:t.data,c:ct(t.importo)}))});ricGone(out.at(-1),C,P);continue}
      out.push({k,name:nm2,tipo:t0.tipo,cat:t0.categoria,conto:t0.conto,amt:per.u==='w'?Math.round(med(C.map(t=>ct(t.importo)))):amt,day,last:t0.data,a0:first.data,per,vari:util||(Math.max(...amts)-Math.min(...amts))>mA*0.1,
        sure:nm>=2||P[k]==='si'||(per.u==='w'&&C.length>=4)||(t0.tipo==='uscita'&&SUBS_KNOWN.test(t0.descrizione)),ms,ids:new Set(C.map(t=>t.id)),txs:C.map(t=>({id:t.id,data:t.data,c:ct(t.importo)}))});ricGone(out.at(-1),C,P)}}
  const seen={};for(const it of out){seen[it.name]=(seen[it.name]||0)+1}
  for(const it of out)if(seen[it.name]>1)it.name+=' ('+fm(it.amt).replace(/\s/g,' ')+')';
  return out.sort((a,b)=>b.amt-a.amt)}
/* Ricorrenze finite: dopo l'ultimo pagamento sono passate 2 scadenze di fila senza pagamento (4 se settimanale)
   e per quel conto l'estratto copre già quelle date (altrimenti potrebbe solo mancare l'import): la voce si chiude da sola.
   Vale per le riconosciute dagli estratti, anche se corrette; non se hai messo tu una data di fine o hai detto «È ancora attiva».
   Le scadenze si fermano dopo l'ultimo pagamento, così i mesi passati restano com'erano. */
const RIC_LOAN=/rata (del )?(mutuo|finanziam|prestit)|mutuo|finanziament|prestito|leasing/i;
// rate, mutui e finanziamenti: una voce che sparisce per errore è grave, quindi servono 3 scadenze saltate
const RIC_GONE_N=(u,loan)=>u==='w'?4:loan?3:2;
function ricUniq(C){const L=[...C].sort((a,b)=>a.data<b.data?-1:1),k=[];for(const t of L)if(!k.some(x=>x.importo===t.importo&&x.conto===t.conto&&Math.abs(dDiff(x.data,t.data))<=3))k.push(t);return k.length}
// servizi in abbonamento noti: bastano un pagamento e la categoria Abbonamenti per considerarli fissi, senza chiedere «Si ripete?»
const SUBS_KNOWN=/netflix|spotify|disney|prime video|amazon prime|dazn|now tv|\bsky\b|sky ?italia|icloud|google one|youtube premium|audible|paramount|mediaset ?infinity|timvision|tim vision|crunchyroll|deezer|tidal|apple music|apple tv/i;
function ricGone(it,C,P){if(it.end||it.man||(P||ricPrefs())['fine:'+it.k]==='no')return;const win=it.per.u==='w'?3:10,accs=new Set([...C.map(t=>t.conto),it.conto]);
  let cov='';for(const t of S.tx)if(accs.has(t.conto)&&t.data>cov)cov=t.data;const td=today(),lim=cov<td?cov:td,after=isoAdd(it.last,win);
  const miss=ricOcc({...it,txs:[],end:''},isoAdd(after,1),isoAdd(lim,1)).filter(o=>o.d>after&&isoAdd(o.d,win)<=lim);
  const loan=it.cat==='Rate e prestiti'||C.some(t=>t.categoria==='Rate e prestiti'||RIC_LOAN.test(t.descrizione));
  if(miss.length>=RIC_GONE_N(it.per.u,loan)){it.gone=it.last;it.end=after}}
function ricDates(it,from,to){return ricOcc(it,from,to).filter(o=>!o.paid&&o.d>=from&&o.d<to).map(o=>o.d)}
function isoAdd(iso,days){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
function varAvg(R){const fixed=new Set();for(const it of R)if(it.tipo==='uscita')for(const id of it.ids)fixed.add(id);const cm=today().slice(0,7);
  const months=[...new Set(S.tx.filter(t=>!t.vl&&!internal(t)).map(t=>t.data.slice(0,7)))].filter(m=>m<cm).sort();if(!months.length)return{v:0,f:0,n:0,rough:true,fixed,use:[]};
  const ref=months.at(-1);let use=months.filter(m=>fullMonth(m,ref)).slice(-6),rough=false;if(!use.length){use=months.slice(-6);rough=true}if(use.length<2)rough=true;
  let v=0,f=0,oo=0;for(const m of use){const fx=S.tx.filter(t=>t.data.startsWith(m)&&fixed.has(t.id)).reduce((s,t)=>s+ct(t.importo),0),o=oneOff(m,fixed);v+=Math.max(0,monthStats(m).out-fx-o);f+=fx;oo+=o}
  return{v:Math.round(v/use.length),f:Math.round(f/use.length),oo:Math.round(oo/use.length),n:use.length,rough,fixed,use}}
function varCats(VA){const out={},use=VA.use||[],n=use.length;if(!n)return[];
  for(const m of use){const cat=Object.assign({},monthStats(m).cat);for(const t of S.tx){if(!t.data.startsWith(m)||t.tipo!=='uscita'||internal(t))continue;const c=t.categoria||'Altro',v=ct(t.importo);if(VA.fixed.has(t.id)||v>=ONEOFF){if(c in cat)cat[c]-=v;continue}const o=(out[c]||={v:0,n:0,sh:{}});o.n++;const k=merch(t.descrizione)||t.descrizione;o.sh[k]=(o.sh[k]||0)+v}
    for(const c in cat){(out[c]||={v:0,n:0,sh:{}}).v+=cat[c]}}
  return Object.entries(out).map(([c,o])=>({c,v:Math.round(o.v/n),n:o.n/n,shv:Object.entries(o.sh).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({n:k,v:Math.round(v/n)})),get sh(){return this.shv.slice(0,3).map(x=>x.n)}})).filter(x=>x.v>=100).sort((a,b)=>b.v-a.v)}
const ONEOFF=30000;function oneOff(m,fixed){return S.tx.filter(t=>t.data.startsWith(m)&&t.tipo==='uscita'&&!internal(t)&&!fixed.has(t.id)&&ct(t.importo)>=ONEOFF).reduce((s,t)=>s+ct(t.importo),0)}
const MRE='gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre';
function monthBudget(m,fixed){const L=[];for(const t of S.tx){if(!internal(t))continue;const r=String(t.descrizione).toLowerCase().match(new RegExp('(?:spese|budget)\\s+(?:del\\s+|di\\s+)?(?:mese\\s+(?:di\\s+)?)?('+MRE+')'));if(!r)continue;
    const mi=MRE.split('|').indexOf(r[1])+1;let y=+t.data.slice(0,4);if(mi<+t.data.slice(5,7)-1)y++;if(`${y}-${p2(mi)}`!==m)continue;L.push(t)}
  if(!L.length)return null;const inn=L.filter(t=>t.tipo==='entrata'),src=inn.length?inn:L;const by={};for(const t of src){const a=t.tipo==='entrata'?t.conto:(t.contoDest||pairs()[t.id]?.to||'');(by[a]||=[]).push(t)}
  const [acc,ts]=Object.entries(by).sort((a,b)=>b[1].length-a[1].length)[0];const amt=Math.max(...ts.map(t=>ct(t.importo)));const when=ts.map(t=>t.data).sort()[0];
  const spent=S.tx.filter(t=>t.data.startsWith(m)&&t.conto===acc&&t.tipo==='uscita'&&!internal(t)&&!fixed.has(t.id)&&ct(t.importo)<ONEOFF).reduce((s,t)=>s+ct(t.importo),0);
  return{acc,amt,when,spent,left:amt-spent,name:accBy()[acc]?.nome||''}}
function monthPlan(R,VA){const td=today(),m=td.slice(0,7),to=addM(m,1)+'-01';const IN=R.filter(it=>it.tipo==='entrata'&&it.sure),OUT=R.filter(it=>it.tipo==='uscita');
  const occ=(L)=>L.flatMap(it=>ricDates(it,m+'-01',to).map(d=>({d,it}))).sort((x,y)=>x.d<y.d?-1:1);const st=monthStats(m),ein=occ(IN),eout=occ(OUT);
  const inExp=ein.reduce((s,o)=>s+o.it.amt,0),outExp=eout.reduce((s,o)=>s+o.it.amt,0),big=st.inc+inExp-st.out-outExp;
  const daysLeft=Math.max(1,Math.round((new Date(to+'T12:00:00')-new Date(td+'T12:00:00'))/864e5));
  const fxPaid=S.tx.filter(t=>t.data.startsWith(m)&&VA.fixed.has(t.id)).reduce((s,t)=>s+ct(t.importo),0);const oneM=oneOff(m,VA.fixed),varSpent=Math.max(0,st.out-fxPaid-oneM);const varRest=Math.max(0,VA.v-varSpent);
  const B=monthBudget(m,VA.fixed);const vr=B?Math.max(0,B.left):varRest;return{m,to,st,ein,eout,inExp,outExp,big,daysLeft,varSpent,varRest:vr,oneM,B,end:big-vr,OUT,mon:MNL[+m.slice(5,7)-1].toLowerCase()}}
const usedLab=VA=>VA.use.length?(VA.use.length===1?mLab(VA.use[0]).split(' ')[0].toLowerCase():MNL[+VA.use[0].slice(5,7)-1].slice(0,3).toLowerCase()+'–'+MNL[+VA.use.at(-1).slice(5,7)-1].slice(0,3).toLowerCase()):'';
function planText(P,VA){if(P.B){const B=P.B,head=`Il ${dLab(B.when)} hai spostato <b>${fm(B.amt)}</b> su ${esc(B.name)} per le spese di ${P.mon}: finora ne hai usati <b>${fm(B.spent)}</b>`;
    if(B.left<0)return`${head} e li hai superati di <b style="color:var(--t-neg)">${fm(-B.left)}</b>. Così chiudi il mese a <b style="color:var(${P.end>=0?'--t-pos':'--t-neg'})">${P.end>=0?'+':'−'}${fm(Math.abs(P.end))}</b>.`;
    if(P.end>=0)return`${head}, restano <b>${fm(B.left)}</b>. Anche se li usi tutti chiudi il mese a <b style="color:var(--t-pos)">+${fm(P.end)}</b>.`;
    if(P.big>0)return`${head}, restano <b>${fm(B.left)}</b>. Però le entrate di ${P.mon}, tolte le spese fisse, non bastano a coprirli tutti: se li usi tutti chiudi il mese a <b style="color:var(--t-neg)">−${fm(-P.end)}</b>. Per restare in pari fermati a <b>${fm(P.big)}</b>.`;
    return`${head}, restano <b>${fm(B.left)}</b>. Se li usi tutti chiudi il mese a <b style="color:var(--t-neg)">−${fm(-P.end)}</b>.`}if(!VA.n)return'';const per=VA.n>1?`nei mesi scorsi (${usedLab(VA)}) ne hai spesi in media <b>${fm(VA.v)}</b> al mese`:`a ${usedLab(VA)} ne hai spesi <b>${fm(VA.v)}</b>`;
  const intro=`Per le spese di tutti i giorni (escluse fisse e spese una tantum sopra ${fm(ONEOFF)}) ${per}; a ${P.mon} finora <b>${fm(P.varSpent)}</b>.`;
  if(P.end>=0)return`${intro} A questo ritmo ti bastano: dovresti chiudere il mese con circa <b style="color:var(--t-pos)">+${fm(P.end)}</b>.`;
  return`${intro} A questo ritmo te ne servirebbero ancora circa <b>${fm(P.varRest)}</b>${P.big>0?', più di quanto ti resta':''}: chiuderesti il mese a <b style="color:var(--t-neg)">−${fm(-P.end)}</b>.`}
function renderPlan(){const el=$('#rPlan');if(!el)return;if(mode==='demo'||!S.tx.length){el.hidden=true;return}const R=ricAll();if(!R.length){el.hidden=true;return}el.hidden=false;const VA=varAvg(R),P=monthPlan(R,VA);const BG=P.big<0?Math.min(P.big,P.end):P.big;
  el.innerHTML=`<h2>Da qui a fine ${P.mon}</h2><p class="pbl">${BG>=0?'Per chiudere il mese in pari puoi spendere ancora':'A fine mese rischi di andare sotto di'}</p><p class="pbig" style="color:var(${BG>=0?'--t-pos':'--t-neg'})">${fm(Math.abs(BG))}</p>
    <p class="note" style="margin:4px 0 10px">${P.big>0?`Circa ${fm(Math.round(P.big/P.daysLeft))} al giorno per i ${P.daysLeft} giorni che restano. `:''}Conta ${P.inExp?`le entrate in arrivo (<b>${fm(P.inExp)}</b>, ${P.ein.map(o=>esc(o.it.name)).join(', ')})`:'le entrate già arrivate'} e le spese fisse ancora da pagare (<b>${fm(P.outExp)}</b>).</p>
    <p style="margin:0;font-size:14px">${planText(P,VA)}</p><p style="margin:10px 0 0"><a class="link" href="#home">Vedi le scadenze ›</a></p>`}
const RIC_GR=[['w',1,'Settimanali'],['m',1,'Mensili'],['m',2,'Bimestrali'],['m',3,'Trimestrali'],['m',4,'Quadrimestrali'],['m',6,'Semestrali'],['m',12,'Annuali']];
let ricOpen=null;
function ricMonth(R,m){const from=m+'-01',to=addM(m,1)+'-01',td=today();const T={dueOut:0,paidOut:0,dueIn:0,paidIn:0};
  const items=R.map(it=>{const occ=ricOcc(it,from,to).filter(o=>o.d>=from&&o.d<to);const cnt=it.tipo==='uscita'||it.sure;
    const paidC=occ.reduce((s,o)=>s+(o.paid?o.paid.reduce((a,t)=>a+t.c,0):0),0),expC=occ.filter(o=>!o.paid).length*it.amt,due=paidC+expC;
    const late=occ.some(o=>!o.paid&&o.d<td),allPaid=occ.length&&occ.every(o=>o.paid),amb=occ.find(o=>!o.paid&&it.amb&&it.amb[o.d]);
    const st=!occ.length?'':allPaid?(it.tipo==='entrata'?'Ricevuto':'Pagato'):amb?'Quale movimento?':!it.sure?'Da confermare':late?(it.tipo==='entrata'?'Non ancora arrivato':'Scaduto'):occ.some(o=>o.paid)?'In parte':'Previsto';
    const d=occ.length?(occ.find(o=>!o.paid)||occ.at(-1)).d:ricNext(it,to);
    if(occ.length&&cnt){if(it.tipo==='uscita'){T.dueOut+=due;T.paidOut+=paidC}else{T.dueIn+=due;T.paidIn+=paidC}}
    return{it,occ,due,paidC,st,d,cnt,amb:amb?amb.d:''}});return{items,T}}
function renderRic(){const el=$('#ricBox');if(!el)return;if(mode==='demo'||!S.tx.length){el.hidden=true;return}const R=ricAll(),off=ricMatch(ricMan()).filter(it=>!it.on);el.hidden=false;
  const m=cur,{items:all,T}=ricMonth(R,m),A=accBy(),mon=MNL[+m.slice(5,7)-1].toLowerCase();
  const gone=all.filter(x=>x.it.gone&&!x.occ.length&&x.it.gone<m+'-01'),items=all.filter(x=>!gone.includes(x));
  const stc={Pagato:'ok',Ricevuto:'ok',Scaduto:'ko','Non ancora arrivato':'ko','Da confermare':'q','Quale movimento?':'q','In parte':'',Previsto:''};
  const row=x=>{const it=x.it,inn=it.tipo==='entrata';const amt=x.occ.length?x.due:it.amt;
    const r=`<div class="rr${x.occ.length?'':' off'}" data-rk="${esc(it.k)}" role="button" tabindex="0"><div class="rn"><b>${esc(it.name)}${it.man?'<i class="rman">a mano</i>':''}</b><small>${esc(it.cat||'')}${A[it.conto]?' · '+esc(A[it.conto].nome):''}${x.occ.length>1?' · '+x.occ.length+' volte':''}</small>${(q=>q?`<small class="rrate">Rata ${Math.min(q.n,q.paid+(x.occ.length&&!x.occ.every(o=>o.paid)?1:0))} di ${q.n} · ${q.left?`restano ${q.left} (${fm(q.resid)})${q.end?' fino a '+esc(mLab(q.end.slice(0,7)).toLowerCase()):''}`:'finite'}</small>`:'')(ricRate(it))}</div>
      <div class="rd">${x.occ.length?dLab(x.d):x.d?'prossima '+dLab(x.d):'—'}${x.st?(x.amb?`<button type="button" class="rst q rpick" data-pick="${esc(it.k)}" data-due="${x.amb}">Scegli il movimento</button>`:`<i class="rst ${stc[x.st]}">${x.st}</i>`):''}</div>
      <b class="rv${inn?' in':''}">${inn?'+':''}${fm(amt)}${it.vari&&!(x.occ.length&&x.occ.every(o=>o.paid))?'<i>stimato</i>':''}</b></div>`;
    return`<div class="sw"><div class="swa"><button type="button" data-rdel="${esc(it.k)}" tabindex="-1">Togli</button></div><div class="swf">${r}</div></div>`};
  const groups=RIC_GR.map(([u,n,lab])=>{const L=items.filter(x=>x.it.per.u===u&&x.it.per.n===n);if(!L.length)return'';const D=L.filter(x=>x.occ.length);
    const so=D.filter(x=>x.cnt&&x.it.tipo==='uscita').reduce((s,x)=>s+x.due,0),si=D.filter(x=>x.cnt&&x.it.tipo==='entrata').reduce((s,x)=>s+x.due,0);
    L.sort((a,b)=>(b.occ.length>0)-(a.occ.length>0)||(a.d<b.d?-1:1));const key=u+n;const open=ricOpen?ricOpen.has(key):D.length>0;
    return`<details class="rg" data-g="${key}"${open?' open':''}><summary><span class="rgl"><b>${lab}</b><small>${D.length?`${D.length} ${D.length===1?'scadenza':'scadenze'} a ${mon}`:`nessuna scadenza a ${mon}`} · ${L.length} ${L.length===1?'voce':'voci'}</small></span>
      <span class="rgt">${so?`<b>${fm(so)}</b>`:''}${si?`<b class="in">+${fm(si)}</b>`:''}${!so&&!si?'<b class="mu">—</b>':''}</span></summary><div class="rrl">${L.map(row).join('')}</div></details>`}).join('');
  el.innerHTML=`<div class="rhd"><h3>Scadenze di ${mon}</h3><button type="button" class="ghost radd" id="ricNew">Nuova</button></div>
    ${groups||'<p class="empty">Ancora nessuna ricorrenza: servono almeno due mesi di estratti, oppure aggiungine una con «Nuova».</p>'}
    ${off.length?`<details class="rg"><summary><span class="rgl"><b>Disattivate</b><small>${off.length} ${off.length===1?'voce':'voci'}: non contano nei totali</small></span></summary><div class="rrl">${off.map(it=>`<div class="rr off" data-rk="${esc(it.k)}" role="button" tabindex="0"><div class="rn"><b>${esc(it.name)}</b><small>${esc(perLab(it,1))}</small></div><div class="rd"></div><b class="rv">${fm(it.amt)}</b></div>`).join('')}</div></details>`:''}
    ${gone.length?`<details class="rg" data-gone><summary><span class="rgl"><b>Finite</b><small>${gone.length} ${gone.length===1?'voce':'voci'} non più pagate da ${gone.length===1?'2 scadenze':'almeno 2 scadenze'}: non contano più</small></span></summary><div class="rrl">${gone.map(({it})=>`<div class="rr off" data-rk="${esc(it.k)}" role="button" tabindex="0"><div class="rn"><b>${esc(it.name)}</b><small>pagata fino al ${dLab(it.gone)}</small></div><div class="rd"><button type="button" class="rpick" data-alive="${esc(it.k)}">È ancora attiva</button></div><b class="rv${it.tipo==='entrata'?' in':''}">${it.tipo==='entrata'?'+':''}${fm(it.amt)}</b></div>`).join('')}</div></details>`:''}
    <p class="note" style="margin:12px 0 0">Riconosciuti dagli estratti o aggiunti da te. Contano nel mese solo le voci che scadono in questo mese. Tocca una voce per correggerla, scorrila verso sinistra per toglierla.</p>`;
  el.querySelectorAll('details.rg[data-g]').forEach(d=>d.ontoggle=()=>{ricOpen=new Set([...el.querySelectorAll('details.rg[open][data-g]')].map(x=>x.dataset.g))});
  swipeList(el);
  el.onclick=e=>{if(e.target.id==='ricNew')return ricEdit(null);const pk=e.target.closest('[data-pick]');if(pk)return ricPick(pk.dataset.pick,pk.dataset.due);
    const al=e.target.closest('[data-alive]');if(al){ricSet('fine:'+al.dataset.alive,'no');return toast('Va bene: resta tra le ricorrenti')}
    const dl=e.target.closest('[data-rdel]');if(dl)return ricRemove(dl.dataset.rdel);const r=e.target.closest('[data-rk]');if(r)ricEdit(r.dataset.rk)};
  el.onkeydown=e=>{if(e.key==='Enter'){const r=e.target.closest('[data-rk]');if(r)ricEdit(r.dataset.rk)}}}
const RIC_PER_OPT=[['w1','Ogni settimana'],['m1','Ogni mese'],['m2','Ogni 2 mesi (bimestrale)'],['m3','Ogni 3 mesi (trimestrale)'],['m4','Ogni 4 mesi (quadrimestrale)'],['m6','Ogni 6 mesi (semestrale)'],['m12','Ogni anno']];
function ricPut(k,v,r){S.ric=(S.ric||[]).filter(x=>x.k!==k);if(v)S.ric.push(r?{k,v,r}:{k,v});persist();renderAll()}
function ricRemove(k){const old=(S.ric||[]).find(x=>x.k===k);const keep=old?JSON.parse(JSON.stringify(old)):null;
  if(k.startsWith('man:')){ricPut(k,'');toast('Ricorrenza eliminata',()=>{if(keep){S.ric.push(keep);persist();renderAll()}})}
  else{ricPut(k,'no');toast('Non è più tra le ricorrenti',()=>{S.ric=(S.ric||[]).filter(x=>x.k!==k);if(keep)S.ric.push(keep);persist();renderAll()})}}
function ricPick(k,due){const it=ricMatch(ricMan()).find(x=>x.k===k);if(!it||!it.amb[due])return;const A=accBy();
  $('#shBody').innerHTML=`<h3 style="margin:4px 0 6px">${esc(it.name)}: scadenza del ${dLab(due)}</h3><p class="note" style="margin:0 0 12px">Ci sono più movimenti che potrebbero essere questo pagamento. Quale è?</p>
    <div class="plist">${it.amb[due].map(id=>{const t=S.tx.find(x=>x.id===id);return`<button type="button" class="obtn rpk" data-id="${esc(id)}" style="display:flex;justify-content:space-between;gap:12px;text-align:left"><span>${dLab(t.data)} · ${esc(t.descrizione)}<small style="display:block;color:var(--mute)">${esc(A[t.conto]?.nome||'')}</small></span><b>${fm(ct(t.importo))}</b></button>`}).join('')}
    <button type="button" class="ghost rpk" data-id="-">Nessuno di questi</button></div>`;
  $('#sheet').hidden=false;document.body.style.overflow='hidden';
  $('#shBody').querySelectorAll('.rpk').forEach(b=>b.onclick=()=>{const e=(S.ric||[]).find(x=>x.k===k);if(!e)return;e.r.links={...(e.r.links||{}),[due]:b.dataset.id};closeSheet();persist();renderAll();toast(b.dataset.id==='-'?'Va bene: la scadenza resta da pagare':'Abbinato')})}
function ricEdit(k){const R=ricAll(),man=ricMatch(ricMan()),it=k?(man.find(x=>x.k===k)||R.find(x=>x.k===k)):null;const isMan=!it||it.man;const td=today();
  const v=it?{name:it.name,tipo:it.tipo,amt:it.amt,vari:it.vari,per:it.per.u+it.per.n,a0:it.man?it.a0:(ricNext(it,addM(td.slice(0,7),0)+'-01')||it.a0),end:it.gone?'':it.end||'',conto:it.conto||'',cat:it.cat||'',on:it.on!==false,rate:it.rate||null}
    :{name:'',tipo:'uscita',amt:0,vari:false,per:'m1',a0:td,end:'',conto:S.acc[0]?.id||'',cat:'',on:true,rate:null};
  const before=it&&!it.man?(it.txs||[]).filter(t=>t.data<v.a0).length:0;const rP=v.rate?(v.rate.prev||0)+before:before;
  const cats=t=>[...new Set([...(t==='entrata'?CAT_IN:CAT_OUT),...S.tx.filter(x=>x.tipo===t).map(x=>x.categoria)])].filter(c=>c&&c!=='Giroconto');
  $('#shBody').innerHTML=`<h3 style="margin:4px 0 12px">${!it?'Nuova ricorrenza':isMan?'Modifica ricorrenza':'Correggi ricorrenza riconosciuta'}</h3>
    ${it&&!isMan?'<p class="note" style="margin:-6px 0 12px">L\'ho riconosciuta dai tuoi estratti. Se qualcosa non torna, correggilo qui: da ora vale la tua versione.</p>':''}
    <form id="ricF" class="edf" autocomplete="off">
      <label>Nome<input id="rfN" required maxlength="60" value="${esc(v.name)}" placeholder="Es. Affitto, Assicurazione auto"></label>
      <div class="seg" role="radiogroup" aria-label="Tipo"><label><input type="radio" name="rfT" value="uscita"${v.tipo==='uscita'?' checked':''}><span>Uscita</span></label><label><input type="radio" name="rfT" value="entrata"${v.tipo==='entrata'?' checked':''}><span>Entrata</span></label></div>
      <div class="row2"><label>Importo (€)<input id="rfA" inputmode="decimal" required value="${v.amt?String(v.amt/100).replace('.',','):''}" placeholder="0,00"></label><label>Ogni quanto<select id="rfP">${RIC_PER_OPT.map(([a,b])=>`<option value="${a}"${a===v.per?' selected':''}>${b}</option>`).join('')}</select></label></div>
      <label class="chk2"><input type="checkbox" id="rfV"${v.vari?' checked':''}> L'importo cambia ogni volta (è una stima)</label>
      <div class="row2"><label>${it&&!isMan?'Prossima scadenza':'Prima scadenza'}<input type="date" id="rfD" required value="${esc(v.a0)}"></label><label>Fino al (facoltativo)<input type="date" id="rfE" value="${esc(v.end)}"></label></div>
      <label class="chk2"><input type="checkbox" id="rfR"${v.rate?' checked':''}> È un pagamento a rate (finanziamento, mutuo, acquisto a rate)</label>
      <div class="rfrate" id="rfRB"${v.rate?'':' hidden'}><div class="row2"><label>Rate in tutto<input id="rfRn" inputmode="numeric" value="${v.rate&&!v.rate.tot?v.rate.n:''}" placeholder="Es. 24"></label><label>oppure importo totale (€)<input id="rfRt" inputmode="decimal" value="${v.rate&&v.rate.tot?String(v.rate.tot/100).replace('.',','):''}" placeholder="Es. 1200,00"></label></div>
        <label>Rate già pagate prima di questa scadenza<input id="rfRp" inputmode="numeric" value="${rP}"></label><p class="note" id="rfRI" style="margin:0"></p></div>
      <div class="row2"><label>Conto<select id="rfC"><option value="">Qualsiasi</option>${S.acc.map(a=>`<option value="${esc(a.id)}"${a.id===v.conto?' selected':''}>${esc(a.nome)}</option>`).join('')}</select></label><label>Categoria<select id="rfK"></select></label></div>
      ${isMan&&it?`<label class="chk2"><input type="checkbox" id="rfO"${v.on?' checked':''}> Attiva (se la togli resta salvata ma non conta)</label>`:''}
      <p class="note" id="rfM" style="margin:0"></p>
      <div class="row"><button type="submit" class="pri">Salva</button><button type="button" id="rfX">Annulla</button>${it?`<button type="button" class="ghost danger" id="rfDel">${isMan?'Elimina':'Non è ricorrente'}</button>`:''}</div>
      ${isMan?'<p class="note" style="margin:0">Quando importi un estratto, il pagamento che corrisponde (stesso conto, data vicina, importo simile e nome che compare nella descrizione) viene abbinato da solo alla scadenza: nessun movimento in più.</p>':''}
    </form>`;
  const fillCats=()=>{const t=document.querySelector('[name=rfT]:checked').value;$('#rfK').innerHTML=cats(t).map(c=>`<option${c===v.cat?' selected':''}>${esc(c)}</option>`).join('')};fillCats();
  document.querySelectorAll('[name=rfT]').forEach(i=>i.onchange=fillCats);
  const rInfo=()=>{const a=Math.round(parseAmt($('#rfA').value)*100),pv=$('#rfP').value,per={u:pv[0],n:+pv.slice(1)},d=$('#rfD').value,tot=Math.round(parseAmt($('#rfRt').value)*100)||0,nn=+$('#rfRn').value||(tot&&a?Math.round(tot/a):0),pd=+$('#rfRp').value||0;
    if(!(nn>0)||!/^\d{4}-\d\d-\d\d$/.test(d)){$('#rfRI').textContent='Scrivi quante rate sono in tutto, oppure l\'importo totale.';return null}const left=Math.max(0,nn-pd),end=left?perAdd(d,per,left-1):'';const sn=it?(it.txs||[]).filter(t=>t.data>=d&&t.data<=td).length:0,pn=Math.min(nn,pd+sn),ln=nn-pn;
    $('#rfRI').textContent=ln?`Pagate ${pn} di ${nn}, ne restano ${ln} (${fm(tot?Math.max(0,tot-pn*a):ln*a)}). L'ultima scade il ${dLab(end)}${dLab(end).includes(end.slice(0,4))?'':' '+end.slice(0,4)}.`:'Risultano già tutte pagate.';return{n:nn,pd,tot,end}};
  $('#rfR').onchange=()=>{$('#rfRB').hidden=!$('#rfR').checked;if($('#rfR').checked)rInfo()};['#rfRn','#rfRt','#rfRp','#rfA','#rfP','#rfD'].forEach(x=>$(x).addEventListener('input',()=>{if($('#rfR').checked)rInfo()}));if(v.rate)rInfo();
  $('#sheet').hidden=false;document.body.style.overflow='hidden';
  $('#rfX').onclick=closeSheet;if($('#rfDel'))$('#rfDel').onclick=()=>{closeSheet();ricRemove(k)};
  $('#ricF').onsubmit=e=>{e.preventDefault();const m=$('#rfM');const name=$('#rfN').value.trim(),amt=Math.round(parseAmt($('#rfA').value)*100),pv=$('#rfP').value,a0=$('#rfD').value,end=$('#rfE').value;
    if(!name)return m.textContent='Scrivi un nome.';if(!(amt>0))return m.textContent='Scrivi un importo.';if(!/^\d{4}-\d\d-\d\d$/.test(a0))return m.textContent='Scegli la data della scadenza.';if(end&&end<a0)return m.textContent='La data di fine viene prima della scadenza.';
    const r={name,tipo:document.querySelector('[name=rfT]:checked').value,amt,vari:$('#rfV').checked,per:{u:pv[0],n:+pv.slice(1)},a0,end,conto:$('#rfC').value,cat:$('#rfK').value};
    if($('#rfR').checked){const q=rInfo();if(!q)return m.textContent='Scrivi quante rate sono in tutto, oppure l\'importo totale.';const seenB=it&&!it.man?(it.txs||[]).filter(t=>t.data<a0).length:0;
      r.rate={n:q.n,prev:Math.max(0,q.pd-seenB),...(q.tot?{tot:q.tot}:{}),auto:!end||(it&&it.rate&&it.rate.auto&&end===it.end)};if(r.rate.auto)r.end=q.end||a0}
    if(isMan){const old=it?(S.ric||[]).find(x=>x.k===k)?.r:null;if($('#rfO'))r.on=$('#rfO').checked;if(old&&old.a0===a0&&JSON.stringify(old.per)===JSON.stringify(r.per))r.links=old.links;ricPut(k||'man:'+nid(),'man',r)}
    else ricPut(k,'si',r);
    closeSheet();toast(it?'Ricorrenza aggiornata':'Ricorrenza aggiunta')}}
/* Un solo calcolo per la Home: entrate e uscite del mese, già successe e previste. Lo usano il riquadro "Come chiudi il mese" e le prove. */
function homePlan(m){const R=ricAll(),VA=varAvg(R),cm=today().slice(0,7);const fxOf=mm=>S.tx.filter(t=>t.data.startsWith(mm)&&VA.fixed.has(t.id)).reduce((a,t)=>a+ct(t.importo),0);let o;
  if(m===cm){const P=monthPlan(R,VA);o={k:'now',P,inA:P.st.inc,inE:P.inExp,outA:P.st.out,fxPaid:Math.max(0,P.st.out-P.varSpent-P.oneM),varSpent:P.varSpent,oneM:P.oneM,fxE:P.outExp,varE:P.varRest,B:P.B}}
  else if(m<cm){const st=monthStats(m),fx=fxOf(m),one=oneOff(m,VA.fixed);o={k:'past',inA:st.inc,inE:0,outA:st.out,fxPaid:Math.min(fx,st.out),varSpent:Math.max(0,st.out-fx-one),oneM:Math.min(one,Math.max(0,st.out-fx)),fxE:0,varE:0}}
  else{const {T}=ricMonth(R,m);o={k:'next',inA:0,inE:T.dueIn,outA:0,fxPaid:0,varSpent:0,oneM:0,fxE:T.dueOut,varE:VA.n?VA.v:0}}
  o.R=R;o.VA=VA;o.m=m;o.inT=o.inA+o.inE;o.outT=o.outA+o.fxE+o.varE;o.end=o.inT-o.outT;o.fx=o.fxPaid+o.fxE;o.vr=o.varSpent+o.varE;return o}
function renderForecast(){const el=$('#planBox');if(!el)return;if(mode==='demo'||!S.tx.length){el.hidden=true;return}el.hidden=false;
  const m=cur,td=today(),cm=td.slice(0,7),mon=MNL[+m.slice(5,7)-1].toLowerCase();let per='m';try{per=localStorage.getItem('conti.prev')||'m'}catch(e){}if(m!==cm)per='m';
  const H=homePlan(m),{R,VA}=H;const last=S.tx.reduce((a,t)=>!t.vl&&t.data>a?t.data:a,'');const stale=m===cm&&last&&last<isoAdd(td,-10);
  const L=(a,b,c='')=>`<div class="pl${c}"><span>${a}</span><b>${b}</b></div>`,est=' <i>stima</i>',pc=v=>H.outT?Math.round(v/H.outT*100):0;
  const sgn=v=>`<b class="pbig" style="color:var(${v>=0?'--t-pos':'--t-neg'})">${v>=0?'+':'−'}${fm(Math.abs(v))}</b>`;
  let title,bigLab,big,sub='',lines='';
  if(per!=='m'){const days=per==='90'?90:30,to=isoAdd(td,days),occ=(Lx)=>Lx.flatMap(it=>ricDates(it,td,to).map(d=>({d,it})));
    const inE=occ(R.filter(it=>it.tipo==='entrata'&&it.sure)).reduce((s,o)=>s+o.it.amt,0),fxE=occ(R.filter(it=>it.tipo==='uscita')).reduce((s,o)=>s+o.it.amt,0),vE=Math.round(VA.v*days/30);
    title=`I prossimi ${days} giorni`;bigLab=`Dovresti ${inE-fxE-vE>=0?'mettere da parte':'andare sotto di'} circa`;big=inE-fxE-vE;
    lines=L('Entrate previste'+est,fm(inE),' est')+L('Spese fisse previste'+est,fm(fxE),' est')+L('Spese non fisse, al tuo ritmo'+est,fm(vE),' est')+L('Totale',`<span style="color:var(${big>=0?'--t-pos':'--t-neg'})">${big>=0?'+':'−'}${fm(Math.abs(big))}</span>`,' t')}
  else{title=H.k==='past'?`Com'è andato ${mon}`:`Come chiudi ${mon}`;bigLab=H.k==='past'?'Hai chiuso il mese a':H.k==='now'?'Se va come al solito, chiudi il mese a circa':'Se va come al solito, dovresti chiudere il mese a circa';big=H.end;
    if(H.k==='now'){const P=H.P;sub=(P.big>0&&H.end<0?`Per restare in pari puoi spendere ancora <b>${fm(P.big)}</b>, circa ${fm(Math.round(P.big/P.daysLeft))} al giorno. `:'')+planText(P,VA)}
    const fut=H.k!=='past';
    lines=`<div class="hpc"><h4>Entrate</h4>`+(H.k==='past'?L('Arrivate',fm(H.inA)):H.k==='now'?L('Arrivate',fm(H.inA))+L('In arrivo'+est,fm(H.inE),' est'):L('Previste'+est,fm(H.inE),' est'))+L('Totale entrate',`<span style="color:var(--t-in)">${fm(H.inT)}</span>`,' t')+
      `</div><div class="hpc"><h4>Uscite</h4>`+(H.k!=='next'?L(H.k==='past'?'Spese del mese':'Già spese',fm(H.outA))+L('fisse',fm(H.fxPaid),' s')+L('non fisse',fm(H.varSpent),' s')+(H.oneM?L(`straordinarie (da ${fm(ONEOFF)} in su)`,fm(H.oneM),' s'):''):'')+
      (fut?L((H.k==='now'?'Fisse ancora da pagare':'Spese fisse previste')+est,fm(H.fxE),' est')+L((H.k==='now'?'Non fisse ancora previste':'Spese non fisse, al tuo ritmo')+est,fm(H.varE),' est'):'')+
      L(`Totale uscite<small>fisse ${pc(H.fx)}% · non fisse ${pc(H.vr)}%${H.oneM?` · straordinarie ${pc(H.oneM)}%`:''}</small>`,`<span style="color:var(--t-out)">${fm(H.outT)}</span>`,' t')+'</div>'}
  el.innerHTML=`<h3>${title}</h3>${m===cm?`<div class="seg" role="radiogroup" aria-label="Periodo della previsione" style="margin:12px 0">${[['m','Questo mese'],['30','30 giorni'],['90','90 giorni']].map(([v,l])=>`<label><input type="radio" name="prevp" value="${v}"${v===per?' checked':''}><span>${l}</span></label>`).join('')}</div>`:''}
    <p class="pbl">${bigLab}</p><p style="margin:0">${sgn(big)}</p>${sub?`<p class="note" style="margin:6px 0 4px">${sub}</p>`:''}<div class="plist hplan">${lines}</div>
    ${m>=cm?`<p class="note" style="margin:12px 0 0">Le voci con <i>stima</i> vengono dalle scadenze qui sotto e da quanto spendi di solito${VA.rough?', con pochi mesi completi di dati: più estratti importi, più è precisa':''}.${stale?` Gli ultimi movimenti importati sono del ${dLab(last)}: importa gli estratti nuovi per un calcolo più preciso.`:''}</p>`:''}`;
  el.querySelectorAll('[name=prevp]').forEach(i=>i.onchange=()=>{try{localStorage.setItem('conti.prev',i.value)}catch(e){}renderForecast()})}
