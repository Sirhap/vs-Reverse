// Non-trade Mode22 招3 death: full impact or the first defense debit.
import {isZeroHpGuardSurvivor} from "./stock-guard.mjs";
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
    const mid=hitVO?.id==="zh3"&&[496,497,498].includes(p2.frame);
    const end=hitVO?.id==="zh32"&&[504,505].includes(p2.frame);
    if(ctx.mode!==22||ctx.allowOrdinaryGroundKo!==true||ctx.animation!==true||ctx.timeoutHpLocked||
       !ownsCpuNarutoZhao3(p2.zhao3State)||p2.zhao3State.frame!==p2.frame||p2.zhao3State.phase!=="zhao3"||
       (!mid&&!end)||hitVO!==pack.frame(p2.frame)?.hit||(mid&&(p1.vec2Y??0)>5)||
       (!Number.isFinite(p1.hp)||(p1.hp<=0&&!isZeroHpGuardSurvivor(p1)))||p1.hp>(guarded?chip:hitVO.power)||!p1.alive||!p2.alive||p1.allowLoseHP===false||
       !ready(p1,p2,ctx))return null;
    const hit=Object.freeze({kind:"ko",sourceAction:"naruto-zhao3",attacker:"p2",target:"p1",sourceFrame:p2.frame,id:hitVO.id,
      hitVO,hitType:hitVO.hitType,effectClass:mid?"XG_kan2":"XG_qdjx",effectFacing:p2.facing,hitRect:Object.freeze(hitRect),hitCenter,
      hpBefore:p1.hp,hpAfter:0,hpLost:p1.hp,rawDamage:hitVO.power,firstChip:guarded?chip:0,
      hurtVelocity:Object.freeze({x:hitVO.hitx*p2.facing,y:mid?(p1.inAir?-10:-13):p1.inAir?-3:0})});
    hits.add(hit);
    const v=beginNarutoZhao3Victim(p1,hit);
    const actor={...v,alive:false,isAlive:false,allowLoseHP:false,hurtHit:hitVO,qi:Math.min(300,(p1.qi??0)+hitVO.power*.08),
      vec2X:p1.vec2X??0,vec2Y:p1.vec2Y??0,damping2X:p1.damping2X??0,damping2Y:p1.damping2Y??0};
    const ko=own({mode:22,result:outcome,phase:actor.zhao3Victim.phase,sourceStage:mid?"mid":"terminal",actionState:actor.actionState,frame:actor.frame,actor,
      loserAlive:false,loserHp:0,actionEnabled:false,allowLoseHP:false,loserQiBefore:p1.qi??0,loserFighterId:"ichigo",winnerFighterId:"naruto"});
    let winner=ctx.trackQi?{...p2,qi:Math.min(300,(p2.qi??0)+hitVO.power*.17)}:p2;
    if(p1.isTouchSide&&Math.abs(p1.x-p2.x)<100)winner={...winner,vec2X:-hitVO.hitx*p2.facing*1.4,vec2Y:0,damping2X:.3*.5*6,damping2Y:0};
    return {p1:{...actor,koDeath:ko},p2:winner,freeze:mid?3:24,contacts:[hit],ko};
  };
}
export function advanceNarutoZhao3Death(prior,{animationTick,speedPlus,camera}={}){
  if(!deaths.has(prior))throw new TypeError("Expected a source-authenticated terminal death");
  // F814/dead is visually stopped, but an undestroyed FighterMain still runs
  // BaseGameSprite velocity and renderEnergy until the round actually resets.
  const actor=stepNarutoZhao3Victim(prior.actor,{animation:animationTick,speedPlus,camera});
  const state=own({...prior,actor,phase:actor.zhao3Victim.phase,actionState:actor.actionState,frame:actor.frame});
  const events=actor.zhao3Events.map(e=>e.type==="death-voice"?e:{type:"floor-impact",symbolId:e.symbol,soundId:e.soundId,x:e.x,y:e.y,shakeY:2*e.shakeY});
  return {state,events};
}
