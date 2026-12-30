import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {readStockFirstJHitVO} from "./stock-first-j.mjs";
import {enterYinAir,stepYinAir,isYinAirClock,sampleYinAir} from "./stock-yin-air.mjs";
import {stepYinGroundDash,stepYinAirDash,isYinGroundDashReceipt,isYinAirDashReceipt,interruptYinAirDash,cancelYinGroundDash} from "./stock-ground-dash.mjs";
import {isYinDefenseEntry,yinDefense,isYinGuard,clearYinDefense} from "./stock-yin-defense.mjs";
import {enterYinBisha,stepYinBisha,isYinBisha,yinBishaPack,sampleYinBisha} from "./stock-yin-bisha.mjs";
import {yinFloorThrows} from "./stock-yin-throws.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
// Original #435 ordinary Mode40 owner. Keep chain source and per-fighter
// policies here rather than teaching the shared lane another ad hoc J table.
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction,stepJumpPreview} from "./jump-preview-state.mjs";
import {tickYinGround,isYinGroundClock,yinDirectionPack,sampleYinGround} from "./stock-yin-ground.mjs";
import {enterYinGrantedJ1,enterYinFirstJ,stepYinFirstJ,readYinFirstJHitVO,readYinChainHitVO} from "./stock-yin-first-j.mjs";
import {isOriginalYinChain,isOriginalYinAir} from "./original-stock-yin.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockGuardBody,ICHIGO_GUARD_PROFILE} from "./stock-guard.mjs";
import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {isVerifiedOriginalStockIchigoGuard} from "./original-stock-ichigo-guard.mjs";
import {isOriginalStockHeavySlashGuard} from "./original-stock-heavy-slash-guard.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {appendStockHurtDamage,beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";

export const id="yin",symbol=435,hurtFrame=938,idleFrames=12;
export {enterYinFirstJ as enterJ,stepYinFirstJ as stepJ,readYinFirstJHitVO as readHitVO};
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:entry.yinChain;
const enabled=(entry,mode)=>mode===40&&isOriginalYinChain(entry.yinChain);
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==="p2"
 ?{chainPack:entry.yinChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const airHurts=new WeakSet();
function airHurtTarget(entry,a){
 if(!isOriginalYinAir(entry.yinAir)||a?.id!==id||a.actorSymbol!=null&&a.actorSymbol!==symbol||a.slot!=="p2")return false;
 return a.active==="move"&&!!a.move?.jumpState&&(a.inAir||a.move.jumpState.phase==="landing")||
  a.active==="yin-air"&&isYinAirClock(entry.yinAir,a.yinAir)||
  a.active==="dash"&&a.airDash&&isYinAirDashReceipt(a.yinDashReceipt)&&a.yinDashReceipt.frame===a.frame&&a.yinDashReceipt.phase==="brake";
}
function airHurtState(entry,a,hit){
 if(!isOriginalYinAir(entry.yinAir)||a?.id!==id||a.actorSymbol!=null&&a.actorSymbol!==symbol||a.slot!=="p2")return undefined;
 const owned=airHurts.has(a.yinAirHurt);
 if(!a.inAir||hit?.kind!=="hit"||hit.attacker!=="p1"||hit.target!=="p2"||hit.hitVO!==readStockFirstJHitVO("ichigo")||hit.hpAfter<=0)return owned?{yinAirHurt:null}:undefined;
 const before=owned?a.yinAirHurt:a.yinAir??a.move?.jumpState;
 const state=Object.freeze({from:a.active,jumpTimes:before?.jumpTimes??0,airHitTimes:before?.airHitTimes??(a.yinAirSpent?0:1),spent:a.yinAirSpent===true});airHurts.add(state);
 const interrupted=interruptYinAirDash(a);
 return {actorSymbol:symbol,yinAirHurt:state,yinAir:null,...(interrupted?{yinDashReceipt:interrupted}:{}),airDash:false,grounded:false,canBeHit:false,isAllowBeHit:false,isApplyG:true,gravityEnabled:true,isCross:false,isDashing:false,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
function resumeAirHurt(a,src,c,frame){
 const walk=createStockWalk(id,a),start=createJumpPreviewState(walk),resumed={...a,yinAirHurt:null,candidateLightHurt:null,yinDefenseResume:true,canBeHit:false,isAllowBeHit:false,hitGap:0,justDefenseFrames:6};
 // Original hurtResume calls idle; it only goes straight to standing if actual floor contact exists.
 if(!a.inAir)return {...resumed,...walk,move:start,active:"move",actionState:0,actionLabel:"站立",cachedBodyFrame:1,idleFrame:3,grounded:true,yinAirSpent:false};
 const move=resumeJumpFromAction(start,{...createStockJump(id,a),airHitTimes:src.airHitTimes},c.tick,{fromFrame:frame,jumpTimes:src.jumpTimes,event:"yin-air-hurt-end"});
 return {...resumed,...move.actor,move,active:"move",frame:move.actor.frame,actionLabel:"落",cachedBodyFrame:null,grounded:false,yinAirSpent:src.spent};
}
function stepAirHurt(entry,a,c){
 if(!isOriginalYinAir(entry.yinAir)||a.slot!=="p2"||a.active!=="candidate-hurt"||!airHurts.has(a.yinAirHurt))return;
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,
  phys=stepStockJumpPhysics(createStockJump(id,a),{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
 const age=a.hurtAge+Number(c.animation),gap=Math.max(0,4-age),frame=hurtFrame+Math.min(7,age),
 actor={...a,...phys,hurtAge:age,frame,grounded:!phys.inAir,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
 return age<=a.hurtHold?actor:resumeAirHurt(actor,a.yinAirHurt,c,frame);
}
function resumeAirBurst(entry,old,a,c){
 const src=airHurts.has(old.yinAirHurt)?old.yinAirHurt:airHurts.has(a.yinAirHurt)?a.yinAirHurt:null;
 return isOriginalYinAir(entry.yinAir)&&src?resumeAirHurt(a,src,c,a.frame):undefined;
}
function pollThrow(entry,a,target,input,c,bodyOf,x,clear){
 if(!entry.yinThrows||c.mode!==40||a.slot!=="p2")return {actor:a};
 const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
 const attackBuffer=sampleStockThrowButton(a.yinCatchJ,input.attack,poll),skillBuffer=sampleStockThrowButton(a.yinCatchU,input.skill,poll),actor={...a,yinCatchJ:attackBuffer,yinCatchU:skillBuffer};
 const options={animation:c.animation,constrainedX:x,speedPlus:c.speedPlus,worldRan:c.worldRan!==false},pack=entry.yinThrows,prior=a.active==="yin-throw"?a.yinThrow:null;
 let n;
 if(prior)n=yinFloorThrows.step(prior.throwKind,pack,prior,options);
 else if(poll.poll&&(attackBuffer.left||skillBuffer.left)&&(input.left||input.right)){
  n=yinFloorThrows.enter(attackBuffer.left?1:2,pack,{...actor,actorSymbol:symbol},target,input,{...options,attackBuffer,skillBuffer,body:bodyOf(a),targetBody:bodyOf(target)});
 }
 if(!n)return {actor};
 if(n.phase==="idle")return {actor,next:clear({...actor,...n,yinThrow:null})};
 return {actor,next:{...actor,...n,active:"yin-throw",candidateJ:null,yinGround:null,yinThrow:n,
  qi:Math.min(300,a.qi+n.qiDelta),cachedBodyFrame:n.bodyWarm?n.frame:null}};
}
function throwContact(entry,a,b,c,bodyOf){
 if(!entry.yinThrows||c.mode!==40||a.active!=="yin-throw")return undefined;
 const s=a.yinThrow;return yinFloorThrows.read(s.throwKind,entry.yinThrows,s,a,b,bodyOf(b),c);
}
function stepThrowVictim(entry,a,c){
 if(!entry.yinThrows||c.mode!==40||a.slot!=="p1")return {actor:a};
 if(a.yinThrowHold!=null){
  const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"yinThrowHold",resumeKey:"yinThrowResume"});
  return {actor:a,next:a.yinCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n};
 }
 return {actor:a.yinThrowResume&&c.animation?{...a,yinThrowResume:false,yinCatchStopped:false,canBeHit:true,isAllowBeHit:true}:a};
}
const neutralCast=(entry,a,input,c,x,clear)=>castBisha("neutral-bisha",entry,a,input,c,x,clear);
const upperCast=(entry,a,input,c,x,clear)=>castBisha("upper-bisha",entry,a,input,c,x,clear);
const superCast=(entry,a,_target,input,c,x,clear)=>castBisha("super-bisha",entry,a,input,c,x,clear);
function castBisha(group,entry,a,input,c,x,clear){
 const p=yinBishaPack(entry,group);if(!p||c.mode!==40||a.slot!=="p2")return;
 const prior=a.active==="yin-bisha"&&isYinBisha(p,a.yinBisha)?a.yinBisha:null,
  entered=prior??enterYinBisha(entry,{...a,actorSymbol:symbol},input,{group,enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus??.5});
 if(!entered)return;
 const n=prior?stepYinBisha(p,prior,{animation:c.animation,x,speedPlus:c.speedPlus??.5}):entered,
  gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const stopped=prior?null:cancelYinGroundDash(a);
 const actor={...a,...(!prior?clearYinDefense(a):{}),...(stopped?{yinDashReceipt:stopped,airDash:false,isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true}:{}),...n,qi:prior?a.qi:n.qi,active:"yin-bisha",yinBisha:n,candidateJ:null,yinGround:null,yinThrow:null,
  hitGap:gap,isAllowBeHit:!gap,canBeHit:!gap,cachedBodyFrame:n.bodyWarm?n.frame:null};
 return n.pose==="idle"?clear({...actor,yinBisha:null}):actor;
}
function neutralCasterOnly(entry,battle,animation){
 const a=battle.p2,s=a.yinBisha,p=yinBishaPack(entry,s?.group);
 if(!s?.casterOnly||a.active!=="yin-bisha"||!isYinBisha(p,s))return null;
 const n=stepYinBisha(p,s,{animation,worldRan:false,x:a.x});
 return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:Object.freeze([]),
  p2:{...a,...n,qi:a.qi,yinBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
}
function dropFromYinGuard(a,b,input,c){
 const prior=createJumpPreviewState({...createStockWalk(id,a),actionState:a.actionState}),camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
 const n=stepJumpPreview(prior,input,{world:c.tick,animation:c.animation,targetX:b.x,stage:c.stage,camera,
  speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false,jumpEnabled:true,roofDropEnabled:true});
 if(n.evidence.event!=="drop")return;
 return {...a,...clearYinDefense(a),...n.actor,move:n,active:"move",grounded:!n.actor.inAir,cachedBodyFrame:c.animation?n.actor.frame:a.cachedBodyFrame};
}
function stepDefense(entry,a,b,input,c,fixed,clear){
 if(!isYinDefenseEntry(entry)||c.mode!==40||a.slot!=="p2")return {actor:a};
 if(a.yinDefenseResume&&c.animation)a={...a,yinDefenseResume:false,canBeHit:true,isAllowBeHit:true};
 const g=yinDefense.step(entry,a,input,c,fixed,clear);
 if(g?.grant==="roof-drop")return {actor:a,next:dropFromYinGuard(a,b,input,c)};
 if(g?.grant)return {actor:a};
 return {actor:a,next:g??undefined};
}
function stepAir(entry,a,input,c){
 const p=entry.yinAir;if(!p||c.mode!==40||a.slot!=="p2")return;
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,
  opts={animation:c.animation,enabled:c.actionEnabled!==false,worldRan:c.worldRan!==false,stage:c.stage,camera,speedPlus:c.speedPlus??.5};
 const prior=a.active==="yin-air"?a.yinAir:null,n=prior?stepYinAir(p,prior,input,{...opts,x:a.x,y:a.y}):enterYinAir(p,{...a,actorSymbol:symbol},input,opts);
 if(!n)return;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),actor={...a,...n,active:"yin-air",yinAir:n,yinAirSpent:true,candidateJ:null,yinGround:null,
  qi:Math.min(300,a.qi+n.qiDelta),grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,hitGap:gap,isAllowBeHit:!gap,canBeHit:!gap};
 if(n.phase!=="fall")return actor;
 const move=resumeJumpFromAction(createJumpPreviewState(createStockWalk(id,n)),n,c.tick,{fromFrame:n.fromFrame,jumpTimes:n.jumpTimes,deferLanding:true});
 return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:!n.inAir,cachedBodyFrame:c.animation?move.actor.frame:null,yinAir:null};
}
function stepGround(entry,a,target,input,c,x,clear){
 const dash=stepYinGroundDash(entry,{...a,actorSymbol:symbol},target,input,c)??stepYinAirDash(entry,{...a,actorSymbol:symbol},target,input,c);if(dash)return dash;
 const air=stepAir(entry,a,input,c);if(air)return air;
 const j=enterYinGrantedJ1(entry,a,input,{enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus??.5});
 if(j)return {...a,...j,active:"candidate-j",candidateJ:j,yinGround:null,cachedBodyFrame:c.animation?j.frame:null};
 const n=tickYinGround(entry,{...a,x,actorSymbol:symbol},target,input,c);
 if(!n)return;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),actor={...a,...clearYinDefense(a),...n,active:"yin-ground",yinGround:n,candidateJ:null,
  qi:Math.min(300,a.qi+n.qiDelta),grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 if(n.phase==="idle")return clear({...actor,yinGround:null});
 if(n.phase!=="fall")return actor;
 const move=resumeJumpFromAction(createJumpPreviewState(createStockWalk(id,n)),n,c.tick,{fromFrame:n.frame,jumpTimes:n.jumpTimes});
 return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:false,cachedBodyFrame:c.animation?move.actor.frame:null,yinGround:null};
}
function draw(entry,ctx,a,x,y){
 if(a.active==="dash"&&(isYinGroundDashReceipt(a.yinDashReceipt)||isYinAirDashReceipt(a.yinDashReceipt)))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(isYinDefenseEntry(entry)&&isYinGuard(a))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="yin-bisha"&&isYinBisha(yinBishaPack(entry,a.yinBisha?.group),a.yinBisha))return yinBishaPack(entry,a.yinBisha.group).draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="yin-throw"&&yinFloorThrows.isClock(entry.yinThrows,a.yinThrow))return entry.yinThrows.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="yin-air"&&isYinAirClock(entry.yinAir,a.yinAir))return entry.yinAir.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="yin-ground"&&isYinGroundClock(entry,a.yinGround))return yinDirectionPack(entry,a.yinGround.group).draw(ctx,a.frame,x,y,a.facing);
}
function body(entry,a){
 if(a.active==="dash"&&(isYinGroundDashReceipt(a.yinDashReceipt)||isYinAirDashReceipt(a.yinDashReceipt)))return entry.dash.body(a);
 if(isYinDefenseEntry(entry)&&isYinGuard(a))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="yin-bisha"&&isYinBisha(yinBishaPack(entry,a.yinBisha?.group),a.yinBisha))return yinBishaPack(entry,a.yinBisha.group).bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="yin-throw"&&yinFloorThrows.isClock(entry.yinThrows,a.yinThrow))return entry.yinThrows.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="yin-air"&&isYinAirClock(entry.yinAir,a.yinAir))return entry.yinAir.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="yin-ground"&&isYinGroundClock(entry,a.yinGround))return yinDirectionPack(entry,a.yinGround.group).bodyArea(a.frame,a.x,a.y,a.facing);
}
function contact(entry,a,b,mode,bodyOf){
 if(!enabled(entry,mode)||a.id!==id||a.slot!=="p2"||b.id!=="ichigo"||!b.alive||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return;
 if(a.active==="yin-air")return sampleYinAir(entry.yinAir,a.yinAir,a,bodyOf(b),{animation:true})??undefined;
 if(a.active==="yin-bisha")return sampleYinBisha(yinBishaPack(entry,a.yinBisha?.group),a.yinBisha,a,bodyOf(b),{animation:true})??undefined;
 if(a.active==="yin-ground")return sampleYinGround(entry,a.yinGround,a,bodyOf(b),{animation:true})??undefined;
 if(a.active!=="candidate-j")return;
 const pack=chainArt(entry,a),hitVO=(a.actionLabel==="砍1"?readYinFirstJHitVO:readYinChainHitVO)(pack,a.candidateJ);
 const mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b),rect=mark&&target&&stockSecondJIntersection(box(mark),box(target));
 return hitVO&&rect?{hitVO,rect}:null;
}
// The shared opponent guard must re-sample the owned Yin clock against the
// real #642 guard marker rather than accepting a caller-supplied HitVO.
export const isYinIchigoGuardEntry=e=>e?.id===id&&isOriginalChadGuard(e.yinIchigoGuard)&&
 isVerifiedOriginalStockIchigoGuard(e.ichigoGuard)&&e.ichigoGuard===e.yinIchigoGuard.actor&&
 isOriginalStockLightSlashGuard(e.yinGuardFx)&&isOriginalStockHeavySlashGuard(e.yinHeavySlashGuard);
export function isOwnedYinIchigoGuardSample(e,s,a,b){
 if(!isYinIchigoGuardEntry(e)||a?.alive!==true||a.actorSymbol!=null&&a.actorSymbol!==435||b?.slot!=="p1"||b.id!=="ichigo"||b.actorSymbol!==642||b.guardProfile!==ICHIGO_GUARD_PROFILE||!s?.rect||s.detachedSymbol!=null)return false;
 const actual=contact(e,a,b,40,v=>{
  const r=stockSecondJWorldRect(readStockGuardBody(v.frame,v.guardProfile),v);
  return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};
 });
 return !!actual&&actual.hitVO===s.hitVO&&["x","y","width","height"].every(k=>Math.abs(actual.rect[k]-s.rect[k])<1e-8);
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!==id||owner.slot!=="p2"||victim.id!=="ichigo"||victim.slot!=="p1"||hit.kind!=="hit")return;
 const vo=hit.hitVO;
 if(owner.active==="yin-bisha"){
  const s=owner.yinBisha,p=yinBishaPack(entry,s?.group);if(!isYinBisha(p,s)||owner.frame!==s.frame||vo.id!==p.attackId(owner.frame))return;
  const n=vo.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false};
  return {...n,qi:Math.min(300,victim.qi+Math.min(20,vo.power*.08))};
 }
 if(owner.active==="yin-throw"){
  const s=owner.yinThrow;if(!yinFloorThrows.isClock(entry.yinThrows,s)||owner.frame!==s.frame||vo.id!==entry.yinThrows.attackId(owner.frame))return;
  const target={...victim,yinThrowHold:null,yinCatchStopped:false,yinThrowResume:false,xzAirHurt:false},qi=Math.min(300,victim.qi+Math.min(20,vo.power*.08));
  if(vo.hurtType===1)return {...beginNarutoZhao3Victim(target,hit),qi};
  const n=beginStockAssistOrdinaryVictim(target,hit,{active:"hurt",hold:Math.max(4,Math.round(vo.hurtTime*.03)+3),holdKey:"yinThrowHold"});
  return {...n,yinCatchStopped:vo.hitType===11,currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
 }
 if(owner.active==="yin-air"){
  if(!isYinAirClock(entry.yinAir,owner.yinAir)||vo.id!==entry.yinAir.attackId(owner.frame))return;
  const n=vo.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false};
  return {...n,qi:Math.min(300,victim.qi+Math.min(20,vo.power*.08))};
 }
 if(owner.active==="yin-ground"){
  if(!isYinGroundClock(entry,owner.yinGround)||vo.id!==yinDirectionPack(entry,owner.yinGround.group).attackId(owner.frame))return;
  if(vo.hurtType!==1&&vo.hity===0&&!victim.inAir)return;
 }else if(owner.active!=="candidate-j"||vo!==readYinChainHitVO(entry.yinChain,owner.candidateJ)||!["k4","k5"].includes(vo.id))return;
 const next=vo.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false};
 return {...next,qi:Math.min(300,victim.qi+vo.power*.08)};
}
function stepVictim(entry,a,c){
 const own=stepAirHurt(entry,a,c);if(own)return own;
 if(!enabled(entry,c.mode)||a.slot!=="p1"||a.id!=="ichigo")return;
 if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
 if(a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};}
 const n=releaseNarutoZhao3HurtResume(a,c.animation);if(n!==a)return n;
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),buffers={153:entry.firstJ.sound(153),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")};
 if(entry.yinChain)for(const n of [48,93,104,115,118])buffers[n]=entry.yinChain.sound(n);
 for(const [p,ids] of [[entry.yinDirectionJ,[57,153]],[entry.yinDirectionU,[176,187,192]]])if(p)for(const id of ids)buffers[id===153?2153:id]=p.sound(id);
 if(entry.yinAir){buffers[3048]=entry.yinAir.sound(48);buffers[60]=entry.yinAir.sound(60);}
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===153?[153]:f===355?[2153]:f===89?[3048]:f===109?[57]:f===110?[60]:[...(entry.yinChain?.cueIds(f)??[]),...(entry.yinDirectionJ?.cueIds(f)??[]),...(entry.yinDirectionU?.cueIds(f)??[])],
  move:a=>a.pose==="walk"&&[14,19].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
}
export const ground=Object.freeze({directions:enabled,chainArt,chainOptions,pollThrow,throwContact,stepThrowVictim,stepDefense,guardSample:(e,a,b,w)=>w.mode===40&&a.id==="ichigo"&&isYinGuard(b)?yinDefense.sample(e,a,b):undefined,guardResolve:(e,h,a,b)=>isYinGuard(b)?yinDefense.resolve(e,h,a,b):null,clearDefense:clearYinDefense,breakDefenseFreeze:h=>h?.kind==="break"&&(h.target==="p1"&&h.attacker==="p2"&&h.effectType===h.hitType||h.id==="k1"&&h.target==="p2"&&h.effectType===1),ownsEnergyTick:(a,n)=>n.yinDashReceipt!==a.yinDashReceipt&&(isYinGroundDashReceipt(n.yinDashReceipt)||isYinAirDashReceipt(n.yinDashReceipt))&&!["cancel","hurt"].includes(n.yinDashReceipt.phase),ownsDefenseEnergy:(old,next)=>next.active==="yin-guard"||old.active==="yin-guard"&&next.active==="move"&&next.pose==="idle",keepEnergy:(e,a)=>isYinDefenseEntry(e)?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true}:{},superCast,neutralCast,upperCast,neutralCasterOnly,stepGround,draw,body,contact,victimHurt,stepVictim,airHurtTarget,airHurtState,resumeAirBurst,audio});
