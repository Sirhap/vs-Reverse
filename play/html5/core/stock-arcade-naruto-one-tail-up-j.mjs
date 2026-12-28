// #1302 砍技2 F254–285; only the current signed victim's kj2 hurt enters F287.
import {isOriginalNarutoOneTailUpJ} from "./original-naruto-one-tail-up-j.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owned=new WeakMap();
export function ownsOneTailUpJ(a,m){const tag=owned.get(a?.formUpJState);return isArcadeNarutoPlayer(a,m)&&tag?.m===m&&tag.p===a.formUpJ&&isOriginalNarutoOneTailUpJ(tag.p)&&a.frame===a.formUpJState.frame&&a.active==="naruto-yw-up-j";}
export const hasOneTailUpJGrant=a=>a.active==="naruto-yw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-yw-chain"&&a.formCut===2&&a.frame>=159&&a.frame<167&&a.actionState===10;
export function canEnterOneTailUpJ(a,k,enabled){return enabled&&a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&hasOneTailUpJGrant(a)&&k.up&&k.attack&&!["left","right","down","skill","super","dash","assist","jump","guard","catch"].some(n=>k[n]);}
export function stepOneTailUpJ(a,m,v,k,c){
 const p=c.resources?.p1?.narutoFormUpJ,prior=a.active==="naruto-yw-up-j";
 if(!isArcadeNarutoPlayer(a,m)||!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!isOriginalNarutoOneTailUpJ(p)||!(prior?ownsOneTailUpJ(a,m)&&a.formUpJ===p:canEnterOneTailUpJ(a,k,c.actionEnabled!==false)))return null;
 const speed=c.speedPlus??.5,base=stepStockJumpPhysics({...a,isFighter:true,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:speed,actorSpeedPlus:speed});
 if(base.inAir)return null;
 let frame=(prior?a.frame:254)+Number(c.animation);
 const authority={mission:m,entry:c.resources.p2.stageTwo,resources:c.resources,receipts:c.receipts};
 if(c.animation&&frame===270&&ownsBleachArcadeTarget(v,authority)&&v.active==="hurt"&&v.lastHurtId==="kj2")frame=287;
 const idle=frame===286||frame===309,gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),e=c.animation?stepStockGuardEnergyAnimation(base):base,tag=idle?null:f({frame});
 if(tag)owned.set(tag,{m,p});
 const launch=c.animation&&frame===289,action=frame>=287?"砍技2HIT":"砍技2",state=frame>=296||frame>=272&&frame<286?40:11;
 return {...e,active:idle?"naruto-yw-move":"naruto-yw-up-j",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":action,actionState:idle?0:state,
  formWalk:idle?createStockWalk("naruto_yw",e):a.formWalk,formJ:null,formChild:0,formCut:0,formUpJ:p,formUpJState:tag,formCue:c.animation&&[261,263,288].includes(frame)?frame:null,
  vecX:idle||!prior?0:launch?15*a.facing:e.vecX,vecY:0,dampingX:idle||!prior?0:launch?1.5:e.dampingX,dampingY:0,qi:Math.min(300,a.qi+Number(c.animation&&frame===255)*10),
  hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function readOneTailUpJHit(a,m){if(!ownsOneTailUpJ(a,m)||a.cachedBodyFrame!==a.frame)return null;const h=a.formUpJ.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
