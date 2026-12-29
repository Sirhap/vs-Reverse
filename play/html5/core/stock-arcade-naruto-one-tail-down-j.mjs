import {hasOneTailGuardGrant} from "./stock-arcade-naruto-four-tail-guard.mjs";
// #1302 砍技1 F224–241; independently authored F181–190 砍3 grant.
import {isOriginalNarutoOneTailDownJ} from "./original-naruto-one-tail-down-j.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owned=new WeakMap();
export function ownsOneTailDownJ(a,m){const tag=owned.get(a?.formDownJState);return isArcadeNarutoPlayer(a,m)&&tag?.m===m&&tag.p===a.formDownJ&&isOriginalNarutoOneTailDownJ(tag.p)&&a.frame===a.formDownJState.frame&&a.active==="naruto-yw-down-j";}
export const hasOneTailDownJGrant=a=>hasOneTailGuardGrant(a)||a.active==="naruto-yw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-yw-chain"&&a.formCut===3&&a.frame>=181&&a.frame<191&&a.actionState===10;
export function canEnterOneTailDownJ(a,k,enabled){return enabled&&a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&hasOneTailDownJGrant(a)&&k.down&&k.attack&&!["left","right","up","skill","super","dash","assist","jump","guard","catch"].some(n=>k[n]);}
export function stepOneTailDownJ(a,m,k,c){
 const p=c.resources?.p1?.narutoFormDownJ,prior=a.active==="naruto-yw-down-j";
 if(!isArcadeNarutoPlayer(a,m)||!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!isOriginalNarutoOneTailDownJ(p)||!(prior?ownsOneTailDownJ(a,m)&&a.formDownJ===p:canEnterOneTailDownJ(a,k,c.actionEnabled!==false)))return null;
 const speed=c.speedPlus??.5,base=stepStockJumpPhysics({...a,isFighter:true,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:speed,actorSpeedPlus:speed});
 if(base.inAir)return null;
 const frame=(prior?a.frame:224)+Number(c.animation),idle=frame===242,gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),e=c.animation?stepStockGuardEnergyAnimation(base):base,tag=idle?null:f({frame});
 if(tag)owned.set(tag,{m,p});
 const launch=c.animation&&frame===229,brake=c.animation&&frame===235;
 return {...e,active:idle?"naruto-yw-move":"naruto-yw-down-j",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"砍技1",actionState:idle?0:11,
  formWalk:idle?createStockWalk("naruto_yw",e):a.formWalk,formJ:null,formChild:0,formCut:0,formDownJ:p,formDownJState:tag,formCue:launch?229:null,
  vecX:idle||!prior?0:launch?15*a.facing:e.vecX,vecY:0,dampingX:idle||!prior||launch?0:brake?1:e.dampingX,dampingY:0,steel:frame>=229&&frame<235,steelContactFlash:false,qi:Math.min(300,a.qi+Number(c.animation&&frame===225)*10),
  hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function readOneTailDownJHit(a,m){if(!ownsOneTailDownJ(a,m)||a.cachedBodyFrame!==a.frame)return null;const h=a.formDownJ.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
