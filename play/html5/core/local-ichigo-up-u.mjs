// Native detached #107 upward projectile lane shares independent world clock, not the horizontal zh1 contact profile.
import {createIchigoUpUProjectile,advanceIchigoUpUProjectile,isIchigoUpUProjectile,resolveIchigoUpUProjectile} from "./stock-ichigo-up-u.mjs";
import {beginStockNarutoIchigoUpUFly} from "./stock-naruto-ground-u-fly.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {applyStockGuardContact} from "./stock-guard.mjs";
const empty=Object.freeze([]),credit=(a,n)=>({...a,qi:Math.min(300,(a.qi??0)+n)});
export function stepIchigoUpProjectiles(prior,rendered,pushed,pair,c){
 if(c.mode!==40||!c.actionEnabled)return null;
 const owner=rendered.p1,fired=c.ichigoUpU&&owner.active==="ichigo-up-u"&&owner.upUFire&&owner.frame===375;
 if(!prior?.length&&!fired)return prior?{ichigoUpShots:empty}:null;
 const live=prior?.filter(isIchigoUpUProjectile)??[];if(fired)live.push(createIchigoUpUProjectile(owner,c.tick));
 const shots=[];let result=pair;
 for(const old of live){let s=advanceIchigoUpUProjectile(old,c);if(!s)continue;
  if(c.ichigoUpU&&!c.suppressContacts&&!c.timeoutHpLocked&&s.phase==="flight"&&result===pair&&!pair.contacts?.length){
   const found=resolveIchigoUpUProjectile(s,pushed.p2,owner,c);
   if(found){const {hit}=found;let victim;
    if(hit.kind==="hit"){
      const fly=beginStockNarutoIchigoUpUFly(pushed.p2,hit);if(!fly)throw Error("Owned original W+U could not enter source fly");
      victim={...pair.p2,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,defenseHiting:false};
    }else if(hit.kind==="block")victim=applyStockGuardContact(pair.p2,hit);
    else victim={...applyLocalStockHurt(pair.p2,{...hit,hurtVelocity:{x:hit.vectorX,y:0}}),energy:hit.energyAfter,energyCooldown:24,energyOverLoad:false,hurtHold:42,hitGap:10,downJGuardBreak:true,dampingX:.1,dampingY:0};
    if(!victim)throw Error("Owned original W+U guard/hurt failed");
    result={...pair,p1:credit(pair.p1,hit.ownerQiDelta),p2:hit.kind==="block"?victim:credit(victim,hit.targetQiDelta),freeze:hit.kind==="break"?30:24,contacts:[hit]};s=found.shot;
   }
  }
  shots.push(s);
 }
 return {...result,ichigoUpShots:Object.freeze(shots)};
}
