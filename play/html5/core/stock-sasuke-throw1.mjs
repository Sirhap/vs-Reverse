// #548: original floor catch precondition and actor clock. A capture request
// never promises either hit: each marker must overlap a live body on its wall.
import {isOriginalSasukeThrow1} from "./original-stock-sasuke-throw1.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owners=new WeakMap();
function own(p,s){owners.set(s,p);return F(s);}
const opener=F({id:"sh1",hitType:11,power:0,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const finish=F({id:"sh12",hitType:6,power:50,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false});
export function enterSasukeThrow1(pack,a,input,{catchBuffered=false,target,attackerBody,targetBody,enabled=true}={}){
 if(!enabled||!isOriginalSasukeThrow1(pack)||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||
    !a.alive||!a.grounded||a.inAir||a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0||
    ![1,-1].includes(a.facing)||![a.x,a.y,a.qi].every(Number.isFinite)||!target?.alive||catchBuffered!==true||
    !(input?.left||input?.right)||!stockJAllowsCatch(a,{attackerBody,targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
 return own(pack,{id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:487,pose:"throw",actionState:11,actionLabel:"摔1",qi:a.qi,
  vecX:0,dampingX:0,bodyWarm:false,soundId:null});
}
export function stepSasukeThrow1(pack,s,{animation=false,worldRan=true,x=s?.x,speedPlus=.5}={}){
 if(!isOriginalSasukeThrow1(pack)||owners.get(s)!==pack||s.pose!=="throw"||!Number.isFinite(x)||!Number.isFinite(speedPlus)||speedPlus<=0)throw TypeError("Expected owned Sasuke throw-1");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),n={...s,frame,x:x+s.vecX*speedPlus,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5),soundId:null};
 if(animation){
  n.bodyWarm=true;
  if(frame===488)n.qi=Math.min(300,n.qi+10);
  if(frame===492){n.vecX=16*s.facing;n.dampingX=1.6;n.soundId=118;}
  if(frame===502)return own(pack,{...n,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,bodyWarm:false});
 }
 return own(pack,n);
}
const corners=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeThrow1Hit(pack,s,targetBody){
 if(!isOriginalSasukeThrow1(pack)||owners.get(s)!==pack||!s.bodyWarm||!targetBody)return null;
 const f=s.frame,h=f===488||f===489?opener:f===493||f===494?finish:null;
 if(!h)return null;
 const m=pack.area(f,s.x,s.y,s.facing,h.id+"atm");
 const rect=m&&stockSecondJIntersection(corners(m),corners(targetBody));
 return rect?F({sourceFrame:f,hitVO:h,rect}):null;
}
