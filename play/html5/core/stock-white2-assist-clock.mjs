import {isOriginalWhite2Assist} from "./original-stock-white2-assist.mjs";
import {sampleTrainingWhite2Contact,applyTrainingWhite2Guard} from "./stock-white2-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {beginStockNarutoWhite2HeavyDown,stepStockNarutoAirUHeavyDown} from "./stock-naruto-air-u-heavy-down.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingWhite2=()=>F({actor:null,effects:empty,slow:0,slowOccurred:false,effectResidual:0});
export function stepTrainingWhite2Victim(v,args){
 if(v.active!=="white2-heavy-down")return stepStockAssistOrdinaryVictim(v,args,{holdKey:"white2HurtHold",resumeKey:"white2Resume"});
 const {state,receipt}=stepStockNarutoAirUHeavyDown(v.white2Heavy,{...args,camera:args.camera?.targetRect?{zoom:args.camera.zoom,autoZoomMin:1,screenRect:args.camera.targetRect}:args.camera});
 const s={...v,...state,white2Heavy:state,white2HeavyEvents:receipt?.events??empty};
 if(state.phase!=="idle")return s;
 const walk=createStockWalk("naruto",{x:s.x,y:s.y,facing:s.facing});return {...s,...walk,move:createJumpPreviewState(walk),active:"move",pose:"idle",grounded:true,frame:1,childFrame:0,white2Heavy:null,white2Resume:true,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null};
}
export function beginTrainingWhite2Wall(old,{input={},paused=false,effectAnimation=false,media,stage,clock}={}){
 if(typeof clock?.setAnimateFps!=="function"||!isOriginalWhite2Assist(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original White2 and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],slow=old.slow,slowOccurred=old.slowOccurred,effectResidual=old.effectResidual;const events=[],contacts=[];
 const emit=(type,extra={})=>{const e=F({type,x:actor.x,y:actor.y,direct:actor.direct,frame:actor.frame,...extra});events.push(e);return e;};
 const fx=(type,extra={})=>effects.push(F({...emit(type,extra),age:0}));
 if(!paused&&slow>0&&--slow===0){clock.setAnimateFps(30);events.push(F({type:"slow-resume",fps:30}));}
 let pulse=false;
 if(!paused){
  if(slowOccurred){const gap=slow>0?2:1;pulse=effectResidual++>=gap;if(pulse)effectResidual=0;}
  else{pulse=effectAnimation;effectResidual=pulse?0:1;}
 }
 const speed=slow>0?1/3:.5;
 function place(target,dx,dy,turn){
  actor.x=target.x+dx*actor.direct;
  actor.y=target.y+dy;if(turn)actor.direct=actor.x<target.x?1:-1;
  emit("target-position",{targetX:target.x,targetY:target.y,dx,dy,turn});
 }
 function enter(frame,target){
  actor.frame=frame;if(media.sound(frame))emit("actor-sound");
  if(frame===15){actor.cinematic=true;fx("bisha",{symbol:842,sound:8,y:actor.y-50});}
  if(frame===29){actor.cinematic=false;emit("restore");}
  if(frame===32){place(target,50,0,true);slow=30;slowOccurred=true;clock.setAnimateFps(20);emit("slow",{factor:1.5,wallCount:30,fps:20});}
  if(frame===44){
   const eligible=target.active==="white2-assist-hurt"&&target.white2Contact?.id==="atm1";emit("just-hit",{id:"atm1",eligible});
   if(eligible){emit("success-branch",{to:69});enter(69,target);}
  }
  if(frame===55){fx("portal",{symbol:336,sound:20});emit("retire",{parked:1,portal:true});actor=null;}
  if(frame===70){place(target,-30,-50,false);actor.vecX=actor.direct;actor.vecY=-1;}
  if(frame===90){actor.vecX=0;actor.vecY=0;emit("stop-move");}
  if(frame===93){actor.isAttacking=false;emit("end-act");}
  if(frame===96){fx("portal",{symbol:336,sound:20});emit("retire",{parked:1,portal:true});actor=null;}
 }
 if(pulse){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)enter(actor.frame+1,null);
 }
 return {
  pauseWorld:actor?.cinematic===true,speedPlus:speed,cameraTween:slowOccurred?(slow>0?3:2):null,effectAnimation:pulse,
  beforeActor(a){
   if(!paused&&!actor&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"white2-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,
     vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",{symbol:336,sound:20});emit("call",{fzqiBefore:a.fzqi,fzqiAfter:0});enter(2,null);return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:speed,actorSpeedPlus:speed});
    if(world.animation)enter(actor.frame+1,pair.p2);
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||pair.contacts.length||!actor)return pair;
   const v=pair.p2,c=sampleTrainingWhite2Contact(media,actor,v,{animation:true,stage});if(!c)return pair;
   const heavy=c.kind==="hit"&&c.hitVO.hurtType===1?beginStockNarutoWhite2HeavyDown(v,c):null;
   const next=heavy?{...v,...heavy.state,white2Heavy:heavy.state,white2HeavyEvents:heavy.receipt.events,active:"white2-heavy-down"}:
    c.kind==="hit"&&c.hitVO.hurtType===0?{...beginStockAssistOrdinaryVictim(v,c,{active:"white2-assist-hurt",hold:Math.round(c.hitVO.hurtTime*.03)+3,holdKey:"white2HurtHold"}),white2HurtHit:c.id,white2Contact:c}:applyTrainingWhite2Guard(v,c);
   if(!next)return pair;contacts.push(c);emit(c.kind,{id:c.id});return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:c.kind==="hit"?{...next,qi:Math.min(300,v.qi+c.targetQiDelta)}:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),slow,slowOccurred,effectResidual});return F({state,evidence:F({...state,effectAnimation:pulse,speedPlus:speed,events:F(events),contacts:F(contacts)})});},
 };
}
