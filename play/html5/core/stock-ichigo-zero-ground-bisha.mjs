import {hasZeroGroundDashBishaGrant} from "./stock-ichigo-zero-dash.mjs";
// #270 original I F411, conditional true target hurtHit branches F446/F457 and physical floor F468.
import {isOriginalIchigoZeroGroundBisha} from "./original-stock-ichigo-zero.mjs";
import {hasIchigoZeroGroundGrant} from "./stock-ichigo-zero-first-j.mjs";
import {hasIchigoZeroDirectionJGrant} from "./stock-ichigo-zero-direction-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),samples=new WeakMap(),accepted=new WeakMap(),own=(p,s)=>(owned.set(s,p),F(s));
const vos=F({bs1:F({id:"bs1",power:80,hitType:5,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true}),
 bs2:F({id:"bs2",power:80,hitType:6,hitx:5,hity:-5,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true}),
 bs:F({id:"bs",power:100,hitType:5,hitx:15,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true})});
export const isZeroGroundBishaClock=(p,s)=>isOriginalIchigoZeroGroundBisha(p)&&owned.get(s)===p;
export function enterZeroGroundBisha(p,a,input,{entry,enabled=true,speedPlus=.5}={}){
 if(!isOriginalIchigoZeroGroundBisha(p)||!enabled||a?.id!=="ichigo_zero"||a.actorSymbol!==270||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||a.qi<100||![a.x,a.y,a.qi].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.super||input.up||input.down)return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),
  j3=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasIchigoZeroGroundGrant(a.candidateJ,"必杀"),
  sj=a.active==="zero-direction-j"&&a.frame===a.zeroDirectionJ?.frame&&hasIchigoZeroDirectionJGrant(entry?.zeroDirectionJ,a.zeroDirectionJ,"必杀");
 if(!free&&!j3&&!sj&&!hasZeroGroundDashBishaGrant(a))return null;
 return own(p,{id:a.id,actorSymbol:270,cast:F({}),x:a.x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,qi:a.qi-100,frame:411,phase:"cast",pose:"bisha",actionLabel:"必杀",actionState:12,
  vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,inAir:false,grounded:true,isFighter:true,isAlive:true,isApplyG:true,gravity:a.gravity??4,platformContact:a.platformContact??null,
  casterOnly:false,bodyWarm:true,steelBody:false,floorGrant:false,cues:F([]),dashCue:false,event:null});
}
function ready(p,s,target,id){const hit=accepted.get(target?.zeroBishaHurt);return hit?.pack===p&&hit.cast===s.cast&&hit.id===id&&target.id==="ichigo"&&target.slot==="p1"&&target.actionState===21;}
const idle=s=>({...s,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,bodyWarm:true,steelBody:false,floorGrant:false,cues:F([]),dashCue:false,event:null});
export function stepZeroGroundBisha(p,s,{animation=false,worldRan=true,paused=false,stage,camera,speedPlus=.5,actor=s,target}={}){
 if(!isZeroGroundBishaClock(p,s)||s.phase!=="cast")return null;if(paused||!worldRan&&!s.casterOnly)return s;
 const phys=s.casterOnly?s:stepStockJumpPhysics({...s,x:actor.x,y:actor.y,vec2X:actor.vec2X??0,damping2X:actor.damping2X??0},{stage,camera,speedPlus,actorSpeedPlus:speedPlus}),q={...phys,grounded:!phys.inAir,cues:F([]),dashCue:false,event:null};
 if(s.floorGrant&&s.inAir&&!q.inAir)return own(p,{...q,frame:468,actionLabel:"必杀2",floorGrant:false,event:"floor-impact"});
 if(!animation||q.frame===467)return own(p,q);
 q.frame++;q.bodyWarm=q.frame<414||q.frame>=432;
 switch(q.frame){
  case 415:q.casterOnly=true;break;
  case 431:q.casterOnly=false;q.dashCue=true;break;
  case 432:q.vecX=28*q.facing;q.dampingX=2.8;q.steelBody=true;break;
  case 437:q.cues=F([437,1437]);break;
  case 438:q.steelBody=false;break;
  case 446:if(!ready(p,s,target,"bs1"))return own(p,idle(q));q.frame=447;q.actionLabel="必杀0";break;
  case 457:if(!ready(p,s,target,"bs2"))return own(p,idle(q));q.frame=458;q.actionLabel="必杀1";q.vecX=10.5*q.facing;q.vecY=-9.1;q.dampingX=0;q.dampingY=.7;q.floorGrant=true;break;
  case 469:q.cues=F([469]);break;
  case 473:q.cues=F([473]);break;
  case 477:q.actionState=40;q.steelBody=false;break;
  case 485:return own(p,idle(q));
 }
 return own(p,q);
}
export function sampleZeroGroundBisha(p,s,a,targetBody){
 if(!isZeroGroundBishaClock(p,s)||s.phase!=="cast"||s.casterOnly||s.frame!==a.frame||!s.bodyWarm)return null;
 const hitVO=[437,438,439].includes(s.frame)?vos.bs1:[447,448,449].includes(s.frame)?vos.bs2:[473,474,475].includes(s.frame)?vos.bs:null;
 const m=hitVO&&p.attackArea(s.frame,a.x,a.y,a.facing),r=m&&targetBody&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},{left:targetBody.x,top:targetBody.y,right:targetBody.x+targetBody.width,bottom:targetBody.y+targetBody.height});
 if(!r)return null;const h=F({hitVO,rect:r});samples.set(h,{pack:p,state:s});return h;
}
export function acceptZeroGroundBishaHit(p,s,sample,contact){
 const origin=samples.get(sample);if(origin?.pack!==p||origin.state!==s||contact?.kind!=="hit"||contact.attacker!=="p2"||contact.target!=="p1"||contact.hitVO!==sample.hitVO||contact.sourceFrame!==s.frame||contact.id!==sample.hitVO.id)return null;
 const token=F({});accepted.set(token,{pack:p,cast:s.cast,id:contact.id});return token;
}
