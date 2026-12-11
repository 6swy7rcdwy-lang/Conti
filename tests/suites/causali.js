// 77 causali di banche diverse: ognuna deve finire nella categoria giusta
const CASI=require('../dati/causali.js');
module.exports=async t=>{const p=await t.page();await p.goto(t.url);await p.waitForTimeout(1000);
  const r=await p.evaluate(C=>C.map(([d,tipo])=>T_.ev('classify')(d,tipo)),CASI);
  CASI.forEach(([d,tipo,atteso],i)=>t.ok(r[i]===atteso,`${tipo} "${d}" → ${atteso}${r[i]===atteso?'':' (ottenuto: '+r[i]+')'}`));
  console.log(`  ${r.filter((x,i)=>x===CASI[i][2]).length}/${CASI.length} causali riconosciute`)};
