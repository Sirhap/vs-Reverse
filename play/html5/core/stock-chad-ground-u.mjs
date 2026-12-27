// Original #541 招1, independently addressable from the two directional U labels.
import {isOriginalChadGroundU} from "./original-stock-chad.mjs";
const states=new WeakMap(),hit=Object.freeze({id:"zh1",power:130,hitType:5,hitx:20,hity:0,hurtTime:400,hurtType:1,isBreakDef:false});
function own(pack,s){states.set(s,pack);return Object.freeze(s);}
export function enterChadGroundU(pack,a,input,{enabled}={}){
 if(!isOriginalChadGroundU(pack)||enabled!==true||!a?.alive||a.id!=="chad"||a.actorSymbol!==541||!a.grounded||a.inAir||a.vecY!==0||
  ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||a.active!=="move"||a.actionState!==0||!["idle","walk"].includes(a.pose)||
  input?.skill!==true||input.up||input.down||input.attack||input.super||input.jump||input.catch||input.assist)return null;
 return own(pack,{id:"chad",actorSymbol:541,x:a.x,y:a.y,facing:a.facing,pose:"attack",frame:314,actionLabel:"招1",actionState:11,
  vecX:0,vecY:0,dampingX:0,steelBody:false,shadow:false,childFrame:0,soundFrame:null,qiDelta:0,event:null});
}
export function stepChadGroundU(pack,s,{worldRan=true,animation=false,constrainedX=s.x,speedPlus=.5}={}){
 if(!isOriginalChadGroundU(pack)||states.get(s)!==pack||!Number.isFinite(constrainedX))throw TypeError("Original Chad neutral U required");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),next={...s,x:constrainedX+s.vecX*speedPlus,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5),
  frame,childFrame:frame>=321&&frame<328?(frame-321)%4:0,qiDelta:0,soundFrame:null,event:null};
 if(animation)switch(frame){
  case 315:next.qiDelta=10;break;
  case 320:next.soundFrame=320;break;
  case 321:Object.assign(next,{vecX:25*s.facing,steelBody:true,shadow:true,soundFrame:321,event:"dash-shadow"});break;
  case 328:next.dampingX=2;break;
  case 330:next.shadow=false;break;
  case 334:next.steelBody=false;next.actionState=40;break;
  case 338:return Object.freeze({...next,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0});
 }
 return own(pack,next);
}
export const readChadGroundUHitVO=(pack,s)=>isOriginalChadGroundU(pack)&&states.get(s)===pack&&s.frame>=321&&s.frame<=328?hit:null;
