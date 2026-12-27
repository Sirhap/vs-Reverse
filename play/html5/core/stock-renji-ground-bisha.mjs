// #696 native ordinary I: distinct from 上必杀, 超必杀, and undeployed bs1.
// F477 pauses the world, F511 resumes it; only the caster timeline advances meanwhile.
import {hasRenjiDashBishaGrant} from "./stock-renji-air-dash.mjs";
import {isOriginalRenjiGroundBisha} from "./original-stock-renji.mjs";
import {hasRenjiGroundBishaGrant} from "./stock-renji-first-j.mjs";
import {hasRenjiGroundUBishaGrant} from "./stock-renji-ground-u.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const first=F({id:"bs",power:50,hitType:1,hitx:10,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true});
const second=F({id:"bs2",power:100,hitType:6,hitx:-5,hity:0,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export function enterRenjiGroundBisha(pack,a,input,{enabled=true,constrainedX=a?.x,animation=false}={}){
 if(!isOriginalRenjiGroundBisha(pack)||!enabled||a?.id!=="renji"||a.actorSymbol!=null&&a.actorSymbol!==696||
  a.alive!==true||a.grounded!==true||a.inAir===true||a.vecY!==0||
  ![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,a.qi,constrainedX].every(Number.isFinite)||a.qi<100||a.qi>300||
  input?.super!==true||input.up||input.down)return null;
 const stand=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.vecX===0;
 const walk=a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<27&&a.vecX===8*a.facing;
 const j=a.active==="candidate-j"&&hasRenjiGroundBishaGrant(a.candidateJ)&&a.frame===a.candidateJ.frame&&a.facing===a.candidateJ.facing;
 const u=a.active==="renji-ground-u"&&hasRenjiGroundUBishaGrant(a.renjiGroundU)&&a.frame===a.renjiGroundU.frame&&a.facing===a.renjiGroundU.facing;
 const dash=hasRenjiDashBishaGrant(a);if(!dash&&!stand&&!walk&&!j&&!u)return null;
 return own({id:"renji",actorSymbol:696,phase:"bisha",pose:"attack",actionState:12,actionLabel:"必杀",
  x:constrainedX+a.vecX/2,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,frame:475+Number(animation),
  qiDelta:-100,from:dash?"dash":j?"j3":u?"up-u":walk?"walk":"stand",casterOnly:false,cueFrame:null,cutInStart:false,cutInEnd:false});
}
export function stepRenjiGroundBisha(pack,s,{worldRan=true,animation=false,constrainedX=s.x,paused=false}={}){
 if(!isOriginalRenjiGroundBisha(pack)||!live.has(s)||s.phase!=="bisha"||!Number.isFinite(constrainedX))throw TypeError("Expected signed live Renji bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const f=s.frame+Number(animation),cueFrame=animation&&f===481?481:null,cutInStart=animation&&f===477,cutInEnd=animation&&f===511;
 if(f===575)return F({...s,x:constrainedX,phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,qiDelta:0,cueFrame:null,cutInStart:false,cutInEnd:false,casterOnly:false});
 return own({...s,x:s.casterOnly?s.x:constrainedX,frame:f,actionState:f>=559?40:12,
  casterOnly:f>=477&&f<511,qiDelta:0,cueFrame,cutInStart,cutInEnd});
}
export function readRenjiGroundBishaHit(pack,s){
 if(!isOriginalRenjiGroundBisha(pack)||!live.has(s)||s.casterOnly||!pack.attackArea(s.frame,s.x,s.y,s.facing))return null;
 return s.frame>=514&&s.frame<=530?first:s.frame>=545&&s.frame<=554?second:null;
}
