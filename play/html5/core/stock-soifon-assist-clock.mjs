import {isTrainingSoifonAssistResources} from "./original-training-soifon-assist-resources.mjs";
import {sampleTrainingSoifonContact,applyTrainingSoifonGuard} from "./stock-soifon-assist-contact.mjs";
import {beginStockNarutoSoifonFly} from "./stock-naruto-ground-u-fly.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingSoifon=()=>F({actor:null,effects:empty,bullets:empty,serial:0});
export function beginTrainingSoifonWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingSoifonAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Soifon and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],bullets=old.bullets.map(b=>({...b})),serial=old.serial;
 const events=[],contacts=[],spec=media.actor.bullet();
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(){
  const f=++actor.frame;for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===16){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===45){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===49){
   emit("shine",actor,{frame:f,color:16777215,alpha:.3});
   const b={kind:"soifon-assist",id:++serial,frame:1,childAge:0,x:actor.x+spec.dx*actor.direct,y:actor.y+spec.dy,direct:actor.direct,
    speedX:0,hold:spec.hold,hp:spec.hp,hitTimes:spec.hits,isAttacking:true,cinematic:false};
   bullets.push(b);emit("fire",b,{frame:f,id:b.id,symbol:spec.symbol,speed:0,hold:spec.hold,hp:spec.hp});
  }
  if(f===76){fx("portal",actor,{symbol:336,sound:20,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)advance();
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"soifon-body",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:336,sound:20});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)advance();
   }
   if(!paused&&!actor?.cinematic)bullets=bullets.filter(b=>{
    if(b.isAttacking){
     const rate=world.speedPlus??.5;b.x+=b.speedX*rate;b.speedX=b.direct*Math.min(spec.max,Math.abs(b.speedX)+spec.rawAdd*rate);
     if(--b.hold<=0||b.x>stage.right+20||b.x<stage.left-20||b.y>stage.bottom+20){emit("bullet-retire",b,{id:b.id,frame:b.frame,reason:b.hold<=0?"timeout":"outside"});return false;}
    }
    if(world.animation){
     b.childAge++;
     if(++b.frame===spec.loop)b.frame=1;
     if(b.frame===6){emit("bullet-sound",b,{id:b.id,frame:6,sound:spec.hitCue});}
     if(b.frame===spec.remove){emit("bullet-retire",b,{id:b.id,frame:b.frame,reason:"timeline"});return false;}
    }
    return true;
   });
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||pair.contacts.length)return pair;
   const v=pair.p2;
   for(const b of bullets){
    const h=sampleTrainingSoifonContact(media,b,v,{animation:true,stage});if(!h)continue;
    const fly=h.kind==="hit"?beginStockNarutoSoifonFly(v,h):null;
    const next=fly?{...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly",qi:Math.min(300,v.qi+h.targetQiDelta)}:applyTrainingSoifonGuard(v,h);
    if(!next)continue;
    b.isAttacking=false;b.hitTimes=0;b.frame=spec.hit;b.childAge=0;contacts.push(h);
    emit(h.kind,b,{frame:h.sourceFrame,id:b.id,speed:b.speedX,hitFrame:b.frame,hitTimes:b.hitTimes});
    return {...pair,p2:next,freeze:h.freeze,contacts:F([h])};
   }return pair;
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),bullets:F(bullets.map(F)),serial});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
