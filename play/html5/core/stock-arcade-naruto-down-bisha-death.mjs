// Detached original #581 Type5 final strike, distinct from neutral I and W+I.
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isNarutoDownBishaChild,sameNarutoDownBishaChild,sampleNarutoDownBishaChild} from "./stock-arcade-naruto-down-bisha-clock.mjs";
import {startArcadeNarutoDownBishaFly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
import {advanceArcadeNarutoGroundedOrdinaryDeathActor} from "./stock-arcade-naruto-air-j-death.mjs";
const f=Object.freeze,owned=new WeakSet(),issued=new WeakMap(),spent=new WeakSet(),beaten={uryuu:985,chad:859,ichigo_zero:604};
function ordinary(v){return {...v,hp:0,alive:false,isAlive:false,phase:"beaten",flyPhase:null,actionState:21,actionLabel:"被打",frame:beaten[v.id],child:0,age:0,hold:27,catchHeld:false,cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,isApplyG:true,
 vecX:0,vecY:0,dampingX:.1,dampingY:.5,vec2X:v.vec2X??0,vec2Y:v.vec2Y??0,damping2X:v.damping2X??0,damping2Y:v.damping2Y??0,gravity:4,candidateJ:null,uryuuArrows:f([])};}

function own(s,a){const actor=f({...a,pose:"ko-hurt",active:"hurt",renderX:a.x,renderY:a.y}),v=f({...s,actor,phase:a.flyPhase??a.phase,frame:a.frame,actionState:a.actionState});owned.add(v);return v;}
export const ownsNarutoDownBishaFatal=(s,m=s?.mission,e=s?.candidateEntry)=>owned.has(s)&&s.mode===20&&s.mission===m&&s.candidateEntry===e&&isRoundCandidate(e,s.loserFighterId);
export function beginNarutoDownBishaFatal({mission,entry,resources,receipts,hit,attacker,victim,clones,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,p=resources?.p1?.narutoDownBisha,c=clones?.[0],vo=hit?.hitVO,first=vo?.id==="cbs4";
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!isArcadeNarutoPlayer(attacker,mission)||
 autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||clones?.length!==1||!isNarutoDownBishaChild(p,c)||!c.frameCached||!(first?c.frame>=2&&c.frame<=31:[32,33,34,35].includes(c.frame))||c.frame!==hit?.frame||hit.cloneSymbol!==581||
 !vo||!(first?vo.power===50&&vo.hitType===4&&vo.hurtType===0&&vo.hitx===0&&vo.hurtTime===800:vo.id==="cbs"&&vo.power===100&&vo.hitType===5&&vo.hurtType===1&&vo.hitx===20)||vo.hity!==0||vo.isBreakDef!==false||hit.hpAfter!==0||hit.hpBefore!==victim.hp||
 victim.id!==entry.id||victim.slot!=="p2"||!victim.alive||victim.inAir||!victim.grounded||victim.isTouchSide||!(victim.hp>0&&victim.hp<=vo.power)||
 !(first&&attacker.active==="naruto-down-bisha"&&attacker.frame>=991||attacker.active==="naruto-down-bisha-self"||attacker.active==="move"&&attacker.pose==="idle"))return null;
 const a=first?ordinary(victim):startArcadeNarutoDownBishaFly(victim,hit,{fatal:true});if(!a||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim,clone:c}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit,first,firstClone:c,count:0,lockedFinal:false},{...a,qi:Math.min(300,victim.qi+vo.power*.08),uryuuArrows:f([])});
}
export function advanceNarutoDownBishaFatal(s,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsNarutoDownBishaFatal(s))throw Error("Expected original #581 lethal contact");
 if(s.phase==="dead")return {state:s,events:[]};
 if(s.first&&!s.lockedFinal){const r=advanceArcadeNarutoGroundedOrdinaryDeathActor(s.actor,s.stage,{animationTick,speedPlus,camera});return {state:own(s,r.actor),events:r.events};}
 const events=[],a=advanceArcadeGroundUFly(s.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},s.stage,
  (symbol,v,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:v.x,y:v.y,shakeY:symbol===543?6:2}));
 return {state:own(s,a),events};
}

export function sampleNarutoDownBishaLocked(s,c,attacker){
 if(!ownsNarutoDownBishaFatal(s)||!s.first||s.lockedFinal||spent.has(s)||!sameNarutoDownBishaChild(s.firstClone,c)||s.phase!=="beaten"||!isArcadeNarutoPlayer(attacker,s.mission))return null;
 const v=s.actor;if(v.alive||v.hp!==0||v.inAir||!v.grounded||!v.canBeHit||v.hitGap!==0||v.cachedBodyFrame!==v.frame||v.isTouchSide)return null;
 const b=s.candidateEntry.reactions.bodyArea(v.frame,v.x,v.y,v.facing),r=b&&sampleNarutoDownBishaChild(c,{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});if(!r)return null;
 const vo=r.vo,final=vo.id==="cbs",hit=f({frame:c.frame,cloneSymbol:581,hitVO:vo,power:vo.power,hitRect:r.rect,hpBefore:0,hpAfter:0,pushX:vo.hitx*c.facing});
 const a=final?startArcadeNarutoDownBishaFly(v,hit,{fatal:true,locked:true}):ordinary(v);if(!a)return null;
 const next=own({...s,lockedFinal:final,count:s.count+1},{...a,qi:Math.min(300,v.qi+vo.power*.08)});
 spent.add(s);issued.set(next,{s,attacker,hit});return f({death:next,hit,final});
}
export function claimNarutoDownBishaLocked(next,s,a,hit){const p=issued.get(next);if(!p||p.s!==s||p.attacker!==a||p.hit!==hit)return false;issued.delete(next);return true;}
