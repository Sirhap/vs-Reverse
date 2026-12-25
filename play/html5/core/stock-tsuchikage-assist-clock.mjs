import {isTrainingTsuchikageAssistResources} from "./original-training-tsuchikage-assist-resources.mjs";
import {sampleTrainingTsuchikageContact,applyTrainingTsuchikageGuard} from "./stock-tsuchikage-assist-contact.mjs";
import {beginStockNarutoTsuchikageFly} from "./stock-naruto-ground-u-fly.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {grantTsuchikageDefense,stepTsuchikageDefense,applyTsuchikageOwnerDefense} from "./stock-tsuchikage-owner-defense.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingTsuchikage=()=>F({actor:null,buff:null,effects:empty});
export const stepTsuchikageAssistVictim=(v,args)=>stepStockAssistOrdinaryVictim(v,args,{holdKey:"tsuchikageHurtHold",resumeKey:"tsuchikageResume"});
export function beginTrainingTsuchikageWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingTsuchikageAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Tsuchikage and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],buff=old.buff;
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(owner){
  const f=++actor.frame;
  for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===16){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===30){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===33){buff=grantTsuchikageDefense(media,owner,buff);if(!buff)throw Error("Original Tsuchikage owner grant failed");emit("defense",owner,{frame:f,remaining:300,defenseRate:1.3});effects=effects.filter(e=>e.type!=="sustain");fx("grant",{...owner,direct:1},{symbol:160});fx("sustain",{...owner,direct:owner.facing},{symbol:161});}
  if(f===36)emit("shine",actor,{frame:f,color:9461816,alpha:.2});
  if(f===62){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===65){fx("portal",actor,{symbol:776,sound:10,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:e.type==="sustain"?Infinity:16));
  if(actor?.cinematic)advance(null);
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"tsuchikage-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){if(buff?.remaining>0&&!paused){buff=stepTsuchikageDefense(media,buff);if(buff.remaining===0){effects=effects.filter(e=>e.type!=="sustain");emit("defense-restored",a,{defenseRate:1});}}return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)advance(pair.p1);
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation)return pair;
   pair=applyTsuchikageOwnerDefense(media,buff,pair);
   if(!actor||pair.contacts.length)return pair;
   const v=pair.p2,c=sampleTrainingTsuchikageContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   const fly=c.kind==="hit"&&c.hitVO.hurtType===1?beginStockNarutoTsuchikageFly(v,c):null;
   if(c.kind==="hit"&&c.hitVO.hurtType===1&&!fly)return pair;
   const next=fly?{...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly"}:
    c.kind==="hit"?beginStockAssistOrdinaryVictim(v,c,{active:"tsuchikage-assist-hurt",hold:18,holdKey:"tsuchikageHurtHold"}):applyTrainingTsuchikageGuard(v,c);
   if(!next)return pair;
   contacts.push(c);emit(c.kind,actor,{frame:c.sourceFrame,id:c.id});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:c.kind==="hit"?{...next,qi:Math.min(300,v.qi+c.targetQiDelta)}:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(owner){if(owner)effects=effects.map(e=>e.type==="sustain"?F({...e,x:owner.x,y:owner.y}):e);const state=F({actor:actor?F(actor):null,buff,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
