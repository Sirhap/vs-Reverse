// Original #602 neutral airborne J F70–85. Source admits directions with J,
// spends one airHitTimes, stops primary velocity and gravity, then grants fall.
import {isOriginalSasukeXzAirJ} from "./original-stock-sasuke-xz.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);};
const hitVO=F({id:"tk",power:30,hitType:9,hitx:2,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
export const isStockSasukeXzAirJ=s=>owned.has(s)&&s.phase==="air-j";
const direction=i=>Number(i?.right===true)-Number(i?.left===true);
function advance(s,input,{animation,enabled,speedPlus}){
 let n={...s};
 // FighterMcCtrler.doAirMove() directly adds speed*speedPlus; direction does not change direct.
 if(enabled&&n.frame<78)n.x+=direction(input)*12*speedPlus;
 if(animation){
  ++n.frame;if(n.frame===78)n.actionState=40;
  if(n.frame===82)n.isApplyG=true;
  if(n.frame===86)return own({...n,phase:"fall",frame:50,actionLabel:"落",pose:"jump",actionState:0,vecX:0,bodyWarm:true,soundFrame:null});
  n.bodyWarm=true;
 }
 n.soundFrame=animation&&n.frame===75?75:null;return own(n);
}
export function enterSasukeXzAirJ(pack,actor,input,{animation=false,stage,camera,enabled=true,speedPlus=.5}={}){
 const jump=actor?.move?.jumpState;
 if(!enabled||!isOriginalSasukeXzAirJ(pack)||actor?.id!=="sasuke_xz"||!actor.alive||actor.xzAirJSpent===true||actor.active!=="move"||
  !jump||!["rise","midair","descent","fall"].includes(jump.phase)||input.attack!==true||input.skill||input.super||input.dash)return null;
 const p=stepStockJumpPhysics({...jump,x:actor.x,y:actor.y,facing:actor.facing},{stage,camera,speedPlus});
 if(!p.inAir)return null;
 return advance({...p,phase:"air-j",frame:70,actionLabel:"跳砍",actionState:10,pose:"air-j",facing:actor.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  isApplyG:false,airHitTimes:0,jumpTimes:0,jumping:false,falling:false,bodyWarm:false},{...input},{animation,enabled,speedPlus});
}
export function stepSasukeXzAirJ(pack,s,input,{animation=false,stage,camera,enabled=true,speedPlus=.5,worldRan=true,x=s.x,y=s.y}={}){
 if(!isOriginalSasukeXzAirJ(pack)||!isStockSasukeXzAirJ(s))throw Error("Expected signed #602 airborne J");
 if(!worldRan)return s;
 return advance(stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus}),input,{animation,enabled,speedPlus});
}
export function resumeSasukeXzAirJ(actor,s,tick){
 if(!owned.has(s)||s.phase!=="fall")throw Error("Expected source F86 return");
 const walk=createStockWalk(actor.id,{x:s.x,y:s.y,facing:s.facing}),seed=createJumpPreviewState(walk);
 const jump=createStockJump(actor.id,{...s,frame:50,phase:"fall",falling:true,jumping:false,controllerOnFloor:false,
  horizontalAirGrant:true,landingGrant:true,jumpGranted:true,jumpTimes:0,vecX:0,isApplyG:true,frameCallbacks:0});
 const projected={...walk,frame:50,pose:"jump",vecY:s.vecY,gravity:s.gravity,inAir:s.inAir,platformContact:s.platformContact};
 const move={...seed,actor:projected,jumpState:jump,evidence:{...seed.evidence,tick,animation:true,frame:50,childFrame:3,phase:"fall",pose:"jump",inAir:s.inAir,vecX:0,vecY:s.vecY,event:"air-j-end"}};
 return {...actor,...projected,move,active:"move",actionLabel:"落",actionState:0,grounded:!s.inAir,cachedBodyFrame:50,xzAirJ:null,xzAirJSpent:true,childFrame:0};
}
const rect=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzAirJ(pack,s,actor,target,body,{animation}={}){
 if(!animation||!isOriginalSasukeXzAirJ(pack)||!isStockSasukeXzAirJ(s)||!s.bodyWarm||
   actor.id!=="sasuke_xz"||actor.cachedBodyFrame!==s.frame||target.id!=="ichigo"||!target.alive||
   target.canBeHit===false||target.isAllowBeHit===false||(target.hitGap??0)!==0||!body)return null;
 const marker=pack.attackArea(s.frame,actor.x,actor.y,actor.facing),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO,rect:r}):null;
}
