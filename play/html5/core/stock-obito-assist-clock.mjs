// Original fz movie: separate bisha clock, 500ms slow window and the actual
// air-retreat flame marker. The target's authored ordinary hurt is not fly.
import {isOriginalArcadeObito} from "./original-arcade-obito-resources.mjs";
import {isVerifiedOriginalMode40WuyingcunPack} from "./original-mode40-wuyingcun-resources.mjs";
import {isVerifiedOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {isTrainingObitoAssistResources} from "./original-training-obito-assist-resources.mjs";
import {readNarutoSecondJTargetBody,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const OBITO_ASSIST_HIT=F({id:"atm1",power:100,hitType:7,hitx:5,hity:5,hurtTime:700,hurtType:0,isBreakDef:false});
export const newTrainingObito=()=>F({actor:null,effects:empty,slow:0,slowOccurred:false,effectResidual:0});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 if(v.id==="ichigo")return readIchigoNarutoJ1TargetBody(v.active==="ground-u"?1:v.frame);
 if(v.active==="hurt"||v.active==="obito-hurt")return readNarutoSecondJTargetBody(v.frame);
 return null;
}
export function sampleTrainingObitoContact(media,a,v,{animation,stage}={}){
 if(!isTrainingObitoAssistResources(media)||stage!==XIANSHI_STAGE)return null;
 return sampleObitoContact(media.actor,a,v,{animation,stage,seat:1});
}
function sampleObitoContact(media,a,v,{animation,stage,seat}){
 if(animation!==true||a?.kind!=="obito-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.slot!==(seat===1?"p2":"p1")||v.id!==(seat===1?"naruto":"ichigo")||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||!v.grounded||v.y!==stage.playerBottom)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(media.hit(a.frame),{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));
 if(!rect)return null;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct}))return F({unsupported:"front-guard",rect});
 if(!Number.isFinite(v.hp)||v.hp<=100)return F({unsupported:"lethal-contact",rect});
 return F({kind:"hit",attacker:"obito-assist",target:v.slot,id:"atm1",hitVO:OBITO_ASSIST_HIT,hitType:7,sourceFrame:a.frame,hpBefore:v.hp,hpAfter:v.hp-100,rawDamage:100,
  hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:5*a.direct,y:5}),ownerQiDelta:15,targetQiDelta:8,freeze:24});
}
function beginVictim(v,h){
 return {...v,hp:h.hpAfter,active:"obito-hurt",pose:"hurt",actionState:21,actionLabel:"被打",frame:v.id==="ichigo"?777:1033,cachedBodyFrame:null,childFrame:0,
  hurt:null,strike:null,hurtAge:0,obitoHurtHold:24,hitGap:4,canBeHit:false,isAllowBeHit:false,
  defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,justDefenseFrames:0,
  vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
  gravity:v.gravity??4,isFighter:true,isAlive:true,isApplyG:true,platformContact:v.platformContact??null};
}
export function stepObitoAssistVictim(v,{camera,animation,stage,speedPlus=.5}={}){
 const s=stepStockJumpPhysics(v,{stage,camera:camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera,speedPlus,actorSpeedPlus:speedPlus});
 s.grounded=!s.inAir;if(!animation)return s;
 const age=v.hurtAge+1,gap=Math.max(0,v.hitGap-1),f=(v.id==="ichigo"?777:1033)+Math.min(age,7);
 if(age<=v.obitoHurtHold)return {...s,frame:f,cachedBodyFrame:f,hurtAge:age,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 // Currently admitted target is standing on the stage bottom. A positive
 // hitY never creates an upward flight; no guessed falling pose on a ledge.
 if(s.inAir)return {...s,hurtAge:age,canBeHit:false,isAllowBeHit:false};
 const idle=createStockWalk(v.id,{x:s.x,y:s.y,facing:s.facing});
 return {...s,...idle,move:createJumpPreviewState(idle),active:"move",pose:"idle",actionState:0,actionLabel:"站立",frame:1,
  grounded:true,inAir:false,child:2,idleFrame:2,obitoHurtHold:null,obitoResume:true,hitGap:0,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,justDefenseFrames:6};
}
export function beginTrainingObitoWall(old,args={}){
 if(!isTrainingObitoAssistResources(args.media)||args.stage!==XIANSHI_STAGE)throw TypeError("Signed original Obito and city required");
 return beginObitoWall(old,{...args,seat:1});
}
export function beginArcadeObitoWall(old,{map,...args}={}){
 if(!isOriginalArcadeObito(args.media)||!(isVerifiedOriginalMode40WuyingcunPack(map)||isVerifiedOriginalMode40SenlinPack(map)))throw TypeError("Signed original enemy Obito/map required");
 return beginObitoWall(old,{...args,stage:map.stage,seat:2});
}
function beginObitoWall(old,{input={},paused=false,effectAnimation=false,media,stage,clock,seat}){
 if(typeof clock?.setAnimateFps!=="function")throw TypeError("Original battle clock required");
 const ownerSlot=seat===1?"p1":"p2",targetSlot=seat===1?"p2":"p1";
 const groundedOwner=a=>a.grounded&&(a.y===stage.playerBottom||seat===2&&a.platformContact&&stage.floors.includes(a.platformContact)&&a.y===a.platformContact.y);
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],slow=old.slow,slowOccurred=old.slowOccurred,effectResidual=old.effectResidual;
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a?.x??null,y:a?.y??null,direct:a?.direct??null,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 if(!paused&&slow>0&&--slow===0){clock.setAnimateFps(30);emit("slow-resume",actor,{fps:30});}
 let pulse=false;
 if(!paused){
  // EffectCtrl changes its independent animation gap without resetting
  // residue, unlike GameCtrl.setAnimateFPS's fighter callback divider.
  if(slowOccurred){const gap=slow>0?2:1;pulse=effectResidual++>=gap;if(pulse)effectResidual=0;}
  else{pulse=effectAnimation;effectResidual=pulse?0:1;}
 }
 const speed=slow>0?1/3:.5;
 function advance(target){
  const f=++actor.frame;
  if(media.actor.sound(f))emit("sound",actor,{frame:f});
  if(f===13){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===28){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===39){
   const from={x:actor.x,y:actor.y};actor.x=target.x+30*actor.direct;actor.y=target.y-20;actor.direct=actor.x<target.x?1:-1;actor.vecX=-actor.direct;actor.vecY=-1;
   emit("move-target",actor,{frame:f,from,targetX:target.x,targetY:target.y,vecX:actor.vecX,vecY:actor.vecY});
  }
  if(f===40){slow=30;slowOccurred=true;clock.setAnimateFps(20);emit("slow",actor,{frame:f,factor:1.5,wallCount:30,fps:20});}
  if(f===46){actor.vecX=-5*actor.direct;actor.vecY=-5;actor.dampingX=.1;actor.dampingY=.1;emit("move",actor,{frame:f,vecX:actor.vecX,vecY:-5,dampingX:.1,dampingY:.1});}
  if(f===64){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===75){fx("portal",actor,{symbol:776,sound:10});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(pulse){effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?11:16));if(actor?.cinematic)advance(null);}
 return {
  pauseWorld:actor?.cinematic===true,speedPlus:speed,cameraTween:slowOccurred?(slow>0?3:2):null,effectAnimation:pulse,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot===ownerSlot&&(seat===1?a.id==="ichigo":["pain","konan","madara"].includes(a.id))&&a.fzqi>=100&&!actor&&a.alive&&groundedOwner(a)&&[0,20].includes(a.actionState)){
    actor={kind:"obito-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,spent:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:speed,actorSpeedPlus:speed});
    const target=pair[targetSlot];if(world.animation)advance({x:target.renderX??target.x,y:target.renderY??target.y});
   }
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||!actor||actor.spent)return pair;
   const v=pair[targetSlot],owner=pair[ownerSlot],c=sampleObitoContact(media.actor,actor,v,{animation:true,stage,seat});
   if(!c)return pair;
   if(c.unsupported||pair.contacts.length){emit("unsupported-contact",actor,{frame:actor.frame,reason:c.unsupported??"concurrent-contact"});return pair;}
   actor.spent=true;contacts.push(c);emit("hit",actor,{frame:c.sourceFrame});
   return {...pair,[ownerSlot]:{...owner,qi:Math.min(300,owner.qi+15)},[targetSlot]:{...beginVictim(v,c),qi:Math.min(300,v.qi+8)},freeze:24,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),slow,slowOccurred,effectResidual});
   return F({state,evidence:F({...state,events:F(events),contacts:F(contacts),effectAnimation:pulse,speedPlus:speed})});},
 };
}
