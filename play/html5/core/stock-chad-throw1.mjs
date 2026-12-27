// Original F2/#541 摔1. F506 adds 10 Qi and catches without damage;
// F514 is a separate, geometry-tested 50-point hit, never a guaranteed finisher.
import {isOriginalChadThrow1} from "./original-stock-chad.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,s)=>{owned.set(s,p);return F(s);};
const hit1=F({id:"sh1",power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const hit2=F({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false});
const warm=a=>a?.cachedBodyFrame===a?.frame&&a?.alive===true&&a.grounded===true&&a.inAir!==true;
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
function advance(s,animation){
 if(!animation)return s;
 const frame=s.frame+1;if(frame===520)return {...s,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false};
 return {...s,frame,bodyWarm:true,qiDelta:frame===506?10:0,cueFrame:frame===514?514:null};
}
export function enterChadThrow1(pack,a,target,input,{attackBuffer,body,targetBody,enabled=true,animation=false,constrainedX=a?.x,speedPlus=.5}={}){
 if(!isOriginalChadThrow1(pack)||!enabled||a?.id!=="chad"||a.actorSymbol!==541||a.slot!=="p2"||a.active!=="move"||a.actionState!==0||!["idle","walk"].includes(a.pose)||
    !warm(a)||(a.vec2Y??0)!==0||target?.id!=="ichigo"||target.slot!=="p1"||!warm(target)||!body||!targetBody||(!input.left&&!input.right)||
    !Number.isInteger(attackBuffer?.left)||attackBuffer.left<1||attackBuffer.left>6||!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const x=constrainedX+((a.vecX??0)+(a.vec2X??0))*speedPlus;
 if(!stockJAllowsCatch({...a,x},{attackerBody:{...body,x:body.x+x-a.x},targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
 return own(pack,advance({id:"chad",actorSymbol:541,pose:"throw",phase:"throw",actionLabel:"摔1",actionState:11,frame:505,x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5),damping2X:a.damping2X??0,bodyWarm:false,cueFrame:null,qiDelta:0},animation));
}
export function stepChadThrow1(pack,s,{animation=false,worldRan=true,constrainedX=s?.x,speedPlus=.5}={}){
 if(!isOriginalChadThrow1(pack)||owned.get(s)!==pack||s.phase!=="throw")throw TypeError("Expected original live Chad throw1");
 if(!worldRan)return s;
 return own(pack,advance({...s,x:constrainedX+s.vec2X*speedPlus,vec2X:damp(s.vec2X,s.damping2X*speedPlus/.5),cueFrame:null,qiDelta:0},animation));
}
export function readChadThrow1Hit(pack,s,a,target,body,{animation}={}){
 if(!animation||!isOriginalChadThrow1(pack)||owned.get(s)!==pack||!s.bodyWarm||s.phase!=="throw"||a.frame!==s.frame||a.cachedBodyFrame!==s.frame||
    a.id!=="chad"||!warm(a)||target?.id!=="ichigo"||!warm(target)||target.canBeHit===false||target.isAllowBeHit===false||(target.hitGap??0)>0||!body)return null;
 const hitVO=[506,507].includes(s.frame)?hit1:[514,515].includes(s.frame)?hit2:null,h=hitVO&&pack.attackArea(s.frame,a.x,a.y,a.facing),rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?F({hitVO,rect}):null;
}
