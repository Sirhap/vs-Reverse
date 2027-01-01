// Bounded adaptation of a verified unguarded Ichigo J1/J2 contact. HitVO
// retains original power for charge/hurt calculations; only getDamage's
// authored multiplier changes. Guard and boosted lethal paths are separate.
export function applyStockKonOwnerPower(hit,buff){
  return scale(hit,buff,hit?.hitVO?.id==="k1"?40:hit?.hitVO?.id==="k2"?50:0);
}
export function applyBankaiKonOwnerPower(hit,buff){
  return scale(hit,buff,["k1","k2"].includes(hit?.hitVO?.id)?30:0);
}
function scale(hit,buff,base){
  if(!hit||buff?.ownerId!=="p1"||buff.finished||buff.attackRate!==1.3||buff.resumeValue!==1||
    !Number.isInteger(buff.remaining)||buff.remaining<1||buff.remaining>300)return null;
  if(!base||hit.hitVO.power!==base||hit.rawDamage!==base||!Number.isFinite(hit.hpBefore))return null;
  const damage=Math.trunc(base*buff.attackRate);
  if(hit.hpBefore<=damage)return null;
  return Object.freeze({...hit,hitVO:Object.freeze({...hit.hitVO,powerRate:buff.attackRate}),
    rawDamage:damage,hpAfter:hit.hpBefore-damage,hpLost:damage,
    ownerQiDelta:Math.min(15,base*.17),targetQiDelta:Math.min(20,base*.08),ownerAttackRate:buff.attackRate});
}
