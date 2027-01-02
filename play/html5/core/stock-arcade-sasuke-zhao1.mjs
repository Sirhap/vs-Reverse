// Source #548 ordinary 招1 for signed Mode20 first-stage P2; shares the
// already verified training actor clock rather than reimplementing frames.
import {isOriginalSasukeGroundU} from "./original-stock-sasuke-ground-u.mjs";
import {enterSasukeGroundU,stepSasukeGroundU,readSasukeGroundUGeometry,readSasukeGroundUHit} from "./stock-sasuke-ground-u.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {beginNarutoZhao3Victim,ownsStockNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {isOriginalSasukeUpU} from "./original-stock-sasuke-up-u.mjs";
import {enterSasukeUpU,stepSasukeUpU,readSasukeUpUGeometry,readSasukeUpUHit} from "./stock-sasuke-up-u.mjs";
import {takeArcadeSasukeWalkSkill} from "./stock-arcade-candidate-ai.mjs";
import {stockHitWallRecoil} from "./stock-guard.mjs";
import {isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {readArcadeSasukeZhao3FirstLiftKind,ownsArcadeSasukeZhao3FirstLift,retireArcadeSasukeZhao3FirstLift} from "./stock-arcade-candidate-strike.mjs";
const f=Object.freeze,states=new WeakMap(),owners=new WeakMap(),payments=new WeakMap(),flyTokens=new WeakMap();
const seal=(p,raw,physical)=>{const a=f({...physical,...raw});states.set(a,{p,raw});return a;};
const view=cam=>({zoom:cam.zoom,autoZoomMin:1,screenRect:cam.targetRect??cam.screenRect});
const phys=(a,stage,camera,speedPlus=.5)=>stepStockJumpPhysics({...a,isApplyG:true,isFighter:true,isAlive:true,gravity:a.gravity??4,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0,dampingX:a.dampingX??0,dampingY:a.dampingY??0},{stage,camera:view(camera),speedPlus});
export function beginArcadeSasukeZhao1State(pack,a,k,{enabled=false,stage,camera,speedPlus=.5}={}){
 if(!isOriginalSasukeGroundU(pack)||!enabled||k?.action!=="zhao1"||a?.id!=="sasuke"||a.actorSymbol!==548||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!a.isTouchBottom||a.active!=="move"||a.actionState!==0||a.cachedBodyFrame!==a.frame||a.hitGap!==0||a.isAllowBeHit!==true||!stage||!camera)return null;
 const moved=phys(a,stage,camera,speedPlus),raw=enterSasukeGroundU(pack,{...a,x:moved.x,y:moved.y},{skill:true},{enabled,alive:true,grounded:true});
 return raw?seal(pack,raw,moved):null;
}
export function stepArcadeSasukeZhao1State(pack,s,{position=s,stage,camera,animation=false,worldRan=true,target,speedPlus=.5}={}){
 const o=states.get(s);if(o?.p!==pack||!stage||!camera)return null;
 if(!worldRan)return s;
 const moved=phys({...s,x:position.x,y:position.y,vec2X:position.vec2X??s.vec2X},stage,camera,speedPlus);
 const n=stepSasukeGroundU(pack,o.raw,{animation,physical:moved,target});
 return n?seal(pack,n,moved):null;
}
export function readArcadeSasukeZhao1StateHit(pack,s,body,{animation=false}={}){
 const o=states.get(s);return o?.p===pack&&animation?readSasukeGroundUHit(pack,o.raw,body):null;
}
const inside=({resources,receipts,mission,entry})=>resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sasuke"&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&isOriginalSasukeGroundU(entry.arcadeSasukeU)&&ownsStockBattleLoadingReceipts(resources,receipts);
export function ownsArcadeSasukeZhao1(a,mission){
 const o=owners.get(a?.sasukeU);return !!o&&o.mission===mission&&a.id==="sasuke"&&a.slot==="p2"&&a.actorSymbol===548&&a.active==="sasuke-zhao1"&&o.current(a.frame);
}
export function openArcadeSasukeZhao1({resources,receipts,mission,entry,attacker,command,enabled,camera}={}){
 if(!inside({resources,receipts,mission,entry}))return null;
 const p=entry.arcadeSasukeU,stage=resources.map.stage;
 let s=beginArcadeSasukeZhao1State(p,attacker,command,{enabled,stage,camera}),animation=false;
 if(!s)return null;
 const spent=new Set(),valid=()=>owners.has(lane)&&inside({resources,receipts,mission,entry});
 const lane=f({read:()=>s,step(position,t,target){if(!valid())return null;animation=t.animation;s=stepArcadeSasukeZhao1State(p,s,{position,stage,camera:t.camera,animation,target,speedPlus:t.speedPlus??.5});return s;},
  body(){return valid()?readSasukeGroundUGeometry(p,states.get(s)?.raw)?.body:null;},
  sample(a,v,body,t){if(!valid()||!animation||!ownsArcadeSasukeZhao1(a,mission)||a.sasukeU!==lane||a.cachedBodyFrame!==s.frame||!body||v?.slot!=="p1"||v.id!=="ichigo"||v.actorSymbol!==642||!v.alive||v.hitGap!==0||v.isAllowBeHit!==true||v.cachedBodyFrame!==v.frame)return null;
    const dx=a.x-s.x,dy=a.y-s.y,h=readArcadeSasukeZhao1StateHit(p,s,{left:body.x-dx,top:body.y-dy,right:body.x+body.width-dx,bottom:body.y+body.height-dy},{animation});
    if(!h||spent.has(h.hitVO.id))return null;
    const vo=h.hitVO,hit=f({kind:"hit",sourceAction:"sasuke-zhao1",id:vo.id,attacker:"p2",target:"p1",frame:s.frame,sourceFrame:s.frame,power:vo.power,hitVO:vo,hitType:vo.hitType,
      hpBefore:v.hp,hpAfter:v.hp-vo.power,pushX:vo.hitx*s.facing,hurtTime:vo.hurtTime,wall:v.isTouchSide===true,
      rect:f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}),hurtVelocity:f({x:vo.hitx*s.facing,y:vo.hity-(v.inAir?3:6)})});
    payments.set(hit,{mission,entry,v,claim:()=>{if(!valid()||spent.has(vo.id)||s.frame!==hit.frame)return false;spent.add(vo.id);return true;}});return hit;
  },retire(){owners.delete(lane);}});
 owners.set(lane,{mission,current:frame=>valid()&&s.frame===frame});return lane;
}
export function claimArcadeSasukeZhao1Hit(hit,mission,entry,victim){
 const t=payments.get(hit);if(!t||t.mission!==mission||t.entry!==entry||t.v!==victim||!t.claim())return false;payments.delete(hit);return true;
}
export function resumeArcadeSasukeZhao1Fall(a,t,{sourceFrame=389,event="ground-u-fall"}={}){
 const j=createStockJump(a.id,{x:a.x,y:a.y,facing:a.facing,inAir:true,controllerOnFloor:false,platformContact:a.platformContact});
 let r=resumeJumpAfterDash(createJumpPreviewState(createStockWalk(a.id,a)),j,t.outerTick,sourceFrame);
 const v={gravity:a.gravity,vecY:a.vecY,dampingY:a.dampingY};r={...r,actor:{...r.actor,...v},jumpState:{...r.jumpState,...v},evidence:{...r.evidence,vecY:a.vecY,vy:a.vecY*.5,event}};
 return {...a,...r.actor,active:"jump",sasukeU:null,...(sourceFrame===477?{sasukeZhao3:null}:{}),pose:"jump",child:r.evidence.childFrame,actionState:0,actionLabel:"落",cachedBodyFrame:null,grounded:false,jumpTrack:f({jumpState:r.jumpState,evidence:r.evidence,releaseRequired:r.releaseRequired})};
}
// Original Mode20 first-stage ordinary W+U. It shares the signed training
// source kernel; the signed neutral F1 or sampled warm walk entrance and live first
// contact are admitted here. A sampled second hit is an explicit boundary.
const zhao3Owners=new WeakMap(),zhao3Payments=new WeakMap();
// Recoil belongs to the actual victim wall flag, never the caster facing
// or the fact that the cast previously hit. Retain the original witnessed
// left-wall route and separately witnessed walking-origin open routes.
function zhao3TerminalSurface(owner,v,vo,stage,fromWalk,fromOpposingWalk,firstKind,source){
 const recoil=stockHitWallRecoil(owner,v,vo);
 if(firstKind==="rightwall-idle")
   return owner.facing===1&&v.facing===1&&owner.isTouchSide===false&&v.isTouchSide===true&&v.x>owner.x&&
     v.x>=stage.right-10&&v.x<=stage.right-5&&recoil?.x===-14?{wall:true,recoil}:null;
 if(firstKind==="rightwall-walk")
   return owner.facing===1&&v.facing===1&&owner.isTouchSide===true&&v.isTouchSide===true&&v.x<owner.x&&
     source?.isTouchSide===true&&owner.x===source.x&&owner.vecX===source.vecX&&owner.vecY===source.vecY&&
     owner.dampingX===source.dampingX&&owner.vec2X===0&&source.vec2X===0&&
     // The source integrates the old main velocity before applying .4 damping.
     source.x===stage.right-10+(source.vecX+source.dampingX)*.5&&
     v.x>=stage.right-10&&v.x<=stage.right-5&&recoil?.x===-14?{wall:true,recoil}:null;
 if(firstKind!=="open")return null;
 if(owner.facing===-1&&v.facing===1&&v.isTouchSide===true&&owner.x>v.x&&Math.abs(v.x-(stage.left+10))<=5&&recoil?.x===14)
   return {wall:true,recoil};
 const openRight=owner.facing===1&&v.facing===-1&&v.x>owner.x;
 const openLeftRear=owner.facing===-1&&v.facing===-1&&v.x<owner.x;
 const openLeftOpposite=fromOpposingWalk&&owner.facing===-1&&v.facing===1&&v.x<owner.x;
 if(fromWalk&&owner.isTouchSide===false&&v.isTouchSide===false&&!recoil&&(openRight||openLeftRear||openLeftOpposite))
   return {wall:false,recoil:null};
 return null;
}
export function ownsArcadeSasukeZhao3(a,mission){
 const o=zhao3Owners.get(a?.sasukeZhao3);
 return !!o&&o.mission===mission&&a.id==="sasuke"&&a.slot==="p2"&&a.actorSymbol===548&&a.active==="sasuke-zhao3"&&o.current(a.frame);
}
export function openArcadeSasukeZhao3({resources,receipts,mission,entry,attacker:a,target,command:k,enabled,camera}={}){
 const p=entry?.arcadeSasukeUpU,stage=resources?.map?.stage;
 const inside=()=>resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&
  isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sasuke"&&mission.aiLevel===1&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&
  isOriginalSasukeUpU(p)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!inside()||enabled!==true||k?.action!=="zhao3"||a?.id!=="sasuke"||a.actorSymbol!==548||a.slot!=="p2"||a.alive!==true||
   a.active!=="move"||!(a.pose==="idle"&&a.frame===1&&a.vecX===0||a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===8*a.facing)||
   a.cachedBodyFrame!==a.frame||a.actionState!==0||a.hitGap!==0||a.isAllowBeHit!==true||
   !a.grounded||a.inAir||!a.isTouchBottom||a.y!==stage.playerBottom||a.vecY!==0||a.vec2X||a.vec2Y||!camera)return null;
 if(a.pose==="walk"&&!takeArcadeSasukeWalkSkill(a,target,k,mission,resources.map,"zhao3"))return null;
 let moved=phys(a,stage,camera),raw=enterSasukeUpU(p,{...a,x:moved.x,y:moved.y},{skill:true,up:true},{alive:true,grounded:true,enabled});
 if(!raw)return null;
 let s=seal(p,raw,moved),animation=false;
 const spent=new Set(),fromWalk=a.pose==="walk",fromOpposingWalk=fromWalk&&target.facing===-a.facing,
  fromRightwallWalk=fromWalk&&a.facing===1&&target.facing===1&&target.isTouchSide===true,valid=()=>zhao3Owners.has(lane)&&inside();
 const lane=f({
  read:()=>s,body(){return valid()?readSasukeUpUGeometry(p,raw)?.body:null;},
  step(position,t){if(!valid()||!ownsArcadeSasukeZhao3(position,mission))return null;animation=t.animation;
   moved=phys({...s,x:position.x,y:position.y,vec2X:position.vec2X??s.vec2X,damping2X:position.damping2X??s.damping2X},stage,t.camera,t.speedPlus??.5);
   raw=stepSasukeUpU(p,raw,{animation,physical:moved});s=seal(p,raw,moved);return s;},
  sample(owner,v,body){
   if(!valid()||!animation||!ownsArcadeSasukeZhao3(owner,mission)||owner.sasukeZhao3!==lane||owner.cachedBodyFrame!==s.frame||owner.facing!==s.facing||
      !body||!v?.alive||v.hitGap!==0||v.isAllowBeHit!==true||v.cachedBodyFrame!==v.frame)return null;
   const dx=owner.x-s.x,dy=owner.y-s.y,h=readSasukeUpUHit(p,raw,{left:body.x-dx,top:body.y-dy,right:body.x+body.width-dx,bottom:body.y+body.height-dy});
   if(!h||spent.has(h.hitVO.id))return null;
   const vo=h.hitVO;
   if(vo.id==="zh31"){
    // Source F460 must have been actually paid by this same cast, and
    // both current F468 air bodies must retain that warm hurt-clock cohort.
    if(s.frame!==468||!spent.has("zh3")||!ownsArcadeSasukeZhao3FirstLift(v,mission,entry,owner)||
       v.id!=="ichigo"||v.actorSymbol!==642||v.slot!=="p1"||v.pose!=="hurt"||v.actionState!==21||v.frame!==784||
       v.hurtAge!==8||v.suigetsuHurtHold!==24||v.steel!==false||v.defending!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||
       v.hp<=60||v.inAir!==true||v.grounded!==false||v.isTouchBottom!==false||
       owner.inAir!==true||owner.grounded!==false||owner.isTouchBottom!==false||owner.actionState!==11)return f({boundary:"sasuke-zhao3-followup-boundary",frame:s.frame});
    const surface=zhao3TerminalSurface(owner,v,vo,stage,fromWalk,fromOpposingWalk,readArcadeSasukeZhao3FirstLiftKind(v,mission,entry,owner),s);
    if(!surface)return f({boundary:"sasuke-zhao3-followup-boundary",frame:s.frame});
    const {wall,recoil}=surface;
    const hit=f({kind:"hit",sourceAction:"sasuke-zhao3",id:vo.id,attacker:"p2",target:"p1",frame:s.frame,window:468,power:vo.power,hitVO:vo,hitType:vo.hitType,
      hpBefore:v.hp,hpAfter:v.hp-vo.power,pushX:vo.hitx*s.facing,hurtTime:vo.hurtTime,wall,recoil:recoil?.x??null,...(recoil?{recoilDamping:recoil.dampingX}:{}),
      rect:f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}),hurtVelocity:f({x:vo.hitx*s.facing,y:vo.hity-3})});
    zhao3Payments.set(hit,{mission,entry,v,owner,stage,fromWalk,fromOpposingWalk,source:s,claim:()=>{if(!valid()||spent.has(vo.id)||s.frame!==hit.frame)return false;spent.add(vo.id);return true;}});
    return hit;
   }
   // The original marker checks a real body intersection, not relative
   // facing; checkDirect is relevant only to defense. The new witnessed
   // leftward walking-origin cast hits a warm, unguarded retreating walk
   // before the target reaches the wall. Ordinary doHurt keeps facing.
   const rearWalk=fromWalk&&s.frame===460&&s.facing===-1&&owner.facing===-1&&owner.actionState===11&&owner.pose==="attack"&&
      owner.inAir===true&&owner.grounded===false&&owner.isTouchBottom===false&&owner.isTouchSide===false&&v.facing===-1&&
      v.isTouchSide===false&&v.x<owner.x&&v.pose==="walk"&&v.frame>=10&&v.frame<26&&v.vecX===-6&&v.vecY===0&&!v.hurt&&!v.strike;
   // This distinct warm F1 target is the actual right-wall walk-origin
   // receipt after D is released; it is not the retreating open walk.
   const rightwallIdle=fromRightwallWalk&&s.frame===460&&s.facing===1&&owner.actionState===11&&owner.pose==="attack"&&owner.inAir===true&&
     owner.grounded===false&&owner.isTouchBottom===false&&owner.isTouchSide===false&&owner.vecX===s.vecX&&owner.vecY===s.vecY&&
     v.isTouchSide===true&&v.x===stage.right-10&&v.x>owner.x&&v.facing===1&&v.frame===1&&v.cachedBodyFrame===1&&
     v.pose==="idle"&&v.vecX===0&&v.vecY===0&&!v.hurt&&!v.strike;
   // With D held through F460, each original wall clamp precedes its
   // velocity integration. Both actors touch the right wall, and the
   // signed attack rectangle can intersect the walking target behind.
   const rightwallWalk=fromRightwallWalk&&s.frame===460&&s.facing===1&&owner.actionState===11&&owner.pose==="attack"&&owner.inAir===true&&
     owner.grounded===false&&owner.isTouchBottom===false&&owner.isTouchSide===true&&s.isTouchSide===true&&
     owner.vecX===s.vecX&&owner.vecY===s.vecY&&owner.x===s.x&&s.x===stage.right-10+s.vecX*.5&&
     v.isTouchSide===true&&v.x===stage.right-7&&v.x<owner.x&&v.facing===1&&v.pose==="walk"&&
     v.frame>=10&&v.frame<26&&v.vecX===6&&v.vecY===0&&!v.hurt&&!v.strike;
   if(vo.id!=="zh3"||v.id!=="ichigo"||v.actorSymbol!==642||v.slot!=="p1"||v.active!=="move"||!["idle","walk"].includes(v.pose)||v.actionState!==0||
      v.steel!==false||v.defending!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hp<=50||!v.grounded||v.inAir||
      !v.isTouchBottom||v.y!==stage.playerBottom||!(v.facing===-owner.facing||rearWalk||rightwallIdle||rightwallWalk))return f({boundary:"sasuke-zhao3-contact-boundary",frame:s.frame});
   const recoil=stockHitWallRecoil(owner,v,vo);
   if(v.isTouchSide===true&&!recoil)return f({boundary:"sasuke-zhao3-contact-boundary",frame:s.frame});
   const hit=f({kind:"hit",sourceAction:"sasuke-zhao3",id:vo.id,attacker:"p2",target:"p1",frame:s.frame,window:460,power:vo.power,hitVO:vo,hitType:vo.hitType,
    hpBefore:v.hp,hpAfter:v.hp-vo.power,pushX:vo.hitx*s.facing,hurtTime:vo.hurtTime,wall:v.isTouchSide===true,recoil:recoil?.x??null,
    ...(recoil?{recoilDamping:recoil.dampingX}:{}),rect:f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}),hurtVelocity:f({x:vo.hitx*s.facing,y:vo.hity-6})});
   zhao3Payments.set(hit,{mission,entry,v,owner,firstKind:rightwallIdle?"rightwall-idle":rightwallWalk?"rightwall-walk":null,claim:()=>{if(!valid()||spent.has(vo.id)||s.frame!==hit.frame)return false;spent.add(vo.id);return true;}});
   return hit;
  },retire(){zhao3Owners.delete(lane);}
 });
 zhao3Owners.set(lane,{mission,current:frame=>valid()&&s.frame===frame&&s.pose==="attack"});return lane;
}
export function claimArcadeSasukeZhao3Hit(hit,mission,entry,victim){
 const r=zhao3Payments.get(hit);if(!r||r.mission!==mission||r.entry!==entry||r.v!==victim||!r.claim())return false;zhao3Payments.delete(hit);return f({strike:r.owner.sasukeZhao3,firstKind:r.firstKind});
}
export function beginArcadeSasukeZhao3Fly({hit,mission,entry,victim:v,attacker:a}={}){
 const vo=hit?.hitVO,r=zhao3Payments.get(hit);
 const surface=r&&r.stage&&r.owner===a&&r.v===v&&zhao3TerminalSurface(a,v,vo,r.stage,r.fromWalk,r.fromOpposingWalk,readArcadeSasukeZhao3FirstLiftKind(v,mission,entry,a),r.source);
 if(!surface||!isVerifiedOriginalIchigoZhao3Hurt(entry?.arcadeSasukeUFly)||!r||r.owner!==a||r.v!==v||
    !ownsArcadeSasukeZhao3FirstLift(v,mission,entry,a)||hit.sourceAction!=="sasuke-zhao3"||hit.id!=="zh31"||hit.window!==468||hit.frame!==468||
    vo?.power!==60||vo.hitType!==3||vo.hurtType!==1||vo.hitx!==10||vo.hity!==-5||vo.hurtTime!==0||vo.isBreakDef!==false||
    hit.hpBefore!==v.hp||v.hp<=60||hit.hpAfter!==v.hp-60||hit.wall!==surface.wall||
    hit.recoil!==(surface.recoil?.x??null)||hit.recoilDamping!==surface.recoil?.dampingX||hit.hurtVelocity.x!==10*a.facing||hit.hurtVelocity.y!==-8||
    !claimArcadeSasukeZhao3Hit(hit,mission,entry,v)||!retireArcadeSasukeZhao3FirstLift(v,mission,entry,a))return null;
 const token=f({});flyTokens.set(token,mission);
 return {...beginNarutoZhao3Victim(v,hit),sasukeUFly:token,sakuraLift:null,hurt:null,strike:null,defending:false,steel:false};
}
export function beginArcadeSasukeZhao1Fly({hit,mission,entry,victim}){
 if(hit?.sourceAction!=="sasuke-zhao1"||hit.hitVO?.id!=="zh12"||hit.hitVO.hurtType!==1||hit.hpAfter<=0||hit.wall||!claimArcadeSasukeZhao1Hit(hit,mission,entry,victim))return null;
 const token=f({});flyTokens.set(token,mission);
 return {...beginNarutoZhao3Victim(victim,hit),sasukeUFly:token,sakuraLift:null,hurt:null,strike:null,defending:false,steel:false};
}
export function ownsArcadeSasukeZhao1Fly(a,m){return !!m&&flyTokens.get(a?.sasukeUFly)===m&&a.id==="ichigo"&&ownsStockNarutoZhao3Victim(a);}
export function stepArcadeSasukeZhao1Fly(a,t){
 const n=stepNarutoZhao3Victim(a,{...t,worldRan:true});if(!n)return null;
 if(n.active==="move"){flyTokens.delete(a.sasukeUFly);return {...n,sasukeUFly:null,child:n.idleFrame};}
 return n;
}
export const releaseArcadeSasukeZhao1Fly=releaseNarutoZhao3HurtResume;
