// Original F2/#373 both floor throws. Each catch and its separate finisher
// intersect independently. Neither catch guarantees the subsequent damage.
import {isOriginalUlquiorraThrow} from "./original-stock-ulquiorra.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,s)=>{owned.set(s,p);return F(s);};
const capture=id=>F({id,power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const specs={1:{signed:p=>isOriginalUlquiorraThrow(p,1),start:453,stop:465,qi:20,cues:[458],capture:capture("sh1"),finishFrame:459,finish:F({id:"sh12",power:50,hitType:0,hitx:-7,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false})},
 2:{signed:p=>isOriginalUlquiorraThrow(p,2),start:425,stop:445,qi:10,cues:[430],capture:capture("sh2"),finishFrame:433,finish:F({id:"sh22",power:150,hitType:5,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:false})}};
const warm=a=>a?.cachedBodyFrame===a?.frame&&a?.alive===true&&a.grounded===true&&a.inAir!==true;
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
function advance(s,spec,animation){
 if(!animation)return s;
 const frame=s.frame+1;if(frame===spec.stop)return {...s,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,isCross:false};
 return {...s,frame,bodyWarm:true,isCross:s.throwKind===1&&frame>=458,qiDelta:frame===spec.start+1?spec.qi:0,cueFrame:spec.cues.includes(frame)?frame:null};
}
export const isUlquiorraThrowClock=(p,s)=>owned.get(s)===p&&isOriginalUlquiorraThrow(p,s?.throwKind);
export const enterUlquiorraThrow1=(...args)=>enter(1,...args),enterUlquiorraThrow2=(...args)=>enter(2,...args);
function enter(kind,pack,a,target,input,{attackBuffer,skillBuffer,body,targetBody,enabled=true,animation=false,constrainedX=a?.x,speedPlus=.5}={}){
 const spec=specs[kind],buffer=kind===1?attackBuffer:skillBuffer;if(kind===2&&attackBuffer?.left>0)return null;
 if(!spec.signed(pack)||!enabled||a?.id!=="ulquiorra"||a.actorSymbol!==373||a.slot!=="p2"||a.active!=="move"||a.actionState!==0||!["idle","walk"].includes(a.pose)||
    !warm(a)||(a.vec2Y??0)!==0||target?.id!=="ichigo"||target.slot!=="p1"||!warm(target)||!body||!targetBody||(!input.left&&!input.right)||
    !Number.isInteger(buffer?.left)||buffer.left<1||buffer.left>6||!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const x=constrainedX+((a.vecX??0)+(a.vec2X??0))*speedPlus;
 if(!stockJAllowsCatch({...a,x},{attackerBody:{...body,x:body.x+x-a.x},targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
 return own(pack,advance({id:"ulquiorra",actorSymbol:373,pose:"throw",phase:"throw",throwKind:kind,actionLabel:`摔${kind}`,actionState:11,frame:spec.start,x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5),damping2X:a.damping2X??0,bodyWarm:false,isCross:false,cueFrame:null,qiDelta:0},spec,animation));
}
export const stepUlquiorraThrow1=(...args)=>step(1,...args),stepUlquiorraThrow2=(...args)=>step(2,...args);
function step(kind,pack,s,{animation=false,worldRan=true,constrainedX=s?.x,speedPlus=.5}={}){
 const spec=specs[kind];if(!spec.signed(pack)||owned.get(s)!==pack||s.throwKind!==kind||s.phase!=="throw")throw TypeError(`Expected original live Ulquiorra throw${kind}`);
 if(!worldRan)return s;
 return own(pack,advance({...s,x:constrainedX+s.vec2X*speedPlus,vec2X:damp(s.vec2X,s.damping2X*speedPlus/.5),cueFrame:null,qiDelta:0},spec,animation));
}
export const readUlquiorraThrow1Hit=(...args)=>read(1,...args),readUlquiorraThrow2Hit=(...args)=>read(2,...args);
function read(kind,pack,s,a,target,body,{animation}={}){
 const spec=specs[kind];
 if(!animation||!spec.signed(pack)||owned.get(s)!==pack||s.throwKind!==kind||!s.bodyWarm||s.phase!=="throw"||a.frame!==s.frame||a.cachedBodyFrame!==s.frame||
    a.id!=="ulquiorra"||!warm(a)||target?.id!=="ichigo"||!warm(target)||target.canBeHit===false||target.isAllowBeHit===false||(target.hitGap??0)>0||!body)return null;
 const hitVO=[spec.start+1,spec.start+2].includes(s.frame)?spec.capture:[spec.finishFrame,spec.finishFrame+1].includes(s.frame)?spec.finish:null,h=hitVO&&pack.attackArea(s.frame,a.x,a.y,a.facing),rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?F({hitVO,rect}):null;
}
