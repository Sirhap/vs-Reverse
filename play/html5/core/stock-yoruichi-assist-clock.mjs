import {isTrainingYoruichiAssistResources} from "./original-training-yoruichi-assist-resources.mjs";
import {grantSaiSpeed,stepSaiSpeed} from "./stock-sai-assist-clock.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingYoruichi=()=>F({actor:null,buff:null,effects:empty});
export function beginTrainingYoruichiWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingYoruichiAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed original Yoruichi and city required");
 let actor=old.actor?{...old.actor}:null,buff=old.buff,effects=[...old.effects],pending=null;
 const events=[];
 const emit=(type,details={})=>events.push(F({type,...details}));
 const fx=(kind,details)=>effects.push(F({kind,age:0,...details}));
 const portal=(a,retire=false)=>{const e={x:a.x,y:a.y,direct:a.direct,symbol:336,sound:20,retire};fx("portal",e);emit("portal",e);};
 if(!paused&&effectAnimation)effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<({portal:10,grant:16}[e.kind]??Infinity));
 return{
  beforeActor(a){
   if(!paused&&input.assist&&a.slot==="p1"&&a.id==="ichigo"&&a.fzqi>=100&&!actor&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    // F2 immediately runs after the source FighterMain's previous velocity was spent.
    // Reserve the original pre-input facing while the base host advances that render.
    pending={direct:a.facing};buff=grantSaiSpeed(buff,"p1",6);return {...a,fzqi:0};
   }return a;
  },
  speed:()=>buff?.value??6,
  afterActor(a,animation){
   if(pending){
    const {direct}=pending,from=a.x,y=a.y,x=from+120*direct;
    actor={kind:"yoruichi-assist",frame:2,x:from-30*direct,y,direct,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    portal(actor);emit("call",{frame:2,x:actor.x,y,direct,fzqiBefore:100,fzqiAfter:0});
    emit("sound",{frame:2,sound:1});emit("shine",{frame:2,color:16776960,alpha:.2});
    emit("move-once",{frame:2,from,x,y,direct,delta:120*direct});
    emit("speed",{frame:2,delta:5,seconds:5,remaining:300,from:6,to:11});
    effects=effects.filter(e=>e.kind!=="sustain");fx("grant",{x,y,direct:1});fx("sustain",{x,y,direct});
    a={...a,x};pending=null;
   }
   if(!paused&&buff?.remaining>0){
    buff=stepSaiSpeed(buff,"p1",true);
    if(buff.remaining===0){effects=effects.filter(e=>e.kind!=="sustain");emit("speed-restored",{value:6});}
   }
   return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};
  },
  beforeContacts(pair,world){
   if(actor&&!paused){actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    if(world.animation&&++actor.frame===19){portal(actor,true);emit("retire",{frame:19,parked:1});actor=null;}
   }return {};
  },
  afterContacts(pair){return pair;},
  finish(owner){
   effects=effects.map(e=>e.kind==="sustain"?F({...e,x:owner.x,y:owner.y}):e);
   const state=F({actor:actor?F(actor):null,buff,effects:F(effects)});
   return F({state,evidence:F({...state,events:F(events),contacts:empty})});
  }
 };
}
