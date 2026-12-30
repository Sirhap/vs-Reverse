import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),G=await import("./stock-ground-dash.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"yin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  if(!e?.dash||!h)throw Error("missing signed Yin dash host");
  const make=(face,energy,over=false)=>D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"yin",{...pos,x:500+(pos.slot==="p1"?85*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:300,energy:pos.slot==="p2"?energy:100,energyMax:100,energyOverLoad:pos.slot==="p2"&&over,energyCooldown:0,fzqi:100})});
  for(const face of [-1,1])for(const energy of [20,19]){
   let w=make(face,energy),first=null,brake=null,rows=[],p1x=w.p1.x;
   for(let i=0;i<130;i++){
    w=D.stepLocalDuel(w,[{},i===0?{dash:true,...(face===1?{right:true}:{left:true})}:{}],h);
    const a=w.p2,r=a.yinDashReceipt;
    if(!first&&a.active==="dash")first={energy:a.energy,over:a.energyOverLoad,frame:a.frame,receipt:G.isYinGroundDashReceipt(r)};
    if(r?.frame===42&&!brake)brake={raw:a.vecX,damp:a.dampingX,cross:a.isCross,allowed:a.isAllowBeHit,x:a.x};
    if(r)rows.push([r.frame,a.frame,a.x,a.energy,a.energyOverLoad,r.phase]);
    if(r?.phase==="idle"&&a.frame===1)break;
   }
   const before={energy:w.p2.energy,over:w.p2.energyOverLoad,frame:w.p2.frame},x=w.p2.x;
   w=D.stepLocalDuel(w,[{},{dash:true,...(face===1?{right:true}:{left:true})}],h);
   out.push({face,energy,first,brake,before,second:{energy:w.p2.energy,over:w.p2.energyOverLoad,active:w.p2.active,frame:w.p2.frame},crossed:rows.some(z=>face*(z[2]-p1x)>0),last:rows.at(-1),x});
  }
  for(const face of [-1,1]){
   let w=make(face,7,true);w=D.stepLocalDuel(w,[{},{dash:true,...(face===1?{right:true}:{left:true})}],h);
   out.push({face,denied:true,active:w.p2.active,receipt:!!w.p2.yinDashReceipt,over:w.p2.energyOverLoad,energy:w.p2.energy});
  }
  e.dispose();return out;
 });
 for(const v of out){
  console.log(JSON.stringify(v));
  if(v.denied){assert.equal(v.active,"move");assert.equal(v.receipt,false);assert.equal(v.over,true);continue;}
  assert(v.first.receipt);assert.deepEqual([v.first.energy,v.first.over],[0,v.energy===19]);
  assert.deepEqual([v.brake.raw,v.brake.damp,v.brake.cross,v.brake.allowed],[20*v.face,10,false,true]);assert(v.crossed&&v.last[0]===45&&v.last[1]===1);
  if(v.energy===19){assert.equal(v.before.over,true);assert.equal(v.second.active,"move");}
  else {assert.equal(v.before.over,false);assert.equal(v.second.active,"dash");assert.equal(v.second.over,true);}
 }
}finally{await b.close();}
