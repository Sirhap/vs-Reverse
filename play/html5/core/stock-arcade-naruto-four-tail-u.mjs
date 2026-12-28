// #1858 neutral U, independent original #1533 projectile.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailU} from "./original-naruto-four-tail-u.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const shots=new WeakMap(),spawned=new WeakSet(),f=Object.freeze;
const seal=(p,v)=>{v=f(v);shots.set(v,p);return v;};
export const isFourTailGroundShot=s=>isOriginalNarutoFourTailU(shots.get(s));
export function canEnterFourTailU(a,k,enabled){
 return enabled&&a.actorSymbol===1858&&a.grounded&&!a.inAir&&a.alive&&k.skill&&
  !["left","right","down","up","jump","dash","super","assist","guard","catch"].some(x=>k[x])&&
  (a.active==="naruto-sw-move"&&!k.attack&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-sw-j"&&a.formCut===1&&a.frame>=136&&a.frame<144);
}
export function stepFourTailU(a,k,c){
 const p=c.resources?.p1?.narutoFourU,prior=a.active==="naruto-sw-u";
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailU(p)||!(prior?a.fourU===p:canEnterFourTailU(a,k,c.actionEnabled!==false)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),x=fixed.x+a.vecX*(c.speedPlus??.5),frame=(prior?a.frame:384)+Number(c.animation),idle=frame===401;
 return {...(c.animation?stepStockGuardEnergyAnimation(fixed):fixed),x,active:idle?"naruto-sw-move":"naruto-sw-u",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"招1",actionState:idle?0:11,
 vecX:0,vecY:0,dampingX:0,dampingY:0,formWalk:idle?createStockWalk("naruto_sw",{...fixed,x}):a.formWalk,formChild:0,formCut:0,fourU:p,
 formCue:c.animation&&frame===389?389:null,fourUFire:c.animation&&frame===389,qi:Math.min(300,a.qi+Number(c.animation&&frame===385)*10),cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function spawnFourTailGroundShot(p,a,m){
 if(!isOriginalNarutoFourTailU(p)||!isArcadeNarutoPlayer(a,m)||a.active!=="naruto-sw-u"||a.frame!==389||!a.fourUFire||spawned.has(a))return null;
 const v=p.frame(389)?.spawn;if(!v)return null;
 spawned.add(a);return seal(p,{symbol:1533,x:a.x+v.x*a.facing,y:a.y+v.y,facing:a.facing,frame:1,left:1,hold:42,vecX:30*a.facing,phase:"flight"});
}
export function advanceFourTailGroundShot(p,s,animation,stage,{speedPlus=.5}={}){
 if(!isOriginalNarutoFourTailU(p)||shots.get(s)!==p)return null;
 let {frame,x,hold,phase,vecX}=s;
 if(phase==="flight"){vecX=Math.sign(vecX)*Math.max(10,Math.abs(vecX)-speedPlus);x+=vecX*speedPlus;if(--hold<=0||x>stage.right+20||x<stage.left-20||s.y>stage.bottom+20)return null;}
 if(animation){frame++;if(phase==="flight"&&frame===4)frame=1;else if(phase==="hit"&&frame===7)return null;}
 return seal(p,{...s,frame,x,hold,vecX,phase});
}
export function sampleFourTailGroundShot(p,s,body){
 if(!isOriginalNarutoFourTailU(p)||shots.get(s)!==p||s.phase!=="flight")return null;
 const contact=stockSecondJIntersection(p.bulletArea(s.x,s.y,s.facing),body);if(!contact)return null;
 return f({contact,updated:seal(p,{...s,left:0,vecX:0,frame:5,phase:"hit"})});
}
