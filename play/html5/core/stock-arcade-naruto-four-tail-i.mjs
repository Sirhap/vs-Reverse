import {hasFourTailDashBishaGrant,stopFourTailDashForBisha} from "./stock-arcade-naruto-four-tail-dash.mjs";
// Independent #1858 neutral 必杀 and #1644 projectile lifetime. The two
// bs bullets and the terminal bs1 bullet are distinct source-owned instances.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailI} from "./original-naruto-four-tail-i.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,states=new WeakMap(),shots=new WeakMap(),emitted=new WeakSet();
const own=(p,m,v)=>{v=f(v);shots.set(v,{p,m});return v;};
export const isFourTailIBullet=(s,m)=>isOriginalNarutoFourTailI(shots.get(s)?.p)&&(!m||shots.get(s).m===m);
export const isFourTailIChord=k=>k.super&&!["up","down","skill","attack","dash","assist","jump","guard","catch"].some(n=>k[n]);
export const hasFourTailIGrant=a=>hasFourTailDashBishaGrant(a)||a.active==="naruto-sw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-sw-j"&&(a.formCut===1&&a.frame>=136&&a.frame<144||a.formCut===2&&a.frame>=161&&a.frame<164);
export const canEnterFourTailI=(a,k,enabled)=>enabled&&a.actorSymbol===1858&&a.alive&&a.grounded&&!a.inAir&&a.qi>=100&&hasFourTailIGrant(a)&&isFourTailIChord(k);
export function stepFourTailI(a,m,k,c){
 const p=c.resources?.p1?.narutoFourI,prior=a.active==="naruto-sw-i"?a.bishaState:null;
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailI(p)||!isArcadeNarutoPlayer(a,m)||
    !(prior?states.get(prior)===p&&prior.frame===a.frame:canEnterFourTailI(a,k,c.actionEnabled!==false)))return null;
 const old=prior?.casterOnly?a:resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),speed=c.speedPlus??.5;
 let x=old.x+(prior?.casterOnly?0:(old.vecX+(old.vec2X??0))*speed),vecX=prior?Math.sign(old.vecX)*Math.max(0,Math.abs(old.vecX)-old.dampingX*speed/.5):0,dampingX=prior?old.dampingX:0;
 const frame=(prior?.frame??601)+Number(c.animation),idle=frame===664;
 let casterOnly=prior?.casterOnly??false;if(c.animation&&frame===604)casterOnly=true;else if(c.animation&&frame===630)casterOnly=false;
 const cueFrame=c.animation&&[604,630,631,637,643].includes(frame)?frame:null;
 if([631,637,643].includes(cueFrame)){vecX=-5*a.facing;dampingX=1;}
 const s=f({frame,casterOnly,cueFrame});states.set(s,p);
 const e=c.animation&&!prior?.casterOnly?stepStockGuardEnergyAnimation(old):old,gap=Math.max(0,(a.hitGap??0)-Number(c.animation&&!prior?.casterOnly));
 return {...e,...(prior?{}:stopFourTailDashForBisha(a,m)),x,active:idle?"naruto-sw-move":"naruto-sw-i",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"必杀",actionState:idle?0:frame>=648?40:12,
  bishaState:idle?null:s,fourI:p,formWalk:idle?createStockWalk("naruto_sw",{...e,x}):a.formWalk,formChild:0,formCut:0,formCue:null,vecX:idle?0:vecX,vecY:0,dampingX:idle?0:dampingX,dampingY:0,
  hitGap:gap,canBeHit:!casterOnly&&gap===0,isAllowBeHit:!casterOnly&&gap===0,qi:prior?a.qi:a.qi-100,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+((c.animation&&!prior?.casterOnly)? .2 : 0))};
}
export function spawnFourTailIBullet(p,a,m){
 const s=a.bishaState;if(!isOriginalNarutoFourTailI(p)||!isArcadeNarutoPlayer(a,m)||a.active!=="naruto-sw-i"||states.get(s)!==p||s.frame!==a.frame||s.cueFrame!==a.frame||emitted.has(s))return null;
 const v=p.frame(a.frame)?.spawn;if(!v)return null;emitted.add(s);
 return own(p,m,{symbol:1644,sourceId:v.id,originFrame:a.frame,x:a.x+v.rawX*a.facing+v.outerX,y:a.y+v.rawY+v.outerY,facing:a.facing,vecX:30*a.facing,hold:3600,frame:1,left:1,hp:100,hpMax:100,phase:"flight"});
}
export function advanceFourTailIBullet(p,s,{animation=false,stage,speedPlus=.5}={}){
 const authority=shots.get(s);if(!isOriginalNarutoFourTailI(p)||authority?.p!==p||!stage)return null;
 let {x,frame,hold,phase,vecX,left}=s;
 if(phase!=="hit"){x+=vecX*speedPlus;vecX=Math.sign(vecX)*Math.max(15,Math.abs(vecX)-2*speedPlus);if(--hold<=0||x>stage.right+20||x<stage.left-20||s.y>stage.bottom+20)return null;if(s.y>stage.playerBottom){phase="hit";frame=31;vecX=0;left=0;}}
 if(animation){frame++;if(frame===25){phase="spent";left=0;}if(frame===30||frame===34)return null;}
 return own(p,authority.m,{...s,x,frame,hold,phase,vecX,left});
}
export function sampleFourTailIBullet(p,s,m,body){
 if(!isOriginalNarutoFourTailI(p)||!isFourTailIBullet(s,m)||shots.get(s).p!==p||s.phase!=="flight"||s.left!==1)return null;
 const contact=stockSecondJIntersection(p.bulletArea(s.x,s.y,s.facing),body);if(!contact)return null;
 return f({contact,vo:p.hits[s.sourceId],updated:own(p,m,{...s,left:0,vecX:0,frame:31,phase:"hit"})});
}
