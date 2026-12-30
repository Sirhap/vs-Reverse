import {enterNeixuGroundProjectile,stepNeixuGroundProjectile,hasNeixuGroundProjectileGrant} from "./stock-ichigo-neixu-ground-projectiles.mjs";
import {enterNeixuDownU,stepNeixuDownU} from "./stock-ichigo-neixu-down-u.mjs";
import {enterNeixuDirection,stepNeixuDirection,hasNeixuDirectionGrant} from "./stock-ichigo-neixu-direction-j.mjs";
import {pollZeroWanKai,stepZeroWanKai,isZeroWanKaiClock} from "./stock-ichigo-zero-wankai.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
import {enterGrantedNeixuFirstJ,enterIchigoNeixuFirstJ,stepIchigoNeixuFirstJ,readIchigoNeixuFirstJHitVO,readIchigoNeixuChainHitVO} from "./stock-ichigo-neixu-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze;
export function createZeroNeixuIdle(a){
 const move=createJumpPreviewState(createStockWalk("ichigo_neixu",a));
 return {...a,...move.actor,id:"ichigo_zero",actorSymbol:729,outerFrame:3,move,active:"move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,cachedBodyFrame:1,idleFrame:1,zeroNeixuJ:null,canBeHit:true,isAllowBeHit:true};
}
function advance(entry,a,s,animation,worldRan){
 const n=stepZeroWanKai(entry.zeroWanKai,s,{animation,worldRan}),actor={...a,...n,qi:a.zeroWanKai?a.qi:s.qi,active:"zero-wankai",candidateJ:null,zeroWanKai:n,cachedBodyFrame:null};
 return n.pose==="idle"?{...createZeroNeixuIdle(actor),zeroWanKai:null}:actor;
}
export function pollNeixuGrantedSlash(e,a,input,c,x){
 if(c.actionEnabled===false||!input.attack)return null;
 const direction=a.active==="neixu-direction-j"&&a.neixuDirectionJ?.frame===a.frame&&hasNeixuDirectionGrant(e.neixuDirectionJ,a.neixuDirectionJ,"砍1");
 const checker=a.active==="neixu-ground-projectile"&&a.neixuGroundProjectile?.frame===a.frame&&hasNeixuGroundProjectileGrant(e.neixuGroundProjectiles,a.neixuGroundProjectile,"砍1");
 const landing=a.active==="move"&&hasJumpLandingAttack(a.move)&&a.move.jumpState.fighter==="ichigo_neixu"&&a.frame===a.move.jumpState.frame&&a.frame>=68&&a.frame<73;
 const n=enterGrantedNeixuFirstJ({...a,x},input,direction||checker||landing);
 if(!n)return null;
 const transformed=a.id==="ichigo_zero";
 return {...a,...n,id:a.id,neixuDirectionJ:null,neixuGroundProjectile:null,active:transformed?"zero-neixu-j":"candidate-j",candidateJ:transformed?null:n,zeroNeixuJ:transformed?n:null,cachedBodyFrame:n.frame};
}
function stepNeixu(entry,a,b,input,c){
 const e=entry.zeroNeixu,camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5}),moved=advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5});
 if(a.active==="candidate-hurt"){
  const age=a.hurtAge+Number(c.animation);if(age>a.hurtHold)return createZeroNeixuIdle(moved);
  const frame=1038+Math.min(7,age);return {...moved,hurtAge:age,frame,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,hitGap:Math.max(0,4-age),canBeHit:age>=4,isAllowBeHit:age>=4,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
 }
 const granted=pollNeixuGrantedSlash(e,a,input,c,moved.x);if(granted)return granted;
 const groundPrior=a.neixuGroundProjectile,groundSource=groundPrior??enterNeixuGroundProjectile(e.neixuGroundProjectiles,a.active==="zero-neixu-j"?{...a,active:"candidate-j",candidateJ:a.zeroNeixuJ}:a,input,{entry:e,enabled:c.actionEnabled!==false,x:moved.x});
 if(groundSource){const n=groundPrior?stepNeixuGroundProjectile(e.neixuGroundProjectiles,groundSource,input,{animation:c.animation,x:fixed.x,targetBody:c.neixuTargetBody,enabled:c.actionEnabled!==false}):groundSource,state={...a,...n,zeroNeixuJ:null,neixuDownU:null,neixuDirectionJ:null,qi:Math.min(300,a.qi+n.qiDelta)};
  return n.pose==="idle"?createZeroNeixuIdle({...state,neixuGroundProjectile:null}):{...state,active:"neixu-ground-projectile",neixuGroundProjectile:n,cachedBodyFrame:c.animation||n.frame!==groundPrior?.frame?n.frame:a.cachedBodyFrame};
 }
 const downPrior=a.neixuDownU,downSource=downPrior??enterNeixuDownU(e.neixuDownU,a.active==="zero-neixu-j"?{...a,active:"candidate-j",candidateJ:a.zeroNeixuJ}:a,input,{entry:e,enabled:c.actionEnabled!==false,x:moved.x});
 if(downSource){const n=downPrior?stepNeixuDownU(e.neixuDownU,downSource,{animation:c.animation,x:fixed.x}):downSource,state={...a,...n,zeroNeixuJ:null,neixuDirectionJ:null,qi:Math.min(300,a.qi+n.qiDelta)};
  return n.pose==="idle"?createZeroNeixuIdle({...state,neixuDownU:null}):{...state,active:"neixu-down-u",neixuDownU:n,cachedBodyFrame:c.animation||n.frame!==downPrior?.frame?n.frame:a.cachedBodyFrame};
 }
 const directionPrior=a.neixuDirectionJ,src=directionPrior??enterNeixuDirection(e.neixuDirectionJ,a.active==="zero-neixu-j"?{...a,active:"candidate-j",candidateJ:a.zeroNeixuJ}:a,input,{enabled:c.actionEnabled!==false,x:moved.x});
 if(src){const n=directionPrior?stepNeixuDirection(e.neixuDirectionJ,src,input,{animation:c.animation,x:fixed.x,enabled:c.actionEnabled!==false}):src,state={...a,...n,zeroNeixuJ:null,qi:Math.min(300,a.qi+n.qiDelta)};
  return n.pose==="idle"?createZeroNeixuIdle({...state,neixuDirectionJ:null}):{...state,active:"neixu-direction-j",neixuDirectionJ:n,cachedBodyFrame:c.animation||n.frame!==directionPrior?.frame?n.frame:a.cachedBodyFrame};
 }
 const old=a.zeroNeixuJ,start=old??(a.active==="move"&&!a.move?.jumpState?enterIchigoNeixuFirstJ({...a,id:"ichigo_neixu",x:moved.x},input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,fromWalk:a.pose==="walk"}):null);
 if(start){
  const n=stepIchigoNeixuFirstJ(start,{animation:c.animation,constrainedX:old?fixed.x:start.x,input,chainPack:e.neixuChain});
  if(n.pose==="idle")return createZeroNeixuIdle({...a,...n,id:"ichigo_zero"});
  return {...a,...n,id:"ichigo_zero",active:"zero-neixu-j",zeroNeixuJ:n,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
 }
 if(a.active!=="move")return a;
 const prior={...a.move,actor:{...a.move.actor,x:a.x,y:a.y},jumpState:a.move.jumpState?{...a.move.jumpState,x:a.x,y:a.y}:null};
 const next=stepJumpPreview(prior,{left:input.left,right:input.right,jump:input.jump&&!input.attack,down:input.down},{world:c.tick,animation:c.animation,targetX:b.x,stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false,jumpEnabled:true,airJumpEnabled:true});
 return {...a,...next.actor,...(a.move?.jumpState&&!next.jumpState&&next.actor.pose==="idle"?{actionState:0,actionLabel:"站立"}:{}),id:"ichigo_zero",actorSymbol:729,outerFrame:3,move:next,grounded:!next.actor.inAir,active:"move",cachedBodyFrame:c.animation?next.actor.frame:a.cachedBodyFrame,idleFrame:c.animation&&next.actor.pose==="idle"?(a.idleFrame??1)%12+1:a.idleFrame};
}
export function stepTrainingZeroWanKai(entry,a,b,input,c){
 if(c.mode!==40||a.slot!=="p2"||!entry.zeroWanKai||!entry.zeroNeixu)return null;
 if(a.zeroWanKai)return advance(entry,a,a.zeroWanKai,c.animation,true);
 if(a.actorSymbol===729)return stepNeixu(entry,a,b,input,c);
 const r=pollZeroWanKai(entry.zeroWanKai,{...a,actorSymbol:a.actorSymbol??270},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5});
 if(r?.state)return advance(entry,a,r.state,c.animation,true);
 if(r?.consumed&&a.active==="move")return {...a,vecX:0};
 return null;
}
export function advanceTrainingZeroWanKai(entry,battle,animation){
 const a=battle.p2,s=a.zeroWanKai;if(!s?.casterOnly||!isZeroWanKaiClock(entry?.zeroWanKai,s))return null;
 const cam=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
 return {...battle,camera:stepStockSingleFocus(cam,a),p2:advance(entry,a,s,animation,false),outerTick:battle.outerTick+1,animation:false,contacts:F([])};
}
export function sampleZeroNeixuJ(entry,a,b){
 const chain=a.actionLabel!=="砍1",p=chain?entry.neixuChain:entry.firstJ,hitVO=chain?readIchigoNeixuChainHitVO(p,a.zeroNeixuJ):readIchigoNeixuFirstJHitVO(p,a.zeroNeixuJ);if(!hitVO||a.cachedBodyFrame!==a.frame||!b)return null;
 const r=p.attackArea(a.frame,a.x,a.y,a.facing);if(!r)return null;
 const box=o=>({left:o.x,top:o.y,right:o.x+o.width,bottom:o.y+o.height}),rect=stockSecondJIntersection(box(r),box(b));return rect?F({hitVO,rect}):null;
}
