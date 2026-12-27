import {enterIchigoWanjieThrow,stepIchigoWanjieThrow,readIchigoWanjieThrowHitVO,isIchigoWanjieThrow,bindBankaiThrowFly} from "./stock-ichigo-wanjie-throw.mjs";
import {neutralActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {beginIchigoThrowHeld,throwHeldBody} from "./stock-ichigo-throw.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
import {beginStockNarutoBankaiAirUFly} from "./stock-naruto-ground-u-fly.mjs";
const F=Object.freeze;
export const bankaiThrowTargetBody=b=>b.cachedBodyFrame===b.frame&&b.active==="throw-held"?throwHeldBody(b):readIchigoProjectileTargetBody(b,{stableWall:true});
const world=(r,b)=>r&&({x:b.x+(b.facing===1?r.x:-r.x-r.width),y:b.y+r.y,width:r.width,height:r.height});
export function advanceBankaiThrow(p,a,b,input,c){
 const prior=a.bankaiThrow;
 if(!prior&&(!(input.left||input.right)||(!input.attack&&!input.skill)||!p.throw||input.attack&&!c.ichigoThrow||input.skill&&!c.ichigoThrow2))return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}),n=advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5});
 const bodyA=a.cachedBodyFrame===a.frame?p.motion.bodyArea(a.frame,n.x,n.y,a.facing):null,bodyB=world(bankaiThrowTargetBody(b),b);
 if(!prior&&(a.isTouchSide||b.isTouchSide))return null;
 const s=prior?stepIchigoWanjieThrow(p.throw,prior,{animation:c.animation,x:n.x,y:n.y}):enterIchigoWanjieThrow(p.throw,n,b,input,{bodyA,bodyB,enabled:c.actionEnabled!==false});
 if(!s)return null;
 if(s.pose==="idle")return neutralActor({...a,...n,bankaiThrow:null},c.animation);
 // Source world motion precedes each movie callback, including decay.
 const damping=prior?a.dampingX??0:0,oldX=prior?a.vecX:0;
 const vx=s.velocity??(Math.sign(oldX)*Math.max(0,Math.abs(oldX)-damping));
 return {...a,...n,bankaiThrow:s,bankaiJ:null,active:"bankai-throw",pose:s.pose,actionLabel:s.actionLabel,actionState:s.actionState,frame:s.frame,
  qi:Math.min(300,a.qi+s.qiDelta),vecX:vx,vecY:0,dampingX:s.damping??damping,dampingY:0,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:prior?null:s.frame};
}
export function resolveBankaiThrowContact(p,a,b,c){
 const s=a.bankaiThrow,vo=readIchigoWanjieThrowHitVO(p.throw,s);
 if(!c.animation||!isIchigoWanjieThrow(s,p.throw)||!vo||a.cachedBodyFrame!==a.frame||!a.alive||!b.alive||!a.grounded||!b.grounded||a.inAir||b.inAir||
  b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||b.steelBody||a.isTouchSide||b.isTouchSide)return {p1:a,p2:b};
 const r=intersectStockBodies(p.throw.attackArea(a.frame,a.x,a.y,a.facing),world(bankaiThrowTargetBody(b),b));if(!r)return {p1:a,p2:b};
 const open=vo.hitType===11,heavy=vo.hitType===6,hpAfter=Math.max(0,b.hp-vo.power);
 if(!open&&b.active==="guard"&&b.defenseActive)return {p1:a,p2:b};
 const h=F({type:"stock-ichigo-throw-hit",kind:"hit",id:vo.id,attacker:"p1",target:"p2",sourceFrame:a.frame,victimFrame:b.frame,hitVO:vo,hitType:vo.hitType,
  rawDamage:vo.power,hpBefore:b.hp,hpAfter,hpLost:b.hp-hpAfter,hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),
  ownerQiDelta:Math.min(15,vo.power*.17),targetQiDelta:Math.min(20,vo.power*.08),hurtVelocity:F({x:vo.hitx*a.facing,y:0}),
  effect:F({symbolId:open?397:heavy?507:651,soundId:open?25:heavy?29:9,freezeMs:400}),bypassedGuard:open&&b.defenseActive===true});
 let victim;
 if(open)victim=beginIchigoThrowHeld(b);
 else if(heavy){if(!bindBankaiThrowFly(p.throw,s,h,b))return {p1:a,p2:b};const fly=beginStockNarutoBankaiAirUFly(b,h);if(!fly)return {p1:a,p2:b};victim={...b,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,defenseHiting:false};}
 else victim={...applyLocalStockHurt(b,h),canBeHit:true};
 return {p1:{...a,qi:Math.min(300,a.qi+h.ownerQiDelta)},p2:{...victim,qi:Math.min(300,b.qi+h.targetQiDelta)},contacts:F([h]),freeze:24};
}
