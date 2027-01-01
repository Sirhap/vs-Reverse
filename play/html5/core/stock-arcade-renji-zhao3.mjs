// #696 W+U ("招3") is a direct persistent HitVO, not Renji's detached
// S+U #283. This source adapter never grants an AI decision or a KO.
import {isOriginalRenjiGroundU} from "./original-stock-renji.mjs";
import {enterRenjiGroundU,stepRenjiGroundU,readRenjiGroundUHitVO} from "./stock-renji-ground-u.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
import {isStockArcadeOppositeWinnerSecondStage} from "./stock-arcade-winner-flow.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayer,readArcadeNarutoPlayerBody,readArcadeNarutoPlayerJ,retainArcadeNarutoGauges} from "./stock-arcade-naruto-player.mjs";
const production=new WeakMap();
const f=Object.freeze,rect=r=>r?f({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height}):null;
const priorFacing=a=>[-1,1].includes(a.facing);
const noHit=(a)=>!a.alive||a.canBeHit!==true||a.isAllowBeHit!==true||(a.hitGap??0)!==0||a.cachedBodyFrame!==a.frame;

// This production entry binds the two existing signed actor lanes, the
// true original opposite Winner R2 mission and the exact loaded resource
// receipt. Tests may exercise the source clock separately, not mint this.
export function ownsArcadeRenjiZhao3Actor(a,{resources,receipts}={}){
 const v=production.get(resources);
 return !!v&&v.receipts===receipts&&ownsStockBattleLoadingReceipts(resources,receipts)&&v.adapter.owns(a);
}
export function readArcadeRenjiZhao3Body(a,authority){
 return ownsArcadeRenjiZhao3Actor(a,authority)?production.get(authority.resources).adapter.body(a):null;
}
export function createArcadeRenjiZhao3({resources,receipts,lane,play}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage;
 if(!isStockArcadeOppositeWinnerSecondStage(mission)||mission.p2.fighter!=="renji"||mission.attackRate!==1||mission.hpRate!==1||
  !isOriginalArcadeSecondFighter(entry,"renji")||!ownsStockBattleLoadingReceipts(resources,receipts)||
  resources.map.scene!=="xianshi"||typeof lane?.retainGauges!=="function"||production.has(resources))return null;
 const adapter=createRenjiZhao3Source({pack:entry.renjiU,mission,stage,
  ownsActor:a=>ownsBleachArcadeTarget(a,{mission,entry,resources,receipts}),retainActor:(a,v)=>lane.retainGauges(a,v),
  ownsVictim:a=>isArcadeNarutoPlayer(a,mission),victimBody:a=>readArcadeNarutoPlayerBody(a,mission),
  victimAttack:a=>readArcadeNarutoPlayerJ(a,mission),retainVictim:(a,v)=>retainArcadeNarutoGauges(a,mission,v),play});
 if(adapter)production.set(resources,{receipts,adapter});
 return adapter;
}

// Component boundary: caller's owner predicates and issue functions are the
// surrounding signed lanes, never a substitute for the actual Renji media.
export function createRenjiZhao3Source({pack,mission,stage,ownsActor,retainActor,ownsVictim,victimBody,victimAttack,retainVictim,play}={}){
 if(!isOriginalRenjiGroundU(pack)||!mission||!Number.isFinite(stage?.playerBottom)||
  ![ownsActor,retainActor,ownsVictim,victimBody,victimAttack,retainVictim,play].every(x=>typeof x==="function"))return null;
 const states=new WeakSet(),hits=new WeakMap(),spent=new WeakSet();
 const scope=c=>isOriginalRenjiGroundU(pack)&&c?.mode===20&&c.arcadeMission===mission&&c.stage===stage;
 const floor=a=>a.grounded===true&&a.inAir===false&&a.isTouchBottom===true&&a.y===stage.playerBottom;
 const actor=a=>ownsActor(a)&&a?.id==="renji"&&a.slot==="p2"&&a.actorSymbol===696&&a.alive&&priorFacing(a)&&a.attackRate===1;
 const owns=a=>isOriginalRenjiGroundU(pack)&&actor(a)&&a.active==="renji-ground-u"&&states.has(a.renjiGroundU)&&a.renjiGroundU.direction==="up"&&
  a.renjiGroundU.frame===a.frame&&a.renjiGroundU.facing===a.facing;
 const grants=a=>owns(a)?f({bisha:a.renjiGroundU.bishaGrant,dash:a.renjiGroundU.dashGrant,jump:a.renjiGroundU.jumpGrant}):null;
 const validVictim=v=>ownsVictim(v)&&v?.id==="naruto"&&v.slot==="p1"&&v.actorSymbol===737&&v.alive&&priorFacing(v);
 function advance(a,s,c){
  if(!scope(c)||c.worldRan===false)return c.worldRan===false&&owns(a)?f({actor:a}):null;
  const speedPlus=c.speedPlus??.5,camera=c.camera?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:undefined;
  // Spend the old primary and secondary movement once before doAction
  // resets the primary channel. The body push remains the host's phase.
  const p=stepStockJumpPhysics({...a,isFighter:true,isApplyG:true,gravity:a.gravity??4,vec2X:a.vec2X??0,
    vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0,dampingX:a.dampingX??0,dampingY:a.dampingY??0},
   {stage,camera,speedPlus,actorSpeedPlus:speedPlus});
  if(p.inAir||!p.isTouchBottom)return f({boundary:"r2-renji-zhao3-floor"});
  const n=stepRenjiGroundU(pack,s,{animation:c.animation===true,constrainedX:p.x});
  if(n.pose!=="idle")states.add(n);
  const gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
  const idle=n.pose==="idle",next=retainActor(a,{...n,x:p.x,y:p.y,gravity:p.gravity,platformContact:p.platformContact,
   inAir:p.inAir,grounded:!p.inAir,isTouchBottom:p.isTouchBottom,isTouchSide:p.isTouchSide,isApplyG:true,
   vec2X:p.vec2X,vec2Y:p.vec2Y,damping2X:p.damping2X,damping2Y:p.damping2Y,dampingY:0,
   active:idle?"move":"renji-ground-u",renjiGroundU:idle?null:n,candidateJ:null,
   child:idle?3:0,idleFacingTicks:idle?1:0,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame,
   hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,qi:Math.min(300,a.qi+n.qiDelta),steelBody:false});
  if(!next)return f({boundary:"r2-renji-zhao3-owner"});
  if(n.soundFrame){const buf=pack.sound(n.soundFrame);if(!buf)return f({boundary:"r2-renji-zhao3-media"});play(buf,n.soundFrame);}
  return f({actor:next});
 }
 function enter(a,command,c){
  if(!scope(c)||c.actionEnabled===false||c.worldRan===false||command?.action!=="zhao3"||!actor(a)||
    !floor(a)||a.active!=="move"||a.actionState!==0||!["idle","walk"].includes(a.pose)||
    a.cachedBodyFrame!==a.frame||!Number.isFinite(a.qi)||a.qi<0||a.qi>300)return null;
  const s=enterRenjiGroundU(pack,a,{skill:true,up:true},{alive:true,grounded:true});
  return s?advance(a,s,c):null;
 }
 function step(a,command,c){
  if(!scope(c)||!owns(a))return null;
  if(c.worldRan===false)return f({actor:a});
  const g=grants(a),action=command?.action;
  // Source emits these later grants but this consumer does not implement I,
  // K or L. Do not suppress an actual selected winning follow-up.
  // A source grant is not an affordable action: original useQi/hasEnergy
  // return before clearing actions on failure. The host's AI may select
  // the next legal K instead of an unpayable L.
  if(c.actionEnabled!==false&&(action==="bisha"&&g.bisha&&a.qi>=100||
    action==="dash"&&g.dash&&(a.energy>=20||!a.energyOverLoad)||action==="jump"&&g.jump))
   return f({boundary:"r2-renji-zhao3-followup:"+action});
  return advance(a,a.renjiGroundU,c);
 }
 function body(a){return owns(a)&&a.cachedBodyFrame===a.frame?rect(pack.bodyArea(a.frame,a.x,a.y,a.facing)):null;}
 function draw(ctx,a){return owns(a)&&pack.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}
 function sample(a,v,c){
  if(!scope(c)||!c.animation||c.timeoutHpLocked||c.suppressContacts||!owns(a)||a.cachedBodyFrame!==a.frame||
    !validVictim(v)||noHit(v)||spent.has(v))return null;
  const vo=readRenjiGroundUHitVO(pack,a.renjiGroundU),marker=vo&&rect(pack.attackArea(a.frame,a.x,a.y,a.facing)),
   contact=marker&&stockSecondJIntersection(marker,victimBody(v));
  if(!contact)return null;
  // Ordinary living grounded Naruto only. Real but unsupported contact is
  // observable; low HP, guard, wall and aerial reactions are not fabricated.
  if(!floor(v)||v.isTouchSide||a.isTouchSide||v.hp<=vo.power||
    !(v.active==="move"&&["idle","walk"].includes(v.pose)||v.active==="hurt"&&v.actionState===21||
      v.active==="attack"&&v.actionLabel==="砍1"))return f({boundary:"r2-renji-zhao3-contact"});
  const hit=f({kind:"hit",attacker:"p2",target:"p1",sourceAction:"renji-zhao3",frame:a.frame,sourceFrame:a.frame,
   id:vo.id,hitVO:vo,hitType:vo.hitType,hpBefore:v.hp,hpAfter:v.hp-vo.power,rawDamage:vo.power,hpLost:vo.power,
   hitRect:f(contact),hitCenter:f({x:contact.x+contact.width/2,y:contact.y+contact.height/2}),
   hurtVelocity:f({x:vo.hitx*a.facing,y:vo.hity})});
  hits.set(hit,{a,v});return hit;
 }
 function apply(hit,a,v){
  const h=hits.get(hit);
  if(!h||h.a!==a||h.v!==v||spent.has(v)||!owns(a)||!validVictim(v))return null;
  const victim=retainVictim(v,{...applyLocalStockHurt(v,hit),canBeHit:false,isAllowBeHit:false,qi:Math.min(300,v.qi+hit.hitVO.power*.08)});
  const actor=retainActor(a,{qi:Math.min(300,a.qi+hit.hitVO.power*.17)});
  if(!victim||!actor)return null;
  hits.delete(hit);spent.add(v);return f({actor,victim,freeze:stockHitEffectFreezeFrames(hit.hitType)});
 }
 // Original counter body is present even before its outward hit window.
 // Return only a sample; the existing signed lane owns counter hurt and
 // simultaneous hit/KO result authorization.
 function sampleOpposing(a,v,c){
  if(!scope(c)||!c.animation||c.timeoutHpLocked||!owns(a)||noHit(a)||!validVictim(v))return null;
  const h=victimAttack(v),r=h&&stockSecondJIntersection(h.rect,body(a));
  return r?f({hitVO:h.hitVO,rect:f(r),frame:h.frame}):null;
 }
 return f({enter,step,owns,grants,body,draw,sample,apply,sampleOpposing});
}
