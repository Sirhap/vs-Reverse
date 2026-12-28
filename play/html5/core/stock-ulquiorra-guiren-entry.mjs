// #814 is not an independently selectable fighter; the temporary movement
// identity is internal only. The public fighter/team owner remains ulquiorra.
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "./jump-preview-state.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {isOriginalUlquiorraWanKai} from "./original-stock-ulquiorra.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owner=new WeakMap(),hit=F({id:"k1",power:30,hitType:1,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
export function createUlquiorraGuirenIdle(a){
 const move=createJumpPreviewState(createStockWalk("ulquiorra_guiren",a));
 return {...a,...move.actor,id:"ulquiorra",actorSymbol:814,outerFrame:3,move,active:"move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,cachedBodyFrame:1,idleFrame:1,guirenJ:null,justDefenseFrames:6,canBeHit:true,isAllowBeHit:true};
}
export const ownsUlquiorraGuirenJ=(p,s)=>isOriginalUlquiorraWanKai(p,"guiren-j1")&&owner.get(s)===p;
export function stepUlquiorraGuirenEntry(e,a,b,i,c){
 if(a.id!=="ulquiorra"||a.actorSymbol!==814||a.slot!=="p2"||!isOriginalUlquiorraWanKai(e.movement,"guiren-motion")||!isOriginalUlquiorraWanKai(e.j1,"guiren-j1"))return null;
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
 const moved=advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5});
 if(a.active==="candidate-hurt"){
  const age=a.hurtAge+Number(c.animation);if(age>a.hurtHold)return createUlquiorraGuirenIdle(moved);
  const frame=897+Math.min(7,age);return {...moved,hurtAge:age,frame,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,hitGap:Math.max(0,4-age),canBeHit:age>=4,isAllowBeHit:age>=4,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
 }
 const s=ownsUlquiorraGuirenJ(e.j1,a.guirenJ)?a.guirenJ:null;
 if(s||a.grounded&&a.active==="move"&&i.attack&&!i.jump&&!i.up&&!i.down&&!i.skill&&!i.super&&c.actionEnabled!==false){
  const frame=(s?.frame??121)+Number(c.animation);
  if(frame>=135)return createUlquiorraGuirenIdle(moved);
  const n=F({frame,x:moved.x,y:moved.y,facing:a.facing,vecX:frame===123&&c.animation?21*a.facing:s?Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-2.1):0,actionState:frame>=131?40:10,soundFrame:frame===123&&c.animation?123:null});
  owner.set(n,e.j1);return {...moved,...n,active:"guiren-j1",guirenJ:n,pose:"attack",actionLabel:"砍1",cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
 }
 if(a.active!=="move")return a; // never borrow F2 attack/hurt for the new form.
 const prior={...a.move,actor:{...a.move.actor,x:a.x,y:a.y},jumpState:a.move.jumpState?{...a.move.jumpState,x:a.x,y:a.y}:null};
 const next=stepJumpPreview(prior,{left:i.left,right:i.right,jump:i.jump&&!i.attack,down:i.down},{world:c.tick,animation:c.animation,targetX:b.x,stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false,jumpEnabled:true,airJumpEnabled:true});
 return {...a,...next.actor,id:"ulquiorra",actorSymbol:814,outerFrame:3,move:next,grounded:!next.actor.inAir,active:"move",cachedBodyFrame:c.animation?next.actor.frame:a.cachedBodyFrame,idleFrame:c.animation&&next.actor.pose==="idle"?(a.idleFrame??1)%16+1:a.idleFrame};
}
export function sampleUlquiorraGuirenJ(p,a,b){
 if(!ownsUlquiorraGuirenJ(p,a.guirenJ)||a.cachedBodyFrame!==a.frame||!b)return null;
 const r=p.attackArea(a.frame,a.x,a.y,a.facing);if(!r)return null;
 const box=o=>({left:o.x,top:o.y,right:o.x+o.width,bottom:o.y+o.height}),rect=stockSecondJIntersection(box(r),box(b));return rect?{hitVO:hit,rect}:null;
}
