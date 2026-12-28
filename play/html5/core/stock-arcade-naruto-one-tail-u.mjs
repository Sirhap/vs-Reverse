// #1302 Neutral U: F338–361 two original melee windows, source F351 J grant.
import {isOriginalNarutoOneTailU} from "./original-naruto-one-tail-u.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owned=new WeakMap();
export function ownsOneTailU(a,m){const tag=owned.get(a?.formUState);return isArcadeNarutoPlayer(a,m)&&tag?.m===m&&tag.p===a.formU&&isOriginalNarutoOneTailU(tag.p)&&a.frame===a.formUState.frame&&a.active==="naruto-yw-u";}
export const hasOneTailUToJGrant=(a,m)=>ownsOneTailU(a,m)&&a.frame>=351&&a.frame<358&&a.actionState===11&&a.grounded&&!a.inAir;
export const oneTailUChord=k=>k.skill&&!["left","right","up","down","attack","super","dash","assist","jump","guard","catch"].some(n=>k[n]);
export function canEnterOneTailU(a,k,enabled){return enabled&&a.actorSymbol===1302&&a.active==="naruto-yw-move"&&a.actionState===0&&a.alive&&a.grounded&&!a.inAir&&["idle","walk"].includes(a.pose)&&oneTailUChord(k);}
export function stepOneTailU(a,m,k,c){
 const p=c.resources?.p1?.narutoFormU,prior=a.active==="naruto-yw-u";
 if(!isArcadeNarutoPlayer(a,m)||!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!isOriginalNarutoOneTailU(p)||!(prior?ownsOneTailU(a,m)&&a.formU===p:canEnterOneTailU(a,k,c.actionEnabled!==false)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),x=fixed.x+a.vecX*(c.speedPlus??.5),frame=(prior?a.frame:338)+Number(c.animation),idle=frame===362,gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const e=c.animation?stepStockGuardEnergyAnimation(fixed):fixed,tag=idle?null:f({frame});if(tag)owned.set(tag,{m,p});
 return {...e,x,active:idle?"naruto-yw-move":"naruto-yw-u",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"招1",actionState:idle?0:frame>=358?40:11,
  formWalk:idle?createStockWalk("naruto_yw",{...e,x}):a.formWalk,formJ:null,formChild:0,formCut:0,formU:p,formUState:tag,formCue:c.animation&&[341,342,346].includes(frame)?frame:null,
  vecX:0,vecY:0,dampingX:0,dampingY:0,qi:Math.min(300,a.qi+Number(c.animation&&frame===339)*5),hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function readOneTailUHit(a,m){if(!ownsOneTailU(a,m)||a.cachedBodyFrame!==a.frame)return null;const h=a.formU.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
