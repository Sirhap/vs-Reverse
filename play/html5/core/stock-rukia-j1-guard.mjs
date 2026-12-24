import {isStockRukiaShikaiJ1,shikaiChainIndex} from "./stock-rukia-shikai-j1.mjs";
import {STOCK_RUKIA_SHIKAI_J1_PROFILE} from "./stock-rukia-shikai-j1-hit.mjs";
import {isStockRukiaSuperBishaHit} from "./stock-rukia-super-bisha-hit.mjs";
import {isStockRukiaMode40J1Pair} from "./stock-rukia-naruto-practice.mjs";
// Grounded #499 k1 vs the real #737 guard controller. No #642 contact is reused.
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
import {createStockGuard,pollStockGuard,stepStockGuardAnimation,readStockGuardBody,stockGuardRearHit,
  applyStockGuardContact,STOCK_NARUTO_LIGHT_GUARD_FX as guardFx} from "./stock-guard.mjs";
import {STOCK_RUKIA_J1 as J,isStockRukiaActiveJ1,readStockRukiaJ1HpDebit} from "./stock-rukia-j1.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {isStockRukiaPushForTarget} from "./stock-rukia-body-pair.mjs";
const freeze=Object.freeze,guards=new WeakSet(),contacts=new WeakMap(),attackers=new WeakMap(),spent=new WeakSet();
const floor=(x,y)=>y===stage.playerBottom||stage.floors.some(f=>y===f.y&&stageFloorHitTest(f,x,y,5));
function own(set,s){freeze(s);set.add(s);return s;}
export const isStockNarutoPracticeGuard=s=>guards.has(s);
export const isStockNarutoGuardResumed=s=>guards.has(s)&&s.pose==="idle"&&s.frame===1&&s.actionState===0&&s.hitGap>0;
export function applyStockNarutoGuardPush(b,push){
  return guards.has(b)&&isStockRukiaPushForTarget(push,b)?own(guards,{...b,x:push.xB}):null;
}
// The P2 guard shown in this two-player match is driven by actual input and
// the shared #737 poll/animation. A guard image by itself grants nothing.
export function stepStockNarutoPracticeGuard(b,held,{enabled=true,animation=false,hp=b.hp,qi=0,isTouchSide=false,idleWarm=false,constrainedX=b.x,speedPlus=.5,energy=b.energy??100,energyCooldown=b.energyCooldown??0}={}){
  if(!guards.has(b)&&(b?.id!=="naruto"||b.pose!=="idle"||b.vecX!==0||!held.down||!enabled||!floor(b.x,b.y)))return null;
  const initial=guards.has(b)?b:createStockGuard(b,{freshIdle:false});
  const x=constrainedX+initial.vecX*speedPlus;
  const vecX=Math.sign(initial.vecX)*Math.max(0,Math.abs(initial.vecX)-initial.dampingX*speedPlus/.5);
  let s=pollStockGuard({...initial,x,vecX,hp,qi,energy,energyCooldown,isTouchSide,justDefenseFrames:b.justDefenseFrames??0},held,{enabled});
  if(b.justGuardHurtResumed)s={...s,justGuardHurtResumed:!animation,canBeHit:animation};
  // FighterMC snapshots bdmn BEFORE its delayed idle callback and before
  // renderDefenseAnimate switches to recovery. Remember earlier warm frames.
  const bit=f=>f===1?1:f===1021?32:f>=1015&&f<=1018?1<<(f-1014):0;
  let mask=(b.guardBodyMask??0)|(idleWarm?1:0);
  if(animation){
    const scanned=s.frame+(s.pose==="guard"&&s.guardAdvance>0?1:0);
    mask|=bit(scanned);
    const wasRecovery=s.pose==="guard-recovery";
    s=stepStockGuardAnimation(s,held,{enabled});
    // FighterMcCtrler.idle(): a guard isn't hurt. The delayed idle callback
    // explicitly rearms isAllowBeHit even before the independent gap expires.
    if(wasRecovery&&s.pose==="idle")s={...s,canBeHit:true,defenseHold:0};
  }
  return own(guards,{...s,inAir:false,guardBodyMask:mask,cachedBodyFrame:mask&bit(s.frame)?s.frame:null,
    steel:false,hurtOverride:false});
}

export const isStockRukiaJ1GuardContact=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c)===v);
export const stockRukiaJ1GuardWallRecoil=(a,v,c)=>attackers.get(c)===a&&isStockRukiaJ1GuardContact(c,v)&&v.isTouchSide&&Math.abs(v.x-a.x)<100?-J.hitVO.hitx*a.facing*1.4:null;
export function resolveStockRukiaJ1GuardContact(a,v,{animation=false,opposingPair=false,counterContact=true,allowBreak=false,onDeferred}={}){
  const profile=isStockRukiaShikaiJ1(a)&&shikaiChainIndex(a)===1&&a.attackActive?STOCK_RUKIA_SHIKAI_J1_PROFILE:isStockRukiaActiveJ1(a)?J:null;
  const resumed=isStockNarutoGuardResumed(v);
  if(!profile||animation!==true||opposingPair!==true||counterContact!==false||!guards.has(v)||
    (!resumed&&v.actionState!==20)||v.defenseType!==1||!v.grounded||!v.alive||!floor(v.x,v.y)||!v.canBeHit||
    v.cachedBodyFrame!==v.frame||!v.allowLoseHP||v.steel!==false||v.hurtOverride!==false||v.flatDefense!==0||
    v.defenseRate!==1||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||!Number.isFinite(v.energy)||v.energy<0)return null;
  const attackRect=stockSecondJWorldRect(profile.attack,a),bodyRect=stockSecondJWorldRect(resumed?readStockFirstJFrame("naruto",1).body:readStockGuardBody(v.frame),v);
  const hitRect=stockSecondJIntersection(attackRect,bodyRect);if(!hitRect)return null;
  const reason=resumed?"released":!v.defenseActive?"startup":stockGuardRearHit(v,a)?"rear":"front",block=reason==="front";
  const h=profile.hitVO,power=h.power,chip=power*.05,energyCost=Math.min(50,Math.trunc(power/5)),broken=block&&v.energy<energyCost,extraChip=broken?power*.1:0;
  const debit=block?chip+extraChip:power;
  const kind=broken?"break":block?"block":"hit";
  // GameLogic.checkFighterDie returns false in Mode40 even after the initial
  // chip. The second debit, if any, is independent of the first HP clamp.
  const low=v.hp<=debit&&!isStockRukiaMode40J1Pair(a,v);
  if(low||broken&&!allowBreak){
    onDeferred?.(low?"j1-guard-lethal-outside-slice":"j1-guard-low-energy-break-outside-slice");
    return null;
  }
  const snap=s=>freeze({x:s.x,y:s.y,facing:s.facing,frame:s.frame});
  const c=freeze({type:"stock-rukia-j1-guard-contact",kind,reason,
    attacker:snap(a),target:snap(v),hitVO:h,hitType:h.hitType,sourceFrame:a.frame,victimFrame:v.frame,
    attackRect:freeze(attackRect),bodyRect:freeze(bodyRect),hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    rawDamage:power,...readStockRukiaJ1HpDebit(v.hp,kind),attackerQiGain:power*.17,victimQiGain:power*.08,
    effectFacing:a.facing,effect:block?guardFx:profile.effect,...(block?{guardFx,chip,energyCost,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-energyCost),
      holdAnimation:broken?42:5,hitGap:4,vectorX:(broken?Math.max(5,Math.min(10,h.hitx)):h.hitx)*a.facing,dampingX:broken?.1:1,
      ...(broken?{extraChip,breakFx:freeze({effectClass:"XG_mfdjx",symbolId:679,soundClass:"snd_mfdjx",soundId:6,
        blendMode:"add",freezeMs:500,shakeX:6,shakeMs:400,facing:v.facing})}:{})}:{hurtVelocity:freeze({x:h.hitx*a.facing,y:0})})});
  contacts.set(c,v);attackers.set(c,a);return c;
}
export function applyStockRukiaJ1GuardContact(v,c){
  if(!isStockRukiaJ1GuardContact(c,v)||spent.has(c))return null;
  spent.add(c);
  if(c.kind==="block")return own(guards,applyStockGuardContact(v,c));
  const broken=c.kind==="break";
  // useEnergy may briefly overload on underpayment; doBreakDefense clears it.
  return freeze({...v,...(broken?{energy:c.energyAfter,energyCooldown:24,energyOverLoad:false}:{}),pose:"hurt",frame:1033,actionState:21,actionLabel:"被打",hp:c.hpAfter,hurtAge:0,
    hurtHold:broken?c.holdAnimation:12,hitGap:4,canBeHit:false,cachedBodyFrame:null,defenseActive:false,defenseHiting:false,isDefensing:false,
    defenseHit:broken?c.hitVO:null,defenseHold:0,guardAdvance:0,defenseDelay:0,recoveryDelay:0,
    vecX:broken?c.vectorX:c.hurtVelocity.x,vecY:0,dampingX:.1,dampingY:broken?0:.5});
}

// Reuse only the signed P2 controller, never a J1 receipt for a different hit.
export function applyStockNarutoSuperBishaGuard(v,c){
  if(!guards.has(v)||!isStockRukiaSuperBishaHit(c,v)||c.kind!=="block"||spent.has(c))return null;
  const s=applyStockGuardContact(v,c);if(!s)return null;spent.add(c);return own(guards,s);
}
