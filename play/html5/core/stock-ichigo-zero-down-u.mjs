// #270 original 招2 F264 → physical floor label 招22 F270, no synthetic launch/contact.
import {isOriginalIchigoZeroDownU,isOriginalIchigoZeroChain,isOriginalIchigoZeroDirectionJ} from "./original-stock-ichigo-zero.mjs";
import {hasIchigoZeroGroundGrant} from "./stock-ichigo-zero-first-j.mjs";
import {hasIchigoZeroDirectionJGrant} from "./stock-ichigo-zero-direction-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const states=new WeakMap(),F=Object.freeze,own=(p,s)=>(states.set(s,p),F(s));
const hit=F({id:"zh2",power:80,hitType:5,hitx:8,hity:-6,hurtTime:500,hurtType:0,isBreakDef:false});
export function enterZeroDownU(p,a,input,{chainPack,directionPack,enabled=true,x=a?.x}={}){
 if(!isOriginalIchigoZeroDownU(p)||!enabled||a?.id!=="ichigo_zero"||a.actorSymbol!==270||!a.alive||!a.grounded||a.inAir||a.vecY!==0||
  ![x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.down||!input.skill||input.up||input.attack||input.jump||input.dash||input.super||input.assist)return null;
 const chain=a.active==="candidate-j"&&isOriginalIchigoZeroChain(chainPack)&&a.frame===a.candidateJ?.frame&&hasIchigoZeroGroundGrant(a.candidateJ,"招2");
 const direction=a.active==="zero-direction-j"&&isOriginalIchigoZeroDirectionJ(directionPack)&&a.frame===a.zeroDirectionJ?.frame&&hasIchigoZeroDirectionJGrant(directionPack,a.zeroDirectionJ,"招2");
 if(!chain&&!direction&&!(a.active==="move"&&a.actionState===0&&a.pose==="idle"))return null;
 return own(p,{id:a.id,actorSymbol:270,x,y:a.y,facing:a.facing,pose:"attack",actionLabel:"招2",actionState:11,frame:264,
  vecX:10.5*a.facing,vecY:-7,dampingX:0,dampingY:.7,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:a.gravity??4,
  grounded:true,inAir:false,isApplyG:true,isFighter:true,isAlive:true,platformContact:a.platformContact??null,floorGrant:true,followGrant:false,steelBody:true,qiDelta:0,cue:null,event:null});
}
export function stepZeroDownU(p,s,{animation=false,worldRan=true,stage,camera,speedPlus=.5,actor=s}={}){
 if(!isOriginalIchigoZeroDownU(p)||states.get(s)!==p)return null;if(!worldRan)return s;
 const phys=stepStockJumpPhysics({...s,x:actor.x,y:actor.y,vec2X:actor.vec2X??0,damping2X:actor.damping2X??0},{stage,camera,speedPlus,actorSpeedPlus:speedPlus}),q={...phys,grounded:!phys.inAir,qiDelta:0,cue:null,event:null};
 if(s.floorGrant&&s.inAir&&!q.inAir)return own(p,{...q,frame:270,actionLabel:"招22",actionState:11,floorGrant:false,event:"floor-impact"});
 if(!animation||q.frame===269)return own(p,q);
 q.frame++;
 switch(q.frame){
  case 265:q.qiDelta=5;break;
  case 266:q.cue=266;break;
  case 271:q.dampingX=1.4;q.dampingY=0;q.steelBody=false;q.cue=271;break;
  case 276:q.actionState=40;q.steelBody=false;break;
  case 279:q.followGrant=true;break;
  case 286:q.followGrant=false;q.actionState=40;break;
  case 297:return own(p,{...q,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,steelBody:false});
 }
 return own(p,q);
}
export const readZeroDownUHitVO=(p,s)=>isOriginalIchigoZeroDownU(p)&&states.get(s)===p&&[274,275,276].includes(s.frame)?hit:null;
export const hasZeroDownUGrant=(p,s,label)=>isOriginalIchigoZeroDownU(p)&&states.get(s)===p&&s.followGrant===true&&["招3","上必杀"].includes(label);
