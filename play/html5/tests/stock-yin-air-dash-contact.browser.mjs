import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),G=await import("./stock-ground-dash.mjs"),J=await import("./jump-preview-state.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"yin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  if(!e?.yinAirDashClip||!h)throw Error("missing signed air dash host");
  const make=(face,energy,over=false)=>D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"yin",{...pos,x:500+(pos.slot==="p1"?85*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:300,energy:pos.slot==="p2"?energy:100,energyMax:100,energyOverLoad:pos.slot==="p2"&&over,energyCooldown:pos.slot==="p2"?24:0,fzqi:100})});
  for(const face of [-1,1])for(const energy of [30,29,0,7]){
   const over=energy===7,w0=make(face,energy,over);let w=w0;
   // Native public host builds the jump receipt from actual input; copied states do not authorize.
   for(let i=0;i<40&&!J.hasYinAirDashGrant(w.p2.move);i++)w=D.stepLocalDuel(w,[{},i===0?{jump:true}:{}],h);
   if(!J.hasYinAirDashGrant(w.p2.move))throw Error("native first jump grant missing");
   const start=w.p2,ctx={mode:40,stage:S.XIANSHI_STAGE,animation:true,actionEnabled:true,camera:w.camera,tick:w.tick},dir=face===1?{left:true}:{right:true};
   const fake=G.stepYinAirDash(e,{...start,actorSymbol:435,move:{...start.move}},w.p1,{dash:true,...dir},ctx);
   const before={energy:start.energy,over:start.energyOverLoad,jump:start.move.jumpState.jumpTimes,face:start.facing};
   w=D.stepLocalDuel(w,[{},{dash:true,...dir}],h);
   if(over){out.push({face,energy,before,denied:w.p2.active!=="dash"&&!w.p2.yinDashReceipt,fake:!fake});continue;}
   let first=null,brake=null,returned=null,rows=[];
   for(let i=0;i<130;i++){
    const a=w.p2,r=a.yinDashReceipt;
    if(!first&&r?.frame===31)first={energy:a.energy,over:a.energyOverLoad,jump:a.move.jumpState.jumpTimes,raw:a.vecX,face:a.facing,y:a.y,receipt:G.isYinAirDashReceipt(r),ground:G.isYinGroundDashReceipt(r)};
    if(r?.frame===42&&!brake)brake={damp:a.dampingX,cross:a.isCross,allowed:a.isAllowBeHit,y:a.y};
    if(r)rows.push([r.frame,a.frame,a.y,a.inAir]);
    if(r?.phase==="idle"&&a.active==="move"){returned={frame:a.frame,jump:a.move.jumpState.jumpTimes,gravity:a.isApplyG,air:a.inAir};break;}
    w=D.stepLocalDuel(w,[{},{}],h);
   }
   w=D.stepLocalDuel(w,[{},{dash:true}],h);
   out.push({face,energy,before,first,brake,returned,secondDenied:w.p2.active!=="dash",fake:!fake,rows});
  }
  e.dispose();return out;
 });
 assert.equal(out.length,8);
 for(const v of out){
  console.log(JSON.stringify(v));assert(v.fake);assert.equal(v.before.jump,1);assert.equal(v.before.energy,v.energy);
  if(v.energy===7){assert(v.denied&&v.before.over);continue;}
  assert.deepEqual([v.first.energy,v.first.over,v.first.jump,v.first.raw,v.first.face,v.first.receipt,v.first.ground],[0,v.energy<30,0,20*v.face,v.face,true,false]);
  assert.deepEqual([v.brake.damp,v.brake.cross,v.brake.allowed,v.brake.y],[10,false,true,v.first.y]);
  assert.equal(v.returned.jump,0);assert(v.returned.gravity&&v.secondDenied);
  assert(v.rows.filter(q=>q[0]>=31&&q[0]<45).every(q=>Math.abs(q[2]-v.first.y)<1e-7));
 }
}finally{await b.close();}
