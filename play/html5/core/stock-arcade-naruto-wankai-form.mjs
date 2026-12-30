import {isOriginalNarutoOneTailChain} from "./original-naruto-j-chain.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
// The motion profile is outer F3 of naruto.swf. Its roster key is used only
// inside the shared movement sampler; the actor and mission stay Naruto.
import {takeNarutoYwJ2Grant,enterNarutoYwFirstJ,enterNarutoYwLandingFirstJ,stepNarutoYwFirstJ,readNarutoYwFirstJHitVO} from "./stock-naruto-yw-first-j.mjs";
import {isOriginalNarutoYwMotion,isOriginalNarutoYwFirstJ,isOriginalNarutoYwReactions} from "./original-stock-naruto-yw.mjs";
import {createJumpPreviewState,stepJumpPreview} from "./jump-preview-state.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
export function enterTransformedNaruto(a,s,motion,firstJ,hurt,chain){
 if(!isOriginalNarutoOneTailChain(chain)||s.phase!=="idle"||s.outer!==3||s.actorSymbol!==1302||!isOriginalNarutoYwMotion(motion)||!isOriginalNarutoYwFirstJ(firstJ)||!isOriginalNarutoYwReactions(hurt))return null;
 return {...a,...s,active:"naruto-yw-move",pose:"idle",actionLabel:"站立",cachedBodyFrame:1,canBeHit:true,grounded:true,vecX:0,vecY:0,
  bishaState:null,formHandoff:s,formMotion:motion,formJMedia:firstJ,formReactions:hurt,formChain:chain,formWalk:createStockWalk("naruto_yw",a),formChild:0};
}
// GameState.resetFight calls currentFighter.idle() at the new spawn. Keep its
// actual outer movie; neither stale pre-transform HP nor the former X/Y carry.
export function restoreTransformedNarutoRound(fresh,old){
 const {formHandoff:s,formMotion,formJMedia,formReactions,formChain,wankaiPack}=old;
 if(!isOriginalNarutoOneTailChain(formChain)||s?.phase!=="idle"||s.outer!==3||s.actorSymbol!==1302||!isOriginalNarutoYwMotion(formMotion)||!isOriginalNarutoYwFirstJ(formJMedia)||!isOriginalNarutoYwReactions(formReactions))return null;
 return {...fresh,outer:3,actorSymbol:1302,active:"naruto-yw-move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,formHandoff:s,wankaiPack,
  formMotion,formJMedia,formReactions,formChain,formWalk:createStockWalk("naruto_yw",fresh),formChild:0,speed:s.speed,heavy:s.heavy,jumpPower:s.jumpPower,
  grounded:true,isAllowBeHit:true,canBeHit:true,cachedBodyFrame:1,fzqi:old.fzqi};
}
export function advanceTransformedNaruto(a,b,input,c){
 if(!isOriginalNarutoYwMotion(a.formMotion)||!a.formWalk||!["naruto-yw-move","naruto-yw-j","naruto-yw-jump","naruto-yw-chain"].includes(a.active))return null;
 if(a.justFormHurtResume&&c.animation)a={...a,justFormHurtResume:false,canBeHit:true,isAllowBeHit:true};
 const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 let held=c.actionEnabled===false?{}:input;
 if(a.active==="naruto-yw-chain")return stepFormChain(fixed,a,held,c);
 let j=a.formJ;
 if(!j&&held.attack){const moved=advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5});
  j=a.active==="naruto-yw-jump"?enterNarutoYwLandingFirstJ(a,held,moved.x):enterNarutoYwFirstJ({...moved,id:"naruto_yw"},held,{alive:a.alive,grounded:a.grounded,fromWalk:a.pose==="walk"});
  // The landing clock continues while the delayed setAttack grant is absent.
  if(!j&&a.active==="naruto-yw-jump"&&a.move?.jumpState?.phase==="landing")held={...held,attack:false};
 }
 if(j){
  const next=stepNarutoYwFirstJ(j,{animation:c.animation,constrainedX:a.formJ?fixed.x:j.x,input:held});
  if(next.pose==="handoff")return takeNarutoYwJ2Grant(next)?stepFormChain({...fixed,x:next.x},a,held,c,2):null;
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
 return {...(c.animation?stepStockGuardEnergyAnimation(a):a),...w,id:a.id,active,move:motion,formCue:null,formWalk:w,oneAirSpent:jump&&jump.phase!=="landing"?a.oneAirSpent===true:false,formChild:jump?Math.max(0,age-1):w.pose==="idle"?(a.pose==="idle"?(a.formChild+Number(c.animation))%18:0):0,
  actionLabel:jump?(jump.phase==="landing"?"落地":jump.phase==="fall"?"落":"跳"):w.pose==="idle"?"站立":"走",actionState:motion.evidence.action??0,grounded:!w.inAir,cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
// The action switch uses the prior J1 velocity once before doAction clears it.
const cuts={
 2:{start:151,end:169,move:154,raw:5,damping:.5,grant:159,release:167,sound:155},
 3:{start:171,end:198,move:175,raw:13,damping:1,grant:181,release:191,sound:173},
 4:{start:200,end:220,move:202,raw:10,damping:.5,sound:206}
};
function stepFormChain(fixed,a,keys,c,entry=0){
 if(!isOriginalNarutoOneTailChain(a.formChain))return null;
 const prior=cuts[a.formCut],x=entry?fixed.x:fixed.x+a.vecX*(c.speedPlus??.5);
 if(!entry&&prior?.grant&&a.frame>=prior.grant&&a.frame<prior.release&&keys.attack&&!["up","down","jump","dash","skill","super","assist","guard","catch"].some(k=>keys[k]))entry=a.formCut+1;
 const cut=entry||a.formCut,rule=cuts[cut];if(!rule)return null;
 const frame=(entry?rule.start:a.frame)+Number(c.animation);
 let v=entry?0:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX),d=entry?0:a.dampingX;
 if(c.animation&&frame===rule.move){v=rule.raw*a.facing;d=rule.damping;}
 const idle=frame===rule.end,z=c.animation?stepStockGuardEnergyAnimation(fixed):fixed;
 return {...z,x,frame:idle?1:frame,active:idle?"naruto-yw-move":"naruto-yw-chain",pose:idle?"idle":"attack",actionLabel:idle?"站立":"砍"+cut,actionState:idle?0:rule.release&&frame>=rule.release?40:10,formJ:null,formCut:idle?0:cut,
  formWalk:idle?createStockWalk("naruto_yw",{...fixed,x}):a.formWalk,formChild:0,formCue:c.animation&&frame===rule.sound?frame:null,footstepFrame:null,
  vecX:idle?0:v,dampingX:idle?0:d,vecY:0,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function readTransformedNarutoJ(a){
 if(a.active==="naruto-yw-chain"&&a.cachedBodyFrame===a.frame&&isOriginalNarutoOneTailChain(a.formChain)){const h=a.formChain.frame(a.frame)?.hit;return h?Object.freeze({frame:a.frame,hitVO:h.vo,rect:stockSecondJWorldRect(h.rect,a)}):null;}
 if(a.active!=="naruto-yw-j"||a.cachedBodyFrame!==a.frame||a.formJ?.frame!==a.frame)return null;
 const vo=readNarutoYwFirstJHitVO(a.formJMedia,a.formJ),r=vo&&a.formJMedia.attackArea(a.frame,a.x,a.y,a.facing);
 return r?Object.freeze({frame:a.frame,hitVO:vo,rect:Object.freeze({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height})}):null;
}
