import {isTrainingMadaraAssistResources} from "./original-training-madara-assist-resources.mjs";
import {sampleTrainingMadaraContact,applyTrainingMadaraGuard} from "./stock-madara-assist-contact.mjs";
import {beginStockNarutoMadaraFly} from "./stock-naruto-ground-u-fly.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingMadara=()=>F({actor:null,attackers:empty,effects:empty});
export const stepMadaraAssistVictim=(v,args)=>stepStockAssistOrdinaryVictim(v,args,{holdKey:"madaraHurtHold",resumeKey:"madaraResume"});
export function beginTrainingMadaraWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingMadaraAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Madara and city required");
 let actor=old.actor?{...old.actor}:null,attackers=old.attackers.map(a=>({...a})),effects=[...old.effects];
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(target){
  const f=++actor.frame;
  for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===15){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===31){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===36){const b={kind:"madara-attacker",frame:1,x:target.x-20*actor.direct,y:actor.y-86,direct:actor.direct,ownerX:actor.x,cinematic:false,isAttacking:true,spawned:true};attackers.push(b);emit("spawn",b,{frame:f,symbol:45,targetX:target.x,targetOffsetX:-20,ownerY:actor.y,offsetY:-86,applyG:false});}
  if(f===37)emit("shine",actor,{frame:f,color:9461864,alpha:.2});
  if(f===66){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===78){fx("portal",actor,{symbol:776,sound:10,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)advance(null);
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&!attackers.length&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"madara-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)advance(pair.p2);
   }
   if(!paused&&world.animation)attackers=attackers.filter(b=>{
    if(actor)b.ownerX=actor.x;if(b.spawned){b.spawned=false;return true;}
    const f=++b.frame,s=media.actor.attackerSound(f);if(s)emit("attacker-sound",b,{frame:f,sound:f===5?19:28});
    if(f===12){const eligible=pair.p2.active==="madara-assist-hurt"&&pair.p2.madaraHurtHit==="atm1";emit("just-hit",b,{frame:f,eligible,id:"atm1",guard:false});if(!eligible){b.frame=39;emit("miss-branch",b,{from:12,frame:39});}}
    if(f===35||f===51){emit("attacker-retire",b,{frame:f,reason:f===35?"removeSelf":"natural"});return false;}return true;
   });
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||pair.contacts.length)return pair;
   const v=pair.p2,b=attackers[0],c=b?sampleTrainingMadaraContact(media,b,v,{animation:true,stage}):null;if(!c)return pair;
   const fly=c.kind==="hit"&&c.hitVO.hurtType===1?beginStockNarutoMadaraFly(v,c):null;
   if(c.kind==="hit"&&c.hitVO.hurtType===1&&!fly)return pair;
   const next=fly?{...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly"}:
    c.kind==="hit"?{...beginStockAssistOrdinaryVictim(v,c,{active:"madara-assist-hurt",hold:33,holdKey:"madaraHurtHold"}),madaraHurtHit:c.id}:applyTrainingMadaraGuard(v,c);
   if(!next)return pair;contacts.push(c);emit(c.kind,b,{frame:c.sourceFrame,id:c.id});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:c.kind==="hit"?{...next,qi:Math.min(300,v.qi+c.targetQiDelta)}:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,attackers:F(attackers.map(F)),effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
