// #602 original throw1: buffered floor catch, then actual two distinct markers.
import {isOriginalSasukeXzThrow1} from "./original-stock-sasuke-xz.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>{states.set(s,p);return F(s);};
const CATCH=F({id:"sh1",power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const FINISH=F({id:"sh12",power:50,hitType:9,hitx:3,hity:-2,hurtTime:1000,hurtType:0,isBreakDef:false});
export const isSasukeXzThrow1=(p,s)=>isOriginalSasukeXzThrow1(p)&&states.get(s)===p;
export function enterSasukeXzThrow1(p,a,input,{catchBuffered=false,target,attackerBody,targetBody,enabled=true}={}){
 if(!enabled||!isOriginalSasukeXzThrow1(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0||
  ![1,-1].includes(a.facing)||![a.x,a.y,a.qi].every(Number.isFinite)||!target?.alive||catchBuffered!==true||!input?.left&&!input?.right||
  !stockJAllowsCatch(a,{attackerBody,targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
 return own(p,{id:"sasuke_xz",actorSymbol:602,x:a.x,y:a.y,facing:a.facing,frame:749,childTick:0,phase:"throw1",pose:"throw",actionState:11,actionLabel:"摔1",qi:a.qi,vecX:0,dampingX:0,bodyWarm:false,soundFrame:null});
}
export function stepSasukeXzThrow1(p,s,{animation=false,worldRan=true,x=s?.x}={}){
 if(!isSasukeXzThrow1(p,s)||s.phase!=="throw1"||!Number.isFinite(x))throw Error("Expected original #602 throw1");
 if(!worldRan)return s;
 let n={...s,x,soundFrame:null};
 if(animation){++n.frame;n.childTick++;n.bodyWarm=true;
  if(n.frame===750)n.qi=Math.min(300,n.qi+20);
  if(n.frame===756||n.frame===757)n.soundFrame=n.frame;
  if(n.frame===765)return own(p,{...n,frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",bodyWarm:false});}
 return own(p,n);
}
const points=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzThrow1(p,s,targetBody){
 if(!isSasukeXzThrow1(p,s)||!s.bodyWarm||!targetBody)return null;
 const h=s.frame>=750&&s.frame<=751?CATCH:s.frame>=757&&s.frame<=758?FINISH:null;
 if(!h)return null;
 const m=p.throwArea(s.frame,s.x,s.y,s.facing,h===CATCH?"catch":"finish"),r=m&&stockSecondJIntersection(points(m),points(targetBody));
 return r?F({sourceFrame:s.frame,hitVO:h,rect:r}):null;
}
