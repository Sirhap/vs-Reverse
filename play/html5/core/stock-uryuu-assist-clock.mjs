// Original assist's own aerial arrow marker (not a detached projectile).
import {isTrainingUryuuAssistResources} from "./original-training-uryuu-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const URYUU_ASSIST_HIT=F({id:"atm1",power:80,hitType:5,hitx:3,hity:10,hurtTime:500,hurtType:0,isBreakDef:false});
export const newTrainingUryuu=()=>F({actor:null,effects:empty});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 if(v.active==="hurt"||v.active==="uryuu-assist-hurt")return readNarutoSecondJTargetBody(v.frame);
 return null;
}
export function sampleTrainingUryuuContact(media,a,v,{animation,stage}={}){
 if(!isTrainingUryuuAssistResources(media)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="uryuu-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.slot!=="p2"||v.id!=="naruto"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||!v.grounded||v.y!==stage.playerBottom)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(media.actor.hit(a.frame),{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));
 if(!rect)return null;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct}))return F({unsupported:"front-guard",rect});
 if(!Number.isFinite(v.hp)||v.hp<=80)return F({unsupported:"lethal-contact",rect});
 return F({kind:"hit",attacker:"uryuu-assist",target:"p2",id:"atm1",hitVO:URYUU_ASSIST_HIT,hitType:5,sourceFrame:a.frame,hpBefore:v.hp,hpAfter:v.hp-80,rawDamage:80,
  hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:3*a.direct,y:10}),ownerQiDelta:12,targetQiDelta:6.4,freeze:24});
}
const beginVictim=(v,h)=>beginStockAssistOrdinaryVictim(v,h,{active:"uryuu-assist-hurt",hold:18,holdKey:"uryuuHurtHold"});
export const stepUryuuAssistVictim=(v,args)=>stepStockAssistOrdinaryVictim(v,args,{holdKey:"uryuuHurtHold",resumeKey:"uryuuResume"});
export function beginTrainingUryuuWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingUryuuAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Uryuu and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects];
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(target){
  const f=++actor.frame;
  for(const sound of media.actor.cues(f))emit("sound",actor,{frame:f,sound});
  if(f===17){
   actor.x=target.x;actor.y=target.y-100;actor.direct=-1;actor.isApplyG=false;
   emit("move-target",actor,{frame:f,targetX:target.x,targetY:target.y,gravity:false});
  }
  if(f===20){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===39){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===41){
   emit("shine",actor,{frame:f,color:16777215,alpha:.3,blend:"lighter"});
   emit("shine",actor,{frame:f,color:7329791,alpha:.16,blend:"darken"});
   actor.vecX=0;actor.vecY=-5;actor.dampingX=0;actor.dampingY=.5;
   emit("move",actor,{frame:f,vecX:0,vecY:-5,dampingY:.5});
  }
  if(f===47){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===62){fx("portal",actor,{symbol:336,sound:20,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));if(actor?.cinematic)advance(null);}
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"uryuu-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,spent:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:336,sound:20});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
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
   if(paused||!world.animation||!actor||actor.spent)return pair;
   const v=pair.p2,c=sampleTrainingUryuuContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   if(c.unsupported||pair.contacts.length){emit("unsupported-contact",actor,{frame:actor.frame,reason:c.unsupported??"concurrent-contact"});return pair;}
   actor.spent=true;contacts.push(c);emit("hit",actor,{frame:c.sourceFrame});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+12)},p2:{...beginVictim(v,c),qi:Math.min(300,v.qi+6.4)},freeze:24,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
