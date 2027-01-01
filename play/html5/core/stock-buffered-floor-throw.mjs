import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-contact-geometry.mjs";
const F=Object.freeze;
export const stockThrowCapture=id=>F({id,power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const warm=a=>a?.cachedBodyFrame===a?.frame&&a?.alive===true&&a.grounded===true&&a.inAir!==true;
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
function advance(s,spec,animation){
 if(!animation)return s;
 const frame=s.frame+1;if(frame===spec.stop)return {...s,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,isCross:false};
 const m=spec.motion;
 return {...s,frame,bodyWarm:true,isCross:false,qiDelta:frame===spec.start+1?spec.qi:0,cueFrames:spec.cues[frame]??[],
  ...(m?.frame===frame?{vecX:s.facing*m.raw,dampingX:m.damping}:{})};
}
export function createBufferedFloorThrows({id,symbol,specs}){
 const owned=new WeakMap(),own=(p,s)=>{owned.set(s,p);return F(s);};
 const isClock=(p,s)=>owned.has(s)&&owned.get(s)===p&&specs[s.throwKind].signed(p);

 function enter(kind,pack,a,target,input,{attackBuffer,skillBuffer,body,targetBody,enabled=true,animation=false,constrainedX=a?.x,speedPlus=.5}={}){
  const spec=specs[kind],buffer=kind===1?attackBuffer:skillBuffer;if(kind===2&&attackBuffer?.left>0)return null;
  if(!spec.signed(pack)||!enabled||a?.id!==id||a.actorSymbol!==symbol||a.slot!=="p2"||a.active!=="move"||a.actionState!==0||!["idle","walk"].includes(a.pose)||
     !warm(a)||(a.vec2Y??0)!==0||target?.id!=="ichigo"||target.slot!=="p1"||!warm(target)||!body||!targetBody||(!input.left&&!input.right)||
     !Number.isInteger(buffer?.left)||buffer.left<1||buffer.left>6||!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
  const x=constrainedX+((a.vecX??0)+(a.vec2X??0))*speedPlus;
  if(!stockJAllowsCatch({...a,x},{attackerBody:{...body,x:body.x+x-a.x},targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
  return own(pack,advance({id,actorSymbol:symbol,pose:"throw",phase:"throw",throwKind:kind,actionLabel:`摔${kind}`,actionState:11,frame:spec.start,x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5),damping2X:a.damping2X??0,bodyWarm:false,isCross:false,cueFrames:[],qiDelta:0},spec,animation));
 }

 function step(kind,pack,s,{animation=false,worldRan=true,constrainedX=s?.x,speedPlus=.5,secondaryX=s?.vec2X,secondaryDamping=s?.damping2X}={}){
  const spec=specs[kind];if(!spec.signed(pack)||owned.get(s)!==pack||s.throwKind!==kind||s.phase!=="throw")throw TypeError(`Expected original live ${id} throw${kind}`);
  if(!worldRan)return s;
  if(!Number.isFinite(secondaryX)||!Number.isFinite(secondaryDamping))throw TypeError("Invalid original throw secondary motion");
  // A contact may have set the live owner's secondary recoil after its last
  // authored actor animation. Pay that vector once on this genuine world.
  return own(pack,advance({...s,x:constrainedX+(s.vecX+secondaryX)*speedPlus,vecX:damp(s.vecX,s.dampingX*speedPlus/.5),
   vec2X:damp(secondaryX,secondaryDamping*speedPlus/.5),damping2X:secondaryDamping,cueFrames:[],qiDelta:0},spec,animation));
 }

 function read(kind,pack,s,a,target,body,{animation}={}){
  const spec=specs[kind];
  if(!animation||!spec.signed(pack)||owned.get(s)!==pack||s.throwKind!==kind||!s.bodyWarm||s.phase!=="throw"||a.frame!==s.frame||a.cachedBodyFrame!==s.frame||
     a.id!==id||!warm(a)||target?.id!=="ichigo"||!target.alive||target.cachedBodyFrame!==target.frame||target.canBeHit===false||target.isAllowBeHit===false||(target.hitGap??0)>0||!body)return null;
  const hitVO=[spec.start+1,spec.start+2].includes(s.frame)&&warm(target)?spec.capture:spec.strikes[s.frame]??spec.strikes[s.frame-1]??null,h=hitVO&&pack.attackArea(s.frame,a.x,a.y,a.facing),rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
  return rect?F({hitVO,rect}):null;
 }
 return F({isClock,enter,step,read});
}
