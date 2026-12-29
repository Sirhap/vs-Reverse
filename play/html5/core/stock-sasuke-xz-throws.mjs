// #602 floor catches share the original buffered body eligibility but retain independent signed frame sets.
import {isOriginalSasukeXzThrow1,isOriginalSasukeXzThrow2} from "./original-stock-sasuke-xz.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>{states.set(s,p);return F(s);};
const catchVO=id=>F({id,power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const specs={
 throw1:{pack:isOriginalSasukeXzThrow1,start:749,end:765,label:"摔1",cue:[756,757],impact:757,catch:catchVO("sh1"),finish:F({id:"sh12",power:50,hitType:9,hitx:3,hity:-2,hurtTime:1000,hurtType:0,isBreakDef:false})},
 throw2:{pack:isOriginalSasukeXzThrow2,start:778,end:814,label:"摔2",cue:[787],impact:797,catch:catchVO("sh2"),finish:F({id:"sh22",power:150,hitType:7,hitx:0,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false})}
};
function owns(spec,p,s){return spec.pack(p)&&states.get(s)===p;}
function enter(spec,p,a,input,{catchBuffered=false,target,attackerBody,targetBody,enabled=true}={}){
 if(!enabled||!spec.pack(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0||
  ![1,-1].includes(a.facing)||![a.x,a.y,a.qi].every(Number.isFinite)||!target?.alive||catchBuffered!==true||!input?.left&&!input?.right||
  !stockJAllowsCatch(a,{attackerBody,targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
 return own(p,{id:"sasuke_xz",actorSymbol:602,x:a.x,y:a.y,facing:a.facing,frame:spec.start,childTick:0,phase:spec===specs.throw1?"throw1":"throw2",pose:"throw",actionState:11,actionLabel:spec.label,qi:a.qi,vecX:0,dampingX:0,bodyWarm:false,soundFrame:null});
}
function step(spec,p,s,{animation=false,worldRan=true,x=s?.x}={}){
 if(!owns(spec,p,s)||s.pose!=="throw"||!Number.isFinite(x))throw Error("Expected original #602 "+spec.label);
 if(!worldRan)return s;
 let n={...s,x,soundFrame:null};
 if(animation){++n.frame;n.childTick++;n.bodyWarm=true;
  if(n.frame===spec.start+1)n.qi=Math.min(300,n.qi+20);
  if(spec.cue.includes(n.frame))n.soundFrame=n.frame;
  if(n.frame===spec.end)return own(p,{...n,frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",bodyWarm:false});}
 return own(p,n);
}
const points=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function sample(spec,p,s,targetBody){
 if(!owns(spec,p,s)||!s.bodyWarm||!targetBody)return null;
 const h=s.frame>=spec.start+1&&s.frame<=spec.start+2?spec.catch:s.frame>=spec.impact&&s.frame<=spec.impact+1?spec.finish:null;
 if(!h)return null;
 const m=p.throwArea(s.frame,s.x,s.y,s.facing,h===spec.catch?"catch":"finish"),r=m&&stockSecondJIntersection(points(m),points(targetBody));
 return r?F({sourceFrame:s.frame,hitVO:h,rect:r}):null;
}
export const isSasukeXzThrow1=(p,s)=>owns(specs.throw1,p,s),enterSasukeXzThrow1=(...args)=>enter(specs.throw1,...args),stepSasukeXzThrow1=(...args)=>step(specs.throw1,...args),sampleSasukeXzThrow1=(...args)=>sample(specs.throw1,...args);
export const isSasukeXzThrow2=(p,s)=>owns(specs.throw2,p,s),enterSasukeXzThrow2=(...args)=>enter(specs.throw2,...args),stepSasukeXzThrow2=(...args)=>step(specs.throw2,...args),sampleSasukeXzThrow2=(...args)=>sample(specs.throw2,...args);
