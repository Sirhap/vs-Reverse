// Original #1858 瞬步, signed independently from #737 and #1302.
// FighterMcCtrler.doDash / dash(3) / dashStop, original frame33/40/41/43.
import {isOriginalNarutoFourTailDash} from "./original-naruto-four-tail-dash.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const f=Object.freeze,receipts=new WeakMap();
function seal(p,m,s){s=f(s);receipts.set(s,{p,m});return s;}
const owns=(a,m)=>{const s=a?.fourDashState,r=receipts.get(s);return !!r&&isArcadeNarutoPlayer(a,r.m)&&r.p===a.fourDash&&(!m||r.m===m)&&isOriginalNarutoFourTailDash(r.p)&&s.frame===a.frame;};
export const hasFourTailDashBishaGrant=a=>a?.active==="naruto-sw-dash"&&owns(a)&&a.frame>=33&&a.frame<41&&a.actionState===15&&a.isDashing===true&&a.grounded&&!a.inAir;
export function stopFourTailDashForBisha(a,m){
 if(!hasFourTailDashBishaGrant(a)||!owns(a,m))return {};
 return {fourDashState:seal(a.fourDash,m,{...a.fourDashState,phase:"cancel",shadow:false}),isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,isApplyG:true,gravityEnabled:true};
}
export const isFourTailDashChord=k=>k.dash&&![ "up","down","skill","attack","super","jump","assist","guard","catch"].some(n=>k[n]);
export const hasFourTailDashEntry=a=>a.actorSymbol===1858&&a.active==="naruto-sw-move"&&a.actionState===0&&a.alive&&a.grounded&&!a.inAir&&["idle","walk"].includes(a.pose)&&!a.hitGap;
export const canSpendFourTailDash=a=>Number.isFinite(a.energy)&&(a.energy>=20||!a.energyOverLoad);
export function stepFourTailDash(a,m,k,c){
 const prior=a.active==="naruto-sw-dash",p=c.resources?.p1?.narutoFourDash;
 if(!isArcadeNarutoPlayer(a,m)||!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailDash(p)||
    !(prior?owns(a,m)&&a.fourDash===p:c.actionEnabled!==false&&hasFourTailDashEntry(a)&&isFourTailDashChord(k)&&canSpendFourTailDash(a)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),speed=c.speedPlus??.5;
 const x=fixed.x+(fixed.vecX+(fixed.vec2X??0))*speed,frame=(prior?a.frame:32)+Number(c.animation),idle=frame===43,launch=frame===33&&c.animation;
 const facing=prior?a.facing:Number(!!k.right)-Number(!!k.left)||a.facing,child=((prior?a.fourDashState.child:0)+Number(c.animation))%7;
 let vx=prior?Math.sign(fixed.vecX)*Math.max(0,Math.abs(fixed.vecX)-fixed.dampingX*speed/.5):0,damping=prior?fixed.dampingX:0;
 if(launch){vx=30*facing;damping=0;}if(frame===41&&c.animation)damping=Math.abs(vx)*.5;
 const phase=idle?"idle":frame===32?"start":frame<41?"motion":"brake",shadow=phase==="motion"&&frame<40,gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),spend=prior?{}:{energy:Math.max(0,a.energy-20),energyOverLoad:a.energyOverLoad||a.energy<20,energyCooldown:24};
 const e=c.animation?stepStockGuardEnergyAnimation({...fixed,...spend}):{...fixed,...spend},state=seal(p,m,{frame:idle?1:frame,child,phase,shadow,launch:!!launch});
 return {...e,x,facing,active:idle?"naruto-sw-move":"naruto-sw-dash",pose:idle?"idle":"dash",actionLabel:idle?"站立":"瞬步",actionState:frame>=41?0:15,frame:idle?1:frame,
  fourDash:p,fourDashState:state,formWalk:idle?createStockWalk("naruto_sw",{...e,x,facing}):a.formWalk,formChild:0,formCut:0,formCue:null,
  vecX:idle?0:vx,vecY:0,dampingX:idle?0:damping,dampingY:0,isDashing:phase==="motion",isCross:phase==="motion",isApplyG:idle,gravityEnabled:idle,
  canBeHit:frame>=41&&gap===0,isAllowBeHit:frame>=41&&gap===0,hitGap:gap,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
