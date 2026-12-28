import {hasFourTailGuardGrant} from "./stock-arcade-naruto-four-tail-guard.mjs";
// Source ground 招2 F403–426. Neutral S+U or the actual J3 F179–184 grant.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailDownU} from "./original-naruto-four-tail-down-u.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
export const hasFourTailDownUGrant=a=>hasFourTailGuardGrant(a)||a.active==="naruto-sw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||
 a.active==="naruto-sw-j"&&a.formCut===3&&a.frame>=179&&a.frame<185&&a.actionState===10;
export function canEnterFourTailDownU(a,keys,enabled){
 return enabled&&a.actorSymbol===1858&&a.grounded&&!a.inAir&&a.alive&&hasFourTailDownUGrant(a)&&keys.down&&keys.skill&&
   (a.active==="naruto-sw-j"||!keys.attack)&&!["left","right","up","super","jump","dash","assist","guard","catch"].some(k=>keys[k]);
}
export function stepFourTailDownU(a,keys,c){
 const pack=c.resources?.p1?.narutoFourDownU,prior=a.active==="naruto-sw-down-u",enabled=c.actionEnabled!==false;
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailDownU(pack)||!(prior?a.fourDownU===pack:canEnterFourTailDownU(a,keys,enabled)))return null;
 if(prior&&enabled&&a.frame>=421&&keys.dash)return null; // distinct sourced dash grant
 const speed=c.speedPlus??.5,base=stepStockJumpPhysics({...a,isFighter:true,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:speed,actorSpeedPlus:speed}),
  frame=(prior?a.frame:403)+Number(c.animation),idle=frame===426,gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 if(base.inAir)return null;
 const e=c.animation?stepStockGuardEnergyAnimation(base):base;
 return {...e,active:idle?"naruto-sw-move":"naruto-sw-down-u",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"招2",actionState:idle?0:frame>=421?40:11,
  vecX:0,vecY:0,dampingX:0,formWalk:idle?createStockWalk("naruto_sw",e):a.formWalk,formChild:0,formCut:0,fourDownU:pack,
  steel:frame>=404&&frame<=410,steelContactFlash:false,formCue:c.animation&&[409,410].includes(frame)?frame:null,qi:Math.min(300,a.qi+Number(c.animation&&frame===404)*10),
  hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,
  fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
