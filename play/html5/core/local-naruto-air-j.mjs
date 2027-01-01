// Native Mode22 air J signed original #737. The normal Arcade lane uses the
// same pure action motion; this adapter owns the opposing stock pair.
import {isOriginalNarutoAirJ} from "./original-naruto-air-j.mjs";
import {stepNarutoAirJMotion} from "./stock-arcade-naruto-air-j.mjs";
import {stepSteelStamina} from "./stock-naruto-zhao3-counter.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {neutralActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {localStockWorldBody} from "./local-duel-contact.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,actionOwners=new WeakMap();
export function ownsLocalNarutoAirJ(a){
 return a?.id==="naruto"&&a.slot==="p2"&&a.active==="naruto-air-j"&&a.airJState?.frame===a.frame&&isOriginalNarutoAirJ(actionOwners.get(a.airJState));
}
export function readLocalNarutoAirJBody(a){return ownsLocalNarutoAirJ(a)&&a.airJState.phase==="air-j"?actionOwners.get(a.airJState).frame(a.frame)?.body:null;}
const credit=(a,n)=>({...a,qi:Math.min(300,(a.qi??0)+n)});

// Ordinary source hurt with positive Y uses the real fighter floor clamp
// and both vector channels, including absent secondary fields on stock idle.
export function stepLocalNarutoAirJGroundHurt(a,{stage,camera,speedPlus=.5,animation=false}={}){
 const moved=stepStockJumpPhysics({...a,isFighter:true,isApplyG:true,gravity:a.gravity??4,dampingX:.1,dampingY:.5,
   vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0},{stage,camera,speedPlus});
 const age=a.hurtAge+Number(animation),frame=777+Math.min(age,7);
 if(age>a.hurtHold)return neutralActor({...moved,airJHurt:null},animation);
 const gap=Math.max(0,4-age);
 return {...moved,frame,hurtAge:age,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,grounded:!moved.inAir,
  cachedBodyFrame:animation?frame:a.cachedBodyFrame,attackEvent:null,swingFrame:null};
}

export function createLocalNarutoAirJ(pack,playSound){
 if(!isOriginalNarutoAirJ(pack)||typeof playSound!=="function")return null;
 const localHurt=new WeakSet();
 function step(a,b,input,c){
  if(c.mode!==22)return null;
  const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
  if(a.id==="ichigo"&&a.slot==="p1"&&a.active==="hurt"&&a.hurtHold===15&&localHurt.has(a.airJHurt)){
   return stepLocalNarutoAirJGroundHurt(a,{stage:c.stage,camera,speedPlus:c.speedPlus??.5,animation:c.animation});
  }
  if(a.id!=="naruto"||a.slot!=="p2")return null;
  const current=ownsLocalNarutoAirJ(a);
  const j=a.move?.jumpState;
  if(!current&&!(c.actionEnabled&&input.airJ===true&&a.alive&&a.active==="move"&&a.pose==="jump"&&a.inAir&&
     a.airJSpent!==true&&j?.fighter==="naruto"&&j.frame===a.frame&&["rise","midair","descent","fall"].includes(j.phase)))return null;
  // The winning source attack clears later action grants. Air move survives;
  // no second J or skill is synthesized in this first native slice.
  const prior=current?a.airJState:j,s=stepNarutoAirJMotion(prior,a,input,{enter:!current,animation:c.animation,
    stage:c.stage,camera,enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5});
  if(!s)return null;
  const state=f(s);actionOwners.set(state,pack);
  if(state.soundId)playSound(58);
  if(state.phase==="idle")return neutralActor({...a,...state,airJSpent:false,airJState:null,airJContact:false},c.animation);
  const active=state.phase==="air-j",gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
  return {...a,...state,airJState:state,airJSpent:true,airJContact:current?a.airJContact:false,active:"naruto-air-j",pose:active?"naruto-air-j":"jump",
   actionState:state.actionState,actionLabel:active?"跳砍":state.phase==="fall"?"落":"落地",grounded:!state.inAir,
   cachedBodyFrame:c.animation?state.frame:a.cachedBodyFrame,attackEvent:null,swingFrame:null,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 }
 function contact(pair,p1,p2,c){
  if(c.mode!==22||!c.animation||!ownsLocalNarutoAirJ(p2)||p2.airJContact||p2.airJState.phase!=="air-j"||
     p2.cachedBodyFrame!==p2.frame||!p2.alive||pair.ko||pair.contacts?.length||c.suppressContacts||c.timeoutHpLocked)return pair;
  const row=pack.frame(p2.frame),vo=row?.hit?.vo;
  if(!vo)return pair;
  const body=localStockWorldBody(p1);
  const rect=stockSecondJWorldRect(row.hit.rect,p2),target=body&&{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height};
  const overlap=stockSecondJIntersection(rect,target);
  if(!overlap||!p1.alive||p1.canBeHit===false||p1.hitGap>0)return pair;
  if(p1.id!=="ichigo"||p1.slot!=="p1"||!p1.grounded||p1.inAir||p1.y!==570||p1.hp<=vo.power||p1.isTouchSide||p2.isTouchSide||
    !["move","hurt"].includes(p1.active)||p1.active==="move"&&!["idle","walk"].includes(p1.pose))
    return {...pair,narutoAirJBoundary:"naruto-air-j-contact"};
  const hit=f({id:vo.id,hitVO:vo,kind:"hit",sourceAction:"naruto-air-j",hitType:vo.hitType,attacker:"p2",target:"p1",sourceFrame:p2.frame,
    rawDamage:vo.power,hpBefore:p1.hp,hpAfter:p1.hp-vo.power,hpLost:vo.power,hitRect:overlap,
    hitCenter:f({x:overlap.x+overlap.width/2,y:overlap.y+overlap.height/2}),hurtVelocity:f({x:vo.hitx*p2.facing,y:vo.hity})});
  const receipt={};localHurt.add(receipt);
  const victim={...applyLocalStockHurt(pair.p1,hit),airJHurt:receipt};
  return {...pair,p1:c.trackQi?credit(victim,vo.power*.08):victim,p2:{...(c.trackQi?credit(pair.p2,vo.power*.17):pair.p2),airJContact:true},freeze:3,contacts:[hit]};
 }
 // Special action early returns bypass the ordinary actor stamina clock.
 return f({step(a,b,input,c){const next=step(a,b,input,c);return next&&stepSteelStamina(a,next,c.animation);},contact,drawActor(ctx,a){return ownsLocalNarutoAirJ(a)&&a.airJState.phase==="air-j"&&pack.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}});
}
