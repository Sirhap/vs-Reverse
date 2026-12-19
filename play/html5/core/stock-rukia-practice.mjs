// Private continuous practice lane, not an admission to the battle roster.
// Rukia owns walk, a still vertical grounded K, and opt-in held neutral J1–J3.
// Naruto is a persistent original standing/normal-hurt target, never AI.
import {createStockRukiaWalk,stepStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {createStockRukiaJump,stepStockRukiaJump} from "./stock-rukia-jump.mjs";
import {enterStockRukiaAirU,stepStockRukiaAirU} from "./stock-rukia-air-u.mjs";
import {STOCK_RUKIA_AIR_J,enterStockRukiaAirJ,resolveStockRukiaAirJContact,stepStockRukiaAirJ} from "./stock-rukia-air-j.mjs";
import {STOCK_RUKIA_AIR_U_OVERLAP} from "./stock-rukia-air-u-overlap.mjs";
import {readStockRukiaAirUContact} from "./stock-rukia-air-u-contact.mjs";
import {beginStockNarutoAirUHeavyDown,isStockNarutoAirUHeavyDownState,stepStockNarutoAirUHeavyDown} from "./stock-naruto-air-u-heavy-down.mjs";
import {enterStockRukiaGroundUAfterAirLinks,stepStockRukiaGroundU} from "./stock-rukia-ground-u.mjs";
import {readStockRukiaGroundUContact} from "./stock-rukia-ground-u-contact.mjs";
import {beginStockNarutoGroundUFly,isStockNarutoGroundUFlyState,stepStockNarutoGroundUFly} from "./stock-naruto-ground-u-fly.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1,resolveStockRukiaJ1Contact} from "./stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2,resolveStockRukiaJ2Contact} from "./stock-rukia-j2.mjs";
import {enterStockRukiaJ3,stepStockRukiaJ3,resolveStockRukiaJ3Contact} from "./stock-rukia-j3.mjs";
import {stepStockNarutoJ1Hurt} from "./first-j-preview-state.mjs";
import {DEFAULT_STAGE_SPEED_PLUS,XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";

const stage=XIANSHI_STAGE,owned=new WeakSet(),seen=new WeakSet(),recoveredAirJ=new WeakSet(),linkedHeavy=new WeakSet();
const pose=(s,mode)=>mode==="jump"||mode==="air-u"||mode==="air-j"?s.phase:s.pose;
function own(s){const value=Object.freeze(s);owned.add(value);return value;}
const event=(type,data={})=>Object.freeze({type,...data});
const central=x=>x>stage.floors[0].xTo&&x<stage.floors[1].xFrom;
const airUReach=Math.max(...Object.values(STOCK_RUKIA_AIR_U_OVERLAP.active).map(r=>r.x+r.width));
const narutoBody=readStockFirstJFrame("naruto",1).body;
// F116 sets -5 facing then loses .5 per world: .5*(5+4.5+...+.5)=13.75.
const airURetreat=13.75;
function plantedBirth(target,targetConstrainedX){
  return target.pose==="idle"&&target.cachedBodyFrame===1&&target.frame===1&&target.vecX===0&&
    target.x===stage.p2pos.x&&target.y===stage.playerBottom&&target.facing===-1&&target.hp===1000&&
    (targetConstrainedX===undefined||targetConstrainedX===target.x);
}
function plantedAfterAirJ(target,targetConstrainedX){
  return recoveredAirJ.has(target)&&target.pose==="idle"&&target.cachedBodyFrame===1&&target.frame===1&&
    target.vecX===0&&target.y===stage.playerBottom&&target.facing===-1&&target.hp===960&&
    (targetConstrainedX===undefined||targetConstrainedX===target.x);
}
function corridor(spent,end,camera,direction){
  return [spent.x,end].every(x=>central(x)&&
    constrainStagePosition(stage,{...spent,x,isFighter:true,vecX:direction},camera).x===x);
}
function farAirJ(candidate,target,camera,constrainedX,priorX,targetConstrainedX){
  if(!plantedBirth(target,targetConstrainedX)||(constrainedX!==undefined&&constrainedX!==priorX)||
     candidate.vec2X!==0||candidate.vec2Y!==0)return false;
  const {vx,vy,attack}=STOCK_RUKIA_AIR_J,scale=DEFAULT_STAGE_SPEED_PLUS;
  // No forward motion before F87. Once the dive starts, gravity cannot
  // slow the minimum +6 descent per world; reserve one more +3 for the
  // floor-clamp wall's owed vector (even though F68 ends the hit marker).
  const walls=Math.ceil(Math.max(0,stage.playerBottom-candidate.y)/(vy*scale))+1;
  const end=candidate.x+candidate.facing*vx*scale*walls;
  if(!corridor(candidate,end,camera,candidate.facing))return false;
  const body=stockSecondJWorldRect(narutoBody,target);
  const startAttack=stockSecondJWorldRect(attack,candidate);
  const endAttack=stockSecondJWorldRect(attack,{...candidate,x:end});
  return Math.max(startAttack.right,endAttack.right)<=body.left||
    Math.min(startAttack.left,endAttack.left)>=body.right;
}
function nearAirJ(candidate,k,target,camera,constrainedX,targetConstrainedX){
  // Deliberately one actual early-height K route, not a claim that other
  // heights, distances, guards or subsequent touches are equivalent.
  return plantedBirth(target,targetConstrainedX)&&candidate.x===608.1&&candidate.facing===1&&
    k.y===548.25&&candidate.vec2X===0&&candidate.vec2Y===0&&
    (constrainedX===undefined||constrainedX===k.x)&&
    corridor(candidate,candidate.x+18,camera,1);
}
function airUScope(actor,target,camera,constrainedX,targetConstrainedX,allowContact,allowLinks){
  const birth=plantedBirth(target,targetConstrainedX);
  const linked=allowContact&&allowLinks&&plantedAfterAirJ(target,targetConstrainedX);
  if(!actor.inAir||!["rise","midair","descent"].includes(actor.phase)||
     (!birth&&!linked))return null;
  const spent=stepStockJumpPhysics(actor);
  if(!spent.inAir||(constrainedX!==undefined&&constrainedX!==actor.x))return null;
  const rear=spent.x-airURetreat*spent.facing;
  if(!corridor(spent,rear,camera,-spent.facing))return null;
  const body=stockSecondJWorldRect(narutoBody,target);
  const far=spent.facing===1?spent.x+airUReach<=body.left:spent.x-airUReach>=body.right;
  if(far)return birth?"far":null;
  const gap=target.x-spent.x;
  // At this specific normal-floor approach only the forward attack can
  // reach; original fighter bodies remain separated throughout the retreat.
  return allowContact&&spent.facing===1&&gap>=99&&gap<=103?(linked?"near-air-link":"near"):null;
}
function standingVictim(target){
  return {...target,fighterId:"naruto",actorSymbol:737,grounded:true,alive:true,hitGap:0,canBeHit:true,
    allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000};
}
function beginAirJHurt(target,hit){
  const {hurt, hurtVelocity:v}=hit;
  return Object.freeze({...target,hp:hit.hpAfter,pose:"hurt",frame:hurt.entry,cachedBodyFrame:null,
    airJHurt:true,hurtAge:0,hurtHold:hurt.initialHold,actionState:21,actionLabel:"被打",
    isFighter:true,isApplyG:true,isAlive:true,inAir:false,gravity:4,
    vecX:v.x,vecY:v.y,vec2X:0,vec2Y:0,dampingX:hurt.dampingX,dampingY:hurt.dampingY,damping2X:0,damping2Y:0});
}
function advanceAirJHurt(target,animation,camera,victimEvents){
  // The ordinary J reaction tracks only a horizontal vector. Air J's
  // original +6 Y must spend on the actor's floor-correction wall as well.
  const physical=stepStockJumpPhysics(target,{camera});
  const tick=stepStockNarutoJ1Hurt({...physical,vecX:0},animation);
  if(tick.pose==="hurt")return Object.freeze({...tick,vecX:physical.vecX,
    cachedBodyFrame:tick.hurtAge>=1?tick.frame:null});
  victimEvents.push(event("air-j-hurt-idle",{frame:1}));
  const recovered=Object.freeze({id:"naruto",x:tick.x,y:tick.y,facing:tick.facing,hp:tick.hp,pose:"idle",
    frame:1,cachedBodyFrame:null,vecX:0,actionState:0,actionLabel:"站立"});
  recoveredAirJ.add(recovered);
  return recovered;
}
const actionSteps=Object.freeze({j1:stepStockRukiaJ1,j2:stepStockRukiaJ2,j3:stepStockRukiaJ3});
const contacts=Object.freeze({j1:resolveStockRukiaJ1Contact,j2:resolveStockRukiaJ2Contact,j3:resolveStockRukiaJ3Contact});
const noSounds=Object.freeze([]);
const blockedButtons=["left","right","up","down","dash","skill","super","assist"];
function clamp(actor,camera,x){
  if(x!==undefined){
    if(!Number.isFinite(x))throw new TypeError("Invalid practice stage constraint");
    return x;
  }
  return constrainStagePosition(stage,{...actor,isFighter:true},camera).x;
}

export function createStockRukiaPractice({idleChildFrame=1,allowHeldCombo=false,allowAirJ=false,allowAirJContact=false,
  allowAirU=false,allowAirUContact=false,allowAirLinks=false,allowGroundU=false}={}){
  const y=stage.playerBottom;
  const actor=createStockRukiaWalk({x:stage.p1pos.x,y,facing:1,idleChildFrame});
  const target=Object.freeze({id:"naruto",x:stage.p2pos.x,y,facing:-1,
    pose:"idle",frame:1,hp:1000,vecX:0,actionState:0,actionLabel:"站立"});
  return own({actor,target,mode:"walk",freeze:0,tick:0,jHeld:false,kHeld:false,
    allowHeldCombo:allowHeldCombo===true,allowAirJ:allowAirJ===true,allowAirJContact:allowAirJContact===true,
    allowAirU:allowAirU===true,allowAirUContact:allowAirUContact===true,allowAirLinks:allowAirLinks===true,allowGroundU:allowGroundU===true,
    airJRange:null,airURange:null,uHeld:false,qi:0,targetQi:0});
}

export function isStockRukiaPracticeReceipt(receipt){return seen.has(receipt);}

export function stepStockRukiaPractice(prior,held={},{
  animation=false,worldRan=true,enabled=true,camera,constrainedX,targetConstrainedX,
}={}){
  if(!owned.has(prior))throw new TypeError("Expected owned Rukia practice state");
  const jHeld=held.attack===true,kHeld=held.jump===true;
  const uHeld=held.skill===true;
  const uPress=prior.allowAirU&&enabled&&uHeld&&!prior.uHeld;
  const jPress=enabled&&jHeld&&!prior.jHeld,kPress=enabled&&kHeld&&!prior.kHeld;
  let {actor,target,mode,qi,targetQi,airJRange,airURange}=prior,freeze=prior.freeze;
  const events=[],victimEvents=[];
  let contact=null,heavyContact=null,airJMotion=null,airJContact=null,airUContact=null,airUMotion=null,
    groundUContact=null,groundUMotion=null,
    swingSoundId=null,swingSoundIds=noSounds,footstepFrame=null,spend=0;
  const externallyStopped=!worldRan;
  if(!externallyStopped&&freeze>0)freeze--;
  const stopped=externallyStopped||freeze>0;
  if(stopped){
    if(jPress||kPress||uPress)events.push(event("blocked",{reason:externallyStopped?"world-stopped":"hitstop"}));
  }else{
    if(isStockNarutoGroundUFlyState(target)){
      const result=stepStockNarutoGroundUFly(target,{animation});
      target=result.state;victimEvents.push(...result.receipt.events);
      if(target.phase==="idle"&&!target.justHurtResume){
        target=Object.freeze({id:"naruto",x:target.x,y:target.y,facing:target.facing,pose:"idle",frame:1,hp:target.hp,
          vecX:0,actionState:0,actionLabel:"站立",cachedBodyFrame:1});
      }
    }else if(isStockNarutoAirUHeavyDownState(target)){
      const park=prior.allowGroundU&&linkedHeavy.has(target);
      if(!(park&&target.phase==="idle"&&!target.justHurtResume)){
        const result=stepStockNarutoAirUHeavyDown(target,{animation});
        target=result.state;victimEvents.push(...result.receipt.events);
        if(park)linkedHeavy.add(target);
      }
      if(!park&&target.phase==="idle"&&!target.justHurtResume){
        target=Object.freeze({id:"naruto",x:target.x,y:target.y,facing:target.facing,pose:"idle",frame:1,hp:target.hp,
          vecX:0,actionState:0,actionLabel:"站立",cachedBodyFrame:1});
      }
    }else if(target.airJHurt){
      target=advanceAirJHurt(target,animation,camera,victimEvents);
    }else if(target.pose==="hurt"){
      const x=clamp(target,camera,targetConstrainedX);
      const tick=stepStockNarutoJ1Hurt({...target,x},animation);
      target=Object.freeze(prior.allowHeldCombo?{...tick,cachedBodyFrame:tick.pose==="hurt"&&tick.hurtAge>=1?tick.frame:null}:tick);
    }else if((prior.allowHeldCombo||prior.allowAirJ||prior.allowAirU)&&animation&&target.cachedBodyFrame!==1){
      const linked=recoveredAirJ.has(target);
      target=Object.freeze({...target,cachedBodyFrame:1});
      if(linked)recoveredAirJ.add(target);
    }
    const x=clamp(actor,camera,constrainedX);
    if(mode==="walk"){
      const neutral=!blockedButtons.some(key=>held[key]);
      const jNeutral=prior.allowGroundU?!blockedButtons.some(key=>key!=="skill"&&held[key]):neutral;
      const j=jNeutral&&jPress&&!kHeld,k=neutral&&kPress&&!jHeld;
      const gu=!j&&prior.allowGroundU&&prior.allowAirLinks&&enabled&&uHeld&&x===actor.x&&linkedHeavy.has(target)&&
        (targetConstrainedX===undefined||targetConstrainedX===target.x)
        ?enterStockRukiaGroundUAfterAirLinks(actor,held,{target,qi,animation,enabled,tick:prior.tick}):null;
      if(gu){
        actor=gu.state;qi=actor.qi;mode="ground-u";groundUMotion=gu.receipt;events.push(...groundUMotion.events);
      }else if(j){
        // Consume exactly one old-vector movement. A real neutral attack
        // then clears primary velocity; it does not snap back to its entry.
        const ready=stepStockRukiaWalk(actor,{constrainedX:x});
        spend=ready.receipt.spend;
        const attack=enterStockRukiaJ1(ready.state,{attack:true},{grounded:true,alive:true});
        if(!attack)throw new Error("Neutral J did not consume its owned walk entry");
        actor=stepStockRukiaJ1(attack,{animation});mode="j1";
        events.push(event("attack-request",{frame:149}));
      }else if(k&&actor.pose==="idle"&&actor.vecX===0&&central(x)){
        const jump=createStockRukiaJump({x,y:actor.y,facing:actor.facing});
        const next=stepStockRukiaJump(jump,{jump:true},{animation});
        actor=next.state;mode="jump";events.push(...next.receipt.events);
      }else{
        if(jPress||kPress)events.push(event("blocked",{
          reason:!neutral||jHeld&&kHeld?"unsupported-combination":
            kPress&&(!central(x)||actor.pose!=="idle"||actor.vecX!==0)?"not-settled-central-floor":"held-action",
        }));
        const next=stepStockRukiaWalk(actor,{left:held.left,right:held.right,animate:animation,
          actionEnabled:enabled,targetX:target.x,constrainedX:x});
        actor=next.state;spend=next.receipt.spend;footstepFrame=next.receipt.footstepFrame;
      }
    }else if(mode==="jump"){
      // Original renderAirAction polls J before U. Once this narrow J
      // branch is selected, its neutral adapter need not see the later U.
      const jCandidate=prior.allowAirJ&&jHeld?enterStockRukiaAirJ(actor,{...held,skill:false},{animation,enabled}):null;
      const jScope=jCandidate&&(farAirJ(jCandidate.state,target,camera,constrainedX,actor.x,targetConstrainedX)?"far":
        prior.allowAirJContact&&nearAirJ(jCandidate.state,actor,target,camera,constrainedX,targetConstrainedX)?"near":null);
      const airJ=jScope?jCandidate:null;
      const scope=!airJ&&prior.allowAirU&&enabled&&uHeld&&airUScope(actor,target,camera,constrainedX,targetConstrainedX,
        prior.allowAirUContact,prior.allowAirLinks);
      // Fixed original stage lips/walls govern the already-proven path;
      // later changes to the render camera cannot turn this far proof into contact.
      const airU=scope?enterStockRukiaAirU(actor,held,{animation,enabled,qi}):null;
      if(airJ){
        actor=airJ.state;mode="air-j";airJRange=jScope;airJMotion=airJ.receipt;events.push(...airJMotion.events);
      }else if(airU){
        actor=airU.state;qi=actor.qi;mode="air-u";airURange=scope;airUMotion=airU.receipt;events.push(...airU.receipt.events);
      }else{
        if(jPress||kPress||uPress)events.push(event("blocked",{reason:"jump-in-progress"}));
        const next=stepStockRukiaJump(actor,{}, {animation});
        actor=next.state;events.push(...next.receipt.events);
        if(actor.phase==="idle"){
          actor=createStockRukiaWalk({x:actor.x,y:actor.y,facing:actor.facing});mode="walk";
        }
      }
    }else if(mode==="air-j"){
      if(jPress||kPress||uPress)events.push(event("blocked",{reason:"air-j-in-progress"}));
      const next=stepStockRukiaAirJ(actor,{animation});
      actor=next.state;airJMotion=next.receipt;events.push(...airJMotion.events);
      if(actor.phase==="idle"){
        actor=createStockRukiaWalk({x:actor.x,y:actor.y,facing:actor.facing});mode="walk";airJRange=null;
      }
    }else if(mode==="air-u"){
      if(jPress||kPress||uPress)events.push(event("blocked",{reason:"air-u-in-progress"}));
      const next=stepStockRukiaAirU(actor,{animation});
      // The signed motion state's Qi accounts only for F112; preserve any
      // additional source hit gain held by this owning practice controller.
      qi=Math.min(300,qi+next.state.qi-actor.qi);
      actor=next.state;airUMotion=next.receipt;events.push(...next.receipt.events);
      if(actor.phase==="idle"){
        actor=createStockRukiaWalk({x:actor.x,y:actor.y,facing:actor.facing});mode="walk";airURange=null;
      }
    }else if(mode==="ground-u"){
      if(jPress||kPress||uPress)events.push(event("blocked",{reason:"ground-u-in-progress"}));
      const next=stepStockRukiaGroundU(actor,{animation});
      qi=Math.min(300,qi+next.state.qi-actor.qi);
      actor=next.state;groundUMotion=next.receipt;events.push(...groundUMotion.events);
      if(actor.phase==="idle"){
        actor=createStockRukiaWalk({x:actor.x,y:actor.y,facing:actor.facing});mode="walk";
      }
    }else{
      const chain=prior.allowHeldCombo&&(mode==="j1"?enterStockRukiaJ2:
        mode==="j2"?enterStockRukiaJ3:null)?.(actor,held,{enabled,constrainedX:x});
      if(chain){
        mode=mode==="j1"?"j2":"j3";
        spend=chain.chainEntrySpend;
        events.push(event("attack-request",{frame:chain.frame,chain:mode}));
        actor=actionSteps[mode](chain,{animation});
      }else{
        if(jPress||kPress)events.push(event("blocked",{reason:prior.allowHeldCombo?"ground-j-in-progress":"ground-j1-in-progress"}));
        spend=actor.vecX*.5;
        const before=mode;
        actor=actionSteps[mode](actor,{animation,constrainedX:x});
        if(actor.pose==="idle"){
          actor=createStockRukiaWalk({x:actor.x,y:actor.y,facing:actor.facing});mode="walk";
          events.push(event("attack-idle",{frame:1,...(prior.allowHeldCombo?{chain:before}:{} )}));
        }
      }
    }
    if(airJRange==="near"&&airJMotion&&animation&&actor.frame===STOCK_RUKIA_AIR_J.dive&&
       airJMotion.events.some(e=>e.type==="swing"&&e.frame===STOCK_RUKIA_AIR_J.dive)&&
       plantedBirth(target,targetConstrainedX)){
      const hit=resolveStockRukiaAirJContact({attacker:actor,victim:standingVictim(target),animationTick:true,
        opposingPair:true,counterContact:false});
      if(hit){
        airJContact=hit;target=beginAirJHurt(target,hit);
        qi=Math.min(300,qi+Math.min(15,hit.rawDamage*.17));
        targetQi=Math.min(300,targetQi+Math.min(20,hit.rawDamage*.08));
        freeze=hit.effect.defaultFreezeCounter;
        victimEvents.push(event("air-j-hurt",{frame:target.frame}));
      }
    }
    if(airUMotion&&animation&&(
       (airURange==="near"&&plantedBirth(target,targetConstrainedX))||
       (airURange==="near-air-link"&&prior.allowAirLinks&&plantedAfterAirJ(target,targetConstrainedX)))){
      const victim=standingVictim(target);
      const hit=readStockRukiaAirUContact({attacker:actor,receipt:airUMotion,victim,animationTick:true,
        opposingPair:true,counterContact:false});
      if(hit){
        const reaction=beginStockNarutoAirUHeavyDown(victim,hit);
        if(!reaction)throw new Error("Owned Air U contact did not start its heavy-down reaction");
        airUContact=hit;target=reaction.state;victimEvents.push(...reaction.receipt.events);
        if(prior.allowGroundU&&airURange==="near-air-link")linkedHeavy.add(target);
        qi=Math.min(300,qi+hit.ownerQiDelta);targetQi=Math.min(300,targetQi+hit.targetQiDelta);
        freeze=hit.effect.defaultFreezeCounter;
      }
    }
    if(groundUMotion&&animation&&linkedHeavy.has(target)&&actor.phase==="ground-u"&&
       (targetConstrainedX===undefined||targetConstrainedX===target.x)){
      const victim=standingVictim(target);
      const hit=readStockRukiaGroundUContact({attacker:actor,receipt:groundUMotion,victim,victimOwner:target,
        animationTick:true,opposingPair:true,counterContact:false});
      if(hit){
        const reaction=beginStockNarutoGroundUFly(victim,hit);
        if(!reaction)throw new Error("Owned Ground U contact did not start its ordinary living fly reaction");
        groundUContact=hit;target=reaction.state;victimEvents.push(...reaction.receipt.events);
        qi=Math.min(300,qi+hit.ownerQiDelta);targetQi=Math.min(300,targetQi+hit.targetQiDelta);
        freeze=hit.effect.defaultFreezeCounter;
      }
    }
    if(Object.hasOwn(contacts,mode)&&(!isStockNarutoAirUHeavyDownState(target)||
       (target.phase==="idle"&&!target.justHurtResume))&&!isStockNarutoGroundUFlyState(target)&&!target.airJHurt){
      swingSoundId=actor.swingSoundId??null;
      swingSoundIds=actor.swingSoundIds??(swingSoundId?Object.freeze([swingSoundId]):noSounds);
      for(const soundId of swingSoundIds)events.push(event("swing",{frame:actor.frame,soundId,
        ...(prior.allowHeldCombo?{chain:mode}:{})}));
      const victim={...target,fighterId:"naruto",actorSymbol:737,grounded:true,alive:true,
        cachedBodyFrame:prior.allowHeldCombo?target.cachedBodyFrame:target.frame,
        actionState:target.actionState??0,actionLabel:target.actionLabel??"站立",
        hitGap:target.pose==="hurt"?Math.max(0,4-target.hurtAge):0,
        canBeHit:target.pose==="idle"||(prior.allowHeldCombo&&target.hurtAge>=4),
        allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000};
      const hit=contacts[mode]({attacker:actor,victim,animationTick:animation,
        opposingPair:true,counterContact:false});
      if(hit){
        if(prior.allowAirU){
          // FighterMain.hit/beHit: raw normal power adds separate capped Qi.
          const before=qi,victimBefore=targetQi;
          qi=Math.min(300,qi+Math.min(15,hit.hitVO.power*.17));
          targetQi=Math.min(300,targetQi+Math.min(20,hit.hitVO.power*.08));
          events.push(event("ground-j-qi",{frame:actor.frame,before,after:qi,targetBefore:victimBefore,targetAfter:targetQi}));
        }
        if(mode==="j3")heavyContact=hit; // retain the exact owned contact for the heavy FX consumer
        contact=Object.freeze({...hit,hitType:hit.hitVO.hitType,...(prior.allowHeldCombo?{kind:"hit",chain:mode}:{})});
        target=Object.freeze({...target,pose:"hurt",frame:1033,hurtAge:0,
          ...(prior.allowHeldCombo?{cachedBodyFrame:null}:{}),
          hurtHold:hit.hurt?.initialHold??Math.max(4,Math.round(hit.hitVO.hurtTime/1000*30)+3),
          actionState:21,actionLabel:"被打",hp:hit.hpAfter,vecX:hit.hurtVelocity.x,vecY:hit.hurtVelocity.y});
        freeze=hit.effect.defaultFreezeCounter;
        events.push(event("contact",{frame:actor.frame,...contact}));
      }
    }
  }
  // Observe physical releases even on a blocked wall, never replay presses.
  const state=own({actor,target,mode,freeze,tick:prior.tick+1,jHeld,kHeld,uHeld,qi,targetQi,airJRange,airURange,
    allowHeldCombo:prior.allowHeldCombo,allowAirJ:prior.allowAirJ,allowAirJContact:prior.allowAirJContact,
    allowAirU:prior.allowAirU,allowAirUContact:prior.allowAirUContact,allowAirLinks:prior.allowAirLinks,allowGroundU:prior.allowGroundU});
  const receipt=Object.freeze({type:"stock-rukia-practice",tick:state.tick,worldRan:!stopped,
    mode,pose:pose(actor,mode),sourceFrame:actor.frame,idleChildFrame:actor.idleChildFrame??null,
    x:actor.x,y:actor.y,facing:actor.facing,vecX:actor.vecX,vecY:actor.vecY??0,spend,freeze,qi,targetQi,
    targetX:target.x,targetY:target.y,targetFrame:target.frame,targetHp:target.hp,targetPose:target.pose,
    contact,swingSoundId,swingSoundIds,heavyContact,airJMotion,airJContact,airJRange,airUContact,airURange,groundUMotion,groundUContact,
    targetPhase:target.phase??target.pose,footstepFrame,events:Object.freeze(events),victimEvents:Object.freeze(victimEvents)});
  seen.add(receipt);
  return Object.freeze({state,receipt});
}
