import {trialFourTailAirContactLive,trialOneTailAirUAfterJ4} from "./arcade-naruto-four-tail-air-contact-live.mjs";
import {trialOneTailLandingJ} from "./arcade-naruto-one-tail-landing-j-live.mjs";
import {trialChadNativeAirJLive} from "./arcade-chad-native-air-j-live.mjs";
import {trialOneTailAirHurt,trialOneTailDashHurt} from "./arcade-naruto-one-tail-air-hurt-live.mjs";
import {trialOneTailNativeDash,trialOneTailNativeDashOverload} from "./arcade-naruto-one-tail-native-dash-live.mjs";
import {trialOneTailNativeAir} from "./arcade-naruto-one-tail-native-air-live.mjs";
import {trialOneTailSuperPriority} from "./arcade-naruto-one-tail-super-priority-live.mjs";
import {trialOneTailRightWall} from "./arcade-naruto-one-tail-right-wall-live.mjs";
import {trialOneTailDashWall} from "./arcade-naruto-one-tail-dash-wall-live.mjs";
import {trialOneTailNeutralKo} from "./arcade-naruto-one-tail-neutral-ko-live.mjs";
import {trialOneTailUpperKo} from "./arcade-naruto-one-tail-upper-ko-live.mjs";
import {trialOneTailMaximumKo} from "./arcade-naruto-one-tail-maximum-ko-live.mjs";
import {trialOneTailKon} from "./arcade-naruto-one-tail-kon-live.mjs";
import {trialOneTailReplacement} from "./arcade-naruto-one-tail-replacement-live.mjs";
import {trialOneTailSteel} from "./arcade-naruto-one-tail-steel-live.mjs";
import {trialOneTailSuperGrants} from "./arcade-naruto-one-tail-super-grants-live.mjs";
import {trialOneTailAirSuper} from "./arcade-naruto-one-tail-air-super-live.mjs";
import {trialOneTailWalkingSuper} from "./arcade-naruto-one-tail-walking-super-live.mjs";
import {trialOneTailDashLive} from "./arcade-naruto-one-tail-dash-live.mjs";
import {trialOneTailGuardLive} from "./arcade-naruto-one-tail-guard-live.mjs";
import {trialOneILive} from "./arcade-naruto-one-tail-i-live.mjs";
import {trialOneTailThrow2Live} from "./arcade-naruto-one-tail-throw2-live.mjs";
import {trialOneTailThrow1Live} from "./arcade-naruto-one-tail-throw1-live.mjs";
import {trialOneTailUpJLive} from "./arcade-naruto-one-tail-up-j-live.mjs";
import {trialOneTailDownJLive} from "./arcade-naruto-one-tail-down-j-live.mjs";
import {trialOneTailUpULive} from "./arcade-naruto-one-tail-up-u-live.mjs";
import {trialOneTailDownULive} from "./arcade-naruto-one-tail-down-u-live.mjs";
import {trialOneTailULive} from "./arcade-naruto-one-tail-u-live.mjs";
import {trialNarutoFourTail} from "./arcade-naruto-four-tail-live.mjs";
import {trialNarutoFormJSeries} from "./arcade-naruto-form-j-series.mjs";
import assert from "node:assert/strict";
export async function trialNarutoWankai(p,jProof=false,hurtRival=null,jumpProof=false,roundProof=false,fatalProof=false,j2Proof=false,j4Proof=false,fourProof=false,fourJ=false,fourHurt=false,fourChain=false,fourFourth=false,fourKo=false,fourDownU=false,fourSteel=false,fourU=false,fourWJ=false,fourWU=false,fourSJ=false,fourWI=false,fourI=false,fourSI=false,fourThrow1=false,fourThrow2=false,fourDash=false,fourJump=false,fourAirJ=false,fourAirU=false,fourGuard=false,fourAirHurt=false,fourAirContact=false,oneUProof=false,oneDownUProof=false,oneUpUProof=false,nativeAirProof=false,oneDownJProof=false,oneUpJProof=false,oneThrow1Proof=false,oneThrow2Proof=false,oneIProof=false,oneWIProof=false,oneSIProof=false,oneGuardProof=false,oneDash=false){
 const read=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground,a=g.p1,v=g.p2;
  return {gamePhase:window.bvnStockArcadeEvidence.phase,score:g.score,death:g.settle?.ko?{phase:g.settle.ko.phase,voice:g.settle.ko.deathVoiceCues}:null,steel:a.steel,superSteel:a.superSteel,cueFrame:a.bishaState?.cueFrame,vwall:v.isTouchSide,vvy:v.vecY,vyPos:v.y,vair:v.inAir,dir:a.facing,vchild:v.child,battlePhase:g.phase,round:g.round,settle:g.settle?{phase:g.settle.phase,pose:g.settle.pose,wins:g.settle.p1Wins,next:g.settle.nextRound?.actionEnabled}:null,reason:g.reason,tick:g.tick,id:a.id,frame:a.frame,phase:a.active,sym:a.actorSymbol,pose:a.pose,cue:a.bishaState?.cue,cut:a.bishaState?.casterOnly,shake:a.bishaState?.shake,
   hp:a.hp,hpMax:a.hpMax,qi:a.qi,energy:a.energy,energyOverLoad:a.energyOverLoad,energyCooldown:a.energyCooldown,cross:a.isCross,wall:a.isTouchSide,damping:a.dampingX,dashing:a.isDashing,formDash:a.formDashState,formDashFx:g.formDashFx,dashState:a.fourDashState,fourDashFx:g.fourDashFx,y:a.y,x:a.x,vx:v.x,vframe:v.frame,vhp:v.hp,vpose:v.pose,clones:g.clones.map(v=>({symbol:v.symbol,frame:v.frame,x:v.x,y:v.y})),shots:g.shots.length,superShots:g.shots.filter(s=>s.symbol===1644).map(s=>({symbol:s.symbol,originFrame:s.originFrame,sourceId:s.sourceId,phase:s.phase,frame:s.frame,x:s.x,y:s.y})),iShines:g.bisha.iShines,siShines:g.bisha.siShines,face:g.bisha.face,shine:g.bisha.shine?.color,wiShines:g.bisha.wiShines,vec:a.vecX,heavy:a.heavy,air:a.inAir,vy:a.vecY,je:a.move?.evidence?.event,jumpTimes:a.move?.evidence?.jumpTimes,physicalJumpTimes:a.move?.jumpState?.jumpTimes,actorFacing:a.facing,jumpGrant:a.move?.jumpState?.jumpGranted,landingJGrant:a.move?.jumpState?.landingAttackGranted,landingController:a.move?.jumpState?.controllerOnFloor,jumpPhase:a.move?.jumpState?.phase,airJState:a.fourAirJState,airUState:a.fourAirUState,oneAirState:a.oneAirState,oneAirSpent:a.oneAirSpent,oneAirUShadow:g.oneAirUShadow,guard:a.defenseActive,defenseHiting:a.defenseHiting,defenseHold:a.defenseHold,actionState:a.actionState,airSpent:a.fourAirSpent,jumpFx:g.jumpFx,child:a.formChild,vqi:v.qi,hurtAge:a.formHurtAge,gap:a.hitGap,allow:a.isAllowBeHit,sjFx:g.sjFx,slowLeft:g.slowLeft,catchFx:g.catchFx,slashFx:g.slashFx,heavyFx:g.heavyFx,heavyFloorFx:g.heavyFloorFx,downImpact:g.downImpact,freeze:g.freeze,contacts:g.contacts.slice(-3)};});
 const run=async ms=>{await p.clock.runFor(ms);const r=await read();assert(!r.reason,JSON.stringify(r));return r;};
 let r=await read();await p.keyboard.down("s");await p.keyboard.down("u");
 for(let i=0;i<450&&r.qi<300;i++)r=await run(180);assert.equal(r.qi,300);await p.keyboard.up("s");await p.keyboard.up("u");
 for(let i=0;i<400&&(r.pose!=="idle"||r.vpose!=="idle"||r.shots);i++)r=await run(24);
 const initial=r;assert.equal(r.pose,"idle");const startAudio=await p.evaluate(()=>window.bleachSound.length),cdp=await p.context().newCDPSession(p),pts=[];
 for(const [i,key] of ["KeyJ","KeyK"].entries()){const b=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(b);pts.push({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2});}
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});let held=true,shone=false,face=false;const frozen=new Set(),symbols=new Set();
 for(let i=0;i<630;i++){r=await run(17);
  if(r.phase==="naruto-wankai"){if(held){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});held=false;}
   symbols.add(r.sym);if(r.cut)frozen.add([r.tick,r.vx,r.vframe,r.vhp].join(":"));shone||=r.shine==="#ffff00";face||=r.face>=2;
   assert(r.id==="naruto"&&r.qi===0&&r.hp===initial.hp);}
  if(r.phase==="naruto-yw-move")break;
 }
 assert(!held&&symbols.has(737)&&symbols.has(1302)&&r.phase==="naruto-yw-move"&&r.id==="naruto"&&r.hp===initial.hp&&r.hpMax===initial.hpMax&&r.frame===1&&r.heavy===4&&frozen.size===1&&face&&shone,JSON.stringify({r,symbols:[...symbols],frozen:[...frozen],face,shone}));
 const stepStart=await p.evaluate(()=>window.bleachSound.length);await p.keyboard.down("a");let walking=await run(450);await p.keyboard.up("a");r=await run(68);
 assert(walking.phase==="naruto-yw-move"&&walking.pose==="walk"&&walking.vec===-10&&r.x<initial.x&&r.frame===1);
 const steps=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),stepStart);assert(steps.filter(n=>[16128,13824].includes(n)).length>=2);
 const evidence=await p.evaluate(n=>({samples:window.bleachSound.slice(n).map(v=>v[0]),art:window.wankaiDraw}),startAudio);
 assert([29952,85114,185321].every(v=>evidence.samples.includes(v)));assert(evidence.art.cast>240&&evidence.art.form>1);
 console.log(JSON.stringify({symbols:[...symbols],freeze:[...frozen],hp:r.hp,id:r.id,walk:walking.vec,steps,face,shone,...evidence}));
 if(oneDash){await trialOneTailDashLive(p,{read,run,cdp},oneDash);return;}
 if(oneGuardProof){await trialOneTailGuardLive(p,{read,run});return;}
 if(oneSIProof==="grants"){await trialOneTailSuperGrants(p,{read,run});return;}
 if(oneSIProof==="air"){await trialOneTailAirSuper(p,{read,run});return;}
 if(typeof oneSIProof==="string"&&oneSIProof.startsWith("steel-")){await trialOneTailSteel(p,{read,run},oneSIProof.slice(6));return;}
 if(oneSIProof==="replacement"){await trialOneTailReplacement(p,{read,run});return;}
 if(oneSIProof==="kon"){await trialOneTailKon(p,{read,run});return;}
 if(oneSIProof==="maximum-ko"){await trialOneTailMaximumKo(p,{read,run});return;}
 if(oneSIProof==="upper-ko"){await trialOneTailUpperKo(p,{read,run});return;}
 if(oneSIProof==="neutral-ko"){await trialOneTailNeutralKo(p,{read,run});return;}
 if(oneSIProof==="wall"){await trialOneTailDashWall(p,{read,run});return;}
 if(oneSIProof==="native-air"){await trialOneTailNativeAir(p,{read,run});return;}
 if(oneSIProof==="native-air-hurt"){await trialOneTailAirHurt(p,{read,run});return;}
 if(oneSIProof==="native-air-counter"){await trialChadNativeAirJLive(p,{read,run},true);return;}
 if(oneSIProof==="native-landing-j"){await trialOneTailLandingJ(p,{read,run});return;}
 if(oneSIProof==="native-air-pair"){await trialFourTailAirContactLive(p,{read,run},true);return;}
 if(oneSIProof==="native-air-pair-u"){await trialOneTailAirUAfterJ4(p,{read,run});return;}
 if(oneSIProof==="native-dash-hurt"){await trialOneTailDashHurt(p,{read,run});return;}
 if(oneSIProof==="native-dash"){await trialOneTailNativeDash(p,{read,run});return;}
 if(oneSIProof==="native-dash-overload"){await trialOneTailNativeDashOverload(p,{read,run});return;}
 if(oneSIProof==="super-priority"){await trialOneTailSuperPriority(p,{read,run});return;}
 if(oneSIProof==="right-wall"){await trialOneTailRightWall(p,{read,run});return;}
 if(oneSIProof==="walking"){await trialOneTailWalkingSuper(p,{read,run});await trialOneILive(p,{read,run},false,true);return;}
 if(oneIProof||oneWIProof||oneSIProof){await trialOneILive(p,{read,run},oneWIProof,oneSIProof);return;}
 if(oneThrow2Proof){await trialOneTailThrow2Live(p,{read,run,cdp});return;}
 if(oneThrow1Proof){await trialOneTailThrow1Live(p,{read,run,cdp});return;}
 if(oneUpJProof){await trialOneTailUpJLive(p,{read,run,cdp});return;}
 if(oneDownJProof){await trialOneTailDownJLive(p,{read,run,cdp});return;}
 if(oneUpUProof){await trialOneTailUpULive(p,{read,run,cdp});return;}
 if(oneDownUProof){await trialOneTailDownULive(p,{read,run,cdp});return;}
 if(oneUProof){await trialOneTailULive(p,{read,run,cdp});return;}
 if(fourProof||fourJ||fourHurt||fourChain||fourFourth||fourKo||fourDownU||fourSteel||fourU||fourWJ||fourWU||fourSJ||fourWI||fourI||fourSI||fourThrow1||fourThrow2||fourDash||fourJump||fourAirJ||fourAirU||fourGuard||fourAirHurt||fourAirContact||nativeAirProof){await trialNarutoFourTail(p,{read,run,cdp,pts},fourJ,fourHurt,fourChain,fourFourth,fourKo,fourDownU,fourSteel,fourU,fourWJ,fourWU,fourSJ,fourWI,fourI,fourSI,fourThrow1,fourThrow2,fourDash,fourJump,fourAirJ,fourAirU,fourGuard,fourAirHurt,fourAirContact,nativeAirProof);return;}
 if(fatalProof){await trialNarutoFormJSeries(p);return;}
 if(roundProof){
  // Let the native fight clock expire with the trained-up P1 ahead and both
  // neutral. There is no forced counter, timer write, or fabricated KO.
  await p.keyboard.down("d");for(let i=0;i<245;i++){r=await run(17);if(r.vx-r.x<=32)break;}await p.keyboard.up("d");r=await run(72);
  const before=await p.evaluate(()=>window.bleachSound.length);const frames=new Set(),children=new Set(),rivalChildren=new Set();let second=false,won=false;
  for(let i=0;i<1700;i++){
   r=await run(r.battlePhase==="battle"&&r.round===1?160:17);
   const pose=r.settle?.pose;if(pose){rivalChildren.add(r.vchild);assert.equal(pose.actorSymbol,1302);assert.equal(pose.seat,1);assert.equal(pose.actionState,61);frames.add(pose.frame);if(pose.frame===1058)children.add(pose.child);won=true;}
   if(r.round===2&&r.settle?.next===true){second=true;break;}
  }
  const pcm=await p.evaluate(i=>window.bleachSound.slice(i).map(v=>v[0]),before);
  assert(won&&second&&r.id==="naruto"&&r.sym===1302&&r.frame===1&&r.hp===r.hpMax&&r.vhp===r.hpMax&&r.settle.wins===1&&r.phase==="naruto-yw-move",JSON.stringify({r,frames:[...frames],children:[...children],pcm}));
  assert(frames.has(1037)&&frames.has(1058)&&children.size===22&&rivalChildren.size>2&&pcm.filter(n=>n===41904).length===1,JSON.stringify({frames:[...frames],children:[...children],pcm}));
  await p.keyboard.down("j");let fired=false;for(let i=0;i<25;i++){r=await run(17);if(r.phase==="naruto-yw-j"&&r.frame===135){fired=true;break;}}await p.keyboard.up("j");assert(fired&&r.sym===1302&&r.id==="naruto");
  console.log(JSON.stringify({nextRound:r.round,id:r.id,actor:r.sym,hp:r.hp,vhp:r.vhp,frame:r.frame,winFrames:[...frames],children:children.size,rivalChildren:rivalChildren.size,voice:41904}));return;
 }
 if(jumpProof){
  const y=r.y;await p.keyboard.down("k");const events=new Set(),frames=new Set(),vel=new Set();let released=false,reJumped=false,leftFloor=false,land=false,min=y;
  const before=await p.evaluate(()=>window.bleachSound.length);
  for(let i=0;i<600;i++){r=await run(8);if(r.je)events.add(r.je);if(r.phase==="naruto-yw-jump"){frames.add(r.frame);vel.add(r.vy);min=Math.min(min,r.y);leftFloor||=r.air;
   if(!released&&r.frame===60){released=true;await p.keyboard.up("k");}
   if(released&&!reJumped&&r.air&&r.y<y-40){reJumped=true;await p.keyboard.down("k");}
   if(reJumped&&r.je==="air-launch")await p.keyboard.up("k");
  }else if(leftFloor&&r.phase==="naruto-yw-move"&&r.frame===1){land=true;break;}}
  await p.keyboard.up("k");assert(reJumped&&land&&events.has("launch")&&events.has("air-launch")&&events.has("land")&&min<y-75&&r.y===y&&r.id==="naruto"&&r.sym===1302,JSON.stringify({r,events:[...events],frames:[...frames],min}));
  console.log(JSON.stringify({jumpFrames:[...frames],velocities:[...vel],events:[...events],floor:y,min,end:r.y}));
  // land polls F76 before FighterMC renders that same animation tick, returning F77.
  assert(vel.has(-15)&&[55,60,65,77,78,79,80].every(f=>frames.has(f)));
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),before);assert(pcm.filter(n=>n===8064).length===2&&pcm.filter(n=>n===3990).length===1,JSON.stringify(pcm));
  console.log(JSON.stringify({form:r.sym,hp:r.hp,events:[...events],frames:[...frames],height:y-min,pcm}));return;
 }
 if(hurtRival){
  const health=r.hp,otherHp=r.vhp,otherQi=r.vqi,ownQi=r.qi;
  await p.keyboard.down("d");for(let i=0;i<270;i++){r=await run(17);if(r.vx-r.x<(hurtRival==="uryuu"?106:33))break;}await p.keyboard.up("d");await run(34);
  await p.evaluate(()=>{window.wankaiCpu=true;});const frames=new Set(),gaps=new Set();let receipt=null,resumed=false;
  for(let i=0;i<250;i++){r=await run(17);receipt??=r.contacts.find(h=>h.sourceAction==="naruto-wankai-hurt");
   if(r.phase==="naruto-yw-hurt"){frames.add(r.frame);gaps.add(r.gap);assert(!r.gap||!r.allow);}
   else if(receipt&&r.pose==="idle"&&r.allow){resumed=true;break;}
  }
  if(hurtRival==="uryuu"){
   // The detached horizontal #72 flies above F3 idle on the same ground.
   // Measure a real source launch from F149; never enlarge the target to force a hit.
   const flights=await p.evaluate(async({x,y})=>{
    const {loadOriginalUryuuFirstJ,loadOriginalUryuuArrow}=await import("./core/original-stock-uryuu.mjs"),{loadOriginalNarutoYwMotion}=await import("./core/original-stock-naruto-yw.mjs");
    const {enterUryuuFirstJ,stepUryuuFirstJ,spawnUryuuFirstArrow,stepUryuuFirstArrow,sampleUryuuFirstArrow}=await import("./core/stock-uryuu-first-j.mjs");
    const [j,arrow,body]=await Promise.all([loadOriginalUryuuFirstJ(),loadOriginalUryuuArrow(),loadOriginalNarutoYwMotion()]);
    try{return [-1,1].map(d=>{
     let a=enterUryuuFirstJ({id:"uryuu",actorSymbol:387,pose:"idle",frame:1,vecX:0,vecY:0,x:x-d*80,y,facing:d},{attack:true},{alive:true,grounded:true});
     while(a.frame<149)a=stepUryuuFirstJ(a,{animation:true});let shot=spawnUryuuFirstArrow(j,arrow,a),cross=0,hits=0,clear=null;
     const b=body.bodyArea(1,x,y,-d);while(shot){const z=arrow.bulletArea(shot.x,shot.y,d);if(z.x<b.x+b.width&&z.x+z.width>b.x){cross++;clear=b.y-z.y-z.height;}
      if(sampleUryuuFirstArrow(arrow,shot,b,{animationTick:true,opposingPair:true}))hits++;shot=stepUryuuFirstArrow(arrow,shot,{animation:true});}
     return {d,cross,hits,clear};});}finally{j.dispose();arrow.dispose();body.dispose();}
   },{x:r.x,y:r.y});
   assert(!receipt&&frames.size===0&&r.hp===health&&r.qi===ownQi&&r.vhp===otherHp&&r.id==="naruto"&&r.sym===1302);
   for(const f of flights)assert(f.cross>2&&f.hits===0&&f.clear>3&&f.clear<4,JSON.stringify(f));
   console.log(JSON.stringify({hurtRival,hp:r.hp,id:r.id,sym:r.sym,flights}));return;
  }
  const power=hurtRival==="ichigo_zero"?40:20,kind={chad:2,ichigo_zero:1}[hurtRival];
  assert(receipt&&resumed&&frames.has(801)&&frames.has(808)&&gaps.has(4)&&gaps.has(0)&&r.pose==="idle"&&r.frame===1,JSON.stringify({r,receipt,frames:[...frames],gaps:[...gaps]}));
  assert.equal(r.hp,health-power);assert.equal(r.vhp,otherHp);assert(Math.abs(r.qi-ownQi-power*.08)<1e-7);assert(Math.abs(r.vqi-Math.min(300,otherQi+power*.17))<1e-7);assert.equal(receipt.hitType,kind);
  console.log(JSON.stringify({form:r.sym,id:r.id,hurtRival,hp:[health,r.hp],kind,frames:[...frames],gaps:[...gaps],ownQi:r.qi,otherQi:r.vqi}));return;
 }
 if(j4Proof){
  const full=async(far)=>{let released=false,state=r;const frames=new Set(),speed=new Map(),hits=new Map(),vy=[],air=[],audio=await p.evaluate(()=>window.bleachSound.length);
   await p.keyboard.down("j");for(let i=0;i<330;i++){state=await run(17);
    if(state.phase==="naruto-yw-chain"){frames.add(state.frame);if([154,175,202].includes(state.frame)&&!speed.has(state.frame))speed.set(state.frame,state.vec*state.dir);if(!released&&state.frame>=200){released=true;await p.keyboard.up("j");}}
    for(const h of state.contacts)if([135,136,137,157,158,177,178,208,209].includes(h.frame)&&h.attacker==="p1")hits.set(h.tick,h);
    if([...hits.values()].some(h=>h.hitType===6)){vy.push(state.vvy);air.push([state.vair,state.vyPos]);}
    if(released&&state.phase==="naruto-yw-move"&&(far||state.vpose==="idle"&&state.vyPos===state.y))break;
   }await p.keyboard.up("j");
   const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(z=>z[0]),audio),rows=[...hits.values()].map(h=>[h.frame,h.hitType,h.hpAfter]);
   assert(released&&state.phase==="naruto-yw-move"&&state.frame===1&&[155,157,173,177,181,202,206,208,210,219].every(n=>frames.has(n)),JSON.stringify({state,frames:[...frames],rows}));
   assert(pcm.filter(n=>n===8064).length>=2&&pcm.filter(n=>n===6814).length===2&&pcm.filter(n=>n===8261).length===2,JSON.stringify(pcm));
   return {state,speed:[...speed],rows,vy,air,pcm};};
  const before=r.vhp,far=await full(true);assert(far.state.qi===0&&far.rows.length===0&&far.state.vhp===before);
  await p.keyboard.down("d");for(let i=0;i<255;i++){r=await run(17);if(r.vx-r.x<=32)break;}await p.keyboard.up("d");await run(34);
  const near=await full(false);assert.deepEqual(near.speed,[[154,5],[175,13],[202,10]]);assert(near.pcm.includes(9024)&&near.pcm.includes(3990));assert.deepEqual(near.rows.map(h=>h.slice(1)),[[1,before-20],[1,before-40],[3,before-100],[6,before-160]],JSON.stringify(near));
  assert(near.vy.includes(-13)&&near.air.some(([air,y])=>air&&y<near.state.y)&&Math.abs(near.state.qi-27.2)<1e-8,JSON.stringify(near));
  console.log(JSON.stringify({form:near.state.sym,before,after:near.state.vhp,speed:near.speed,rows:near.rows,launch:-13,returnY:near.state.vyPos,pcm:near.pcm}));return;
 }
 if(j2Proof){
  const chain=async()=>{let state=await read(),released=false;const frames=new Set(),sounds=await p.evaluate(()=>window.bleachSound.length),speeds=[];
   await p.keyboard.down("j");
   for(let i=0;i<130;i++){state=await run(17);if(state.phase==="naruto-yw-chain"){frames.add(state.frame);if(!released){released=true;await p.keyboard.up("j");}speeds.push(state.vec*state.dir);}
    if(released&&state.phase==="naruto-yw-move")break;}
   await p.keyboard.up("j");const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(a=>a[0]),sounds);
   assert(released&&state.frame===1&&state.phase==="naruto-yw-move"&&[154,155,157,159,167,168].every(n=>frames.has(n))&&speeds.includes(5)&&pcm.filter(v=>v===8064).length>=2,JSON.stringify({state,frames:[...frames],speeds,pcm}));return state;
  };
  const before=r.vhp;let far=await chain();assert(far.vhp===before&&far.qi===0);
  await p.keyboard.down("d");for(let i=0;i<235;i++){r=await run(17);if(r.vx-r.x<=32)break;}await p.keyboard.up("d");await run(34);
  const near=await chain(),hits=near.contacts.filter(c=>c.attacker==="p1"&&c.hitType===1&&[135,136,137,157,158].includes(c.frame));
  assert.deepEqual(hits.map(c=>c.hpAfter),[before-20,before-40]);assert([135,136,137].includes(hits[0].frame)&&[157,158].includes(hits[1].frame)&&Math.abs(near.qi-6.8)<1e-9);
  console.log(JSON.stringify({form:near.sym,before,far:far.vhp,near:near.vhp,qi:near.qi,frames:hits.map(c=>c.frame)}));return;
 }
 if(!jProof)return;
 const controls=async key=>{await p.keyboard.down(key);const out=await run(17);await p.keyboard.up(key);return out;};
 const punch=async()=>{let row=await controls("j"),frames=new Set();for(let i=0;i<62;i++){if(row.phase==="naruto-yw-j")frames.add(row.frame);if(row.phase==="naruto-yw-move"&&frames.size)break;row=await run(17);}
  assert(frames.has(134)&&frames.has(135)&&row.id==="naruto"&&row.phase==="naruto-yw-move");return row;};
 const before=r.vhp;let far=await punch();assert.equal(far.vhp,before);assert.equal(far.qi,0);
 await p.keyboard.down("d");for(let i=0;i<235;i++){r=await run(17);if(r.vx-r.x<=32)break;}await p.keyboard.up("d");r=await run(34);
 const near=await punch();assert.equal(near.vhp,before-20,JSON.stringify(near));assert(Math.abs(near.qi-3.4)<1e-10);
 const hits=near.contacts.filter(h=>h.attacker==="p1"&&h.hitType===1&&h.hpAfter===before-20);assert.equal(hits.length,1);assert([135,136].includes(hits[0].frame));
 console.log(JSON.stringify({selected:near.id,actor:near.sym,far:far.vhp,before,near:near.vhp,frame:hits[0].frame,qi:near.qi}));
}
