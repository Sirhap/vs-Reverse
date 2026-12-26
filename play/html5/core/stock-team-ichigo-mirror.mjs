// A signed Mode12 mirror pair or reversed Naruto/Ichigo pair uses the original contact for each actor,
// each side retaining its own actor identity and resource ownership. Ordinary
// #642 F131–132 and #737 F132–133 are supported. Lethal settlement and other actions are not.
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {resolveStockFirstJContact} from "./stock-first-j.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
const f=Object.freeze;
export const isStockTeamExtraBasePair=(a,b)=>a==="ichigo"&&b==="ichigo"||a==="naruto"&&(b==="ichigo"||b==="naruto");
export function createStockTeamBasePairContacts(resources,one,two,oneKey,twoKey){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[0].includes(one)||!resources.teams[1].includes(two)||
    !isStockTeamExtraBasePair(one.id,two.id)||one.pack===two.pack||typeof oneKey!=="symbol"||typeof twoKey!=="symbol"||oneKey===twoKey)return null;
 let lethal=false;
 const same=(a,m,key,slot)=>a.id===m.id&&a.slot===slot&&a.teamActorKey===m.cacheKey&&a.teamActorIdentity===key;
 const sample=a=>({...a,fighterId:a.id,actorSymbol:a.id==="ichigo"?642:737,canBeHit:(a.hitGap??0)===0&&a.canBeHit!==false,defending:false,steel:false,hurtOverride:false,powerRate:1,defenseRate:1,flatDefense:0});
 const ready=a=>a.alive&&a.grounded&&a.cachedBodyFrame===a.frame&&(a.active==="move"&&a.frame===1||a.active==="attack"&&a.actionLabel==="砍1");
 const award=(a,qi)=>({...a,qi:Math.min(300,(a.qi??0)+qi)});
 return f({lethalBoundary:()=>lethal,resolve(a,b,w){
  lethal=false;const result={p1:a,p2:b,contacts:[],freeze:0};
  if(w.mode!==12||!w.animation||!same(a,one,oneKey,"p1")||!same(b,two,twoKey,"p2")||!ready(a)||!ready(b))return result;
  const aa=sample(a),bb=sample(b);
  const strikes=[[a,b,resolveStockFirstJContact({animationTick:true,attacker:aa,victim:bb})],[b,a,resolveStockFirstJContact({animationTick:true,attacker:bb,victim:aa})]];
  if(strikes.some(([, ,hit])=>hit&&hit.hpAfter===0)){lethal=true;return result;}
  for(const [owner,victim,hit] of strikes){
   if(!hit)continue;
   const contact=f({...hit,id:"k1",kind:"hit",attacker:owner.slot,target:victim.slot,sourceFrame:owner.frame,hitType:hit.hitVO.hitType});
   result[victim.slot]=award(applyLocalStockHurt(result[victim.slot],contact),hit.hitVO.power*.08);result[owner.slot]=award(result[owner.slot],hit.hitVO.power*.17);
   result.contacts.push(contact);result.freeze=3;
  }
  return result;
 }});
}
