// After an ordinary lethal hit only the original detached #518 may continue.
// Its final Type1 hit has hurtType1 and sends the loser into horizontal flight.
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isNarutoUpperClone,sameNarutoUpperClone,sampleNarutoUpperClone} from "./stock-arcade-naruto-upper-bisha.mjs";
import {startArcadeNarutoUpperBishaFly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
import {advanceArcadeNarutoGroundedOrdinaryDeathActor} from "./stock-arcade-naruto-air-j-death.mjs";
const f=Object.freeze,owners=new WeakSet(),issued=new WeakMap(),spent=new WeakSet(),beaten={uryuu:985,chad:859,ichigo_zero:604};
function ordinary(v){
 return {...v,hp:0,alive:false,isAlive:false,phase:"beaten",flyPhase:null,actionState:21,actionLabel:"被打",frame:beaten[v.id],child:0,age:0,hold:27,catchHeld:false,upperFloorImpact:true,
  cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,isApplyG:true,vecX:0,vecY:2,dampingX:.1,dampingY:.5,
  vec2X:v.vec2X??0,vec2Y:v.vec2Y??0,damping2X:v.damping2X??0,damping2Y:v.damping2Y??0,gravity:4,candidateJ:null,uryuuArrows:f([])};
}
function own(data,a){const actor=f({...a,pose:"ko-hurt",active:"hurt",renderX:a.x,renderY:a.y}),s=f({...data,actor,phase:actor.flyPhase??actor.phase,frame:actor.frame,actionState:actor.actionState});owners.add(s);return s;}
export const ownsNarutoUpperBishaFatal=(s,m=s?.mission,e=s?.candidateEntry)=>owners.has(s)&&s.mode===20&&s.mission===m&&s.candidateEntry===e&&isRoundCandidate(e,s.loserFighterId);
export function beginNarutoUpperBishaFatal({mission,entry,resources,receipts,hit,attacker,victim,clones,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,p=resources?.p1?.narutoUpperBisha,vo=hit?.hitVO,c=clones?.[0],first=vo?.id==="sbs";
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||!isArcadeNarutoPlayer(attacker,mission)||
  autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||!Array.isArray(clones)||clones.length!==1||!isNarutoUpperClone(p,c)||!c.isAttacking||c.symbol!==518||c.frame!==hit?.frame||
  !vo||!(first?c.frame>=8&&c.frame<=45&&vo.hitType===2&&vo.hurtType===0&&vo.hity===2&&vo.hitx===0&&vo.hurtTime===800:vo.id==="sbs2"&&c.frame>=46&&c.frame<=49&&vo.hitType===1&&vo.hurtType===1&&vo.hity===0&&vo.hitx===10)||vo.power!==30||vo.checkDirect!==false||hit.cloneSymbol!==518||hit.hpAfter!==0||hit.hpBefore!==victim?.hp||
  !(victim.hp>0&&victim.hp<=30)||!victim.alive||victim.slot!=="p2"||victim.id!==entry.id||!(attacker.active==="move"&&attacker.pose==="idle"||first&&attacker.active==="naruto-upper-bisha"&&attacker.frame>=791&&attacker.frame<=825)||
  ![attacker,victim].every(a=>!a.isTouchSide&&a.isTouchBottom&&a.grounded&&!a.inAir&&a.x>stage.left&&a.x<stage.right)||victim.y<stage.playerBottom||victim.y>stage.playerBottom+(victim.upperFloorImpact?1:0))return null;
 const a=first?ordinary(victim):startArcadeNarutoUpperBishaFly(victim,hit,{fatal:true});if(!a||!claimBleachNarutoFatal(hit,{mission,resources,receipts,entry,attacker,victim,clone:c}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit,first,lockedFinal:false,count:0,firstClone:c,pack:p},{...a,qi:Math.min(300,victim.qi+2.4),uryuuArrows:f([])});
}
export function advanceNarutoUpperBishaFatal(s,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsNarutoUpperBishaFatal(s))throw Error("Expected original #518 release");
 if(s.phase==="dead")return {state:s,events:[]};
 if(s.first&&!s.lockedFinal){const r=advanceArcadeNarutoGroundedOrdinaryDeathActor(s.actor,s.stage,{animationTick,speedPlus,camera});return {state:own(s,r.actor),events:r.events};}
 const events=[],a=advanceArcadeGroundUFly(s.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},s.stage,
  (symbol,v,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:v.x,y:v.y,shakeY:symbol===543?6:2}));
 return {state:own(s,a),events};
}

export function sampleNarutoUpperBishaLocked(s,clone,attacker){
 if(!ownsNarutoUpperBishaFatal(s)||!s.first||s.lockedFinal||s.phase!=="beaten"||spent.has(s)||!sameNarutoUpperClone(s.firstClone,clone)||!isArcadeNarutoPlayer(attacker,s.mission))return null;
 const v=s.actor;if(v.alive||v.hp!==0||v.inAir||!v.grounded||!v.canBeHit||v.hitGap!==0||v.cachedBodyFrame!==v.frame||v.isTouchSide)return null;
 const b=s.candidateEntry.reactions.bodyArea(v.frame,v.x,v.y,v.facing),r=b&&sampleNarutoUpperClone(s.pack,clone,{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});if(!r)return null;
 const vo=r.hitVO,final=vo.id==="sbs2",hit=f({frame:clone.frame,cloneSymbol:518,hitVO:vo,power:vo.power,hitRect:r.contact,hpBefore:0,hpAfter:0,pushX:vo.hitx*clone.facing});
 const a=final?startArcadeNarutoUpperBishaFly(v,hit,{fatal:true,locked:true}):ordinary(v);if(!a)return null;
 const next=own({...s,count:s.count+1,lockedFinal:final},{...a,qi:Math.min(300,v.qi+vo.power*.08)});
 spent.add(s);issued.set(next,{s,attacker,hit});return f({death:next,hit,final});
}
export function claimNarutoUpperBishaLocked(next,s,a,hit){const p=issued.get(next);if(!p||p.s!==s||p.attacker!==a||p.hit!==hit)return false;issued.delete(next);return true;}
