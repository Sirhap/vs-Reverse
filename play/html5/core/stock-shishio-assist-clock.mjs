import {isTrainingShishioAssistResources} from "./original-training-shishio-assist-resources.mjs";
import {sampleTrainingShishioCheck,sampleTrainingShishioContact,applyTrainingShishioGuard} from "./stock-shishio-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {beginStockNarutoShishioFly} from "./stock-naruto-ground-u-fly.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingShishio=()=>F({actor:null,effects:empty,stamps:empty,shadowActive:false,shadowRetained:false,addCounter:0,nextId:1});
export function stepShishioAssistVictim(v,args){
 const n=stepStockAssistOrdinaryVictim(v,args,{holdKey:"shishioHurtHold",resumeKey:"shishioResume"});
 if(v.shishioGrab&&n.active==="shishio-assist-hurt")return {...n,frame:1033,cachedBodyFrame:1033,childFrame:0};
 return {...n,shishioGrab:false};
}
export function beginTrainingShishioWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingShishioAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Shishio and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],stamps=[...old.stamps],shadowActive=old.shadowActive,shadowRetained=old.shadowRetained,addCounter=old.addCounter,nextId=old.nextId;
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a?.x??null,y:a?.y??null,direct:a?.direct??null,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function stopShadow(f){if(shadowActive){shadowActive=false;emit("shadow-stop",actor,{frame:f});}}
 function finishActor(f){stopShadow(f);fx("portal",actor,{symbol:336,sound:20,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 function advance(){
  const f=++actor.frame;
  for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===16){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===35){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===36){actor.vecX=15*actor.direct;actor.checking=true;shadowActive=true;if(!shadowRetained)addCounter=0;shadowRetained=true;fx("dash",actor,{symbol:386,sound:18,frame:f});emit("chase",actor,{frame:f,vecX:actor.vecX,check:"ckmc",branch:65});emit("shadow-start",actor,{frame:f,offset:[0,0,200]});}
  if(f===55)stopShadow(f);
  if(f===57||f===96){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===60){actor.vecX=0;finishActor(f);return;}
  if(f===66){actor.vecX=0;stopShadow(f);emit("move",actor,{frame:f,vecX:0,dampingX:0});emit("shine",actor,{frame:f,color:9461864,alpha:.2});}
  if(f===81)emit("shine",actor,{frame:f,color:16281600,alpha:.2});
  if(f===116)finishActor(f);
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:e.type==="dash"?19:16));
  if(actor?.cinematic)advance(null);
  if(shadowRetained){
   if(!shadowActive&&!stamps.length){shadowRetained=false;emit("shadow-remove",actor);}
   else{
    if(shadowActive&&addCounter++>1){addCounter=0;if(actor){const row=F({id:nextId++,frame:actor.frame,x:actor.x,y:actor.y,direct:actor.direct,alpha:.8});stamps.push(row);emit("shadow-capture",actor,{frame:actor.frame,id:row.id});}}
    for(let i=0;i<stamps.length;i++){const row=stamps[i],alpha=row.alpha-.1;if(alpha<=0)stamps.splice(i,1);else stamps[i]=F({...row,alpha});}
   }
  }
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"shishio-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,checking:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:336,sound:20});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    const marker=sampleTrainingShishioCheck(media,actor,pair.p2,{stage});
    if(marker){const from=actor.frame;actor.frame=65;actor.checking=false;emit("target-branch",actor,{from,frame:65,hitRect:marker.hitRect});}
    if(world.animation)advance(pair.p2);
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||!actor||pair.contacts.length)return pair;
   const v=pair.p2,c=sampleTrainingShishioContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   const fly=c.kind==="hit"&&c.hitType===7?beginStockNarutoShishioFly(v,c):null;
   if(c.kind==="hit"&&c.hitType===7&&!fly)return pair;
   const next=fly?{...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly",shishioGrab:false}:
    c.kind==="hit"?{...beginStockAssistOrdinaryVictim(v,c,{active:"shishio-assist-hurt",hold:18,holdKey:"shishioHurtHold"}),shishioGrab:c.hitType===11}:applyTrainingShishioGuard(v,c);
   if(!next)return pair;contacts.push(c);emit(c.kind,actor,{frame:c.sourceFrame,id:c.id});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:c.kind==="hit"?{...next,qi:Math.min(300,v.qi+c.targetQiDelta)}:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),stamps:F(stamps),shadowActive,shadowRetained,addCounter,nextId});
   return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
