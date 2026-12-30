import {hasOneTailDashBishaGrant,stopOneTailDashForBisha} from "./stock-arcade-naruto-four-tail-dash.mjs";
import {hasOneTailGuardGrant} from "./stock-arcade-naruto-four-tail-guard.mjs";
// Original #1302 ground supers, from 鸣人九尾全动作_19. Motion and hitboxes
// belong to the selected source timeline, not to a display-only character ID.
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isOriginalNarutoOneTailSI} from "./original-naruto-one-tail-si.mjs";
import {applyFourTailSuperSteelDamage} from "./stock-arcade-naruto-four-tail-wi.mjs";
import {isOriginalNarutoOneTailWI} from "./original-naruto-one-tail-wi.mjs";
import {isOriginalNarutoOneTailI} from "./original-naruto-one-tail-i.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,states=new WeakMap(),instances=new WeakMap(),damp=(v,k)=>Math.sign(v)*Math.max(0,Math.abs(v)-k);
export const oneIChord=k=>k.super&&!["up","down","skill","attack","dash","assist","jump","guard","catch"].some(n=>k[n]);
export const oneIGrant=a=>hasOneTailDashBishaGrant(a)||a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&(
 a.active==="naruto-yw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||
 a.active==="naruto-yw-j"&&a.frame>=138&&a.frame<146||
 a.active==="naruto-yw-chain"&&a.actionState===10&&(a.formCut===2&&a.frame>=159&&a.frame<167||a.formCut===3&&a.frame>=181&&a.frame<191));
export const oneWIChord=k=>k.up&&k.super&&!["down","skill","attack","dash","assist","jump","guard","catch"].some(n=>k[n]);
export const oneWIGrant=a=>hasOneTailDashBishaGrant(a)||a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&(a.active==="naruto-yw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-yw-chain"&&a.formCut===4&&a.frame>=210&&a.frame<220);
export const oneSIChord=k=>k.down&&k.super&&!["up","skill","attack","dash","assist","jump","guard","catch"].some(n=>k[n]);
export const oneSIGrant=a=>hasOneTailDashBishaGrant(a)||hasOneTailGuardGrant(a)||a.actorSymbol===1302&&a.alive&&a.grounded&&!a.inAir&&(a.active==="naruto-yw-move"&&a.actionState===0&&a.pose==="idle"||a.active==="naruto-yw-chain"&&a.formCut===3&&a.frame>=181&&a.frame<191);
const neutral=f({active:"naruto-yw-i",key:"formI",resource:"narutoFormI",qualified:isOriginalNarutoOneTailI,grant:oneIGrant,chord:oneIChord,label:"必杀",start:492,stop:583,face:496,resume:523,steelFrom:523,steelUntil:528,end:569,cost:100,cues:[496,507,518,523,525,528,551,558,564]});
const upward=f({active:"naruto-yw-wi",key:"formWI",resource:"narutoFormWI",qualified:isOriginalNarutoOneTailWI,grant:oneWIGrant,chord:oneWIChord,label:"上必杀",start:590,stop:639,face:593,resume:609,steelFrom:610,steelUntil:630,end:630,cost:100,cues:[592,593,607,609,610,613,618,619,630]});
const maximum=f({active:"naruto-yw-si",key:"formSI",resource:"narutoFormSI",qualified:isOriginalNarutoOneTailSI,grant:oneSIGrant,chord:oneSIChord,label:"超必杀",start:656,stop:761,face:658,resume:706,steelFrom:707,steelUntil:747,end:747,cost:300,cues:[658,662,706,707,708,710,711,747]});
const own=(a,m,k)=>a.active===k.active&&isArcadeNarutoPlayer(a,m)&&k.qualified(a[k.key])&&states.get(a.bishaState)===a[k.key]&&a.bishaState.frame===a.frame;
export const sameOneTailICast=(prior,a,m)=>ownsOneI(a,m)&&instances.has(prior)&&instances.get(prior)===instances.get(a.bishaState);
export const ownsOneI=(a,m)=>own(a,m,neutral),ownsOneWI=(a,m)=>own(a,m,upward),ownsOneSI=(a,m)=>own(a,m,maximum);
export const stepOneI=(a,m,k,c,upper=false)=>step(a,m,k,c,upper?upward:neutral);
export const stepOneSI=(a,m,k,c)=>step(a,m,k,c,maximum);
function step(a,m,k,c,profile){
 const p=c.resources?.p1?.[profile.resource],prior=a.active===profile.active?a.bishaState:null;
 if(!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!profile.qualified(p)||!isArcadeNarutoPlayer(a,m)||
    !(prior?own(a,m,profile)&&a[profile.key]===p:profile.grant(a)&&profile.chord(k)&&a.qi>=profile.cost&&c.actionEnabled!==false))return null;
 const frozen=prior?.casterOnly,sp=c.speedPlus??.5,old=frozen?a:resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),
   x=old.x+(frozen?0:(old.vecX+(old.vec2X??0))*sp),frame=(prior?.frame??profile.start)+Number(c.animation),idle=frame===profile.stop;
 let dx=prior?old.vecX:0,brake=prior?old.dampingX:0;
 if(!frozen)dx=damp(dx,brake*sp/.5);
 const cue=c.animation&&profile.cues.includes(frame)?frame:null;
 if(cue===523||cue===528){dx=(cue===523?20:5)*a.facing;brake=0;}if(cue===564)brake=.5;
 const casterOnly=frame>=profile.face&&frame<profile.resume,s=f({frame,casterOnly,cueFrame:cue});states.set(s,p);if(profile===neutral)instances.set(s,prior?instances.get(prior):Object.freeze({}));
 const e=c.animation&&!frozen?stepStockGuardEnergyAnimation(old):old,gap=Math.max(0,(a.hitGap??0)-Number(c.animation&&!frozen)),steel=frame>=profile.steelFrom&&frame<profile.steelUntil;
 return {...e,...(prior?{}:stopOneTailDashForBisha(a,m)),x,active:idle?"naruto-yw-move":profile.active,pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":profile.label,actionState:idle?0:frame>=profile.end?40:profile===maximum?13:12,
  bishaState:idle?null:s,[profile.key]:p,formWalk:idle?createStockWalk("naruto_yw",{...e,x}):a.formWalk,formChild:0,formCut:0,formCue:null,vecX:idle?0:dx,dampingX:idle?0:brake,
  vec2X:frozen?old.vec2X:damp(old.vec2X??0,(old.damping2X??0)*sp/.5),vecY:0,dampingY:0,isApplyG:profile===upward?(idle||frame<592):(!prior&&hasOneTailDashBishaGrant(a)?true:e.isApplyG),steel,superSteel:profile===maximum&&steel,steelContactFlash:false,
  hitGap:gap,canBeHit:!casterOnly&&gap===0,isAllowBeHit:!casterOnly&&gap===0,qi:prior?a.qi:a.qi-profile.cost,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation&&!frozen?.2:0))};
}
export function readOneIHit(a,m){const p=ownsOneI(a,m)?a.formI:ownsOneWI(a,m)?a.formWI:ownsOneSI(a,m)?a.formSI:null;if(!p||a.cachedBodyFrame!==a.frame||a.bishaState.casterOnly)return null;const h=p.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
export function applyOneSISteel(a,m,vo,rect,frame,extra={}){
 if(!ownsOneSI(a,m)||!a.superSteel||a.frame<707||a.frame>=747||!a.alive||a.inAir||!a.canBeHit||a.hitGap!==0||a.hp<=vo.power*.3)return f({boundary:"naruto-one-tail-si-steel-unsupported"});
 return applyFourTailSuperSteelDamage(a,vo,rect,frame,extra);
}
