import {ownsAirBisha,advanceAirBisha,neutralCasterOnly,advanceBishaShots,hasBishaContacts,bishaProjectileContact} from "./stock-training-byakuya-air-bisha.mjs";
import {stepByakuyaAirDash,isByakuyaAirDashReceipt,hasByakuyaAirDashReceipt} from "./stock-ground-dash.mjs";
// Normal F2/#640 grounded chain. Keep loading, input and hurt receipts owned by the existing training host.
import {sampleAirCounter,airHurtState,stepAirHurt,prepareHurtResume,advanceByakuyaAirActor,ownsAir,advanceShots,projectileContact,hasDetachedContacts} from "./stock-training-byakuya-air.mjs";
import {enterByakuyaFirstJ,stepByakuyaFirstJ,readByakuyaFirstJHitVO,readByakuyaChainHitVO} from "./stock-byakuya-first-j.mjs";
import {enterByakuyaGroundU,stepByakuyaGroundU,isByakuyaGroundU,readByakuyaGroundUHitVO} from "./stock-byakuya-ground-u.mjs";
import {isOriginalByakuyaAirBisha,isOriginalByakuyaMotion,isOriginalByakuyaFirstJ,isOriginalByakuyaAir,isOriginalByakuyaGroundU,isOriginalByakuyaDirectionJ,isOriginalByakuyaChain} from "./original-stock-byakuya.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {enterByakuyaDirectionJ,stepByakuyaDirectionJ,isByakuyaDirectionJ,readByakuyaDirectionJHitVO} from "./stock-byakuya-direction-j.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction,hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
export const symbol=640,hurtFrame=878,idleFrames=16;
// The common controller owns both the delayed second K and the roof drop.
const movementOptions=(e,a,c)=>c.mode===40&&a.id==="byakuya"&&a.slot==="p2"&&
 (a.actorSymbol==null||a.actorSymbol===symbol)&&isOriginalByakuyaMotion(e.movement)&&isOriginalByakuyaAir(e.byakuyaAir)
 ?{roleAirJump:true}:undefined;
// touchFloor schedules only setAttack. Neither movement nor a catch is
// granted until #640 F71 calls idle(), so horizontal input cannot steal J.
function landingAttack(e,a){
 return a?.id==="byakuya"&&a.slot==="p2"&&a.active==="move"&&hasJumpLandingAttack(a.move)&&
  isOriginalByakuyaMotion(e?.movement)&&isOriginalByakuyaFirstJ(e.firstJ)&&isOriginalByakuyaAir(e.byakuyaAir);
}
export function enterJ(a,input,options){
 if(options?.fromLanding){
  if(options.mode!==40||!landingAttack(options.roleEntry,a))return null;
  return enterByakuyaFirstJ(a,input,options);
 }
 // FighterKeyCtrl.attack excludes W/S/K, not U. renderFloorAction polls J before neutral U.
 const bundle=options?.mode===40&&isOriginalByakuyaGroundU(options.roleEntry?.byakuyaGroundU);
 return enterByakuyaFirstJ(a,bundle&&input.attack&&input.skill?{...input,skill:false}:input,options);
}
export {stepByakuyaFirstJ as stepJ,readByakuyaFirstJHitVO as readHitVO};
const enabled=(e,m)=>m===40&&isOriginalByakuyaChain(e.byakuyaChain);
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const directions=(e,m)=>enabled(e,m)&&isOriginalByakuyaDirectionJ(e.byakuyaDirectionJ);
const ownsDirection=(e,a)=>a?.active==="byakuya-direction-j"&&isByakuyaDirectionJ(e.byakuyaDirectionJ,a.byakuyaDirectionJ);
const ownsU=(e,a)=>a.active==="byakuya-ground-u"&&isByakuyaGroundU(e.byakuyaGroundU,a.byakuyaGroundU);
const skills=(e,m)=>enabled(e,m)&&isOriginalByakuyaGroundU(e.byakuyaGroundU);
function pollThrow(e,a,b,input,c,bodyOf,x){
 if(!enabled(e,c.mode)||a.slot!=="p2"||c.actionEnabled===false||!a.grounded||a.inAir)return {actor:a};
 const free=a.active==="move"&&!a.move?.jumpState,poll={wall:c.outerTick,poll:free};
 const j=sampleStockThrowButton(a.byakuyaCatchJ,input.attack,poll),u=sampleStockThrowButton(a.byakuyaCatchU,input.skill,poll);
 let reserve=free&&a.byakuyaCatchPriority&&(a.byakuyaCatchPriority===1?input.attack:input.skill)?a.byakuyaCatchPriority:0;
 if(!reserve&&free&&(input.left||input.right)&&(j.left||u.left)){
  const q=bodyOf(a),attackerBody=q&&{...q,x:q.x+x-a.x+((a.vecX??0)+(a.vec2X??0))*(c.speedPlus??.5)};
  if(stockJAllowsCatch(a,{attackerBody,targetBody:bodyOf(b),targetY:b.y,targetActionState:b.actionState}))reserve=j.left?1:2;
 }
 const actor={...a,byakuyaCatchJ:j,byakuyaCatchU:u,byakuyaCatchPriority:reserve};
 if(reserve)return {actor,remainingInput:{...input,left:false,right:false,attack:false,skill:false,jump:false}};
 // FighterKeyCtrl.attack vetoes W/S/K, not horizontal. Later move polling
 // is unchanged unless an earlier ordinary J can actually consume this key.
 if(free&&input.attack&&!input.up&&!input.down&&!input.jump&&(input.left||input.right))return {actor,remainingInput:{...input,left:false,right:false}};
 return {actor};
}
function stepGround(e,a,b,input,c,x,clear){
 const dash=stepByakuyaAirDash(e,{...a,actorSymbol:a.actorSymbol??symbol},b,input,c);if(dash)return dash;
 const air=advanceByakuyaAirActor(e,a,input,c);if(air!==undefined)return air;
 const bisha=advanceAirBisha(e,a,input,c);if(bisha)return bisha;
 const p=e.byakuyaDirectionJ,prior=ownsDirection(e,a)?a.byakuyaDirectionJ:null;
 const actor={...a,actorSymbol:a.actorSymbol??symbol},opts={...c,x,enabled:c.actionEnabled!==false,groundUPack:e.byakuyaGroundU,directionPack:p};
 const start=enterByakuyaDirectionJ(p,actor,input,opts);
 const earlierJ=input.attack&&!input.up&&!input.down&&!input.jump;
 const spell=!start&&!earlierJ&&enterByakuyaGroundU(e.byakuyaGroundU,actor,input,opts),u=spell||(ownsU(e,a)?a.byakuyaGroundU:null);
 if(!start&&u){
  const n=stepByakuyaGroundU(e.byakuyaGroundU,u,{...c,x:spell?u.x:x,y:a.y,vec2X:spell?u.vec2X:a.vec2X??u.vec2X,damping2X:a.damping2X??u.damping2X}),gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
  const out={...a,...n,active:"byakuya-ground-u",byakuyaGroundU:n,byakuyaDirectionJ:null,candidateJ:null,qi:Math.min(300,a.qi+n.qiDelta),cachedBodyFrame:c.animation?n.frame:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
  if(n.phase==="fall"){
   const move=resumeJumpFromAction(createJumpPreviewState(createStockWalk("byakuya",n)),n,c.tick,{fromFrame:n.fromFrame,jumpTimes:n.jumpTimes,event:"byakuya-up-u-end",deferLanding:true});
   return {...out,...move.actor,actionLabel:"落",active:"move",move,byakuyaGroundU:null,grounded:!n.inAir,cachedBodyFrame:null};
  }
  return n.pose==="idle"?clear({...out,byakuyaGroundU:null}):out;
 }
 const src=start??prior;
 if(!src)return;
 const n=stepByakuyaDirectionJ(p,src,{animation:c.animation,constrainedX:start?src.x:x,speedPlus:c.speedPlus??.5,vec2X:start?src.vec2X:a.vec2X??src.vec2X,damping2X:start?src.damping2X:a.damping2X??src.damping2X});
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),out={...a,...n,active:"byakuya-direction-j",byakuyaDirectionJ:n,byakuyaGroundU:null,candidateJ:null,
  qi:Math.min(300,a.qi+n.qiDelta),cachedBodyFrame:c.animation?n.frame:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 return n.pose==="idle"?clear({...out,byakuyaDirectionJ:null}):out;
}
function body(e,a){if(ownsAirBisha(e,a))return e.byakuyaAirBisha.bodyArea(a.frame,a.x,a.y,a.facing);if(a.active==="dash"&&isByakuyaAirDashReceipt(e.dash,a.byakuyaDash))return e.dash.body(a);if(ownsAir(e,a))return e.byakuyaAir.bodyArea(a.frame,a.x,a.y,a.facing);if(ownsU(e,a))return e.byakuyaGroundU.bodyArea(a.frame,a.x,a.y,a.facing);if(ownsDirection(e,a))return e.byakuyaDirectionJ.bodyArea(a.frame,a.x,a.y,a.facing);}
function draw(e,ctx,a,x,y){if(ownsAirBisha(e,a))return e.byakuyaAirBisha.draw(ctx,a.frame,x,y,a.facing);if(a.active==="dash"&&isByakuyaAirDashReceipt(e.dash,a.byakuyaDash))return e.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});if(ownsAir(e,a))return e.byakuyaAir.draw(ctx,a.frame,x,y,a.facing);if(ownsU(e,a))return e.byakuyaGroundU.draw(ctx,a.frame,x,y,a.facing);if(ownsDirection(e,a))return e.byakuyaDirectionJ.draw(ctx,a.frame,x,y,a.facing);}
function contact(e,a,b,m,body){
 if(m===40&&a.slot==="p1")return sampleAirCounter(e,a,b,body);
 if(!enabled(e,m)||a.slot!=="p2"||a.id!=="byakuya"||b.slot!=="p1"||b.id!=="ichigo")return;
 const dir=ownsDirection(e,a),spell=ownsU(e,a);if(!dir&&!spell&&(a.active!=="candidate-j"||a.actionLabel==="砍1"))return;
 if(!b.alive||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const p=spell?e.byakuyaGroundU:dir?e.byakuyaDirectionJ:e.byakuyaChain,hitVO=spell?readByakuyaGroundUHitVO(p,a.byakuyaGroundU):dir?readByakuyaDirectionJHitVO(p,a.byakuyaDirectionJ):readByakuyaChainHitVO(p,a.candidateJ),mark=p.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
 const rect=mark&&target&&stockSecondJIntersection(box(mark),box(target));return rect&&hitVO?{rect,hitVO,ordinaryBodyHit:true}:null;
}
function victimHurt(e,a,b,hit,w){
 if(!enabled(e,w.mode)||a.slot!=="p2"||a.id!=="byakuya"||b.slot!=="p1"||b.id!=="ichigo"||hit.kind!=="hit")return;
 if(isOriginalByakuyaAirBisha(e.byakuyaAirBisha)&&hit.detachedSymbol===416&&hit.id==="bs1"&&hit.sourceFrame===521)return {...beginNarutoZhao3Victim({...b,xzAirHurt:false},hit),qi:Math.min(300,b.qi+hit.hitVO.power*.08)};
 if(isOriginalByakuyaAir(e.byakuyaAir)&&hit.detachedSymbol===104&&hit.id==="tz"&&hit.sourceFrame===110)return {...beginNarutoZhao3Victim({...b,xzAirHurt:false},hit),qi:Math.min(300,b.qi+hit.hitVO.power*.08)};
 const u=ownsU(e,a)&&hit.hitVO===readByakuyaGroundUHitVO(e.byakuyaGroundU,a.byakuyaGroundU);
 if(u&&hit.hitVO.hurtType===1)return {...beginNarutoZhao3Victim({...b,xzAirHurt:false},hit),qi:Math.min(300,b.qi+hit.hitVO.power*.08)};
 const air=u&&hit.id==="zh3"||hit.id==="k3"&&hit.hitVO===readByakuyaChainHitVO(e.byakuyaChain,a.candidateJ)||hit.id==="kj2"&&ownsDirection(e,a)&&hit.hitVO===readByakuyaDirectionJHitVO(e.byakuyaDirectionJ,a.byakuyaDirectionJ);
 if(!air)return;
 return {...beginSasukeXzJ4Hurt(b,hit),isAllowBeHit:false,qi:Math.min(300,b.qi+hit.hitVO.power*.08)};
}
function stepVictim(e,a,c){
 if(c.mode===40&&a.slot==="p2")return stepAirHurt(e,a,c,hurtFrame);
 if(!enabled(e,c.mode)||a.slot!=="p1"||a.id!=="ichigo")return;
 if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
 const resume=releaseNarutoZhao3HurtResume(a,c.animation);if(a!==resume)return resume;
 if(a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};}
}
function audio(e){
 const steps=getOriginalStockFootstepBuffers(e.steps),buffers={135:e.firstJ.sound(135),201:steps[0],202:steps[1],203:steps[2]};
 const frames=[135];if(isOriginalByakuyaChain(e.byakuyaChain))for(const f of [152,169,171]){frames.push(f);buffers[f]=e.byakuyaChain.sound(f);}
 return {signedClock:frames.length>1,ids:Object.keys(buffers).map(Number),buffers,cues:f=>frames.includes(f)?[f]:[],move:a=>a.pose==="walk"&&[12,21].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
}
export const ground=Object.freeze({dashCross:(e,a)=>a.active==="dash"&&isByakuyaAirDashReceipt(e.dash,a.byakuyaDash)&&a.byakuyaDash.frame===a.frame,ownsEnergyTick:(a,n)=>n.byakuyaDash!==a.byakuyaDash&&hasByakuyaAirDashReceipt(n.byakuyaDash),airHurtState,prepareHurtResume,movementOptions,landingAttack,neutralCasterOnly,advanceShots:(e,a,n,c,b)=>advanceBishaShots(e,a,advanceShots(e,a,n,c,b),c,b),projectileContact:(e,a,b,w,body)=>projectileContact(e,a,b,w,body)??bishaProjectileContact(e,a,b,w,body),hasDetachedContacts:(e,a,w)=>hasDetachedContacts(e,a,w)||hasBishaContacts(e,a,w),directions,skills,pollThrow,stepGround,body,draw,heavyContactFreeze:(h,e)=>(isOriginalByakuyaAirBisha(e.byakuyaAirBisha)&&h.attacker==="p2"&&h.kind==="hit"&&h.detachedSymbol===416&&h.hitType===6&&stockHitEffectFreezeFrames(h.hitType)===24)||isOriginalByakuyaDirectionJ(e.byakuyaDirectionJ)&&h.attacker==="p2"&&h.kind==="hit"&&(h.id==="kj2"||h.id==="zh2"&&isOriginalByakuyaGroundU(e.byakuyaGroundU))&&h.hitType===5&&stockHitEffectFreezeFrames(h.hitType)===24,chainArt:(e,a)=>a.actionLabel==="砍1"?e.firstJ:e.byakuyaChain,chainOptions:(e,input,mode,a,active)=>enabled(e,mode)&&a.slot==="p2"?{chainPack:e.byakuyaChain,input:active===false?{}:input}:{chainPack:null,input:{}},audio,contact,victimHurt,stepVictim});
