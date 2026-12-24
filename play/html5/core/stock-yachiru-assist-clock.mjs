// Source chase: check target body on every render before source animation.
// A checked target branches to F62; the unchecked movie finishes at F58.
import {isTrainingYachiruAssistResources} from "./original-training-yachiru-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,empty=F([]);
export const YACHIRU_ASSIST_HIT=F({id:"atm1",power:50,hitType:3,hitx:5,hity:-2,hurtTime:700,hurtType:0,isBreakDef:false});
export const newTrainingYachiru=()=>F({actor:null,effects:empty,stamps:empty,shadowActive:false,shadowRetained:false,addCounter:0,nextId:1});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 if(v.active==="hurt"||v.active==="yachiru-assist-hurt")return readNarutoSecondJTargetBody(v.frame);
 return null;
}
function intersect(mark,a,v){return stockSecondJIntersection(stockSecondJWorldRect(mark,{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));}
export function sampleTrainingYachiruCheck(media,a,v,{stage}={}){
 if(!isTrainingYachiruAssistResources(media)||stage!==XIANSHI_STAGE||a?.kind!=="yachiru-assist"||a.cinematic||!a.checking||
 ![1,-1].includes(a.direct)||v?.slot!=="p2"||v.id!=="naruto"||!v.alive)return null;
 const rect=intersect(media.actor.check(a.frame),a,v);return rect?F({kind:"target-check",sourceFrame:a.frame,hitRect:F(rect)}):null;
}
export function sampleTrainingYachiruContact(media,a,v,{animation,stage}={}){
 if(!isTrainingYachiruAssistResources(media)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="yachiru-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.slot!=="p2"||v.id!=="naruto"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||!v.grounded||v.y!==stage.playerBottom)return null;
 const rect=intersect(media.actor.hit(a.frame),a,v);if(!rect)return null;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct}))return F({unsupported:"front-guard",rect});
 if(!Number.isFinite(v.hp)||v.hp<=50)return F({unsupported:"lethal-contact",rect});
 // Original doHurt grounded negative hitY subtracts another six, ordinary
 // hurtType0 remains "被打", not the heavy fly path.
 return F({kind:"hit",attacker:"yachiru-assist",target:"p2",id:"atm1",hitVO:YACHIRU_ASSIST_HIT,hitType:3,sourceFrame:a.frame,hpBefore:v.hp,hpAfter:v.hp-50,rawDamage:50,
  hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:5*a.direct,y:-8}),ownerQiDelta:7.5,targetQiDelta:4,freeze:24});
}
const beginVictim=(v,h)=>beginStockAssistOrdinaryVictim(v,h,{active:"yachiru-assist-hurt",hold:24,holdKey:"yachiruHurtHold"});
export const stepYachiruAssistVictim=(v,args)=>stepStockAssistOrdinaryVictim(v,args,{holdKey:"yachiruHurtHold",resumeKey:"yachiruResume"});
export function beginTrainingYachiruWall(old,{input={},paused=false,effectAnimation=false,media,stage}={}){
 if(!isTrainingYachiruAssistResources(media)||stage!==XIANSHI_STAGE)throw TypeError("Signed Yachiru and city required");
 let actor=old.actor?{...old.actor}:null,effects=[...old.effects],stamps=[...old.stamps],shadowActive=old.shadowActive,shadowRetained=old.shadowRetained,addCounter=old.addCounter,nextId=old.nextId;
 const events=[],contacts=[];
 const emit=(type,a,extra={})=>{const e=F({type,x:a?.x??null,y:a?.y??null,direct:a?.direct??null,...extra});events.push(e);return e;};
 const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
 function finishActor(f){fx("portal",actor,{symbol:776,sound:10,finish:true});emit("retire",actor,{frame:f,parked:1});actor=null;}
 function advance(target){
  const f=++actor.frame;
  if(media.actor.sound(f))emit("sound",actor,{frame:f});
  if(f===20){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
  if(f===36){actor.cinematic=false;emit("restore",actor,{frame:f});}
  if(f===37){actor.vecX=20*actor.direct;actor.vecY=0;actor.checking=true;shadowActive=true;if(!shadowRetained)addCounter=0;shadowRetained=true;emit("chase",actor,{frame:f,vecX:actor.vecX,check:"atmck",branch:62});emit("shadow-start",actor,{frame:f,offset:[200,-50,100]});}
  if(f===52){actor.dampingX=2;actor.dampingY=0;emit("brake",actor,{frame:f,dampingX:2});}
  if(f===58){finishActor(f);return;}
  if(f===63){emit("shine",actor,{frame:f,color:9461864,alpha:.2});actor.direct=actor.x<target.x?1:-1;actor.vecX=-10*actor.direct;actor.vecY=0;actor.dampingX=2;actor.dampingY=0;emit("retreat",actor,{frame:f,vecX:actor.vecX,dampingX:2});}
  if(f===74){actor.isAttacking=false;shadowActive=false;emit("end-act",actor,{frame:f});emit("shadow-stop",actor,{frame:f});}
  if(f===97)finishActor(f);
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?11:16));if(actor?.cinematic)advance(null);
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
    actor={kind:"yachiru-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,checking:false,spent:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
     dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
    fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
   }return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(!paused&&animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&!paused){
    actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
    const marker=sampleTrainingYachiruCheck(media,actor,pair.p2,{stage});
    if(marker){const from=actor.frame;actor.frame=62;actor.checking=false;emit("target-branch",actor,{from,frame:62,hitRect:marker.hitRect});}
    if(world.animation)advance({x:pair.p2.renderX??pair.p2.x,y:pair.p2.renderY??pair.p2.y});
   }return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(paused||!world.animation||!actor||actor.spent)return pair;
   const v=pair.p2,c=sampleTrainingYachiruContact(media,actor,v,{animation:true,stage});if(!c)return pair;
   if(c.unsupported||pair.contacts.length){emit("unsupported-contact",actor,{frame:actor.frame,reason:c.unsupported??"concurrent-contact"});return pair;}
   actor.spent=true;contacts.push(c);emit("hit",actor,{frame:c.sourceFrame});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+7.5)},p2:{...beginVictim(v,c),qi:Math.min(300,v.qi+4)},freeze:24,contacts:F([c])};
  },
  finish(){const state=F({actor:actor?F(actor):null,effects:F(effects),stamps:F(stamps),shadowActive,shadowRetained,addCounter,nextId});
   return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});},
 };
}
