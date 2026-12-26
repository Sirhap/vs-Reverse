// #548: both original floor catches share one exact precondition and actor clock. A capture request
// never promises either hit: each marker must overlap a live body on its wall.
import {isOriginalSasukeThrow1} from "./original-stock-sasuke-throw1.mjs";
import {isOriginalSasukeThrow2} from "./original-stock-sasuke-throw2.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owners=new WeakMap();
function own(p,s){owners.set(s,p);return F(s);}
const catchVO=id=>F({id,hitType:11,power:0,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const one={start:487,idle:502,cast:"摔1",pack:isOriginalSasukeThrow1,catch:catchVO("sh1"),finish:F({id:"sh12",hitType:6,power:50,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false})};
const two={start:507,idle:534,cast:"摔2",pack:isOriginalSasukeThrow2,catch:catchVO("sh2"),finish:F({id:"sh22",hitType:9,power:150,hitx:0,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false})};
function enter(spec,pack,a,input,{catchBuffered=false,target,attackerBody,targetBody,enabled=true}={}){
 if(!enabled||!spec.pack(pack)||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||
    !a.alive||!a.grounded||a.inAir||a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0||
    ![1,-1].includes(a.facing)||![a.x,a.y,a.qi].every(Number.isFinite)||!target?.alive||catchBuffered!==true||
    !(input?.left||input?.right)||!stockJAllowsCatch(a,{attackerBody,targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
 return own(pack,{id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:spec.start,pose:"throw",actionState:11,actionLabel:spec.cast,qi:a.qi,
  vecX:0,dampingX:0,bodyWarm:false,soundId:null});
}
function step(spec,pack,s,{animation=false,worldRan=true,x=s?.x,speedPlus=.5}={}){
 if(!spec.pack(pack)||owners.get(s)!==pack||s.pose!=="throw"||!Number.isFinite(x)||!Number.isFinite(speedPlus)||speedPlus<=0)throw TypeError("Expected owned Sasuke "+spec.cast+" clock");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),n={...s,frame,x:x+s.vecX*speedPlus,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5),soundId:null};
 if(animation){
  n.bodyWarm=true;
  if(frame===spec.start+1)n.qi=Math.min(300,n.qi+(spec===one?10:20));
  if(spec===two){
   if(frame===512){n.shadow=true;n.soundId=115;}
   if(frame===514){n.vecX=25.6*s.facing;n.dampingX=.8;n.soundId=118;}
   if(frame===530)n.shadow=false;
  }
  if(frame===492){n.vecX=16*s.facing;n.dampingX=1.6;n.soundId=118;}
  if(frame===spec.idle)return own(pack,{...n,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,bodyWarm:false});
 }
 return own(pack,n);
}
const corners=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function sample(spec,pack,s,targetBody){
 if(!spec.pack(pack)||owners.get(s)!==pack||!s.bodyWarm||!targetBody)return null;
 const f=s.frame,h=f===spec.start+1||f===spec.start+2?spec.catch:(spec===one?f===493||f===494:f>=515&&f<=517)?spec.finish:null;
 if(!h)return null;
 const m=pack.area(f,s.x,s.y,s.facing,h.id+"atm");
 const rect=m&&stockSecondJIntersection(corners(m),corners(targetBody));
 return rect?F({sourceFrame:f,hitVO:h,rect}):null;
}
export const enterSasukeThrow1=(...args)=>enter(one,...args),stepSasukeThrow1=(...args)=>step(one,...args),sampleSasukeThrow1Hit=(...args)=>sample(one,...args);
export const enterSasukeThrow2=(...args)=>enter(two,...args),stepSasukeThrow2=(...args)=>step(two,...args),sampleSasukeThrow2Hit=(...args)=>sample(two,...args);
