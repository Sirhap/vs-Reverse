import {isTrainingByakuyaAssistResources} from "./original-training-byakuya-assist-resources.mjs";
import {sampleTrainingByakuyaCheck,sampleTrainingByakuyaContact,applyTrainingByakuyaGuard} from "./stock-byakuya-assist-contact.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingByakuya=()=>F({actor:null,child:null,watching:false,effects:empty});
export function stepByakuyaAssistVictim(v,args){
 const n=stepStockAssistOrdinaryVictim(v,args,{holdKey:"byakuyaHurtHold",resumeKey:"byakuyaResume"});
 return n.active==="byakuya-assist-hurt"?{...n,frame:1033,cachedBodyFrame:1033,childFrame:0}:{...n,isApplyG:true};
}
export function beginTrainingByakuyaWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingByakuyaAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Byakuya and city required");
 let actor=old.actor?{...old.actor}:null,child=old.child?{...old.child}:null,watching=old.watching,effects=[...old.effects],disableGravity=false;
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a?.x??null,y:a?.y??null,direct:a?.direct??null,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function enter(f,target){
  actor.frame=f;
  for(const {id} of media.actor.sounds(f))emit("sound",actor,{frame:f,sound:id});
  if(f===19){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===47){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===50){actor.checking=true;emit("target-check",actor,{frame:f,id:"atm0"});}
  if(f===51){actor.checking=false;actor.frame=53;emit("failure-branch",actor,{from:51,frame:53});}
  if(f===52){
   actor.checking=false;actor.judge=true;emit("shine",actor,{frame:f,color:16776960,alpha:.2});
   child={kind:"byakuya-attacker",x:target.x,y:target.y-30,direct:actor.direct,frame:1,stopped:false,ending:false,isApplyG:false};
   emit("attacker-create",child,{frame:f,symbol:16,followX:true,followY:true,offsetX:0,offsetY:-30});
   for(const {id} of media.actor.childSounds(1))emit("attacker-sound",child,{frame:1,sound:id});
  }
  if(f===60&&actor.judge){disableGravity=target.actionState===21;watching=true;emit("hurt-state-watch",child,{frame:f,targetState:target.actionState,disableGravity});}
  if(f===61){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  // Assister.renderAnimate removes at totalFrames - 1, before AS3 frame85 finish.
  if(f===84){fx("portal",actor,{symbol:336,sound:20,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?10:16));
  if(actor?.cinematic)enter(actor.frame+1,null);
 }
 return{
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&!child&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"byakuya-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,checking:false,judge:false};
    fx("portal",actor,{symbol:336,sound:20});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(paused)return {suppressContacts:actor?.cinematic===true};
   const v=pair.p2,hadChild=!!child;
   // F60 attaches an ENTER_FRAME callback to the original retained assist MC.
   // It survives the assist's F84 retirement until the target leaves action 21.
   if(watching&&child&&v.actionState!==21){
    child.frame=10;child.stopped=false;child.ending=true;watching=false;emit("attacker-end",child,{frame:10,targetState:v.actionState});
   }
   if(hadChild&&child){
    child.x=v.x;child.y=v.y-30;
    if(world.animation&&!child.stopped){
     const f=++child.frame;if(f===9){child.stopped=true;emit("attacker-stop",child,{frame:f});}
     // FighterAttacker.renderAnimate also removes at totalFrames - 1.
     if(f===14){emit("attacker-retire",child,{frame:f});child=null;watching=false;}
    }
   }
   if(actor&&!actor.cinematic){
    const marker=sampleTrainingByakuyaCheck(media,actor,v,{stage});
    if(marker){emit("success-branch",actor,{from:actor.frame,frame:52,hitRect:marker.hitRect});enter(52,v);}
    else if(world.animation)enter(actor.frame+1,v);
   }
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   let v=pair.p2;
   if(disableGravity&&v.actionState===21){v={...v,isApplyG:false};emit("gravity-disabled",child,{frame:60,targetFrame:v.frame});pair={...pair,p2:v};}
   if(paused||!world.animation||!child||pair.contacts.length)return pair;
   const c=sampleTrainingByakuyaContact(media,child,v,{animation:true,stage});if(!c)return pair;
   const next=c.kind==="hit"?{...beginStockAssistOrdinaryVictim(v,c,{active:"byakuya-assist-hurt",hold:56,holdKey:"byakuyaHurtHold"}),qi:Math.min(300,v.qi+c.targetQiDelta)}:applyTrainingByakuyaGuard(v,c);
   if(!next)return pair;contacts.push(c);emit(c.kind,child,{frame:c.sourceFrame,id:c.id});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:next,freeze:c.freeze,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,child:child?F(child):null,watching,effects:F(effects)});
   return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
