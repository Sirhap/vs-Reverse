// Signed hook boundary probes. The real keyboard and touch routes are in
// stock-default-kakashi-training.browser.mjs (BVN_KAKASHI_SECOND_JUMP=1).
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs");
  const {createTrainingCandidateHooks}=await import(location.href);
  const {createLocalStockActor}=await import("./local-duel-actors.mjs");
  const {XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const entry=await loadOriginalArcadeSecondFighter({id:"kakashi",seat:2,training:true});
  const hook=createTrainingCandidateHooks(entry);
  if(!hook||createTrainingCandidateHooks({...entry}))throw Error("candidate ownership");
  const out=[],camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
  try{
   for(const facing of [-1,1])for(const kind of ["zero","low","unstamped","wrong-form","other-mode","disabled","J+K","down+K","late"]){
    const energy=kind==="zero"?0:kind==="low"?29:100;
    let a={...createLocalStockActor("kakashi",{slot:"p2",x:600,y:570,facing}),energy,qi:0,
      actorSymbol:kind==="wrong-form"?551:kind==="unstamped"?null:642};
    const b=createLocalStockActor("ichigo",{slot:"p1",x:600+150*facing,y:570,facing:-facing});
    const events=[],mode=kind==="other-mode"?22:40;
    let exhaustedGrant=false,landed=false;
    for(let t=1;t<=145;t++){
     const c={mode,stage,camera,tick:t,outerTick:t,animation:t%2===0,actionEnabled:kind!=="disabled"};
     const input={jump:kind!=="late"||t===1||t>=52,attack:kind==="J+K"&&a.inAir,down:kind==="down+K"};
     a=hook.stepActor(a,b,input,c);
     const m=a.move;
     if(m?.evidence.event)events.push([t,m.evidence.event,m.evidence.jumpTimes,a.frame,a.y]);
     if(m?.jumpState?.jumpTimes===0&&m.jumpState.jumpGranted&&input.jump)exhaustedGrant=true;
     if(m?.evidence.event==="land")landed=true;
     if(a.energy!==energy)throw Error("ordinary jump changed energy");
     if(landed&&a.pose==="idle")break;
    }
    out.push({kind,facing,energy,events,exhaustedGrant,end:[a.pose,a.frame,a.y]});
   }
  }finally{entry.dispose();}
  return out;
 });
 console.log(JSON.stringify(proof));
 for(const r of proof){
  const double=["zero","low","unstamped","late"].includes(r.kind);
  const ground=["disabled","down+K"].includes(r.kind);
  assert.deepEqual(r.events.map(e=>e.slice(1,3)),ground?[]:[
   ["admit",2],["launch",1],...(double?[["air-launch",0]]:[]),...(r.kind==="J+K"?[["action-end",0]]:[]),["land",2],["idle",2]
  ],r.kind);
  // fall() sets jump after the strike, but the jump budget stays at zero.
  assert.equal(r.exhaustedGrant,double||r.kind==="J+K",r.kind);
  if(r.kind==="J+K")assert.deepEqual(r.events.slice(2),[
   [28,"action-end",0,59,570],[29,"land",2,64,570],[38,"idle",2,1,570]
  ]);
  if(double)assert.equal(r.events[2][0],r.kind==="late"?52:38);
  assert.deepEqual(r.end,["idle",1,570]);
 }
}finally{await browser.close();}
