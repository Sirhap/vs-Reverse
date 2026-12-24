// A surviving, grounded J1 or original stamina break whose target still owns the receipt.
// Authoritative caller orders world/animation ticks *after* effect freeze, constraint and push.
import {readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {claimArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {ICHIGO_GUARD_PROFILE,stockGuardRearHit} from "./stock-guard.mjs";
const f=Object.freeze,starts=f({madara:935,pain:1151,konan:946,naruto_xianren:1091,jiraiya:1001,orochimaru:1022,itachi:968,karin:989,sasuke_xz:1312,juggo:1085,temari:978,killerbee:1018,gaara:1005,ichigo:777,sakura:932,sasuke:798,kakashi:1164,lee:987,neji:962});
export function beginArcadeCandidateHurt(args={}){return startHurt(args,false);}
export function beginArcadeForestHurt(args={}){
 const {resources,receipts,mission,entry,victim}=args,fl=victim?.platformContact,tiered=[3,4,5,6].includes(mission?.index);
 if(!isOriginalArcadeSecondFighter(entry,mission?.p2?.fighter)||resources?.p2?.stageTwo!==entry||resources.mission!==mission||
   !ownsStockBattleLoadingReceipts(resources,receipts)||!(tiered?readArcadeTieredSurface(victim,resources.map):fl&&resources.map.stage.floors.includes(fl)&&victim.y===fl.y&&victim.isTouchBottom===false&&victim.inAir===false))return null;
 return startHurt(args,true);
}
function startHurt({hit,victim,entry,mission,guardBreak=false,attacker},forest){
  const chip=hit?.power*.05,extra=hit?.power*.1,cost=Math.min(Math.trunc(hit?.power/5),50);
  if(guardBreak&&(!attacker||victim?.id!=="ichigo"||victim.active!=="guard"||victim.guardProfile!==ICHIGO_GUARD_PROFILE||
    victim.defenseActive!==true||stockGuardRearHit(victim,attacker)||hit?.attacker!==attacker.id||hit.hitVO?.hitType!==2||
    !(victim.energy>=0&&victim.energy<cost&&victim.hp>chip+extra)))return null;
  const hpAfter=guardBreak?victim.hp-chip-extra:hit?.hpAfter;
  const owns=forest?isOriginalArcadeSecondFighter:isOriginalArcadeCandidateEntry;
  if(hit?.target!==victim?.id||!(hpAfter>0)||hit.hpBefore!==victim.hp||hit.hitVO?.hurtType!==0||![1,2].includes(hit.hitVO.hitType)||
     (!forest&&(victim.y!==570||victim.isTouchBottom!==true))||victim.isTouchSide!==hit?.wall||!owns(entry)||
     victim.id==="sakura"&&!entry.actor.reactions||!claimArcadeCandidateHit(hit,mission,entry,victim))return null;
  const start=starts[victim.id],limit=guardBreak?42:Math.max(4,Math.round(hit.hurtTime/1000*30)+3);
  let age=0,state=21,justResumed=false,gap=4,x=victim.x,vecX=guardBreak?Math.min(10,Math.max(5,hit.hitVO.hitx))*attacker.facing:hit.pushX,child=0,frame=start,cached=null,finished=false,retired=false;
  const read=()=>f({id:victim.id,x,y:victim.y,vecX,frame,child,age,hp:hpAfter,actionState:state,hitGap:gap,cachedBodyFrame:cached,
    isAllowBeHit:!gap&&!justResumed,justHurtResume:justResumed,finished,...(guardBreak?{guardBreakHold:Math.max(0,limit-age)}:{})});
  const body=()=>{
    if(retired||!owns(entry)||state!==21||cached!==frame)return null;
    if(forest&&victim.id===entry.id)return entry.reactions.bodyArea(frame,x,victim.y,victim.facing);
    if(victim.id==="sakura")return entry.actor.reactions.body({frame,child,x,y:victim.y,facing:victim.facing});
    if(victim.id==="sasuke")return entry.actor.bodyArea(frame,x,victim.y,victim.facing);
    const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(frame),{x,y:victim.y,facing:victim.facing});
    return r?{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top}:null;
  };
  return f({read,body,step({animation,worldRan,constrainedX=x}={}){
    if(retired||!owns(entry)||typeof animation!=="boolean"||typeof worldRan!=="boolean"||!Number.isFinite(constrainedX))return null;
    if(finished||!worldRan)return read();
    x=constrainedX+vecX*.5;vecX=Math.sign(vecX)*Math.max(0,Math.abs(vecX)-.1);
    if(animation){
      if(justResumed){justResumed=false;finished=true;child=3;cached=1;return read();}
      age++;gap=Math.max(0,gap-1);
      if(age>limit){frame=1;child=2;cached=null;state=0;vecX=0;justResumed=true;}
      else{frame=start+Math.min(age,7);cached=frame;}
    }
    return read();
  },retire(){retired=true;}});
}
