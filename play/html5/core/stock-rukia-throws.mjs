import {isStockRukiaShikaiHost,readStockRukiaShikaiBody} from "./stock-rukia-shikai-host.mjs";
import {stockThrowWallRecoil} from "./stock-rukia-throw-hit.mjs";
// #499/#952 摔1/摔2 use a horizontal HELD key and mode-2 J/U, not two
// different throw directions. The higher-priority throw clears both grants.
import {STOCK_RUKIA_WALK as R,readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJWorldRect,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {isStockNarutoPracticeGuard} from "./stock-rukia-j1-guard.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
const freeze=Object.freeze,owners=new WeakSet(),own=o=>{owners.add(o);return freeze(o);};
const ev=(type,frame,data={})=>freeze({type,frame,...data});
const done=(s,events)=>freeze({state:own(s),receipt:freeze({events:freeze(events),sourceFrame:s.frame})});
const floor=(x,y)=>y===stage.playerBottom||stage.floors.some(f=>y===f.y&&stageFloorHitTest(f,x,y,5));
const local=freeze({x:R.bounds.x,y:R.bounds.y,width:R.bounds.w,height:R.bounds.h});
const damp=(x,d)=>Math.sign(x)*Math.max(0,Math.abs(x)-d);
export const isStockRukiaThrowState=a=>owners.has(a);
export const isStockRukiaShikaiThrowReturn=a=>owners.has(a)&&a.actorSymbol===952&&a.phase==="idle";
// GameInputer.render decrements once per main wall, independently of actor
// hitstop. In classic mode a key is examined only while that grant is polled.
export function sampleStockThrowButton(previous,down,{poll=true,fps=60}={}){
  const left=Math.max(0,(previous?.left??0)-1),held=previous?.held===true;
  return freeze({left:poll&&down&&!held ? .1*fps : left,held:poll?!!down:held});
}
export function enterStockRukiaThrow(a,target,held,{attackBuffer,skillBuffer,enabled=true,
  ownerWarm=false,targetWarm=false,animation=false,qi=0,constrainedX=a?.x,speedPlus=.5}={}){
  if(!enabled||!ownerWarm||!targetWarm||!(held?.left||held?.right)||!(attackBuffer?.left>0||skillBuffer?.left>0)||!target||
    target.id!=="naruto"||target.alive!==true||target.actionState===21||target.inAir===true||!Number.isFinite(qi)||qi<0||qi>300||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
  const shikai=isStockRukiaShikaiHost(a)&&["idle","walk"].includes(a.phase)&&!a.casterOnly,body=shikai?readStockRukiaShikaiBody(a):null;
  if(!shikai){try{readStockRukiaWalkBody(a);}catch{return null;}}else if(!body)return null;
  const x=constrainedX+(a.vecX+(shikai?a.vec2X:0))*speedPlus;
  if(!Number.isFinite(x)||!floor(x,a.y))return null;
  const v=isStockNarutoPracticeGuard(target)&&target.cachedBodyFrame===target.frame?readStockGuardBody(target.frame):
    target.frame===1&&target.pose==="idle"?readNarutoSecondJTargetBody(1):null;
  const ownRect=shikai?{left:body.x+x-a.x,right:body.x+body.width+x-a.x}:stockSecondJWorldRect(local,{...a,x}),targetRect=stockSecondJWorldRect(v,target);
  if(!targetRect||!stockJAllowsCatch(a,{attackerBody:{x:ownRect.left,width:ownRect.right-ownRect.left},targetBody:{x:targetRect.left,width:targetRect.right-targetRect.left},targetY:target.y,targetActionState:target.actionState}))return null;
  const first=attackBuffer?.left>0,frame=first?(shikai?532:480):(shikai?557:510),id=first?"sh1":"sh2",text=first?"摔1":"摔2";
  const s={...(shikai?a:{}),id:shikai?a.id:"rukia",fighterId:shikai?a.fighterId:"rukia",actorSymbol:shikai?952:499,frame,x,y:a.y,facing:a.facing,vecX:0,vec2X:shikai?damp(a.vec2X,.9*speedPlus/.5):0,dampingX:0,
    actionState:11,actionLabel:text,phase:"throw",pose:"throw",throwId:id,qi,bodyWarm:false,shadow:false};
  const log=[ev("throw-request",frame,{id,from:a.pose,qiBefore:qi,qiAfter:qi})];
  if(animation)animate(s,log);return done(s,log);
}
function animate(s,log){
  const f=++s.frame;s.bodyWarm=true;
  if(s.actorSymbol===952){
    if(f===533||f===558){const before=s.qi,gain=f===533?10:20;s.qi=Math.min(300,s.qi+gain);log.push(ev("qi",f,{before,gain,after:s.qi}));}
    if(f===537||f===564)for(const soundId of [142,143])log.push(ev("swing",f,{soundId}));
    if(f===545||f===578){Object.assign(s,{frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,bodyWarm:false,childFrame:null});log.push(ev("idle",1,{callbackFrame:f}));}
    return;
  }
  if(f===481||f===511){const before=s.qi,gain=f===481?10:20;s.qi=Math.min(300,s.qi+gain);log.push(ev("qi",f,{before,gain,after:s.qi}));}
  if(f===515||f===522){
    s.vecX=(f===515?-2:2)*R.speed*s.facing;s.dampingX=.2*R.speed;
    if(f===515){s.shadow=true;log.push(ev("throw-shadow-start",f));}
    else for(const soundId of [142,143])log.push(ev("swing",f,{soundId}));
  }
  if(f===530){s.shadow=false;log.push(ev("throw-shadow-end",f));}
  if(f===495||f===535){
    Object.assign(s,{frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,bodyWarm:false});
    log.push(ev("idle",1,{callbackFrame:f}));
  }
}
export function stepStockRukiaThrow(a,{animation=false,worldRan=true,constrainedX=a?.x,speedPlus=.5}={}){
  if(!owners.has(a)||a.phase!=="throw")throw TypeError("Expected live Rukia throw");
  if(!worldRan)return freeze({state:a,receipt:null});
  const s={...a,x:constrainedX+(a.vecX+a.vec2X)*speedPlus,vecX:damp(a.vecX,a.dampingX*speedPlus/.5),vec2X:damp(a.vec2X,.9*speedPlus/.5)},log=[];
  if(animation)animate(s,log);return done(s,log);
}
export function applyStockRukiaThrowRecoil(a,c){const v=stockThrowWallRecoil(c,a);return v==null?a:own({...a,vec2X:v});}
export function applyStockRukiaThrowPush(a,push){return owners.has(a)&&isStockRukiaPushForOwner(push,a)?own({...a,x:push.xA}):null;}
const rect=(a,d,x,y)=>freeze({x:(x-11)/20,y:(y-474)/20,width:1319*a/65536/20,height:810*d/65536/20});
const newBody=rect(21528,72356,-316,-616);
export function readStockRukiaShikaiThrowBody(s){if(!owners.has(s)||s.actorSymbol!==952||s.phase!=="throw"||!s.bodyWarm)return null;const r=stockSecondJWorldRect(newBody,s);return freeze({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});}
const newOpen=rect(27160,48553,-75,-219),newJ=rect(54707,48553,-50,-219),newU=rect(72447,138034,-367,-1265),newFinal=rect(72447,138034,-257,-1335);
const opener=rect(16692,31491,203,-214),jab=rect(21608,40829,54,-214),kick=rect(73314,31491,-668,-224);
export function readStockRukiaThrowMarker(a){
  if(!owners.has(a)||a.phase!=="throw")return null;
  const f=a.frame;
  if(a.actorSymbol===952)return f===533||f===534||f===558||f===559?newOpen:f===539||f===540?newJ:f===566||f===567?newU:f===569||f===570?newFinal:null;
  if(f===481||f===482||f===511||f===512)return opener;
  if(f===487||f===488)return jab;
  return f>=522&&f<=525?kick:null;
}
