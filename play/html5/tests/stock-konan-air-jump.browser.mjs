import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{hasStockAirStrikeGrant}=await import("./jump-preview-state.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),out=[];
  for(const d of [-1,1])for(const route of ["lateK","heldK","earlyK","disabled","foreign"]){
   let a={...createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:d}),actorSymbol:561,energy:50,energyMax:100,qi:13,energyCooldown:24,energyOverLoad:false},b=createLocalStockActor("ichigo",{slot:"p1",x:500+180*d,y:570,facing:-d}),i=0;
   const step=(input,enabled=true)=>a=h.stepActor(a,b,input,{stage,mode:40,tick:++i,outerTick:i,actionEnabled:enabled,animation:i%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),row=()=>({f:a.frame,y:a.y,x:a.x,d:a.facing,v:a.vecY,jump:a.move?.evidence?.jumpTimes,air:a.move?.jumpState?.airHitTimes,grant:a.move?.jumpState?.jumpGranted,strike:hasStockAirStrikeGrant(a.move,"konan"),phase:a.move?.jumpState?.phase,delay:a.move?.jumpState?.jumpDelay,ev:a.move?.evidence?.event,qi:a.qi,energy:a.energy});
   const rows=[],K={jump:true};step(K);rows.push(row());
   let triedEarly=false,triedThird=false,attempt=null,foundSecond=false,third=null;
   for(let j=0;j<240&&a.pose!=="idle";j++){
    const s=a.move?.jumpState;let key={};
    if(route==="earlyK"&&!triedEarly&&a.inAir&&s?.frame===58){key=K;triedEarly=true;attempt=[...rows.slice(-1)];}
    if(route==="heldK"&&a.inAir&&s?.jumpTimes===1)key=K;
    if(["lateK","disabled","foreign"].includes(route)&&a.inAir&&s?.jumpGranted&&s.jumpTimes===1){key=K;if(!attempt)attempt=[...rows.slice(-1)];}
    if(route==="foreign"&&key.jump)a={...a,actorSymbol:539};
    if(s?.jumpTimes===0&&s.jumpGranted&&!triedThird){key=K;triedThird=true;}
    step(key,route!=="disabled"||!key.jump);
    const r=row();rows.push(r);
    if(triedEarly&&attempt.length===1)attempt.push(r);
    if(triedThird&&!third)third=r;
    if(r.ev==="air-launch")foundSecond=true;
   }
   out.push({d,route,events:rows.filter(r=>r.ev),attempt,third,foundSecond,frames:[...new Set(rows.map(r=>r.f))],minY:Math.min(...rows.map(r=>r.y)),end:rows.at(-1),strike:rows.some(r=>r.strike)});
  }
  e.dispose();return out;
 });
 console.log(JSON.stringify(proof));
 for(const r of proof){
  const ev=r.events.map(x=>[x.ev,x.jump]);
  assert.equal(ev.filter(x=>x[0]==="launch").length,1);assert.equal(r.end.y,570);
  assert.equal(r.end.qi,13);assert(r.end.energy>=50);
  if(["lateK","heldK"].includes(r.route)){
   assert.deepEqual(ev,[["admit",2],["launch",1],["air-launch",0],["land",2],["idle",2]]);
   assert(r.third&&r.third.jump===0&&!r.third.ev&&r.third.delay===0);assert(r.minY<438);assert(r.strike);
  }else{
   assert.deepEqual(ev,[["admit",2],["launch",1],["land",2],["idle",2]]);
   if(r.route==="earlyK")assert(r.attempt?.length===2&&r.attempt[0].f===58&&r.attempt[1].delay===0);
  }
  assert.equal(r.events.find(x=>x.ev==="land").air,1);
 }
}finally{await browser.close();}
