import {isTrainingNemuAssistResources} from "./original-training-nemu-assist-resources.mjs";
import {sampleTrainingNemuCheck,sampleTrainingNemuContact,applyTrainingNemuGuard} from "./stock-nemu-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingNemu=()=>F({actor:null,effects:empty,stamps:empty,shadowActive:false,shadowRetained:false,addCounter:0,nextId:1});
export const stepNemuAssistVictim=(v,args)=>stepStockAssistOrdinaryVictim(v,args,{holdKey:"nemuHurtHold",resumeKey:"nemuResume"});
export function beginTrainingNemuWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingNemuAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Nemu and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],stamps=[...old.stamps],shadowActive=old.shadowActive,shadowRetained=old.shadowRetained,addCounter=old.addCounter,nextId=old.nextId;
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a?.x??null,y:a?.y??null,direct:a?.direct??null,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function stopShadow(f){if(shadowActive){shadowActive=false;emit("shadow-stop",actor,{frame:f});}}
 function finishActor(f){stopShadow(f);fx("portal",actor,{symbol:336,sound:20,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 function combo(){actor.frame=75;actor.vecX=13*actor.direct;actor.dampingX=.5;emit("combo-branch",actor,{from:65,frame:75,hit:"atm1",checkGuard:false});emit("move",actor,{frame:75,vecX:actor.vecX,dampingX:.5});}
 function advance(target){
  const f=++actor.frame;
  for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===15){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===31){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===32){actor.vecX=20*actor.direct;actor.checking=true;shadowActive=true;if(!shadowRetained)addCounter=0;shadowRetained=true;emit("chase",actor,{frame:f,vecX:actor.vecX,check:"ckm",branch:50});emit("shadow-start",actor,{frame:f,offset:[100,-50,100]});}
  if(f===50)actor.checking=false;
  if(f===51||f===57){actor.vecX=5*actor.direct;actor.dampingX=1;emit("move",actor,{frame:f,vecX:actor.vecX,dampingX:1});if(f===51)emit("shine",actor,{frame:f,color:9461864,alpha:.2});}
  if(f===65){const eligible=target?.active==="nemu-assist-hurt"&&target.nemuHurtHit==="atm1";emit("just-hit",actor,{frame:f,hit:"atm1",guard:false,eligible});if(eligible)combo();}
  if(f===72){finishActor(f);return;}
  if(f===82){actor.direct=actor.x<target.x?1:-1;emit("face-target",actor,{frame:f,targetX:target.x});stopShadow(f);}
  if(f===93){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===100)finishActor(f);
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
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
    actor={kind:"nemu-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,checking:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:336,sound:20});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    const marker=sampleTrainingNemuCheck(media,actor,pair.p2,{stage});
    if(marker){const from=actor.frame;actor.frame=50;actor.checking=false;emit("target-branch",actor,{from,frame:50,hitRect:marker.hitRect});}
    if(world.animation)advance(pair.p2);
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||!actor||pair.contacts.length)return pair;
   const v=pair.p2,c=sampleTrainingNemuContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   const next=c.kind==="hit"?{...beginStockAssistOrdinaryVictim(v,c,{active:"nemu-assist-hurt",hold:18,holdKey:"nemuHurtHold"}),nemuHurtHit:c.id}:applyTrainingNemuGuard(v,c);
   if(!next)return pair;contacts.push(c);emit(c.kind,actor,{frame:c.sourceFrame,id:c.id});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:c.kind==="hit"?{...next,qi:Math.min(300,v.qi+c.targetQiDelta)}:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),stamps:F(stamps),shadowActive,shadowRetained,addCounter,nextId});
   return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
