/* Animazioni del 18 dic (dal video): lavorano sul DOM già disegnato, senza toccare i calcoli. Spente con "riduci movimento". */
{
const R=document.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)');
const on=()=>!RM.matches;

/* 1. Cambio pagina: la pagina attuale svanisce in fretta, poi entra la nuova (in CSS). Niente istantanee della pagina:
   su iPhone le View Transitions sfocate pesano troppo e fanno perdere fotogrammi. */
let leaving=0;
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||!on()||e.defaultPrevented)return;
  const v=a.getAttribute('href').slice(1);if(!VIEWS.includes(v)||location.hash==='#'+v)return;
  const cur=document.querySelector('.view:not([hidden])');if(!cur)return;
  e.preventDefault();clearTimeout(leaving);
  history.pushState(null,'','#'+v);for(const t of document.querySelectorAll('.tabs a'))t.classList.toggle('on',t===a);vaPill();
  cur.classList.add('va-leave');
  leaving=setTimeout(()=>{cur.classList.remove('va-leave');mark();showView();vaEnter()},150);
},true);
window.addEventListener('hashchange',()=>{vaPill();vaEnter()});

/* 2. Capsula del menu: scivola come una goccia, il bordo davanti parte prima e quello dietro lo segue */
const tabs=document.querySelector('.tabs');let P=null,G=null;
function vaPill(now){
  if(!tabs)return;
  if(!on()){P?.remove();P=null;G=null;tabs.classList.remove('va-has');return}
  const a=tabs.querySelector('a.on');if(!a){P&&(P.style.opacity=0);return}
  const fresh=!P;if(fresh){P=document.createElement('i');P.className='va-pill';tabs.prepend(P)}
  // copia l'aspetto della voce scelta nello stile attuale, poi lo toglie alla voce
  a.style.transition=a.style.animation='none';tabs.classList.remove('va-has');
  const tipo=R.dataset.style==='tipo',cs=getComputedStyle(a,tipo?'::before':null),ra=a.getBoundingClientRect(),rt=tabs.getBoundingClientRect();
  let x=ra.left-rt.left-tabs.clientLeft,y=ra.top-rt.top-tabs.clientTop,w,h;
  if(tipo){x+=parseFloat(cs.left)+(parseFloat(cs.marginLeft)||0);y+=parseFloat(cs.top)+(parseFloat(cs.marginTop)||0);w=parseFloat(cs.width);h=parseFloat(cs.height)}
  else{w=ra.width;h=ra.height}
  Object.assign(P.style,{background:cs.backgroundColor==='rgba(0, 0, 0, 0)'?cs.backgroundImage:cs.backgroundColor,boxShadow:cs.boxShadow,borderRadius:cs.borderRadius,opacity:1});
  a.style.transition=a.style.animation='';tabs.classList.add('va-has');
  const to={x,y,w,h};
  if(!fresh&&!now&&G&&(G.x!==x||G.y!==y)&&P.animate){
    const f=G,hz=Math.abs(x-f.x)>=Math.abs(y-f.y),k=hz?['x','w']:['y','h'],p0=f[k[0]],e0=p0+f[k[1]],p1=to[k[0]],e1=p1+to[k[1]],fw=p1>p0;
    const lead=.72,trail=.28,mp=p0+(p1-p0)*(fw?trail:lead),me=e0+(e1-e0)*(fw?lead:trail);
    const fr=(px,py,pw,ph)=>({transform:`translate(${px}px,${py}px)`,width:pw+'px',height:ph+'px'});
    const mid=hz?fr(mp,f.y+(y-f.y)/2,me-mp,f.h+(h-f.h)/2):fr(f.x+(x-f.x)/2,mp,f.w+(w-f.w)/2,me-mp);
    P.getAnimations().forEach(an=>an.cancel());
    P.animate([fr(f.x,f.y,f.w,f.h),{...mid,offset:.45},fr(x,y,w,h)],{duration:480,easing:'cubic-bezier(.4,0,.2,1)'});
  }
  Object.assign(P.style,{transform:`translate(${x}px,${y}px)`,width:w+'px',height:h+'px'});G=to;
}
addEventListener('resize',()=>vaPill(true));
new MutationObserver(()=>vaPill(true)).observe(R,{attributes:true,attributeFilter:['data-style','data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>vaPill(true));
RM.addEventListener?.('change',()=>vaPill(true));

/* 3-6. Quando la pagina entra o cambia mese: grafico, anelli, liste, cifre */
const ease=t=>1-Math.pow(1-t,3);
const NUM=/^([+−-]?\s?)([\d.]+)(,\d+)?(\s?(?:€|%))$/;
function vaCountUp(el){
  if(el.dataset.vaShown===el.textContent||el.children.length)return; // già contata, in corsa o con altro dentro
  const txt=el.textContent.trim(),m=NUM.exec(txt);if(!m)return;
  const grp=m[2].includes('.'),end=parseInt(m[2].replace(/\./g,''),10),cents=m[3]||'';
  if(!(end>=10))return;
  // salgono solo gli euro interi, da poco sotto il valore e con lo stesso numero di cifre; i centesimi restano fermi.
  // Ogni cifra sta in una casella larga quanto la cifra finale: il numero non cambia larghezza mentre sale.
  const f=new Intl.NumberFormat('it-IT',{maximumFractionDigits:0,useGrouping:grp?'always':false}),fin=f.format(end);
  const from=Math.max(Math.floor(end*.6),10**(String(end).length-1)),D=1500,t0=performance.now()+140;
  el.classList.add('va-num');
  el.innerHTML=esc(m[1])+[...fin].map(c=>/\d/.test(c)?`<span class="vd">${c}</span>`:esc(c)).join('')+esc(cents+m[4]);
  const ds=[...el.querySelectorAll('.vd')];ds.forEach(d=>d.style.width=d.getBoundingClientRect().width+'px');
  const show=v=>{const dg=String(v).padStart(ds.length,'0');ds.forEach((d,i)=>{if(d.textContent!==dg[i])d.textContent=dg[i]})};
  show(from);el.dataset.vaShown=el.textContent;
  const step=t=>{if(!el.isConnected)return;const k=Math.max(0,Math.min(1,(t-t0)/D));if(k<1){show(Math.round(from+(end-from)*ease(k)));el.dataset.vaShown=el.textContent;requestAnimationFrame(step)}else{el.textContent=txt;el.dataset.vaShown=txt}};
  requestAnimationFrame(step);
}
function vaRing(svg){
  const c=svg.querySelectorAll('circle')[1];if(!c||c._va)return;c._va=1;
  const [len,C]=c.getAttribute('stroke-dasharray').split(' ').map(Number);const t0=performance.now()+120,D=1400;
  const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/D));c.setAttribute('stroke-dasharray',`${len*ease(k)} ${C}`);if(k<1)requestAnimationFrame(step)};
  c.setAttribute('stroke-dasharray',`0 ${C}`);requestAnimationFrame(step);
}
function vaChart(){
  const ps=[...document.querySelectorAll('#chart path[data-tip]')];if(!ps.length)return;
  const xs=[...new Set(ps.map(p=>Math.round(parseFloat(p.getAttribute('d').slice(1)))))].sort((a,b)=>a-b);
  ps.forEach(p=>{const i=xs.indexOf(Math.round(parseFloat(p.getAttribute('d').slice(1))));p.style.setProperty('--va-d',(i*0.045).toFixed(3)+'s')});
  document.querySelector('#chart')?.style.setProperty('--va-t',(.5+xs.length*.045).toFixed(2)+'s');
}
const CAS='.leg>button,.hb,.sw,ul.ins>li,.vbl>span,.rrow,tbody>tr';
function vaCascade(root){
  let i=0;for(const el of root.querySelectorAll(CAS)){if(el.closest('[hidden]')||el._vaC)continue;el._vaC=1;
    if(i<18){el.style.setProperty('--va-d',(i*0.035).toFixed(3)+'s');el.classList.add('va-cas')}i++}
}
const BIG='.tile b,.kpi b,.rhero .big,.pbig';
function vaEnter(root){
  if(!on())return;root=root||document.querySelector('.view:not([hidden])');if(!root)return;
  vaChart();root.querySelectorAll('svg.ring').forEach(vaRing);vaCascade(root);root.querySelectorAll(BIG).forEach(vaCountUp);
}
/* app.js ridisegna con innerHTML: guardo cosa arriva di nuovo, ma solo subito dopo un cambio di pagina o di mese
   (non mentre si scrive in una ricerca o si tocca un filtro) */
let q=0,tIn=performance.now();function mark(){tIn=performance.now()}
window.addEventListener('hashchange',mark);
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"],#mPrev,#mNext,#chart [data-m]'))mark()},true);
new MutationObserver(ms=>{if(!on()||performance.now()-tIn>900)return;
  if(ms.every(m=>m.target.closest?.('.va-num')))return;
  if(!q)q=requestAnimationFrame(()=>{q=0;vaEnter()});
}).observe(document.querySelector('main'),{childList:true,subtree:true});
window.addEventListener('load',()=>{vaPill(true);vaEnter()});setTimeout(()=>{vaPill(true);vaEnter()},300);
}
}
