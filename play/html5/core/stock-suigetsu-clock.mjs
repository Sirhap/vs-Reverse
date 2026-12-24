// AssisiterCtrler source root and grounded shadow-step/dual-sword lifecycle.
// Only original grounded warm Naruto body, source type1 and airborne type6
// hurtType0 are admitted. Type6 is not Tenten's distinct hurtType1 flight.
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_FRAMES as J} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
const F=Object.freeze,none=F([]);
export const SUIGETSU_HITS=F({
 atm1:F({id:"atm1",power:20,hitType:1,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false}),
 atm2:F({id:"atm2",power:50,hitType:6,hitx:5,hity:-5,hurtTime:600,hurtType:0,isBreakDef:false}),
});
export const newSuigetsu=()=>F({actor:null,effects:none,slow:0,slowOccurred:false});
function idle(a,resumed=false){
 const s=createStockWalk(a.id,{x:a.x,y:a.y,facing:a.facing});
 return {...a,...s,move:createJumpPreviewState(s),active:"move",pose:"idle",actionState:0,actionLabel:"站立",
   idleFrame:2,child:2,hitGap:0,canBeHit:!resumed,isAllowBeHit:!resumed,cachedBodyFrame:null,grounded:true,
   inAir:false,gravity:4,suigetsuHurtHold:null,suigetsuResume:resumed,justDefenseFrames:6};
}
export function stepSuigetsuVictim(v,{camera,animation,stage,speedPlus=.5}){
 const a=stepStockJumpPhysics(v,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},speedPlus,actorSpeedPlus:speedPlus});
 a.grounded=!a.inAir;
 if(v.active==="suigetsu-hurt"&&animation){
  const age=v.hurtAge+1,frame=(v.id==="ichigo"?777:1033)+Math.min(age,7),hitGap=Math.max(0,v.hitGap-1);
  if(age>v.suigetsuHurtHold){
   if(!a.inAir)return idle(a,true);
   return {...a,active:"suigetsu-fall",pose:"jump",frame:J.fall,childFrame:2,actionLabel:"落",actionState:0,
     vecX:0,cachedBodyFrame:null,canBeHit:false,isAllowBeHit:false};
  }
  Object.assign(a,{hurtAge:age,frame,cachedBodyFrame:frame,hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0});
 }
 if(v.active==="suigetsu-fall"&&!a.inAir)Object.assign(a,{active:"suigetsu-land",frame:J.land,childFrame:null,actionLabel:"落地",vecX:0,vecY:0});
 if(animation&&a.active==="suigetsu-land"&&++a.frame>=J.landIdleCallback)return idle(a);
 if(animation&&a.active==="suigetsu-fall")a.childFrame=a.childFrame%4+1;
 return a;
}
function beginHurt(v,h){
 return {...v,hp:h.hpAfter,active:"suigetsu-hurt",pose:"hurt",actionState:21,actionLabel:"被打",frame:v.id==="ichigo"?777:1033,cachedBodyFrame:null,
  hurt:null,strike:null,hurtAge:0,suigetsuHurtHold:Math.round(h.hitVO.hurtTime/1000*30)+3,hitGap:4,canBeHit:false,isAllowBeHit:false,
  defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,justDefenseFrames:0,
  vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
  gravity:v.gravity??4,isFighter:true,isAlive:true,isApplyG:true,platformContact:v.platformContact??null};
}
function targetBody(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(["hurt","suigetsu-hurt"].includes(v.active))return v.id==="ichigo"?readIchigoNarutoJ1TargetBody(v.frame):readNarutoSecondJTargetBody(v.frame);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1).body;
 return null;
}
export function beginSuigetsuWall(prior,{input={},paused=false,effectAnimation=false,media,stage,clock,seat=1}={}){
 let actor=prior.actor?{...prior.actor,spent:[...prior.actor.spent]}:null,effects=[...prior.effects],slow=prior.slow,slowOccurred=prior.slowOccurred;
 const events=[],contacts=[];
 function emit(type,a,extra={}){const e=F({type,x:a?.x??null,y:a?.y??null,direct:a?.direct??null,...extra});events.push(e);return e;}
 function fx(type,a,extra){effects.push(F({...emit(type,a,extra),age:0}));}
 if(!paused&&slow>0&&--slow===0){clock.setAnimateFps(30);emit("slow-resume",actor,{fps:30});}
 const speed=slow>0?1/3:.5;
 const targetOf=pair=>seat===1?pair.p2:pair.p1,ownerOf=pair=>seat===1?pair.p1:pair.p2;
 function advance(target){
  const f=++actor.frame;
  if(media.sound(f))emit("sound",actor,{frame:f,sound:15});
  if(f===13){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===28){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===35){
   const from=actor.x,x=target.x;
   actor.x=x+80*actor.direct;actor.direct=actor.x<x?1:-1;
   emit("move-to-target",actor,{frame:f,from,targetX:x,offset:80});
   slow=30;slowOccurred=true;clock.setAnimateFps(20);emit("slow",actor,{frame:f,factor:1.5,wallCount:30,fps:20});
  }
  if(f===44||f===53){actor.vecX=10*actor.direct;emit("sword-move",actor,{frame:f,vecX:actor.vecX,damping:1});}
  if(f===64){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===75){fx("portal",actor,{sound:10,symbol:776});emit("retire",actor,{frame:f});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?11:16));
  if(actor?.cinematic)advance(null);
 }
 return {
  pauseWorld:actor?.cinematic===true,speedPlus:speed,cameraTween:slowOccurred?(slow>0?3:2):null,
  beforeActor(a){
   if(a.suigetsuResume===true&&a.active==="move")a={...a,suigetsuResume:false,canBeHit:true,isAllowBeHit:true};
   if(input.assist&&a.fzqi>=100&&a.alive&&a.grounded&&(a.y===stage.playerBottom||seat===2&&a.platformContact&&stage.floors.includes(a.platformContact)&&a.y===a.platformContact.y)&&[0,20].includes(a.actionState)){
    actor={kind:"suigetsu",x:a.x-30*a.facing,y:a.y,direct:a.facing,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:1,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null,frame:2,cinematic:false,isAttacking:true,spent:[]};
    fx("portal",actor,{sound:10,symbol:776});emit("call",actor,{frame:2});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(animation?.2:0))};},
  beforeContacts(pair,{animation,camera}){
   if(actor&&!actor.cinematic){
    if(seat===2){
     // Source GameMainLogicCtrler checks cached platform, applies gravity,
     // integrates velocity, and only then advances the root frame.
     actor=stepStockJumpPhysics(actor,{stage,camera:camera?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:undefined,
       speedPlus:speed,actorSpeedPlus:speed});
    }else{actor.x+=actor.vecX*speed;actor.vecX=Math.sign(actor.vecX)*Math.max(0,Math.abs(actor.vecX)-speed/.5);}
    const target=targetOf(pair);
    if(animation)advance({x:target.renderX??target.x});
   }
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,{animation,mode=40}){
   const v=targetOf(pair),owner=ownerOf(pair);if(!animation||!actor||actor.cinematic||!v.alive||v.id!==(seat===1?"naruto":"ichigo")||
      v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false)return pair;
   const mark=media.hit(actor.frame);if(!mark||actor.spent.includes(mark.id))return pair;
   const rect=stockSecondJIntersection(stockSecondJWorldRect(mark.box,{x:actor.x,y:actor.y,facing:actor.direct}),stockSecondJWorldRect(targetBody(v),v));
   if(!rect)return pair;
   if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:actor.x,facing:actor.direct})){
    emit("unsupported-contact",actor,{reason:"front-guard",id:mark.id,frame:actor.frame});return pair;
   }
   const vo=SUIGETSU_HITS[mark.id];
   if(pair.contacts.length||mode!==40&&v.hp<=vo.power){emit("unsupported-contact",actor,{reason:pair.contacts.length?"concurrent-contact":"lethal-contact",id:mark.id,frame:actor.frame});return pair;}
   const vy=v.inAir&&vo.hity<=0?vo.hity-3:!v.inAir&&vo.hity<0?vo.hity-6:vo.hity;
   const hit=F({kind:"hit",attacker:"suigetsu",target:v.slot,id:mark.id,hitVO:vo,hitType:vo.hitType,sourceFrame:actor.frame,
     hpBefore:v.hp,hpAfter:Math.max(0,v.hp-vo.power),hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
     hurtVelocity:F({x:vo.hitx*actor.direct,y:vy}),freeze:vo.hitType===6?24:3});
   actor.spent.push(mark.id);contacts.push(hit);emit("hit",actor,{frame:actor.frame,id:mark.id});
   return {...pair,[owner.slot]:{...owner,qi:Math.min(300,owner.qi+vo.power*.15)},
     [v.slot]:{...beginHurt(v,hit),qi:Math.min(300,v.qi+vo.power*.08)},freeze:hit.freeze,contacts:F([hit])};
  },
  finish(){const state=F({actor:actor?F({...actor,spent:F(actor.spent)}):null,effects:F(effects),slow,slowOccurred});
   return F({state,evidence:F({...state,events:F(events),contacts:F(contacts),speedPlus:speed})});}
 };
}
