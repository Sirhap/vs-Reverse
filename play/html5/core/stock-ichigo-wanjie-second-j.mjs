// Canonical outer F3 #1168 砍2, not first-form #642. The issue owns this grounded label only.
import {isOriginalIchigoWanjieSecondJ} from "./original-stock-ichigo-wanjie.mjs";
import {readIchigoWanjieFirstJHitVO,stepIchigoWanjieFirstJ} from "./stock-ichigo-wanjie-first-j.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>{const v=F(s);owners.set(v,p);return v;};
const vo=F({id:"k2",power:30,hitType:1,hitx:2,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
export const isIchigoWanjieSecondJ=(s,p)=>owners.has(s)&&owners.get(s)===p&&isOriginalIchigoWanjieSecondJ(p);
export function enterIchigoWanjieSecondJ(firstPack,secondPack,prior,input,{worldRan=true,enabled=true,constrainedX=prior?.x}={}){
 if(!worldRan||!enabled||!isOriginalIchigoWanjieSecondJ(secondPack)||!readIchigoWanjieFirstJHitVO(firstPack,prior)||!Number.isFinite(constrainedX)||prior.frame<151||prior.frame>=157)return null;
 const s=stepIchigoWanjieFirstJ(prior,{worldRan:true,constrainedX,input});if(s.pose!=="handoff"||s.frame!==162)return null;
 return own(secondPack,{...s,pose:"attack",actionState:10,actionLabel:"砍2",soundFrame:null,grants:null,vecX:0,dampingX:0});
}
export function stepIchigoWanjieSecondJ(pack,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!isIchigoWanjieSecondJ(s,pack)||s.pose==="idle"||!Number.isFinite(constrainedX))return null;
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),x=constrainedX+s.vecX*.5,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(frame===180)return own(pack,{...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",soundFrame:null,grants:null,vecX:0,dampingX:0});
 const on=animation,grant=frame>=170&&frame<177;
 return own(pack,{...s,x,frame,vecX:on&&frame===163?12*.3*s.facing:vecX,dampingX:on&&frame===168?12*.03:s.dampingX,
  actionState:frame>=177?40:10,soundFrame:on&&frame===166?166:null,grants:grant?F({attack:"砍3",skill2:"砍技2",bishaSUPER:"超必杀"}):null});
}
export const readIchigoWanjieSecondJHitVO=(p,s)=>isIchigoWanjieSecondJ(s,p)&&s.frame>=166&&s.frame<=169?vo:null;
