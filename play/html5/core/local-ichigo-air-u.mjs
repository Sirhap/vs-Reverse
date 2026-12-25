// Native detached #107 downward air projectile lane shares independent world clock, not the horizontal zh1 contact profile.
import {createIchigoAirUProjectile,advanceIchigoAirUProjectile,isIchigoAirUProjectile,resolveIchigoAirUProjectile} from "./stock-ichigo-air-u.mjs";
import {beginStockNarutoIchigoAirUFly} from "./stock-naruto-ground-u-fly.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {applyStockGuardContact} from "./stock-guard.mjs";
const empty=Object.freeze([]),credit=(a,n)=>({...a,qi:Math.min(300,(a.qi??0)+n)});
export function stepIchigoAirProjectiles(prior,rendered,pushed,pair,c){
 if(c.mode!==40||!c.actionEnabled)return null;
 const owner=rendered.p1,fired=c.ichigoAirU&&owner.active==="ichigo-air-u"&&owner.airUFire&&owner.frame===110;
 if(!prior?.length&&!fired)return prior?{ichigoAirShots:empty}:null;
 const live=prior?.filter(isIchigoAirUProjectile)??[];if(fired)live.push(createIchigoAirUProjectile(owner,c.tick));
 const shots=[];let result=pair;
 for(const old of live){let s=advanceIchigoAirUProjectile(old,c);if(!s)continue;
  if(c.ichigoAirU&&!c.suppressContacts&&!c.timeoutHpLocked&&s.phase==="flight"&&result===pair&&!pair.contacts?.length){
   const found=resolveIchigoAirUProjectile(s,pushed.p2,owner,c);
   if(found){const {hit}=found;let victim;
    if(hit.kind==="hit"){
      const fly=beginStockNarutoIchigoAirUFly(pushed.p2,hit);if(!fly)throw Error("Owned original air U could not enter source fly");
      victim={...pair.p2,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,defenseHiting:false};
    }else if(hit.kind==="block")victim=applyStockGuardContact(pair.p2,hit);
    else victim={...applyLocalStockHurt(pair.p2,{...hit,hurtVelocity:{x:hit.vectorX,y:0}}),energy:hit.energyAfter,energyCooldown:24,energyOverLoad:false,hurtHold:42,hitGap:10,downJGuardBreak:true,dampingX:.1,dampingY:0};
    if(!victim)throw Error("Owned original air U guard/hurt failed");
    result={...pair,p1:credit(pair.p1,hit.ownerQiDelta),p2:hit.kind==="block"?victim:credit(victim,hit.targetQiDelta),freeze:hit.kind==="break"?30:24,contacts:[hit]};s=found.shot;
   }
  }
  shots.push(s);
 }
 return {...result,ichigoAirShots:Object.freeze(shots)};
}
