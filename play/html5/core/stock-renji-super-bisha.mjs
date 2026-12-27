// #696 ground S+I: original super charge, caster-only focus, and rotated
// cbs/cbs2 source rectangles. Body clip is absent F800 through F999.
import {hasRenjiDashBishaGrant} from "./stock-renji-air-dash.mjs";
import {isOriginalRenjiSuperBisha} from "./original-stock-renji.mjs";
import {hasRenjiGuardActionGrant} from "./stock-renji-guard.mjs";
import {hasRenjiSuperBishaGrant} from "./stock-renji-first-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);},none=F([]);
const first=F({id:"cbs",power:30,hitType:1,hitx:10,hity:0,hurtTime:0,hurtType:0,isBreakDef:false,isBisha:true});
const second=F({id:"cbs2",power:300,hitType:5,hitx:30,hity:0,hurtTime:0,hurtType:1,isBreakDef:true,isBisha:true});
const colors=F({854:[8433840],902:[16777215],957:[4218928],958:[16777215],981:[12605448],982:[16777215]});
export function enterRenjiSuperBisha(pack,a,input,{enabled=true,constrainedX=a?.x,animation=false}={}){
 if(!isOriginalRenjiSuperBisha(pack)||!enabled||a?.id!=="renji"||a.actorSymbol!=null&&a.actorSymbol!==696||a.alive!==true||
  !a.grounded||a.inAir===true||a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,constrainedX].every(Number.isFinite)||a.qi!==300||input?.super!==true||input.down!==true)return null;
 const idle=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.vecX===0;
 const j=a.active==="candidate-j"&&hasRenjiSuperBishaGrant(a.candidateJ)&&a.frame===a.candidateJ.frame&&a.facing===a.candidateJ.facing;
 // Renji's ordinary move action does NOT grant super; ground dash/guard
 // require a signed native grant and cannot be inferred from the pose.
 const guard=hasRenjiGuardActionGrant(a),dash=hasRenjiDashBishaGrant(a);if(!idle&&!j&&!guard&&!dash)return null;
 return own({id:"renji",actorSymbol:696,phase:"bisha",pose:"attack",actionLabel:"超必杀",actionState:13,x:constrainedX+a.vecX/2,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,
  frame:798+Number(animation),qiDelta:-300,from:dash?"dash":j?"j2":guard?"guard":"stand",casterOnly:false,cueFrame:null,cutInStart:false,cutInEnd:false,shines:none,shakeHold:false,bodyWarm:true});
}
export function stepRenjiSuperBisha(pack,s,{worldRan=true,animation=false,constrainedX=s.x,paused=false}={}){
 if(!isOriginalRenjiSuperBisha(pack)||!live.has(s)||!Number.isFinite(constrainedX))throw TypeError("Expected signed Renji super bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const frame=s.frame+Number(animation);
 if(frame===1000)return F({...s,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,frame:1,qiDelta:0,casterOnly:false,cueFrame:null,cutInStart:false,cutInEnd:false,shines:none,shakeHold:false,bodyWarm:false});
 return own({...s,x:s.casterOnly?s.x:constrainedX,frame,actionState:frame>=985?40:13,qiDelta:0,casterOnly:frame>=801&&frame<955,
  cutInStart:animation&&frame===801,cutInEnd:animation&&frame===955,cueFrame:animation&&[810,953].includes(frame)?frame:null,
  shines:animation?F(colors[frame]??none):none,shakeHold:frame>=854&&frame<906,bodyWarm:frame<800});
}
export function readRenjiSuperBishaHit(pack,s){
 if(!isOriginalRenjiSuperBisha(pack)||!live.has(s)||s.casterOnly||!pack.attackArea(s.frame,s.x,s.y,s.facing))return null;
 return s.frame>=955&&s.frame<=979?first:s.frame>=980&&s.frame<=991?second:null;
}
