// R2 ordinary contact/KO adapter. Only actual owned strike consumers can
// change its private score or remember a previous main hit. No caller can
// seed a previous hit, settle a timer, issue a winner/series, or start R3.
import {readStockArcadeBleachOrdinaryRoundRole,readStockArcadeBleachOrdinaryRoundSource,qualifyStockArcadeBleachOrdinaryGroundK1} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {qualifyArcadeRenjiSecondCpuWallK1} from "./stock-arcade-bleach-second-round-enrollment.mjs";
import {beginArcadeRenjiSecondGroundKo} from "./stock-normal-j-ko.mjs";
import {createArcadeBleachNarutoStrike,ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {claimArcadeRenjiSecondCpuWallMelee,isArcadeNarutoPlayer,readArcadeNarutoPlayerJ,retainArcadeNarutoGauges,stepArcadeNarutoPlayer,captureArcadeNarutoRender} from "./stock-arcade-naruto-player.mjs";
import {addStockSingleArcadeHitScore,addStockSingleArcadeRoundEndScore} from "./stock-single-arcade-score.mjs";
import {stockHitEffectFreezeFrames,stockContactEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
const f=Object.freeze,idle=f({action:"idle",left:false,right:false});
const qi=(a,power,rate)=>Math.min(300,a.qi+Math.min(rate===.17?15:20,power*rate));

export function createArcadeRenjiSecondKoAdapter({resources,receipts,clock,playBuffer}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage;
 const role=readStockArcadeBleachOrdinaryRoundRole({mission,entry,resources,receipts});
 if(!role||
   typeof clock?.snapshot!=="function"||!Number.isSafeInteger(mission.score)||mission.score<0)return null;
 // The same private strike lane must mint and consume every source contact.
 // Host uses this returned lane for actor construction and sampling.
 const lane=createArcadeBleachNarutoStrike({resources,receipts});if(!lane)return null;
 const enrollment=()=>readStockArcadeBleachOrdinaryRoundRole({mission,entry,resources,receipts})===role;
 const naruto=a=>isArcadeNarutoPlayer(a,mission)&&a.actorSymbol===737;
 const enemy=a=>ownsBleachArcadeTarget(a,{mission,entry,resources,receipts})&&a.actorSymbol===role.death.actorSymbol;
 const retain=(a,v)=>naruto(a)?retainArcadeNarutoGauges(a,mission,v):enemy(a)?lane.retainGauges(a,v):null;
 // GameState.resetFight reuses FighterMain, so the preceding event survives
 // intra-stage round resets; a new R2 session constructs a fresh adapter.
 let score=mission.score,lastMainHitVO=null;
 const active=ctx=>enrollment()&&ctx?.actionEnabled===true&&ctx.animation===true&&ctx.arcadeMission===mission&&ctx.stage===stage&&
   clock.snapshot().isTimerOver===false;
 const scoreHit=(n,hit,actionState)=>addStockSingleArcadeHitScore(n,{mode:20,keyMode:mission.keyMode,
   ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:actionState,hitVO:hit.hitVO});
 function consumePlayerContact(hit,p1,p2,ctx){
  if(!active(ctx)||!naruto(p1)||!enemy(p2)||!hit||hit.hitVO!==readArcadeNarutoPlayerJ(p1,mission)?.hitVO||
    hit.hitVO.id!=="k1"||hit.power!==20||hit.frame!==p1.frame||hit.hpBefore!==p2.hp)return null;
  // beHit must go through source defense before classifying raw damage as
  // lethal. Both lane methods consume the actual one-shot contact.
  const g=lane.beginGuardContact(hit,p2);
  if(g?.boundary)return f({boundary:g.boundary});
  if(!g&&hit.hpAfter===0)return f({fatal:true});
  const damaged=g?.actor??lane.beginHurt(hit,p2);
  if(!damaged||!enemy(damaged))return null;
  const a=retain(p1,{qi:qi(p1,hit.power,.17)}),b=g?damaged:retain(damaged,{qi:qi(damaged,hit.power,.08)});
  if(!a||!b||!naruto(a)||!enemy(b))return null;
  const row=g?.row??f({kind:"hit",attacker:"p1",target:"p2",frame:hit.frame,hitVO:hit.hitVO,hpBefore:hit.hpBefore,hpAfter:hit.hpAfter,
    hitType:hit.hitVO.hitType,hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2})});
  // FighterMain.hit records lastHitVO even on a source guard. ROUND_END's
  // synchronous DIE sees the preceding record, not the current lethal hit.
  score=scoreHit(score,hit,b.actionState);lastMainHitVO=hit.hitVO;
  return f({p1:a,p2:b,contacts:f([row]),freeze:stockContactEffectFreezeFrames(row)});
 }
 function consumeCpuWall(counter,attacker,victim,ctx){
  if(role.id!=="renji"||!active(ctx)||!enemy(attacker)||!naruto(victim)||!naruto(counter?.actor)||counter.actor.hp!==counter.hit?.hpAfter||
    !(counter.hit?.hpAfter>0))return null;
  const hit=counter.hit,recoil=qualifyArcadeRenjiSecondCpuWallK1({mode:20,stage,attacker,victim,hit});
  if(!recoil||!claimArcadeRenjiSecondCpuWallMelee(counter,{mission,entry,resources,receipts,attacker,victim}))return null;
  const owner=retain(attacker,{qi:qi(attacker,hit.hitVO.power,.17),vec2X:recoil.x,vec2Y:recoil.y,damping2X:recoil.dampingX,damping2Y:0});
  const row=f({...hit,wall:true,wallRecoil:recoil});
  return f({p1:counter.actor,p2:owner,contacts:f([row]),freeze:stockContactEffectFreezeFrames(row)});
 }
 function consumeFatal(hit,winner,loser,ctx){
  if(!active(ctx)||!((naruto(winner)&&enemy(loser))||(enemy(winner)&&naruto(loser))))return null;
  const seat=winner.slot==="p1"?1:2;
  if(!["renji","ichigo_wanjie"].includes(role.id)&&seat!==1)return null;
  const death=beginArcadeRenjiSecondGroundKo({mission,entry,resources,receipts,hit,attacker:winner,victim:loser,
    autoEndRoundAble:ctx.actionEnabled,endLocked:false,isTimerOver:clock.snapshot().isTimerOver});
  if(!death)return null;
  const vo=hit.hitVO,scoreBefore=score,priorId=lastMainHitVO?.id??null;
  if(seat===1){
    score=addStockSingleArcadeRoundEndScore(score,{mode:20,keyMode:mission.keyMode,winnerTeam:1,loserHp:0,
      p1Hp:winner.hp,p1HpMax:winner.hpMax,lastMainHitIdAtDie:priorId});
  }
  const dieScore=score;
  const recoil=death.wallRecoil;
  const a=retain(winner,{qi:qi(winner,vo.power,.17),...(recoil?{vec2X:recoil.x,vec2Y:recoil.y,damping2X:recoil.dampingX,damping2Y:0}:{})}),b=retain(loser,{hp:0,alive:false,isAlive:false,
    actionState:21,active:"hurt",pose:"ko-hurt",frame:death.frame,phase:death.phase,vecX:death.hurtVelocity.x,vecY:0,
    candidateJ:null,cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,qi:qi(loser,vo.power,.08)});
  if(!a||!b||!(seat===1?naruto(a)&&enemy(b):enemy(a)&&naruto(b)))throw Error("Lost signed R2 fatal actor ownership");
  if(seat===1){score=scoreHit(score,hit,b.actionState);lastMainHitVO=vo;}
  const row=f({kind:"ko",attacker:seat===1?"p1":"p2",target:seat===1?"p2":"p1",frame:hit.frame,hitVO:vo,
    hpBefore:hit.hpBefore,hpAfter:0,hitType:vo.hitType,...(recoil?{wall:true,wallRecoil:recoil,hurtVelocity:death.hurtVelocity}:{}),hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2}),
    scoreProof:f({priorMainHitIdAtDie:priorId,targetActionState:b.actionState,before:scoreBefore,afterDie:dieScore,afterMainHit:score})});
  return f({p1:seat===1?a:b,p2:seat===1?b:a,ko:death,contacts:f([row]),freeze:stockHitEffectFreezeFrames(vo.hitType)});
 }
 function advanceWinner(a,b,ctx){
  if(!enrollment()||a?.alive!==true||b?.alive!==false||a.actionState===61||!(naruto(a)||enemy(a)))return null;
  const context={...ctx,mode:20,stage,resources,receipts,arcadeMission:mission,actionEnabled:false};
  if(naruto(a)){
    const r=stepArcadeNarutoPlayer(a,mission,b,{},context);
    return !r||r.boundary||r.shot?null:captureArcadeNarutoRender(r.actor,mission);
  }
  const n=lane.advance(a,b,idle,context);
  if(role.id==="ichigo_wanjie"&&ctx.animation&&n?.candidateJ?.soundFrame)playBuffer?.(entry.firstJ.sound(n.candidateJ.soundFrame));
  return n?lane.capture(n):null;
 }
 return f({lane,consumePlayerContact,consumeCpuWall,consumeFatal,advanceWinner,read:()=>f({score,lastMainHitId:lastMainHitVO?.id??null})});
}
