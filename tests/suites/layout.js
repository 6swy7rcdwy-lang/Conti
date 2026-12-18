// Spaziature: 16 px tra riquadri, dai bordi dello schermo, dal pannello laterale (PC) e dalla barra in basso (iPhone).
const path=require('path');
const MISURA=()=>{const v=document.querySelector('.view:not([hidden])');
  const sel='.panel,.chartbox,.tile,.tots>*,.rhero,.figs,.seg,.month,.anav,.kpi,.prevbox,.sharebox,.xtw'+(document.documentElement.dataset.style==='soft'?',.mhd,.wrap>details.more,#resCnt':'');
  const all=[...document.querySelectorAll(sel)].filter(e=>(v.contains(e)||e.closest('.top'))&&e.offsetParent&&e.getBoundingClientRect().height>0&&!e.closest('#sheet'));
  const top=all.filter(e=>!all.some(o=>o!==e&&o.contains(e)&&!o.classList.contains('figs')));
  const R=top.map(e=>{const b=e.getBoundingClientRect();return{c:(e.id||e.className).toString().split(' ')[0],l:Math.round(b.left),r:Math.round(b.right),t:Math.round(b.top+scrollY),b:Math.round(b.bottom+scrollY)}});
  const notes=[...v.querySelectorAll('p.note')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>0).map(e=>{const b=e.getBoundingClientRect();return{l:Math.round(b.left),r:Math.round(b.right),t:Math.round(b.top+scrollY),b:Math.round(b.bottom+scrollY)}});
  const gaps=[];for(const a of R)for(const o of R){if(a===o)continue;
    if(o.l>=a.r&&o.t<a.b&&o.b>a.t&&o.l-a.r<40)gaps.push(['orizz.',a.c,o.c,o.l-a.r]);
    if(o.t>=a.b&&o.l<a.r&&o.r>a.l&&o.t-a.b<40&&![...R,...notes].some(m=>m!==a&&m!==o&&m.t>=a.b&&m.b<=o.t&&m.l<a.r&&m.r>a.l))gaps.push(['vert.',a.c,o.c,o.t-a.b])}
  const tabs=document.querySelector('.tabs').getBoundingClientRect();
  return{L:Math.min(...R.map(x=>x.l)),R:innerWidth-Math.max(...R.map(x=>x.r)),gaps,tabs:{l:Math.round(tabs.left),r:Math.round(innerWidth-tabs.right),t:Math.round(tabs.top),b:Math.round(innerHeight-tabs.bottom)}}};
const run=async(T,ST)=>{const X=ST?' · stile '+ST:'';const W8=1100;const t=Object.assign(Object.create(T),{ok:(c,m)=>T.ok(c,m+X),eq:(a,b,m)=>T.eq(a,b,m+X)});
  const st=async p=>{if(ST){await p.evaluate((s)=>{localStorage.setItem('conti.stile',s);document.querySelector(`[name=stile][value=${s}]`).click()},ST);await p.waitForTimeout(300);t.ok(await p.evaluate(s=>document.documentElement.dataset.style===s,ST),'lo stile scelto si applica')}};
  const seed=async p=>{await p.goto(t.url+'#aggiungi');await p.waitForTimeout(1200);for(const f of ['fineco_movimenti.csv','n26-csv-transactions.csv']){await p.setInputFiles('#pdfIn',path.join(t.dati,f));await p.waitForTimeout(1500)}};
  for(const W of [390,430]){const p=await t.page({viewport:{width:W,height:900},isMobile:true,hasTouch:true});await seed(p);await st(p);
    for(const v of ['home','aggiungi','movimenti','spese','conti','impostazioni']){await p.goto(t.url+'#'+v);await p.waitForTimeout(W8);const m=await p.evaluate(MISURA);
      t.ok(m.L===16&&m.R===16,`iPhone ${W} ${v}: bordi laterali 16 px (sinistra ${m.L}, destra ${m.R})`);
      const bad=m.gaps.filter(g=>Math.abs(g[3]-16)>1);t.ok(!bad.length,`iPhone ${W} ${v}: distanze tra riquadri 16 px`+(bad.length?' → '+bad.map(g=>g.join(' ')).join('; '):''));
      t.ok(m.tabs.l===16&&m.tabs.r===16&&m.tabs.b===16,`iPhone ${W} ${v}: barra in basso a 16 px da lati e fondo (${m.tabs.l}/${m.tabs.r}/${m.tabs.b})`);
      await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,1e7)});await p.waitForTimeout(200);
      const end=await p.evaluate(()=>{const v=document.querySelector('.view:not([hidden])');let lb=0;for(const e of v.querySelectorAll('.panel,.wrap>*,.xtw'+(document.documentElement.dataset.style==='soft'?',footer .wrap':''))){if(!e.offsetParent)continue;const b=e.getBoundingClientRect();if(b.height>0&&b.bottom>lb)lb=b.bottom}return{g:Math.round(document.querySelector('.tabs').getBoundingClientRect().top-lb),corta:document.documentElement.scrollHeight<=innerHeight+1}});
      // pagina più corta dello schermo: l'ultimo riquadro non può arrivare alla barra, basta che non ci finisca sotto
      t.ok(end.corta?end.g>=15:Math.abs(end.g-16)<=1,`iPhone ${W} ${v}: ultimo riquadro a 16 px dalla barra in basso (${end.g}${end.corta?', pagina corta':''})`)}}
  for(const W of [1389,1180]){const p=await t.page({viewport:{width:W,height:1000}});await seed(p);await st(p);
    for(const v of ['home','aggiungi','movimenti','spese','conti']){await p.goto(t.url+'#'+v);await p.waitForTimeout(W8);const m=await p.evaluate(MISURA);
      t.ok(m.L-(m.tabs.l+(W-m.tabs.l-m.tabs.r))===16&&m.R===16,`PC ${W} ${v}: 16 px dal pannello laterale e dal bordo destro`);
      const bad=m.gaps.filter(g=>Math.abs(g[3]-16)>1);t.ok(!bad.length,`PC ${W} ${v}: distanze tra riquadri 16 px`+(bad.length?' → '+bad.map(g=>g.join(' ')).join('; '):''));
      t.ok(m.tabs.l===16,`PC ${W} ${v}: pannello laterale a 16 px dal bordo`)}
    await p.goto(t.url+'#spese');await p.waitForTimeout(W8);
    const col=await p.evaluate(()=>{const f=s=>[...document.querySelectorAll(s)].slice(0,3).map(e=>{const b=e.getBoundingClientRect();return Math.round(b.left)+'-'+Math.round(b.right)});const K=[...document.querySelectorAll('#aKpi .kpi')].map(e=>e.getBoundingClientRect()),P=[document.querySelector('.spie'),...document.querySelectorAll('[data-v=spese] .sec')].map(e=>e.getBoundingClientRect()).filter(b=>b.width);return[[Math.round(K[0].left),Math.round(K.at(-1).right)],P.map(b=>[Math.round(b.left),Math.round(b.right)]),K.length]});
    t.ok(col[1].every(x=>x[0]===col[0][0]&&x[1]===col[0][1]),`PC ${W} spese: riquadri in alto larghi come la torta e le sezioni sotto`+JSON.stringify(col));t.eq(col[2],3,`PC ${W} spese: 3 riquadri in alto`)}};
module.exports=async t=>{await run(t,'');await run(t,'tipo');await run(t,'soft')};
