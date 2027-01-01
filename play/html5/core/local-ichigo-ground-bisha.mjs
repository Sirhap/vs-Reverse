// Original first-form neutral I on the normal Xianshi training seats. No shared pause or shot state.
import {enterIchigoGroundBisha,stepIchigoGroundBisha,isIchigoGroundBishaAction,fireIchigoGroundBishaShot,advanceIchigoGroundBishaShot,resolveIchigoGroundBishaContact} from "./stock-ichigo-ground-bisha.mjs";
import {enterIchigoSuperBisha,stepIchigoSuperBisha,isIchigoSuperBishaAction,probeIchigoSuperBishaHit} from "./stock-ichigo-super-bisha.mjs";
import {enterIchigoUpperBisha,stepIchigoUpperBisha,isIchigoUpperBishaAction,probeIchigoUpperBishaHit} from "./stock-ichigo-upper-bisha.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {beginStockNarutoIchigoGroundBishaFly} from "./stock-naruto-ground-u-fly.mjs";
import {applyLocalStockHurt,neutralActor} from "./local-duel-actors.mjs";
import {applyStockGuardContact,stepStockGuardEnergyAnimation,clearFirstIchigoGuard} from "./stock-guard.mjs";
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
const skills={
 "ichigo-ground-bisha":{start:486,label:"必杀",owns:isIchigoGroundBishaAction,enter:enterIchigoGroundBisha,advance:stepIchigoGroundBisha},
 "ichigo-upper-bisha":{start:617,label:"上必杀",owns:isIchigoUpperBishaAction,enter:enterIchigoUpperBisha,advance:stepIchigoUpperBisha,contact:probeIchigoUpperBishaHit},
 "ichigo-super-bisha":{start:671,label:"超必杀",owns:isIchigoSuperBishaAction,enter:enterIchigoSuperBisha,advance:stepIchigoSuperBisha,contact:probeIchigoSuperBishaHit}
};
const packFor=(name,ground,upper,superArt)=>name==="ichigo-upper-bisha"?upper:name==="ichigo-super-bisha"?superArt:ground;
function sync(actor,s,name,entry=false,animation=false){
 const k=skills[name];let next={...actor,active:name,pose:"bisha",actionLabel:k.label,actionState:s.actionState,frame:s.frame,cachedBodyFrame:s.frame,
  ichigoBisha:s,x:s.x,y:s.y,vecX:s.vecX??0,vec2X:s.vec2X,dampingX:s.dampingX??0,attackEvent:entry?k.start:null,
  actionGrants:null,swingFrame:null,cue:null,...(entry?{qi:s.qi}:{}),...(entry&&s.from==="guard"?clearFirstIchigoGuard():{}),...(entry&&s.from==="dash"?{isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,isApplyG:true,gravityEnabled:true,dashCrossProof:false,ichigoFloorDash:null}:{})};
 if(animation&&actor.ichigoDashRecovery){const e=stepStockGuardEnergyAnimation({...next,actionState:actor.actionState});next={...next,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad,ichigoDashRecovery:e.energyCooldown>0||e.energy<e.energyMax};}
 return s.frame===1?neutralActor({...next,ichigoBisha:null},true):next;
}
export function ichigoBishaFrozen(pack,a,upper,superArt){const n=a?.active,p=packFor(n,pack,upper,superArt);return !!p&&skills[n]?.owns(a.ichigoBisha,p)&&a.ichigoBisha.casterOnly;}
export function stepFrozenIchigoBisha(pack,a,animation,upper,superArt){const n=a.active,p=packFor(n,pack,upper,superArt);return sync(a,skills[n].advance(p,a.ichigoBisha,{animation,worldRan:false}),n,false,animation);}
export function wrapIchigoGroundBishaWorld(world,pack,prior,{allowEntry=true,upper=null,superArt=null}={}){
 if(!isOriginalIchigoGroundBisha(pack)||prior.stage!==XIANSHI_STAGE||prior.mode!==40)return world;
 return {...world,pauseWorld:world.pauseWorld||ichigoBishaFrozen(pack,prior.p1,upper,superArt),
  stepActor(a,opp,input,c){
   if(a.slot!=="p1"||a.id!=="ichigo"||!c.actionEnabled||!skills[a.active]&&(!allowEntry||!input.super))return world.stepActor(a,opp,input,c);
   const n=skills[a.active]?a.active:input.down?"ichigo-super-bisha":input.up?"ichigo-upper-bisha":"ichigo-ground-bisha",k=skills[n],p=packFor(n,pack,upper,superArt);
   if(!p)return world.stepActor(a,opp,input,c);
   const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
   const has=k.owns(a.ichigoBisha,p)&&a.active===n,opts={animation:c.animation,constrainedX:fixed.x};
   const s=has?k.advance(p,a.ichigoBisha,opts):k.enter(p,a,input,{...opts,enabled:allowEntry});
   if(s)return sync(a,s,n,!has,c.animation);
   // FighterMcCtrler.doBisha returns on insufficient qi. renderFloorAction
   // still polls zhao3/2/1, with original skill grants and throw priority.
   const cost=n==="ichigo-super-bisha"?300:100;
   const lowQi=!has&&a.grounded&&!a.inAir&&(a.actorSymbol==null||a.actorSymbol===642)&&
    Number.isFinite(a.qi)&&a.qi>=0&&a.qi<cost&&input.skill&&!input.left&&!input.right;
   return world.stepActor(a,opp,lowQi?{...input,super:false}:input,c);
  },
  resolveContacts(p1,p2,c){
   const pair=world.resolveContacts(p1,p2,c),k=skills[p1.active],p=packFor(p1.active,pack,upper,superArt);
   if(!p||!k?.contact||pair.contacts?.length||c.suppressContacts||c.timeoutHpLocked)return pair;
   const h=k.contact(p,p1.ichigoBisha,p2,c);
   return h?{...pair,p2:reactBisha(pair.p2,p2,h),freeze:h.kind==="break"?30:24,contacts:[h]}:pair;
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
