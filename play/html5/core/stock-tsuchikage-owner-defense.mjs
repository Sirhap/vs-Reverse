// Original FighterBuffVO stores resumeValue and 5*FPS_GAME (=300)
// actual owner render callbacks; BaseGameSprite.loseHp scales damage by 2-defenseRate.
import {isTrainingTsuchikageAssistResources} from "./original-training-tsuchikage-assist-resources.mjs";
const owned=new WeakMap(),F=Object.freeze;
export function grantTsuchikageDefense(pack,owner,prior){
 if(!isTrainingTsuchikageAssistResources(pack)||owner?.slot!=="p1"||owner.id!=="ichigo"||!owner.alive)return null;
 if(prior&&owned.get(prior)!==pack)return null;
 const buff=F({ownerId:"p1",resumeValue:1,defenseRate:1.3,remaining:300});owned.set(buff,pack);return buff;
}
export function stepTsuchikageDefense(pack,buff){
 if(!buff||owned.get(buff)!==pack||!isTrainingTsuchikageAssistResources(pack))return null;
 if(buff.remaining===0)return buff;const remaining=buff.remaining-1,b=F({...buff,remaining,defenseRate:remaining?1.3:1});owned.set(b,pack);return b;
}
// The admitted ordinary Mode40 lane has the actual opposing Naruto J1 contact
// receipt. Original loseHp changes HP only, not hitVO power, hit gap, hurt, qi,
// or source audiovisuals. Apply the owner buff to that genuine receipt once.
export function applyTsuchikageOwnerDefense(pack,buff,pair){
 if(!isTrainingTsuchikageAssistResources(pack)||owned.get(buff)!==pack||buff.remaining<=0||pair.p1?.id!=="ichigo"||pair.p2?.id!=="naruto")return pair;
 const c=pair.contacts.find(c=>c.kind==="hit"&&c.attacker==="p2"&&c.target==="p1"&&c.hitVO?.id==="k1"&&c.hitVO.power===20&&c.rawDamage===20&&[132,133].includes(c.sourceFrame));
 if(!c||!Number.isFinite(c.hpBefore)||pair.p1.hp!==c.hpAfter||c.ownerDefenseRate!==undefined)return pair;
 const damage=Math.min(c.hpBefore,c.rawDamage*(2-buff.defenseRate)),hpAfter=c.hpBefore-damage;
 const receipt=F({...c,hpAfter,hpLost:damage,ownerDefenseRate:buff.defenseRate,damageScale:2-buff.defenseRate});
 return {...pair,p1:{...pair.p1,hp:hpAfter},contacts:pair.contacts.map(x=>x===c?receipt:x)};
}
