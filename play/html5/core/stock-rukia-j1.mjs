import {consumeStockRukiaLandingGrant} from "./stock-rukia-landing-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {isStockRukiaMode40J1Pair} from "./stock-rukia-naruto-practice.mjs";
import {stockRukiaJ1GuardWallRecoil} from "./stock-rukia-j1-guard.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
// BVN 3.3 base Gigai #499, neutral held ground J only. Authored action,
// geometry and clean nonlethal contact are independent of host rendering.
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {STOCK_NARUTO_J1_CUES} from "./stock-naruto-j.mjs";
import {STOCK_RUKIA_WALK,readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

export const STOCK_RUKIA_J1 = Object.freeze({
  fighterId:"rukia", actorSymbol:499, label:"砍1", start:149, move:151, firstActive:151, lastActive:153,
  swingFrame:153, swingSoundId:72, grant:157, end:163, last:168, idleCallback:169,
  moveFactor:.8, dampingFactor:.08,
  hitVO:Object.freeze({id:"k1",power:30,hitType:2,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false}),
  attack:Object.freeze({x:-346/20,y:-295/20,width:1319*45112/65536/20,height:810*16467/65536/20}),
  effect:STOCK_NARUTO_J1_CUES.hit,
});
const J=STOCK_RUKIA_J1;
/** BaseGameSprite.loseHp clamps each debit independently. This is only
 * arithmetic for #499 k1, not a contact receipt, life proof or mode grant. */
export function readStockRukiaJ1HpDebit(hp,kind){
  if(!Number.isFinite(hp)||hp<0||hp>1000||!["hit","block","break"].includes(kind))return null;
  const first=kind==="hit"?J.hitVO.power:J.hitVO.power*.05;
  const afterFirst=Math.max(0,hp-first);
  const hpAfter=kind==="break"?Math.max(0,afterFirst-J.hitVO.power*.1):afterFirst;
  return Object.freeze({hpBefore:hp,afterFirst,hpAfter,hpLost:hp-hpAfter});
}
const own=new WeakSet();
export const isStockRukiaActiveJ1=s=>own.has(s)&&s.attackActive===true;
export const isStockRukiaLandingJ1=s=>own.has(s)&&s.fromLanding!==undefined;
// FighterMcCtrler.checkDoWankai permits only the first two 砍1 animation counts.
export const ownsStockRukiaEarlyJ1=s=>own.has(s)&&s.pose==="attack"&&s.actionLabel==="砍1"&&s.frame>=J.start&&s.frame<J.start+2;
const fromSpawn=new WeakSet();
export const isStockRukiaJ1FromSpawn=value=>fromSpawn.has(value);
const none=Object.freeze({});
const grants=Object.freeze({attack:"砍2",zhao1:"招1"});
function state(value,fromBirth=false){
  const frozen=Object.freeze(value);own.add(frozen);
  if(fromBirth)fromSpawn.add(frozen);
  return frozen;
}

/** Prove exact sampled Xianshi birth independently of the general J1 entry. */
export function enterStockRukiaJ1FromSpawn(walk,input={},options={}){
  if(walk?.x!==XIANSHI_STAGE.p1pos.x||walk.y!==XIANSHI_STAGE.playerBottom||
     walk.facing!==1||walk.pose!=="idle"||walk.frame!==1||walk.vecX!==0||
     !Number.isInteger(walk.idleFacingTicks)||walk.idleFacingTicks<1||walk.idleFacingTicks>5)return null;
  const entered=enterStockRukiaJ1(walk,input,options);
  if(entered)fromSpawn.add(entered);
  return entered;
}

/** Spend old movement before calling; unsupported directional/catch/defense
 * and simultaneous requests fail closed rather than becoming neutral J. */
export function enterStockRukiaJ1(walk,input={},{
  enabled=true,grounded=false,alive=false,preempted=false,landingGrant=null,
}={}){
  if(!enabled||!grounded||!alive||preempted||input.attack!==true||
     ["left","right","up","down","jump","dash","skill","super","assist"].some(key=>input[key]))return null;
  try{readStockRukiaWalkBody(walk);}catch{return null;}
  if(landingGrant!==null&&!consumeStockRukiaLandingGrant(landingGrant,walk))return null;
  return state({...(landingGrant?{fromLanding:landingGrant}:{}),id:J.fighterId,fighterId:J.fighterId,actorSymbol:J.actorSymbol,
    x:walk.x,y:walk.y,facing:walk.facing,grounded,alive,pose:"attack",frame:J.start,
    actionLabel:J.label,actionState:10,vecX:0,dampingX:0,actionGrants:none,bodyWarm:false,
    attackActive:false,swingSoundId:null});
}

/** After the stage clamp, spends the old primary vector and then applies
 * damping before the optional source animation callback. */
export function stepStockRukiaJ1(prior,{animation=false,worldRan=true,constrainedX}={}){
  if(!own.has(prior)||prior.pose!=="attack")throw new TypeError("Expected owned active Rukia J1");
  if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw new TypeError("Invalid constrained X");
  if(!worldRan)return prior;
  const sameOrigin=fromSpawn.has(prior)&&(constrainedX===undefined||constrainedX===prior.x);
  const secondary=prior.vec2X??0;
  const x=(constrainedX??prior.x)+(prior.vecX+secondary)*STOCK_RUKIA_WALK.speedPlus;
  const recoil=secondary?{vec2X:Math.sign(secondary)*Math.max(0,Math.abs(secondary)-.9)}:{};
  let vecX=Math.sign(prior.vecX)*Math.max(0,Math.abs(prior.vecX)-prior.dampingX);
  if(!animation)return state({...prior,...recoil,x,vecX,swingSoundId:null},sameOrigin);
  const frame=prior.frame+1;
  if(frame===J.idleCallback)return state({...prior,x,pose:"idle",frame:1,actionLabel:"站立",
    actionState:0,vecX:0,dampingX:0,actionGrants:none,attackActive:false,swingSoundId:null});
  let dampingX=prior.dampingX,actionGrants=prior.actionGrants;
  if(frame===J.move){vecX=STOCK_RUKIA_WALK.speed*J.moveFactor*prior.facing;dampingX=STOCK_RUKIA_WALK.speed*J.dampingFactor;}
  if(frame===J.grant)actionGrants=grants;
  if(frame===J.end)actionGrants=none;
  return state({...prior,...recoil,x,vecX,dampingX,frame,bodyWarm:true,actionState:frame<J.end?10:40,actionGrants,
    attackActive:frame>=J.firstActive&&frame<=J.lastActive,swingSoundId:frame===J.swingFrame?J.swingSoundId:null},sameOrigin);
}

const standing=readStockFirstJFrame("naruto",1).body,hurtBody=readStockGuardBody(1018);
/** Restrict proof to the warm first-form Naruto standing target, no guard or
 * death. Host owns reverse contact arbitration, HP/pose mutation and freeze. */
export function resolveStockRukiaJ1Contact({attacker,victim,animationTick,opposingPair,counterContact}={}){
  if(!own.has(attacker)||!attacker.attackActive||animationTick!==true||opposingPair!==true||counterContact!==false||
    victim?.fighterId!=="naruto"||victim.actorSymbol!==737||victim.alive!==true||victim.grounded!==true||
    victim.cachedBodyFrame!==victim.frame||
    victim.hitGap!==0||victim.canBeHit!==true||victim.allowLoseHP!==true||
    victim.defending!==false||victim.steel!==false||victim.hurtOverride!==false||
    victim.defenseRate!==1||victim.flatDefense!==0||victim.hpMax!==1000||
    !Number.isFinite(victim.hp)||victim.hp<0||victim.hp>victim.hpMax||victim.hp<=J.hitVO.power&&!isStockRukiaMode40J1Pair(attacker,victim))return null;
  const body=victim.frame===1&&victim.actionState===0&&victim.actionLabel==="站立"?standing:isStockRukiaLandingJ1(attacker)&&victim.frame>=1034&&victim.frame<=1040&&victim.actionState===21&&victim.actionLabel==="被打"?hurtBody:null;
  const hitRect=stockSecondJIntersection(stockSecondJWorldRect(J.attack,attacker),stockSecondJWorldRect(body,victim));
  if(!hitRect)return null;
  return Object.freeze({hitVO:J.hitVO,rawDamage:J.hitVO.power,...readStockRukiaJ1HpDebit(victim.hp,"hit"),hitRect,hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hurtVelocity:Object.freeze({x:J.hitVO.hitx*attacker.facing,y:J.hitVO.hity}),effect:J.effect,
    gapBefore:0,victimFrame:victim.frame,attackerFrame:attacker.frame});
}

export function applyStockRukiaJ1Push(a,push){
  return own.has(a)&&isStockRukiaPushForOwner(push,a)?state({...a,x:push.xA}):null;
}
// FighterMcCtrler.beHit sets vec2 only for an actual nearby wall target.
export function applyStockRukiaJ1GuardWallRecoil(a,v,c){
  const vec2X=stockRukiaJ1GuardWallRecoil(a,v,c);
  return vec2X===null?a:state({...a,vec2X});
}
