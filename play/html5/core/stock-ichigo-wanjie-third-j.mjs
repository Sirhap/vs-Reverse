// #1168 F182 砍3: black blade, six distinct rotated k3 markers, no fourth 砍 label.
import {isOriginalIchigoWanjieThirdJ} from "./original-stock-ichigo-wanjie.mjs";
import {isIchigoWanjieSecondJ} from "./stock-ichigo-wanjie-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,s)=>{const v=F(s);owned.set(v,p);return v;},hit=F({id:"k3",power:40,hitType:1,hitx:7,hity:-7,hurtTime:500,hurtType:0,isBreakDef:false});
export const isIchigoWanjieThirdJ=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieThirdJ(p);
export function enterIchigoWanjieThirdJ(second,third,s,input,{enabled=true,worldRan=true,constrainedX=s?.x}={}){
 if(!isIchigoWanjieSecondJ(s,second)||!isOriginalIchigoWanjieThirdJ(third)||!enabled||!worldRan||!Number.isFinite(constrainedX)||s.grants?.attack!=="砍3"||s.frame<170||s.frame>=177||input?.attack!==true||
   ["left","right","up","down","guard","catch","skill","jump","dash","super","assist"].some(k=>input[k]))return null;
 return own(third,{id:"ichigo_wanjie",actorSymbol:1168,pose:"attack",actionLabel:"砍3",actionState:10,frame:182,x:constrainedX+s.vecX*.5,y:s.y,facing:s.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null,blackShine:false,grants:null});
}
export function stepIchigoWanjieThirdJ(p,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!isIchigoWanjieThirdJ(s,p)||s.pose==="idle"||!Number.isFinite(constrainedX))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation),x=constrainedX+s.vecX*.5,d=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(frame===201)return own(p,{...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,soundFrame:null,blackShine:false,grants:null});
 const drive=animation&&frame===184;return own(p,{...s,x,frame,vecX:drive?3*s.facing:d,dampingX:drive?.24:s.dampingX,soundFrame:animation&&[183,184].includes(frame)?frame:null,blackShine:drive,
  grants:frame>=191?F({bishaUP:"上必杀",zhao3:"招3",dash:"瞬步"}):null});
}
export const readIchigoWanjieThirdJHitVO=(p,s)=>isIchigoWanjieThirdJ(s,p)&&s.frame>=184&&s.frame<=189?hit:null;
