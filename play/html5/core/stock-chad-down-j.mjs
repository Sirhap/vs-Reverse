// Original #541 S+J: a target-check marker, not an attack, triggers frame 268.
import {isOriginalChadDownJ} from "./original-stock-chad.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap();
const hit=F({id:"kj1",power:100,hitType:3,hitx:1,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
function signed(pack,s){const q=F(s);states.set(q,pack);return q;}
const sourceId=541,decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export function enterChadDownJ(pack,a,input,{enabled}={}){
 if(!isOriginalChadDownJ(pack)||enabled!==true||a?.id!=="chad"||a.actorSymbol!==sourceId||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||!input?.attack||!input.down||input.up||input.jump||input.super||input.assist||
  !(a.active==="move"&&a.actionState===0&&a.pose==="idle"))return null;
 return signed(pack,{id:"chad",actorSymbol:sourceId,x:a.x,y:a.y,facing:a.facing,frame:244,pose:"attack",actionLabel:"砍技1",actionState:11,vecX:0,vecY:0,dampingX:0,shadow:false,checking:false,qiDelta:0,soundFrame:null,event:null});
}
function overlapping(a,b){return a&&b&&stockSecondJIntersection({left:a.x,top:a.y,right:a.x+a.width,bottom:a.y+a.height},{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});}
export function stepChadDownJ(pack,s,{animation=false,worldRan=true,constrainedX=s.x,speedPlus=.5,targetBody=null}={}){
 if(!isOriginalChadDownJ(pack)||states.get(s)!==pack)throw TypeError("Original Chad S+J state required");
 if(!worldRan)return s;
 let frame=s.frame,x=constrainedX+s.vecX*speedPlus,vecX=decay(s.vecX,s.dampingX*speedPlus/.5),dampingX=s.dampingX,checking=s.checking,shadow=s.shadow,actionLabel=s.actionLabel,actionState=s.actionState,event=null,qiDelta=0,soundFrame=null;
 if(checking&&frame>=247&&frame<=254&&overlapping(pack.checkerArea(frame,x,s.y,s.facing),targetBody)){
  // doAction() ends the previous shadow and zeroes velocity, then F268 launches the follow-up.
  frame=268;actionLabel="砍技11";vecX=12*s.facing;dampingX=1.2;checking=false;shadow=false;event="target-branch";
 }else if(animation){
  frame++;
  switch(frame){
   case 245:qiDelta=10;break;
   case 246:shadow=true;event="dash-shadow";break;
   case 247:checking=true;vecX=18*s.facing;dampingX=0;event="checker";break;
   case 255:checking=false;actionState=40;dampingX=1.8;shadow=false;event="end";break;
   case 269:case 270:soundFrame=frame;break;
   case 280:shadow=false;break;
   case 284:actionState=40;event="end";break;
   case 262:case 288:return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,shadow:false,checking:false,qiDelta:0,soundFrame:null,event:"idle"});
  }
 }
 return signed(pack,{...s,x,frame,vecX,dampingX,checking,shadow,actionLabel,actionState,event,qiDelta,soundFrame});
}
export const readChadDownJHitVO=(pack,s)=>isOriginalChadDownJ(pack)&&states.get(s)===pack&&[271,272].includes(s.frame)?hit:null;

export const hasChadDownJGrant=(pack,s,next)=>isOriginalChadDownJ(pack)&&states.get(s)===pack&&s.frame>=280&&s.frame<284&&["j1","ground-u","up-j","neutral-bisha","super-bisha"].includes(next);
