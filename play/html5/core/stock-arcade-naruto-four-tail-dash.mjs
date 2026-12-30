// Authenticated Naruto transformations share FighterMcCtrler.dash/dashStop.
// Their authored clocks, speeds, shadow stop and grants remain separate.
// FighterMcCtrler.doDash / dash(3) / dashStop, original frame33/40/41/43.
import {isOriginalNarutoFourTailDash} from "./original-naruto-four-tail-dash.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {resumeJumpAfterDash,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {isOriginalNarutoYwDash} from "./original-stock-naruto-yw.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
const f=Object.freeze;
export const isFourTailDashChord=k=>k.dash&&![ "up","down","skill","attack","super","jump","assist","guard","catch"].some(n=>k[n]);
export const canSpendFourTailDash=a=>Number.isFinite(a.energy)&&(a.energy>=20||!a.energyOverLoad);
// doDashAir consumes the remaining jump and 30 stamina, not a second floor dash.
export const hasOneTailAirDashEntry=a=>{const j=a?.move?.jumpState;return a?.actorSymbol===1302&&a.alive&&a.active==="naruto-yw-jump"&&a.inAir&&!a.hitGap&&j?.fighter==="naruto_yw"&&j.frame===a.frame&&j.inAir&&j.horizontalAirGrant&&j.jumpTimes>0;};
export const canSpendOneTailDash=a=>Number.isFinite(a.energy)&&(a.energy>=(a.inAir?30:20)||!a.energyOverLoad);
function dash({symbol,stem,walk,key,resource,start,brake,stand,raw,shadowStop,childAt,owner,isPack,extraEntry=()=>false}){
const stateKey=key+"State",action=stem+"-dash",move=stem+"-move";
const receipts=new WeakMap();
function seal(p,m,s){s=f(s);receipts.set(s,{p,m});return s;}
const owns=(a,m)=>{const s=a?.[stateKey],r=receipts.get(s);return !!r&&isArcadeNarutoPlayer(a,r.m)&&r.p===a[key]&&(!m||r.m===m)&&isPack(r.p)&&s.frame===a.frame;};
const grant=a=>a?.active===action&&owns(a)&&a.frame>=start+1&&a.frame<brake&&a.actionState===15&&a.isDashing===true&&a.grounded&&!a.inAir;
function stop(a,m){
 if(!grant(a)||!owns(a,m))return {};
 return {[stateKey]:seal(a[key],m,{...a[stateKey],phase:"cancel",shadow:false}),isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,isApplyG:true,gravityEnabled:true};
}
const entry=a=>a.actorSymbol===symbol&&a.alive&&a.grounded&&!a.inAir&&!a.hitGap&&(a.active===move&&a.actionState===0&&["idle","walk"].includes(a.pose)||extraEntry(a))||symbol===1302&&hasOneTailAirDashEntry(a);
function step(a,m,k,c){
 const prior=a.active===action,p=c.resources?.p1?.[resource],airborne=!!(symbol===1302&&(prior?a[stateKey]?.airborne:hasOneTailAirDashEntry(a)));
 if(!isArcadeNarutoPlayer(a,m)||!owner(a)||!isPack(p)||
    !(prior?owns(a,m)&&a[key]===p:c.actionEnabled!==false&&entry(a)&&isFourTailDashChord(k)&&(airborne?canSpendOneTailDash(a):canSpendFourTailDash(a))))return null;
 const stageContext={stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}},speed=c.speedPlus??.5;
 const airStart=airborne&&!prior?stepStockJumpPhysics({...a.move.jumpState,x:a.x,y:a.y}, {...stageContext,speedPlus:speed}):null;
 const fixed=airStart?{...a,x:airStart.x,y:airStart.y,isTouchBottom:airStart.isTouchBottom,isTouchSide:airStart.isTouchSide,platformContact:airStart.platformContact}:resolveStagePosition(a,stageContext);
 // If the previous jump velocity already touched the floor, preserve the real landing instead of charging an air dash.
 if(airStart&&!airStart.inAir){const move=resumeJumpFromAction(a.move,airStart,c.tick,{fromFrame:a.frame,jumpTimes:airStart.jumpTimes,event:"land-before-air-dash"}),w=move.actor;return {...a,...w,id:a.id,active:stem+"-jump",move,formWalk:w,formChild:Math.max(0,move.evidence.childFrame-1),actionLabel:"落地",actionState:move.evidence.action??0,grounded:!w.inAir,cachedBodyFrame:w.frame};}
 const x=airStart?fixed.x:fixed.x+(fixed.vecX+(fixed.vec2X??0))*speed,frame=(prior?a.frame:start)+Number(c.animation),idle=frame===stand,launch=frame===start+1&&c.animation;
 const facing=prior||airborne?a.facing:Number(!!k.right)-Number(!!k.left)||a.facing,child=childAt(frame,prior?a[stateKey].child:0,c.animation);
 let vx=prior?Math.sign(fixed.vecX)*Math.max(0,Math.abs(fixed.vecX)-fixed.dampingX*speed/.5):0,damping=prior?fixed.dampingX:0;
 if(launch){vx=raw*facing;damping=0;}if(frame===brake&&c.animation)damping=Math.abs(vx)*.5;
 const phase=idle?"idle":frame===start?"start":frame<brake?"motion":"brake",shadow=frame>start&&frame<shadowStop,gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),cost=airborne?30:20,spend=prior?{}:{energy:Math.max(0,a.energy-cost),energyOverLoad:a.energyOverLoad||a.energy<cost,energyCooldown:24};
 const e=c.animation?stepStockGuardEnergyAnimation({...fixed,...spend}):{...fixed,...spend},state=seal(p,m,{frame:idle?1:frame,child,phase,shadow,launch:!!launch,airborne});
 if(airborne&&idle){const physics={...a.move.jumpState,x,y:e.y,inAir:e.inAir,isTouchBottom:e.isTouchBottom,isTouchSide:e.isTouchSide,platformContact:e.platformContact,facing},move=resumeJumpAfterDash(a.move,physics,c.tick,stand),w=move.actor;return {...e,...w,id:a.id,active:stem+"-jump",move,formWalk:w,formChild:Math.max(0,move.evidence.childFrame-1),[stateKey]:state,actionLabel:"落",actionState:0,grounded:!w.inAir,isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true,dampingX:0,dampingY:0,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:w.frame,hitGap:gap,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};}
 return {...e,x,facing,active:idle?move:action,pose:idle?"idle":"dash",actionLabel:idle?"站立":"瞬步",actionState:frame>=brake?0:15,frame:idle?1:frame,
  [key]:p,[stateKey]:state,...(airStart?{move:{...a.move,jumpState:{...airStart,jumpTimes:0}},inAir:true,grounded:false,isTouchBottom:false}:{}),formWalk:idle?createStockWalk(walk,{...e,x,facing}):a.formWalk,formChild:0,formCut:0,formCue:null,
  vecX:idle?0:vx,vecY:0,dampingX:idle?0:damping,dampingY:0,isDashing:phase==="motion",isCross:phase==="motion",isApplyG:idle,gravityEnabled:idle,
  canBeHit:frame>=brake&&gap===0,isAllowBeHit:frame>=brake&&gap===0,hitGap:gap,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
return [grant,stop,entry,step,(a,m)=>symbol===1302&&a?.active===action&&a.inAir&&a[stateKey]?.airborne===true&&owns(a,m)];
}
export const [hasFourTailDashBishaGrant,stopFourTailDashForBisha,hasFourTailDashEntry,stepFourTailDash]=dash({symbol:1858,stem:"naruto-sw",walk:"naruto_sw",key:"fourDash",resource:"narutoFourDash",start:32,brake:41,stand:43,raw:30,shadowStop:40,childAt:(_,prior,animation)=>(prior+Number(animation))%7,owner:a=>ownsNarutoFourTail(a.fourHandoff,a.fourPack),isPack:isOriginalNarutoFourTailDash});
export const [hasOneTailDashBishaGrant,stopOneTailDashForBisha,hasOneTailDashEntry,stepOneTailDash,ownsOneTailAirDash]=dash({symbol:1302,stem:"naruto-yw",walk:"naruto_yw",key:"formDash",resource:"narutoFormDash",start:37,brake:46,stand:50,raw:25,shadowStop:50,childAt:n=>n<46?(n-37)%6:0,owner:a=>ownsNarutoWankai(a.formHandoff,a.wankaiPack),isPack:isOriginalNarutoYwDash,extraEntry:a=>a.active==="naruto-yw-chain"&&a.formCut===4&&a.frame>=210&&a.frame<220&&a.actionState===10});
