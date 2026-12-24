// Private, source-backed first-form Ichigo U lane. Projectiles belong to the
// duel snapshot (not the fighter); hitstop/round restarts follow stepLocalDuel.
import {STOCK_ICHIGO_GROUND_U,createStockGroundProjectile,advanceStockGroundProjectile} from "./stock-ichigo-ground-u.mjs";
import {beginStockGetsugaChipKo} from "./stock-getsuga-chip-ko.mjs";
import {beginStockNarutoGroundUFly} from "./stock-naruto-ground-u-fly.mjs";
import {admitIchigoGroundUHit,groundedNarutoGroundUTarget} from "./stock-ichigo-ground-u-hit.mjs";
import {isStockIchigoGroundUAction} from "./local-duel-actors.mjs";
import {guardedNarutoGroundUTarget,admitIchigoGroundUGuard,applyIchigoGroundUGuard} from "./stock-ichigo-ground-u-guard.mjs";

const profile=STOCK_ICHIGO_GROUND_U.projectile;
const empty=Object.freeze([]);
const issued=new WeakSet(),flightOnly=new WeakSet();
const credit=(actor,amount)=>({...actor,qi:Math.min(300,(actor.qi??0)+amount)});

// Actor renders precede body-push. F281's new child is already on the live
// sprite list and moves in THIS callback; collision sees the post-push target.
export function stepIchigoGroundProjectiles(prior,rendered,pushed,pair,c,{mainFloor=false,guardContact=false,guardBreak=false,guardZeroHpBreak=false,guardChipKo=false}={}){
  if(![22,40].includes(c.mode)||!c.actionEnabled)return null;
  const owner=rendered.p1;
  const fired=isStockIchigoGroundUAction(owner)&&owner.frame===281&&owner.cue?.type==="fire";
  if(!prior?.length&&!fired)return prior ? {ichigoGroundShots:empty} : null;
  const live=prior?.filter(s=>issued.has(s))??[];
  if(fired){
    const buff=c.projectileOwnerBuff;
    const rate=buff?.ownerId==="p1"&&!buff.finished&&buff.remaining>0?buff.attackRate:1;
    live.push(createStockGroundProjectile(profile,owner,"p1-zh1-"+c.tick,rate));
  }
  const shots=[];let result=pair;
  for(const old of live){
    let shot=advanceStockGroundProjectile(old,c);
    if(!shot)continue;
    // Unimplemented target branches keep the flight, never a delayed contact.
    if(shot.phase==="flight"){
      const guard=mainFloor&&guardContact?guardedNarutoGroundUTarget(pushed.p2,c.stage,{
        guardBreak,guardZeroHpBreak,guardChipKo:guardChipKo&&c.allowOrdinaryGroundKo===true,
      }):null;
      const target=guard??groundedNarutoGroundUTarget(pushed.p2,c.stage,mainFloor,c.animation,c.mode===40);
      if(flightOnly.has(old)||!target||shot.facing!==-target.facing||result!==pair||
         pair.contacts?.length||pair.ko||c.suppressContacts||c.timeoutHpLocked)flightOnly.add(shot);
      const admit=guard?admitIchigoGroundUGuard:admitIchigoGroundUHit;
      const found=flightOnly.has(shot)?null:admit(shot,target,owner,c);
      if(found){
        const {hit}=found;
        let p2,freeze,ko;
        if(hit.kind==="ko"){
          ko=beginStockGetsugaChipKo({mode:c.mode,victim:pair.p2,hit});
          if(!ko)throw new Error("Owned first Getsuga chip could not enter Naruto's fatal fly");
          p2={...ko.actor,koDeath:ko};
          freeze=hit.freeze;
        }else if(guard){
          p2=applyIchigoGroundUGuard(pair.p2,hit);
          if(!p2)throw new Error("Owned Ichigo projectile could not enter Naruto guard hit");
          freeze=hit.freeze;
        }else{
          const reaction=beginStockNarutoGroundUFly(target,hit);
          if(!reaction)throw new Error("Owned Ichigo projectile could not enter Naruto ordinary fly");
          p2=credit({...pair.p2,...reaction.state,active:"ground-u-fly",groundUFly:reaction.state,
            groundUFlyEvents:reaction.receipt.events},hit.targetQiDelta);
          freeze=hit.effect.defaultFreezeCounter;
        }
        // DIE synchronously locks both HP meters before the projectile
        // returns to its normal owner-Qi accounting.
        const p1=credit(ko?{...pair.p1,allowLoseHP:false}:pair.p1,hit.ownerQiDelta);
        result={...pair,p1,p2,freeze,contacts:[hit],...(ko?{ko}:{})};
        shot=found.projectile;
      }
    }
    issued.add(shot);shots.push(shot);
  }
  return {...result,ichigoGroundShots:Object.freeze(shots)};
}
