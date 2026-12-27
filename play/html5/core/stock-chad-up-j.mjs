// Chad original #541 upper-J; after F420 idle() must enter the stock fall when still airborne.
import {isOriginalChadUpJ,isOriginalChadUpU} from "./original-stock-chad.mjs";
import {hasChadDownUUpUGrant} from "./stock-chad-down-u.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const F=Object.freeze,states=new WeakMap();
const zhit=F({id:"zh3",power:150,hitType:5,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false});
const hit=F({id:"kj2",power:80,hitType:5,hitx:5,hity:-7,hurtTime:800,hurtType:0,isBreakDef:false});
function own(pack,v){const s=F(v);states.set(s,pack);return s;}
function enter(pack,a,input,{enabled,downPack}={},u=false){
 const follow=u&&a?.active==="chad-down-u"&&hasChadDownUUpUGrant(downPack,a.chadDownU)&&a.chadDownU.frame===a.frame&&a.actionState===11;
 if(!(u?isOriginalChadUpU(pack):isOriginalChadUpJ(pack))||enabled!==true||a?.id!=="chad"||a.actorSymbol!==541||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||
 !(u?input?.skill&&!input.attack:input?.attack&&!input.skill)||!input.up||input.down||input.jump||input.super||input.assist||input.catch||!(follow||a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)))return null;
 return own(pack,{id:"chad",actorSymbol:541,x:a.x,y:a.y,facing:a.facing,frame:u?429:402,childFrame:0,pose:"attack",phase:"attack",actionLabel:u?"招3":"砍技2",actionState:11,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:0,vec2Y:0,
  damping2X:0,damping2Y:0,platformContact:a.platformContact??null,inAir:false,grounded:true,isApplyG:true,gravity:a.gravity??4,isFighter:true,isAlive:true,shadow:false,qiDelta:0,soundFrame:null});
}
export const enterChadUpJ=(p,a,i,o)=>enter(p,a,i,o,false),enterChadUpU=(p,a,i,o)=>enter(p,a,i,o,true);
function step(pack,s,{animation=false,worldRan=true,stage,camera,speedPlus=.5}={},u=false){
 if(!(u?isOriginalChadUpU(pack):isOriginalChadUpJ(pack))||states.get(s)!==pack)throw TypeError("Original Chad W+J state required");
 if(!worldRan)return s;
 let q=stepStockJumpPhysics(s,{stage,camera,speedPlus,actorSpeedPlus:speedPlus});q={...q,grounded:!q.inAir,qiDelta:0,soundFrame:null,event:null};
 const idle=()=>F({...q,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,childFrame:0});
 if(q.phase==="fall"&&!q.inAir){q={...q,phase:"land",frame:72,actionLabel:"落地",vecX:0,vecY:0,childFrame:0};return own(pack,q);}
 if(!animation)return own(pack,q);
 if(q.phase==="land"){q.frame++;return q.frame>=77?idle():own(pack,q);}
 if(q.phase==="fall"){q.childFrame=((q.childFrame??0)+1)%4;return own(pack,q);}
 q.frame++;
 q.childFrame=u&&q.frame>=434&&q.frame<=440?(q.frame-434)%4:0;
 if(u)switch(q.frame){
  case 430:q.qiDelta=10;break;
  case 433:q.soundFrame=433;break;
  case 434:Object.assign(q,{soundFrame:434,shadow:true,vecX:20*q.facing,vecY:-15,dampingX:.5,dampingY:.5,event:"dash-shadow"});break;
  case 441:Object.assign(q,{shadow:false,dampingX:1,dampingY:1});break;
 }
 else switch(q.frame){
  case 403:q.qiDelta=10;break;
  case 404:q.shadow=true;break;
  case 405:q.soundFrame=405;break;
  case 406:q.vecX=8*q.facing;q.vecY=-15;q.dampingX=.5;q.dampingY=.5;q.event="launch";break;
  case 410:q.actionState=40;break;
  case 414:q.shadow=false;break;
 }
 if(q.frame===(u?449:420)){
  if(!q.inAir)return idle();
  q={...q,frame:67,phase:"fall",pose:"jump",actionLabel:"落",actionState:0,vecX:0,shadow:false,childFrame:0,event:"fall"};
 }
 return own(pack,q);
}
export const stepChadUpJ=(p,s,o)=>step(p,s,o,false),stepChadUpU=(p,s,o)=>step(p,s,o,true);
export const readChadUpUHitVO=(pack,s)=>isOriginalChadUpU(pack)&&states.get(s)===pack&&s.frame>=434&&s.frame<=440?zhit:null;
export const readChadUpJHitVO=(pack,s)=>isOriginalChadUpJ(pack)&&states.get(s)===pack&&[406,407].includes(s.frame)?hit:null;
