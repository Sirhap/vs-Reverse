// #1302 root neutral 必杀; matches 鸣人九尾全动作_19 F496..583.
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isOriginalNarutoOneTailWI} from "./original-naruto-one-tail-wi.mjs";
import {isOriginalNarutoOneTailI} from "./original-naruto-one-tail-i.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,states=new WeakMap(),damp=(v,k)=>Math.sign(v)*Math.max(0,Math.abs(v)-k);
export const oneIChord=k=>k.super&&!["up","down","skill","attack","dash","assist","jump","guard","catch"].some(n=>k[n]);
export const oneIGrant=a=>a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&(
 a.active==="naruto-yw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||
 a.active==="naruto-yw-j"&&a.frame>=138&&a.frame<146||
 a.active==="naruto-yw-chain"&&a.actionState===10&&(a.formCut===2&&a.frame>=159&&a.frame<167||a.formCut===3&&a.frame>=181&&a.frame<191));
export const oneWIChord=k=>k.up&&k.super&&!["down","skill","attack","dash","assist","jump","guard","catch"].some(n=>k[n]);
export const oneWIGrant=a=>a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&(a.active==="naruto-yw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-yw-chain"&&a.formCut===4&&a.frame>=210&&a.frame<220);
export const ownsOneWI=(a,m)=>a.active==="naruto-yw-wi"&&isArcadeNarutoPlayer(a,m)&&isOriginalNarutoOneTailWI(a.formWI)&&states.get(a.bishaState)===a.formWI&&a.bishaState.frame===a.frame;
export const ownsOneI=(a,m)=>a.active==="naruto-yw-i"&&isArcadeNarutoPlayer(a,m)&&isOriginalNarutoOneTailI(a.formI)&&states.get(a.bishaState)===a.formI&&a.bishaState.frame===a.frame;
export function stepOneI(a,m,k,c,upper=false){
 const active=upper?"naruto-yw-wi":"naruto-yw-i",key=upper?"formWI":"formI",p=c.resources?.p1?.[upper?"narutoFormWI":"narutoFormI"],prior=a.active===active?a.bishaState:null;
 if(!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!(upper?isOriginalNarutoOneTailWI:isOriginalNarutoOneTailI)(p)||!isArcadeNarutoPlayer(a,m)||
 !(prior?(upper?ownsOneWI:ownsOneI)(a,m)&&p===a[key]:(upper?oneWIGrant(a)&&oneWIChord(k):oneIGrant(a)&&oneIChord(k))&&a.qi>=100&&c.actionEnabled!==false))return null;
 const frozen=prior?.casterOnly,sp=c.speedPlus??.5,old=frozen?a:resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),
  x=old.x+(frozen?0:(old.vecX+(old.vec2X??0))*sp),frame=(prior?.frame??(upper?590:492))+Number(c.animation),idle=frame===(upper?639:583);
 let dx=prior?old.vecX:0,brake=prior?old.dampingX:0;
 if(!frozen)dx=damp(dx,brake*sp/.5);
 const cue=c.animation&&(upper?[592,593,607,609,610,613,618,619,630]:[496,507,518,523,525,528,551,558,564]).includes(frame)?frame:null;
 if(cue===523||cue===528){dx=(cue===523?20:5)*a.facing;brake=0;}if(cue===564)brake=.5;
 const casterOnly=upper?frame>=593&&frame<609:frame>=496&&frame<523,s=f({frame,casterOnly,cueFrame:cue});states.set(s,p);
 const e=c.animation&&!frozen?stepStockGuardEnergyAnimation(old):old,gap=Math.max(0,(a.hitGap??0)-Number(c.animation&&!frozen));
 return {...e,x,active:idle?"naruto-yw-move":active,pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":upper?"上必杀":"必杀",actionState:idle?0:frame>=(upper?630:569)?40:12,
  bishaState:idle?null:s,[key]:p,formWalk:idle?createStockWalk("naruto_yw",{...e,x}):a.formWalk,formChild:0,formCut:0,formCue:null,vecX:idle?0:dx,dampingX:idle?0:brake,
  vec2X:frozen?old.vec2X:damp(old.vec2X??0,(old.damping2X??0)*sp/.5),vecY:0,dampingY:0,isApplyG:upper?(idle||frame<592):e.isApplyG,steel:upper?frame>=610&&frame<630:frame>=523&&frame<528,steelContactFlash:false,
  hitGap:gap,canBeHit:!casterOnly&&gap===0,isAllowBeHit:!casterOnly&&gap===0,qi:prior?a.qi:a.qi-100,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation&&!frozen?.2:0))};
}
export function readOneIHit(a,m){const p=ownsOneI(a,m)?a.formI:ownsOneWI(a,m)?a.formWI:null;if(!p||a.cachedBodyFrame!==a.frame||a.bishaState.casterOnly)return null;const h=p.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
