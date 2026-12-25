// #737 招3 first marker uses ordinary hurt; its second uses native hurt-fly.
// When the first is lethal, the remaining second marker can strike the HP-locked
// airborne body and replace the ordinary hurt hold without a second DIE receipt.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayerZhao3,readArcadeNarutoPlayerZhao3Hit} from "./stock-arcade-naruto-player.mjs";
import {startArcadeNarutoZhao3Fly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
import {advanceArcadeNarutoHeavyDeathActor} from "./stock-arcade-naruto-j4-death.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,owners=new WeakSet(),locked=new WeakMap(),spent=new WeakSet(),beaten=f({uryuu:985,chad:859,ichigo_zero:604});
const own=(fields,actor)=>{const d=f({...fields,actor:f(actor),phase:actor.flyPhase??actor.phase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;};
export const ownsArcadeNarutoZhao3Fatal=(d,m=d?.mission,e=d?.candidateEntry)=>owners.has(d)&&d.mode===20&&d.mission===m&&d.candidateEntry===e&&isRoundCandidate(e,d.loserFighterId);
export function beginArcadeNarutoZhao3Fatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||!beaten[victim.id]||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=v?.power)||
   hit.hpAfter!==0||v.isBreakDef||!isArcadeNarutoPlayerZhao3(attacker,mission)||attacker.slot!=="p1"||victim.slot!=="p2"||
   ![attacker,victim].every(a=>!a.isTouchSide&&a.x>stage.left&&a.x<stage.right))return null;
 const first=v.id==="zh3"&&[496,497,498].includes(hit.frame)&&v.power===30&&v.hitType===1&&v.hitx===10&&v.hity===-7&&v.hurtType===0&&v.hurtTime===500&&victim.grounded&&!victim.inAir&&victim.isTouchBottom&&victim.y===stage.playerBottom;
 const second=v.id==="zh32"&&[504,505].includes(hit.frame)&&v.power===60&&v.hitType===3&&v.hitx===8&&v.hity===0&&v.hurtType===1&&v.hurtTime===0&&attacker.inAir&&victim.inAir&&victim.zhao3FirstLaunch&&victim.j4Launch;
 if(!first&&!second)return null;
 const actor=first?{...victim,hp:0,alive:false,isAlive:false,pose:"ko-hurt",active:"hurt",actionState:21,actionLabel:"被打",phase:"beaten",frame:beaten[victim.id],age:0,hold:18,child:0,
   cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,isApplyG:true,gravity:4,vecX:hit.pushX,vecY:-13,dampingX:.1,dampingY:.5,
   vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,frameCallbacks:0,candidateJ:null,j4Launch:true,zhao3FirstLaunch:true}:startArcadeNarutoZhao3Fly(victim,hit,{fatal:true});
 if(!actor||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit,first,lockedSecond:false},
   {...actor,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+v.power*.08),uryuuArrows:f([])});
}
export function advanceArcadeNarutoZhao3Fatal(d,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsArcadeNarutoZhao3Fatal(d))throw Error("Expected signed Naruto up-U death");
 if(d.first&&!d.lockedSecond){const step=advanceArcadeNarutoHeavyDeathActor(d.actor,d.stage,{animationTick,speedPlus,camera});return {state:own(d,step.actor),events:step.events};}
 const events=[],actor=advanceArcadeGroundUFly(d.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},d.stage,
   (symbol,a,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:a.x,y:a.y,shakeY:symbol===543?6:2}));
 return {state:own(d,{...actor,canBeHit:actor.hitGap===0,renderX:actor.x,renderY:actor.y}),events};
}

// GameEndCtrl has already locked HP, but original opposing-pair hit callbacks
// remain active. The second marker may replace the dead first hit's hurt hold.
export function sampleArcadeNarutoZhao3Locked(d,attacker){
 if(!ownsArcadeNarutoZhao3Fatal(d)||!d.first||d.lockedSecond||spent.has(d)||d.phase!=="beaten")return null;
 const victim=d.actor,h=readArcadeNarutoPlayerZhao3Hit(attacker,d.mission);
 if(h?.hitVO?.id!=="zh32"||victim.hp!==0||victim.alive||!victim.inAir||victim.hitGap!==0||!victim.canBeHit||victim.cachedBodyFrame!==victim.frame)return null;
 const b=d.candidateEntry.reactions.bodyArea(victim.frame,victim.x,victim.y,victim.facing);
 const contact=b&&stockSecondJIntersection(h.rect,{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});if(!contact)return null;
 const hit=f({frame:h.frame,hitVO:h.hitVO,power:h.hitVO.power,hpBefore:0,hpAfter:0,hitRect:contact,pushX:h.hitVO.hitx*attacker.facing});
 const actor=startArcadeNarutoZhao3Fly(victim,hit,{fatal:true,locked:true});if(!actor)return null;
 const next=own({...d,lockedSecond:true}, {...actor,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+h.hitVO.power*.08),renderX:actor.x,renderY:actor.y});
 spent.add(d);locked.set(next,{d,attacker,hit});return f({death:next,hit});
}
export function claimArcadeNarutoZhao3Locked(d,prior,attacker,hit){
 const proof=locked.get(d);if(!proof||proof.d!==prior||proof.attacker!==attacker||proof.hit!==hit)return false;
 locked.delete(d);return true;
}
