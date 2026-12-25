import {isTrainingTemariAssistResources} from "./original-training-temari-assist-resources.mjs";
import {sampleTrainingTemariContact} from "./stock-temari-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_FRAMES as J} from "./stock-jump.mjs";
import {stepSaiFall} from "./stock-training-sai-lane.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingTemari=()=>F({actor:null,effects:empty,bullets:empty,serial:0});
export function stepTemariAssistVictim(v,args){
 const n=stepStockAssistOrdinaryVictim(v,args,{holdKey:"temariHurtHold",resumeKey:"temariResume"});
 if(n.active==="temari-assist-hurt"&&n.inAir&&n.hurtAge>n.temariHurtHold){
  return {...n,active:"temari-fall",pose:"jump",frame:J.fall,childFrame:2,actionLabel:"落",actionState:0,vecX:0,cachedBodyFrame:null,canBeHit:false};
 }
 return n;
}
export function stepTemariAssistFall(v,args){
 const n=stepSaiFall({...v,active:v.active==="temari-fall"?"sai-fall":"sai-land"},args);
 return n.active==="sai-fall"?{...n,active:"temari-fall"}:n.active==="sai-land"?{...n,active:"temari-land"}:n;
}
export function beginTrainingTemariWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingTemariAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Temari and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],bullets=old.bullets.map(b=>({...b})),serial=old.serial;
 const events=[],contacts=[],spec=media.actor.bullet();
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function advance(){
  const f=++actor.frame;for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===20){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===36){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===37){actor.vecX=5*actor.direct;actor.dampingX=1;emit("move",actor,{frame:f,vecX:actor.vecX,dampingX:1});}
  if(f===38){const b={id:++serial,kind:"temari-wind",frame:1,x:actor.x+spec.dx*actor.direct,y:actor.y+spec.dy,direct:actor.direct,speedX:spec.start*actor.direct,hitSpeed:spec.hit*actor.direct};bullets.push(b);emit("fire",b,{frame:f,id:b.id,symbol:83,speed:b.speedX});}
  if(f===39)emit("shine",actor,{frame:f,color:9461864,alpha:.2});
  if(f===69){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===79){fx("portal",actor,{symbol:776,sound:10,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)advance();
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"temari-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation)advance();
   }
   if(!paused&&!actor?.cinematic)bullets=bullets.filter(b=>{
    b.x+=b.speedX*(world.speedPlus??.5);
    if(b.x>stage.right+20||b.x<stage.left-20||b.y>stage.bottom+20){emit("bullet-retire",b,{id:b.id,reason:"outside",frame:b.frame});return false;}
    if(world.animation&&++b.frame===spec.remove){emit("bullet-retire",b,{id:b.id,reason:"timeline",frame:b.frame});return false;}
    return true;
   });
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||pair.contacts.length)return pair;
   const v=pair.p2;
   for(const b of bullets){const c=sampleTrainingTemariContact(media,b,v,{animation:true,stage});if(!c)continue;
    if(v.isTouchSide)b.hitSpeed=Math.abs(b.hitSpeed)<1?0:b.hitSpeed*.5;
    b.speedX=b.hitSpeed;contacts.push(c);emit("hit",b,{frame:b.frame,id:b.id,speed:b.speedX});
    const next=beginStockAssistOrdinaryVictim(v,c,{active:"temari-assist-hurt",hold:12,holdKey:"temariHurtHold"});
    return {...pair,p2:{...next,qi:Math.min(300,v.qi+c.targetQiDelta)},freeze:c.freeze,contacts:F([c])};
   }
   return pair;
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),bullets:F(bullets.map(F)),serial});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
