import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{hasKonanDefenseGrant}=await import("./stock-konan-defense.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),out=[];
  for(const d of [-1,1])for(const route of ["stand","walk","guard","recovery","bottom","forged","lowerJ","lowerU"]){
   const f=stage.floors[d===1?0:1],x=(f.xFrom+f.xTo)/2,y=route==="bottom"||route.startsWith("lower")?570:f.y;
   let a={...createLocalStockActor("konan",{slot:"p2",x,y,facing:d}),actorSymbol:561,energy:50,energyMax:100,qi:13,energyCooldown:24,energyOverLoad:false},b=createLocalStockActor("ichigo",{slot:"p1",x:500,y:570,facing:-d}),i=0;
   const step=input=>a=h.stepActor(a,b,input,{stage,mode:40,tick:++i,outerTick:i,actionEnabled:true,animation:i%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),S={down:true},drop={...S,jump:true},row=()=>[a.frame,a.pose,a.y,a.vecY,a.move?.evidence?.jumpTimes,a.move?.evidence?.event,a.actionState,a.energy,a.qi,hasKonanDefenseGrant(a)];
   if(route==="walk")for(let j=0;j<3;j++)step(d===1?{right:true}:{left:true});
   if(["guard","recovery","forged"].includes(route)){while(a.frame!==931&&i<30)step(S);if(route==="recovery")while(a.frame!==934&&i<60)step({});if(route==="forged")a={...a,konanDefenseGrant:{...a.konanDefenseGrant}};}
   const before=row();step(route==="lowerJ"?{...drop,attack:true}:route==="lowerU"?{...drop,skill:true}:drop);const initial=row(),rows=[initial];
   if(["stand","walk","guard","recovery"].includes(route)){for(let j=0;j<90&&a.pose!=="idle";j++){step({jump:j===4});rows.push(row());}}
   out.push({d,route,before,initial,events:rows.filter(r=>r[5]),frames:[...new Set(rows.map(r=>r[0]))],end:rows.at(-1),minY:Math.min(...rows.map(r=>r[2]))});
  }
  e.dispose();return out;
 });
 console.log(JSON.stringify(proof));
 for(const r of proof){
  if(["stand","walk","guard","recovery"].includes(r.route)){
   assert.equal(r.initial[0],68);assert.equal(r.initial[2],r.before[2]+1);assert.equal(r.initial[3],5);assert.equal(r.initial[4],0);assert.equal(r.initial[5],"drop");assert.equal(r.initial[6],20);assert(!r.initial[9]);assert.deepEqual(r.events.map(x=>[x[5],x[4]]),[["drop",0],["land",2],["idle",2]]);assert([73,74].includes(r.events[1][0]));assert.equal(r.end[2],570);assert.equal(r.end[8],13);assert(r.end[7]>=50);assert.equal(r.minY,r.before[2]+1);
  }else if(r.route==="bottom"){assert(r.initial[0]>=928&&r.initial[0]<=931);assert.equal(r.initial[2],570);assert.notEqual(r.initial[5],"drop");}
  else if(r.route==="forged"){assert.notEqual(r.initial[5],"drop");}
  else assert([r.route==="lowerJ"?269:442,r.route==="lowerJ"?270:443].includes(r.initial[0]),r.route);
 }
}finally{await browser.close();}
