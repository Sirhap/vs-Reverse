import {isOriginalMinatoAssist} from "./original-stock-minato-assist.mjs";
import {sampleTrainingMinatoContact,applyTrainingMinatoGuard} from "./stock-minato-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {beginStockNarutoMinatoHeavyDown,stepStockNarutoAirUHeavyDown} from "./stock-naruto-air-u-heavy-down.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingMinato=()=>F({actor:null,effects:empty,stamps:empty,shadowClock:0});
export function stepTrainingMinatoVictim(v,args){
 if(v.active!=="minato-heavy-down")return stepStockAssistOrdinaryVictim(v,args,{holdKey:"minatoHurtHold",resumeKey:"minatoResume"});
 const {state,receipt}=stepStockNarutoAirUHeavyDown(v.minatoHeavy,{...args,camera:args.camera?.targetRect?{zoom:args.camera.zoom,autoZoomMin:1,screenRect:args.camera.targetRect}:args.camera});
 const s={...v,...state,minatoHeavy:state,minatoHeavyEvents:receipt?.events??empty};
 if(state.phase!=="idle")return s;
 const walk=createStockWalk("naruto",{x:s.x,y:s.y,facing:s.facing});return {...s,...walk,move:createJumpPreviewState(walk),active:"move",pose:"idle",grounded:true,frame:1,minatoHeavy:null,minatoResume:true,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null};
}
export function beginTrainingMinatoWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isOriginalMinatoAssist(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Minato and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],stamps=[...old.stamps],shadowClock=old.shadowClock;const events=[],contacts=[];
 const emit=(type,extra={})=>{const e=F({type,x:actor.x,y:actor.y,direct:actor.direct,frame:actor.frame,...extra});events.push(e);return e;};
 const fx=(type,extra={})=>effects.push(F({...emit(type,extra),age:0}));
 const place=(target,dx,dy)=>{actor.x=target.x+dx*actor.direct;actor.y=target.y+dy;emit("target-position",{targetX:target.x,targetY:target.y,dx,dy});};
 function enter(frame,target){
  actor.frame=frame;if(media.sound(frame))emit("actor-sound");
  if(frame===3){actor.cinematic=true;fx("bisha",{symbol:842,sound:8,y:actor.y-50});}
  if(frame===25){actor.cinematic=false;emit("restore");}
  if(frame===31){place(target,-100,0);Object.assign(actor,{vecX:15*actor.direct,vecY:0,dampingX:.5,dampingY:0,shadow:true});emit("shadow-start",{rgb:[200,200,0]});}
  if(frame===35){emit("shine",{color:16777215});emit("shine",{color:1069248});}
  if(frame===40||frame===139){actor.shadow=false;emit("shadow-end");}
  if(frame===50){const eligible=target.active==="minato-assist-hurt"&&target.minatoHurtHit==="atm2";
   emit("just-hit",{id:"atm2",eligible});if(eligible){emit("success-branch",{to:62});enter(62,target);}}
  if(frame===60){emit("miss-branch",{to:128});enter(128,target);}
  if(frame===70)place(target,10,0);
  if(frame===85||frame===164){actor.isAttacking=false;emit("end-act");}
  // finish(false) has no outgoing portal or its audio.
  if(frame===91||frame===170){emit("retire",{parked:1,portal:false});actor=null;}
  if(frame===134){place(target,-20,-200);Object.assign(actor,{vecX:0,vecY:20,shadow:true});emit("shadow-start",{rgb:[200,200,0]});}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)enter(actor.frame+1,null);
  if(actor?.shadow&&shadowClock++>1){shadowClock=0;stamps.push(F({frame:actor.frame,x:actor.x,y:actor.y,direct:actor.direct,alpha:.8}));}
  for(let i=0;i<stamps.length;i++){const a=stamps[i],alpha=a.alpha-.1;if(alpha<=0)stamps.splice(i,1);else stamps[i]=F({...a,alpha});}
  if(!actor?.shadow&&!stamps.length)shadowClock=0;
 }
 return {
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&!actor&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"minato-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,shadow:false,
     vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",{symbol:776,sound:10});emit("call",{fzqiBefore:a.fzqi,fzqiAfter:0});enter(2,null);return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)enter(actor.frame+1,pair.p2);
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||pair.contacts.length||!actor)return pair;
   const v=pair.p2,c=sampleTrainingMinatoContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   const heavy=c.kind==="hit"&&c.hitVO.hurtType===1?beginStockNarutoMinatoHeavyDown(v,c):null;
   const next=heavy?{...v,...heavy.state,minatoHeavy:heavy.state,minatoHeavyEvents:heavy.receipt.events,active:"minato-heavy-down"}:
    c.kind==="hit"&&c.hitVO.hurtType===0?{...beginStockAssistOrdinaryVictim(v,c,{active:"minato-assist-hurt",hold:Math.round(c.hitVO.hurtTime*.03)+3,holdKey:"minatoHurtHold"}),minatoHurtHit:c.id,minatoContact:c}:applyTrainingMinatoGuard(v,c);
   if(!next)return pair;contacts.push(c);emit(c.kind,{id:c.id});return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:c.kind==="hit"?{...next,qi:Math.min(300,v.qi+c.targetQiDelta)}:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),stamps:F(stamps),shadowClock});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
