// #618 original 摔1: the source catch gate only starts the timeline. Both
// sh1 (capture) and sh12 (damage) intersect their own signed root rectangles.
import {isOriginalKenshinThrow1} from "./original-stock-kenshin.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,clocks=new WeakMap(),seal=(pack,s)=>{clocks.set(s,pack);return F(s);};
const capture=F({id:"sh1",power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
const finish=F({id:"sh12",power:50,hitType:6,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false});
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
const warm=a=>a?.cachedBodyFrame===a?.frame&&a?.alive===true&&a.grounded===true&&!a.inAir;
export const ownsKenshinThrow1=(pack,a)=>isOriginalKenshinThrow1(pack)&&a?.id==="kenshin"&&a.slot==="p2"&&a.actorSymbol===618&&a.active==="kenshin-throw"&&a.frame===a.kenshinThrow?.frame&&clocks.get(a.kenshinThrow)===pack;
function advance(s,animation){
 if(!animation)return {...s,qiDelta:0,soundFrame:null};
 const f=s.frame+1;
 if(f===484)return {...s,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,qiDelta:0,soundFrame:null};
 return {...s,frame:f,bodyWarm:true,qiDelta:f===472?5:0,soundFrame:[475,476].includes(f)?f:null};
}
export function enterKenshinThrow1(pack,a,b,input,{enabled=true,animation=false,body,targetBody,priorX=a?.x,priorY=a?.y,attackBuffer}={}){
 if(!isOriginalKenshinThrow1(pack)||!enabled||a?.actorSymbol!==618||a.id!=="kenshin"||a.slot!=="p2"||!warm(a)||a.active!=="move"||a.actionState!==0||a.move?.jumpState||
  !(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=20)||b?.id!=="ichigo"||b.slot!=="p1"||!b.alive||b.actorSymbol!=null&&b.actorSymbol!==642||
  !body||!targetBody||!(input.left||input.right)||!Number.isInteger(attackBuffer?.left)||attackBuffer.left<1||attackBuffer.left>6||
  !Number.isFinite(priorX)||!Number.isFinite(priorY)||!stockJAllowsCatch({...a,x:priorX,y:priorY},{attackerBody:body,targetBody,targetY:b.y,targetActionState:b.actionState}))return null;
 return seal(pack,advance({id:"kenshin",actorSymbol:618,pose:"throw",phase:"throw",actionLabel:"摔1",actionState:11,frame:471,x:priorX,y:priorY,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false,soundFrame:null,qiDelta:0},animation));
}
export function stepKenshinThrow1(pack,a,{worldRan=true,animation=false,constrainedX=a.x,constrainedY=a.y,speedPlus=.5}={}){
 if(!ownsKenshinThrow1(pack,a))return null;if(!worldRan)return a.kenshinThrow;
 const s=a.kenshinThrow;
 return seal(pack,advance({...s,x:constrainedX+(a.vec2X??0)*speedPlus,y:constrainedY,vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5)},animation));
}
export function sampleKenshinThrow1(pack,a,b,body,{animation}={}){
 if(!animation||!ownsKenshinThrow1(pack,a)||!a.kenshinThrow.bodyWarm||!warm(a)||b?.id!=="ichigo"||b.slot!=="p1"||b.actorSymbol!=null&&b.actorSymbol!==642||!b.alive||b.cachedBodyFrame!==b.frame||
   b.canBeHit===false||b.isAllowBeHit===false||b.hitGap||!body)return null;
 const vo=[472,473].includes(a.frame)?capture:[477,478].includes(a.frame)?finish:null;
 const r=vo&&pack.attackArea(a.frame,a.x,a.y,a.facing),rect=r&&stockSecondJIntersection({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height},{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?F({hitVO:vo,rect}):null;
}
