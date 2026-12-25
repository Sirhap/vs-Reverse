import {isTrainingRangikuAssistResources} from "./original-training-rangiku-assist-resources.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {sampleTrainingRangikuContact,applyTrainingRangikuGuard} from "./stock-rangiku-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_FRAMES as J} from "./stock-jump.mjs";
import {stepSaiFall} from "./stock-training-sai-lane.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingRangiku=()=>F({actor:null,effects:empty,attackers:empty,serial:0});
export function stepRangikuAssistVictim(v,args){
 let n=stepStockAssistOrdinaryVictim(v,args,{holdKey:"rangikuHurtHold",resumeKey:"rangikuResume"});
 if(v.rangikuBreak&&args.animation){const e=stepStockGuardEnergyAnimation({...n,actionState:v.actionState});n={...n,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad,rangikuBreak:n.active==="rangiku-assist-hurt"};}
 if(n.active==="rangiku-assist-hurt"&&n.inAir&&n.hurtAge>n.rangikuHurtHold){
  return {...n,active:"rangiku-fall",pose:"jump",frame:J.fall,childFrame:2,actionLabel:"落",actionState:0,vecX:0,cachedBodyFrame:null,canBeHit:false};
 }
 return n;
}
export function stepRangikuAssistFall(v,args){
 const n=stepSaiFall({...v,active:v.active==="rangiku-fall"?"sai-fall":"sai-land"},args);
 return n.active==="sai-fall"?{...n,active:"rangiku-fall"}:n.active==="sai-land"?{...n,active:"rangiku-land"}:n;
}
export function beginTrainingRangikuWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingRangikuAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Rangiku and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],attackers=old.attackers.map(b=>({...b})),serial=old.serial;
 const events=[],contacts=[],spec=media.actor.attacker();
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(pair){
  const f=++actor.frame;for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===12){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===37){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===45){
   if(!pair?.p2)throw Error("Target required for original detached ash spawn");
   const v=pair.p2,b={id:++serial,kind:"rangiku-ash",frame:1,ownerX:actor.x,x:v.x+spec.targetOffset[0]*actor.direct,y:v.y+spec.targetOffset[1],direct:actor.direct};
   attackers.push(b);emit("add-attacker",b,{frame:f,id:b.id,symbol:30,targetX:v.x,targetY:v.y,applyG:false});
   emit("shine",actor,{frame:f,color:9461816,alpha:.2});
  }
  if(f===109){fx("portal",actor,{symbol:336,sound:20,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)advance();
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"rangiku-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:336,sound:20});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)advance(pair);
   }
   if(!paused&&!actor?.cinematic&&world.animation)attackers=attackers.filter(b=>{
    if(++b.frame===spec.remove){emit("attacker-retire",b,{id:b.id,reason:"timeline",frame:b.frame});return false;}
    return true;
   });
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||pair.contacts.length)return pair;
   const v=pair.p2;
   for(const b of attackers){const c=sampleTrainingRangikuContact(media,b,v,{animation:true,stage});if(!c)continue;
    const next=c.kind==="hit"?{...beginStockAssistOrdinaryVictim(v,c,{active:"rangiku-assist-hurt",hold:18,holdKey:"rangikuHurtHold"}),qi:Math.min(300,v.qi+c.targetQiDelta),rangikuBreak:false}:applyTrainingRangikuGuard(v,c);
    if(!next)continue;contacts.push(c);emit(c.kind,b,{frame:b.frame,id:b.id});
    return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:next,freeze:c.freeze,contacts:F([c])};
   }
   return pair;
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),attackers:F(attackers.map(F)),serial});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
