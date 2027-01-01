import {stepItachiAirDash,isItachiAirDashBrake,interruptItachiAirDash,isItachiAirDashReceipt,hasItachiAirDashReceipt} from "./stock-ground-dash.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createJumpPreviewState,hasItachiAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
// Ordinary #566 native training continuation; no other host gets new inputs.
import {enterItachiAirU,stepItachiAirU,isItachiAirUClock,readItachiAirUHit} from "./stock-itachi-air-u.mjs";
import {enterItachiAirJ,stepItachiAirJ,isItachiAirJClock,advanceItachiAirShots,collideItachiAirShot} from "./stock-itachi-air-j.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {hasItachiFourthGrant,enterItachiFirstJ,stepItachiFirstJ,readItachiFirstJHitVO,readItachiChainHitVO} from './stock-itachi-first-j.mjs';
import {isOriginalItachiAirU,isOriginalItachiChain,isOriginalItachiDownJ,isOriginalItachiDownU,isOriginalItachiUpU} from './original-stock-itachi.mjs';
import {getOriginalStockFootstepBuffers} from './original-stock-footsteps.mjs';
import {stockSecondJIntersection,stockSecondJWorldRect} from './stock-second-j.mjs';
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from './stock-sasuke-xz-j4-hurt.mjs';
import {enterItachiUpJ,stepItachiUpJ,triggerItachiCounter,sampleItachiCounter} from "./stock-itachi-up-j.mjs";
import {enterItachiUpUFollow,stepItachiUpUFollow,sampleItachiUpUFollow,enterItachiUpU,stepItachiUpU,advanceItachiUpUShots,collideItachiUpUShot} from "./stock-itachi-up-u.mjs";
import {enterItachiDownU,stepItachiDownU,advanceItachiDownUClones,sampleItachiDownUClone} from "./stock-itachi-down-u.mjs";
import {enterItachiDownJ,stepItachiDownJ,advanceItachiClones,sampleItachiClone} from "./stock-itachi-down-j.mjs";
import {enterItachiU,stepItachiU,advanceItachiFire,collideItachiFire} from "./stock-itachi-neutral-u.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
export const symbol=566,hurtFrame=968,idleFrames=8;
export {enterItachiFirstJ as enterJ,stepItachiFirstJ as stepJ,readItachiFirstJHitVO as readHitVO};
const enabled=(entry,mode)=>mode===40&&isOriginalItachiChain(entry.itachiChain);
const chainArt=(entry,a)=>a.actionLabel==='砍1'?entry.firstJ:entry.itachiChain;
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==='p2'?{chainPack:entry.itachiChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
// FighterMcCtrler.renderFloorAction: catch1 / catch2 first. An eligible
// throw belongs to ticket 106 and cannot fall through to a floor strike.
// For competing buttons, only collapse a direction when that command is
// actually granted. The signed clocks still own the precise link windows.
function pollThrow(entry,a,b,input,c,bodyOf,x){
 if(!enabled(entry,c.mode)||a.slot!=="p2"||!a.grounded||a.inAir||c.actionEnabled===false)return {actor:a};
 const free=a.active==="move"&&!a.move?.jumpState,chain=a.active==="candidate-j";
 const poll={wall:c.outerTick,poll:free};
 const j=sampleStockThrowButton(a.itachiCatchJ,input.attack,poll),u=sampleStockThrowButton(a.itachiCatchU,input.skill,poll);
 const actor={...a,itachiCatchJ:j,itachiCatchU:u,itachiCatchPriority:null};
 // Once a throw wins, body push must not reclassify the same held
 // command as J/U on the next callback while its animation is unavailable.
 const reserve=kind=>({actor:{...actor,itachiCatchPriority:kind},remainingInput:{...input,left:false,right:false,attack:false,skill:false,jump:false}});
 if(free&&a.itachiCatchPriority&&(a.itachiCatchPriority==="摔1"?input.attack:input.skill))return reserve(a.itachiCatchPriority);
 if(free&&(input.left||input.right)&&(j.left||u.left)){
  const source=bodyOf(a),targetBody=bodyOf(b);
  const attackerBody=source&&{...source,x:source.x+x-a.x+a.vecX*(c.speedPlus??.5)};
  if(stockJAllowsCatch(a,{attackerBody,targetBody,targetY:b.y,targetActionState:b.actionState}))
   return reserve(j.left?"摔1":"摔2");
 }
 if(!input.attack&&!input.skill||input.super||input.assist||input.dash||input.burst||input.special)return {actor};
 if(input.jump&&!input.attack&&hasItachiFourthGrant(entry.itachiChain,a)&&!(input.up&&input.skill))return {actor};
 const down=chain||free&&a.pose==="idle",upper=free||chain&&a.actionLabel==="砍4"||a.active==="itachi-down-u"||a.active==="itachi-up-u";
 const only=(key,direction)=>({actor,remainingInput:{...input,left:false,right:false,jump:false,attack:key==="j",skill:key==="u",up:direction==="up",down:direction==="down"}});
 if(input.attack&&input.up&&free)return only("j","up");
 if(input.attack&&input.down&&down&&!(chain&&a.actionLabel==="砍4"))return only("j","down");
 if(input.skill&&input.up&&upper)return only("u","up");
 if(input.skill&&input.down&&down)return only("u","down");
 if(!input.up&&!input.down){
  if(input.attack&&!input.jump)return only("j");
  if(input.skill)return only("u");
 }
 return {actor};
}
function neutralCast(entry,a,input,c,x,clear){
 if(!enabled(entry,c.mode)||a.slot!=="p2")return;
 const pack=entry.itachiU,prior=a.active==="itachi-u"?a.itachiU:null;
 const start=prior??enterItachiU(pack,{...a,x,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus,chainPack:entry.itachiChain});
 if(!start)return;
 const s=stepItachiU(pack,start,{...c,constrainedX:prior?x:start.x});
 const actor={...a,...s,active:"itachi-u",itachiU:s,candidateJ:null,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,
  qi:Math.min(300,a.qi+s.qiDelta)};
 return s.pose==="idle"?clear({...actor,itachiU:null}):actor;
}
function stepGround(entry,a,b,input,c,x,clear,move){
 if(!enabled(entry,c.mode)||!isOriginalItachiDownJ(entry.itachiDownJ)||a.slot!=="p2")return;
 const dash=stepItachiAirDash(entry,{...a,actorSymbol:symbol},b,input,c);if(dash)return dash;
 const dive=a.active==="itachi-air-u"?stepItachiAirU(entry.itachiAirU,a.itachiAirU,{...c,x:a.x,y:a.y}):
  enterItachiAirU(entry.itachiAirU,{...a,actorSymbol:symbol},input,c,entry.itachiAirJ);
 if(dive){
  const actor={...a,x:dive.x,y:dive.y,facing:dive.facing,vecX:dive.vecX,vecY:dive.vecY,pose:dive.pose,frame:dive.frame,
   actionState:dive.actionState,actionLabel:dive.actionLabel,inAir:dive.inAir,grounded:!dive.inAir,active:"itachi-air-u",
   actorSymbol:symbol,candidateJ:null,itachiAirJ:null,itachiAirU:dive,qi:Math.min(300,a.qi+dive.qiDelta),cachedBodyFrame:c.animation?dive.frame:a.cachedBodyFrame};
  return dive.phase==="idle"?clear({...actor,itachiAirU:null}):actor;
 }
 const air=a.active==="itachi-air-j"?stepItachiAirJ(entry.itachiAirJ,a.itachiAirJ,{...c,x:a.x,y:a.y}):
  enterItachiAirJ(entry.itachiAirJ,{...a,actorSymbol:symbol},input,c);
 if(air){
  if(air.phase==="return")return {...a,...air.move.actor,move:air.move,active:"move",actionLabel:"落",itachiAirJ:null,
   actorSymbol:symbol,grounded:!air.move.jumpState.inAir,cachedBodyFrame:null};
  return {...a,x:air.x,y:air.y,facing:air.facing,vecX:air.vecX,vecY:air.vecY,pose:air.pose,frame:air.frame,
   actionState:air.actionState,actionLabel:air.actionLabel,inAir:air.inAir,grounded:!air.inAir,active:"itachi-air-j",
   actorSymbol:symbol,candidateJ:null,itachiAirJ:air,cachedBodyFrame:c.animation?air.frame:a.cachedBodyFrame};
 }
 // Only the jump grant is installed here. No floor-drop grant at F217.
 if(c.actionEnabled!==false&&a.alive&&a.grounded&&!a.inAir&&input.jump&&!input.attack&&
    !(input.up&&input.skill)&&hasItachiFourthGrant(entry.itachiChain,a))
  return move(clear({...a,x}),b,{...input,down:false},c);
 const upJ=entry.itachiUpJ,stance=a.active==="itachi-up-j"?a.itachiUpJ:
  enterItachiUpJ(upJ,{...a,x,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus});
 if(stance){
  const s=stepItachiUpJ(upJ,stance,{...c,constrainedX:a.active==="itachi-up-j"?x:stance.x,target:b});
  const actor={...a,...s,actorSymbol:symbol,active:"itachi-up-j",itachiUpJ:s,candidateJ:null,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,qi:Math.min(300,a.qi+s.qiDelta)};
  return s.pose==="idle"?clear({...actor,itachiUpJ:null}):actor;
 }
 const upU=entry.itachiUpU,oldUp=a.active==="itachi-up-u"?a.itachiUpU:null;
 const follow=a.active==="itachi-up-u-follow"?a.itachiUpU:
  oldUp&&enterItachiUpUFollow(entry.itachiFollow,upU,oldUp,input,{enabled:c.actionEnabled!==false,x});
 if(follow){
  const s=stepItachiUpUFollow(entry.itachiFollow,follow,{...c,constrainedX:x});
  if(s.move)return {...a,...s,active:"move",itachiUpU:null,cachedBodyFrame:null};
  return {...a,...s,active:"itachi-up-u-follow",itachiUpU:s,cachedBodyFrame:c.animation?s.frame:null};
 }
 const enteredUp=oldUp??enterItachiUpU(upU,{...a,x,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus,chainPack:entry.itachiChain,downUPack:entry.itachiDownU});
 if(enteredUp){
  const s=stepItachiUpU(upU,enteredUp,{...c,constrainedX:oldUp?x:enteredUp.x});
  const actor={...a,...s,active:"itachi-up-u",itachiUpU:s,itachiDownU:null,candidateJ:null,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,qi:Math.min(300,a.qi+s.qiDelta)};
  return s.pose==="idle"?clear({...actor,itachiUpU:null}):actor;
 }
 const downU=entry.itachiDownU,oldU=a.active==="itachi-down-u"?a.itachiDownU:null;
 const enteredU=oldU??enterItachiDownU(downU,{...a,x,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus,firstPack:entry.firstJ,chainPack:entry.itachiChain});
 if(enteredU){
  const s=stepItachiDownU(downU,enteredU,{...c,constrainedX:oldU?x:enteredU.x});
  const actor={...a,...s,active:"itachi-down-u",itachiDownU:s,candidateJ:null,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame};
  return s.pose==="idle"?clear({...actor,itachiDownU:null}):actor;
 }
 const pack=entry.itachiDownJ,prior=a.active==="itachi-down-j"?a.itachiDownJ:null;
 const start=prior??enterItachiDownJ(pack,{...a,x,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus,firstPack:entry.firstJ,chainPack:entry.itachiChain});
 if(!start)return;
 const s=stepItachiDownJ(pack,start,{...c,constrainedX:prior?x:start.x});
 const actor={...a,...s,active:"itachi-down-j",itachiDownJ:s,candidateJ:null,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,qi:Math.min(300,a.qi+s.qiDelta)};
 return s.pose==="idle"?clear({...actor,itachiDownJ:null}):actor;
}
function body(entry,a){
 if(a.active==="dash"&&isItachiAirDashReceipt(entry.dash,a.itachiDash))return entry.dash.body(a);
 if(a.active==="itachi-air-u")return entry.itachiAirU.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="itachi-air-j")return entry.itachiAirJ.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="itachi-up-j")return entry.itachiUpJ.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="itachi-up-u-follow")return entry.itachiFollow.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="itachi-up-u")return entry.itachiUpU.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="itachi-down-u")return entry.itachiDownU.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="itachi-down-j")return entry.itachiDownJ.bodyArea(a.frame,a.x,a.y,a.facing);
 if(a.active==="itachi-u")return entry.itachiU.bodyArea(a.frame,a.x,a.y,a.facing);
}
function draw(entry,ctx,a,x,y){
 if(a.active==="dash"&&isItachiAirDashReceipt(entry.dash,a.itachiDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(a.active==="itachi-air-u")return entry.itachiAirU.draw(ctx,a.frame,x,y,a.facing,a.itachiAirU.childTick);
 if(a.active==="itachi-air-j")return entry.itachiAirJ.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="itachi-up-j")return entry.itachiUpJ.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="itachi-up-u-follow")return entry.itachiFollow.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="itachi-up-u")return entry.itachiUpU.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="itachi-down-u")return entry.itachiDownU.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="itachi-down-j")return entry.itachiDownJ.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="itachi-u")return entry.itachiU.draw(ctx,a.frame,x,y,a.facing,Number(a.frame===399));
}
function advanceShots(entry,a,n,c,target,bodyOf){
 if(a.slot!=="p2"||!enabled(entry,c.mode))return n;
 const clock=n.active==="itachi-u"&&n.itachiU!==a.itachiU?n.itachiU:null;
 const down=n.active==="itachi-down-j"&&n.itachiDownJ!==a.itachiDownJ?n.itachiDownJ:null;
 const downU=n.active==="itachi-down-u"&&n.itachiDownU!==a.itachiDownU?n.itachiDownU:null;
 const upU=n.active==="itachi-up-u"&&n.itachiUpU!==a.itachiUpU?n.itachiUpU:null;
 const air=n.active==="itachi-air-j"&&n.itachiAirJ!==a.itachiAirJ?n.itachiAirJ:null;
 return {...n,...(entry.itachiAirJ?{itachiAirShots:advanceItachiAirShots(entry.itachiAirJ,a.itachiAirShots??[],air,c)}:{}),itachiShots:advanceItachiFire(entry.itachiU,a.itachiShots??[],clock,c),
  itachiClones:advanceItachiClones(entry.itachiDownJ,a.itachiClones??[],down,target&&bodyOf(target),c),
  itachiDownUClones:advanceItachiDownUClones(entry.itachiDownU,a.itachiDownUClones??[],downU,target&&bodyOf(target),c),
  itachiUpUShots:advanceItachiUpUShots(entry.itachiUpU,a.itachiUpUShots??[],upU,c)};
}
function projectileContact(entry,owner,victim,world,bodyOf){
 if(!enabled(entry,world.mode)||!world.animation||(!owner.itachiAirShots?.length&&!owner.itachiShots?.length&&!owner.itachiClones?.length&&!owner.itachiDownUClones?.length&&!owner.itachiUpUShots?.length)||victim.id!=="ichigo"||victim.slot!=="p1"||
    !victim.alive||victim.hitGap||victim.canBeHit===false||victim.isAllowBeHit===false)return;
 const area=bodyOf(victim);if(!area)return;
 const target={slot:victim.slot,canBeHit:true,isTouchSide:victim.isTouchSide,body:box(area)},shots=[...(owner.itachiShots??[])];
 const airShots=[...(owner.itachiAirShots??[])];
 for(const [i,q] of airShots.entries()){
  const impact=collideItachiAirShot(entry.itachiAirJ,q,target,world);if(!impact)continue;
  airShots[i]=impact.shot;return {state:{itachiAirShots:Object.freeze(airShots)},hit:impact.hit,gain:impact.gain,symbol,facing:q.facing};
 }
 for(const [i,q] of shots.entries()){
  const impact=collideItachiFire(entry.itachiU,q,target,world);if(!impact)continue;
  shots[i]=impact.shot;
  return {state:{itachiShots:Object.freeze(shots)},hit:impact.hit,gain:impact.gain,symbol,facing:q.facing};
 }
 for(const clone of owner.itachiClones??[]){
  const impact=sampleItachiClone(entry.itachiDownJ,clone,victim,area,world);
  if(impact)return {state:{},hit:impact.hit,gain:impact.gain,symbol,facing:clone.facing};
 }
 for(const clone of owner.itachiDownUClones??[]){
  const impact=sampleItachiDownUClone(entry.itachiDownU,clone,victim,area,world);
  if(impact)return {state:{},hit:impact.hit,gain:impact.gain,symbol,facing:clone.facing};
 }
 const upShots=[...(owner.itachiUpUShots??[])];
 for(const [i,q] of upShots.entries()){
  const impact=collideItachiUpUShot(entry.itachiUpU,q,target,world);if(!impact)continue;
  upShots[i]=impact.shot;return {state:{itachiUpUShots:Object.freeze(upShots)},hit:impact.hit,gain:impact.gain,symbol,facing:q.facing};
 }
}
const hurts=new WeakMap();
// Receive only against this callback's authenticated action and its live bdmn.
function airStrikeTarget(entry,a){
 if(a.actorSymbol!==symbol||!a.inAir||a.cachedBodyFrame!==a.frame)return;
 const slash=a.active==="itachi-air-j";
 if(!slash&&a.active!=="itachi-air-u")return;
 const clock=slash?a.itachiAirJ:a.itachiAirU,pack=slash?entry.itachiAirJ:entry.itachiAirU;
 if((slash?isItachiAirJClock:isItachiAirUClock)(pack,clock)&&clock.frame===a.frame&&pack.bodyArea(a.frame,a.x,a.y,a.facing))return clock;
}
function nativeAirTarget(entry,a){
 if(a?.slot!=="p2"||a.id!=="itachi"||!isOriginalItachiAirU(entry.itachiAirU))return;
 if(a.active==="move"&&a.inAir&&hasItachiAirStrikeGrant(a.move)&&a.move.actor.frame===a.frame||isItachiAirDashBrake(entry.dash,a))return a.move.jumpState;
 if(a.active==="candidate-hurt"&&hurts.get(a.itachiAirHurt)===entry.itachiAirU)return a.itachiAirHurt;
 return airStrikeTarget(entry,a);
}
function airHurtState(entry,a,h){
 if(!a?.inAir||h?.kind!=="hit"||h.attacker!=="p1"||h.target!=="p2"||h.hitVO!==readStockFirstJHitVO("ichigo")||h.hpAfter<=0)return;
 const prior=nativeAirTarget(entry,a);if(!prior)return;
 const stopped=interruptItachiAirDash(entry.dash,a),receipt=Object.freeze({from:a.active,jumpTimes:prior.jumpTimes,airHitTimes:prior.airHitTimes});
 hurts.set(receipt,entry.itachiAirU);
 return {...(stopped?{itachiDash:stopped,isCross:false,isDashing:false,airDash:false}:{}),itachiAirJ:null,itachiAirU:null,
  itachiAirHurt:receipt,canBeHit:false,isAllowBeHit:false,grounded:false,isApplyG:true,gravityEnabled:true,vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,dampingX:.1,dampingY:.5};
}
function stepNativeAirHurt(entry,a,c){
 const src=a.itachiAirHurt;if(a.slot!=="p2"||a.active!=="candidate-hurt"||!isOriginalItachiAirU(entry.itachiAirU)||!src||hurts.get(src)!==entry.itachiAirU)return;
 const phys=stepStockJumpPhysics(createStockJump("itachi",a),{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 const age=a.hurtAge+Number(c.animation),gap=Math.max(0,4-age),frame=hurtFrame+Math.min(7,age),actor={...a,...phys,hurtAge:age,frame,grounded:!phys.inAir,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
 if(age<=a.hurtHold)return actor;
 const walk=createStockWalk("itachi",actor),start=createJumpPreviewState(walk),res={...actor,itachiAirHurt:null,itachiHurtResume:src,canBeHit:false,isAllowBeHit:false,hitGap:0,justDefenseFrames:6};
 if(!phys.inAir)return {...res,...walk,move:start,active:"move",cachedBodyFrame:1,actionState:0,actionLabel:"站立",idleFrame:3,grounded:true};
 const move=resumeJumpFromAction(start,{...phys,airHitTimes:src.airHitTimes},c.tick,{fromFrame:frame,jumpTimes:src.jumpTimes,event:"itachi-air-hurt-end"});
 return {...res,...move.actor,move,active:"move",actionLabel:"落",cachedBodyFrame:null,grounded:false};
}
const prepareHurtResume=(e,a,c)=>a.itachiHurtResume&&c.animation&&isOriginalItachiAirU(e.itachiAirU)&&hurts.get(a.itachiHurtResume)===e.itachiAirU?{...a,itachiHurtResume:false,canBeHit:true,isAllowBeHit:true}:a;
function contact(entry,a,b,mode,bodyOf){
 if(enabled(entry,mode)&&a.slot==="p1"&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&(["itachi-up-j","itachi-u","itachi-down-j","itachi-down-u","itachi-up-u","itachi-up-u-follow"].includes(b.active)||nativeAirTarget(entry,b))){
  const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,t=bodyOf(b);
  const rect=marker&&t&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),box(t));
  return rect&&a.cachedBodyFrame===a.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
 }
 if(!enabled(entry,mode)||a.id!=='itachi'||a.slot!=='p2'||!['candidate-j','itachi-up-u-follow','itachi-up-j','itachi-air-u'].includes(a.active)||b.id!=='ichigo'||!b.alive)return;
 if(a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 if(a.active==="itachi-air-u"){
  const hitVO=readItachiAirUHit(entry.itachiAirU,a.itachiAirU),m=hitVO&&entry.itachiAirU.attackArea(a.frame,a.x,a.y,a.facing),t=bodyOf(b);
  const rect=m&&t&&stockSecondJIntersection(box(m),box(t));return rect?{hitVO,rect}:null;
 }
 if(a.active==="itachi-up-j")return sampleItachiCounter(entry.itachiUpJ,a.itachiUpJ,a.x,a.y,bodyOf(b));
 if(a.active==="itachi-up-u-follow")return sampleItachiUpUFollow(entry.itachiFollow,a.itachiUpU,a.x,a.y,bodyOf(b));
 const pack=chainArt(entry,a),hitVO=(a.actionLabel==='砍1'?readItachiFirstJHitVO:readItachiChainHitVO)(pack,a.candidateJ);
 const m=pack.attackArea(a.frame,a.x,a.y,a.facing),t=bodyOf(b),rect=m&&t&&stockSecondJIntersection(box(m),box(t));
 return hitVO&&rect?{hitVO,rect}:null;
}
function guardResolve(entry,{hitVO,rect},owner,victim){
 if(owner.id!=="ichigo"||victim.active!=="itachi-up-j")return;
 const s=triggerItachiCounter(entry.itachiUpJ,victim,hitVO);
 if(!s)return;
 const contact=Object.freeze({id:hitVO.id,kind:"counter",attacker:owner.slot,target:victim.slot,sourceFrame:owner.frame,hitVO,hitType:hitVO.hitType,
  hpBefore:victim.hp,hpAfter:victim.hp,hitRect:Object.freeze(rect),hitCenter:Object.freeze({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  hurtVelocity:Object.freeze({x:0,y:0}),itachiGrantFrame:victim.frame});
 return {contact,actor:{...victim,...s,itachiUpJ:s,cachedBodyFrame:null,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))}};
}
function victimHurt(entry,owner,victim,hit,world){
 if(enabled(entry,world.mode)&&isOriginalItachiUpU(entry.itachiUpU)&&hit.detachedSymbol===178&&owner.slot==="p2"&&victim.slot==="p1"&&hit.kind==="hit")
  return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
 if(enabled(entry,world.mode)&&isOriginalItachiDownU(entry.itachiDownU)&&hit.detachedSymbol===285&&owner.slot==="p2"&&victim.slot==="p1"&&hit.kind==="hit")
  return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
 if(enabled(entry,world.mode)&&(hit.id==="tz"&&hit.hitVO===readItachiAirUHit(entry.itachiAirU,owner.itachiAirU)||hit.detachedSymbol===61&&hit.id==="zh1"||hit.detachedSymbol===169||hit.id==="kj2"&&owner.active==="itachi-up-j"||hit.id==="zh32"&&owner.active==="itachi-up-u-follow")&&owner.slot==="p2"&&victim.slot==="p1"&&hit.kind==="hit")
  return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
 if(!enabled(entry,world.mode)||owner.id!=='itachi'||owner.slot!=='p2'||victim.id!=='ichigo'||victim.slot!=='p1'||hit.kind!=='hit'||hit.hitVO.id!=='k4'||hit.hitVO!==readItachiChainHitVO(entry.itachiChain,owner.candidateJ))return;
 return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
}
function stepVictim(entry,a,c){
 const air=stepNativeAirHurt(entry,a,c);if(air)return air;
 if(!enabled(entry,c.mode)||a.slot!=='p1'||a.id!=='ichigo')return;
 if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
 if(!a.xzAirHurt){const n=releaseNarutoZhao3HurtResume(a,c.animation);if(n!==a)return n;return;}
 const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),buffers={140:entry.firstJ.sound(140),201:steps[0],202:steps[1],203:steps[2]};
 if(entry.itachiChain)for(const f of [157,180,181,206,209])buffers[f]=entry.itachiChain.sound(f);
 if(entry.itachiU)for(const f of [374,382])buffers[f]=entry.itachiU.sound(f);
 if(entry.itachiDownJ)for(const f of [248,251])buffers[f]=entry.itachiDownJ.sound(f);
 if(entry.itachiDownU)buffers[480]=entry.itachiDownU.sound(480);
 if(entry.itachiUpU)for(const f of [301,303])buffers[f]=entry.itachiUpU.sound(f);
 if(entry.itachiAirU)buffers[99]=entry.itachiAirU.sound(99);
 if(entry.itachiAirJ)for(const f of [84,88,91])buffers[f]=entry.itachiAirJ.sound(f);
 if(entry.itachiUpJ)for(const f of [414,452,453,465])buffers[f]=entry.itachiUpJ.sound(f);
 if(entry.itachiFollow)for(const f of [331,337])buffers[f]=entry.itachiFollow.sound(f);
 const segments=entry.itachiFollow?{331:entry.itachiFollow.segment(331)}:undefined;
 return {ids:Object.keys(buffers).map(Number),buffers,segments,cues:f=>f===140||f===99&&entry.itachiAirU||[84,88,91].includes(f)&&entry.itachiAirJ||[414,452,453,465].includes(f)&&entry.itachiUpJ||[331,337].includes(f)&&entry.itachiFollow||f===480&&entry.itachiDownU||[301,303].includes(f)&&entry.itachiUpU||[248,251].includes(f)&&entry.itachiDownJ||[374,382].includes(f)&&entry.itachiU||[157,180,181,206,209].includes(f)&&entry.itachiChain?[f]:[],move:a=>a.pose==='walk'&&[14,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
}
// Expose second K and platform S+K only to this signed training actor.
const movementOptions=(e,a,c)=>c.mode===40&&a.slot==="p2"&&isOriginalItachiAirU(e.itachiAirU)?{roleAirJump:true}:undefined;
export const ground=Object.freeze({airHurtState,prepareHurtResume,dashCross:(e,a)=>a.active==="dash"&&isItachiAirDashReceipt(e.dash,a.itachiDash)&&a.itachiDash.frame===a.frame,ownsEnergyTick:(a,n)=>n.itachiDash!==a.itachiDash&&hasItachiAirDashReceipt(n.itachiDash),movementOptions,landingAttack:(e,a)=>a.slot==="p2"&&a.grounded&&isOriginalItachiAirU(e.itachiAirU),pollThrow,neutralCast,body,draw,advanceShots,projectileContact,hasDetachedContacts:(entry,a,world)=>enabled(entry,world.mode)&&Boolean(a.itachiAirShots?.length),directions:(entry,mode)=>enabled(entry,mode)&&isOriginalItachiDownJ(entry.itachiDownJ),stepGround,chainArt,chainOptions,contact,guardResolve,victimHurt,stepVictim,audio});
