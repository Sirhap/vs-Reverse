// #618 original 招3. All geometry is from the signed root pack; the engine owns
// displacement, gravity, secondary steel-hit velocity and fall/jump handoff.
import {isOriginalKenshinUpU} from "./original-stock-kenshin.mjs";
import {hasKenshinJ3UpUGrant} from "./stock-kenshin-first-j.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,clocks=new WeakMap();
const vo=F({id:"zh3",power:110,hitType:6,hitx:0,hity:-10,hurtTime:800,hurtType:0,isBreakDef:false});
export const isKenshinUpU=(pack,s)=>isOriginalKenshinUpU(pack)&&clocks.get(s)===pack;
export const ownsKenshinUpU=(entry,a)=>a?.id==="kenshin"&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===618)&&a.active==="kenshin-up-u"&&a.frame===a.kenshinUpU?.frame&&isKenshinUpU(entry?.kenshinUpU,a.kenshinUpU);
const seal=(pack,s)=>{clocks.set(s,pack);return F(s);};
const rect=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function stepKenshinUpU(entry,a,input,c){
 const pack=entry.kenshinUpU;
 if(!isOriginalKenshinUpU(pack)||c.mode!==40||a.id!=="kenshin"||a.slot!=="p2"||!a.alive||a.actorSymbol!=null&&a.actorSymbol!==618)return null;
 const active=ownsKenshinUpU(entry,a),j3=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&a.actionLabel==="砍3"&&hasKenshinJ3UpUGrant(a.candidateJ,entry.kenshinChain);
 const standing=a.active==="move"&&!a.move?.jumpState&&a.grounded&&a.vecY===0&&(a.pose==="idle"&&a.frame===1&&!a.vecX||a.pose==="walk"&&a.frame>=10&&a.frame<=20&&a.vecX===12*a.facing);
 if(!active&&(!standing&&!j3||c.actionEnabled===false||!input.skill||!input.up||input.down||input.super||input.attack&&!j3))return null;
 if(c.worldRan===false)return active?a:null;
 const p=stepStockJumpPhysics(createStockJump("kenshin",{...a,isApplyG:true,isFighter:true,isAlive:true}),c);
 const old=active?a.kenshinUpU:null,frame=(old?.frame??444)+Number(c.animation),motion=active?p:{...p,vecX:0,vecY:0,dampingX:0,dampingY:0};
 const n={...motion,frame,actionLabel:"招3",actionState:11,pose:"attack",fighter:"kenshin",actorSymbol:618,
  steelBody:frame>=446&&frame<452,shadow:frame>=447&&frame<466,bodyWarm:c.animation||old?.bodyWarm===true,
  source:old?.source??(j3?a.frame:a.frame===1?1:a.frame),qiDelta:c.animation&&frame===445?5:0,
  soundFrame:c.animation&&[448,449].includes(frame)?frame:null,dashCue:c.animation&&frame===447,shine:c.animation&&frame===452};
 if(c.animation&&frame===447)Object.assign(n,{vecX:12*a.facing,vecY:0});
 if(c.animation&&frame===452)Object.assign(n,{vecX:6*a.facing,vecY:-30,dampingX:.6,dampingY:1.2});
 const gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
 const actor={...a,...n,active:"kenshin-up-u",candidateJ:null,ichigoJSource:null,qi:Math.min(300,a.qi+n.qiDelta),
  grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,hitGap:gap,isApplyG:true,canBeHit:gap===0,isAllowBeHit:gap===0};
 if(frame===466){
  const end={...actor,kenshinUpU:null,steelBody:false,shadow:false};
  if(!n.inAir)return {...end,pose:"idle",frame:1,actionLabel:"站立",actionState:0,vecX:0,vecY:0,active:"idle"};
  const walk=createJumpPreviewState(createStockWalk("kenshin",end));
  const j=createStockJump("kenshin",{...n,phase:"action-end",controllerOnFloor:false,jumping:false,falling:false});
  const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:466,jumpTimes:2,event:"kenshin-up-u-fall"});
  return {...end,...move.actor,move,active:"move",pose:"jump",actionLabel:"落",actionState:0,grounded:false,cachedBodyFrame:null};
 }
 return {...actor,kenshinUpU:seal(pack,{frame,source:n.source,bodyWarm:n.bodyWarm,qiDelta:n.qiDelta,shadow:n.shadow,steelBody:n.steelBody,dashCue:n.dashCue,shine:n.shine,soundFrame:n.soundFrame})};
}
export function sampleKenshinUpU(entry,a,target){
 if(!ownsKenshinUpU(entry,a)||!a.kenshinUpU.bodyWarm||a.cachedBodyFrame!==a.frame||!target)return null;
 const marker=entry.kenshinUpU.attackArea(a.frame,a.x,a.y,a.facing),r=marker&&stockSecondJIntersection(rect(marker),rect(target));
 return r?{hitVO:vo,rect:r}:null;
}
