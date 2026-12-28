// #1302 W+U F403–431, and original J4 F210–219 grant.
import {isOriginalNarutoOneTailUpU} from "./original-naruto-one-tail-up-u.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owned=new WeakMap();
export function ownsOneTailUpU(a,m){const tag=owned.get(a?.formUpUState);return isArcadeNarutoPlayer(a,m)&&tag?.m===m&&tag.p===a.formUpU&&isOriginalNarutoOneTailUpU(tag.p)&&a.frame===a.formUpUState.frame&&a.active==="naruto-yw-up-u";}
export const hasOneTailUpUGrant=a=>a.active==="naruto-yw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-yw-chain"&&a.formCut===4&&a.frame>=210&&a.frame<220&&a.actionState===10;
export function canEnterOneTailUpU(a,k,enabled){return enabled&&a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&hasOneTailUpUGrant(a)&&k.up&&k.skill&&(a.active==="naruto-yw-chain"||!k.attack)&&!["left","right","down","super","dash","assist","jump","guard","catch"].some(n=>k[n]);}
export function stepOneTailUpU(a,m,k,c){
 const p=c.resources?.p1?.narutoFormUpU,prior=a.active==="naruto-yw-up-u";
 if(!isArcadeNarutoPlayer(a,m)||!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!isOriginalNarutoOneTailUpU(p)||!(prior?ownsOneTailUpU(a,m)&&a.formUpU===p:canEnterOneTailUpU(a,k,c.actionEnabled!==false)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),x=fixed.x+a.vecX*(c.speedPlus??.5),frame=(prior?a.frame:403)+Number(c.animation),idle=frame===432,gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const e=c.animation?stepStockGuardEnergyAnimation(fixed):fixed,tag=idle?null:f({frame});if(tag)owned.set(tag,{m,p});
 return {...e,x,active:idle?"naruto-yw-move":"naruto-yw-up-u",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"招3",actionState:idle?0:11,
  formWalk:idle?createStockWalk("naruto_yw",{...e,x}):a.formWalk,formJ:null,formChild:0,formCut:0,formUpU:p,formUpUState:tag,formCue:c.animation&&[407,411,412,418].includes(frame)?frame:null,
  vecX:0,vecY:0,dampingX:0,dampingY:0,qi:Math.min(300,a.qi+Number(c.animation&&frame===404)*5),hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function readOneTailUpUHit(a,m){if(!ownsOneTailUpU(a,m)||a.cachedBodyFrame!==a.frame)return null;const h=a.formUpU.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
