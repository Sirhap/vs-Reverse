// Original Ulquiorra #373 defenseType=1; only authenticated normal training P2.
// Its own reactions pack already owns both guard drawings, the original
// defense recovery and the BDMN. No fighter artwork is substituted.
import {isOriginalUlquiorraReactions} from "./original-stock-ulquiorra.mjs";
import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
const isUlquiorraGuardEntry=e=>e?.id==="ulquiorra"&&isOriginalChadGuard(e.ulquiorraGuard);
import {ULQUIORRA_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,stockGuardRearHit,applyStockGuardContact} from "./stock-guard.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,guardReceipts=new WeakSet();
export const isUlquiorraDefenseEntry=e=>isUlquiorraGuardEntry(e)&&isOriginalUlquiorraReactions(e.reactions);
const leave=(a,clear)=>({...clear(a),ulquiorraDefenseBreak:null,ulquiorraDefenseGrant:null,guardProfile:null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null,hitGap:0,canBeHit:true,isAllowBeHit:true});
export const leaveUlquiorraDefense=leave;
export function hasUlquiorraDefenseGrant(a){
 return a?.id==="ulquiorra"&&a.active==="ulquiorra-guard"&&a.actionState===20&&a.guardProfile===ULQUIORRA_GUARD_PROFILE&&guardReceipts.has(a.ulquiorraDefenseGrant)&&a.ulquiorraDefenseGrant.frame===a.frame&&!a.defenseHiting&&(a.isDefensing||a.pose==="guard-recovery"&&a.frame===ULQUIORRA_GUARD_PROFILE.recovery);
}
export function stepUlquiorraDefense(e,a,input,c,fixed,clear){
 if(!isUlquiorraDefenseEntry(e)||a.id!=="ulquiorra"||a.slot!=="p2"||c.mode!==40||!a.alive||!a.grounded)return null;
 if(a.ulquiorraDefenseBreak!=null){
  const moved=advanceStockWalkPosition(fixed),age=a.ulquiorraDefenseBreak+Number(c.animation),gap=Math.max(0,a.hitGap-Number(c.animation));
  if(age>42)return {...leave(moved,clear),ulquiorraDefenseBreak:null,canBeHit:false,isAllowBeHit:false,ulquiorraDefenseResume:true};
  return {...moved,ulquiorraDefenseBreak:age,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1),frame:831+Math.min(age,7),cachedBodyFrame:c.animation?831+Math.min(age,7):a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 }
 const guarding=a.active==="ulquiorra-guard",lower=input.down&&!(input.super&&a.qi>=300)&&!input.assist&&(input.attack||input.skill);
 if(!guarding&&(c.actionEnabled===false||a.active!=="move"||a.move.jumpState||!input.down||input.up||input.jump||input.super||input.assist||lower&&a.pose!=="walk"))return null;
 // Native setDefenseAction grants S+J/S+U/S+I/jumpDown; F822 clears
 // isDefensing only, not these grants, until the delayed idle callback.
 if(c.actionEnabled!==false&&hasUlquiorraDefenseGrant(a)&&input.down&&input.super&&a.qi>=300)return {grant:"super-bisha"};
 if(guarding&&c.stage===XIANSHI_STAGE&&c.actionEnabled!==false&&a.actionState===20&&a.guardProfile===ULQUIORRA_GUARD_PROFILE&&guardReceipts.has(a.ulquiorraDefenseGrant)&&a.ulquiorraDefenseGrant.frame===a.frame&&
    !a.defenseHiting&&(a.isDefensing||a.pose==="guard-recovery"&&a.frame===ULQUIORRA_GUARD_PROFILE.recovery)&&input.down&&input.jump&&!input.up&&!input.attack&&!input.skill&&!input.super&&
    a.vecX===0&&a.vecY===0&&!fixed.inAir&&!fixed.isTouchBottom&&XIANSHI_STAGE.floors.includes(fixed.platformContact))return {grant:"roof-drop"};
 if(guarding&&c.actionEnabled!==false&&hasUlquiorraDefenseGrant(a)&&lower)return {grant:input.attack?"down-j":"down-u"};
 const moved=advanceStockWalkPosition(fixed);
 let seed=guarding?moved:{...moved,...createStockGuard(moved,{profile:ULQUIORRA_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0};
 seed={...seed,vecX:Math.sign(seed.vecX)*Math.max(0,Math.abs(seed.vecX)-(seed.dampingX??0))};
 let n=pollStockGuard(seed,input,{enabled:c.actionEnabled!==false});
 if(c.animation)n=stepStockGuardAnimation(n,input,{enabled:c.actionEnabled!==false});
 if(n.pose==="idle")return {...leave(n,clear),justDefenseFrames:6};
 const grant=F({frame:n.frame});guardReceipts.add(grant);
 return {...n,active:"ulquiorra-guard",ulquiorraDefenseGrant:grant,defending:n.defenseActive,isAllowBeHit:n.canBeHit,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
}
export function readIchigoJAgainstUlquiorraGuard(e,p1,p2){
 if(!isUlquiorraDefenseEntry(e)||!["ulquiorra-guard","ulquiorra-guard-break"].includes(p2.active)||p2.guardProfile!==ULQUIORRA_GUARD_PROFILE||p1.slot!=="p1"||p1.id!=="ichigo"||p1.active!=="attack"||p1.actionLabel!=="砍1"||p1.frame!==p1.cachedBodyFrame||p2.frame!==p2.cachedBodyFrame||p2.canBeHit===false||p2.isAllowBeHit===false||p2.hitGap||!p2.grounded||!p2.alive)return null;
 const hitVO=readStockFirstJHitVO("ichigo"),m=readStockFirstJFrame("ichigo",p1.frame)?.attack,body=e.reactions.bodyArea(p2.frame,p2.x,p2.y,p2.facing);
 if(!m||!body)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(m,p1),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?{hitVO,rect}:null;
}
export function resolveUlquiorraDefense(e,s,p1,p2){
 if(!p2.defenseActive||stockGuardRearHit(p2,p1))return null;
 const real=readIchigoJAgainstUlquiorraGuard(e,p1,p2);if(!real||real.hitVO!==s.hitVO||!["x","y","width","height"].every(k=>real.rect[k]===s.rect[k]))return null;
 const v=s.hitVO,broken=p2.energy<8,chip=2,extraChip=broken?4:0;if(p2.hp<=chip+extraChip)return null;
 const x=(broken?5:3)*p1.facing,r=s.rect,h=F({id:v.id,attacker:"p1",target:"p2",sourceFrame:p1.frame,kind:broken?"break":"block",hitVO:v,hitType:v.hitType,
  effectType:2,hpBefore:p2.hp,hpAfter:p2.hp-chip-extraChip,chip,extraChip,energyCost:8,energyBefore:p2.energy,energyAfter:Math.max(0,p2.energy-8),victimQiGain:3.2,hitGap:4,holdAnimation:broken?42:5,vectorX:x,dampingX:broken?.1:1,hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),facing:p1.facing,hurtVelocity:F({x,y:0})});
 const n=broken?{...p2,active:"ulquiorra-guard-break",pose:"hurt",frame:831,cachedBodyFrame:null,actionLabel:"被打",actionState:21,ulquiorraDefenseBreak:0,hitGap:4,hp:h.hpAfter,energy:0,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,p2.qi+3.2),vecX:x,vecY:0,dampingX:.1,dampingY:0,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,canBeHit:false}:applyStockGuardContact(p2,h);
 return n?{actor:{...n,isAllowBeHit:false},contact:h}:null;
}
