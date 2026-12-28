// Original #270 摔1 F345 and 摔2 F371. Distinct authored catch and finish rectangles.
import {isOriginalIchigoZeroThrows} from "./original-stock-ichigo-zero.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const owned=new WeakMap(),F=Object.freeze,own=(p,s)=>(owned.set(s,p),F(s)),damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
const warm=a=>a?.cachedBodyFrame===a?.frame&&a?.alive===true&&a.grounded===true&&!a.inAir;
const hold=F({id:"sh1",power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true}),vos=F({
  sh1:hold,sh2:F({...hold,id:"sh2"}),sh12:F({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false}),
  sh22:F({id:"sh22",power:150,hitType:6,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false})
});
function next(s,animation){
 if(!animation)return s;
 const f=s.frame+1;
 if(f===(s.kind===1?363:391))return {...s,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,frame:1,vecX:0,dampingX:0,bodyWarm:false};
 return {...s,frame:f,bodyWarm:true,...(f===346?{qiDelta:10}:f===372?{qiDelta:20}:f===350?{cueFrame:f,vecX:7*s.facing,dampingX:1.4}:f===376?{cueFrame:f}:{})};
}
export function enterZeroThrow(pack,a,target,input,{attackBuffer,skillBuffer,body,targetBody,enabled=true,animation=false,constrainedX=a?.x,speedPlus=.5}={}){
 const kind=attackBuffer?.left>0?1:2,buf=kind===1?attackBuffer:skillBuffer;
 if(!isOriginalIchigoZeroThrows(pack)||!enabled||a?.id!=="ichigo_zero"||a.actorSymbol!==270||a.slot!=="p2"||a.active!=="move"||a.actionState!==0||!["idle","walk"].includes(a.pose)||
  !warm(a)||(a.vec2Y??0)!==0||target?.id!=="ichigo"||target.slot!=="p1"||!warm(target)||!body||!targetBody||(!input.left&&!input.right)||!Number.isInteger(buf?.left)||buf.left<1||buf.left>6||
  !Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const x=constrainedX+(a.vecX+(a.vec2X??0))*speedPlus;
 if(!stockJAllowsCatch(a,{attackerBody:{...body,x:body.x+x-a.x},targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
 return own(pack,next({id:a.id,actorSymbol:270,pose:"throw",phase:"throw",actionLabel:kind===1?"摔1":"摔2",kind,actionState:11,frame:kind===1?345:371,x,y:a.y,facing:a.facing,
  vecX:0,vecY:0,dampingX:0,vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5),damping2X:a.damping2X??0,bodyWarm:false,qiDelta:0,cueFrame:null},animation));
}
export function stepZeroThrow(pack,s,{animation=false,worldRan=true,constrainedX=s?.x,speedPlus=.5}={}){
 if(!isOriginalIchigoZeroThrows(pack)||owned.get(s)!==pack||s.phase!=="throw")return null;if(!worldRan)return s;
 return own(pack,next({...s,x:constrainedX+(s.vecX+s.vec2X)*speedPlus,vecX:damp(s.vecX,s.dampingX*speedPlus/.5),vec2X:damp(s.vec2X,s.damping2X*speedPlus/.5),cueFrame:null,qiDelta:0},animation));
}
export function readZeroThrowHit(pack,s,a,target,body,{animation}={}){
 if(!animation||!isOriginalIchigoZeroThrows(pack)||owned.get(s)!==pack||!s.bodyWarm||s.phase!=="throw"||a.frame!==s.frame||!warm(a)||a.id!=="ichigo_zero"||target?.id!=="ichigo"||!warm(target)||target.canBeHit===false||target.isAllowBeHit===false||target.hitGap>0||!body)return null;
 const vo=[346,347].includes(s.frame)?vos.sh1:[351,352].includes(s.frame)?vos.sh12:[372,373].includes(s.frame)?vos.sh2:[377,378,379].includes(s.frame)?vos.sh22:null;
 const mark=vo&&pack.attackArea(s.frame,a.x,a.y,a.facing),rect=mark&&stockSecondJIntersection({left:mark.x,top:mark.y,right:mark.x+mark.width,bottom:mark.y+mark.height},{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?F({hitVO:vo,rect}):null;
}
