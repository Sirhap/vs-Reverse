import {stockRukiaJ3GuardWallRecoil} from "./stock-rukia-j1-guard.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {isStockRukiaMode40J3Pair} from "./stock-rukia-naruto-practice.mjs";
// Canonical Gigai #499: held neutral J2→J3 authored motion and clean hit geometry only.
// No attached art rendering, runtime heavy hit FX, voice playback or roster.
import {isStockRukiaJ2Action,isStockRukiaJ2FromSpawn,stepStockRukiaJ2} from "./stock-rukia-j2.mjs";
import {STOCK_RUKIA_WALK as walking} from "./stock-rukia-walk.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";

const pair=Object.freeze([142,143]),silent=Object.freeze([]);
const none=Object.freeze({});
export const STOCK_RUKIA_J3=Object.freeze({
  actorSymbol:499,fighterId:"rukia",label:"砍3",grantFrom:184,grantThrough:193,
  start:204,move:211,firstMarker:211,lastMarker:213,swingFrame:211,swingSoundIds:pair,
  grant1:216,grantSuper:220,grantZhao1:223,end:236,last:239,idleCallback:240,
  moveFactor:2,dampingFactor:.2,
  attack:Object.freeze({x:91/20,y:-687/20,width:1319*28864/65536/20,height:810*19556/65536/20}),
  hitVO:Object.freeze({id:"k3",power:80,hitType:3,hitx:8,hity:0,hurtTime:600,hurtType:0,isBreakDef:false}),
  hurt:Object.freeze({entry:1033,firstWarm:1034,last:1040,initialHold:21,resumeCallback:22,gap:4,dampingX:.1,dampingY:.5}),
  effect:Object.freeze({effectClass:"XG_qdjx",symbolId:651,soundClass:"snd_hit_heavy",soundId:9,
    blendMode:"add",randRotate:true,followFacing:false,freezeMs:400,defaultFreezeCounter:24,
    shine:Object.freeze({color:0xffffff,alpha:.2}),shake:Object.freeze({x:0,y:6,durationMs:400})}),
});
const J=STOCK_RUKIA_J3,owners=new WeakSet(),fromSpawn=new WeakSet();
const inRange=(f,l,r)=>Number.isInteger(f)&&f>=l&&f<=r;
function own(data,spawn=false){const v=Object.freeze(data);owners.add(v);if(spawn)fromSpawn.add(v);return v;}
export const isStockRukiaJ3Action=state=>owners.has(state);
export const isStockRukiaJ3FromSpawn=state=>fromSpawn.has(state);

export function enterStockRukiaJ3(j2,held={},{
  enabled=true,preempted=false,constrainedX,
}={}){
  if(!enabled||preempted||held.attack!==true||!isStockRukiaJ2Action(j2)||
     j2.pose!=="attack"||!inRange(j2.frame,J.grantFrom,J.grantThrough)||j2.actionGrants?.attack!==J.label||
     ["left","right","up","down","jump","dash","skill","super","assist"].some(key=>held[key]))return null;
  const spent=stepStockRukiaJ2(j2,{animation:false,constrainedX});
  return own({...spent,frame:J.start,actionLabel:J.label,actionState:10,vecX:0,dampingX:0,
    attackActive:false,attackMarker:false,actionGrants:none,swingSoundId:null,swingSoundIds:silent,
    chainEntrySpend:j2.vecX*walking.speedPlus},isStockRukiaJ2FromSpawn(spent));
}

export function stepStockRukiaJ3(prior,{animation=false,worldRan=true,constrainedX}={}){
  if(!owners.has(prior)||prior.pose!=="attack")throw new TypeError("Expected owned active Rukia J3");
  if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw new TypeError("Invalid constrained X");
  if(!worldRan)return prior;
  const sameOrigin=fromSpawn.has(prior)&&(constrainedX===undefined||constrainedX===prior.x);
  const secondary=prior.vec2X??0;
  const x=(constrainedX??prior.x)+(prior.vecX+secondary)*walking.speedPlus;
  const recoil=secondary?{vec2X:Math.sign(secondary)*Math.max(0,Math.abs(secondary)-.9)}:{};
  let vecX=Math.sign(prior.vecX)*Math.max(0,Math.abs(prior.vecX)-prior.dampingX);
  if(!animation)return own({...prior,...recoil,x,vecX,swingSoundIds:silent},sameOrigin);
  const frame=prior.frame+1;
  if(frame===J.idleCallback)return own({...prior,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,
    vecX:0,dampingX:0,attackMarker:false,actionGrants:none,swingSoundIds:silent});
  let dampingX=prior.dampingX,actionGrants=prior.actionGrants;
  if(frame===J.move){vecX=walking.speed*J.moveFactor*prior.facing;dampingX=walking.speed*J.dampingFactor;}
  if(frame===J.grant1)actionGrants=Object.freeze({skill1:"砍技1"});
  if(frame===J.grantSuper)actionGrants=Object.freeze({...actionGrants,bisha:"必杀",bishaSuper:"超必杀"});
  if(frame===J.grantZhao1)actionGrants=Object.freeze({...actionGrants,zhao1:"招1"});
  if(frame===J.end)actionGrants=none;
  return own({...prior,...recoil,x,vecX,dampingX,frame,actionState:frame<J.end?10:40,actionGrants,
    attackMarker:inRange(frame,J.firstMarker,J.lastMarker),swingSoundIds:frame===J.swingFrame?pair:silent},sameOrigin);
}

// Naruto's same marker placement at #737 F1033–1040 is independently
// authored; only actually warm hurt frames F1034–1040 enter this proof.
const standing=readStockFirstJFrame("naruto",1).body;
const hurtBody=readStockGuardBody(1018);
const contacts=new WeakSet();
export const isStockRukiaJ3Contact=value=>contacts.has(value);

export function resolveStockRukiaJ3Contact({attacker,victim,animationTick,opposingPair,counterContact}={}){
  if(!owners.has(attacker)||attacker.pose!=="attack"||attacker.actionState!==10||!attacker.attackMarker||
     animationTick!==true||opposingPair!==true||counterContact!==false||
     victim?.fighterId!=="naruto"||victim.actorSymbol!==737||victim.alive!==true||victim.grounded!==true||
     victim.cachedBodyFrame!==victim.frame||victim.hitGap!==0||victim.canBeHit!==true||victim.allowLoseHP!==true||
     victim.defending!==false||victim.steel!==false||victim.hurtOverride!==false||
     victim.defenseRate!==1||victim.flatDefense!==0||victim.hpMax!==1000||
     !Number.isFinite(victim.hp)||victim.hp<0||victim.hp<=J.hitVO.power&&!isStockRukiaMode40J3Pair(attacker,victim)||victim.hp>victim.hpMax)return null;
  const body=victim.frame===1&&victim.actionState===0&&victim.actionLabel==="站立"?standing:
    inRange(victim.frame,J.hurt.firstWarm,J.hurt.last)&&victim.actionState===21&&victim.actionLabel==="被打"?hurtBody:null;
  const hitRect=stockSecondJIntersection(stockSecondJWorldRect(J.attack,attacker),stockSecondJWorldRect(body,victim));
  if(!hitRect)return null;
  const receipt=Object.freeze({hitVO:J.hitVO,hitType:J.hitVO.hitType,rawDamage:J.hitVO.power,
    hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-J.hitVO.power),hpLost:Math.min(victim.hp,J.hitVO.power),hitRect,
    hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hurtVelocity:Object.freeze({x:J.hitVO.hitx*attacker.facing,y:J.hitVO.hity}),
    hurt:J.hurt,effect:J.effect,gapBefore:0,victimFrame:victim.frame,attackerFrame:attacker.frame});
  contacts.add(receipt);
  return receipt;
}

export function applyStockRukiaJ3Push(a,push){return owners.has(a)&&isStockRukiaPushForOwner(push,a)?own({...a,x:push.xA}):null;}
export function applyStockRukiaJ3GuardWallRecoil(a,v,c){
 const vec2X=stockRukiaJ3GuardWallRecoil(a,v,c);return vec2X===null?a:own({...a,vec2X});
}
