import {hasOneTailGuardGrant} from "./stock-arcade-naruto-four-tail-guard.mjs";
// #1302 down U F366–385; source J3 F181–190 also grants 招2.
import {isOriginalNarutoOneTailDownU} from "./original-naruto-one-tail-down-u.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owned=new WeakMap();
export function ownsOneTailDownU(a,m){const tag=owned.get(a?.formDownUState);return isArcadeNarutoPlayer(a,m)&&tag?.m===m&&tag.p===a.formDownU&&isOriginalNarutoOneTailDownU(tag.p)&&a.frame===a.formDownUState.frame&&a.active==="naruto-yw-down-u";}
export const hasOneTailDownUGrant=a=>hasOneTailGuardGrant(a)||a.active==="naruto-yw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-yw-chain"&&a.formCut===3&&a.frame>=181&&a.frame<191&&a.actionState===10;
export function canEnterOneTailDownU(a,k,enabled){return enabled&&a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&hasOneTailDownUGrant(a)&&k.down&&k.skill&&(a.active==="naruto-yw-chain"||!k.attack)&&!["left","right","up","super","dash","assist","jump","guard","catch"].some(n=>k[n]);}
export function stepOneTailDownU(a,m,k,c){
 const p=c.resources?.p1?.narutoFormDownU,prior=a.active==="naruto-yw-down-u";
 if(!isArcadeNarutoPlayer(a,m)||!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!isOriginalNarutoOneTailDownU(p)||!(prior?ownsOneTailDownU(a,m)&&a.formDownU===p:canEnterOneTailDownU(a,k,c.actionEnabled!==false)))return null;
 const speed=c.speedPlus??.5,base=stepStockJumpPhysics({...a,isFighter:true,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:speed,actorSpeedPlus:speed});
 if(base.inAir)return null;
 const frame=(prior?a.frame:366)+Number(c.animation),idle=frame===386,gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),e=c.animation?stepStockGuardEnergyAnimation(base):base;
 const tag=idle?null:f({frame});if(tag)owned.set(tag,{m,p});
 return {...e,active:idle?"naruto-yw-move":"naruto-yw-down-u",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"招2",actionState:idle?0:frame>=380?40:11,
  formWalk:idle?createStockWalk("naruto_yw",e):a.formWalk,formJ:null,formChild:0,formCut:0,formDownU:p,formDownUState:tag,formCue:c.animation&&[370,372,373].includes(frame)?frame:null,
  vecX:0,vecY:0,dampingX:0,dampingY:0,steel:frame>=371&&frame<380,steelContactFlash:false,qi:Math.min(300,a.qi+Number(c.animation&&frame===367)*10),
  hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function readOneTailDownUHit(a,m){if(!ownsOneTailDownU(a,m)||a.cachedBodyFrame!==a.frame)return null;const h=a.formDownU.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
