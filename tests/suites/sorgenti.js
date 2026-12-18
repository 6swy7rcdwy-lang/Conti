// app.js è ricomposto da src/ (node tools/build.js): deve essere identico all'unione dei file, e le versioni devono combaciare.
const fs=require('fs'),path=require('path');
module.exports=async t=>{const ROOT=path.resolve(__dirname,'..','..');const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
  t.ok(require(path.join(ROOT,'tools','build.js'))()===rd('app.js'),'app.js è identico a src/ ricomposto (se no: node tools/build.js)');
  const v=rd('app.js').match(/const APPV='([^']*)'/)[1],j=JSON.parse(rd('version.json')).v,ix=rd('index.html');
  t.eq([j,ix.includes(`Versione dell'app: ${v}.`)],[v,true],'la versione è la stessa in app.js, version.json e index.html');
  const c=rd('sw.js').match(/const C='(conti-v\d+)'/)[1];const qs=[...ix.matchAll(/\?v=(conti-v\d+)/g)].map(m=>m[1]);
  t.ok(qs.length>0&&qs.every(q=>q===c),'la cache di sw.js e i ?v= di index.html combaciano ('+c+')')};
