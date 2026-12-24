import assert from "node:assert/strict";
export async function verifyArcadeGetsugaFatal(page){
 const read=()=>page.evaluate(()=>({g:window.bvnStockCandidateIntro.ground,a:window.bvnStockArcadeEvidence})),key=page.keyboard;
 const seen={},effects={},marks=new Set(),slow=new Set(),result=[];
 await page.evaluate(()=>{window.fatalAudio=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){
   if(!this.loop&&[9216,26262,15296,23040].includes(this.buffer?.length))window.fatalAudio.push(this.buffer.length);return start.apply(this,a);
 };});
 let dir=false,held=false,cardShot=false,downShot=false;
 async function input(code,wanted,prior){if(wanted!==prior){if(wanted)await key.down(code);else await key.up(code);}return wanted;}
 for(let i=0;i<4000;i++){
   const {g,a}=await read();if(a.phase==="winner"||a.phase==="winner-loading"||a.phase==="winner-unavailable")break;
   assert(!g.reason,JSON.stringify(g));
   const r=g.round,ko=g.settle?.ko;
   if(ko){
     if(!cardShot&&ko.uiPhase==="card"&&ko.sourceFrame>=150&&process.env.BVN_ARCADE_FATAL_CARD){cardShot=true;await page.screenshot({path:process.env.BVN_ARCADE_FATAL_CARD});}
     if(!downShot&&ko.phase==="dead"&&process.env.BVN_ARCADE_FATAL_DOWN){downShot=true;await page.screenshot({path:process.env.BVN_ARCADE_FATAL_DOWN});}
     if(!seen[r]){seen[r]=new Set();effects[r]=new Set();}
     assert.equal(ko.source,"arcade-getsuga-fatal");
     for(const m of ko.fatalFx?.effects??[])effects[r].add(m.source);
     seen[r].add(ko.actorFrame);
     if(ko.slowMotion)slow.add(r);
     if(g.p2.hp===0)marks.add(r);
     if(ko.phase==="dead"&&!result.includes(r))result.push(r);
   }
   const fight=g.phase==="battle"&&!g.settle.nextRound?.starting&&g.settle.phase==="round-active";
   if(fight&&g.p2.hp>80){
     const dx=Math.abs(g.p2.x-g.p1.x),walk=g.p1.pose!=="attack"&&dx>=47;
     dir=await input("d",walk,dir);held=await input("j",!walk&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&dx<47,held);
   }else{
     dir=await input("d",false,dir);held=await input("j",false,held);
     if(fight&&g.p2.hp>0&&g.p1.pose==="idle"&&g.p2.pose==="idle"){
       await key.down("u");await page.clock.runFor(34);await key.up("u");
     }
   }
   await page.clock.runFor(fight?34:100);
 }
 assert.deepEqual([...marks],[1,2]);assert.deepEqual([...slow],[1,2]);assert.deepEqual(result,[1,2]);
 for(const r of [1,2]){
   assert([798,811,816,826,835].every(f=>seen[r].has(f)),JSON.stringify([...seen[r]]));
   assert([679,217,543,261].every(f=>effects[r].has(f)),JSON.stringify([...effects[r]]));
 }
 const audio=await page.evaluate(()=>window.fatalAudio);
 assert.deepEqual(audio,[23040,9216,26262,15296,23040,9216,26262,15296]);
 console.log(JSON.stringify({getsugaFatal:true,frames:Object.fromEntries(Object.entries(seen).map(([r,v])=>[r,[...v]])),slow:[...slow],effects:Object.fromEntries(Object.entries(effects).map(([r,v])=>[r,[...v]])),audio,result}));
}
