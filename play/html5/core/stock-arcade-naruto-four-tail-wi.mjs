import {hasFourTailDashBishaGrant,stopFourTailDashForBisha} from "./stock-arcade-naruto-four-tail-dash.mjs";
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailWI} from "./original-naruto-four-tail-wi.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,states=new WeakMap();
export const isFourTailWIChord=k=>k.up&&k.super&&!["down","skill","attack","dash","assist","jump","guard","catch"].some(n=>k[n]);
export const hasFourTailWIGrant=a=>hasFourTailDashBishaGrant(a)||a.active==="naruto-sw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-sw-j"&&a.formCut===4&&a.frame>=222&&a.frame<229;
export const canEnterFourTailWI=(a,k,enabled)=>enabled&&a.actorSymbol===1858&&a.alive&&a.grounded&&!a.inAir&&a.qi>=100&&hasFourTailWIGrant(a)&&isFourTailWIChord(k);
export function stepFourTailWI(a,m,k,c){
 const p=c.resources?.p1?.narutoFourWI,prior=a.active==="naruto-sw-wi"?a.bishaState:null;
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailWI(p)||!isArcadeNarutoPlayer(a,m)||
    !(prior?states.get(prior)===p&&prior.frame===a.frame:canEnterFourTailWI(a,k,c.actionEnabled!==false)))return null;
 const old=prior?.casterOnly? a:resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}});
 const x=old.x+(prior?.casterOnly?0:old.vecX*(c.speedPlus??.5)),frame=(prior?.frame??719)+Number(c.animation),idle=frame===772;
 let casterOnly=prior?.casterOnly??false;if(c.animation&&frame===721)casterOnly=true;else if(c.animation&&frame===742)casterOnly=false;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation&&!prior?.casterOnly));
 const cueFrame=!prior?719:c.animation&&[721,742,747,748].includes(frame)?frame:null;
 const s=f({frame,casterOnly,cueFrame});states.set(s,p);
 const e=c.animation&&!prior?.casterOnly?stepStockGuardEnergyAnimation(old):old;
 return {...e,...(prior?{}:stopFourTailDashForBisha(a,m)),x,active:idle?"naruto-sw-move":"naruto-sw-wi",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"上必杀",actionState:idle?0:frame>=762?40:12,
  bishaState:idle?null:s,fourWI:p,formWalk:idle?createStockWalk("naruto_sw",{...e,x}):a.formWalk,formChild:0,formCut:0,formCue:null,vecX:0,vecY:0,dampingX:0,dampingY:0,
  steel:frame>=743&&frame<762,superSteel:frame>=743&&frame<762,steelContactFlash:false,hitGap:gap,canBeHit:!casterOnly&&gap===0,isAllowBeHit:!casterOnly&&gap===0,
  qi:prior?a.qi:a.qi-100,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+((c.animation&&!prior?.casterOnly)? .2 : 0))};
}
export function readFourTailWIHit(a,m){const p=a.fourWI;if(!isArcadeNarutoPlayer(a,m)||a.active!=="naruto-sw-wi"||states.get(a.bishaState)!==p||a.bishaState.frame!==a.frame||!isOriginalNarutoFourTailWI(p)||a.cachedBodyFrame!==a.frame||a.bishaState.casterOnly)return null;
 const h=p.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
export function applyFourTailWISuperSteel(a,m,vo,rect,frame,extra={}){
 if(!isArcadeNarutoPlayer(a,m)||a.active!=="naruto-sw-wi"||!a.superSteel||states.get(a.bishaState)!==a.fourWI||a.bishaState.frame!==a.frame||a.frame<743||a.frame>=762||!isOriginalNarutoFourTailWI(a.fourWI)||!a.alive||a.inAir||!a.canBeHit||a.hitGap!==0||a.hp<=vo.power*.3)return f({boundary:"naruto-four-tail-wi-steel-unsupported"});
 return applyFourTailSuperSteelDamage(a,vo,rect,frame,extra);
}
// Source FighterMcCtrler.doSteelHurt super-body damage, shared only after
// the active action has validated its own signed root frame.
export function applyFourTailSuperSteelDamage(a,vo,rect,frame,extra={}){
 const hp=a.hp-vo.power*.3,cost=vo.power*.2,energy=Math.max(0,a.energy-cost),qi=Math.min(300,a.qi+Math.min(20,vo.power*.08)),gap=vo.hurtType===1?10:4;
 const hit=f({kind:"steel",attacker:"p2",target:"p1",frame,hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:hp,energyBefore:a.energy,energyAfter:energy,qiBefore:a.qi,qiAfter:qi,actionFrame:a.frame,
  primaryX:a.vecX,vec2X:a.vec2X??0,damping2X:a.damping2X??0,hitGap:gap,hitRect:rect,hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),...extra});
 return f({actor:{...a,hp,energy,energyCooldown:24,energyOverLoad:a.energyOverLoad||a.energy<cost,qi,hitGap:gap,canBeHit:false,isAllowBeHit:false,steelContactFlash:true},hit});
}
