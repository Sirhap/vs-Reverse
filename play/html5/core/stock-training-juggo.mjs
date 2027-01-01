import {stepJuggoAirDash,isJuggoAirDashReceipt,hasJuggoAirDashReceipt,isJuggoAirDashBrake,interruptJuggoAirDash} from "./stock-ground-dash.mjs";
import {enterJuggoAirU,stepJuggoAirU,isJuggoAirU,readJuggoAirUHitVO} from "./stock-juggo-air-u.mjs";
import {enterJuggoAirJ,stepJuggoAirJ,isJuggoAirJ,readJuggoAirJHitVO} from "./stock-juggo-air-j.mjs";
import {isOriginalJuggoAir,isOriginalJuggoEncounter} from "./original-stock-juggo.mjs";
import {pollJuggoThrow,sampleJuggoThrow,isJuggoThrow} from "./stock-juggo-throws.mjs";
import {isOriginalJuggoThrows} from "./original-stock-juggo.mjs";
import {downCast,advanceAttackers,downProjectile,downVictim,clearDownHurt} from "./stock-training-juggo-down-u.mjs";
import {isJuggoDownU} from "./stock-juggo-down-u.mjs";
import {isOriginalJuggoMotion,isOriginalJuggoFirstJ,isOriginalJuggoDownU} from "./original-stock-juggo.mjs";
// Ordinary #505 native chain. The shared lane keeps input, collision, freeze and KO ownership.
import {enterJuggoFirstJ,stepJuggoFirstJ,readJuggoFirstJHitVO,readJuggoChainHitVO} from "./stock-juggo-first-j.mjs";
import {tickJuggoUpU,isJuggoUpU,readJuggoUpUHitVO} from "./stock-juggo-up-u.mjs";
import {createJumpPreviewState,resumeJumpFromAction,hasStockAirStrikeGrant} from "./jump-preview-state.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
import {isOriginalJuggoUpU} from "./original-stock-juggo.mjs";
import {enterJuggoU,stepJuggoU,isJuggoNeutralU,advanceJuggoShots,collideJuggoShot} from "./stock-juggo-neutral-u.mjs";
import {isOriginalJuggoNeutralU,isOriginalJuggoChain,isOriginalJuggoDirectionJ} from "./original-stock-juggo.mjs";
import {enterJuggoDirectionJ,stepJuggoDirectionJ,isJuggoDirectionJ,readJuggoDirectionJHitVO} from "./stock-juggo-direction-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {appendStockHurtDamage,beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
export const symbol=505,hurtFrame=1085,idleFrames=12;
export {enterJuggoFirstJ as enterJ,stepJuggoFirstJ as stepJ,readJuggoFirstJHitVO as readHitVO};
const enabled=(entry,mode)=>mode===40&&isOriginalJuggoChain(entry.juggoChain);
const directionEnabled=(entry,mode)=>enabled(entry,mode)&&isOriginalJuggoDirectionJ(entry.juggoDirectionJ);
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:entry.juggoChain;
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==="p2"
 ?{chainPack:entry.juggoChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const skillEnabled=(entry,mode)=>directionEnabled(entry,mode)&&isOriginalJuggoNeutralU(entry.juggoU);
function neutralCast(entry,a,input,c,x,clear){
 const down=downCast(entry,a,input,c,x,clear);if(down!==undefined)return down;
 if(!skillEnabled(entry,c.mode)||a.slot!=="p2")return;
 const p=entry.juggoU,prior=a.active==="juggo-u"&&isJuggoNeutralU(p,a.juggoU)?a.juggoU:null;
 const s=prior??enterJuggoU(p,{...a,actorSymbol:symbol},input,{direction:entry.juggoDirectionJ,enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus??.5});
 if(!s)return;
 const n=stepJuggoU(p,s,{...c,constrainedX:prior?x:s.x,vec2X:prior?a.vec2X??s.vec2X:s.vec2X,damping2X:prior?a.damping2X??s.damping2X:s.damping2X});
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),v={...a,...n,active:"juggo-u",juggoU:n,juggoDirectionJ:null,candidateJ:null,
  qi:Math.min(300,a.qi+n.qiDelta),cachedBodyFrame:c.animation?n.frame:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 return n.pose==="idle"?clear({...v,juggoU:null}):v;
}
function upperCast(entry,a,input,c,x,clear){
 if(!skillEnabled(entry,c.mode)||a.slot!=="p2")return;
 const s=tickJuggoUpU(entry.juggoUpU,{...a,actorSymbol:symbol},input,{...c,x,enabled:c.actionEnabled!==false});
 if(!s)return;
 const n={...a,...s,grounded:!s.inAir,candidateJ:null,juggoDirectionJ:null,juggoU:null};
 if(s.phase==="fall"){
  const move=resumeJumpFromAction(createJumpPreviewState(createStockWalk("juggo",s)),s,c.tick,{fromFrame:s.fromFrame,jumpTimes:s.jumpTimes,event:"juggo-up-u-end",deferLanding:true});
  return {...n,...move.actor,move,active:"move",actionLabel:"落",juggoUpU:null,cachedBodyFrame:null};
 }
 if(s.phase==="idle")return clear({...n,juggoUpU:null});
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 return {...n,active:"juggo-up-u",juggoUpU:s,qi:Math.min(300,a.qi+s.qiDelta),cachedBodyFrame:c.animation?s.frame:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
}
function advanceShots(entry,a,n,c,b,bodyOf){
 n=advanceAttackers(entry,a,n,c,b,bodyOf);
 if(!skillEnabled(entry,c.mode)||a.slot!=="p2")return n;
 const clock=n.active==="juggo-u"&&n.juggoU!==a.juggoU?n.juggoU:null;
 return {...n,juggoShots:advanceJuggoShots(entry.juggoU,a.juggoShots??[],clock,c)};
}
function projectileContact(entry,owner,victim,world,bodyOf){
 const down=downProjectile(entry,owner,victim,world,bodyOf);if(down)return down;
 if(!skillEnabled(entry,world.mode)||!world.animation||!owner.juggoShots?.length||victim.id!=="ichigo"||victim.slot!=="p1"||!victim.alive||victim.cachedBodyFrame!==victim.frame||victim.hitGap||victim.canBeHit===false||victim.isAllowBeHit===false)return;
 const b=bodyOf(victim);if(!b)return;
 const target={slot:victim.slot,canBeHit:true,isTouchSide:victim.isTouchSide,body:box(b)},shots=[...owner.juggoShots];
 for(const [i,q] of shots.entries()){
  const impact=collideJuggoShot(entry.juggoU,q,target,world);if(!impact)continue;
  shots[i]=impact.shot;return {state:{juggoShots:Object.freeze(shots)},hit:impact.hit,gain:impact.gain,symbol,facing:q.facing};
 }
}
function stepGround(entry,a,b,input,c,x,clear,base,bodyOf){
 if(!directionEnabled(entry,c.mode)||a.slot!=="p2")return;
 const dash=stepJuggoAirDash(entry,{...a,actorSymbol:a.actorSymbol??symbol},b,input,c);if(dash)return dash;
 const dive=a.active==="juggo-air-u"?stepJuggoAirU(entry.juggoAir,a.juggoAirU,{...c,x:a.x,y:a.y}):enterJuggoAirU(entry.juggoAir,{...a,actorSymbol:symbol},input,c);
 const air=dive??(a.active==="juggo-air-j"?stepJuggoAirJ(entry.juggoAir,a.juggoAirJ,input,{...c,x:a.x,y:a.y}):
  enterJuggoAirJ(entry.juggoAir,{...a,actorSymbol:symbol},input,c));
 if(air){
  const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),v={...a,candidateJ:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
  if(air.phase==="return"){const m=air.move;return {...v,...m.jumpState,...m.actor,move:m,active:"move",actionLabel:"落",juggoAirJ:null,juggoAirU:null,grounded:!m.jumpState.inAir,cachedBodyFrame:null};}
  return {...v,...air,active:dive?"juggo-air-u":"juggo-air-j",juggoAirJ:dive?null:air,juggoAirU:dive?air:null,grounded:!air.inAir,cachedBodyFrame:c.animation?air.frame:a.cachedBodyFrame};
 }
 const pack=entry.juggoDirectionJ,prior=a.active==="juggo-direction-j"&&isJuggoDirectionJ(pack,a.juggoDirectionJ)?a.juggoDirectionJ:null;
 const src=prior??enterJuggoDirectionJ(pack,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus??.5});
 if(!src)return;
 const n=stepJuggoDirectionJ(pack,src,{animation:c.animation,worldRan:c.worldRan!==false,constrainedX:prior?x:src.x,speedPlus:c.speedPlus??.5,targetBody:bodyOf(b),vec2X:prior?a.vec2X??src.vec2X:src.vec2X,damping2X:prior?a.damping2X??src.damping2X:src.damping2X});
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),actor={...a,...n,active:"juggo-direction-j",juggoDirectionJ:n,candidateJ:null,
  qi:Math.min(300,a.qi+n.qiDelta),cachedBodyFrame:c.animation?n.frame:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 return n.pose==="idle"?clear({...actor,juggoDirectionJ:null,steelBody:false}):actor;
}
function body(entry,a){if(a.active==="juggo-throw"&&isJuggoThrow(entry.juggoThrows,a.juggoThrow))return entry.juggoThrows.bodyArea(a.frame,a.x,a.y,a.facing);if(a.active==="dash"&&isJuggoAirDashReceipt(entry.dash,a.juggoDash))return entry.dash.body(a);if(a.active==="juggo-air-u"&&isJuggoAirU(entry.juggoAir,a.juggoAirU))return entry.juggoAir.bodyArea(a.frame,a.x,a.y,a.facing);if(a.active==="juggo-air-j"&&isJuggoAirJ(entry.juggoAir,a.juggoAirJ))return entry.juggoAir.bodyArea(a.frame,a.x,a.y,a.facing);if(a.active==="juggo-down-u"&&isJuggoDownU(entry.juggoDownU,a.juggoDownU))return entry.juggoDownU.bodyArea(a.frame,a.x,a.y,a.facing);if(a.active==="juggo-up-u"&&isJuggoUpU(entry.juggoUpU,a.juggoUpU))return entry.juggoUpU.bodyArea(a.frame,a.x,a.y,a.facing);if(a.active==="juggo-u"&&isJuggoNeutralU(entry.juggoU,a.juggoU))return entry.juggoU.bodyArea(a.frame,a.x,a.y,a.facing);if(a.active==="juggo-direction-j"&&isJuggoDirectionJ(entry.juggoDirectionJ,a.juggoDirectionJ))return entry.juggoDirectionJ.bodyArea(a.frame,a.x,a.y,a.facing);}
const child=q=>q.frame>=195&&q.frame<209?q.frame-195:0;
function draw(entry,ctx,a,x,y){if(a.active==="juggo-throw"&&isJuggoThrow(entry.juggoThrows,a.juggoThrow))return entry.juggoThrows.draw(ctx,a.frame,x,y,a.facing);if(a.active==="dash"&&isJuggoAirDashReceipt(entry.dash,a.juggoDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});if(a.active==="juggo-air-u"&&isJuggoAirU(entry.juggoAir,a.juggoAirU))return entry.juggoAir.draw(ctx,a.frame,x,y,a.facing);if(a.active==="juggo-air-j"&&isJuggoAirJ(entry.juggoAir,a.juggoAirJ))return entry.juggoAir.draw(ctx,a.frame,x,y,a.facing);if(a.active==="juggo-down-u"&&isJuggoDownU(entry.juggoDownU,a.juggoDownU))return entry.juggoDownU.draw(ctx,a.frame,x,y,a.facing);if(a.active==="juggo-up-u"&&isJuggoUpU(entry.juggoUpU,a.juggoUpU))return entry.juggoUpU.draw(ctx,a.frame,x,y,a.facing);if(a.active==="juggo-u"&&isJuggoNeutralU(entry.juggoU,a.juggoU))return entry.juggoU.draw(ctx,a.frame,x,y,a.facing);if(a.active==="juggo-direction-j"&&isJuggoDirectionJ(entry.juggoDirectionJ,a.juggoDirectionJ))return entry.juggoDirectionJ.draw(ctx,a.frame,x,y,a.facing,child(a.juggoDirectionJ));}
// The source-backed airborne jump may receive the same ordinary Ichigo hit
// as the two air-action clocks. A cloned jump state is not an air token.
function naturalAirSource(e,a){
 const jump=a.move?.jumpState;
 if(isOriginalJuggoMotion(e.movement)&&isOriginalJuggoAir(e.juggoAir)&&isOriginalJuggoEncounter(e.reactions)&&
    a.id==="juggo"&&a.slot==="p2"&&a.active==="move"&&a.inAir&&jump?.inAir&&jump.frame===a.frame&&hasStockAirStrikeGrant(a.move,"juggo"))return jump;
}
function contact(entry,a,b,mode,bodyOf){
 if(directionEnabled(entry,mode)&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&(b.active==="juggo-throw"&&isJuggoThrow(entry.juggoThrows,b.juggoThrow)||b.active==="dash"&&isJuggoAirDashReceipt(entry.dash,b.juggoDash)||naturalAirSource(entry,b)||b.active==="juggo-air-u"&&isJuggoAirU(entry.juggoAir,b.juggoAirU)||b.active==="juggo-air-j"&&isJuggoAirJ(entry.juggoAir,b.juggoAirJ)||b.active==="juggo-direction-j"||b.active==="juggo-down-u"&&isJuggoDownU(entry.juggoDownU,b.juggoDownU)||b.active==="juggo-up-u"&&isJuggoUpU(entry.juggoUpU,b.juggoUpU)||b.active==="juggo-u"&&isJuggoNeutralU(entry.juggoU,b.juggoU))){
  const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,t=bodyOf(b),r=mark&&t&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),box(t));
  return a.cachedBodyFrame===a.frame&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false&&r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r,steel:b.steelBody===true&&!b.energyOverLoad}:null;
 }
 if(!enabled(entry,mode)||a.id!=="juggo"||a.slot!=="p2"||b.id!=="ichigo"||!b.alive)return;
 const direction=directionEnabled(entry,mode)&&a.active==="juggo-direction-j",chain=a.active==="candidate-j"&&a.actionLabel!=="砍1";
 const up=a.active==="juggo-up-u"&&isJuggoUpU(entry.juggoUpU,a.juggoUpU);const dive=a.active==="juggo-air-u"&&isJuggoAirU(entry.juggoAir,a.juggoAirU),air=a.active==="juggo-air-j"&&isJuggoAirJ(entry.juggoAir,a.juggoAirJ);if(!up&&!direction&&!chain&&!air&&!dive)return;
 if(a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const pack=air||dive?entry.juggoAir:up?entry.juggoUpU:direction?entry.juggoDirectionJ:entry.juggoChain,hitVO=dive?readJuggoAirUHitVO(pack,a.juggoAirU):air?readJuggoAirJHitVO(pack,a.juggoAirJ):up?readJuggoUpUHitVO(pack,a.juggoUpU):direction?readJuggoDirectionJHitVO(pack,a.juggoDirectionJ):readJuggoChainHitVO(pack,a.candidateJ),m=pack.attackArea(a.frame,a.x,a.y,a.facing),t=bodyOf(b);
 const rect=m&&t&&stockSecondJIntersection(box(m),box(t));return hitVO&&rect?{hitVO,rect,ordinaryBodyHit:true}:null;
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!=="juggo"||owner.slot!=="p2"||victim.id!=="ichigo"||victim.slot!=="p1"||hit.kind!=="hit")return;
 if(owner.active==="juggo-throw"&&!hit.detachedSymbol){
  const state=owner.juggoThrow,vo=hit.hitVO;if(!isJuggoThrow(entry.juggoThrows,state)||owner.frame!==state.frame||throwSamples.get(state)!==vo)return;
  const target={...victim,juggoThrowHold:null,juggoThrowResume:false,juggoThrowToken:null,juggoCatchHold:null,juggoCatchResume:false,xzAirHurt:false},qi=Math.min(300,victim.qi+vo.power*.08);
  if(vo.hurtType===1)return {...beginNarutoZhao3Victim(target,hit),qi};
  if(vo.hitType===11)throwHolds.set(target.juggoThrowToken=Object.freeze({}),entry.juggoThrows);
  return {...beginStockAssistOrdinaryVictim(target,hit,{active:"hurt",hold:Math.max(4,Math.round(vo.hurtTime*.03)+3),holdKey:"juggoThrowHold"}),currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
 }
 const d=downVictim(entry,victim,hit,world);if(d)return d;
 const vo=hit.hitVO,qi=Math.min(300,victim.qi+Math.min(20,vo.power*.08));
 if(owner.active==="juggo-air-u"&&vo===readJuggoAirUHitVO(entry.juggoAir,owner.juggoAirU)||owner.active==="juggo-up-u"&&vo===readJuggoUpUHitVO(entry.juggoUpU,owner.juggoUpU)||skillEnabled(entry,world.mode)&&hit.detachedSymbol===171&&["zh1","zh11"].includes(vo.id)){
  const h=vo.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):beginSasukeXzJ4Hurt(victim,hit);
  return {...h,isAllowBeHit:false,qi};
 }
 if(directionEnabled(entry,world.mode)&&owner.active==="juggo-direction-j"&&vo===readJuggoDirectionJHitVO(entry.juggoDirectionJ,owner.juggoDirectionJ)){
  if(vo.id==="kj2")return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:Math.max(4,Math.round(vo.hurtTime*.03)+3),holdKey:"juggoCatchHold"}),juggoCatchResume:false,currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
  if(vo.id==="kj21")return {...beginNarutoZhao3Victim({...victim,juggoCatchHold:null,juggoCatchResume:false,xzAirHurt:false},hit),qi};
  return;
 }
 if(vo.id!=="k3"||vo!==readJuggoChainHitVO(entry.juggoChain,owner.candidateJ))return;
 return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi};
}
// W+U climbs before it is hittable. A real K1 in that interval must spend
// the received -3 vertical velocity, even while the ordinary hurt cel holds.
const upHurts=new WeakMap();
function airHurtState(e,a,hit){
 const dive=a.active==="juggo-air-u"&&isJuggoAirU(e.juggoAir,a.juggoAirU),air=a.active==="juggo-air-j"&&isJuggoAirJ(e.juggoAir,a.juggoAirJ),native=naturalAirSource(e,a),brake=isJuggoAirDashBrake(e.dash,a),q=brake?a.move.jumpState:native??(dive?a.juggoAirU:air?a.juggoAirJ:a.juggoUpU);if(a.slot!=="p2"||!brake&&a.frame!==q?.frame||!brake&&!native&&!air&&!dive&&(a.active!=="juggo-up-u"||!isJuggoUpU(e.juggoUpU,q)))return;
 if(!a.inAir||hit.kind!=="hit"||hit.attacker!=="p1"||hit.target!=="p2"||hit.hitVO!==readStockFirstJHitVO("ichigo")||hit.hpAfter<=0)return {juggoUpU:null,juggoAirJ:null,juggoAirU:null,...(brake?{juggoDash:interruptJuggoAirDash(e.dash,a),airDash:false,isCross:false,isDashing:false}: {})};
 const keep=Object.freeze({from:native?"jump":a.active,jumpTimes:q.jumpTimes,airHitTimes:q.airHitTimes});upHurts.set(keep,e);
 return {juggoUpU:null,juggoAirJ:null,juggoAirU:null,...(brake?{juggoDash:interruptJuggoAirDash(e.dash,a),airDash:false,isCross:false,isDashing:false}: {}),juggoUpHurt:keep,grounded:false,canBeHit:false,isAllowBeHit:false,isApplyG:true,gravityEnabled:true,
  dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
function stepUpHurt(e,a,c){
 if(c.mode!==40||a.id!=="juggo"||a.slot!=="p2"||a.active!=="candidate-hurt"||upHurts.get(a.juggoUpHurt)!==e)return;
 const phys=stepStockJumpPhysics(createStockJump("juggo",a),{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 const age=a.hurtAge+Number(c.animation),gap=Math.max(0,4-age),frame=hurtFrame+Math.min(7,age);
 const actor={...a,...phys,hurtAge:age,frame,grounded:!phys.inAir,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
 if(age<=a.hurtHold)return actor;
 const walk=createStockWalk("juggo",actor),start=createJumpPreviewState(walk),base={...actor,juggoUpHurt:null,juggoUpHurtResume:true,active:"move",actionState:0,justDefenseFrames:6,hitGap:0,canBeHit:false,isAllowBeHit:false};
 if(!phys.inAir)return {...base,...walk,move:start,grounded:true,actionLabel:"站立",cachedBodyFrame:1,idleFrame:3};
 const move=resumeJumpFromAction(start,{...phys,airHitTimes:a.juggoUpHurt.airHitTimes},c.tick,{fromFrame:frame,jumpTimes:a.juggoUpHurt.jumpTimes,event:"juggo-up-hurt-end"});
 return {...base,...move.actor,move,actionLabel:"落",cachedBodyFrame:null,grounded:false};
}
function prepareHurtResume(e,a,c){return a.juggoUpHurtResume&&c.animation?{...a,juggoUpHurtResume:false,canBeHit:true,isAllowBeHit:true}:a;}
function stepVictim(entry,a,c){
 if(a.slot==="p2")return stepUpHurt(entry,a,c);
 if(!enabled(entry,c.mode)||a.slot!=="p1"||a.id!=="ichigo")return;
 if(a.juggoCatchHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"juggoCatchHold",resumeKey:"juggoCatchResume"});return n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
 if(a.juggoCatchResume&&c.animation)return {...a,juggoCatchResume:false,canBeHit:true,isAllowBeHit:true};
 if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
 if(a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};}
 const n=releaseNarutoZhao3HurtResume(a,c.animation);if(n!==a)return n;
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),buffers={121:entry.firstJ.sound(121),46:entry.movement.sound(46),201:steps[0],202:steps[1],203:steps[2]};
 if(entry.juggoAir)for(const f of [79,84,98,99])buffers[f]=entry.juggoAir.sound(f);
 if(entry.juggoChain)for(const f of [140,164,167])buffers[f]=entry.juggoChain.sound(f);
 if(entry.juggoDirectionJ)for(const f of [197,223,264,284,285])buffers[f]=entry.juggoDirectionJ.sound(f);
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===121||entry.juggoAir&&[79,84,98,99].includes(f)||entry.juggoChain&&[140,164,167].includes(f)||entry.juggoDirectionJ&&[197,223,264,284,285].includes(f)?[f]:[],
  move:a=>a.move?.evidence.event==="launch"?[46]:[15,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
}
const throwSamples=new WeakMap(),throwHolds=new WeakMap();
const stoppedThrow=(entry,a)=>isOriginalJuggoThrows(entry.juggoThrows)&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="hurt"&&a.frame===777&&a.juggoThrowHold!=null&&throwHolds.get(a.juggoThrowToken)===entry.juggoThrows;
const ichigoCatchStopped=(entry,a)=>directionEnabled(entry,40)&&a.juggoCatchHold!=null||stoppedThrow(entry,a);
function throwContact(entry,a,b,c,body){
 if(c.mode!==40||a.active!=="juggo-throw")return;
 const h=sampleJuggoThrow(entry,a,b,body(b),c);if(h)throwSamples.set(a.juggoThrow,h.hitVO);return h;
}
function stepThrowVictim(entry,a,c){
 if(c.mode!==40||a.slot!=="p1"||a.id!=="ichigo"||!isOriginalJuggoThrows(entry.juggoThrows))return {actor:a};
 if(a.juggoThrowHold!=null){
  const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"juggoThrowHold",resumeKey:"juggoThrowResume"});
  if(n.active!=="hurt")return {actor:a,next:{...n,juggoThrowToken:null}};
  return {actor:a,next:c.animation&&stoppedThrow(entry,a)?{...n,frame:777,cachedBodyFrame:777}:n};
 }
 return {actor:a.juggoThrowResume&&c.animation?{...a,juggoThrowResume:false,canBeHit:true,isAllowBeHit:true}:a};
}
const nativeFreeze=(c,e)=>{
 if(c.attacker!=="p2"||c.kind!=="hit"||!Number.isInteger(c.hitType))return null;
 const ok=isOriginalJuggoThrows(e.juggoThrows)&&({sh1:11,sh2:11,sh12:3,sh22:3})[c.id]===c.hitType||isOriginalJuggoAir(e.juggoAir)&&c.id==="tz"&&c.hitType===3||isOriginalJuggoDownU(e.juggoDownU)&&((c.detachedSymbol===213&&c.id==="zh2"&&c.hitType===3)||(c.detachedSymbol===220&&c.id==="zh22"&&c.hitType===7))||isOriginalJuggoChain(e.juggoChain)&&c.id==="k3"&&c.hitType===3||isOriginalJuggoDirectionJ(e.juggoDirectionJ)&&({kj1:3,kj2:11,kj21:0})[c.id]===c.hitType||isOriginalJuggoUpU(e.juggoUpU)&&({zh3:3,zh32:0})[c.id]===c.hitType;
 return ok?stockHitEffectFreezeFrames(c.hitType):null;
};
// No artificial throw/animation: preserve the source's higher priority
// horizontal capture, otherwise ordinary walking J is a legal input.
function pollThrow(e,a,b,i,c,bodyOf,x,clear){
 if(!enabled(e,c.mode)||a.slot!=="p2")return {actor:a};
 const {actor,next:s}=pollJuggoThrow(e,a,b,i,c,bodyOf,x);
 if(s){
  if(s.phase==="idle")return {actor,next:clear({...actor,...s,juggoThrow:null})};
  return {actor,next:{...actor,...s,active:"juggo-throw",candidateJ:null,juggoThrow:s,qi:Math.min(300,a.qi+s.qiDelta),cachedBodyFrame:s.bodyWarm?s.frame:null}};
 }
 const free=a.active==="move"&&!a.move?.jumpState&&a.grounded&&!a.inAir;
 // Horizontal J which was not a legal buffered capture is still the ordinary attack.
 return free&&i.attack&&!i.up&&!i.down&&!i.jump&&(i.left||i.right||i.skill)?{actor,remainingInput:{...i,left:false,right:false,skill:false}}:{actor};
}
const landingAttack=(entry,a)=>a.slot==="p2"&&a.grounded&&isOriginalJuggoMotion(entry.movement)&&isOriginalJuggoFirstJ(entry.firstJ);
const movementOptions=(e,a,c)=>c.mode===40&&a.slot==="p2"&&isOriginalJuggoAir(e.juggoAir)?{roleAirJump:true}:undefined;
export const ground=Object.freeze({dashCross:(e,a)=>a.active==="dash"&&isJuggoAirDashReceipt(e.dash,a.juggoDash)&&a.juggoDash.frame===a.frame,ownsEnergyTick:(a,n)=>n.juggoDash!==a.juggoDash&&hasJuggoAirDashReceipt(n.juggoDash),movementOptions,landingAttack,pollThrow,throwContact,stepThrowVictim,heavyContactFreeze:(c,e)=>nativeFreeze(c,e)===24,noContactFreeze:(c,e)=>nativeFreeze(c,e)===0,airHurtState,prepareHurtResume,reconcileExternalContacts:clearDownHurt,skills:skillEnabled,neutralCast,upperCast,advanceShots,projectileContact,hasDetachedContacts:(e,a,w)=>skillEnabled(e,w.mode)&&(!!a.juggoShots?.length||!!a.juggoAttackers?.length),ichigoCatchStopped,directions:directionEnabled,chainArt,chainOptions,stepGround,body,draw,contact,victimHurt,stepVictim,audio});
