// #270 original down slash F157→F163 named checker and upper slash F197.
import {isOriginalIchigoZeroChain,isOriginalIchigoZeroDirectionJ} from "./original-stock-ichigo-zero.mjs";
import {hasIchigoZeroGroundGrant} from "./stock-ichigo-zero-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,live=new WeakMap(),own=(p,v)=>(live.set(v,p),F(v));
const down=F({id:"kj1",power:80,hitType:6,hitx:5,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const up=F({...down,id:"kj2",hity:-7,isBreakDef:true});
export const isIchigoZeroDirectionJ=(p,s)=>live.get(s)===p&&isOriginalIchigoZeroDirectionJ(p);
export function enterIchigoZeroDirectionJ(p,a,input,{chainPack,enabled=true,x=a?.x}={}){
 const lower=Boolean(input?.down),upper=Boolean(input?.up);
 if(!isOriginalIchigoZeroDirectionJ(p)||!enabled||a?.id!=="ichigo_zero"||a.actorSymbol!==270||!a.alive||!a.grounded||a.inAir||!input?.attack||lower===upper||
    input.jump||input.skill||input.super||input.assist||input.dash||input.catch||!Number.isFinite(x)||!Number.isFinite(a.y)||![1,-1].includes(a.facing))return null;
 const after=lower&&a.active==="candidate-j"&&isOriginalIchigoZeroChain(chainPack)&&hasIchigoZeroGroundGrant(a.candidateJ,"砍技1")&&a.frame===a.candidateJ.frame;
 const neutral=a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&(a.pose==="idle"||upper&&a.pose==="walk");
 if(!after&&!neutral)return null;
 return own(p,{id:a.id,actorSymbol:270,lower,frame:lower?157:197,actionLabel:lower?"砍技1":"砍技2",actionState:11,pose:"attack",x,y:a.y,facing:a.facing,
  vecX:lower?21*a.facing:0,vecY:0,dampingX:0,qiDelta:0,soundFrame:null,dashCue:false,shine:null,triggered:false});
}
export function stepIchigoZeroDirectionJ(p,s,{animation=false,worldRan=true,constrainedX=s?.x,speedPlus=.5,targetBody=null}={}){
 if(!isIchigoZeroDirectionJ(p,s)||s.pose==="idle"||!Number.isFinite(constrainedX))return null;if(!worldRan)return s;
 const x=constrainedX+s.vecX*speedPlus,decay=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 // Source setHitTarget is not a HitVO. It selects the label immediately
 // against the live target body and pays the old vector before the jump.
 const checker=s.lower&&s.frame<163&&p.checkerArea(s.frame,x,s.y,s.facing);
 const triggered=Boolean(checker&&targetBody&&intersectStockBodies(checker,targetBody)),frame=triggered?163:s.frame+Number(animation);
 const pulse=triggered||animation,idle=s.lower?182:222;
 if(frame===idle)return own(p,{...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,qiDelta:0,soundFrame:null,dashCue:false,shine:null});
 return own(p,{...s,x,frame,actionLabel:s.lower&&frame>=163?"砍技12":s.actionLabel,actionState:frame>=(s.lower?173:217)?40:11,triggered:s.triggered||triggered,
  vecX:pulse&&frame===163?21*s.facing:pulse&&frame===203?7*s.facing:decay,dampingX:pulse&&frame===163?4.2:pulse&&frame===203?.7:s.dampingX,
  qiDelta:pulse&&(frame===158||frame===198)?10:0,soundFrame:pulse&&[163,164,199,205].includes(frame)?frame:null,dashCue:pulse&&frame===158,shine:pulse&&frame===206?9697014:null});
}
export function readIchigoZeroDirectionJHitVO(p,s){
 if(!isIchigoZeroDirectionJ(p,s))return null;
 return s.lower&&s.frame>=163&&s.frame<=165?down:!s.lower&&(s.frame===205||s.frame===206)?up:null;
}
export function hasIchigoZeroDirectionJGrant(p,s,label){
 if(!isIchigoZeroDirectionJ(p,s)||s.actionState!==11)return false;
 return s.lower&&s.frame>=167&&s.frame<173&&["必杀","招2","招1"].includes(label)||!s.lower&&s.frame>=211&&s.frame<217&&["上必杀","招3"].includes(label);
}
