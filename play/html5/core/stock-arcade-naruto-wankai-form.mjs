// The motion profile is outer F3 of naruto.swf. Its roster key is used only
// inside the shared movement sampler; the actor and mission stay Naruto.
import {enterNarutoYwFirstJ,stepNarutoYwFirstJ,readNarutoYwFirstJHitVO} from "./stock-naruto-yw-first-j.mjs";
import {isOriginalNarutoYwMotion,isOriginalNarutoYwFirstJ,isOriginalNarutoYwReactions} from "./original-stock-naruto-yw.mjs";
import {createJumpPreviewState,stepJumpPreview} from "./jump-preview-state.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
export function enterTransformedNaruto(a,s,motion,firstJ,hurt){
 if(s.phase!=="idle"||s.outer!==3||s.actorSymbol!==1302||!isOriginalNarutoYwMotion(motion)||!isOriginalNarutoYwFirstJ(firstJ)||!isOriginalNarutoYwReactions(hurt))return null;
 return {...a,...s,active:"naruto-yw-move",pose:"idle",actionLabel:"站立",cachedBodyFrame:1,canBeHit:true,grounded:true,vecX:0,vecY:0,
  bishaState:null,formHandoff:s,formMotion:motion,formJMedia:firstJ,formReactions:hurt,formWalk:createStockWalk("naruto_yw",a),formChild:0};
}
// GameState.resetFight calls currentFighter.idle() at the new spawn. Keep its
// actual outer movie; neither stale pre-transform HP nor the former X/Y carry.
export function restoreTransformedNarutoRound(fresh,old){
 const {formHandoff:s,formMotion,formJMedia,formReactions,wankaiPack}=old;
 if(s?.phase!=="idle"||s.outer!==3||s.actorSymbol!==1302||!isOriginalNarutoYwMotion(formMotion)||!isOriginalNarutoYwFirstJ(formJMedia)||!isOriginalNarutoYwReactions(formReactions))return null;
 return {...fresh,outer:3,actorSymbol:1302,active:"naruto-yw-move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,formHandoff:s,wankaiPack,
  formMotion,formJMedia,formReactions,formWalk:createStockWalk("naruto_yw",fresh),formChild:0,speed:s.speed,heavy:s.heavy,jumpPower:s.jumpPower,
  grounded:true,isAllowBeHit:true,canBeHit:true,cachedBodyFrame:1,fzqi:old.fzqi};
}
export function advanceTransformedNaruto(a,b,input,c){
 if(!isOriginalNarutoYwMotion(a.formMotion)||!a.formWalk||!["naruto-yw-move","naruto-yw-j","naruto-yw-jump"].includes(a.active))return null;
 if(a.justFormHurtResume&&c.animation)a={...a,justFormHurtResume:false,canBeHit:true,isAllowBeHit:true};
 const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 const held=c.actionEnabled===false?{}:input;
 let j=a.formJ;
 if(!j&&held.attack)j=enterNarutoYwFirstJ({...advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5}),id:"naruto_yw"},held,{alive:a.alive,grounded:a.grounded,fromWalk:a.pose==="walk"});
 if(j){
  const next=stepNarutoYwFirstJ(j,{animation:c.animation,constrainedX:a.formJ?fixed.x:j.x,input:held});
  if(next.pose==="handoff")return null; // F138 grant is 砍2, not another 砍1.
  const idle=next.pose==="idle",z=c.animation?stepStockGuardEnergyAnimation(fixed):fixed;
  return {...z,...next,id:a.id,active:idle?"naruto-yw-move":"naruto-yw-j",formWalk:idle?createStockWalk("naruto_yw",next):a.formWalk,
   formJ:idle?null:next,formChild:0,footstepFrame:null,formCue:next.soundFrame??null,cachedBodyFrame:c.animation?next.frame:a.cachedBodyFrame,
   fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
 }
 if(["attack","skill","super","assist","dash","down"].some(k=>held[k]))return null;
 const old=a.move?.actor===a.formWalk?a.move:createJumpPreviewState({...a.formWalk,x:a.x,y:a.y});
 const prior={...old,actor:{...old.actor,x:a.x,y:a.y},jumpState:old.jumpState?{...old.jumpState,x:a.x,y:a.y}:null};
 const motion=stepJumpPreview(prior,held,{world:c.tick,animation:c.animation,enabled:c.actionEnabled!==false,targetX:b.x,
  stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,jumpEnabled:true,airJumpEnabled:true});
 const w=motion.actor,jump=motion.jumpState,active=jump?"naruto-yw-jump":"naruto-yw-move",age=motion.evidence.childFrame;
 return {...(c.animation?stepStockGuardEnergyAnimation(a):a),...w,id:a.id,active,move:motion,formCue:null,formWalk:w,formChild:jump?Math.max(0,age-1):w.pose==="idle"?(a.pose==="idle"?(a.formChild+Number(c.animation))%18:0):0,
  actionLabel:jump?(jump.phase==="landing"?"落地":jump.phase==="fall"?"落":"跳"):w.pose==="idle"?"站立":"走",actionState:motion.evidence.action??0,grounded:!w.inAir,cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function readTransformedNarutoJ(a){
 if(a.active!=="naruto-yw-j"||a.cachedBodyFrame!==a.frame||a.formJ?.frame!==a.frame)return null;
 const vo=readNarutoYwFirstJHitVO(a.formJMedia,a.formJ),r=vo&&a.formJMedia.attackArea(a.frame,a.x,a.y,a.facing);
 return r?Object.freeze({frame:a.frame,hitVO:vo,rect:Object.freeze({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height})}):null;
}
