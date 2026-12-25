// The original F10 calls shadow(200,200,0), F16 calls stopRenderMainAnimate.
// Unlike the ordinary stock walkers this root must stay at F16 until idle.
import {isOriginalUlquiorraMotion} from "./original-stock-ulquiorra.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
const own=new WeakSet(),seal=a=>{own.add(a);return Object.freeze(a);};
export function createUlquiorraWalk(pack,{x,y,facing}={}){
 if(!isOriginalUlquiorraMotion(pack)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return null;
 return seal({id:"ulquiorra",actorSymbol:373,x,y,facing,frame:1,pose:"idle",vecX:0,vecY:0,childTick:0,shadowStart:false});
}
export function stepUlquiorraWalk(pack,state,{left=false,right=false}={},{
 worldRan=true,animation=false,enabled=true,constrainedX=state.x
}={}){
 if(!isOriginalUlquiorraMotion(pack)||!own.has(state)||!Number.isFinite(constrainedX))return null;
 if(!worldRan)return state;
 const move=advanceStockWalkPosition({...state,x:constrainedX}),direction=enabled?Number(right===true)-Number(left===true):0;
 if(direction===0){
  return seal({...move,pose:"idle",frame:1,vecX:0,vecY:0,shadowStart:false,
   childTick:state.pose==="idle"?(state.childTick+Number(animation))%16:Number(animation)});
 }
 const start=state.pose!=="walk";
 const frame=Math.min(16,(start?10:state.frame)+Number(animation));
 return seal({...move,pose:"walk",frame,facing:direction,vecX:12*direction,vecY:0,shadowStart:start,childTick:0});
}
