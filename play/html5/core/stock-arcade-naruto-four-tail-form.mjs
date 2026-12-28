import {isOriginalNarutoFourTailJump} from "./original-naruto-four-tail-jump.mjs";
import {createJumpPreviewState,stepJumpPreview} from "./jump-preview-state.mjs";
import {isOriginalNarutoFourTailWinner} from "./original-naruto-four-tail-winner.mjs";
import {isOriginalNarutoFourTailJ4} from "./original-naruto-four-tail-j4.mjs";
import {isOriginalNarutoFourTailFirstJ} from "./original-naruto-four-tail-first-j.mjs";
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailMotion} from "./original-naruto-four-tail-motion.mjs";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
export function enterFourTailMovement(a,s,motion){
 if(!ownsNarutoFourTail(s,a.fourPack)||s.phase!=="idle"||s.outer!==4||s.actorSymbol!==1858||!isOriginalNarutoFourTailMotion(motion))return null;
 return {...a,...s,active:"naruto-sw-move",pose:"idle",actionLabel:"站立",cachedBodyFrame:1,canBeHit:true,grounded:true,inAir:false,vecX:0,vecY:0,
  bishaState:null,fourHandoff:s,fourMotion:motion,formWalk:createStockWalk("naruto_sw",s),formChild:0,move:null,formCut:0,formCue:null,justDefenseFrames:6};
}
export function restoreFourTailRound(fresh,old){
 const {fourHandoff:s,fourPack,fourMotion,fourWinner,formHandoff,wankaiPack}=old;
 if(!ownsNarutoFourTail(s,fourPack)||s.phase!=="idle"||s.actorSymbol!==1858||!isOriginalNarutoFourTailMotion(fourMotion)||!isOriginalNarutoFourTailWinner(fourWinner))return null;
 return {...fresh,outer:4,actorSymbol:1858,active:"naruto-sw-move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,fourHandoff:s,fourPack,fourMotion,fourWinner,formHandoff,wankaiPack,
  formWalk:createStockWalk("naruto_sw",fresh),formChild:0,formCut:0,speed:s.speed,heavy:s.heavy,jumpPower:s.jumpPower,grounded:true,isAllowBeHit:true,canBeHit:true,cachedBodyFrame:1,fzqi:old.fzqi};
}
export function stepFourTailMovement(a,b,keys,c){
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailMotion(a.fourMotion)||a.active!=="naruto-sw-move"||!a.grounded)return null;
 const enabled=c.actionEnabled!==false;if(enabled&&["attack","jump","down","dash","super","skill","assist","guard","catch"].some(k=>keys[k]))return null;
 const fixed=resolveStagePosition({...a.formWalk,x:a.x,y:a.y,isFighter:true,platformContact:a.platformContact},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}});
 const w=stepStockWalk(advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5}),{...keys,actionEnabled:enabled,animate:c.animation,targetX:b.x});
 return {...(c.animation?stepStockGuardEnergyAnimation(a):a),...w,id:a.id,active:"naruto-sw-move",formWalk:w,formChild:w.pose==="idle"?(a.pose==="idle"?(a.formChild+Number(c.animation))%18:0):0,
  actionLabel:w.pose==="idle"?"站立":"走",actionState:0,justDefenseFrames:Math.max(0,(a.justDefenseFrames??0)-1),cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}

// The source's #1858 jump profile uses the shared engine controller but
// its own root and child clocks. No #1302 movement pack is admitted.
export function canEnterFourTailJump(a,k,enabled){return enabled&&a.actorSymbol===1858&&a.active==="naruto-sw-move"&&a.grounded&&!a.inAir&&a.alive&&a.actionState===0&&k.jump&&!["attack","down","skill","super","dash","assist","guard","catch"].some(n=>k[n]);}
export function stepFourTailJump(a,b,k,c){
 const p=c.resources?.p1?.narutoFourJump,active=a.active==="naruto-sw-jump",enabled=c.actionEnabled!==false;
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailJump(p)||!a.formWalk||!(active?a.fourJump===p&&a.move?.jumpState?.fighter==="naruto_sw":canEnterFourTailJump(a,k,enabled)))return null;
 const input=enabled?k:{};
 if(["attack","skill","super","dash","assist","guard","catch"].some(n=>input[n]))return null;
 const old=a.move?.actor===a.formWalk?a.move:createJumpPreviewState({...a.formWalk,x:a.x,y:a.y});
 const prior={...old,actor:{...old.actor,x:a.x,y:a.y},jumpState:old.jumpState?{...old.jumpState,x:a.x,y:a.y}:null};
 const motion=stepJumpPreview(prior,input,{world:c.tick,animation:c.animation,enabled,targetX:b.x,stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,jumpEnabled:true,airJumpEnabled:true});
 const w=motion.actor,j=motion.jumpState,root=w.frame,gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 return {...(c.animation?stepStockGuardEnergyAnimation(a):a),...w,id:a.id,active:j?"naruto-sw-jump":"naruto-sw-move",move:motion,fourJump:p,formWalk:w,formChild:j?Math.max(0,motion.evidence.childFrame-1):w.pose==="idle"?0:a.formChild,fourAirSpent:j&&j.phase!=="landing"?a.fourAirSpent===true:false,
  actionLabel:j?root===48?"起跳":root===55?"跳":root===63?"跳中":j.phase==="landing"?"落地":root===69?"落":"跳":w.pose==="idle"?"站立":"走",actionState:motion.evidence.action??0,grounded:!w.inAir,
  hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,formCue:null,cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}

// The three source windows are distinct. Holding J may only consume the
// immediately following grant; other special cancels remain explicit boundaries.
const cuts={
 1:{start:130,end:144,move:132,raw:3,damping:.3,grant:136,sound:132},
 2:{start:149,end:167,move:152,raw:5,damping:.5,grant:161,release:164,sound:153},
 3:{start:169,end:192,move:173,raw:13,damping:1,grant:179,release:185,sound:171},
 4:{start:200,end:234,move:200,raw:5,damping:.5,grant:222,release:229,sound:201}
};
export function stepFourTailFirstJ(a,keys,c){
 const pack=c.resources?.p1?.narutoFourJ,j4=c.resources?.p1?.narutoFourJ4,enter=a.active==="naruto-sw-move",enabled=c.actionEnabled!==false;
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailFirstJ(pack)||!a.grounded||a.inAir||
    !(enter?enabled&&a.actionState===0&&keys.attack&&["idle","walk"].includes(a.pose):a.active==="naruto-sw-j"&&a.fourJ===pack))return null;
 const other=["up","down","jump","dash","skill","super","assist","guard","catch"];
 if(enter&&["left","right",...other].some(k=>keys[k]))return null;
 const old=cuts[a.formCut],granted=!enter&&old&&a.frame>=old.grant&&a.frame<(old.release??old.end);
 if(granted&&enabled&&(keys.super||keys.skill))return null;
 if(granted&&enabled&&a.formCut===4&&keys.dash)return null;
 const next=granted&&enabled&&a.formCut<4&&keys.attack&&!other.some(k=>keys[k]);
 const cut=enter?1:next?a.formCut+1:a.formCut,rule=cuts[cut];if(!rule||cut===4&&!isOriginalNarutoFourTailJ4(j4))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}});
 const x=fixed.x+a.vecX*(c.speedPlus??.5),frame=(enter||next?rule.start:a.frame)+Number(c.animation),idle=frame===rule.end;
 let vx=enter||next?0:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX),damping=enter||next?0:a.dampingX;
 if(c.animation&&frame===rule.move||cut===4&&next){vx=rule.raw*a.facing;damping=rule.damping;}
 return {...(c.animation?stepStockGuardEnergyAnimation(fixed):fixed),x,active:idle?"naruto-sw-move":"naruto-sw-j",frame:idle?1:frame,actionState:idle?0:rule.release&&frame>=rule.release?40:10,actionLabel:idle?"站立":"砍"+cut,pose:idle?"idle":"attack",
  vecX:idle?0:vx,dampingX:idle?0:damping,vecY:0,formWalk:idle?createStockWalk("naruto_sw",{...a,x}):a.formWalk,formChild:0,fourJ:pack,fourJ4:j4,fourSpawn:cut===4&&c.animation&&frame===208,formCut:idle?0:cut,formCue:c.animation&&frame===rule.sound?frame:null,
  footstepFrame:null,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
