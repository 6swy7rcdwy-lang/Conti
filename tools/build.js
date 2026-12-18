#!/usr/bin/env node
/* Ricompone app.js unendo, in ordine, i file di src/ (00-base.js, 01-…).
   Si modifica sempre src/, poi:  node tools/build.js
   Con --controlla non scrive niente: dice solo se app.js è allineato a src/ (lo usano le prove). */
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),SRC=path.join(ROOT,'src');
const build=()=>fs.readdirSync(SRC).filter(f=>/^\d\d-.*\.js$/.test(f)).sort().map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('');
module.exports=build;
if(require.main===module){const out=build(),cur=fs.readFileSync(path.join(ROOT,'app.js'),'utf8');
  if(process.argv.includes('--controlla')){if(out!==cur){console.error('app.js non è allineato a src/: esegui node tools/build.js');process.exit(1)}console.log('app.js è allineato a src/');}
  else{fs.writeFileSync(path.join(ROOT,'app.js'),out);console.log(out===cur?'app.js invariato':'app.js ricomposto da src/')}}
