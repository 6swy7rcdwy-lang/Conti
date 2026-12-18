/* ---------- tema ---------- */
{let t='auto';try{t=localStorage.getItem('conti.tema')||'auto'}catch(e){}const r=document.querySelector(`[name=tema][value=${t}]`);if(r)r.checked=true;
 const mq=matchMedia('(prefers-color-scheme: dark)');const metaFix=()=>{const th=document.documentElement.dataset.theme;const dark=th?th==='dark':mq.matches;for(const m of document.querySelectorAll('meta[name=theme-color]')){m.content=dark?'#15141d':'#ffffff';m.removeAttribute('media')}};
 {let st='';try{st=localStorage.getItem('conti.stile')||''}catch(e){}const r2=document.querySelector(`[name=stile][value="${st}"]`);if(r2)r2.checked=true;
 document.querySelectorAll('[name=stile]').forEach(i=>i.onchange=()=>{const v=i.value;if(v)document.documentElement.dataset.style=v;else delete document.documentElement.dataset.style;try{v?localStorage.setItem('conti.stile',v):localStorage.removeItem('conti.stile')}catch(e){}drawChart()})}
 document.querySelectorAll('[name=tema]').forEach(i=>i.onchange=()=>{const v=i.value;if(v==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=v;try{localStorage.setItem('conti.tema',v)}catch(e){}metaFix();drawChart()});
 mq.addEventListener?.('change',metaFix);metaFix()}
/* ---------- boot ---------- */
S=makeDemo();cur=addM(cur,-1);renderAll();showView();
try{localStorage.removeItem('conti.apikey')}catch(e){} // la lettura con chiave Anthropic è stata tolta: la chiave non resta sul dispositivo
(async()=>{try{const d=await idb.get('dati');if(d&&Array.isArray(d.acc)){cur=today().slice(0,7);S={acc:d.acc||[],tx:d.tx||[],bud:d.bud||[],rule:d.rule||[],doc:d.doc||[],ric:d.ric||[]};normAll();mode='local'}}catch(e){}
  navigator.storage?.persist?.().catch(()=>{});renderAll();dataLoaded=true;setTimeout(()=>window.syncNow?.(false),800)})();
const APPV='18 dic 2026, 16:23';
async function hardRefresh(){try{const rs=await navigator.serviceWorker?.getRegistrations?.()||[];await Promise.all(rs.map(r=>r.unregister()));const ks=await caches?.keys?.()||[];await Promise.all(ks.map(k=>caches.delete(k)))}catch(e){}location.replace(location.pathname+'?v='+Date.now()+location.hash)}
async function checkVer(){if(location.protocol!=='https:')return;try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(j.v&&j.v!==APPV){const last=+(sessionStorage.getItem('conti.hr')||0);if(Date.now()-last>60000){sessionStorage.setItem('conti.hr',Date.now());toast('Arriva la nuova versione…');setTimeout(hardRefresh,600)}}}catch(e){}}
$('#forceUp').onclick=()=>{toast('Aggiorno l\'app…');setTimeout(hardRefresh,300)};

