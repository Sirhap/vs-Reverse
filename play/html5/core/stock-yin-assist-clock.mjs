import {isTrainingYinAssistResources} from "./original-training-yin-assist-resources.mjs";
import {sampleTrainingYinContact,applyTrainingYinGuard} from "./stock-yin-assist-contact.mjs";
import {beginStockNarutoYinFly} from "./stock-naruto-ground-u-fly.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingYin=()=>F({actor:null,effects:empty});
export function beginTrainingYinWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingYinAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Yin and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects];
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(){
  const f=++actor.frame;
  if(media.actor.sound(f))emit("sound",actor,{frame:f});
  if(f===13){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===40){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===43){emit("shine",actor,{frame:f,color:16777215,alpha:.3,blend:"lighter"});emit("shine",actor,{frame:f,color:1069248,alpha:.16,blend:"darken"});}
  if(f===55){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===69){fx("portal",actor,{symbol:336,sound:20,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)advance();
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"yin-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,spent:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:336,sound:20});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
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
   if(paused||!world.animation||!actor||actor.spent||pair.contacts.length)return pair;
   const v=pair.p2,c=sampleTrainingYinContact(media,actor,v,{animation:true,stage});
   if(!c)return pair;
   const fly=c.kind==="hit"?beginStockNarutoYinFly(v,c):null;
   const next=fly?{...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly",qi:Math.min(300,v.qi+c.targetQiDelta)}:applyTrainingYinGuard(v,c);
   if(!next)return pair;
   actor.spent=true;contacts.push(c);emit(c.kind,actor,{frame:c.sourceFrame});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
