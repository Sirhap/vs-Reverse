import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
// Signed #737 upper super and its separately owned #518. The child keeps its
// original local Y plus FighterMC.y, not target Y, and never follows target X.
import {isOriginalNarutoUpBisha} from "./original-naruto-up-bisha.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,states=new WeakMap(),children=new WeakMap(),lines=new WeakMap(),emitted=new WeakSet();
export const canEnterNarutoUpperBisha=(a,k,enabled)=>!!(enabled&&a.alive&&a.grounded&&!a.inAir&&a.qi>=100&&a.qi<=300&&k.super&&k.up&&!["down","skill","attack","dash","assist","jump"].some(n=>k[n])&&
 (a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-j-chain"&&a.frame>=204&&a.frame<212&&a.actionLabel==="砍4"));
export function stepNarutoUpperBisha(p,m,a,prev,{input={},enabled=true,animation=false,camera,stage,speedPlus=.5}={}){
 if(!isOriginalNarutoUpBisha(p)||!isArcadeNarutoPlayer(a,m)||!stage||!camera||!Number.isFinite(speedPlus)||speedPlus<=0||
  (prev?states.get(prev)!==p||prev.frame===1:!canEnterNarutoUpperBisha(a,input,enabled)))return null;
 let x=a.x,y=a.y,isTouchBottom=a.isTouchBottom,isTouchSide=a.isTouchSide,frame=prev?.frame??717,casterOnly=prev?.casterOnly??false,cueFrame=null;
 if(!casterOnly){const v=resolveStagePosition(a,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
  x=v.x+(v.vecX+(v.vec2X??0))*speedPlus;y=v.y;isTouchBottom=v.isTouchBottom;isTouchSide=v.isTouchSide;}
 if(animation){frame++;if(frame===719)casterOnly=true;if(frame===788)casterOnly=false;if(frame===719||frame===788||frame===791)cueFrame=frame;if(frame===826)frame=1;}
 const s=f({x,y,isTouchBottom,isTouchSide,frame,actionState:frame===1?0:12,actionLabel:frame===1?"站立":"上必杀",vecX:0,dampingX:0,vec2X:a.vec2X??0,damping2X:a.damping2X??0,
  qi:prev?a.qi:a.qi-100,casterOnly,cueFrame,body:p.frame(737,frame)?.body??null,hit:null});
 states.set(s,p);return s;
}
export const isNarutoUpperClone=(p,a)=>isOriginalNarutoUpBisha(p)&&children.get(a)===p;
export const sameNarutoUpperClone=(a,b)=>lines.has(a)&&lines.get(a)===lines.get(b);
function own(p,a,prior=null){const v=f(a);children.set(v,p);lines.set(v,prior?lines.get(prior):v);return v;}
export function spawnNarutoUpperClone(p,a,m,target,entry){
 if(!isArcadeNarutoPlayer(a,m)||a.active!=="naruto-upper-bisha"||states.get(a.bishaState)!==p||a.bishaState.cueFrame!==791||emitted.has(a.bishaState)||!ownsBleachArcadeTarget(target,{mission:m,entry}))return null;
 const local=p.frame(737,791)?.spawn;if(local?.symbol!==518)return null;
 emitted.add(a.bishaState);return own(p,{symbol:518,frame:1,x:target.x,y:a.y+local.initY,facing:a.facing,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:true,isFighter:false,allowCrossMapXY:false,allowCrossMapBottom:false,isAttacking:true,cue:null});
}
export function stepNarutoUpperClone(p,a,{animation=false,stage,speedPlus=.5}={}){
 if(!isNarutoUpperClone(p,a)||!stage)return null;const v=stepStockJumpPhysics(a,{stage,speedPlus}),n=a.frame+Number(animation);if(n===72)return null;
 return own(p,{...v,frame:n,isAttacking:n<51,cue:animation&&p.sounds(518,n).length?n:null},a);
}
export function sampleNarutoUpperClone(p,a,body){if(!isNarutoUpperClone(p,a)||!a.isAttacking||!body)return null;
 const h=p.frame(518,a.frame)?.hit,contact=h&&stockSecondJIntersection(stockSecondJWorldRect(h.rect,a),body);return contact?f({hitVO:h.vo,contact}):null;
}
