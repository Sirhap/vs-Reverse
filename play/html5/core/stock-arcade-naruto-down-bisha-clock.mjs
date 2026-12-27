// First-form S+I causal clock, including detached #581. No assumed target
// contact or fake receipt; a body hit and a child hit have distinct sources.
import {isOriginalNarutoDownBisha} from "./original-naruto-down-bisha.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {advanceNarutoLivingFly,STOCK_NARUTO_GROUND_U_FLY as F} from "./stock-naruto-ground-u-fly.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const states=new WeakMap(),children=new WeakMap(),spent=new WeakSet(),selfSpent=new WeakSet(),castOwners=new WeakSet(),advanced=new WeakSet(),f=Object.freeze;
function seal(context,s){const n=f(s);states.set(n,context);return n;}
function ownChild(context,s){const n=f(s);children.set(n,context);return n;}
export function hasNarutoDownBishaGrant(a){
 return a.active==="move"&&a.actionState===0&&a.pose==="idle"||
 a.active==="naruto-j-chain"&&a.actionLabel==="砍3"&&a.actionState===10&&a.frame>=178&&a.frame<=184&&a.actionGrants?.bishaSuper==="超必杀"&&a.actionGrants.bishaSuperQi===300||
 a.active==="guard"&&a.pose==="guard"&&a.actionState===20&&a.isDefensing&&a.defenseActive&&!a.defenseHiting;
}
export function beginNarutoDownBishaCast({pack,mission,resources,receipts,actor,target,input,actionEnabled}={}){
 const entry=resources?.p2?.stageTwo,stage=resources?.map?.stage;
 if(!isOriginalNarutoDownBisha(pack)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!isStockArcadeBleachFirstStage(mission)||
  !isArcadeNarutoPlayer(actor,mission)||castOwners.has(actor)||!ownsBleachArcadeTarget(target,{mission,entry})||actionEnabled!==true||!input?.super||!input.down||["up","attack","skill","jump","dash","assist"].some(n=>input[n])||
  !actor.alive||actor.inAir||!actor.grounded||actor.isTouchSide||actor.qi!==pack.contact.qi||
  !hasNarutoDownBishaGrant(actor))return null;
 castOwners.add(actor);const ctx={pack,mission,entry,stage,owner:actor};
 return seal(ctx,{frame:841,phase:"cast",actionState:13,qi:0,hp:actor.hp,x:actor.x,y:actor.y,facing:actor.facing,vecX:0,vecY:0,vec2X:actor.vec2X??0,vec2Y:actor.vec2Y??0,
  dampingX:0,dampingY:0,damping2X:actor.damping2X??0,damping2Y:actor.damping2Y??0,gravity:actor.gravity??4,isApplyG:true,isFighter:true,allowCrossMapXY:false,allowCrossMapBottom:false,
  isTouchSide:false,isTouchBottom:actor.isTouchBottom,inAir:false,platformContact:actor.platformContact??null,casterOnly:false,floorArmed:false,sawAir:false,nestedAge:0,cue:null});
}
export function stepNarutoDownBishaCast(s,target,{animation=false,camera,speedPlus=.5}={}){
 const ctx=states.get(s);
 if(!ctx||advanced.has(s)||s.phase!=="cast"||s.frame<918&&!ownsBleachArcadeTarget(target,{mission:ctx.mission,entry:ctx.entry})||!camera||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 advanced.add(s);const a=s.casterOnly?{...s}:stepStockJumpPhysics(s,{stage:ctx.stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},speedPlus});
 a.cue=null;if(a.floorArmed&&a.inAir)a.sawAir=true;
 if(a.floorArmed&&a.sawAir&&!a.inAir){
  // FighterMcCtrler.touchFloor → doAction(超必杀1) resets both primary velocities.
  Object.assign(a,{frame:989,vecX:0,vecY:0,floorArmed:false,cue:989});
 }else if(animation){
  a.frame++;if(a.frame===975)a.frame=963;
  switch(a.frame){
   case 843:a.casterOnly=true;break;
   case 911:a.casterOnly=false;break;
   case 918:a.x=target.x;break;
   case 963:a.vecX=0;a.vecY=8;a.y-=150;a.floorArmed=true;break;
   case 1008:a.phase="self-fly";a.actionState=22;a.vecX=-15*a.facing;a.vecY=-5;a.dampingX=0;a.dampingY=.5;break;
  }
  if([843,867,907,911,912,918,963,991,1008].includes(a.frame))a.cue=a.frame;
 }
 if(a.frame>=963&&a.frame<=992)a.nestedAge=s.frame>=963&&s.frame<=992?s.nestedAge+Number(animation):1;
 else if(a.frame>=993)a.nestedAge=s.frame>=993?s.nestedAge+Number(animation):1;
 else a.nestedAge=0;
 return seal(ctx,a);
}
export function spawnNarutoDownBishaChild(s){
 const ctx=states.get(s);if(!ctx||s.cue!==991||spent.has(s))return null;spent.add(s);
 // Unlike #518, neither moveToTarget axis is set. FighterMC's own -0.65 X
 // and -23.9 Y translation is added directly; only the authored local X mirrors.
 return ownChild(ctx,{symbol:581,frame:1,x:s.x-125.65*s.facing-.65,y:s.y-150.85-23.9,facing:s.facing,frameCached:false,isAttacking:false,isApplyG:false});
}
export const sameNarutoDownBishaCast=(a,b)=>states.has(a)&&states.get(a)===(states.get(b)??children.get(b));
export const sameNarutoDownBishaChild=(a,b)=>children.has(a)&&children.get(a)===children.get(b);
export const isNarutoDownBishaChild=(p,c)=>children.get(c)?.pack===p&&isOriginalNarutoDownBisha(p);
export function stepNarutoDownBishaChild(p,{animation=false}={}){
 const ctx=children.get(p);if(!ctx||advanced.has(p))return null;advanced.add(p);
 const frame=p.frame+Number(animation);return frame>=ctx.pack.contact.autoRemove?null:ownChild(ctx,{...p,frame,frameCached:p.frameCached||animation});
}
export function readNarutoDownBishaCasterBody(s){const ctx=states.get(s);return ctx?.pack.contact.body(s.frame)??null;}
export function sampleNarutoDownBishaBody(s,body){const ctx=states.get(s);return ctx&&s.phase==="cast"?ctx.pack.contact.contact(737,s.frame,s,body):null;}
export function sampleNarutoDownBishaChild(p,body){const ctx=children.get(p);return ctx&&p.frameCached?ctx.pack.contact.contact(581,p.frame,p,body):null;}
const selfStates=new WeakMap();
function selfFrame(stage,a,events){const state=f(a);selfStates.set(state,stage);return f({state,receipt:f({events:f(events)})});}
export function beginNarutoDownBishaSelfFly(s){
 const ctx=states.get(s);if(!ctx||s.phase!=="self-fly"||s.cue!==1008||selfSpent.has(s))return null;selfSpent.add(s);
 // Original playHurtFly(-15*direct,-5,false): no preceding 被打, no loss
 // of HP, 4-frame received-hit immunity or victim voice.
 return selfFrame(ctx.stage,{...s,id:"naruto",fighterId:"naruto",actorSymbol:737,hpMax:ctx.owner.hpMax,alive:true,isAlive:true,grounded:!s.inAir,yMin:s.y,
  phase:"fly",pose:"hurt",frame:F.fly,childFrame:2,actionLabel:"击飞",hitGap:0,canBeHit:true,cachedBodyFrame:null,flyLeft:F.flyHold,frameCallbacks:0,downLeft:0,tick:0,justHurtResume:false},[]);
}

export function stepNarutoDownBishaSelfFly(s,options={}){
 const stage=selfStates.get(s);return stage?advanceNarutoLivingFly(s,options,stage,(a,e)=>selfFrame(stage,a,e)):null;
}
