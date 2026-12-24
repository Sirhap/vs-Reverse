import assert from "node:assert/strict";
export async function verifyArcadeGetsugaFatal(page,owner="bvnStockCandidateIntro"){
 const read=()=>page.evaluate(id=>({g:window[id].ground,a:window.bvnStockArcadeEvidence}),owner),key=page.keyboard;
 const start=await read(),id=start.g.id;
 const seen={},effects={},marks=new Set(),slow=new Set(),result=[];
 await page.evaluate(()=>{window.fatalAudio=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){
   if(!this.loop&&[9216,26262,15296,23040,16632,14868,12744].includes(this.buffer?.length))window.fatalAudio.push(this.buffer.length);return start.apply(this,a);
 };});
 const link=process.env.BVN_ARCADE_FATAL_LINK==="1",linkedTargets=new Map();
 let dir=false,held=false,skillHeld=false,cardShot=false,downShot=false;
 async function input(code,wanted,prior){if(wanted!==prior){if(wanted)await key.down(code);else await key.up(code);}return wanted;}
 for(let i=0;i<4000;i++){
   const {g,a}=await read();if(a.phase==="winner"||a.phase==="winner-loading"||a.phase==="winner-unavailable")break;
   assert(!g.reason,JSON.stringify(g));
   const r=g.round,ko=g.settle?.ko;
   if(link){const hit=g.contacts.find(c=>c.round===r&&c.kind==="ko"&&c.sourceAction==="ground-u");if(hit)linkedTargets.set(r,[hit.victimFrame,hit.targetActionState]);}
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
     if(link){
       if(fight&&g.p2.hp>0&&g.p1.pose==="attack"&&g.p1.frame>=131&&g.p1.frame<=138&&!skillHeld){await key.down("u");skillHeld=true;}
       else if(skillHeld&&(!fight||g.p1.pose==="ground-u")){await key.up("u");skillHeld=false;}
     }else if(fight&&g.p2.hp>0&&g.p1.pose==="idle"&&g.p2.pose==="idle"){
       await key.down("u");await page.clock.runFor(34);await key.up("u");
     }
   }
   await page.clock.runFor(fight||ko?.slowMotion?34:100);
 }
 if(link){assert.deepEqual([...linkedTargets.keys()],[1,2]);assert([...linkedTargets.values()].every(a=>a[1]===21));}
 assert.deepEqual([...marks],[1,2]);assert.deepEqual([...slow],[1,2]);assert.deepEqual(result,[1,2]);
 for(const r of [1,2]){
   const wanted={sasuke:[798,811,816,826,835],sakura:[932,945,952,961,968],lee:[987,1000,1005,1015,1024],neji:[962,975,980,990,999],kakashi:[1164,1177,1184,1193,1200]}[id];
   assert(wanted.every(f=>seen[r].has(f)),JSON.stringify([...seen[r]]));
   assert([679,217,543,261].every(f=>effects[r].has(f)),JSON.stringify([...effects[r]]));
 }
 const audio=await page.evaluate(()=>window.fatalAudio);
 if(id==="sasuke")assert.deepEqual(audio,[23040,9216,26262,15296,23040,9216,26262,15296]);
 else if(id==="lee")assert.deepEqual(audio,[12744,9216,26262,15296,12744,9216,26262,15296]);
 else if(id==="neji"){const deaths=audio.filter(v=>v===16632||v===14868);assert.equal(deaths.length,2);assert.deepEqual(audio.filter(v=>!deaths.includes(v)),[9216,26262,15296,9216,26262,15296]);}
 else assert.deepEqual(audio,[9216,26262,15296,9216,26262,15296]);
 let ending=await read();for(let i=0;i<200&&ending.a.phase==="winner-loading";i++){await page.clock.runFor(50);await new Promise(r=>setTimeout(r,10));ending=await read();}
 assert.equal(ending.a.phase,"winner");assert.deepEqual(ending.a.series,{winner:1,completedRound:2,cause:"ko",p1Wins:2,p2Wins:0});
 assert.equal(ending.a.mission.score,start.a.mission.score+32832);
 console.log(JSON.stringify({getsugaFatal:id,linkedTargets:Object.fromEntries(linkedTargets),frames:Object.fromEntries(Object.entries(seen).map(([r,v])=>[r,[...v]])),slow:[...slow],effects:Object.fromEntries(Object.entries(effects).map(([r,v])=>[r,[...v]])),audio,result,ending:ending.a.phase,score:ending.a.mission.score,series:ending.a.series}));
}
