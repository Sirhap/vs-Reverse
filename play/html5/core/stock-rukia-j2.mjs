import {stockRukiaJ2GuardWallRecoil} from "./stock-rukia-j1-guard.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {isStockRukiaMode40J2Pair} from "./stock-rukia-naruto-practice.mjs";
// Canonical Gigai #499: only the held neutral J1→J2 branch.
// Hosts must arbitrate higher actions/body push and advance victim hurt/FX.
import {isStockRukiaJ1FromSpawn,stepStockRukiaJ1} from "./stock-rukia-j1.mjs";
import {STOCK_RUKIA_WALK as walking} from "./stock-rukia-walk.mjs";
import {STOCK_NARUTO_J1_CUES} from "./stock-naruto-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";

export const STOCK_RUKIA_J2=Object.freeze({
  actorSymbol:499,fighterId:"rukia",label:"砍2",grantFrom:157,grantThrough:162,
  start:178,move:180,firstActive:180,lastActive:182,swingFrame:180,swingSoundId:72,
  grant:184,end:194,last:199,idleCallback:200,moveFactor:1.5,dampingFactor:.2,
  attack:Object.freeze({x:48/20,y:-640/20,width:1319*25791/65536/20,height:810*15667/65536/20}),
  hitVO:Object.freeze({id:"k2",power:30,hitType:2,hitx:3,hity:0,hurtTime:400,hurtType:0,isBreakDef:false}),
  effect:STOCK_NARUTO_J1_CUES.hit,
  narutoHurt:Object.freeze({entry:1033,firstWarm:1034,last:1040,initialHold:15,resumeCallback:16,gap:4,dampingX:.1,dampingY:.5}),
});
const J=STOCK_RUKIA_J2;
const owned=new WeakSet();
const fromSpawn=new WeakSet();
const none=Object.freeze({}), downstream=Object.freeze({attack:"砍3",skill2:"砍技2"});
const action=(s,spawn=false)=>{const v=Object.freeze(s);owned.add(v);if(spawn)fromSpawn.add(v);return v;};
const inRange=(f,lo,hi)=>Number.isInteger(f)&&f>=lo&&f<=hi;

export function isStockRukiaJ2Action(value){return owned.has(value);}
export function isStockRukiaJ2FromSpawn(value){return fromSpawn.has(value);}

/** The previous wall's callback grants J2; neutral held J must still be
 * present on this world poll. No latch remembers an earlier released tap. */
export function enterStockRukiaJ2(j1,held={},{
  enabled=true,preempted=false,constrainedX,
}={}){
  if(!enabled||preempted||held.attack!==true||
    ["left","right","up","down","jump","dash","skill","super","assist"].some(key=>held[key])||
    !inRange(j1?.frame,J.grantFrom,J.grantThrough)||j1.actionGrants?.attack!==J.label)return null;
  try{if(stepStockRukiaJ1(j1,{worldRan:false})!==j1)return null;}catch{return null;}
  const spent=stepStockRukiaJ1(j1,{animation:false,constrainedX});
  return action({...spent,frame:J.start,actionLabel:J.label,actionState:10,vecX:0,dampingX:0,
    attackActive:false,actionGrants:none,swingSoundId:null,chainEntrySpend:j1.vecX*walking.speedPlus},
    isStockRukiaJ1FromSpawn(spent));
}

/** Same-wall admission may advance animation: the old incoming vector was
 * already paid by enterStockRukiaJ2 and the new J2 vector is initially zero. */
export function stepStockRukiaJ2(prior,{animation=false,worldRan=true,constrainedX}={}){
  if(!owned.has(prior)||prior.pose!=="attack")throw new TypeError("Expected owned active Rukia J2");
  if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw new TypeError("Invalid constrained X");
  if(!worldRan)return prior;
  const sameOrigin=fromSpawn.has(prior)&&(constrainedX===undefined||constrainedX===prior.x);
  const secondary=prior.vec2X??0;
  const x=(constrainedX??prior.x)+(prior.vecX+secondary)*walking.speedPlus;
  const recoil=secondary?{vec2X:Math.sign(secondary)*Math.max(0,Math.abs(secondary)-.9)}:{};
  let vecX=Math.sign(prior.vecX)*Math.max(0,Math.abs(prior.vecX)-prior.dampingX);
  if(!animation)return action({...prior,...recoil,x,vecX,swingSoundId:null},sameOrigin);
  const frame=prior.frame+1;
  if(frame===J.idleCallback)return action({...prior,x,pose:"idle",frame:1,actionLabel:"站立",actionState:0,
    vecX:0,dampingX:0,actionGrants:none,attackActive:false,swingSoundId:null});
  let dampingX=prior.dampingX,actionGrants=prior.actionGrants;
  if(frame===J.move){vecX=walking.speed*J.moveFactor*prior.facing;dampingX=walking.speed*J.dampingFactor;}
  if(frame===J.grant)actionGrants=downstream;
  if(frame===J.end)actionGrants=none;
  return action({...prior,...recoil,x,vecX,dampingX,frame,actionState:frame<J.end?10:40,actionGrants,
    attackActive:inRange(frame,J.firstActive,J.lastActive),swingSoundId:frame===J.swingFrame?J.swingSoundId:null},sameOrigin);
}

const standing=readStockFirstJFrame("naruto",1).body;
// Naruto #737 outer F2 includes the same body placement for F1033–1040 and
// its plain guard frames. This equality is raw geometry, not guard semantics.
const warmHurt=readStockGuardBody(1018);
function targetBody(target){
  if(target.frame===1&&target.actionState===0&&target.actionLabel==="站立")return standing;
  if(inRange(target.frame,J.narutoHurt.firstWarm,J.narutoHurt.last)&&
     target.actionState===21&&target.actionLabel==="被打")return warmHurt;
  return null;
}

/** Post-animation strict overlap, clean reaction only. Guard, low HP outside the signed Mode40 pair,
 * counter/trade and unknown body warmth intentionally produce no receipt. */
export function resolveStockRukiaJ2Contact({attacker,victim,animationTick,opposingPair,counterContact}={}){
  if(!owned.has(attacker)||!attacker.attackActive||animationTick!==true||opposingPair!==true||counterContact!==false||
    victim?.fighterId!=="naruto"||victim.actorSymbol!==737||victim.alive!==true||victim.grounded!==true||
    victim.cachedBodyFrame!==victim.frame||victim.hitGap!==0||victim.canBeHit!==true||victim.allowLoseHP!==true||
    victim.defending!==false||victim.steel!==false||victim.hurtOverride!==false||
    victim.defenseRate!==1||victim.flatDefense!==0||victim.hpMax!==1000||
    !Number.isFinite(victim.hp)||victim.hp<0||victim.hp<=J.hitVO.power&&!isStockRukiaMode40J2Pair(attacker,victim)||victim.hp>victim.hpMax)return null;
  const body=targetBody(victim);
  const hitRect=stockSecondJIntersection(stockSecondJWorldRect(J.attack,attacker),stockSecondJWorldRect(body,victim));
  if(!hitRect)return null;
  return Object.freeze({hitVO:J.hitVO,hitType:J.hitVO.hitType,rawDamage:J.hitVO.power,
    hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-J.hitVO.power),hpLost:Math.min(victim.hp,J.hitVO.power),hitRect,
    hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hurtVelocity:Object.freeze({x:J.hitVO.hitx*attacker.facing,y:J.hitVO.hity}),
    hurt:J.narutoHurt,effect:J.effect,gapBefore:0,victimFrame:victim.frame,attackerFrame:attacker.frame});
}

export function applyStockRukiaJ2Push(a,push){return owned.has(a)&&isStockRukiaPushForOwner(push,a)?action({...a,x:push.xA}):null;}
export function applyStockRukiaJ2GuardWallRecoil(a,v,c){
 const vec2X=stockRukiaJ2GuardWallRecoil(a,v,c);return vec2X===null?a:action({...a,vec2X});
}
