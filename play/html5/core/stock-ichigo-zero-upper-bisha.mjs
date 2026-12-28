import {hasZeroGroundDashBishaGrant} from "./stock-ichigo-zero-dash.mjs";
// F2/#270 native 上必杀: #12 face and screen blend4 #201 inside root. 100 qi.
import {isOriginalIchigoZeroUpperBisha} from "./original-stock-ichigo-zero.mjs";
import {hasIchigoZeroDirectionJGrant} from "./stock-ichigo-zero-direction-j.mjs";
import {hasZeroDownUGrant} from "./stock-ichigo-zero-down-u.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,s)=>(owned.set(s,p),F(s));
const hit=F({id:"sbs",power:220,hitType:5,hitx:10,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export const isZeroUpperBishaClock=(p,s)=>isOriginalIchigoZeroUpperBisha(p)&&owned.get(s)===p;
export function enterZeroUpperBisha(p,a,input,{entry,enabled=true,speedPlus=.5}={}){
 if(!isOriginalIchigoZeroUpperBisha(p)||!enabled||a?.id!=="ichigo_zero"||a.actorSymbol!==270||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||a.qi<100||![a.x,a.y,a.qi].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.super||!input.up||input.down)return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),wj=a.active==="zero-direction-j"&&a.frame===a.zeroDirectionJ?.frame&&hasIchigoZeroDirectionJGrant(entry?.zeroDirectionJ,a.zeroDirectionJ,"上必杀"),
  su=a.active==="zero-down-u"&&a.frame===a.zeroDownU?.frame&&hasZeroDownUGrant(entry?.zeroDownU,a.zeroDownU,"上必杀");
 if(!free&&!wj&&!su&&!hasZeroGroundDashBishaGrant(a))return null;
 return own(p,{id:a.id,actorSymbol:270,x:a.x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,qi:a.qi-100,frame:496,pose:"bisha",phase:"cast",actionLabel:"上必杀",actionState:12,
  vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,bodyWarm:true,cues:F([])});
}
export function stepZeroUpperBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x}={}){
 if(!isZeroUpperBishaClock(p,s)||s.phase!=="cast")return null;if(paused||!worldRan&&!s.casterOnly)return s;
 const f=s.frame+Number(animation);return own(p,{...s,x,frame:f===542?1:f,phase:f===542?"idle":"cast",pose:f===542?"idle":"bisha",
  actionLabel:f===542?"站立":s.actionLabel,actionState:f===542?0:f>=530?40:12,casterOnly:f>=500&&f<514,bodyWarm:f<500||f>=515,cues:F(animation&&f===515?[515]:[])});
}
export function sampleZeroUpperBisha(p,s,a,targetBody){
 if(!isZeroUpperBishaClock(p,s)||s.phase!=="cast"||s.casterOnly||s.frame!==a.frame||!s.bodyWarm||![518,519,520,521].includes(s.frame))return null;
 const m=p.attackArea(s.frame,a.x,a.y,a.facing),r=m&&targetBody&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},{left:targetBody.x,top:targetBody.y,right:targetBody.x+targetBody.width,bottom:targetBody.y+targetBody.height});return r?F({hitVO:hit,rect:r}):null;
}
