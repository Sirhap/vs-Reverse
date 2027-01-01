import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {isOriginalStockHeavySlashGuard} from "./original-stock-heavy-slash-guard.mjs";
import {isVerifiedOriginalStockIchigoGuard,findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {ICHIGO_GUARD_PROFILE,readStockGuardBody} from "./stock-guard.mjs";
import {isToushirouDefenseEntry,toushirouDefense,isToushirouGuard,clearToushirouDefense} from "./stock-toushirou-defense.mjs";
// Original ordinary Toushirou F2/#612. The shared host still owns movement,
// contact order, health, qi, and hitstop; this profile owns only signed source.
import {enterToushirouFirstJ,stepToushirouFirstJ,readToushirouFirstJHitVO,readToushirouJ23HitVO,tickToushirouDirection,isToushirouDirection,readToushirouDirectionHitVO,tickToushirouU,isToushirouU,readToushirouUHitVO,tickToushirouDownU,isToushirouDownU,readToushirouDownUHitVO,tickToushirouUpU,isToushirouUpU,readToushirouUpUHitVO} from "./stock-toushirou-first-j.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isOriginalIceImpact} from "./original-stock-rukia-shikai-chain.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {enterToushirouBisha,stepToushirouBisha,isToushirouBisha,readToushirouBishaHit,sampleToushirouBisha} from "./stock-toushirou-neutral-bisha.mjs";
import {isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {isToushirouSuperAttacker,fireToushirouSuperAttacker,stepToushirouSuperAttacker,sampleToushirouSuperAttacker} from "./stock-toushirou-super-attacker.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {pollToushirouThrow,sampleToushirouThrow,isToushirouThrow} from "./stock-toushirou-throws.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {appendStockHurtDamage,beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isToushirouWankaiClock,isToushirouWankaiIntro} from "./stock-toushirou-wankai.mjs";
import {isOriginalToushirouSuperBisha,isOriginalToushirouThrows,isOriginalToushirouJ23,isOriginalToushirouDirection,isOriginalToushirouU,isOriginalToushirouDownU,isOriginalToushirouUpU,isOriginalToushirouAir} from "./original-stock-toushirou.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {playCandidateGroundHurtVoice} from "./stock-candidate-hurt-voice.mjs";
import {enterToushirouAir,stepToushirouAir,isToushirouAirClock,readToushirouAirHitVO,sampleToushirouAirContact,fireToushirouShot,advanceToushirouShots,isToushirouShot,sampleToushirouShot,hitToushirouShot} from "./stock-toushirou-air.mjs";
import {stepToushirouAirDash,isToushirouAirDashReceipt,interruptToushirouAirDash,stepToushirouGroundDash,isToushirouGroundDashReceipt,cancelToushirouGroundDash,interruptToushirouGroundDash} from "./stock-ground-dash.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {createJumpPreviewState,stepJumpPreview,resumeJumpFromAction,hasJumpLandingAttack} from "./jump-preview-state.mjs";
export const id="toushirou",symbol=612,hurtFrame=873,idleFrames=16;
export {stepToushirouFirstJ as stepJ,readToushirouFirstJHitVO as readHitVO};
export function enterJ(a,input,o={}){
 // The source earlier catch1 poll only preempts ordinary J when allowCatch()
 // is true. Distant horizontal input falls through to ordinary J.
 const {roleEntry,mode,target,bodyOf,actorSnapshot}=o;
 if(mode===40&&o.fromLanding&&isOriginalToushirouAir(roleEntry?.toushirouAir)&&hasJumpLandingAttack(actorSnapshot?.move))
  return enterToushirouFirstJ({...a,move:actorSnapshot.move},{...input,left:false,right:false},o);
 if(mode===40&&isOriginalToushirouJ23(roleEntry?.toushirouChain)&&input?.attack&&(input.left||input.right)&&target&&bodyOf&&actorSnapshot){
  const b=bodyOf(actorSnapshot),t=bodyOf(target);
  if(b&&t&&!stockJAllowsCatch(a,{attackerBody:{...b,x:b.x+a.x-actorSnapshot.x},targetBody:t,targetY:target.y,targetActionState:target.actionState}))
   input={...input,left:false,right:false};
 }
 return enterToushirouFirstJ(a,input,o);
}
const enabled=(entry,mode)=>mode===40&&isOriginalToushirouJ23(entry.toushirouChain);
const directions=(entry,mode)=>enabled(entry,mode)&&isOriginalToushirouDirection(entry.toushirouDirection);
function stepAir(entry,a,input,c){
 const p=entry.toushirouAir;
 if(c.mode!==40||a.slot!=="p2"||!isOriginalToushirouAir(p))return undefined;
 const options={...c,enabled:c.actionEnabled!==false,x:a.x,y:a.y},prior=a.active==="toushirou-air"?a.toushirouAir:null;
 const n=prior?stepToushirouAir(p,prior,input,options):enterToushirouAir(p,{...a,actorSymbol:symbol},input,options);
 if(!n)return undefined;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const actor={...a,...n,actorSymbol:symbol,active:"toushirou-air",toushirouAir:n,candidateJ:null,grounded:!n.inAir,
   qi:Math.min(300,a.qi+n.qiDelta),cachedBodyFrame:n.bodyWarm?n.frame:null,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 if(n.phase!=="fall")return actor;
 const move=resumeJumpFromAction(createJumpPreviewState(createStockWalk(id,n)),n,c.tick,{fromFrame:n.fromFrame,jumpTimes:0,event:"toushirou-air-end",deferLanding:true});
 return {...actor,...move.actor,move,active:"move",toushirouAir:null,grounded:!n.inAir,cachedBodyFrame:null};
}
function dropFromGuard(a,b,input,c){
 const prior=createJumpPreviewState({...createStockWalk(id,a),actionState:a.actionState}),camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
 const n=stepJumpPreview(prior,input,{world:c.tick,animation:c.animation,targetX:b.x,stage:c.stage,camera,
  speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false,jumpEnabled:true,roofDropEnabled:true});
 if(n.evidence.event!=="drop")return;
 return {...a,...clearToushirouDefense(a),...n.actor,move:n,active:"move",grounded:!n.actor.inAir,cachedBodyFrame:c.animation?n.actor.frame:a.cachedBodyFrame};
}
function stepDefense(entry,a,b,input,c,fixed,clear){
 if(!isToushirouDefenseEntry(entry)||c.mode!==40||a.slot!=="p2")return {actor:a};
 if(a.toushirouDefenseResume&&c.animation)a={...a,toushirouDefenseResume:false,canBeHit:true,isAllowBeHit:true};
 const g=toushirouDefense.step(entry,a,input,c,fixed,clear);
 if(g?.grant==="roof-drop")return {actor:a,next:dropFromGuard(a,b,input,c)};
 if(g?.grant)return {actor:a};
 return {actor:a,next:g??undefined};
}
function stepGround(entry,a,b,input,c,x,clear){
 const dash=stepToushirouAirDash(entry,{...a,actorSymbol:symbol},b,input,c)??stepToushirouGroundDash(entry,{...a,actorSymbol:symbol},b,input,c);if(dash)return dash;
 const aerial=stepAir(entry,a,input,c);if(aerial!==undefined)return aerial;
 const actor={...a,actorSymbol:a.actorSymbol??symbol},opts={...c,x,enabled:c.actionEnabled!==false};
 const direction=tickToushirouDirection(entry.toushirouDirection,actor,input,opts),s=direction??tickToushirouUpU(entry.toushirouUpU,actor,input,opts)??tickToushirouDownU(entry.toushirouDownU,actor,input,opts)??tickToushirouU(entry.toushirouU,actor,input,opts);
 if(!s)return;
 if(isToushirouUpU(entry.toushirouUpU,s)&&s.phase==="fall"){
  const move=resumeJumpFromAction(createJumpPreviewState(createStockWalk(id,s)),s,c.tick,{fromFrame:s.fromFrame,jumpTimes:s.jumpTimes,event:"toushirou-up-u-end",deferLanding:true});
  return {...a,...s,...move.actor,actionLabel:move.actor.pose==="jump"?"落":"站立",active:"move",move,candidateJ:null,grounded:!s.inAir,cachedBodyFrame:null};
 }
 if(s.pose==="idle")return clear({...a,...s,...(!direction?{steelBody:false,isCross:false,vec2X:0,damping2X:0}:{})});
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 return {...a,...clearToushirouDefense(a),...s,active:"candidate-j",candidateJ:s,qi:Math.min(300,a.qi+s.qiDelta),cachedBodyFrame:c.animation?s.frame:null,
   ...(isToushirouUpU(entry.toushirouUpU,s)?{grounded:!s.inAir,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0}:{}),
   ...(isToushirouU(entry.toushirouU,s)?{hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0}:{})};
}
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:isToushirouUpU(entry.toushirouUpU,a.candidateJ)?entry.toushirouUpU:isToushirouDownU(entry.toushirouDownU,a.candidateJ)?entry.toushirouDownU:isToushirouU(entry.toushirouU,a.candidateJ)?entry.toushirouU:isToushirouDirection(entry.toushirouDirection,a.candidateJ)?entry.toushirouDirection:entry.toushirouChain;
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==="p2"
 ?{chainPack:entry.toushirouChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const airHurts=new WeakSet();
function airHurtTarget(entry,a){
 if(!isOriginalToushirouAir(entry.toushirouAir)||a?.id!==id||a.actorSymbol!=null&&a.actorSymbol!==symbol||a.slot!=="p2")return false;
 return a.active==="move"&&!!a.move?.jumpState&&(a.inAir||a.move.jumpState.phase==="landing")||
  a.active==="dash"&&a.airDash&&isToushirouAirDashReceipt(a.toushirouDash)&&a.toushirouDash.frame===a.frame&&a.toushirouDash.phase==="brake";
}
const groundDashHurtTarget=a=>a?.id===id&&a.actorSymbol===symbol&&a.slot==="p2"&&a.active==="dash"&&!a.airDash&&a.grounded&&!a.inAir&&isToushirouGroundDashReceipt(a.toushirouDash)&&a.toushirouDash.frame===a.frame&&a.toushirouDash.phase==="brake";
function airHurtState(entry,a,hit){
 const stopped=hit?.kind==="hit"&&groundDashHurtTarget(a)?interruptToushirouGroundDash(a):null;if(stopped)return {toushirouDash:stopped,airDash:false,isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true};
 if(!isOriginalToushirouAir(entry.toushirouAir)||a?.id!==id||a.actorSymbol!=null&&a.actorSymbol!==symbol||a.slot!=="p2")return;
 const owned=airHurts.has(a.toushirouAirHurt),clear={toushirouAirHurt:null,toushirouAir:null};
 if(!a.inAir||hit?.kind!=="hit"||hit.attacker!=="p1"||hit.target!=="p2"||hit.hitVO!==readStockFirstJHitVO("ichigo")||hit.hpAfter<=0)return owned||a.active==="toushirou-air"?clear:undefined;
 const before=owned?a.toushirouAirHurt:a.toushirouAir??(isToushirouUpU(entry.toushirouUpU,a.candidateJ)?a.candidateJ:a.move?.jumpState);
 if(!before)return;
 const state=Object.freeze({from:a.active,jumpTimes:before.jumpTimes,airHitTimes:before.airHitTimes??1});airHurts.add(state);
 return {actorSymbol:symbol,toushirouAirHurt:state,toushirouAir:null,toushirouDash:interruptToushirouAirDash(a),airDash:false,grounded:false,
  canBeHit:false,isAllowBeHit:false,isApplyG:true,gravityEnabled:true,isCross:false,isDashing:false,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
function stepAirVictim(entry,a,c){
 if(!isOriginalToushirouAir(entry.toushirouAir)||a.slot!=="p2"||a.active!=="candidate-hurt"||!airHurts.has(a.toushirouAirHurt))return;
 const src=a.toushirouAirHurt,phys=stepStockJumpPhysics(createStockJump(id,a),{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 const age=a.hurtAge+Number(c.animation),gap=Math.max(0,4-age),frame=hurtFrame+Math.min(7,age);
 const actor={...a,...phys,hurtAge:age,frame,grounded:!phys.inAir,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
 if(age<=a.hurtHold)return actor;
 const walking=createStockWalk(id,actor),start=createJumpPreviewState(walking),resumed={...actor,toushirouAirHurt:null,toushirouAirHurtResume:true,canBeHit:false,isAllowBeHit:false,hitGap:0,justDefenseFrames:6};
 if(!phys.inAir)return {...resumed,...walking,move:start,active:"move",actionState:0,actionLabel:"站立",cachedBodyFrame:1,idleFrame:3,grounded:true};
 const move=resumeJumpFromAction(start,{...phys,airHitTimes:src.airHitTimes},c.tick,{fromFrame:frame,jumpTimes:src.jumpTimes,event:"toushirou-air-hurt-end"});
 return {...resumed,...move.actor,move,active:"move",actionLabel:"落",cachedBodyFrame:null,grounded:false};
}
function prepareHurtResume(e,a,c){return a.toushirouAirHurtResume&&c.animation?{...a,toushirouAirHurtResume:false,canBeHit:true,isAllowBeHit:true}:a;}
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
// Snapshot the signed root through release of the direction button and hitstop.
const bishaArt=(entry,s)=>s?.superCast||s?.down?entry.toushirouSuperBisha:s?.up?entry.toushirouUpperBisha:entry.toushirouBisha;
function neutralCast(entry,a,input,c,x,clear){
 if(c.mode!==40||a.slot!=="p2")return;
 const prior=a.active==="toushirou-bisha"?a.toushirouBisha:null,pack=bishaArt(entry,prior??input);
 if(prior&&!isToushirouBisha(pack,prior))return;
 const s=prior?stepToushirouBisha(pack,prior,{animation:c.animation,x,speedPlus:c.speedPlus}):
  enterToushirouBisha(pack,{...a,actorSymbol:a.actorSymbol??symbol},input,{enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus});
 if(!s)return;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const cancelled=!prior?cancelToushirouGroundDash(a):null;
 const actor={...a,...(!prior?clearToushirouDefense(a):{}),...s,...(cancelled?{toushirouDash:cancelled,isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true}:{}),actorSymbol:symbol,active:"toushirou-bisha",toushirouBisha:s,candidateJ:null,qi:prior?a.qi:s.qi,
  hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,cachedBodyFrame:s.bodyWarm?s.frame:null};
 return s.pose==="idle"?clear({...actor,toushirouBisha:null}):actor;
}
function neutralCasterOnly(entry,battle,animation){
 const a=battle.p2,s=a.toushirouBisha,p=bishaArt(entry,s);
 if(a.active!=="toushirou-bisha"||!s?.casterOnly||!isToushirouBisha(p,s))return null;
 const n=stepToushirouBisha(p,s,{animation,worldRan:false});
 return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:Object.freeze([]),
  p2:{...a,...n,qi:a.qi,toushirouBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
}
function contact(entry,a,b,mode,bodyOf){
 if(!enabled(entry,mode)||!a.alive||!b.alive||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return;
 if(a.id===id&&a.actorSymbol===symbol&&a.slot==="p2"&&a.active==="toushirou-bisha"&&b.id==="ichigo"&&b.slot==="p1")
  return sampleToushirouBisha(bishaArt(entry,a.toushirouBisha),a.toushirouBisha,a,bodyOf(b),{animation:true});
 if(a.id===id&&a.actorSymbol===symbol&&a.slot==="p2"&&a.active==="toushirou-air"&&b.id==="ichigo"&&b.slot==="p1")
  return sampleToushirouAirContact(entry.toushirouAir,a.toushirouAir,a,bodyOf(b));
 if(a.id===id&&a.actorSymbol===symbol&&a.slot==="p2"&&a.active==="candidate-j"&&b.id==="ichigo"&&b.slot==="p1"){
  const pack=chainArt(entry,a),hitVO=readToushirouUpUHitVO(pack,a.candidateJ)??readToushirouDownUHitVO(pack,a.candidateJ)??readToushirouUHitVO(pack,a.candidateJ)??readToushirouDirectionHitVO(pack,a.candidateJ)??(a.actionLabel==="砍1"?readToushirouFirstJHitVO:readToushirouJ23HitVO)(pack,a.candidateJ);
  const mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b),rect=mark&&target&&stockSecondJIntersection(box(mark),box(target));
  return hitVO&&rect?{hitVO,rect}:null;
 }
 if(a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&b.id===id&&b.slot==="p2"&&(["candidate-j","candidate-hurt","toushirou-air","toushirou-throw","toushirou-bisha"].includes(b.active)||airHurtTarget(entry,b)||groundDashHurtTarget(b))){
  const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=bodyOf(b);
  const rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),box(target));
  return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,steel:isToushirouU(entry.toushirouU,b.candidateJ)&&b.steelBody===true&&!b.energyOverLoad}:null;
 }
}
// The original HitVO.owner is the fighter (not the detached child's X);
// the generic guard therefore retains the owner rear-hit test. Re-sample
// the signed #471 or actor against the real warm #642 guard rectangle.
export const isToushirouIchigoGuardEntry=e=>e?.id===id&&isOriginalChadGuard(e.toushirouIchigoGuard)&&
 isVerifiedOriginalStockIchigoGuard(e.ichigoGuard)&&e.ichigoGuard===e.toushirouIchigoGuard.actor&&
 isOriginalStockHeavySlashGuard(e.toushirouHeavySlashGuard)&&isToushirouDefenseEntry(e);
export function isOwnedToushirouIchigoGuardSample(e,s,a,b){
 if(!isToushirouIchigoGuardEntry(e)||a?.alive!==true||a.id!==id||a.actorSymbol!==symbol||a.slot!=="p2"||
   b?.slot!=="p1"||b.id!=="ichigo"||b.actorSymbol!==642||b.guardProfile!==ICHIGO_GUARD_PROFILE||!s?.rect||s.hitVO?.hitType===11)return false;
 const rect=stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b);
 if(!rect)return false;
 const body={x:rect.left,y:rect.top,width:rect.right-rect.left,height:rect.bottom-rect.top};
 let actual;
 if(s.detachedSymbol===471){
  actual=(a.toushirouSuperAttackers??[]).map(q=>sampleToushirouSuperAttacker(e.toushirouSuperBisha,q,b,body,{animation:true})).find(v=>v?.hitVO===s.hitVO);
 }else if(s.detachedSymbol===101){
  actual=(a.toushirouAirShots??[]).map(q=>sampleToushirouShot(e.toushirouAir,q,b,body,{animation:true})).find(v=>v?.hitVO===s.hitVO);
 }else if(!s.detachedSymbol)actual=contact(e,a,b,40,()=>body);
 return !!actual&&actual.hitVO===s.hitVO&&["x","y","width","height"].every(k=>Math.abs(actual.rect[k]-s.rect[k])<1e-8);
}
function pollThrow(entry,a,b,input,c,body,x,clear){
 if(c.mode!==40||a.slot!=="p2")return {actor:a};
 const {actor,next:s}=pollToushirouThrow(entry,a,b,input,c,body,x);
 if(!s)return {actor};
 if(s.phase==="idle")return {actor,next:clear({...actor,...s,toushirouThrow:null})};
 return {actor,next:{...actor,...s,active:"toushirou-throw",candidateJ:null,toushirouThrow:s,
  qi:Math.min(300,a.qi+s.qiDelta),cachedBodyFrame:s.bodyWarm?s.frame:null}};
}
// Only a sampled Type11 collision can authorize the stopped F777 body.
const throwSamples=new WeakMap(),holds=new WeakMap();
function throwContact(entry,a,b,c,body){
 if(c.mode!==40||a.active!=="toushirou-throw")return;
 const h=sampleToushirouThrow(entry,a,b,body(b),c);
 if(h)throwSamples.set(a.toushirouThrow,h.hitVO);
 return h;
}
function ichigoCatchStopped(entry,a){
 return isOriginalToushirouThrows(entry.toushirouThrows)&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="hurt"&&
  a.frame===777&&a.toushirouThrowHold!=null&&holds.get(a.toushirouCatchToken)===entry.toushirouThrows;
}
function stepThrowVictim(entry,a,c){
 if(c.mode!==40||a.slot!=="p1"||a.id!=="ichigo"||!isOriginalToushirouThrows(entry.toushirouThrows))return {actor:a};
 if(a.toushirouThrowHold!=null){
  const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"toushirouThrowHold",resumeKey:"toushirouThrowResume"});
  if(n.active!=="hurt")return {actor:a,next:{...n,toushirouCatchToken:null}};
  return {actor:a,next:c.animation&&ichigoCatchStopped(entry,a)?{...n,frame:777,cachedBodyFrame:777}:n};
 }
 return {actor:a.toushirouThrowResume&&c.animation?{...a,toushirouThrowResume:false,canBeHit:true,isAllowBeHit:true}:a};
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!==id||owner.actorSymbol!==symbol||owner.slot!=="p2"||victim.id!=="ichigo"||victim.slot!=="p1"||hit.kind!=="hit")return;
 if(owner.active==="toushirou-bisha"&&hit.hitVO===readToushirouBishaHit(bishaArt(entry,owner.toushirouBisha),owner.toushirouBisha)){
  const n=hit.hitVO.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false};
  return {...n,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
 }
 if(owner.active==="toushirou-throw"&&!hit.detachedSymbol){
  const s=owner.toushirouThrow,vo=hit.hitVO;
  if(!isToushirouThrow(entry.toushirouThrows,s)||owner.frame!==s.frame||throwSamples.get(s)!==vo)return;
  const target={...victim,toushirouThrowHold:null,toushirouThrowResume:false,toushirouCatchToken:null,xzAirHurt:false},qi=Math.min(300,victim.qi+vo.power*.08);
  if(vo.hurtType===1)return {...beginNarutoZhao3Victim(target,hit),qi};
  if(vo.hitType===11)holds.set(target.toushirouCatchToken=Object.freeze({}),entry.toushirouThrows);
  const n=beginStockAssistOrdinaryVictim(target,hit,{active:"hurt",hold:Math.max(4,Math.round(vo.hurtTime*.03)+3),holdKey:"toushirouThrowHold"});
  return {...n,currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
 }
 if(hit.detachedSymbol===471&&["cbs1","cbs"].includes(hit.id)&&isOriginalToushirouSuperBisha(entry.toushirouSuperBisha)){
  const n=hit.hitVO.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false};
  return {...n,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
 }
 const detached=hit.detachedSymbol===101&&["tz","tz1","tz2"].includes(hit.id)&&[116,118,120].includes(hit.sourceFrame)&&isOriginalToushirouAir(entry.toushirouAir);
 if(detached){
  return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
 }
 if(owner.active==="toushirou-air"){
  if(victim.inAir&&hit.hpAfter>0&&hit.hitVO===readToushirouAirHitVO(entry.toushirouAir,owner.toushirouAir))
   return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
  return;
 }
 if(owner.active!=="candidate-j")return;
 if((hit.hitVO===readToushirouDirectionHitVO(entry.toushirouDirection,owner.candidateJ)||hit.hitVO===readToushirouUHitVO(entry.toushirouU,owner.candidateJ))&&hit.hitVO.hurtType===1){
  const n=beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit);
  return {...n,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
 }
 if(hit.hpAfter<=0||!(hit.id==="k3"&&hit.hitVO===readToushirouJ23HitVO(entry.toushirouChain,owner.candidateJ)||hit.id==="zh3"&&hit.hitVO===readToushirouUpUHitVO(entry.toushirouUpU,owner.candidateJ)))return;
 // Original k3 hurtType0 is ordinary airborne recoil, not a fly/down state.
 return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
}
function stepVictim(entry,a,c){
 if(!enabled(entry,c.mode))return;
 if(a.id===id&&a.slot==="p2")return stepAirVictim(entry,a,c);
 if(a.id!=="ichigo"||a.slot!=="p1")return;
 if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
 const resumed=releaseNarutoZhao3HurtResume(a,c.animation);if(resumed!==a)return resumed;
 if(a.xzAirHurt){
  const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};
 }
}
function advanceShots(entry,old,next,c,target){
 const pack=entry.toushirouAir;
 if(c.mode!==40||old.slot!=="p2"||!isOriginalToushirouAir(pack))return next;
 const spawn=fireToushirouShot(pack,next.toushirouAir,{...next,actorSymbol:symbol},c.tick);
 const superArt=entry.toushirouSuperBisha;
 const supers=(old.toushirouSuperAttackers??[]).map(q=>stepToushirouSuperAttacker(superArt,q,c)).filter(Boolean);
 const birth=fireToushirouSuperAttacker(superArt,next.toushirouBisha,{...next,actorSymbol:symbol},target);
 if(birth){const q=stepToushirouSuperAttacker(superArt,birth,c);if(q)supers.push(q);}
 return {...next,toushirouAirShots:advanceToushirouShots(pack,old.toushirouAirShots??[],spawn,c),toushirouSuperAttackers:Object.freeze(supers)};
}
function draw(entry,ctx,a,x,y){
 if(isToushirouDefenseEntry(entry)&&isToushirouGuard(a))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="toushirou-bisha"){const p=bishaArt(entry,a.toushirouBisha);return isToushirouBisha(p,a.toushirouBisha)?p.draw(ctx,a.frame,x,y,a.facing):false;}
 if(a.active==="toushirou-throw")return isToushirouThrow(entry.toushirouThrows,a.toushirouThrow)&&entry.toushirouThrows.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="dash"&&(isToushirouAirDashReceipt(a.toushirouDash)||isToushirouGroundDashReceipt(a.toushirouDash)))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(a.active==="toushirou-air")return isToushirouAirClock(entry.toushirouAir,a.toushirouAir)&&entry.toushirouAir.draw(ctx,a.frame,x,y,a.facing);
}
function body(entry,a){
 if(isToushirouDefenseEntry(entry)&&isToushirouGuard(a))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="toushirou-bisha"){const p=bishaArt(entry,a.toushirouBisha);return isToushirouBisha(p,a.toushirouBisha)?p.bodyArea(a.frame,a.x,a.y,a.facing):null;}
 if(a.active==="toushirou-throw")return isToushirouThrow(entry.toushirouThrows,a.toushirouThrow)?entry.toushirouThrows.bodyArea(a.frame,a.x,a.y,a.facing):null;
 if(a.active==="dash"&&(isToushirouAirDashReceipt(a.toushirouDash)||isToushirouGroundDashReceipt(a.toushirouDash)))return entry.dash.body(a);
 if(a.active==="toushirou-air")return isToushirouAirClock(entry.toushirouAir,a.toushirouAir)?entry.toushirouAir.bodyArea(a.frame,a.x,a.y,a.facing):null;
}
function projectileContact(entry,owner,victim,world,bodyOf){
 const pack=entry.toushirouAir;
 if(world.mode!==40||!world.animation||!isOriginalToushirouAir(pack))return;
 for(const q of owner.toushirouSuperAttackers??[]){
  const hit=sampleToushirouSuperAttacker(entry.toushirouSuperBisha,q,victim,bodyOf(victim),world);
  if(hit)return {state:{},hit,facing:q.facing,symbol,gain:Math.min(300-owner.qi,hit.ownerQiGain)};
 }
 const shots=[...(owner.toushirouAirShots??[])];
 for(const [i,q] of shots.entries()){
  const hit=sampleToushirouShot(pack,q,victim,bodyOf(victim),world),n=hit&&hitToushirouShot(pack,q,hit);
  if(n){shots[i]=n;return {state:{toushirouAirShots:Object.freeze(shots)},hit,facing:q.facing,symbol,gain:hit.ownerQiGain};}
 }
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),frames=entry.toushirouChain?[172,194,195]:[];
 const buffers={152:entry.firstJ.sound(152),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt"),...Object.fromEntries(frames.map(f=>[f,entry.toushirouChain.sound(f)]))};
 if(entry.toushirouDirection)for(const f of [219,220,250,255,283,288]){
  frames.push(f);buffers[f]=entry.toushirouDirection.sound(f);
 }
 if(entry.toushirouU)for(const f of [317,320]){frames.push(f);buffers[f]=entry.toushirouU.sound(f);}
 if(entry.toushirouDownU)for(const f of [376,395]){frames.push(f);buffers[f]=entry.toushirouDownU.sound(f);}
 if(entry.toushirouUpU)for(const f of [436,437]){frames.push(f);buffers[f]=entry.toushirouUpU.sound(f);}
 if(entry.toushirouAir)for(const f of [89,104,106]){frames.push(f);buffers[f]=entry.toushirouAir.sound(f);}
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===152||frames.includes(f)?[f]:[],
  action:a=>isToushirouAirClock(entry.toushirouAir,a.toushirouAir)&&a.toushirouAir.soundFrame!=null?[a.toushirouAir.soundFrame]:[],
  move:a=>a.pose==="walk"&&[13,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
}
function keepEnergy(entry,a){
 if(!isOriginalToushirouDirection(entry.toushirouDirection))return {};
 return {energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true};
}
const landingAttack=(e,a)=>isOriginalToushirouAir(e.toushirouAir)&&a.id===id&&a.slot==="p2"&&hasJumpLandingAttack(a.move);
const dashCross=(e,a)=>a.active==="dash"&&(isToushirouAirDashReceipt(a.toushirouDash)||isToushirouGroundDashReceipt(a.toushirouDash))&&a.toushirouDash.frame===a.frame;
const ownsEnergyTick=(a,n)=>(isToushirouAirDashReceipt(n.toushirouDash)||isToushirouGroundDashReceipt(n.toushirouDash))&&n.toushirouDash!==a.toushirouDash&&!["cancel","hurt"].includes(n.toushirouDash.phase);
const movementOptions=(e,a,c)=>c.mode===40&&a.slot==="p2"&&isOriginalToushirouAir(e.toushirouAir)?{roleAirJump:true}:undefined;
// The stock walk actor may not carry a symbol yet. Only the signed normal
// seat can record a grounded k1 receipt or spend it on renderHurtBreak.
const burstOwner=(e,a)=>isToushirouDefenseEntry(e)&&a.id===id&&a.slot==="p2"&&
 (a.actorSymbol??symbol)===symbol&&!a.toushirouForm;
export const ground=Object.freeze({burstOwner,stepDefense,guardSample:(e,a,b,w)=>w.mode===40&&a.id==="ichigo"&&isToushirouGuard(b)?toushirouDefense.sample(e,a,b):undefined,guardResolve:(e,h,a,b)=>isToushirouGuard(b)?toushirouDefense.resolve(e,h,a,b):null,clearDefense:clearToushirouDefense,breakDefenseFreeze:h=>h?.kind==="break"&&(h.id==="k1"&&h.target==="p2"&&h.effectType===1||h.attacker==="p2"&&h.target==="p1"&&h.effectType!=null),ownsDefenseEnergy:(old,next)=>next.active==="toushirou-guard"||old.active==="toushirou-guard"&&next.active==="move"&&next.pose==="idle",neutralCast,neutralCasterOnly,pollThrow,throwContact,stepThrowVictim,ichigoCatchStopped,directions,keepEnergy,stepGround,chainArt,chainOptions,contact,victimHurt,stepVictim,airHurtState,prepareHurtResume,audio,advanceShots,draw,body,projectileContact,landingAttack,dashCross,ownsEnergyTick,movementOptions,hasDetachedContacts:(e,a,w)=>w.mode===40&&w.animation&&((a.toushirouAirShots??[]).some(q=>q.phase==="flight"&&isToushirouShot(e.toushirouAir,q))||(a.toushirouSuperAttackers??[]).some(q=>isToushirouSuperAttacker(e.toushirouSuperBisha,q))),ichigoAirBody:e=>isOriginalToushirouAir(e.toushirouAir)});
// Reuse the shared effect clock and the source Type6/ordinary voice packs.
// k1/k2 Type1 still belongs to the existing shared first-J renderer.
export function createToushirouChainMedia(entry,{getSfxGain,rng=Math.random,slash,magicAudio}={}){
 if(!enabled(entry,40)||!isOriginalTentenType6(entry.toushirouType6)||!isOriginalIchigoHurtVoice(entry.toushirouHurtVoice))return null;
 const catchFx=entry.toushirouCatch,heavy3=entry.toushirouHeavy3;
 if(!isOriginalNarutoThrow1Contact(catchFx)||!isOriginalStockHeavyContact(heavy3))return null;
 const heavy=entry.toushirouType6,voices=entry.toushirouHurtVoice;
 const launch=entry.toushirouLaunch,ice=entry.toushirouIce;
 if(!directions(entry,40)||!isOriginalLaunchImpactMedia(launch)||!isOriginalIceImpact(ice))return null;
 const {impact,floor,steel}=launch,magic=entry.toushirouMagic;
 if(!isOriginalToushirouU(entry.toushirouU)||!isOriginalToushirouDownU(entry.toushirouDownU)||!isOriginalToushirouUpU(entry.toushirouUpU)||!isOriginalToushirouAir(entry.toushirouAir)||!magic||!magicAudio||!isVerifiedOriginalFirstJFx(slash))return null;
 const track=createStockHitEffectTrack(e=>e.guardType===6?heavyGuard.read(e.age):e.guardType&&e.guardType!==1?opponentGuard.frame(e.guardType,e.age):e.source===507?heavy.readImpact(e.age):e.source===679?impact.read(e.age):
  e.source===397?catchFx.read(e.age):
  e.source===651?(heavy3.frames[Math.max(0,e.age-1)]?{image:heavy3.image,cell:heavy3.frames[Math.max(0,e.age-1)]}:null):
  e.source===690?(magic.frames[Math.max(0,e.age-1)]?{image:magic.image,cell:magic.frames[Math.max(0,e.age-1)]}:null):
  e.source===603?guardFx.read(e.age):
  e.source===519?(slash.frames[Math.max(0,e.age-1)]?{image:slash.atlas,cell:slash.frames[Math.max(0,e.age-1)]}:null):
  e.source===765?(e.age<10?ice.effect(765,Math.max(0,e.age-1)):null):floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age),
  {spliceOnExpiry:true,stackShine:true});
 const guardFx=entry.toushirouGuardFx,opponentGuard=entry.toushirouIchigoGuard,heavyGuard=entry.toushirouHeavySlashGuard;
 const bisha=entry.toushirouBisha,upper=entry.toushirouUpperBisha,superArt=entry.toushirouSuperBisha,superFlash=entry.toushirouSuperFlash;
 const neutralFace=createStockBishaCutInPainter(entry.toushirouCutIn,bisha),upperFace=createStockBishaCutInPainter(entry.toushirouCutIn,upper),superFace=createStockBishaCutInPainter(entry.toushirouCutIn,superArt);
 const b8=getOriginalKonAudioBuffers(entry.toushirouBishaAudio)?.[8],fx=entry.toushirouBishaFx;
 if(!isToushirouIchigoGuardEntry(entry)||!neutralFace||!upperFace||!superFace||!isOriginalStockSuperBishaFlash(superFlash)||!b8||!isVerifiedOriginalKonEffects(fx))return null;
 let cut=null,cutIn=null,burst=null,lastFrame=null,transformBurst=null,transformHidden=false;
 const transformAudio=entry.toushirouWankai?createLocalRoundAudio({
   1150:entry.toushirouWankai.sound(1150),1179:entry.toushirouWankai.sound(1179),
   1122:entry.toushirouWanjie.movement.sound(1122),1123:entry.toushirouWanjie.movement.sound(1123),1166:entry.toushirouWanjie.movement.sound(1166),8004:superFlash.audio},[1150,1179,1122,1123,1166,8004],{getSfxGain}):null;
 const sound=createLocalRoundAudio({8:b8,8004:superFlash.audio,665:superArt.sound(665),703:superArt.sound(703),705:superArt.sound(705),597:upper.sound(597),601:upper.sound(601),536:bisha.sound(536),5361:bisha.sound(5361),25:catchFx.audio,9:heavy3.audio[9],29:heavy.voice,...voices.audio,6:impact.audio,13:ice.cue,4:magicAudio,31:steel.audio,16:floor.audio[16],22:floor.audio[22]},
  [8,8004,665,703,705,536,5361,597,601,25,9,29,...voices.order,6,13,4,31,16,22],{getSfxGain});
 const voice={isPlaying:sound.isPlaying,play(n){sound.play(n);track.cue(n===8004?4:n);}};
 const guardAudio=createLocalRoundAudio({2:guardFx.audio,...opponentGuard.audio,28:heavyGuard.audio},[2,14,26,28],{getSfxGain});
 const dashClip=entry.toushirouAirDashClip;if(!isOriginalAirDashClip(dashClip))return null;
 const dashSound=createLocalRoundAudio({18:entry.dash.audio},[18],{getSfxGain}),dashShadow=createStockGroundDashShadow({candidatePack:entry.dash,acceptReceipt:r=>isToushirouAirDashReceipt(r)||isToushirouGroundDashReceipt(r)});
 let dashEffects=[],lastDash=null,airDashLaunches=0,groundDashLaunches=0;
 const quality=stockQualityProfile(loadStockQuality()),tints=new WeakMap();
 let flashes=[],attached=null;
 let shadows=[],shadowCounter=0,shadowCaptures=0;
 function advanceShadow(animation,a){
  if(!animation)return;
  const isUp=isToushirouUpU(entry.toushirouUpU,a?.candidateJ);
  const live=a?.active==="candidate-j"&&(isUp||isToushirouU(entry.toushirouU,a.candidateJ))&&a.candidateJ.shadow;
  if(live){
   if(shadowCounter++>1){
    shadowCounter=0;shadowCaptures++;
    shadows.push({frame:a.frame,x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8,up:isUp});
   }
  }else if(!shadows.length)shadowCounter=0;
  for(let i=0;i<shadows.length;i++){
   shadows[i].alpha-=.1;if(shadows[i].alpha<=0)shadows.splice(i,1);
  }
 }
 function drawShadows(ctx){
  for(const cel of dashShadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=cel.alpha;entry.dash.draw(ctx,cel,true);}finally{ctx.restore();}}
  for(let i=shadows.length-1;i>=0;i--){const s=shadows[i];ctx.save();try{ctx.globalAlpha*=s.alpha;(s.up?entry.toushirouUpU:entry.toushirouU).draw(ctx,s.frame,s.x,s.y,s.facing,0,true);}finally{ctx.restore();}}
 }
 function flash(color,alpha=20){flashes.push({color,alpha});}
 function tintedImage(actor,image){
  if(actor.id!=="ichigo"||actor.slot!=="p1"||!attached||attached.finished)return image;
  if(!tints.has(image)){
   const copy=new OffscreenCanvas(image.width,image.height),c=copy.getContext("2d");
   c.drawImage(image,0,0);
   const pixels=c.getImageData(0,0,image.width,image.height);
   for(let i=2;i<pixels.data.length;i+=4)pixels.data[i]=255;
   c.putImageData(pixels,0,0);tints.set(image,copy);
  }
  return tints.get(image);
 }
 return Object.freeze({unlock(){sound.unlock();dashSound.unlock();guardAudio.unlock();transformAudio?.unlock();},hidden:()=>!!cut||transformHidden,drawBack:ctx=>cut&&cutIn.draw(ctx,cut),
 step(animation,contacts,{p1,p2,camera},worldRan,previous){
  dashShadow.advance(animation,previous?.p2);if(animation)dashEffects=dashEffects.filter(e=>{++e.age;return e.airborne?dashClip.read(e.age):entry.dash.dust(e.age);});
  const d=p2.toushirouDash;if(worldRan&&d!==lastDash&&(isToushirouAirDashReceipt(d)||isToushirouGroundDashReceipt(d))){lastDash=d;dashShadow.consume(d);for(const e of d.events)if(e.type==="dash-launch"){dashEffects.push({...e,age:0});dashSound.play(18);if(e.airborne)airDashLaunches++;else groundDashLaunches++;}}
  track.advance(animation);advanceShadow(animation,previous?.p2);
  const loss=stockShineLoss(quality,animation);
  if(loss)flashes=flashes.map(f=>({...f,alpha:f.alpha-loss})).filter(f=>f.alpha>5);
  if(attached){
   if(!attached.finished&&[0,23,24].includes(p1.actionState)){attached.finished=true;attached.next=6;}
   if(!attached.finished){attached.x=p1.x;attached.y=p1.y;}
   if(animation){
    if(!attached.finished&&attached.next===5)attached.next=1;
    if(attached.next>=24)attached=null;else attached.display=attached.next++;
   }
  }
  if(cut)cut=advanceStockBishaCutIn(cut);
  if(burst&&animation){++burst.age;if(burst.superCast?!superFlash.sample(burst.age):burst.age>=16)burst=null;}
  const cast=p2.toushirouBisha;
  if(p2.active!=="toushirou-bisha"||!isToushirouBisha(bishaArt(entry,cast),cast)){cut=burst=lastFrame=null;}
  else if(lastFrame!==cast.frame){
   lastFrame=cast.frame;
   if(cast.cutInStart){cutIn=cast.superCast?superFace:cast.up?upperFace:neutralFace;cut=startStockBishaCutIn(p2.x,p1.x,cast.superCast?previous.camera.zoom:camera.zoom);burst={age:0,x:p2.x,y:p2.y-50,superCast:cast.superCast};voice.play(cast.superCast?8004:8);}
   if(cast.cutInEnd)cut=null;
   if(cast.soundFrame!=null){voice.play(cast.soundFrame);if(cast.soundFrame===536)voice.play(5361);}
   if(cast.shine!=null)flash(cast.shine);
  }
  const trans=p2.toushirouTransform;
  if(transformBurst&&animation&&!superFlash.sample(++transformBurst.age))transformBurst=null;
  if(trans&&(isToushirouWankaiClock(entry.toushirouWankai,trans)||isToushirouWankaiIntro(entry.toushirouWanjie?.movement,trans))){
   transformHidden=trans.casterOnly;
   if(trans!==previous?.p2.toushirouTransform&&trans.event){
    const e=trans.event;
    if(e.type==="start-wankai"){transformBurst={age:0,x:p2.x,y:p2.y-50};transformAudio.play(8004);}
    if(e.type==="sound"||e.type==="sound-shake")transformAudio.play(trans.frame);
    if(e.type==="sound-shake")track.startShake(Math.max(e.x,e.y)*2,0);
    if(e.type==="shine-end-shake")flash(e.color);
   }
  }else transformHidden=false;
  if(worldRan)for(const q of p2.toushirouSuperAttackers??[])if(q.shine&&!(previous?.p2.toushirouSuperAttackers??[]).some(old=>old.frame===q.frame&&old.x===q.x&&old.y===q.y))flash(0xffffff);
  if(worldRan&&p2.candidateJ?.shine!=null)flash(p2.candidateJ.shine);
  if(worldRan&&p2.toushirouAir?.shine!=null)flash(p2.toushirouAir.shine);
  if(worldRan)for(const q of p2.toushirouAirShots??[])if(q.floorEvent!=null&&!(previous?.p2.toushirouAirShots??[]).includes(q))track.startShake(1,200);
  if(worldRan)for(const q of p2.candidateJ?.shines??[])flash(q.color,q.alpha);
  for(const c of contacts){
   if(c.attacker==="p2"&&c.target==="p1"&&["block","break"].includes(c.kind)){
    const type=c.effectType,src={1:603,2:571,3:554,4:678,5:663,6:602}[type],cue={1:2,2:14,3:26,4:14,5:26,6:28}[type];
    if(src){track.mark({source:src,guardType:type,...c.hitCenter,age:0,facing:c.facing,add:true});guardAudio.play(cue);track.cue(cue);}
    if([3,5,6].includes(type)){track.flash(type===3?.1:.15);track.startShake(6,400);}
    if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,facing:p1.facing,add:true});track.startShakeX(6,400);voice.play(6);}
    continue;
   }
   if(c.target==="p2"&&c.id==="k1"&&["block","break"].includes(c.kind)&&c.effectType===1){
    track.mark({source:603,...c.hitCenter,age:0,facing:c.facing,add:true});guardAudio.play(2);track.cue(2);
    if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,facing:p2.facing,add:true});track.startShakeX(6,400);voice.play(6);}
    continue;
   }
   if(c.target==="p2"&&c.attacker==="p1"&&c.kind==="steel"&&c.id==="k1"){
    track.mark({source:519,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});voice.play(31);track.flash();continue;
   }
   if(c.attacker!=="p2"||c.target!=="p1"||c.kind!=="hit")continue;
   if(["sh1","sh2"].includes(c.id)&&c.hitType===11){
    track.mark({source:397,...c.hitCenter,age:0});voice.play(25);
   }else if(c.id==="sh12"&&c.hitType===3){
    track.mark({source:651,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});voice.play(9);track.flash();track.startShake(6,400);
    playCandidateGroundHurtVoice(c,voice,voices.order,rng,"p1");
   }else if(["k3","sh22","sbs1"].includes(c.id)&&c.hitType===6){
    track.mark({source:507,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});voice.play(29);track.flash();track.startShake(6,400);
    playCandidateGroundHurtVoice(c,voice,voices.order,rng,"p1");
   }else if((c.energyBurst||["kj1","bs2","cbs"].includes(c.id))&&c.hitType===5){
    track.mark({source:679,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});voice.play(6);track.flash();track.startShake(6,400);
   }else if(["zh1","zh12","zh3","bs","cbs1"].includes(c.id)&&c.hitType===4){
    track.mark({source:690,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});voice.play(4);
   }else if(["kj2","zh2","tz","tz1","tz2"].includes(c.id)&&c.hitType===8){
    track.mark({source:765,...c.hitCenter,age:0,rotation:0,add:true});voice.play(13);flash(10741237);track.startShake(6,400);
    attached={display:0,next:0,finished:false,x:p1.x,y:p1.y};
    if(c.id==="zh2")playCandidateGroundHurtVoice(c,voice,voices.order,rng,"p1");
   }
  }
  if(worldRan)for(const e of p1.zhao3Events??[]){
   if(e.type==="victim-voice"&&!sound.isPlaying(2))voice.play(2);
   if(e.type==="normal-floor"||e.type==="low-floor"){
    track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);voice.play(e.soundId);
   }
  }
 },drawShadows,tintedImage,drawProjectiles(ctx,a){for(const q of a.toushirouAirShots??[])if(isToushirouShot(entry.toushirouAir,q))entry.toushirouAir.drawShot(ctx,q.sourceFrame,q.frame,q.x,q.y,q.facing);for(const q of a.toushirouSuperAttackers??[])if(isToushirouSuperAttacker(superArt,q))superArt.drawAttacker(ctx,q.frame,q.x,q.y,q.facing);},drawReaction(ctx,a){
  if(a.slot==="p1"&&a.id==="ichigo"&&a.active==="guard"){const cell=findOriginalStockIchigoGuardCell(entry.ichigoGuard,a.frame);if(!cell)return false;
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(entry.ichigoGuard.image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.sw,cell.sh);}finally{ctx.restore();}return true;
  }return drawFirstFormLaunch(ctx,a,launch,tintedImage);
 },
 draw(ctx){
  if(burst){
   const r=burst.superCast?superFlash.sample(burst.age):readOriginalKonEffectFrame(fx,"flash",burst.age),c=r?.cell;
   if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,burst.x+c.x,burst.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}
  }
  if(transformBurst){const r=superFlash.sample(transformBurst.age),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,transformBurst.x+c.x,transformBurst.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}
  track.draw(ctx);for(const e of dashEffects){const f=e.airborne?dashClip.read(e.age):entry.dash.dust(e.age),c=f?.cell;if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(f.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}
  if(!attached)return;
  const frame=ice.effect(48,attached.display);if(!frame)return;
  const c=frame.cell;
  ctx.save();try{
   ctx.globalCompositeOperation="lighter";ctx.translate(attached.x,attached.y);
   ctx.drawImage(frame.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);
  }finally{ctx.restore();}
 },shiftX:track.shiftX,shiftY:track.shiftY,shine(ctx){
  track.shine(ctx);ctx.save();
  try{ctx.globalCompositeOperation="lighter";for(const f of flashes){
   ctx.globalAlpha=f.alpha/100;ctx.fillStyle="#"+f.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);
  }}finally{ctx.restore();}
 },witness:()=>({...track.witness(),cut:cut?.frame??null,burst:burst?.age??null,transformHidden,transformBurst:transformBurst?.age??null,flashes,attached:attached?{...attached}:null,shadows:shadows.map(s=>({...s})),shadowCaptures,airDash:{launches:airDashLaunches,effects:dashEffects.filter(e=>e.airborne).map(e=>({source:365,frame:dashClip.read(e.age)?.frame})),shadow:dashShadow.read().paintOrder},groundDash:{launches:groundDashLaunches,effects:dashEffects.filter(e=>!e.airborne).map(e=>({source:386,frame:entry.dash.dust(e.age)?.frame})),shadow:dashShadow.read().paintOrder}}),dispose(){shadows=[];dashEffects=[];dashShadow.clear();dashSound.destroy();guardAudio.destroy();transformAudio?.destroy();sound.destroy();}});
}
