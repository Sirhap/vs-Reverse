import {isTrainingHinataAssistResources} from "./original-training-hinata-assist-resources.mjs";
import {sampleTrainingHinataContact} from "./stock-hinata-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingHinata=()=>F({actor:null,effects:empty});
export const stepHinataAssistVictim=(v,args)=>stepStockAssistOrdinaryVictim(v,args,{holdKey:"hinataHurtHold",resumeKey:"hinataResume"});
export function beginTrainingHinataWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingHinataAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Hinata and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects];
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(){
  const f=++actor.frame;
  for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===13){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===28){actor.cinematic=false;emit("restore",actor,{frame:f});actor.vecX=5*actor.direct;actor.dampingX=.5;emit("move",actor,{frame:f,vecX:actor.vecX,dampingX:.5});}
  if(f===30)emit("shine",actor,{frame:f,color:16777215,alpha:.3});
  if(f===49){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===65){fx("portal",actor,{symbol:776,sound:10,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)advance();
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"hinata-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)advance();
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||!actor||pair.contacts.length)return pair;
   const v=pair.p2,c=sampleTrainingHinataContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   const next=beginStockAssistOrdinaryVictim(v,c,{active:"hinata-assist-hurt",hold:33,holdKey:"hinataHurtHold"});
   contacts.push(c);emit("hit",actor,{frame:c.sourceFrame,id:c.id});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:{...next,qi:Math.min(300,v.qi+c.targetQiDelta)},freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
