// Original single ACRADE scoring, source arithmetic only. These functions
// neither authorize a contact/DIE nor manufacture a result receipt. Callers
// must dispatch each actual, source-owned event exactly once.
const asInt=value=>value|0; // GameData.score:int, HitVO.power -> local int
const bisha=id=>typeof id==="string"&&id.includes("bs"); // HitVO.isBisha
const validId=id=>id===null||typeof id==="string";
// The existing host has other, not-yet-source-correct score amounts
// (e.g. boosted damage and combined KO awards). Preserve those amounts;
// only restore the original int assignment after EACH award, never cast
// an already fractional historical total and call it source-accurate.
export function addStockSingleArcadeLegacyScore(score,amount,keyMode){
  if(!Number.isInteger(score)||score!==asInt(score)||![0,1].includes(keyMode)||!Number.isFinite(amount))
    throw new TypeError("Expected original Single Arcade int score and key mode");
  return asInt(score+amount*(keyMode===0?1:.8));
}
const add=(score,amount,keyMode)=>addStockSingleArcadeLegacyScore(score,asInt(amount),keyMode);

// GameLogic.hitTarget (178–194), FighterEventCtrl.onHitTarget (119–125)
// and GameLogic.addScoreByHitTarget (202–234). The original addHits key
// is FighterMain.id (UUID from BaseGameSprite), but score reads key 1.
// Normal fighters cannot create that numeric-key entry: no combo bonus.
export function addStockSingleArcadeHitScore(score,{mode,keyMode,ownerTeam,ownerIsFighter,targetIsFighter,targetActionState,hitVO}={}){
  if(mode!==20||ownerTeam!==1||ownerIsFighter!==true||targetIsFighter!==true||![21,22].includes(targetActionState))return score;
  if(!hitVO||!validId(hitVO.id)||!Number.isFinite(hitVO.power)||hitVO.power<0||
     typeof hitVO.isBreakDef!=="boolean"||!Number.isInteger(hitVO.hurtType))
    throw new TypeError("Expected original HIT_TARGET HitVO");
  let amount=asInt(hitVO.power);
  if(bisha(hitVO.id))amount=asInt(amount*2);
  if(hitVO.id==="sh1"||hitVO.id==="sh2")amount=asInt(amount+500);
  if(hitVO.isBreakDef)amount=asInt(amount+200);
  if(hitVO.hurtType===1)amount=asInt(amount+200);
  return add(score,amount,keyMode);
}

// GameCtrl.doGameEnd (484–504) and GameLogic.addScoreByKO (236–250).
// checkHit calls victim.beHit first: synchronous DIE precedes attacker.hit,
// so use the PREVIOUS main fighter lastHitVO at DIE, not the lethal HitVO.
// Bullet/FighterAttacker/Assister.hit forward HIT_TARGET to the owner without
// assigning FighterMain.lastHitVO. Caller retains that actual main-hit id.
export function addStockSingleArcadeRoundEndScore(score,{mode,keyMode,winnerTeam,loserHp,p1Hp,p1HpMax,lastMainHitIdAtDie}={}){
  if(mode!==20||winnerTeam!==1)return score;
  if(!Number.isFinite(loserHp))throw new TypeError("Expected source loser HP");
  if(loserHp>0)return score;
  if(![p1Hp,p1HpMax].every(Number.isFinite)||p1Hp<0||p1HpMax<=0||p1Hp>p1HpMax||!validId(lastMainHitIdAtDie))
    throw new TypeError("Expected original round-end snapshot at DIE");
  if(bisha(lastMainHitIdAtDie))score=add(score,2000,keyMode);
  return add(score,p1Hp===p1HpMax?20000:3000,keyMode);
}
