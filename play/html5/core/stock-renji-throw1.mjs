// #696 摔1 has no authored Qi/start bonus. The first contact is sh2;
// the second rectangle has to intersect for itself.
import {isOriginalRenjiThrow1,isOriginalRenjiThrow2} from "./original-stock-renji-throw1.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const owned=new WeakMap(),F=Object.freeze,own=(pack,a)=>{owned.set(a,pack);return F(a);};
const warm=a=>a?.cachedBodyFrame===a?.frame&&a?.alive===true&&a.grounded===true&&a.inAir!==true;
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
const signed=(pack,kind)=>(kind===1?isOriginalRenjiThrow1:isOriginalRenjiThrow2)(pack);
function advance(s,animation){
 if(!animation)return s;
 const f=s.frame+1;if(f===(s.throwKind===1?434:468))return {...s,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,frame:1,vecX:0,dampingX:0,bodyWarm:false};
 return {...s,frame:f,bodyWarm:true,...(s.throwKind===1&&f===428?{cueFrame:428,vecX:8*s.facing,dampingX:1.6}:s.throwKind===2&&(f===456||f===457)?{cueFrame:f}:{})};
}
export const enterRenjiThrow1=(pack,a,b,input,opts)=>enter(1,pack,a,b,input,opts);
export const enterRenjiThrow2=(pack,a,b,input,opts)=>enter(2,pack,a,b,input,opts);
function enter(kind,pack,a,target,input,{attackBuffer,skillBuffer,body,targetBody,enabled=true,animation=false,constrainedX=a?.x,speedPlus=.5}={}){
 const buf=kind===1?attackBuffer:skillBuffer;if(kind===2&&attackBuffer?.left>0)return null;
 if(!signed(pack,kind)||!enabled||a?.id!=="renji"||a.slot!=="p2"||a.active!=="move"||a.actionState!==0||!["idle","walk"].includes(a.pose)||
    !warm(a)||(a.vec2Y??0)!==0||target?.id!=="ichigo"||target.slot!=="p1"||!warm(target)||!body||!targetBody||(!input.left&&!input.right)||
    !Number.isInteger(buf?.left)||buf.left<1||buf.left>6||!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const x=constrainedX+(a.vecX+(a.vec2X??0))*speedPlus;
 if(!stockJAllowsCatch(a,{attackerBody:{...body,x:body.x+(x-a.x)},targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
 return own(pack,advance({id:"renji",actorSymbol:696,pose:"throw",phase:"throw",actionLabel:kind===1?"摔1":"摔2",throwKind:kind,actionState:11,frame:kind===1?423:450,x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5),damping2X:a.damping2X??0,bodyWarm:false,cueFrame:null},animation));
}
export const stepRenjiThrow1=(pack,s,o)=>step(1,pack,s,o),stepRenjiThrow2=(pack,s,o)=>step(2,pack,s,o);
function step(kind,pack,s,{animation=false,worldRan=true,constrainedX=s?.x,speedPlus=.5}={}){
 if(!signed(pack,kind)||owned.get(s)!==pack||s.phase!=="throw")throw TypeError("Expected original live Renji throw");
 if(!worldRan)return s;
 return own(pack,advance({...s,x:constrainedX+(s.vecX+s.vec2X)*speedPlus,vecX:damp(s.vecX,s.dampingX*speedPlus/.5),vec2X:damp(s.vec2X,s.damping2X*speedPlus/.5),cueFrame:null},animation));
}
export const readRenjiThrow1Hit=(...args)=>read(1,...args),readRenjiThrow2Hit=(...args)=>read(2,...args);
function read(kind,pack,s,a,target,body,{animation}={}){
 if(!animation||!signed(pack,kind)||owned.get(s)!==pack||!s.bodyWarm||s.phase!=="throw"||a.frame!==s.frame||a.cachedBodyFrame!==s.frame||
    a.id!=="renji"||!warm(a)||target?.id!=="ichigo"||!warm(target)||target.canBeHit===false||target.isAllowBeHit===false||(target.hitGap??0)>0||!body)return null;
 const h=pack.attack(s.frame,a.x,a.y,a.facing),rect=h&&stockSecondJIntersection(h.rect,{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?F({hitVO:h.hitVO,rect}):null;
}
