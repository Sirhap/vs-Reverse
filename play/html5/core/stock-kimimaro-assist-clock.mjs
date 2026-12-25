import {isTrainingKimimaroAssistResources} from "./original-training-kimimaro-assist-resources.mjs";
import {sampleTrainingKimimaroCheck,sampleTrainingKimimaroContact,applyTrainingKimimaroGuard} from "./stock-kimimaro-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingKimimaro=()=>F({actor:null,effects:empty});
export const stepKimimaroAssistVictim=(v,args)=>stepStockAssistOrdinaryVictim(v,args,{holdKey:"kimimaroHurtHold",resumeKey:"kimimaroResume"});
export function beginTrainingKimimaroWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingKimimaroAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Kimimaro and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects];
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function finishActor(f){fx("portal",actor,{symbol:776,sound:10,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 function advance(){
  const f=++actor.frame;
  if(f===16){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===30){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===34){actor.vecX=20*actor.direct;actor.vecY=0;actor.checking=true;fx("dash",actor,{symbol:386,sound:18});emit("chase",actor,{frame:f,vecX:actor.vecX,check:"atm0",branch:70});}
  if(f===50){actor.isAttacking=false;actor.dampingX=2;actor.checking=false;emit("end-act",actor,{frame:f});emit("brake",actor,{frame:f,dampingX:2});}
  if(f===65){finishActor(f);return;}
  if(f===101){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===129)finishActor(f);
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:e.type==="dash"?19:16));
  if(actor?.cinematic)advance();
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"kimimaro-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,checking:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    const mark=sampleTrainingKimimaroCheck(media,actor,pair.p2,{stage});
    if(mark){const from=actor.frame;actor.frame=70;actor.checking=false;actor.dampingX=4;emit("target-branch",actor,{from,frame:70,hitRect:mark.hitRect});emit("brake",actor,{frame:70,dampingX:4});}
    if(world.animation)advance();
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||!actor||pair.contacts.length)return pair;
   const v=pair.p2,c=sampleTrainingKimimaroContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   const next=c.kind==="hit"?beginStockAssistOrdinaryVictim(v,c,{active:"kimimaro-assist-hurt",hold:15,holdKey:"kimimaroHurtHold"}):applyTrainingKimimaroGuard(v,c);
   if(!next)return pair;contacts.push(c);emit(c.kind,actor,{frame:c.sourceFrame,id:c.id});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:c.kind==="hit"?{...next,qi:Math.min(300,v.qi+c.targetQiDelta)}:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
