// Original first-form neutral I on the normal Xianshi training seats. No shared pause or shot state.
import {enterIchigoGroundBisha,stepIchigoGroundBisha,isIchigoGroundBishaAction,fireIchigoGroundBishaShot,advanceIchigoGroundBishaShot,resolveIchigoGroundBishaContact} from "./stock-ichigo-ground-bisha.mjs";
import {enterIchigoUpperBisha,stepIchigoUpperBisha,isIchigoUpperBishaAction,probeIchigoUpperBishaHit} from "./stock-ichigo-upper-bisha.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {beginStockNarutoIchigoGroundBishaFly} from "./stock-naruto-ground-u-fly.mjs";
import {applyLocalStockHurt,neutralActor} from "./local-duel-actors.mjs";
import {applyStockGuardContact} from "./stock-guard.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
const credit=(a,n)=>({...a,qi:Math.min(300,a.qi+n)});
function reactBisha(p2,target,h){let victim;
     if(h.kind==="hit"&&h.hitVO.hurtType===1){
      const fly=beginStockNarutoIchigoGroundBishaFly(target,h);if(!fly)throw Error("Missing original bs fly");
      victim={...p2,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false};
     }else if(h.kind==="block")victim=applyStockGuardContact(p2,h);
     else{victim=applyLocalStockHurt(p2,h.kind==="break"?{...h,hurtVelocity:{x:h.vectorX,y:0}}:h);
      if(h.kind==="break")victim={...victim,energy:h.energyAfter,energyCooldown:24,energyOverLoad:false,hurtHold:42,hitGap:h.hitGap,downJGuardBreak:h.hitGap===10,dampingX:.1,dampingY:0};
     }
     if(!victim)throw Error("Missing authentic bisha reaction");
 return h.kind==="block"?victim:credit(victim,h.targetQiDelta);
}
function sync(actor,s,entry=false,upper=false){
 const next={...actor,active:upper?"ichigo-upper-bisha":"ichigo-ground-bisha",pose:"bisha",actionLabel:upper?"上必杀":"必杀",actionState:s.actionState,frame:s.frame,cachedBodyFrame:s.frame,
  ichigoBisha:s,x:s.x,y:s.y,vecX:s.vecX??0,vec2X:s.vec2X,dampingX:s.dampingX??0,attackEvent:entry?(upper?617:486):null,
  actionGrants:null,swingFrame:null,cue:null,...(entry?{qi:s.qi}:{})};
 return s.frame===1?neutralActor({...next,ichigoBisha:null},true):next;
}
export function ichigoBishaFrozen(pack,a,upper){if(a?.active==="ichigo-upper-bisha")return isIchigoUpperBishaAction(a.ichigoBisha,upper)&&a.ichigoBisha.casterOnly;return a?.active==="ichigo-ground-bisha"&&isIchigoGroundBishaAction(a.ichigoBisha,pack)&&a.ichigoBisha.casterOnly;}
export function stepFrozenIchigoBisha(pack,a,animation,upper){if(a.active==="ichigo-upper-bisha")return sync(a,stepIchigoUpperBisha(upper,a.ichigoBisha,{animation,worldRan:false}),false,true);return sync(a,stepIchigoGroundBisha(pack,a.ichigoBisha,{animation,worldRan:false}));}
export function wrapIchigoGroundBishaWorld(world,pack,prior,{allowEntry=true,upper=null}={}){
 if(!isOriginalIchigoGroundBisha(pack)||prior.stage!==XIANSHI_STAGE||prior.mode!==40)return world;
 return {...world,pauseWorld:world.pauseWorld||ichigoBishaFrozen(pack,prior.p1,upper),
  stepActor(a,opp,input,c){
   if(a.slot!=="p1"||a.id!=="ichigo"||!c.actionEnabled||!["ichigo-ground-bisha","ichigo-upper-bisha"].includes(a.active)&&(!allowEntry||!input.super))return world.stepActor(a,opp,input,c);
   const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
   if(upper&&(a.active==="ichigo-upper-bisha"||input.up&&input.super)){
    const has=a.active==="ichigo-upper-bisha"&&isIchigoUpperBishaAction(a.ichigoBisha,upper),opts={animation:c.animation,constrainedX:fixed.x};
    const u=has?stepIchigoUpperBisha(upper,a.ichigoBisha,opts):enterIchigoUpperBisha(upper,a,input,{...opts,enabled:allowEntry});
    if(u)return sync(a,u,!has,true);
   }
   const active=a.active==="ichigo-ground-bisha"&&isIchigoGroundBishaAction(a.ichigoBisha,pack);
   let s=active?stepIchigoGroundBisha(pack,a.ichigoBisha,{animation:c.animation,constrainedX:fixed.x}):enterIchigoGroundBisha(pack,a,input,{enabled:true,animation:c.animation,constrainedX:fixed.x});
   if(!s)return world.stepActor(a,opp,input,c);
   return sync(a,s,!active);
  },
  resolveContacts(p1,p2,c){
   const pair=world.resolveContacts(p1,p2,c);if(!upper||p1.active!=="ichigo-upper-bisha"||pair.contacts?.length||c.suppressContacts||c.timeoutHpLocked)return pair;
   const h=probeIchigoUpperBishaHit(upper,p1.ichigoBisha,p2,c);
   return h?{...pair,p1:pair.p1,p2:reactBisha(pair.p2,p2,h),freeze:h.kind==="break"?30:24,contacts:[h]}:pair;
  },
  stepBishaProjectiles(old,rendered,pushed,pair,c){
   const owner=rendered.p1,emitted=owner.active==="ichigo-ground-bisha"&&c.animation?fireIchigoGroundBishaShot(pack,owner.ichigoBisha):null;
   if(!emitted&&!old?.length)return null;
   let p1=pair.p1,p2=pair.p2,hits=[...(pair.contacts??[])],freeze=pair.freeze;const shots=[];
   for(const original of [...old??[],...emitted?[emitted]:[]]){
    let s=advanceIchigoGroundBishaShot(pack,original,c);if(!s)continue;
    const found=!hits.length&&!c.suppressContacts&&!c.timeoutHpLocked&&resolveIchigoGroundBishaContact(pack,s,pushed.p2,owner,c);
    if(found){const h=found.hit;p1=credit(p1,h.ownerQiDelta);p2=reactBisha(p2,pushed.p2,h);hits.push(h);s=found.shot;freeze=h.kind==="break"?30:24;}
    shots.push(s);
   }
   return {p1,p2,contacts:hits,freeze,ichigoBishaShots:Object.freeze(shots)};
  }
 };
}
