// A signed Mode12 mirror pair or reversed Naruto/Ichigo pair uses the original contact for each actor,
// each side retaining its own actor identity and resource ownership. Ordinary
// #642 F131–132 and #737 F132–133 are supported. A single native Naruto/Ichigo ordinary J may settle the first round from either seat; mirror and simultaneous deaths remain outside this path.
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {resolveStockFirstJContact} from "./stock-first-j.mjs";
import {resolveNarutoJ1Contact} from "./stock-naruto-j.mjs";
import {resolveStockNarutoMirrorBodyJ} from "./stock-naruto-mirror-body-j.mjs";
import {beginStockNormalJKo} from "./stock-normal-j-ko.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
const f=Object.freeze,terminal=new WeakMap();
export function claimStockTeamReversedBaseJ(hit,resources,attacker,victim){
 const r=terminal.get(hit);if(!r||r.resources!==resources||r.attacker!==attacker||r.victim!==victim)return false;
 terminal.delete(hit);return true;
}
export const isStockTeamExtraBasePair=(a,b)=>a==="ichigo"&&b==="ichigo"||a==="naruto"&&(b==="ichigo"||b==="naruto");
export function createStockTeamBasePairContacts(resources,one,two,oneKey,twoKey){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[0].includes(one)||!resources.teams[1].includes(two)||
    !isStockTeamExtraBasePair(one.id,two.id)||one.pack===two.pack||typeof oneKey!=="symbol"||typeof twoKey!=="symbol"||oneKey===twoKey)return null;
 let lethal=false;
 const same=(a,m,key,slot)=>a.id===m.id&&a.slot===slot&&a.teamActorKey===m.cacheKey&&a.teamActorIdentity===key;
 const sample=a=>({...a,fighterId:a.id,actorSymbol:a.id==="ichigo"?642:737,allowLoseHP:true,hitGap:a.hitGap??0,canBeHit:(a.hitGap??0)===0&&a.canBeHit!==false,defending:false,steel:false,hurtOverride:false,powerRate:1,defenseRate:1,flatDefense:0});
 const ready=a=>a.alive&&a.grounded&&a.cachedBodyFrame===a.frame&&(a.active==="move"&&a.frame===1||a.active==="attack"&&a.actionLabel==="砍1");
 const award=(a,qi)=>({...a,qi:Math.min(300,(a.qi??0)+qi)});
 return f({lethalBoundary:()=>lethal,resolve(a,b,w){
  lethal=false;const result={p1:a,p2:b,contacts:[],freeze:0};
  if(w.mode!==12||!w.animation||!same(a,one,oneKey,"p1")||!same(b,two,twoKey,"p2"))return result;
  const aa=sample(a),bb=sample(b);
  const both=ready(a)&&ready(b);
  const nativeTarget=a.id==="naruto"&&b.id==="ichigo"&&ready(a)&&a.active==="attack"&&
    (b.active==="hurt"||b.active==="move"&&b.pose==="walk");
  const narutoMirror=a.id==="naruto"&&b.id==="naruto";
  if(!both&&!nativeTarget&&!narutoMirror)return result;
  const reverse=both?resolveStockFirstJContact({animationTick:true,attacker:bb,victim:aa}):narutoMirror?resolveStockNarutoMirrorBodyJ(bb,aa):null;
  const strike=both?resolveStockFirstJContact({animationTick:true,attacker:aa,victim:bb}):
    narutoMirror?resolveStockNarutoMirrorBodyJ(aa,bb):resolveNarutoJ1Contact({animationTick:true,opposingPair:true,counterContact:false,attacker:aa,victim:bb});
  const strikes=[[a,b,strike],[b,a,reverse]];
  if(strikes.some(([, ,hit])=>hit&&hit.hpAfter===0)){
    lethal=true;
    if(!w.allowOrdinaryGroundKo||a.id!=="naruto"||b.id!=="ichigo"||strikes.filter(([, ,h])=>h).length!==1)return result;
    const [owner,target,hit]=strikes.find(([, ,h])=>h);
    if(!target.hp||hit.hpAfter!==0)return result;
    const seat=owner===a?1:2,attacker={...(seat===1?aa:bb),seat},victim={...(seat===1?bb:aa),seat:3-seat};terminal.set(hit,{resources,attacker,victim});
    const death=beginStockNormalJKo({mode:12,teamResources:resources,autoEndRoundAble:true,endLocked:false,isTimerOver:false,
      dieDispatched:true,singleOpposingNormalContact:true,allowLoseHPBefore:true,attacker,victim,hit});
    if(!death)return result;
    lethal=false;return {...result,[target.slot]:{...applyLocalStockHurt(target,hit),alive:false,koDeath:death},ko:death,
       contacts:f([f({...hit,id:"k1",kind:"ko",attacker:owner.slot,target:target.slot,sourceFrame:owner.frame,hitType:hit.hitVO.hitType})])};
  }
  for(const [owner,victim,hit] of strikes){
   if(!hit)continue;
   const contact=f({...hit,id:"k1",kind:"hit",attacker:owner.slot,target:victim.slot,targetFrame:victim.frame,sourceFrame:owner.frame,hitType:hit.hitVO.hitType});
   result[victim.slot]=award(applyLocalStockHurt(result[victim.slot],contact),hit.hitVO.power*.08);result[owner.slot]=award(result[owner.slot],hit.hitVO.power*.17);
   result.contacts.push(contact);result.freeze=3;
  }
  return result;
 }});
}
