// Original Assister F24/F47 cinematic, two-frame atm1 no-damage bind,
// F59 justHit("atm1","攻击2",false) followed by F92 target-only X movement.
import {isOriginalItachiAssist} from "./original-stock-itachi-assist.mjs";
import {sampleItachiAssistContact} from "./stock-itachi-assist-contact.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {beginStockNarutoItachiAssistFly} from "./stock-naruto-ground-u-fly.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingItachiAssist=()=>F({actor:null,effects:empty});
export function beginTrainingItachiAssistWall(old,{input={},paused=false,effectAnimation=false,media,stage,random=Math.random}={}){
 if(!isOriginalItachiAssist(media))throw TypeError("Signed Itachi assist source required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects];const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function retire(frame){
  fx("portal",actor,{symbol:776,sound:10});emit("retire",actor,{frame,parked:1});actor=null;
 }
 function animate(target){
  actor.frame++;let f=actor.frame;
  if(f===59&&target?.active==="hurt"&&target.itachiAssistHurtId==="atm1"){
   emit("just-hit",actor,{frame:59,id:"atm1",next:92});actor.frame=f=92;actor.x=target.x;
   emit("move-target",actor,{frame:f,targetX:target.x});
  }
  if(media.sound(f))emit("sound",actor,{frame:f,sound:f===92?34:43});
  if(f===24){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===47){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===125)emit("end-bisha",actor,{frame:f,alreadyRestored:true});
  if([42,128,144,160,176].includes(f))fx("shine",actor,{frame:f,color:0});
  if(f===61||f===181){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
  if(f===76||f===198)retire(f);
 }
 if(!paused)effects=effects.map(e=>F({...e,age:e.age+(e.type==="shine"||effectAnimation?1:0)}))
  .filter(e=>e.age<({portal:11,bisha:16,shine:9,hit1:8,hit4:10}[e.type]??0));
 if(!paused&&effectAnimation&&actor?.cinematic)animate(null);
 return {
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"itachi-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }
   return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&world.animation)animate(pair.p2);
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   const v=pair.p2;
   if(pair.contacts.length){
    return pair.contacts.some(h=>h.target==="p2")&&v.itachiAssistHurtId?{...pair,p2:{...v,itachiAssistHurtId:null}}:pair;
   }
   const c=sampleItachiAssistContact(media,actor,v,{animation:world.animation,stage});if(!c)return pair;
   // A real contact installs the ordinary source reaction; a blocked or
   // unverified body never grants justHit. Type1 power 40 uses the existing
   // separately signed ordinary fly model rather than a fake standard hurt.
   let target;
   if(c.hitVO.hurtType===1){
    const fly=beginStockNarutoItachiAssistFly(v,c);if(!fly)return pair;
    target={...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly",itachiAssistHurtId:c.id};
   }else target={...applyLocalStockHurt(v,c),itachiAssistHurtId:c.id};
   contacts.push(c);
   fx(c.hitType===4?"hit4":"hit1",{...c.hitCenter,direct:actor.direct},{frame:c.sourceFrame,symbol:c.hitType===4?690:519,sound:c.hitType===4?3:27,rotation:Math.floor(random()*360)});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+c.ownerQiDelta)},p2:{...target,qi:Math.min(300,v.qi+c.targetQiDelta)},freeze:3,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});}
 };
}
