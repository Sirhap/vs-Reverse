import {enterSasukeUpJ,stepSasukeUpJ,readSasukeUpJGeometry,readSasukeUpJHit} from "./stock-sasuke-up-j.mjs";
import {enterSasukeDownJ,stepSasukeDownJ,readSasukeDownJGeometry,readSasukeDownJHit} from "./stock-sasuke-down-j.mjs";
import {enterSasukeDownU,stepSasukeDownU,readSasukeDownUGeometry,readSasukeDownUHit} from "./stock-sasuke-down-u.mjs";
import {enterSasukeUpU,stepSasukeUpU,readSasukeUpUGeometry,readSasukeUpUHit} from "./stock-sasuke-up-u.mjs";
import {enterSasukeGroundU,stepSasukeGroundU,readSasukeGroundUGeometry,readSasukeGroundUHit} from "./stock-sasuke-ground-u.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
import {beginStockNarutoMode22SasukeU} from "./stock-naruto-ground-u-fly.mjs";
import {stepMode22SasukeGroundDash,isMode22SasukeGroundDashReceipt,interruptMode22SasukeGroundDash} from "./stock-ground-dash.mjs";
import {isMode22SasukeGuard,stepMode22SasukeGuard,resolveMode22SasukeGuard} from "./stock-mode22-sasuke-guard.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {beginStockMode22SasukeGroundKo} from "./stock-normal-j-ko.mjs";
// Signed, normal Mode22 #548 P1 versus #737 P2. Reuse source physics/J
// and the Level6 decision order, not a training or TEAM battle receipt.
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {makeLocalStockStep,createLocalStockActor,applyLocalStockHurt,neutralActor} from "./local-duel-actors.mjs";
import * as narutoJ from "./stock-naruto-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJHit,readSasukeFirstJGeometry} from "./stock-sasuke-first-j.mjs";
import {resolveStockMode22SasukeBodyPush,intersectStockBodies} from "./stock-body-push.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {readOriginalNarutoNeutralRange} from "./stock-cpu-opening-trial.mjs";
import {traceStockLevel6Neutral} from "./stock-level6-neutral.mjs";
const lanes=new WeakMap(),fatalContacts=new WeakMap(),uFly=new WeakMap();
export function claimMode22SasukeUFly(target,hit){if(uFly.get(hit)!==target)return false;uFly.delete(hit);return true;}
export function claimMode22SasukeFatal(hit,resources,entry,attacker,victim){
 const claim=fatalContacts.get(hit);
 if(!claim||claim.resources!==resources||claim.entry!==entry||claim.attacker!==attacker||claim.victim!==victim)return false;
 fatalContacts.delete(hit);return true;
}
export const ownsStockMode22SasukePlayer=(lane,resources)=>lanes.get(lane)===resources&&isOriginalMode22SasukePlayerEntry(lane?.entry);
const F=Object.freeze,idle=F({left:false,right:false,attack:false});
const stepBase=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump"],p2:["walk","jump","ground-j1"]}});
const flat=r=>r&&({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
const place=(r,a)=>flat(stockSecondJWorldRect(r,a));
const ready=a=>a.alive===true&&a.grounded===true&&!a.inAir&&a.y===570&&a.cachedBodyFrame===a.frame&&(a.hitGap??0)===0&&a.canBeHit!==false;
const neutral=a=>ready(a)&&a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
const attackKeys=["attack","skill1","skill2","zhao1","zhao2","zhao3"],ranges=Object.fromEntries(attackKeys.map(k=>[k,readOriginalNarutoNeutralRange(k)]));
const breaksDefense=F({skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false});
const view=a=>({...a,state:a.actionState,x:a.renderX??a.x,y:a.renderY??a.y});

export function createStockMode22SasukePlayer({resources,loadingReceipts,rng=Math.random}={}){
 const entry=resources?.p1?.candidate;
 if(resources?.mode!==22||!ownsStockBattleLoadingReceipts(resources,loadingReceipts)||!isOriginalMode22SasukePlayerEntry(entry)||resources.map.stage!==XIANSHI_STAGE||resources.p2?.candidate||
    loadingReceipts[0]?.id!=="sasuke"||loadingReceipts[0]?.seat!==1||loadingReceipts[1]?.id!=="naruto"||loadingReceipts[1]?.seat!==2)return null;
 const identity=Symbol("mode22-sasuke");
 const pair=(a,b)=>a?.id==="sasuke"&&a.slot==="p1"&&a.mode22Identity===identity&&b?.id==="naruto"&&b.slot==="p2"&&b.mode22Identity===identity&&isOriginalMode22SasukePlayerEntry(entry);
 const resetActor=(_id,pos)=>({...createLocalStockActor(pos.slot==="p1"?"sasuke":"naruto",pos),mode22Identity:identity,qi:0,fzqi:100,energyMax:100,energyCooldown:0,energyOverLoad:false});
 function body(a){
  if(a.cachedBodyFrame!==a.frame)return null;
  if(a.id==="naruto")return place(a.active==="hurt"?readNarutoSecondJTargetBody(a.frame):readStockFirstJFrame("naruto",a.frame)?.body??(a.pose==="walk"?readStockFirstJFrame("naruto",1).body:null),a);
  if(isMode22SasukeGuard(a,entry))return place(entry.ownGuard.body(a.frame),a);
  if(a.active==="dash"&&isMode22SasukeGroundDashReceipt(a.mode22Dash,entry))return entry.dash.body(a);
  if(a.active==="sasuke-up-j"){const r=flat(readSasukeUpJGeometry(entry.mode22UpJ,a.mode22UpJ)?.body);return r?{...r,x:r.x+a.x-a.mode22UpJ.x,y:r.y+a.y-a.mode22UpJ.y}:null;}
  if(a.active==="sasuke-down-j"){const r=flat(readSasukeDownJGeometry(entry.mode22DownJ,a.mode22DownJ)?.body);return r?{...r,x:r.x+a.x-a.mode22DownJ.x,y:r.y+a.y-a.mode22DownJ.y}:null;}
  if(a.active==="sasuke-down-u"){const r=flat(readSasukeDownUGeometry(entry.mode22DownU,a.mode22DownU)?.body);return r?{...r,x:r.x+a.x-a.mode22DownU.x,y:r.y+a.y-a.mode22DownU.y}:null;}
  if(a.active==="sasuke-ground-u"||a.active==="sasuke-up-u"){const up=a.active==="sasuke-up-u",state=up?a.mode22UpU:a.mode22GroundU,r=flat((up?readSasukeUpUGeometry(entry.mode22UpU,state):readSasukeGroundUGeometry(entry.mode22U,state))?.body);return r?{...r,x:r.x+a.x-state.x,y:r.y+a.y-state.y}:null;}
  if(a.active==="candidate-j"){
   const r=flat(readSasukeFirstJGeometry(a.candidateJ)?.body);return r?{...r,x:r.x+a.x-a.candidateJ.x}:null;
  }
  return (a.active==="candidate-hurt"?entry.actor:entry.movement).bodyArea(a.frame,a.x,a.y,a.facing);
 }
 function stepActor(a,b,input,w){
  if(w.mode!==22||(a.slot==="p1"?!pair(a,b):!pair(b,a)))throw TypeError("Expected live Mode22 source seats");
  if(a.slot==="p2"){
   if(a.mode22UOrdinary&&a.active==="hurt"){
    const n=stepStockJumpPhysics(a,{stage:w.stage,camera:{zoom:w.camera.zoom,autoZoomMin:1,screenRect:w.camera.targetRect}}),age=a.hurtAge+Number(w.animation),gap=Math.max(0,4-age);
    if(age>a.hurtHold&&!n.inAir)return {...neutralActor(n,w.animation),mode22UOrdinary:false,canBeHit:true,isAllowBeHit:true};
    const frame=1033+Math.min(7,age);return {...n,grounded:!n.inAir,hurtAge:age,frame,cachedBodyFrame:w.animation?frame:a.cachedBodyFrame,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
   }
   return stepBase(a,b,input,w);
  }
  if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
  const dash=stepMode22SasukeGroundDash(entry,a,b,input,w);if(dash)return dash;
  const guardDown=isMode22SasukeGuard(a,entry)?enterSasukeDownU(entry.mode22DownU,a,input,{enabled:w.actionEnabled!==false,alive:a.alive,grounded:a.grounded,mode22Entry:entry}):null;
  const guardSJ=isMode22SasukeGuard(a,entry)?enterSasukeDownJ(entry.mode22DownJ,a,input,{enabled:w.actionEnabled!==false,alive:a.alive,grounded:a.grounded,mode22Entry:entry}):null;
  const guarding=guardDown||guardSJ?null:stepMode22SasukeGuard(entry,a,input,w);if(guarding)return guarding;
  if(w.animation)a=stepStockGuardEnergyAnimation(a);
  const camera={zoom:w.camera.zoom,autoZoomMin:1,screenRect:w.camera.targetRect};
  const sj=a.active==="sasuke-down-j"?a.mode22DownJ:null,sjSource=sj??guardSJ??(a.active==="move"&&!a.move.jumpState||a.active==="candidate-j"?enterSasukeDownJ(entry.mode22DownJ,a,input,{enabled:w.actionEnabled!==false,alive:a.alive,grounded:a.grounded,j3:a.candidateJ}):null);
  if(sjSource){const fixed=resolveStagePosition({...a,isFighter:true},{stage:w.stage,camera}),extra=a.vec2X??0,gap=Math.max(0,(a.hitGap??0)-Number(w.animation)),n=stepSasukeDownJ(entry.mode22DownJ,sjSource,{animation:w.animation,constrainedX:(sj?fixed.x:advanceStockWalkPosition(fixed).x)+extra*.5});
   const next={...a,...n,...(guardSJ?{mode22GuardGrant:null,defenseActive:false,defenseHiting:false,isDefensing:false,defenseHit:null}:{}),mode22DownJ:n,candidateJ:null,active:"sasuke-down-j",cachedBodyFrame:w.animation?n.frame:a.cachedBodyFrame,grounded:true,qi:Math.min(300,a.qi+n.qiDelta),hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,vec2X:Math.sign(extra)*Math.max(0,Math.abs(extra)-(a.damping2X??0))};
   return n.pose==="idle"?{...neutralActor(next,w.animation),mode22DownJ:null,steelBody:false}:next;
  }
  const wj=a.active==="sasuke-up-j"?a.mode22UpJ:null,wjSource=wj??(a.active==="move"&&!a.move.jumpState||a.active==="candidate-j"?enterSasukeUpJ(entry.mode22UpJ,a,input,{enabled:w.actionEnabled!==false,alive:a.alive,grounded:a.grounded,j2:a.candidateJ}):null);
  if(wjSource){const fixed=resolveStagePosition({...a,isFighter:true},{stage:w.stage,camera}),n=stepSasukeUpJ(entry.mode22UpJ,wjSource,{animation:w.animation,constrainedX:wj?fixed.x:advanceStockWalkPosition(fixed).x});
   const next={...a,...n,mode22UpJ:n,candidateJ:null,active:"sasuke-up-j",cachedBodyFrame:w.animation?n.frame:a.cachedBodyFrame,grounded:true,qi:Math.min(300,a.qi+n.qiDelta),steelBody:false};
   return n.pose==="idle"?{...neutralActor(next,w.animation),mode22UpJ:null}:next;
  }
  const downState=a.active==="sasuke-down-u"?a.mode22DownU:null,downSource=downState??guardDown??(a.active==="move"&&!a.move.jumpState?enterSasukeDownU(entry.mode22DownU,a,input,{enabled:w.actionEnabled!==false,alive:a.alive,grounded:a.grounded}):null);
  if(downSource){const fixed=resolveStagePosition({...a,isFighter:true},{stage:w.stage,camera}),n=stepSasukeDownU(entry.mode22DownU,downSource,{animation:w.animation,constrainedX:guardDown?advanceStockWalkPosition(fixed).x:downState?fixed.x:downSource.x});
   const next={...a,...n,...(guardDown?{mode22GuardGrant:null,defenseActive:false,defenseHiting:false,isDefensing:false,defenseHit:null}:{}),mode22DownU:n,candidateJ:null,active:"sasuke-down-u",cachedBodyFrame:w.animation?n.frame:a.cachedBodyFrame,grounded:true,qi:Math.min(300,a.qi+n.qiDelta),isApplyG:true};
   return n.pose==="idle"?{...neutralActor(next,w.animation),mode22DownU:null}:next;
  }
  const groundState=a.active==="sasuke-ground-u"?a.mode22GroundU:null,upState=a.active==="sasuke-up-u"?a.mode22UpU:null,eligible=a.active==="move"&&!a.move.jumpState||a.active==="candidate-j";
  const gate={enabled:w.actionEnabled!==false,alive:a.alive,grounded:a.grounded};
  const upSource=upState??(eligible||groundState?enterSasukeUpU(entry.mode22UpU,a,input,{...gate,groundU:groundState}):null);
  const existing=upSource?upState:groundState,source=upSource??groundState??(eligible?enterSasukeGroundU(entry.mode22U,a,input,{...gate,j2:a.candidateJ}):null);
  if(source){
   let physics=stepStockJumpPhysics({...a,isApplyG:true,isFighter:true,isAlive:true,gravity:a.gravity??4,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0,dampingX:a.dampingX??0,dampingY:a.dampingY??0},{stage:w.stage,camera,speedPlus:w.speedPlus??.5});
   if(!existing)physics={...physics,...source,x:physics.x,y:physics.y};
   const n=upSource?stepSasukeUpU(entry.mode22UpU,source,{animation:w.animation,physical:physics}):stepSasukeGroundU(entry.mode22U,source,{animation:w.animation,physical:physics,target:b});
   const next={...a,...physics,...n,mode22GroundU:upSource?null:n,mode22UpU:upSource?n:null,candidateJ:null,active:upSource?"sasuke-up-u":"sasuke-ground-u",cachedBodyFrame:w.animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir,qi:Math.min(300,a.qi+n.qiDelta)};
   if(n.pose==="idle")return {...neutralActor(next,w.animation),mode22GroundU:null,mode22UpU:null};
   if(n.pose==="handoff"){let move=resumeJumpAfterDash(createJumpPreviewState(createStockWalk(a.id,next)),createStockJump(a.id,{x:n.x,y:n.y,facing:n.facing,inAir:true,controllerOnFloor:false}),w.tick);const v={gravity:physics.gravity,vecY:n.vecY,dampingY:n.dampingY};move={...move,actor:{...move.actor,...v},jumpState:{...move.jumpState,...v}};return {...next,...move.actor,move,active:"move",mode22GroundU:null,mode22UpU:null,grounded:false,cachedBodyFrame:null};}
   return next;
  }
  const fixed=resolveStagePosition({...a,isFighter:true},{stage:w.stage,camera});
  if(a.active==="candidate-hurt"){
   const age=a.hurtAge+Number(w.animation),m=advanceStockWalkPosition(fixed);
   if(age>a.hurtHold)return {...neutralActor(m,w.animation),candidateJ:null,canBeHit:true,isAllowBeHit:true,hitGap:0};
   const frame=798+Math.min(7,age),gap=Math.max(0,4-age);
   return {...m,hurtAge:age,frame,cachedBodyFrame:w.animation?frame:a.cachedBodyFrame,hitGap:gap,canBeHit:gap===0,
      vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
  }
  let j=a.candidateJ;
  if(!j&&a.active==="move"&&!a.move.jumpState&&w.actionEnabled!==false)
   j=enterSasukeFirstJ(advanceStockWalkPosition(fixed),input,{alive:a.alive,grounded:a.grounded,fromWalk:a.pose==="walk"});
  if(j){
   const s=stepSasukeFirstJ(j,{animation:w.animation,constrainedX:a.candidateJ?fixed.x:j.x,input:w.actionEnabled!==false?input:{},chainPack:entry.j2,j3Pack:entry.j3});
   return s.pose==="idle"?{...neutralActor({...a,...s},w.animation),candidateJ:null}:
     {...a,...s,candidateJ:s,active:"candidate-j",cachedBodyFrame:w.animation?s.frame:a.cachedBodyFrame};
  }
  const n=stepBase(a,b,input,w);
  return n.pose==="idle"&&a.pose==="idle"?{...n,idleFrame:w.animation?a.idleFrame%8+1:a.idleFrame}:n;
 }
 function pushBodies(a,b){
  if(!pair(a,b))return {p1:a,p2:b};
  const fmt=(v,symbol)=>({...v,body:body(v),fighterId:v.id,actorSymbol:symbol,heavy:3,speedPlus:.5,isTouchSide:v.isTouchSide===true,isCross:v.isCross===true,destroyed:false});
  const p=resolveStockMode22SasukeBodyPush(fmt(a,548),fmt(b,737),{renderHit:true,gameSpeedPlus:.5},entry);
  return p?{p1:{...a,x:p.xA},p2:{...b,x:p.xB}}:{p1:a,p2:b};
 }
 let contacts=0,boundary=null;
 function resolveContacts(a,b,w){
  if(w.mode!==22||!w.animation||!pair(a,b))return {p1:a,p2:b};
  const eligible=(v,attack)=>neutral(v)||ready(v)&&(isMode22SasukeGuard(v,entry)||v.active==="dash"&&v.actionState===0&&isMode22SasukeGroundDashReceipt(v.mode22Dash,entry)||v.active===attack&&["砍1","砍2","砍3"].includes(v.actionLabel)||["hurt","candidate-hurt"].includes(v.active)&&v.actionState===21);
  const target=body(b),dx=a.x-a.candidateJ?.x;
  const fromPlayer=ready(a)&&a.active==="candidate-j"&&eligible(b,"attack")&&target&&Number.isFinite(dx)?readSasukeFirstJHit(a.candidateJ,{left:target.x-dx,top:target.y,right:target.x-dx+target.width,bottom:target.y+target.height}):null;
  const wj=a.active==="sasuke-up-j",sj=a.active==="sasuke-down-j",up=a.active==="sasuke-up-u",down=a.active==="sasuke-down-u",uState=wj?a.mode22UpJ:sj?a.mode22DownJ:down?a.mode22DownU:up?a.mode22UpU:a.mode22GroundU,u=(a.active==="sasuke-ground-u"||up||down||sj||wj)&&a.cachedBodyFrame===a.frame&&target&&b.canBeHit!==false&&b.isAllowBeHit!==false&&(b.hitGap??0)===0&&(eligible(b,"attack")||b.mode22UOrdinary&&b.active==="hurt")?(wj?readSasukeUpJHit:sj?readSasukeDownJHit:down?readSasukeDownUHit:up?readSasukeUpUHit:readSasukeGroundUHit)(wj?entry.mode22UpJ:sj?entry.mode22DownJ:down?entry.mode22DownU:up?entry.mode22UpU:entry.mode22U,uState,{left:target.x-(a.x-uState.x),top:target.y-(a.y-uState.y),right:target.x+target.width-(a.x-uState.x),bottom:target.y+target.height-(a.y-uState.y)}):null;
  const vo2=ready(b)&&b.active==="attack"&&[132,133].includes(b.frame)?readStockFirstJHitVO("naruto"):null;
  const fromCpu=vo2&&(eligible(a,"candidate-j")||["sasuke-ground-u","sasuke-up-u","sasuke-down-u","sasuke-down-j","sasuke-up-j"].includes(a.active)&&ready(a))&&intersectStockBodies(place(readStockFirstJFrame("naruto",b.frame).attack,b),body(a));
  if(u){
   if(b.hp<=u.hitVO.power||fromCpu){boundary=wj?"ordinary-up-j-ko-or-trade":sj?"ordinary-down-j-ko-or-trade":"ordinary-ground-u-ko-or-trade";return {p1:a,p2:b};}
   const vo=u.hitVO,r=u.rect,x=r.x+a.x-uState.x,y=r.y+a.y-uState.y;
   const rect=F({x,y,width:r.width,height:r.height}),hit=F({id:vo.id,kind:"hit",sourceAction:wj?"up-j":sj?"down-j":"ground-u",attacker:"p1",target:"p2",sourceFrame:a.frame,targetFrame:b.frame,hitVO:vo,hitType:vo.hitType,hpBefore:b.hp,hpAfter:b.hp-vo.power,rawDamage:vo.power,hitRect:rect,hitCenter:F({x:x+rect.width/2,y:y+rect.height/2}),hurtVelocity:F({x:vo.hitx*a.facing,y:b.inAir&&vo.hity<=0?vo.hity-3:vo.hity<0?vo.hity-6:vo.hity})});
   let victim;
   if(vo.hurtType===1){uFly.set(hit,b);const fly=beginStockNarutoMode22SasukeU(b,hit);if(!fly)throw Error("unbound Mode22 fly");victim={...b,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,isAllowBeHit:true,mode22UOrdinary:false};}
   else victim={...applyLocalStockHurt(b,hit),mode22UOrdinary:true,canBeHit:false,isAllowBeHit:false,dampingX:.1,dampingY:.5,isApplyG:true,isFighter:true,isAlive:true,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:b.gravity??4};
   return {p1:{...a,qi:Math.min(300,a.qi+vo.power*.17)},p2:{...victim,qi:Math.min(300,b.qi+vo.power*.08)},contacts:F([hit]),freeze:[3,9].includes(vo.hitType)?24:3};
  }
  const hits=[];
  const makeHit=(owner,victim,vo,r,lethal=false)=>F({id:vo.id,kind:lethal?"ko":"hit",attacker:owner.slot,target:victim.slot,sourceFrame:owner.frame,hitVO:vo,hitType:vo.hitType,
     targetFrame:victim.frame,hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-vo.power),rawDamage:vo.power,hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),hurtVelocity:F({x:vo.hitx*owner.facing,y:0})});
  if(fromCpu&&isMode22SasukeGuard(a,entry)){
   const guard=resolveMode22SasukeGuard(entry,b,a);
   if(guard?.boundary){boundary=guard.boundary;return {p1:a,p2:b};}
   if(guard){contacts++;return {p1:guard.actor,p2:{...b,qi:Math.min(300,b.qi+guard.contact.attackerQiGain)},contacts:F([guard.contact]),freeze:guard.freeze};}
  }
  if(fromCpu&&sj&&a.steelBody===true&&!a.energyOverLoad){
   if(a.hp<=vo2.power*.65){boundary="down-j-steel-ko-unbound";return {p1:a,p2:b};}
   const hit=F({...makeHit(b,a,vo2,fromCpu),kind:"steel",hpAfter:a.hp-vo2.power*.65,energyBefore:a.energy,energyAfter:Math.max(0,a.energy-vo2.power*.4)});
   contacts++;return {p1:{...a,hp:hit.hpAfter,energy:hit.energyAfter,energyCooldown:24,energyOverLoad:a.energy<vo2.power*.4,qi:Math.min(300,a.qi+vo2.power*.08),hitGap:4,canBeHit:false,isAllowBeHit:false,vec2X:hit.hurtVelocity.x,damping2X:Math.abs(hit.hurtVelocity.x*.1)},p2:{...b,qi:Math.min(300,b.qi+vo2.power*.17)},contacts:F([hit]),freeze:24};
  }
  const lethal1=fromPlayer&&b.hp<=fromPlayer.hitVO.power,lethal2=fromCpu&&a.hp<=vo2.power;
  if(lethal1||lethal2){
   // The verified non-trade ground branch owns exactly one sampled contact.
   // Do not mint a result for simultaneous fatal or unrelated ordinary trades.
   if(!w.allowOrdinaryGroundKo||fromPlayer&&fromCpu){boundary="ordinary-ground-ko-trade";return {p1:a,p2:b};}
   const attacker=lethal1?a:b,victim=lethal1?b:a,vo=lethal1?fromPlayer.hitVO:vo2,r=lethal1?{...fromPlayer.rect,x:fromPlayer.rect.x+dx}:fromCpu;
   const hit=makeHit(attacker,victim,vo,r,true);
   fatalContacts.set(hit,{resources,entry,attacker,victim});
   const death=beginStockMode22SasukeGroundKo({resources,receipts:loadingReceipts,entry,attacker,victim,hit});
   if(!death){fatalContacts.delete(hit);boundary="ordinary-ground-ko-unbound";return {p1:a,p2:b};}
   const loser={...applyLocalStockHurt(victim,hit),alive:false,koDeath:death,frame:death.frame,...(lethal2?{candidateJ:null,mode22UpJ:null,mode22DownJ:null,steelBody:false,mode22GroundU:null,mode22UpU:null,mode22DownU:null,mode22Dash:interruptMode22SasukeGroundDash(victim),active:"candidate-hurt",canBeHit:false}:{}),qi:Math.min(300,victim.qi+vo.power*.08)};
   const winner={...attacker,qi:Math.min(300,attacker.qi+vo.power*.17)};
   if(lethal2)contacts++;
   return {p1:lethal1?winner:loser,p2:lethal1?loser:winner,contacts:F([hit]),freeze:0,ko:death};
  }
  function receive(owner,victim,vo,r){
   const hit=makeHit(owner,victim,vo,r);
   hits.push(hit);
   const n=applyLocalStockHurt(victim,hit);
   return {...n,...(victim.slot==="p1"?{candidateJ:null,mode22UpJ:null,mode22DownJ:null,steelBody:false,mode22GroundU:null,mode22UpU:null,mode22DownU:null,mode22Dash:interruptMode22SasukeGroundDash(victim),frame:798,active:"candidate-hurt",canBeHit:false}:{}),qi:Math.min(300,(n.qi??0)+vo.power*.08)};
  }
  let p1=a,p2=b;
  if(fromPlayer){const r=fromPlayer.rect;p2=receive(a,b,fromPlayer.hitVO,{x:r.x+dx,y:r.y,width:r.width,height:r.height});}
  if(fromCpu){p1=receive(b,a,vo2,fromCpu);p2={...p2,qi:Math.min(300,p2.qi+vo2.power*.17)};contacts++;}
  if(fromPlayer)p1={...p1,qi:Math.min(300,p1.qi+fromPlayer.hitVO.power*.17)};
  return {p1,p2,contacts:F(hits),freeze:hits.some(h=>h.hitType===6)?24:hits.length?3:0};
 }
 let commands=idle,commandsUsed=idle,moveFrame=0,lastDecision=null,phase="waiting";
 const cpu=F({next({enabled}){commandsUsed=enabled?commands:idle;return commandsUsed;},
  afterWorld(s,prev,enabled){
   const a=s.p1,b=s.p2;
   if(!enabled||s.tick===prev.tick||s.freeze>0||s.phase!=="battle"||!pair(a,b)||!(neutral(a)||ready(a)&&isMode22SasukeGuard(a,entry)&&a.pose==="guard")||!neutral(b)||a.facing!==-b.facing||b.facing!==Math.sign(a.x-b.x)||boundary){commands=idle;phase="waiting";return;}
   if((b.qi??0)>=100){commands=idle;phase="unsupported-high-qi";return;}
   if(!s.animation)return;
   const target=body({...a,x:a.renderX??a.x,y:a.renderY??a.y});
   if(!target){commands=idle;return;}
   const at={...b,x:b.renderX??b.x,y:b.renderY??b.y},inRange=Object.fromEntries(attackKeys.map(k=>[k,!!intersectStockBodies(place(ranges[k],at),target)]));
   const r=traceStockLevel6Neutral({cpu:view(b),target:view(a),moveFrame,rng,fixture:{level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,inRange,breaksDefense,ordinaryGuardTarget:isMode22SasukeGuard(a,entry)}});
   commands=r?.commands??idle;if(r)moveFrame=r.nextMoveFrame;
   phase=r?.boundary?"unsupported-decision":r?"neutral":"waiting";
   lastDecision=r?F({type:"source-level6-mode22-sasuke",id:"naruto",target:"sasuke",tick:s.outerTick,draws:r.draws,boundary:r.boundary,commands}):null;
  },read:()=>F({scope:"bounded-mode22-level6-naruto-vs-sasuke",target:"sasuke",id:"naruto",sourceLevel:6,controlledTape:rng!==Math.random,aiCertified:false,phase,commandsUsed,contacts,lastDecision,boundary})});
 const poses=new WeakSet(),ownPose=p=>{const pose=F(p);poses.add(pose);return pose;};
 const lane=F({resetActor,stepActor,pushBodies,resolveContacts,cpu,boundary:()=>boundary,entry,ownsPair:pair,
  createWinner:()=>ownPose({id:"sasuke",seat:1,actionState:61,frame:969,child:0,sound:null}),
  stepWinner(p,animation){
   if(!poses.has(p))throw TypeError("Expected owned Mode22 Sasuke winner pose");
   if(!animation)return p.sound?ownPose({...p,sound:null}):p;
   const frame=Math.min(991,p.frame+1),child=frame===991?(p.frame===991?p.child%4+1:2):0;
   return ownPose({...p,frame,child,sound:p.frame!==972&&frame===972?entry.sound(972):null});
  }});
 lanes.set(lane,resources);return lane;
}

// One native opener. F889–949 has no StartSound cue in the authorized
// source; do not copy Naruto's voice. P2 retains its original live presenter.
export function createStockMode22SasukeIntroActors(base,resources,receipts){
 const entry=resources?.p1?.candidate;
 if(resources?.mode!==22||!ownsStockBattleLoadingReceipts(resources,receipts)||!isOriginalMode22SasukePlayerEntry(entry))return null;
 let live=null,used=false,disposed=false;
 return F({
  unlock:()=>base.unlock(),
  start(e){
   if(disposed||live||base.read())return false;
   if(e?.seat===2)return base.start(e);
   if(used||e?.type!=="actor-intro"||e.seat!==1||e.id!=="sasuke"||e.label!=="开场"||e.startFrame!==entry.start||e.idleFrame!==entry.idle||e.actionState!==60)return false;
   used=true;live=F({...e,frame:e.startFrame,sounds:F([])});return true;
  },
  step({animation=false}={}){
   if(!live)return base.step({animation});
   if(!animation)return null;
   const frame=live.frame+1;
   if(frame===entry.idle){live=null;return F({type:"intro-idle",seat:1,id:"sasuke",sourceFrame:frame,drained:true,idleChildFrame:3});}
   live=F({...live,frame});return null;
  },
  read:()=>live??base.read(),
  dispose(){if(disposed)return;disposed=true;live=null;base.dispose();}
 });
}

export {createMode22SasukeDashMedia} from "./stock-mode22-sasuke-dash-media.mjs";
export {createMode22SasukeChainMedia} from "./stock-mode22-sasuke-chain-media.mjs";

export {createMode22SasukeUMedia} from "./stock-mode22-sasuke-u-media.mjs";
