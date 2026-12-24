// Original F11 movement, F25–48 independent bisha clock, ten owner-only
// checkHitOwner callbacks and complete F77 retirement from totalFrames78.
import {isOriginalArcadeOrihime} from "./original-arcade-orihime-resources.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isVerifiedOriginalMode40JianchangPack} from "./original-mode40-jianchang-resources.mjs";
import {isTrainingOrihimeAssistResources} from "./original-training-orihime-assist-resources.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]),healFrames=F([50,52,54,56,58,60,62,64,66,68]);
export const newTrainingOrihime=()=>F({actor:null,effects:empty});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 return v.id==="ichigo"?readIchigoNarutoJ1TargetBody(v.frame):null;
}
export function sampleTrainingOrihimeHeal(pack,a,v,{animation,stage}={}){
 if(!isTrainingOrihimeAssistResources(pack)||stage!==XIANSHI_STAGE||!animation||a?.kind!=="orihime"||a.cinematic||
 ![1,-1].includes(a.direct)||!healFrames.includes(a.frame)||v?.slot!=="p1"||v.id!=="ichigo"||!v.alive||![v.hp,v.hpMax].every(Number.isFinite)||v.hp<0||v.hp>v.hpMax)return null;
 const i=stockSecondJIntersection(stockSecondJWorldRect(pack.actor.heal(a.frame),{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));
 return i?F({type:"heal",frame:a.frame,owner:v.slot,hpBefore:v.hp,hpAfter:Math.min(v.hpMax,v.hp+10),requested:10,hitRect:F(i)}):null;
}
// Candidate body is its own signed original world geometry, not Ichigo's.
function originalArcadeOwnerBody(entry,v){
 if(!isOriginalArcadeSecondFighter(entry,v?.id)||v.cachedBodyFrame!==v.frame)return null;
 const a=[v.frame,v.x,v.y,v.facing];let raw;
 if(["idle","walk","jump"].includes(v.pose))raw=entry.body(v);
 else if(v.pose==="hurt"||v.active==="guard"||v.pose==="guard")raw=entry.reactions.bodyArea?.(...a);
 else if(v.pose==="j1"||v.pose==="attack")raw=entry.firstJ.bodyArea?.(...a);
 if(!raw||![raw.x,raw.y,raw.width,raw.height].every(Number.isFinite))return null;
 return {left:raw.x,top:raw.y,right:raw.x+raw.width,bottom:raw.y+raw.height};
}
export function sampleArcadeOrihimeHeal(pack,a,v,{animation,map,entry}={}){
 if(!isOriginalArcadeOrihime(pack)||!isVerifiedOriginalMode40JianchangPack(map)||!animation||a?.kind!=="orihime"||a.cinematic||
 ![1,-1].includes(a.direct)||!healFrames.includes(a.frame)||v?.slot!=="p2"||!isOriginalArcadeSecondFighter(entry,v.id)||!v.alive||![v.hp,v.hpMax].every(Number.isFinite)||v.hp<0||v.hp>v.hpMax)return null;
 const i=stockSecondJIntersection(stockSecondJWorldRect(pack.actor.heal(a.frame),{x:a.x,y:a.y,facing:a.direct}),originalArcadeOwnerBody(entry,v));
 return i?F({type:"heal",frame:a.frame,owner:v.slot,hpBefore:v.hp,hpAfter:Math.min(v.hpMax,v.hp+10),requested:10,hitRect:F(i)}):null;
}
export function beginTrainingOrihimeWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingOrihimeAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed training Orihime and city required");
 return beginWall(old,{input,paused,effectAnimation,media,stage,ownerSlot:"p1",ownerId:"ichigo",sample:(a,v)=>sampleTrainingOrihimeHeal(media,a,v,{animation:true,stage})});
}
export function beginArcadeOrihimeWall(old,{input={},paused=false,effectAnimation=false,media,map,entry}={}){
 if(!isOriginalArcadeOrihime(media)||!isVerifiedOriginalMode40JianchangPack(map)||!isOriginalArcadeSecondFighter(entry))throw TypeError("Signed arcade Orihime, fighter and graveyard required");
 return beginWall(old,{input,paused,effectAnimation,media,stage:map.stage,ownerSlot:"p2",ownerId:entry.id,
  sample:(a,v)=>sampleArcadeOrihimeHeal(media,a,v,{animation:true,map,entry})});
}
function beginWall(old,{input,paused,effectAnimation,media,stage,ownerSlot,ownerId,sample}){
 const floor=a=>a.y===stage.playerBottom||!!a.platformContact&&stage.floors.includes(a.platformContact)&&a.y===a.platformContact.y&&a.x>a.platformContact.xFrom&&a.x<a.platformContact.xTo;
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],pending=null,owner=null;
 const events=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(a){
  const f=++actor.frame;
  if(media.actor.sound(f))emit("sound",actor,{frame:f});
  if(f===11||f===21){actor.vecX=(f===11?6:0)*actor.direct;actor.vecY=0;emit("move",actor,{frame:f,vecX:actor.vecX});}
  if(f===25){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===48){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(healFrames.includes(f)){
   const h=sample(actor,a);
   if(h){pending=h;owner=a;}else emit("heal-miss",actor,{frame:f});
  }
  if(f===71){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===77){fx("portal",actor,{symbol:336,sound:20,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));if(actor?.cinematic)advance(null);}
 return {
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot===ownerSlot&&a.id===ownerId&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&(ownerSlot==="p1"?a.y===stage.playerBottom:floor(a))&&[0,20].includes(a.actionState)){
    actor={kind:"orihime",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:336,sound:20});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)advance(pair[ownerSlot]);
   }
   return {suppressContacts:actor?.cinematic===true};
  },
  applyOwnerHeal(a){
   if(!pending)return a;
   if(a!==owner)throw TypeError("Healing exact owner is required");
   const h=pending;pending=null;owner=null;events.push(h);return {...a,hp:h.hpAfter};
  },
  finish(){if(pending)throw Error("Orihime owner heal not consumed");const state=F({actor:actor?F(actor):null,effects:F(effects)});
   return F({state,evidence:F({...state,events:F(events),contacts:empty})});},
 };
}
