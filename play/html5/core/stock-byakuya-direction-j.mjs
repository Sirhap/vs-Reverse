// Ordinary Byakuya F2/#640. Original renderFloorAction polls skill2, then skill1,
// after movement, before animation. A frame grant can survive actionState 40.
import {isOriginalByakuyaDirectionJ} from "./original-stock-byakuya.mjs";
import {hasByakuyaGroundUGrant} from "./stock-byakuya-ground-u.mjs";
import {hasByakuyaChainGrant} from "./stock-byakuya-first-j.mjs";
const owners=new WeakMap(),F=Object.freeze,own=(p,s)=>{owners.set(s,p);return F(s);};
export const isByakuyaDirectionJ=(p,s)=>isOriginalByakuyaDirectionJ(p)&&owners.get(s)===p;
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
const vo=(id,power,hitType,hitx,hity,hurtTime)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType:0,isBreakDef:false});
const hits=F({kj1atm:vo("kj1",60,6,8,0,300),kj21atm:vo("kj21",30,1,1,0,300),kj2atm:vo("kj2",50,5,5,-10,600)});
export function readByakuyaDirectionJHitVO(p,s){return isByakuyaDirectionJ(p,s)?hits[p.attackLabel(s.frame)]??null:null;}
export function hasByakuyaDirectionGrant(p,s,key){
 if(!isByakuyaDirectionJ(p,s))return false;
 return s.frame>=200&&s.frame<207&&key==="up-j"||s.frame>=255&&s.frame<262&&(key==="neutral-bisha"||key==="up-u");
}
export function enterByakuyaDirectionJ(p,a,input,{enabled=true,preempted=false,groundUPack,x=a?.x,speedPlus=.5}={}){
 if(!isOriginalByakuyaDirectionJ(p)||!enabled||preempted||a?.id!=="byakuya"||a.actorSymbol!==640||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||
  a.vecY!==0||![1,-1].includes(a.facing)||![x,a.y,a.vecX,speedPlus].every(Number.isFinite)||speedPlus<=0||!input?.attack)return null;
 const idle=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0&&a.vecX===0;
 const walk=a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<27&&a.actionState===0&&a.vecX===10*a.facing;
 const grant=kind=>a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasByakuyaChainGrant(a.candidateJ,kind)||
  a.active==="byakuya-ground-u"&&a.byakuyaGroundU?.frame===a.frame&&hasByakuyaGroundUGrant(groundUPack,a.byakuyaGroundU,kind)||
  a.active==="byakuya-direction-j"&&a.byakuyaDirectionJ?.frame===a.frame&&hasByakuyaDirectionGrant(p,a.byakuyaDirectionJ,kind);
 const up=input.up&&(idle||walk||grant("up-j")),down=!up&&input.down&&(idle||grant("down-j"));
 if(!up&&!down)return null;
 const vec2X=a.vec2X??0,damping2X=a.damping2X??0;
 return own(p,{id:a.id,actorSymbol:640,from:a.actionLabel??a.pose,pose:"attack",actionLabel:up?"砍技2":"砍技1",actionState:11,frame:up?235:191,
  x:x+(a.vecX+vec2X)*speedPlus,y:a.y,facing:a.facing,vecX:up?0:15*a.facing,vecY:0,dampingX:0,vec2X:decay(vec2X,damping2X*speedPlus/.5),damping2X,
  pendingEntry:true,shadow:true,shine:0,dustCue:!!down,soundFrame:null,qiDelta:up?15:0});
}
export function stepByakuyaDirectionJ(p,s,{worldRan=true,animation=false,constrainedX=s?.x,speedPlus=.5,vec2X=s?.vec2X,damping2X=s?.damping2X}={}){
 if(!isByakuyaDirectionJ(p,s)||![constrainedX,speedPlus,vec2X,damping2X].every(Number.isFinite)||speedPlus<=0)throw TypeError("Expected signed #640 direction clock");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),x=constrainedX+(s.pendingEntry?0:(s.vecX+vec2X)*speedPlus);
 let vecX=s.pendingEntry?s.vecX:decay(s.vecX,s.dampingX*speedPlus/.5),dampingX=s.dampingX,shadow=s.shadow,actionState=s.actionState;
 const v2=s.pendingEntry?vec2X:decay(vec2X,damping2X*speedPlus/.5);
 let qiDelta=s.pendingEntry?s.qiDelta:0,dustCue=s.pendingEntry&&s.dustCue,shine=0,soundFrame=null;
 if(animation){
  switch(frame){
   case 192:qiDelta+=10;break;
   case 195:dampingX=1;break;
   case 237:vecX=5*s.facing;dampingX=.5;break;
   case 246:vecX=3*s.facing;dampingX=.3;break;
   case 196:case 248:shine=0x7dd1ec;break;
   case 200:case 252:shadow=false;break;
   case 207:case 247:case 262:actionState=40;break;
   case 217:case 269:return F({...s,x,vec2X:v2,damping2X,pose:"idle",actionLabel:"站立",frame:1,actionState:0,vecX:0,vecY:0,dampingX:0,pendingEntry:false,qiDelta:0,dustCue:false,shine:0,shadow:false,soundFrame:null});
  }
  if([194,195,238,245].includes(frame))soundFrame=frame;
 }
 return own(p,{...s,x,frame,vecX,dampingX,vec2X:v2,damping2X,shadow,actionState,qiDelta,dustCue,shine,soundFrame,pendingEntry:false});
}
