import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
import {readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {STOCK_KON_ASSIST_HIT} from "./stock-kon-assist-state.mjs";
import {NARUTO_GUARD_ACTOR_SYMBOL,readStockGuardBody,stockGuardRearHit,STOCK_NARUTO_LIGHT_GUARD_FX} from "./stock-guard.mjs";

// `atm1` shape #17 within independently authored Kon sprite #18. Every
// other root frame is the held placement of its preceding frame.
const positions=Object.freeze([[219,-1087],[379,-1157],[489,-1227],[599,-1327],[669,-1427],[779,-1347],
  [919,-1247],[1019,-1167],[1119,-1067],[1199,-997],[1319,-897],[1459,-837],[1489,-727],[1609,-627]]);
const w=1319*37210/65536/20,h=810*53903/65536/20;
const hitVO=STOCK_KON_ASSIST_HIT;

export function readStockKonAttackRect(frame){
  if(!Number.isInteger(frame)||frame<37||frame>64)return null;
  const [x,y]=positions[Math.floor((frame-37)/2)];
  return Object.freeze({x:x/20,y:y/20,width:w,height:h});
}
const signedRect=(rect,actor,dir)=>({
  x:actor.x+(dir===1?rect.x:-rect.x-rect.width),y:actor.y+rect.y,width:rect.width,height:rect.height,
});

/** Bounded unguarded, grounded and nonlethal Naruto standing/walk contact.
 * The caller may also admit a source-verified repeat against the same wounded
 * fighter. Guard break, steel, KO and trades each need independent
 * original proof and intentionally do not fall through to a stock J handler. */
export function resolveStockKonStandingContact(kon,victim,{animation=false,warmedHurt=false}={}){
  if(!animation||kon?.active!==true||![-1,1].includes(kon.direct)||!kon.hitActive||
      victim?.id!=="naruto"||victim.grounded!==true||victim.alive!==true||
      ![-1,1].includes(victim.facing)||victim.cachedBodyFrame!==victim.frame||(victim.hitGap??0)!==0||
      victim.canBeHit===false||!(victim.hp>10))return null;
  const a=readStockKonAttackRect(kon.frame);
  let b;
  if(victim.active==="move"&&["idle","walk"].includes(victim.pose))b=readStockFirstJFrame("naruto",1)?.body;
  else if(warmedHurt&&victim.active==="hurt"&&victim.pose==="hurt"&&victim.actionState===21&&
    victim.actionLabel==="被打"&&victim.hitGap===0&&victim.frame>=1034)b=readNarutoSecondJTargetBody(victim.frame);
  if(!a||!b||![kon.x,kon.y,victim.x,victim.y].every(Number.isFinite))return null;
  const attack=signedRect(a,kon,kon.direct),target=signedRect(b,victim,victim.facing);
  const x=Math.max(attack.x,target.x),y=Math.max(attack.y,target.y);
  const width=Math.min(attack.x+attack.width,target.x+target.width)-x;
  const height=Math.min(attack.y+attack.height,target.y+target.height)-y;
  if(!(width>0&&height>0))return null;
  return Object.freeze({kind:"hit",id:"atm1",attacker:"kon",target:"p2",sourceFrame:kon.frame,
    hitType:2,hitVO,hpBefore:victim.hp,hpAfter:victim.hp-10,freeze:3,
    hitRect:Object.freeze({x,y,width,height}),hitCenter:Object.freeze({x:x+width/2,y:y+height/2}),
    hurtVelocity:Object.freeze({x:kon.direct,y:0}),ownerQiDelta:1.5,targetQiDelta:.8});
}


// Original hitType 2 defense effect; no hitType 1 remap or standing #662.
// Keep startup/release, rear and wall-recoil, strike trades, guard break and
// lethal chip outside this narrower steady-F1018 receipt.
export function resolveStockKonGuardContact(kon,victim,{animation=false,guardHeld=false,simultaneous=false}={}){
  if(animation!==true||guardHeld!==true||simultaneous!==false||
    kon?.active!==true||kon.hitActive!==true||kon.cinematic===true||![-1,1].includes(kon.direct)||
    victim?.id!=="naruto"||victim.actorSymbol!==NARUTO_GUARD_ACTOR_SYMBOL||
    victim.active!=="guard"||victim.pose!=="guard"||victim.frame!==1018||victim.cachedBodyFrame!==1018||
    victim.actionLabel!=="防御"||victim.actionState!==20||victim.defenseType!==1||
    victim.grounded!==true||victim.alive!==true||victim.defenseActive!==true||victim.isDefensing!==true||
    victim.guardAdvance!==0||victim.defenseHiting!==false||victim.canBeHit!==true||victim.hitGap!==0||
    victim.allowLoseHP!==true||victim.defenseRate!==1||victim.flatDefense!==0||
    victim.hpMax!==stockFighterHpLimit(victim)||!Number.isFinite(victim.hp)||victim.hp<=.5||victim.hp>victim.hpMax||
    !Number.isFinite(victim.energy)||victim.energy<2||
    ![-1,1].includes(victim.facing)||![kon.x,kon.y,victim.x,victim.y].every(Number.isFinite))return null;
  // HitVO.owner is Kon, not the fighter who summoned him.
  if(stockGuardRearHit(victim,{x:kon.x,facing:kon.direct})||
    (victim.isTouchSide===true&&Math.abs(victim.x-kon.x)<100))return null;
  const a=readStockKonAttackRect(kon.frame),b=readStockGuardBody(victim.frame);
  if(!a||!b)return null;
  const attack=signedRect(a,kon,kon.direct),target=signedRect(b,victim,victim.facing);
  const x=Math.max(attack.x,target.x),y=Math.max(attack.y,target.y);
  const width=Math.min(attack.x+attack.width,target.x+target.width)-x;
  const height=Math.min(attack.y+attack.height,target.y+target.height)-y;
  if(!(width>0&&height>0))return null;
  return Object.freeze({
    kind:"block",id:"atm1",attacker:"kon",target:"p2",sourceFrame:kon.frame,hitType:2,hitVO,
    hitRect:Object.freeze({x,y,width,height}),hitCenter:Object.freeze({x:x+width/2,y:y+height/2}),
    chip:.5,extraChip:0,energyCost:2,hpBefore:victim.hp,hpAfter:victim.hp-.5,
    energyBefore:victim.energy,energyAfter:victim.energy-2,hitGap:4,holdAnimation:5,
    vectorX:kon.direct,dampingX:1,ownerQiDelta:1.5,victimQiGain:.8,
    guardFx:STOCK_NARUTO_LIGHT_GUARD_FX,effectFacing:kon.direct,freeze:3,wallRecoil:null,breakFx:null,
  });
}
