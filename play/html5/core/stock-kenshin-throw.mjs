// #618 original 摔1 / 摔2. Source catch gate starts the timeline only;
// each capture and its independent damage intersect signed root rectangles.
import {isOriginalKenshinThrow1,isOriginalKenshinThrow2} from "./original-stock-kenshin.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
const F=Object.freeze,clocks=new WeakMap(),seal=(pack,s)=>{clocks.set(s,pack);return F(s);};
const capture=id=>F({id,power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const specs={1:{signed:isOriginalKenshinThrow1,start:471,stop:484,qi:5,cues:[475,476],capture:capture("sh1"),fin:477,finish:F({id:"sh12",power:50,hitType:6,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false})},
  2:{signed:isOriginalKenshinThrow2,start:488,stop:505,qi:10,cues:[493,494],capture:capture("sh2"),fin:495,finish:F({id:"sh22",power:150,hitType:6,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false})}};
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
const warm=a=>a?.cachedBodyFrame===a?.frame&&a?.alive===true;
const owns=(kind,pack,a)=>specs[kind].signed(pack)&&a?.id==="kenshin"&&a.slot==="p2"&&a.actorSymbol===618&&a.active==="kenshin-throw"&&a.kenshinThrow?.kind===kind&&a.frame===a.kenshinThrow.frame&&clocks.get(a.kenshinThrow)===pack;
export const ownsKenshinThrow1=(pack,a)=>owns(1,pack,a),ownsKenshinThrow2=(pack,a)=>owns(2,pack,a);
function advance(s,animation){
 if(!animation)return {...s,qiDelta:0,soundFrame:null};
 const f=s.frame+1,k=specs[s.kind];
 if(f===k.stop)return s.inAir?{...s,frame:f,phase:"fall",bodyWarm:false,qiDelta:0,soundFrame:null}:
   {...s,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false,qiDelta:0,soundFrame:null};
 return {...s,frame:f,bodyWarm:true,qiDelta:f===k.start+1?k.qi:0,soundFrame:k.cues.includes(f)?f:null,
   ...(s.kind===2&&f===493?{vecX:12*s.facing,vecY:-12,dampingX:1.2,dampingY:1.2}:{})};
}
export const enterKenshinThrow1=(pack,a,b,i,o)=>enter(1,pack,a,b,i,o),enterKenshinThrow2=(pack,a,b,i,o)=>enter(2,pack,a,b,i,o);
function enter(kind,pack,a,b,input,{enabled=true,animation=false,body,targetBody,priorX=a?.x,priorY=a?.y,attackBuffer,skillBuffer}={}){
 const spec=specs[kind],buffer=kind===1?attackBuffer:skillBuffer;
 if(!spec.signed(pack)||!enabled||a?.actorSymbol!==618||a.id!=="kenshin"||a.slot!=="p2"||!warm(a)||!a.grounded||a.inAir||a.active!=="move"||a.actionState!==0||a.move?.jumpState||
  !(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=20)||b?.id!=="ichigo"||b.slot!=="p1"||!b.alive||b.actorSymbol!=null&&b.actorSymbol!==642||
  !body||!targetBody||!(input.left||input.right)||!Number.isInteger(buffer?.left)||buffer.left<1||buffer.left>6||kind===2&&attackBuffer?.left>0||
  !Number.isFinite(priorX)||!Number.isFinite(priorY)||!stockJAllowsCatch({...a,x:priorX,y:priorY},{attackerBody:body,targetBody,targetY:b.y,targetActionState:b.actionState}))return null;
 return seal(pack,advance({id:"kenshin",actorSymbol:618,pose:"throw",phase:"throw",kind,actionLabel:"摔"+kind,actionState:11,frame:spec.start,x:priorX,y:priorY,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false,soundFrame:null,qiDelta:0,
  ...(kind===2?{inAir:false,grounded:true,gravity:a.gravity??4,isApplyG:true,isTouchBottom:a.isTouchBottom,platformContact:a.platformContact}: {})},animation));
}
export function stepKenshinThrow1(pack,a,{worldRan=true,animation=false,constrainedX=a.x,constrainedY=a.y,speedPlus=.5}={}){
 if(!owns(1,pack,a))return null;if(!worldRan)return a.kenshinThrow;
 const s=a.kenshinThrow;
 return seal(pack,advance({...s,x:constrainedX+(a.vec2X??0)*speedPlus,y:constrainedY,vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5)},animation));
}
export function stepKenshinThrow2(pack,a,c){
 if(!owns(2,pack,a))return null;if(c.worldRan===false)return a.kenshinThrow;
 const s=a.kenshinThrow,p=stepStockJumpPhysics(createStockJump("kenshin",{...a,isApplyG:true,isFighter:true,isAlive:true}),c);
 const motion={x:p.x,y:p.y,vecX:p.vecX,vecY:p.vecY,dampingX:p.dampingX,dampingY:p.dampingY,vec2X:p.vec2X,vec2Y:p.vec2Y,
  gravity:p.gravity,inAir:p.inAir,grounded:!p.inAir,isApplyG:true,isTouchBottom:p.isTouchBottom,isTouchSide:p.isTouchSide,platformContact:p.platformContact};
 return seal(pack,advance({...s,...motion},c.animation));
}
export const sampleKenshinThrow1=(pack,a,b,body,o)=>sample(1,pack,a,b,body,o),sampleKenshinThrow2=(pack,a,b,body,o)=>sample(2,pack,a,b,body,o);
function sample(kind,pack,a,b,body,{animation}={}){
 if(!animation||!owns(kind,pack,a)||!a.kenshinThrow.bodyWarm||!warm(a)||kind===1&&(!a.grounded||a.inAir)||b?.id!=="ichigo"||b.slot!=="p1"||b.actorSymbol!=null&&b.actorSymbol!==642||!warm(b)||
   b.canBeHit===false||b.isAllowBeHit===false||b.hitGap||!body)return null;
 const k=specs[kind],vo=[k.start+1,k.start+2].includes(a.frame)?k.capture:[k.fin,k.fin+1].includes(a.frame)?k.finish:null;
 const r=vo&&pack.attackArea(a.frame,a.x,a.y,a.facing),rect=r&&stockSecondJIntersection({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height},{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?F({hitVO:vo,rect}):null;
}
