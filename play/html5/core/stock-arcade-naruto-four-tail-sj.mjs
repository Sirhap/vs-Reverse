import {hasFourTailGuardGrant} from "./stock-arcade-naruto-four-tail-guard.mjs";
// Signed ground S+J action, with host-owned copies retaining the source receipt.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailSJ} from "./original-naruto-four-tail-sj.mjs";
import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const owned=new WeakMap(),f=Object.freeze;
const seal=(p,m,v)=>{v=f(v);owned.set(v,{p,m});return v;};
export const ownsFourTailSJ=(a,p,m)=>owned.get(a)?.p===p&&owned.get(a)?.m===m&&isOriginalNarutoFourTailSJ(p);
export function canEnterFourTailSJ(a,k,enabled){
 return enabled&&a.actorSymbol===1858&&a.grounded&&!a.inAir&&a.alive&&(hasFourTailGuardGrant(a)||a.active==="naruto-sw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose))&&k.down&&k.attack&&
 !["left","right","up","skill","jump","dash","super","assist","guard","catch"].some(x=>k[x]);
}
export function stepFourTailSJ(a,target,k,c,{mission,entry,resources,receipts,pack:sourcePack}){
 const p=sourcePack,prior=a.active==="naruto-sw-sj";
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailSJ(p)||!ownsBleachArcadeTarget(target,{mission,entry,resources,receipts})||
 !(prior?(ownsFourTailSJ(a,p,mission)||isArcadeNarutoPlayer(a,mission)&&ownsFourTailSJ(a.sjSource,p,mission)&&a.sjSource.frame===a.frame):isArcadeNarutoPlayer(a,mission)&&canEnterFourTailSJ(a,k,c.actionEnabled!==false)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),speed=c.speedPlus??.5;
 let x=fixed.x+a.vecX*speed,y=fixed.y,facing=a.facing,vecX=prior?Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX*speed/.5):0,dampingX=prior?a.dampingX:0;
 const frame=(prior?a.frame:310)+Number(c.animation),idle=frame===345,cur=p.frame(frame),events=[];
 if(c.animation){
  if(frame===312){vecX=-30*facing;dampingX=0;events.push("dash","shadow");}
  if(frame===318){vecX=0;dampingX=0;}
  if(frame===324){x=target.x-150*facing;y=target.y;facing=x<target.x?1:-1;events.push("target");}
  if(frame===325){vecX=30*facing;dampingX=0;events.push("slowDown");}
  if(frame===333){dampingX=2;events.push("endShadow");}
 }
 return seal(p,mission,{...(c.animation?stepStockGuardEnergyAnimation(fixed):fixed),sjSource:null,x,y,facing,active:idle?"naruto-sw-move":"naruto-sw-sj",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"砍技1",actionState:idle?0:frame>=338?40:11,
 vecX:idle?0:vecX,vecY:0,dampingX:idle?0:dampingX,dampingY:0,formWalk:idle?createStockWalk("naruto_sw",{...fixed,x,y,facing}):a.formWalk,formChild:0,formCut:0,fourSJ:p,sjEvents:f(events),
 sjShadow:!idle&&frame>=312&&frame<333,qi:Math.min(300,a.qi+Number(c.animation&&frame===311)*10),bodyAvailable:idle||!!cur?.body,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))});
}
export function readFourTailSJHit(a,p,m){if(!(ownsFourTailSJ(a,p,m)||isArcadeNarutoPlayer(a,m)&&ownsFourTailSJ(a.sjSource,p,m)&&a.sjSource.frame===a.frame)||a.active!=="naruto-sw-sj"||a.cachedBodyFrame!==a.frame)return null;
 const h=p.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
