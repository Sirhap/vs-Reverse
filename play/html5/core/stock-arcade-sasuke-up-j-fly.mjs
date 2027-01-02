import {claimArcadeSasukeDownJHit} from "./stock-arcade-sasuke-down-j.mjs";
// Original ordinary #548 last 砍技2 hit. Only the actual living
// same-cast warm wall or all-open cohort can consume this source Type9 receipt.
import {readArcadeSasukeUpJFinish} from "./stock-arcade-candidate-hurt.mjs";
import {claimArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
import {isOriginalStockShockImpact} from "./original-stock-shock-impact.mjs";
import {beginNarutoZhao3Victim,ownsStockNarutoZhao3Victim,stepNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
const tokens=new WeakMap(),f=Object.freeze;
export function beginArcadeSasukeUpJFly(args={}){
 const {hit,mission,entry,victim:v}=args;
 if(args.timeoutHpLocked||!isOriginalStockShockImpact(entry?.arcadeSasukeUpJShock))return null;
 const source=readArcadeSasukeUpJFinish(args);
 if(!source||!claimArcadeCandidateHit(hit,mission,entry,v))return null;
 const token=f({});tokens.set(token,mission);
 const n=beginNarutoZhao3Victim({...v,currentHurtDamage:source.damage},{kind:"hit",id:"kj2",hitVO:hit.hitVO,hpAfter:hit.hpAfter,hurtVelocity:{x:hit.pushX,y:0}});
 return {...n,sasukeUpJFly:token,sakuraLift:null,hurt:null,strike:null,defending:false,steel:false};
}
// S+J and W+J use the same signed original #642 heavy-fly clock.
export function beginArcadeSasukeDownJFly({hit,mission,entry,victim:v,attacker:a,timeoutHpLocked=false}={}){
 if(timeoutHpLocked||!isOriginalStockShockImpact(entry?.arcadeSasukeUpJShock)||!claimArcadeSasukeDownJHit(hit,mission,entry,v,a))return null;
 const token=f({});tokens.set(token,mission);
 const n=beginNarutoZhao3Victim(v,hit);
 return {...n,sasukeDownJFly:token,sakuraLift:null,hurt:null,strike:null,defending:false,steel:false};
}
export function ownsArcadeSasukeUpJFly(a,m){return !!m&&tokens.get(a?.sasukeUpJFly??a?.sasukeDownJFly)===m&&a.id==="ichigo"&&a.slot==="p1"&&a.actorSymbol===642&&ownsStockNarutoZhao3Victim(a);}
export function stepArcadeSasukeUpJFly(a,t){
 const token=a?.sasukeUpJFly??a?.sasukeDownJFly;if(!tokens.has(token))return null;
 const n=stepNarutoZhao3Victim(a,{...t,worldRan:true});if(!n)return null;
 if(n.active==="move"){tokens.delete(token);return {...n,sasukeUpJFly:null,sasukeDownJFly:null,child:n.idleFrame};}
 return n;
}
