// #642 receiving #602 砍4. Ordinary hurtType0; no fabricated knockdown.
import {appendStockHurtDamage,stockTeamSasukeVictimProfile} from "./stock-naruto-zhao3-victim.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {isOriginalSasukeEncounter} from "./original-stock-sasuke-encounter.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_FRAMES as J,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
const leeHurtSources=new WeakSet(),renjiHurtSources=new WeakSet(),sasukeHurtSources=new WeakSet(),sasukeRenjiUpJHurtSources=new WeakSet();
export function beginStockSasukeRenjiDownUHurt(encounter,a,hit){
 const vo=hit?.hitVO,x=hit?.hurtVelocity?.x,y=hit?.hurtVelocity?.y;
 if(!isOriginalSasukeEncounter(encounter)||a?.id!=="sasuke"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==548||
    !a.alive||!a.grounded||a.inAir||hit?.kind!=="hit"||hit.attacker!=="p1"||hit.target!=="p2"||hit.detachedSymbol!==283||
    vo?.id!=="zh2"||vo.power!==110||vo.hitType!==6||vo.hurtType!==0||vo.hurtTime!==800||Math.abs(x)!==4||
    y!==-16||hit.hpBefore!==a.hp||hit.hpAfter!==a.hp-110||hit.hpAfter<=0)return null;
 const token=Object.freeze({});sasukeHurtSources.add(token);
 return {...beginSasukeXzJ4Hurt({...a,candidateJ:null},hit),frame:798,sasukeRenjiHurtSource:token,isAllowBeHit:false,currentHurtDamage:appendStockHurtDamage(a,hit)};
}
export function beginStockSasukeRenjiUpJHurt(encounter,a,hit){
 const vo=hit?.hitVO,x=hit?.hurtVelocity?.x,y=hit?.hurtVelocity?.y;
 const continuation=ownsStockSasukeRenjiUpJHurt(a)&&a.active==="hurt"&&a.inAir===true&&a.grounded===false&&a.frame>=798&&a.frame<=805&&a.cachedBodyFrame===a.frame&&a.hitGap===0&&a.canBeHit===true&&a.isAllowBeHit===true;
 if(!isOriginalSasukeEncounter(encounter)||a?.id!=="sasuke"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==548||
    !a.alive||!(continuation||a.grounded&&!a.inAir)||hit?.kind!=="hit"||hit.attacker!=="p1"||hit.target!=="p2"||
    ![259,260,261,262,263,264,265,266].includes(hit.sourceFrame)||vo?.id!=="kj2"||vo.power!==50||
    vo.hitType!==1||vo.hurtType!==0||vo.hurtTime!==450||x!==0||y!==(continuation?-10:-13)||hit.hpBefore!==a.hp||hit.hpAfter!==a.hp-50||hit.hpAfter<=0)return null;
 const token=Object.freeze({});sasukeHurtSources.add(token);sasukeRenjiUpJHurtSources.add(token);
 return {...beginSasukeXzJ4Hurt({...a,candidateJ:null},hit),frame:798,sasukeRenjiHurtSource:token,isAllowBeHit:false,currentHurtDamage:appendStockHurtDamage(a,hit)};
}
export function ownsStockSasukeRenjiUpJHurt(a){return a?.id==="sasuke"&&sasukeRenjiUpJHurtSources.has(a.sasukeRenjiHurtSource);}
export function ownsStockSasukeRenjiHurt(a){return a?.id==="sasuke"&&sasukeHurtSources.has(a.sasukeRenjiHurtSource);}

export const beginStockLeeSuperChainHurt=(encounter,a,hit)=>beginStockCandidateSuperChainHurt(encounter,a,hit,"lee");
export const beginStockRenjiSuperChainHurt=(encounter,a,hit)=>beginStockCandidateSuperChainHurt(encounter,a,hit,"renji");
function beginStockCandidateSuperChainHurt(encounter,a,hit,role){
 const vo=hit?.hitVO,f=hit?.sourceFrame,x=hit?.hurtVelocity?.x,y=hit?.hurtVelocity?.y;
 const cbs1=f>=669&&f<=671&&vo?.id==="cbs1"&&vo.power===100&&vo.hitType===9&&Math.abs(x)===10&&y===(a?.inAir?-12:-15);
 const cbs2=[691,692,693,700,701,702,709,710,711,718,719,720].includes(f)&&vo?.id==="cbs2"&&vo.power===30&&vo.hitType===1&&Math.abs(x)===1&&y===(a?.inAir?-7:-10);
 const cbs3=[725,726].includes(f)&&vo?.id==="cbs3"&&vo.power===55&&vo.hitType===6&&Math.abs(x)===3&&y===(a?.inAir?-3:0);
 if(stockTeamSasukeVictimProfile(encounter,a)!==role||
    !a.alive||hit?.kind!=="hit"||hit.attacker!=="p2"||hit.target!=="p1"||vo?.hurtType!==0||
    hit.hpBefore!==a.hp||hit.hpAfter!==a.hp-vo.power||hit.hpAfter<=0||!(cbs1||cbs2||cbs3))return null;
 const token=Object.freeze({}),lee=role==="lee";(lee?leeHurtSources:renjiHurtSources).add(token);
 return {...beginSasukeXzJ4Hurt({...a,candidateJ:null,...(lee?{}:{renjiDownU:null})},hit),frame:lee?987:1035,
    [lee?"leeSuperHurtSource":"renjiSuperHurtSource"]:token,isAllowBeHit:false,currentHurtDamage:appendStockHurtDamage(a,hit)};
}
export function ownsStockRenjiSuperHurt(a){return a?.id==="renji"&&renjiHurtSources.has(a.renjiSuperHurtSource);}
export function ownsStockLeeSuperHurt(a){return a?.id==="lee"&&leeHurtSources.has(a.leeSuperHurtSource);}
export function beginSasukeXzJ4Hurt(a,hit){
 return {...applyLocalStockHurt(a,hit),xzAirHurt:true,canBeHit:false,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
  gravity:a.gravity??4,isApplyG:true,isFighter:true,isAlive:true,platformContact:a.platformContact??null};
}
function idle(a){
 const standing=createStockWalk(a.id,a);
 return {...a,...standing,xzAirHurt:false,...(ownsStockLeeSuperHurt(a)?{leeSuperHurtSource:null,sasukeSuperHurtHit:null,isAllowBeHit:true,currentHurtDamage:0}:{}),...(ownsStockRenjiSuperHurt(a)?{renjiSuperHurtSource:null,sasukeSuperHurtHit:null,isAllowBeHit:true,currentHurtDamage:0}:{}),...(ownsStockSasukeRenjiHurt(a)?{sasukeRenjiHurtSource:null,isAllowBeHit:true,currentHurtDamage:0}:{}),inAir:false,grounded:true,active:"move",actionState:0,actionLabel:"站立",move:createJumpPreviewState(standing),
  idleFrame:2,childFrame:0,cachedBodyFrame:null,hitGap:0,canBeHit:true,justDefenseFrames:6};
}
export function stepSasukeXzJ4Hurt(a,{camera,stage,animation,speedPlus=.5}){
 const lee=ownsStockLeeSuperHurt(a),renji=ownsStockRenjiSuperHurt(a),sasuke=ownsStockSasukeRenjiHurt(a),frames=lee||renji||sasuke?STOCK_JUMP_PROFILES[a.id].frames:J,hurtStart=lee?987:renji?1035:sasuke?798:777;
 const n=stepStockJumpPhysics(a,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},speedPlus});
 n.grounded=!n.inAir;
 if(a.active==="hurt"&&animation){
  const age=a.hurtAge+1,frame=hurtStart+Math.min(age,7),hitGap=Math.max(0,4-age);
  if(age>a.hurtHold){
   if(!n.inAir)return idle(n);
   return {...n,active:"xz-hurt-fall",pose:"jump",frame:frames.fall,childFrame:2,actionLabel:"落",actionState:0,vecX:0,cachedBodyFrame:null,canBeHit:false};
  }
  Object.assign(n,{hurtAge:age,frame,cachedBodyFrame:frame,hitGap,canBeHit:hitGap===0,...(lee||renji||sasuke?{isAllowBeHit:hitGap===0}:{})});
 }
 if(a.active==="xz-hurt-fall"&&!n.inAir)Object.assign(n,{active:"xz-hurt-land",frame:frames.land,childFrame:0,actionLabel:"落地",vecX:0,vecY:0});
 if(animation&&n.active==="xz-hurt-land"&&++n.frame>=frames.landIdleCallback)return idle(n);
 if(animation&&n.active==="xz-hurt-fall")n.childFrame=n.childFrame%4+1;
 return n;
}
