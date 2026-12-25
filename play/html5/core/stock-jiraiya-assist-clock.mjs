import {isTrainingJiraiyaAssistResources} from "./original-training-jiraiya-assist-resources.mjs";
import {sampleTrainingJiraiyaContact,applyTrainingJiraiyaGuard} from "./stock-jiraiya-assist-contact.mjs";
import {beginStockNarutoJiraiyaFly} from "./stock-naruto-ground-u-fly.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingJiraiya=()=>F({actor:null,effects:empty});
export const stepJiraiyaAssistVictim=(v,args)=>stepStockAssistOrdinaryVictim(v,args,{holdKey:"jiraiyaHurtHold",resumeKey:"jiraiyaResume"});
export function beginTrainingJiraiyaWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingJiraiyaAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Jiraiya and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects];
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(target){
  const f=++actor.frame;
  if(media.actor.sound(f))emit("sound",actor,{frame:f});
  if(f===10){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===30){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===36){actor.x=target.x-100*actor.direct;actor.y=target.y;emit("move-target",actor,{frame:f,targetX:target.x,targetY:target.y,offset:-100});}
  if(f===31||f===36){actor.vecX=10*actor.direct;actor.dampingX=f===31?1:.5;emit("move",actor,{frame:f,vecX:actor.vecX,dampingX:actor.dampingX});if(f===31)fx("dash",actor,{symbol:386,sound:18});}
  if(f===48)emit("shine",actor,{frame:f,color:16777215,alpha:.3});
  if(f===74){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===85){fx("portal",actor,{symbol:776,sound:10,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:e.type==="dash"?19:16));
  if(actor?.cinematic)advance(null);
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"jiraiya-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)advance({x:pair.p2.renderX??pair.p2.x,y:pair.p2.renderY??pair.p2.y});
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||!actor||pair.contacts.length)return pair;
   const v=pair.p2,c=sampleTrainingJiraiyaContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   const fly=c.kind==="hit"&&c.hitVO.hurtType===1?beginStockNarutoJiraiyaFly(v,c):null;
   if(c.kind==="hit"&&c.hitVO.hurtType===1&&!fly)return pair;
   const next=fly?{...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly"}:
    c.kind==="hit"?beginStockAssistOrdinaryVictim(v,c,{active:"jiraiya-assist-hurt",hold:27,holdKey:"jiraiyaHurtHold"}):applyTrainingJiraiyaGuard(v,c);
   if(!next)return pair;
   contacts.push(c);emit(c.kind,actor,{frame:c.sourceFrame,id:c.id});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:c.kind==="hit"?{...next,qi:Math.min(300,v.qi+c.targetQiDelta)}:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
