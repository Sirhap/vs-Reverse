// Original #541 招2 is a physical leap; F369 stops the root movie, not velocity.
// Only a real change back to the stage's floor after the F364 grant enters 招21.
import {isOriginalChadDownU} from "./original-stock-chad.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const states=new WeakMap(),hit=Object.freeze({id:"zh2",power:80,hitType:3,hitx:5,hity:-7,hurtTime:600,hurtType:0,isBreakDef:true});
function own(pack,s){states.set(s,pack);return Object.freeze(s);}
export function enterChadDownU(pack,a,input,{enabled}={}){
 if(!isOriginalChadDownU(pack)||enabled!==true||!a?.alive||a.id!=="chad"||a.actorSymbol!==541||!a.grounded||a.inAir||a.vecY!==0||
  ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||a.active!=="move"||a.actionState!==0||a.pose!=="idle"||
  input?.skill!==true||!input.down||input.up||input.attack||input.super||input.jump||input.catch||input.assist)return null;
 return own(pack,{id:"chad",actorSymbol:541,x:a.x,y:a.y,facing:a.facing,pose:"attack",frame:360,actionLabel:"招2",actionState:11,
  vecX:10*a.facing,vecY:-10,dampingX:0,dampingY:1,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:a.gravity??4,
  grounded:true,inAir:false,isApplyG:true,isFighter:true,isAlive:true,platformContact:a.platformContact??null,
  floorGrant:false,followGrant:false,shadow:true,qiDelta:0,soundFrame:null,event:null});
}
export function stepChadDownU(pack,s,{animation=false,worldRan=true,stage,camera,speedPlus=.5,onEntry=false}={}){
 if(!isOriginalChadDownU(pack)||states.get(s)!==pack)throw TypeError("Original Chad down U required");
 if(!worldRan)return s;
 // The entry callback has already paid the old motion before the source sets ±10/−10.
 const phys=onEntry&&s.frame===360?s:stepStockJumpPhysics(s,{stage,camera,speedPlus,actorSpeedPlus:speedPlus}),q={...phys,grounded:!phys.inAir,qiDelta:0,soundFrame:null,event:null};
 if(s.floorGrant&&s.inAir&&!q.inAir)return own(pack,{...q,frame:372,actionLabel:"招21",actionState:11,vecX:0,vecY:0,shadow:false,floorGrant:false,event:"floor-impact"});
 if(!animation||q.frame===369)return own(pack,q);
 q.frame++;
 switch(q.frame){
  case 361:q.qiDelta=15;q.soundFrame=361;break;
  case 364:q.floorGrant=true;break;
  case 373:q.soundFrame=373;break;
  case 385:q.followGrant=true;break;
  case 392:q.followGrant=false;q.actionState=40;break;
  case 399:return Object.freeze({...q,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,shadow:false});
 }
 return own(pack,q);
}
export const readChadDownUHitVO=(pack,s)=>isOriginalChadDownU(pack)&&states.get(s)===pack&&[372,373].includes(s.frame)?hit:null;

export const hasChadDownUGrant=(pack,s,next)=>isOriginalChadDownU(pack)&&states.get(s)===pack&&s.followGrant===true&&["up-u","up-j"].includes(next);
