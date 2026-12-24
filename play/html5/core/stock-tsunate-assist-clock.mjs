// The healing flag is not a buff; eight authored frame callbacks each
// check actual owner's cached body overlap before adding at most 5 HP.
import {isTrainingTsunateAssistResources} from "./original-training-tsunate-assist-resources.mjs";
import {sampleTrainingTsunateHeal,sampleTrainingTsunateHit} from "./stock-tsunate-assist-contact.mjs";
import {beginStockNarutoTsunateFly} from "./stock-naruto-ground-u-fly.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingTsunate=()=>F({actor:null,effects:empty});
export function beginTrainingTsunateWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingTsunateAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed training Tsunate and original city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],pending=null,healOwner=null;
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const portal=(a,finish=false)=>effects.push(F({...emit("portal",a,{symbol:776,sound:10,finish}),age:0}));
 if(!paused&&effectAnimation)effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<11);
 return {
  pauseWorld:false,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"tsunate",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,isAttacking:true,spent:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    portal(actor);emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(paused||!actor)return {};
   actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
   if(!world.animation)return {};
   const f=++actor.frame;
   if(media.actor.sound(f))emit("sound",actor,{frame:f});
   if([7,10,13,16,19,22,25,28].includes(f)){
    const heal=sampleTrainingTsunateHeal(media,actor,pair.p1,{animation:true,stage});
    if(heal){pending=heal;healOwner=pair.p1;}
    else emit("heal-miss",actor,{frame:f});
   }
   if(f===39){actor.x=(pair.p2.renderX??pair.p2.x)-50*actor.direct;emit("move-target",actor,{frame:f,targetX:pair.p2.renderX??pair.p2.x,offset:-50});}
   if(f===45){actor.vecX=10*actor.direct;actor.dampingX=1;emit("move",actor,{frame:f,rawVecX:actor.vecX,dampingX:1});}
   if(f===60){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
   if(f===78){portal(actor,true);emit("retire",actor,{frame:f,parked:1});actor=null;}
   return {};
  },
  // Fighter render callbacks precede the real collision resolution, so even
  // a simultaneous hit observes the healed HP, not a post-hit compensation.
  applyOwnerHeal(a){
   if(!pending)return a;
   if(a!==healOwner)throw TypeError("Healing requires the actual owner sample");
   const h=pending;pending=null;healOwner=null;events.push(h);
   return {...a,hp:h.hpAfter};
  },
  afterContacts(pair,world){
   if(pending)throw Error("Tsunate owner frame was not consumed");
   if(paused||!world.animation||!actor||actor.spent||pair.contacts.length)return pair;
   const v=pair.p2,c=sampleTrainingTsunateHit(media,actor,v,{animation:true,stage}),fly=c&&beginStockNarutoTsunateFly(v,c);
   if(!fly)return pair;
   actor.spent=true;contacts.push(c);emit("hit",actor,{frame:c.sourceFrame});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+7.5)},p2:{...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly",qi:Math.min(300,v.qi+4)},freeze:24,contacts:F([c])};
  },
  finish(){if(pending)throw Error("Tsunate owner frame was not consumed");
   const state=F({actor:actor?F(actor):null,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
