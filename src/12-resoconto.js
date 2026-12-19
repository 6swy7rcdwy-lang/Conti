/* ---------- resoconto dell'anno (dal 18 dic 2026) ----------
   Schede a tutto schermo da sfogliare, sull'anno appena finito. Solo calcoli già usati dall'app:
   entrate e uscite come la Home (monthStats), spese fisse dalle ricorrenze, stipendio dalle buste paga (payStats).
   Compare in Home dal 15 dicembre al 31 gennaio; sempre in Conti → «Resoconti degli anni». */
{
const YR_MIN=3; // mesi con movimenti perché un anno abbia il suo resoconto
const GIORNI=['la domenica','il lunedì','il martedì','il mercoledì','il giovedì','il venerdì','il sabato'];
const yrNow=()=>{const t=today(),m=+t.slice(5,7),d=+t.slice(8,10);return m===12&&d>=15?t.slice(0,4):m===1?String(+t.slice(0,4)-1):''};
function yrMonths(y){const st=START_.slice(0,7),cm=today().slice(0,7),o=[];for(let i=1;i<=12;i++){const m=y+'-'+pad(i);if(m>cm)break;if(m<st)continue;const s=monthStats(m);if(s.inc||s.out)o.push(m)}return o}
function yrYears(){const cy=today().slice(0,4),now=yrNow();return[...new Set(S.tx.map(t=>t.data.slice(0,4)))].filter(y=>(y<cy||y===now)&&yrMonths(y).length>=YR_MIN).sort().reverse()}
const sumBy=(L,f)=>L.reduce((a,x)=>a+(f(x)||0),0);
const pc=(a,b)=>b?Math.round(a/b*100):0;

function yrData(y){const ms=yrMonths(y);if(ms.length<YR_MIN)return null;const st=ms.map(monthStats),set=new Set(ms),cm=today().slice(0,7);
  const inc=sumBy(st,s=>s.inc),out=sumBy(st,s=>s.out),cat={};for(const s of st)for(const c in s.cat)cat[c]=(cat[c]||0)+s.cat[c];
  const T=S.tx.filter(t=>set.has(t.data.slice(0,7))),spend=T.filter(t=>t.tipo==='uscita'&&!internal(t));
  // spese fisse: le ricorrenze riconosciute (o aggiunte a mano), con i loro movimenti dell'anno
  let R=[];try{R=ricAll().filter(it=>it.tipo==='uscita')}catch(e){}
  const fixed=new Set();const fx=R.map(it=>{const I=it.ids instanceof Set?it.ids:new Set(it.ids||[]);const L=spend.filter(t=>I.has(t.id));L.forEach(t=>fixed.add(t.id));return{n:it.name,v:sumBy(L,t=>ct(t.importo)),ab:L.some(t=>t.categoria==='Abbonamenti')}}).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  const ab=fx.filter(x=>x.ab);
  // mesi: il mese in corso non conta per il più caro e il più leggero; se mancano estratti un mese non vale come «leggero»
  const done=ms.filter(m=>m<cm),ref=done.at(-1)||ms.at(-1),full=done.filter(m=>fullMonth(m,ref)),pool=full.length>=2?full:done.length>=2?done:ms;
  const mOut=m=>st[ms.indexOf(m)].out,hi=pool.reduce((a,m)=>mOut(m)>mOut(a)?m:a),lo=pool.reduce((a,m)=>mOut(m)<mOut(a)?m:a),avg=out/ms.length;
  let why='';{const sh=monthStats(hi).cat;let best=0;for(const c in sh){const d=sh[c]-(cat[c]||0)/ms.length;if(d>best){best=d;why=c}}}
  // posti: negozi e locali (niente fisse, bollette, rate, contanti)
  const NOSHOP=new Set(['Rate e prestiti','Bollette','Tasse','Contanti','Abbonamenti','Casa']),sh={};
  for(const t of spend){if(fixed.has(t.id)||NOSHOP.has(t.categoria))continue;const k=merch(t.descrizione);if(!k||k==='Altro')continue;const o=(sh[k]||={n:k,c:0,v:0});o.c++;o.v+=ct(t.importo)}
  const shops=Object.values(sh),often=shops.filter(x=>x.c>=4).sort((a,b)=>b.c-a.c||b.v-a.v)[0]||null,most=shops.filter(x=>x!==often&&x.c>=2).sort((a,b)=>b.v-a.v).slice(0,2);
  // curiosità
  const wd=[0,0,0,0,0,0,0];let wdT=0;for(const t of spend){const v=ct(t.importo);if(fixed.has(t.id)||v>=ONEOFF)continue;wd[new Date(t.data+'T12:00:00').getDay()]+=v;wdT+=v}
  const wi=wd.indexOf(Math.max(...wd));const days=new Set(spend.map(t=>t.data));
  const d0=ms[0]+'-01',lastDay=ms.at(-1)+'-'+pad(new Date(+ms.at(-1).slice(0,4),+ms.at(-1).slice(5,7),0).getDate()),d1=lastDay<today()?lastDay:today();
  let nd=0,zero=0;for(let d=d0;d<=d1;d=isoAdd(d,1)){nd++;if(!days.has(d))zero++}
  const big=spend.reduce((a,t)=>!a||ct(t.importo)>ct(a.importo)?t:a,null);
  const docs=S.doc.filter(x=>{try{return docTx(x).some(t=>t.data.startsWith(y))}catch(e){return false}}).length;
  // stipendio: dalle buste paga se ci sono, altrimenti dagli accrediti riconosciuti come stipendio
  let P=null;try{P=payStats(y)}catch(e){}
  const pay=P&&P.n?{fonte:'bp',netto:ct(P.netto),n:P.n,mesi:P.G.map(x=>({l:x.p.extra?(/quattordic|14/i.test(x.p.extra)?'14ª':'13ª'):MN[+x.p.periodo.slice(5)-1][0].toUpperCase(),nm:x.p.extra?x.p.extra.toLowerCase()+' di '+mesL(x.p.periodo):mesL(x.p.periodo),v:ct(x.p.netto),x:!!x.p.extra})),
      nor:P.G.filter(x=>!x.p.extra).length,base0:ct(P.base0),base1:ct(P.base1),m0:P.m0,m1:P.m1,prem:ct(P.prem),agg:ct(P.agg),tfr:ct(P.tfr),rimb:ct(P.rimb),rimbN:P.rimbN,
      ferieG:P.ferieG,ferie:P.ferie,permG:P.permG,unit:P.unit,oreG:P.oreG||8}
    :(()=>{const v=st.map(s=>s.icat.Stipendio||0),tot=sumBy(v,x=>x);return tot?{fonte:'mov',netto:tot,n:v.filter(Boolean).length,nor:v.filter(Boolean).length,mesi:ms.map((m,i)=>({l:MN[+m.slice(5)-1][0].toUpperCase(),nm:mesL(m),v:v[i]}))}:null})();
  let trips=null;try{const L=tripList().map(x=>tripStat(x)).filter(s=>s.first.startsWith(y));if(L.length)trips={n:L.length,R:sumBy(L,s=>s.R)}}catch(e){}
  return{y,ms,full:ms.length===12,inc,out,saved:inc-out,cat:Object.entries(cat).sort((a,b)=>b[1]-a[1]),avg,mesi:ms.map(m=>({m,v:mOut(m),cur:m>=cm})),hi,lo,why,
    fx:{tot:sumBy(fx,x=>x.v),n:fx.length,voci:fx.slice(0,3),ab:{n:ab.length,tot:sumBy(ab,x=>x.v)}},often,most,
    cur:{wd:wdT?{g:GIORNI[wi],p:pc(wd[wi],wdT)}:null,zero,nd,big,mov:T.length,docs},pay,trips}}

/* ---------- schede ---------- */
const E=c=>fm(c).replace(/,00(?=\s*€)/,'');const EU=c=>fm(Math.round(c/100)*100).replace(/,00(?=\s*€)/,'');
const N=(c,suf=' €',dec=0)=>`<span class="yn" data-v="${dec?c:Math.round(c/100)}" data-s="${suf}" data-d="${dec}"></span>`;
const mesL=m=>MNL[+m.slice(5)-1].toLowerCase();
const BGS=[
 [['o',-30,-10,90,'vi'],['o',60,70,80,'or']],[['o',55,-15,85,'mg'],['a',-70,84,110,'vi']],[['o',-20,60,70,'or'],['o',70,-10,60,'vi']],
 [['a',62,-22,110,'or'],['o',-30,75,70,'mg']],[['o',40,80,90,'vi'],['o',-40,-20,60,'or']],[['o',-25,-25,110,'mg'],['a',55,78,90,'vi']],
 [['o',65,10,75,'or'],['o',-35,85,75,'vi']],[['o',-40,-30,80,'mg'],['o',60,75,70,'or']],[['o',50,-25,95,'vi'],['o',-30,70,60,'mg']],
 [['o',-30,20,80,'or'],['a',60,76,100,'vi']],[['o',60,-20,80,'mg'],['o',-40,75,85,'vi']],[['o',-30,-10,90,'or'],['o',55,65,95,'vi']]];
const COLV={or:'#ff8a1f',mg:'#e83ad6',vi:'#7b3ff2'};
const bg=i=>'<div class="ybg" aria-hidden="true">'+BGS[i%BGS.length].map(([t,x,y,s,c])=>t==='o'
  ?`<div class="yorb" style="left:${x}%;top:${y}%;width:${s*6}px;height:${s*6}px;background:radial-gradient(circle,${COLV[c]}b3,transparent 68%)"></div>`
  :`<svg class="yarc" style="left:${x}%;top:${y}%;width:${s*5}px;height:${s*5}px" viewBox="0 0 1024 1024"><path d="M720 330 A 270 270 0 1 0 720 694" stroke="${COLV[c]}" stroke-width="60" fill="none" stroke-linecap="round"/></svg>`).join('')+'</div>';
const LOGO='<svg class="ylogo" viewBox="0 0 1024 1024" aria-hidden="true"><path d="M720 330 A 270 270 0 1 0 720 694" fill="none" stroke="url(#yrg)" stroke-width="120" stroke-linecap="round"/><circle cx="760" cy="512" r="58" fill="currentColor"/></svg>';

function yrCards(D){let k=0;const A=()=>`ya" style="--i:${k++}`;const C=[];const add=f=>C.push(()=>{k=0;return f()});
  const per=D.full?'':`Da ${mesL(D.ms[0])} a ${mesL(D.ms.at(-1))}: prima mancano gli estratti conto. `;
  add(()=>`<div class="ygrow"></div>${LOGO.replace('class="ylogo"',`class="ylogo ${A()}"`)}
    <div class="ykick ${A()}">Il resoconto dell'anno</div><h1 class="ybig ygt ${A()}">Il tuo ${D.y}<span class="yu">.</span></h1>
    <p class="ysub ${A()}">${per}Stipendio, spese, quanto hai messo da parte e qualche curiosità, in ${'§'} schede.</p><div class="ygrow"></div>
    <p class="yfoot ${A()}">Tocca a destra per andare avanti, a sinistra per tornare. Tieni premuto per fermare.</p>`);
  const P=D.pay;
  if(P){const avg=P.netto/Math.max(1,P.nor);const mx=P.mesi.reduce((a,x)=>x.v>a.v?x:a,P.mesi[0]);
    add(()=>`<div class="ykick ${A()}">Stipendio</div><h2 class="${A()}">Quest'anno ti sono arrivati</h2>
      <div class="ybig ygt ${A()}">${N(P.netto)}</div>
      <p class="ysub ${A()}">netti${P.fonte==='bp'?` da <b>${P.n} ${P.n===1?'busta paga':'buste paga'}</b>`:''}, in media <b>${EU(avg)}</b> al mese${P.netto<=D.inc?`: il <b>${pc(P.netto,D.inc)}%</b> di tutte le entrate`:''}.</p><div class="ygrow"></div>
      ${P.mesi.length>=2?`<div class="ycols ${A()}">${P.mesi.map(x=>`<div><i data-h="${x.v}" class="${x.x?'mg':''}"></i><span>${esc(x.l)}</span></div>`).join('')}</div>
      <p class="yfoot ${A()}">${P.mesi.some(x=>x.x)?'In magenta le mensilità in più. ':''}Il mese più ricco: <b>${esc(mx.nm)}</b>, ${EU(mx.v)}.</p>`:''}`);
    if(P.fonte==='bp'&&(P.base0&&P.base1&&P.m0!==P.m1||P.tfr||P.prem)){const up=P.base1-P.base0;
      add(()=>`<div class="ykick ${A()}">Busta paga</div>${P.base0&&P.base1&&P.m0!==P.m1?`<h2 class="${A()}">${up>0?'Il tuo stipendio è cresciuto':up<0?'Il tuo stipendio è sceso':'Il tuo stipendio è rimasto uguale'}</h2>
        ${up?`<div class="ybig ${up>0?'ypos':'yneg'} ${A()}">${up>0?'+':'−'}${N(Math.abs(up)/P.base0*100*100,'%',1)}</div>`:''}
        <p class="ysub ${A()}">Lo stipendio base (lordo) è passato da <b>${E(P.base0)}</b> a ${mesL(P.m0)} a <b>${E(P.base1)}</b> a ${mesL(P.m1)}${up?`: <b>${up>0?'+':'−'}${E(Math.abs(up))}</b> al mese`:''}.</p><div class="ygrow"></div>
        <div class="yduo"><div class="${A()}"><div class="ylab"><span>A ${mesL(P.m0)}</span><b>${E(P.base0)}</b></div><div class="yt"><div class="yf" style="background:color-mix(in srgb,var(--ink) 18%,transparent)" data-w="${P.base0/Math.max(P.base0,P.base1)*100}"></div></div></div>
          <div class="${A()}"><div class="ylab"><span>A ${mesL(P.m1)}</span><b>${E(P.base1)}</b></div><div class="yt"><div class="yf" style="background:var(--g-in)" data-w="${P.base1/Math.max(P.base0,P.base1)*100}"></div></div></div></div>`
        :`<h2 class="${A()}">La tua busta paga</h2><div class="ygrow"></div>`}
        <div class="ytiles">${P.prem+P.agg?`<div class="ytile ${A()}"><div class="yk">Premi e mensilità in più</div><div class="yv">${N(P.prem+P.agg)}</div><div class="ys">${pc(P.prem+P.agg,P.netto)}% del netto</div></div>`:''}
          ${P.tfr?`<div class="ytile ${A()}"><div class="yk">TFR maturato</div><div class="yv">${N(P.tfr)}</div><div class="ys">lo ricevi quando lasci il lavoro</div></div>`:''}</div>`)}
    if(P.fonte==='bp'&&P.ferieG!=null){const gg=v=>P.unit==='ore'?Math.round(v/(P.oreG||8)):Math.round(v),g=gg(P.ferieG),tot=g+gg(P.ferie||0);
      add(()=>`<div class="ykick ${A()}">Tempo per te</div><h2 class="${A()}">Ti sei preso</h2>
        <div class="ybig ygt ${A()}">${N(g*100,'')}<span class="yu" style="font-size:.42em"> ${g===1?'giorno':'giorni'}</span></div>
        <p class="ysub ${A()}">di ferie${P.unit==='ore'?` (${Math.round(P.ferieG)} ore)`:''}${tot>g?`, su <b>${tot}</b> (<b>${pc(g,tot)}%</b>)`:''}${P.permG?`, più <b>${Math.round(P.permG)} ${P.unit}</b>${P.unit==='ore'?' '+payGG(P.permG,P.oreG):''} di permessi`:''}.</p>
        ${tot&&tot<=42?`<div class="ydays ${A()}">${Array.from({length:tot},(_,i)=>`<i class="${i<g?'on':''}" style="background-position:${tot>1?i/(tot-1)*100:0}% 0"></i>`).join('')}</div>
        <div class="yleg ${A()}"><span><i style="background:var(--grad)"></i>Godute</span><span><i style="background:var(--field)"></i>Ancora da godere</span></div>`:''}<div class="ygrow"></div>
        ${P.rimb||D.trips?`<div class="ytile ${A()}"><div class="yk">Rimborsi spese</div><div class="yv">${N(P.rimb||D.trips.R)}</div><div class="ys">${D.trips?`${D.trips.n} ${D.trips.n===1?'trasferta':'trasferte'}, che non hanno contato tra le tue spese`:`in ${P.rimbN} ${P.rimbN===1?'mese':'mesi'}`}</div></div>`:''}`)}}
  add(()=>`<div class="ykick ${A()}">Entrate e uscite</div><h2 class="${A()}">Quanto è entrato, quanto è uscito</h2><div class="ygrow"></div>
    <div class="yduo"><div class="${A()}"><div class="ylab"><span>Entrate</span><b class="yl">${N(D.inc)}</b></div><div class="yt yt2"><div class="yf" style="background:var(--g-in)" data-w="${D.inc>=D.out?100:pc(D.inc,D.out)}"></div></div></div>
      <div class="${A()}"><div class="ylab"><span>Uscite</span><b class="yl">${N(D.out)}</b></div><div class="yt yt2"><div class="yf" style="background:var(--g-out)" data-w="${D.out>=D.inc?100:pc(D.out,D.inc)}"></div></div></div></div>
    <p class="ysub ${A()}">${D.inc?`Hai speso il <b>${pc(D.out,D.inc)}%</b> di quello che è entrato, `:''}in media <b>${EU(D.avg)}</b> al mese.</p><div class="ygrow"></div>`);
  add(()=>{const p=D.inc?pc(D.saved,D.inc):0,pos=D.saved>=0;return`<div class="ykick ${A()}">Messo da parte</div><h2 class="${A()}">${pos?'Alla fine dell\'anno ti restano':'Quest\'anno hai speso più di quanto è entrato'}</h2>
    <div class="ybig ${pos?'ypos':'yneg'} ${A()}">${pos?'+':'−'}${N(Math.abs(D.saved))}</div><div class="ygrow"></div>
    ${pos&&D.inc?`<div class="yring ${A()}"><svg viewBox="0 0 220 220"><circle class="yrt" cx="110" cy="110" r="92"/><circle class="yrf" cx="110" cy="110" r="92" data-p="${Math.max(0,Math.min(100,p))}"/></svg><div class="yrc"><div><b>${N(p*100,'%')}</b><small>delle entrate</small></div></div></div><div class="ygrow"></div>`:''}
    <p class="ysub ${A()}">In media <b>${pos?'+':'−'}${EU(Math.abs(D.saved)/D.ms.length)}</b> al mese.${pos&&D.avg?` Messi in fila, valgono <b>${(D.saved/D.avg).toLocaleString('it-IT',{maximumFractionDigits:1})} mesi</b> delle tue spese.`:''}</p>`});
  if(D.cat.length)add(()=>{const T=D.cat.slice(0,5),top=T[0][1];return`<div class="ykick ${A()}">Categorie</div><h2 class="${A()}">Dove sono andati i tuoi soldi</h2><div class="ygrow"></div>
    <div class="yrows">${T.map(([c,v],i)=>`<div class="yrow ${A()}"><span class="yl"><span class="yrank">${i+1}</span>${esc(c)}</span><span class="yr">${EU(v)}<small>${pc(v,D.out)}%</small></span><div class="ytr"><div class="yfi" data-w="${v/top*100}"></div></div></div>`).join('')}</div><div class="ygrow"></div>
    ${D.cat.length>5?`<p class="yfoot ${A()}">Le prime cinque categorie fanno il <b>${pc(sumBy(T,x=>x[1]),D.out)}%</b> delle uscite.</p>`:''}`});
  if(D.often||D.most.length)add(()=>{const o=D.often,L=D.most,m0=L[0]?.v||1;return`<div class="ykick ${A()}">I tuoi posti</div>
    ${o?`<h2 class="${A()}">Il posto dove sei andato più spesso</h2><div class="ybig ygt ${A()}">${N(o.c*100,'')}<span class="yu" style="font-size:.4em"> volte</span></div>
      <p class="ysub ${A()}">da <b>${esc(o.n)}</b>, per <b>${E(o.v)}</b> in tutto: <b>${E(Math.round(o.v/o.c))}</b> a volta.</p>`:`<h2 class="${A()}">Dove hai speso di più</h2>`}<div class="ygrow"></div>
    ${L.length?`<div class="yrows">${L.map(x=>`<div class="yrow ${A()}"><span class="yl">${esc(x.n)}</span><span class="yr">${EU(x.v)}<small>${x.c} volte · ${pc(x.v,D.out)}%</small></span><div class="ytr"><div class="yfi yin" data-w="${x.v/m0*100}"></div></div></div>`).join('')}</div>
      <p class="yfoot ${A()}">Dove hai speso di più, senza contare le spese fisse.</p>`:''}`});
  if(D.mesi.filter(x=>!x.cur).length>=2)add(()=>{const hv=monthStats(D.hi).out,lv=monthStats(D.lo).out;return`<div class="ykick ${A()}">Mese per mese</div><h2 class="${A()}">Il mese più caro è stato ${mesL(D.hi)}</h2>
    <div class="ybig yneg ${A()}">${N(hv)}</div><p class="ysub ${A()}"><b>+${pc(hv-D.avg,D.avg)}%</b> rispetto a un mese medio${D.why?`, soprattutto per <b>${esc(D.why)}</b>`:''}.</p><div class="ygrow"></div>
    <div class="ycols ${A()}">${D.mesi.map(x=>`<div><i data-h="${x.v}" class="${x.m===D.hi?'hi':x.m===D.lo?'lo':''}${x.cur?' cur':''}"></i><span>${MN[+x.m.slice(5)-1][0].toUpperCase()}</span></div>`).join('')}</div>
    ${D.lo!==D.hi?`<div class="ytile ${A()}"><div class="yk">Il mese più leggero</div><div class="yv ypos">${MNL[+D.lo.slice(5)-1].replace(/^./,c=>c.toUpperCase())}, ${EU(lv)}</div><div class="ys">${pc(D.avg-lv,D.avg)}% sotto la media${D.mesi.some(x=>x.cur)?' · il mese in corso non conta':''}</div></div>`:''}`});
  if(D.fx.n)add(()=>{const F=D.fx,p=pc(F.tot,D.out);return`<div class="ykick ${A()}">Spese fisse</div><h2 class="${A()}">Le spese che tornano sempre</h2>
    <div class="ybig ygt ${A()}">${N(F.tot)}</div><p class="ysub ${A()}">in <b>${F.n} ${F.n===1?'spesa ricorrente':'spese ricorrenti'}</b>, il <b>${p}%</b> delle uscite dell'anno.</p>
    <div class="ysplit ${A()}"><div style="background:var(--g-out)" data-w="${p}"></div><div style="background:var(--g-in);opacity:.55" data-w="${100-p}"></div></div>
    <div class="yleg ${A()}"><span><i style="background:var(--g-out)"></i>Fisse ${p}%</span><span><i style="background:var(--g-in);opacity:.55"></i>Tutto il resto ${100-p}%</span></div><div class="ygrow"></div>
    <div class="yrows">${F.voci.map(x=>`<div class="yrow ${A()}"><span class="yl">${esc(x.n)}</span><span class="yr">${EU(x.v)}<small>${pc(x.v,F.tot)}% delle fisse</small></span></div>`).join('')}</div>
    ${F.ab.n?`<div class="ytile ${A()}"><div class="yk">Abbonamenti</div><div class="yv">${N(F.ab.tot)}</div><div class="ys">${F.ab.n} ${F.ab.n===1?'abbonamento':'abbonamenti'}, in media ${E(Math.round(F.ab.tot/D.ms.length))} al mese</div></div>`:''}`});
  add(()=>{const c=D.cur,L=[];if(c.wd&&c.wd.p)L.push(['G',`Il giorno in cui spendi di più è <b>${c.wd.g}</b>: il <b>${c.wd.p}%</b> delle spese di tutti i giorni.`]);
    if(c.nd)L.push(['0',`Hai passato <b>${c.zero} ${c.zero===1?'giorno':'giorni'}</b> senza spendere nulla, il <b>${pc(c.zero,c.nd)}%</b> dei giorni.`]);
    if(c.big)L.push(['↑',`La spesa più grande: <b>${E(ct(c.big.importo))}</b> il ${+c.big.data.slice(8)} ${mesL(c.big.data.slice(0,7))}, in ${esc(c.big.categoria||'Altro')} (${pc(ct(c.big.importo),D.out)}% delle uscite).`]);
    L.push(['#',`<b>${c.mov.toLocaleString('it-IT')} movimenti</b>${c.docs?` letti da <b>${c.docs} ${c.docs===1?'documento':'documenti'}</b>`:''}, messi in ordine dall'app.`]);
    return`<div class="ykick ${A()}">Curiosità</div><h2 class="${A()}">Qualche cosa che forse non sapevi</h2><div class="ygrow"></div>
    <div class="yrows" style="gap:20px">${L.map(([i,t])=>`<div class="yfact ${A()}"><div class="yic">${i}</div><p>${t}</p></div>`).join('')}</div><div class="ygrow"></div>`});
  add(()=>{const pos=D.saved>=0,P=D.pay;const T=[P?['Stipendi netti',E(P.netto),'']:null,['Messo da parte',(pos?'+':'−')+EU(Math.abs(D.saved)),D.inc?pc(D.saved,D.inc)+'% delle entrate':'',pos?'ypos':'yneg'],['Entrate',EU(D.inc),''],['Uscite',EU(D.out),D.inc?pc(D.out,D.inc)+'% delle entrate':''],
      D.cat[0]?['Prima categoria',esc(D.cat[0][0]),pc(D.cat[0][1],D.out)+'% delle uscite']:null,P&&P.ferieG!=null?['Ferie',`${P.unit==='ore'?Math.round(P.ferieG/(P.oreG||8)):Math.round(P.ferieG)} giorni`,'']:D.fx.n?['Spese fisse',EU(D.fx.tot),pc(D.fx.tot,D.out)+'% delle uscite']:null].filter(Boolean).slice(0,6);
    return`<div class="ykick ${A()}">Il tuo ${D.y} in breve</div><h2 class="${A()}">Un anno in ${T.length===6?'sei':T.length===5?'cinque':'quattro'} numeri</h2>
    <div class="ytiles">${T.map(([k,v,s,c])=>`<div class="ytile ${A()}"><div class="yk">${k}</div><div class="yv ${c||''}">${v}</div>${s?`<div class="ys">${s}</div>`:''}</div>`).join('')}</div><div class="ygrow"></div>
    <div class="yshare ${A()}"><button type="button" class="ybtn" data-yr="again">Rivedi</button><button type="button" class="ybtn pri" data-yr="save">Salva immagine</button></div>`});
  const H=C.map(f=>f());H[0]=H[0].replace('§',H.length-1);return{H,T:null}}

/* ---------- immagine da condividere (riepilogo) ---------- */
async function yrImage(D){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');try{await document.fonts.ready}catch(e){}
  g.fillStyle='#15141d';g.fillRect(0,0,W,H);const orb=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col+'99');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
  orb(120,140,520,'#7b3ff2');orb(980,1220,560,'#ff8a1f');orb(1000,260,380,'#e83ad6');
  const gr=g.createLinearGradient(80,0,W-80,0);gr.addColorStop(0,'#ff8a1f');gr.addColorStop(.55,'#e83ad6');gr.addColorStop(1,'#7b3ff2');
  g.save();g.translate(80,96);g.scale(.11,.11);g.lineWidth=120;g.lineCap='round';g.strokeStyle=gr;g.beginPath();g.arc(512,512,270,-Math.PI*.29,Math.PI*.29,true);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(760,512,58,0,7);g.fill();g.restore();
  g.fillStyle='#a7a5be';g.font='600 34px Poppins, sans-serif';g.fillText('Conti',210,170);
  g.fillStyle=gr;g.font='700 112px Poppins, sans-serif';g.fillText('Il mio '+D.y,80,330);
  const pos=D.saved>=0,T=[D.pay?['Stipendi netti',E(D.pay.netto)]:['Entrate',EU(D.inc)],['Messo da parte',(pos?'+':'−')+EU(Math.abs(D.saved)),pos?'#3fd39c':'#ff5f73'],['Uscite',EU(D.out)],[D.inc?'Risparmiato':'Mesi',D.inc?pc(D.saved,D.inc)+'%':String(D.ms.length)],
    D.cat[0]?['Prima categoria',D.cat[0][0]]:null,D.fx.n?['Spese fisse',pc(D.fx.tot,D.out)+'% delle uscite']:null].filter(Boolean).slice(0,6);
  T.forEach(([k,v,col],i)=>{const x=80+(i%2)*470,y=420+Math.floor(i/2)*270;g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.roundRect?g.roundRect(x,y,450,240,36):g.rect(x,y,450,240);g.fill();
    g.fillStyle='#a7a5be';g.font='500 32px Inter, sans-serif';g.fillText(k,x+36,y+70);g.fillStyle=col||'#f4f2fb';let f=64;g.font=`700 ${f}px Poppins, sans-serif`;while(g.measureText(v).width>390&&f>30){f-=4;g.font=`700 ${f}px Poppins, sans-serif`}g.fillText(v,x+36,y+160)});
  g.fillStyle='#a7a5be';g.font='400 28px Inter, sans-serif';g.fillText('Il resoconto dell\'anno, fatto con Conti',80,H-80);
  return new Promise(ok=>c.toBlob(ok,'image/png'))}

/* ---------- motore delle schede ---------- */
const RM=matchMedia('(prefers-reduced-motion: reduce)');const DUR=8000;let Y=null;
const digits=s=>s.replace(/\d/g,d=>`<span class="yd">${d}</span>`);
const fmtN=(v,d)=>v.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d}); // come fm: niente punto nelle cifre da quattro
function yrOpen(y){const D=yrData(y);if(!D){toast('Servono almeno '+YR_MIN+' mesi di movimenti per il resoconto');return}
  yrClose(true);const {H}=yrCards(D);
  const el=document.createElement('div');el.id='yr';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Il tuo '+D.y);
  el.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="yrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset=".55" stop-color="#e83ad6"/><stop offset="1" stop-color="#7b3ff2"/></linearGradient></defs></svg>
    <div class="ydeck"><div class="ybars">${H.map(()=>'<i><b></b></i>').join('')}</div>
    <div class="yyear"><svg viewBox="0 0 1024 1024" aria-hidden="true"><path d="M720 330 A 270 270 0 1 0 720 694" fill="none" stroke="url(#yrg)" stroke-width="120" stroke-linecap="round"/><circle cx="760" cy="512" r="58" fill="currentColor"/></svg>Il tuo ${D.y}</div>
    <div class="ytop"><button type="button" class="yib" data-yr="pause" aria-label="Pausa">❚❚</button><button type="button" class="yib ycl" data-yr="close">Chiudi</button></div>
    ${H.map((h,i)=>`<section class="ycard${i===H.length-1?' ylast':''}">${bg(i)}${h}</section>`).join('')}
    <div class="ytap"><div data-yr="prev"></div><div data-yr="next"></div></div></div>`;
  document.body.appendChild(el);document.documentElement.classList.add('yr-open');
  Y={el,D,cards:[...el.querySelectorAll('.ycard')],bars:[...el.querySelectorAll('.ybars i b')],cur:-1,t0:0,paused:false,pauseAt:0,raf:0};
  // tocchi: sinistra indietro, destra avanti, tenendo premuto si ferma
  let ht=0,held=false;
  el.addEventListener('pointerdown',e=>{const z=e.target.closest('[data-yr=prev],[data-yr=next]');if(!z)return;held=false;clearTimeout(ht);ht=setTimeout(()=>{held=true;yrPause(true)},280)});
  el.addEventListener('pointerup',e=>{clearTimeout(ht);const z=e.target.closest('[data-yr]');if(held){held=false;yrPause(false);return}if(!z)return;const a=z.dataset.yr;
    if(a==='next')yrGo(Y.cur+1);else if(a==='prev')yrGo(Y.cur-1);else if(a==='close')yrClose();else if(a==='pause')yrPause(!Y.paused);else if(a==='again')yrGo(0);else if(a==='save')yrSave()});
  el.addEventListener('pointercancel',()=>{clearTimeout(ht);if(held){held=false;yrPause(false)}});
  yrGo(0);const tick=now=>{if(!Y)return;if(!Y.paused&&Y.cur>=0){const p=Math.min(1,(now-Y.t0)/DUR);Y.bars[Y.cur].style.width=p*100+'%';if(p>=1&&Y.cur<Y.cards.length-1)yrGo(Y.cur+1)}Y.raf=requestAnimationFrame(tick)};Y.raf=requestAnimationFrame(tick);
}
function yrClose(quiet){if(!Y)return;cancelAnimationFrame(Y.raf);Y.el.remove();Y=null;document.documentElement.classList.remove('yr-open')}
function yrPause(v){if(!Y||v===Y.paused)return;Y.paused=v;if(v)Y.pauseAt=performance.now();else Y.t0+=performance.now()-Y.pauseAt;const b=Y.el.querySelector('[data-yr=pause]');b.textContent=v?'▶':'❚❚';b.setAttribute('aria-label',v?'Riprendi':'Pausa')}
function yrReset(c){c.querySelectorAll('.yn').forEach(e=>{const v=+e.dataset.v,d=+e.dataset.d;e.innerHTML=digits(fmtN((RM.matches?v:v*.6)/(d?100:1),d))+e.dataset.s});
  if(RM.matches)return;c.querySelectorAll('.yfi,.yf,.ysplit div').forEach(e=>e.style.width=0);c.querySelectorAll('.ycols i').forEach(e=>e.style.height=0);c.querySelectorAll('.ydays i').forEach(e=>e.classList.remove('show'));
  c.querySelectorAll('.yrf').forEach(e=>{const L=2*Math.PI*92;e.style.strokeDasharray=L;e.style.strokeDashoffset=L})}
function yrPlay(c){const run=()=>{if(!Y||!c.classList.contains('on'))return;
    c.querySelectorAll('.yn').forEach(el=>{const v=+el.dataset.v,d=+el.dataset.d,s=el.dataset.s,dv=d?100:1;if(RM.matches){el.innerHTML=digits(fmtN(v/dv,d))+s;return}
      const from=v*.6,st=performance.now(),T=1500;const step=now=>{const p=Math.min(1,(now-st)/T),e=1-Math.pow(1-p,3);el.innerHTML=digits(fmtN((from+(v-from)*e)/dv,d))+s;if(p<1&&el.isConnected&&c.classList.contains('on'))requestAnimationFrame(step)};requestAnimationFrame(step)});
    c.querySelectorAll('.yfi,.yf,.ysplit div').forEach(e=>e.style.width=e.dataset.w+'%');
    c.querySelectorAll('.ycols').forEach(g=>{const is=[...g.querySelectorAll('i')],m=Math.max(1,...is.map(i=>+i.dataset.h));is.forEach((i,j)=>setTimeout(()=>i.style.height=Math.max(2,+i.dataset.h/m*100)+'%',RM.matches?0:j*40))});
    c.querySelectorAll('.ydays i').forEach((e,j)=>setTimeout(()=>e.classList.add('show'),RM.matches?0:300+j*45));
    c.querySelectorAll('.yrf').forEach(e=>{const L=2*Math.PI*92;e.style.strokeDasharray=L;e.style.strokeDashoffset=L*(1-e.dataset.p/100)})};
  RM.matches?run():setTimeout(run,450)}
function yrGo(i){if(!Y)return;if(i<0)i=0;if(i>=Y.cards.length)return;const C=Y.cards;if(Y.cur>=0)C[Y.cur].classList.remove('on');Y.cur=i;yrReset(C[i]);void C[i].offsetWidth;C[i].classList.add('on');yrPlay(C[i]);
  Y.bars.forEach((b,j)=>b.style.width=j<i?'100%':'0');Y.t0=performance.now();if(Y.paused)Y.pauseAt=Y.t0}
async function yrSave(){if(!Y)return;const D=Y.D;const b=await yrImage(D);if(!b)return;const name=`conti-${D.y}.png`,f=new File([b],name,{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Il mio '+D.y});return}}catch(e){if(e&&e.name==='AbortError')return}
  const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
document.addEventListener('keydown',e=>{if(!Y)return;if(e.key==='Escape')yrClose();else if(e.key==='ArrowRight')yrGo(Y.cur+1);else if(e.key==='ArrowLeft')yrGo(Y.cur-1)});

/* ---------- dove si apre ---------- */
function renderYear(){const ban=$('#yrBan'),box=$('#yrBox');let Ls=[];try{Ls=S.tx.length?yrYears():[]}catch(e){console.warn(e)}const now=yrNow();
  if(ban){const on=!!now&&Ls.includes(now);ban.hidden=!on;if(on){ban.innerHTML=`<svg class="ylogo" viewBox="0 0 1024 1024" aria-hidden="true"><defs><linearGradient id="yrgb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset=".55" stop-color="#e83ad6"/><stop offset="1" stop-color="#7b3ff2"/></linearGradient></defs><path d="M720 330 A 270 270 0 1 0 720 694" fill="none" stroke="url(#yrgb)" stroke-width="120" stroke-linecap="round"/><circle cx="760" cy="512" r="58" fill="currentColor"/></svg><div><b>Il tuo ${now} è pronto</b><small>Stipendio, spese e risparmi, scheda dopo scheda</small></div><span class="ygo">Guarda</span>`;ban.onclick=()=>yrOpen(now)}}
  if(box){box.hidden=!Ls.length;$('#yrList').innerHTML=Ls.map(y=>{const ms=yrMonths(y);return`<div class="rc" data-yr-open="${y}" role="button" tabindex="0" style="cursor:pointer"><div><b>Il tuo ${y}</b><small>${ms.length===12?'Tutto l\'anno':`Da ${mesL(ms[0])} a ${mesL(ms.at(-1))}`}${y===today().slice(0,4)?' · fino a oggi':''}</small></div><span class="ra">Guarda ›</span></div>`}).join('');
    box.onclick=e=>{const r=e.target.closest('[data-yr-open]');if(r)yrOpen(r.dataset.yrOpen)};box.onkeydown=e=>{const r=e.target.closest('[data-yr-open]');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();yrOpen(r.dataset.yrOpen)}}}}
window.renderYear=renderYear;window.yrOpen=yrOpen;window.yrData=yrData;
try{renderYear()}catch(e){console.warn(e)}
}
