// Non-trade Mode22 terminal ordinary death: zh32 -> Ichigo, never a ground J receipt.
import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {ownsCpuNarutoZhao3} from "./stock-cpu-naruto-zhao3.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
const deaths=new WeakSet(),hits=new WeakSet(),outcome=Object.freeze({winner:2,loser:1,cause:"ko",draw:false,isTimerOver:false});
const own=x=>{deaths.add(x);return Object.freeze(x);};
export const ownsNarutoZhao3Fatal=x=>hits.has(x);
export const ownsNarutoZhao3Death=x=>deaths.has(x);
export function makeNarutoZhao3DeathIssuer(pack,ready){
  if(!isOriginalNarutoZhao3(pack)||typeof ready!=="function")return null;
  return (p1,p2,ctx,{hitVO,hitRect,hitCenter,guarded,chip})=>{
    if(ctx.mode!==22||ctx.allowOrdinaryGroundKo!==true||ctx.animation!==true||ctx.timeoutHpLocked||
       !ownsCpuNarutoZhao3(p2.zhao3State)||p2.zhao3State.frame!==p2.frame||p2.zhao3State.phase!=="zhao3"||
       ![504,505].includes(p2.frame)||hitVO!==pack.frame(p2.frame)?.hit||hitVO.id!=="zh32"||
       p1.hp<=0||p1.hp>(guarded?chip:hitVO.power)||!p1.alive||!p2.alive||p1.allowLoseHP===false||
       !ready(p1,p2,ctx))return null;
    const hit=Object.freeze({kind:"ko",sourceAction:"naruto-zhao3",attacker:"p2",target:"p1",sourceFrame:p2.frame,id:hitVO.id,
      hitVO,hitType:3,effectClass:"XG_qdjx",effectFacing:p2.facing,hitRect:Object.freeze(hitRect),hitCenter,
      hpBefore:p1.hp,hpAfter:0,hpLost:p1.hp,rawDamage:60,firstChip:guarded?chip:0,
      hurtVelocity:Object.freeze({x:hitVO.hitx*p2.facing,y:p1.inAir?-3:0})});
    hits.add(hit);
    const v=beginNarutoZhao3Victim(p1,hit);
    const actor={...v,alive:false,isAlive:false,allowLoseHP:false,hurtHit:hitVO,qi:Math.min(300,(p1.qi??0)+4.8)};
    const ko=own({mode:22,result:outcome,phase:actor.zhao3Victim.phase,actionState:22,frame:actor.frame,actor,
      loserAlive:false,loserHp:0,actionEnabled:false,allowLoseHP:false,loserQiBefore:p1.qi??0,loserFighterId:"ichigo",winnerFighterId:"naruto"});
    let winner=ctx.trackQi?{...p2,qi:Math.min(300,(p2.qi??0)+10.2)}:p2;
    if(p1.isTouchSide&&Math.abs(p1.x-p2.x)<100)winner={...winner,vec2X:-8*p2.facing*1.4,vec2Y:0,damping2X:.3*.5*6,damping2Y:0};
    return {p1:{...actor,koDeath:ko},p2:winner,freeze:24,contacts:[hit],ko};
  };
}
export function advanceNarutoZhao3Death(prior,{animationTick,speedPlus,camera}={}){
  if(!deaths.has(prior))throw new TypeError("Expected a source-authenticated terminal death");
  if(prior.phase==="dead")return {state:prior,events:[]};
  const actor=stepNarutoZhao3Victim(prior.actor,{animation:animationTick,speedPlus,camera});
  const state=own({...prior,actor,phase:actor.zhao3Victim.phase,actionState:actor.actionState,frame:actor.frame});
  const events=actor.zhao3Events.map(e=>({type:"floor-impact",symbolId:e.symbol,soundId:e.soundId,x:e.x,y:e.y,shakeY:2*e.shakeY}));
  return {state,events};
}
