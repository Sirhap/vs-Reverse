import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-naruto-replacement.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const A=await import(location.href),P=await import("./original-stock-naruto-replacement.mjs"),pack=await P.loadOriginalStockNarutoReplacement();
  const input={assist:true},a={alive:true,comicType:1,actionState:21,x:400,y:570,facing:1,qi:100,energy:50},hit={id:"k1",power:40,isBreakDef:false};
  const denied=[{...a,comicType:0},{...a,actionState:0},{...a,actionState:20},{...a,actionState:22},{...a,actionState:23},{...a,actionState:24},{...a,qi:99.999},{...a,energy:49.999},{...a,alive:false}];
  if(denied.some(v=>A.startStockNarutoReplacement(pack,v,input,[hit]))||A.startStockNarutoReplacement(pack,a,input,[])||A.startStockNarutoReplacement(pack,a,input,[{...hit,id:"cbs1"}])||A.startStockNarutoReplacement(pack,a,input,[{...hit,isBreakDef:true}])||A.startStockNarutoReplacement(pack,a,input,[{...hit,power:211}])||!A.startStockNarutoReplacement(pack,a,input,[{...hit,power:210}]))throw Error("source threshold");
  const rows=[];
  for(const f of [-1,1]){
   let s=A.startStockNarutoReplacement(pack,{...a,facing:f},input,[hit]);
   if(!s||s.rawX!==250*f||s.deltaX!==125*f||s.x!==400||s.y!==570||s.paidQi!==0||s.paidEnergy!==0||!s.overload||s.playSound!==10||A.ownsStockNarutoReplacement(pack,{...s}))throw Error("native entry");
   const hold=[],protection=[];
   for(let i=1;i<=61;i++){
    if(A.stepStockNarutoReplacement(pack,s,{manualPause:true,effectAnimation:true})!==s)throw Error("manual pause");
    s=A.stepStockNarutoReplacement(pack,s,{effectAnimation:i%2===0,fighterAnimation:true});
    if(s.resumeFrames!==30||s.hold!==61-i||s.playSound!==null||i===1&&s.secondAge!==0)throw Error("hold clock");
    hold.push([s.hold,s.firstAge,s.secondAge]);
   }
   for(let i=1;i<=30;i++){
    const p=A.stepStockNarutoReplacement(pack,s,{effectAnimation:true});
    if(p.resumeFrames!==s.resumeFrames)throw Error("effect tick consumed fighter protection");
    s=A.stepStockNarutoReplacement(pack,s,{effectAnimation:true,fighterAnimation:true});
    if(s.resumeFrames!==30-i)throw Error("native 30 callback contract");
    protection.push(s.resumeFrames);if(s.reenable!==(i===30))throw Error("native final reassert");
   }
   if(!A.stockNarutoReplacementDone(s))throw Error("not cleaned up");
   rows.push({f,hold:hold.length,firstEffect:hold[0],lastEffect:hold.at(-1),protect:protection.length,deltaX:125*f});
  }
  pack.dispose();return rows;
 });
 assert.equal(out.length,2);console.log(JSON.stringify(out));
}finally{await b.close();}
