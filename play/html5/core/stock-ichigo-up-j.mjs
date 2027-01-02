// Original normal #642 W+J (砍技2). Each source marker may contact only with warm strict rectangles and native hit gap.
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
const upJTag=Symbol("Original #642 W+J");
export const hasIchigoUpJJumpGrant=a=>a?.[upJTag]===true&&a.active==="ichigo-up-j"&&a.actionLabel==="砍技2"&&a.actionState===40&&Number.isInteger(a.frame)&&a.frame>=259&&a.frame<=264&&a.actionGrants?.jump==="跳";
const F=Object.freeze,none=F({}),first=F({id:"kj21",power:20,hitType:1,hitx:1,hity:0,hurtTime:100,hurtType:0,isBreakDef:false,checkDirect:true}),last=F({id:"kj2",power:60,hitType:4,hitx:1,hity:-10,hurtTime:500,hurtType:0,isBreakDef:false,checkDirect:true});
const r=(a,d,x,y)=>F({x:(20+x)/20,y:(-479+y)/20,width:1319*a/65536/20,height:810*d/65536/20});
const low=r(124910,67343,-1342,-902),high=r(150791,243654,-1591,-2531),body=readStockFirstJFrame("ichigo",1).body;
export const readIchigoUpJAttack=f=>f>=243&&f<=248?low:f>=249&&f<=252?high:null;
export const readIchigoUpJBody=f=>Number.isInteger(f)&&f>=238&&f<=264?body:null;
// Shared immutable source HitVO, no victim/pair authority implied.
export const readIchigoUpJHitVO=f=>Number.isInteger(f)&&f>=243&&f<=252?(f<249?first:last):null;
// Active source-state tag can only be installed by enterIchigoUpJ. The
// Arcade host separately checks its signed pack, battle and strike receipt.
export const ownsIchigoUpJState=a=>a?.[upJTag]===true&&a.id==="ichigo"&&a.actorSymbol===642&&a.slot==="p1"&&a.alive===true&&a.grounded===true&&!a.inAir&&
 a.active==="ichigo-up-j"&&a.pose==="attack"&&a.actionLabel==="砍技2"&&Number.isInteger(a.frame)&&a.frame>=238&&a.frame<=264&&a.actionState===(a.frame<254?11:40);
export function readIchigoUpJSourceMarker(a){
 if(!ownsIchigoUpJState(a)||a.cachedBodyFrame!==a.frame)return null;
 const hitVO=readIchigoUpJHitVO(a.frame);return hitVO?F({attack:readIchigoUpJAttack(a.frame),hitVO}):null;
}

export function enterIchigoUpJ(a,input,{enabled}={}){
 if(enabled!==true||a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||!input?.up||!input.attack||input.down||input.jump||input.super||input.assist||
  !((a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose))||a.active==="attack"&&a.actionLabel==="砍2"&&a.frame>=152&&a.frame<160&&a.actionGrants?.skill2==="砍技2"))return null;
 return {...a,[upJTag]:true,active:"ichigo-up-j",pose:"attack",frame:238,actionLabel:"砍技2",actionState:11,actionGrants:none,vecX:0,vecY:0,dampingX:0,dampingY:0,upJCue:null,upJShine:false,j2Active:false,swingFrame:null,attackEvent:238};
}
export function advanceIchigoUpJ(a,{animation=false,entered=false}={}){
 const s={...a,upJCue:null,upJShine:false};if(!animation)return s;
 const frame=a.frame+1;if(frame===265)return {...s,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",actionGrants:none};
 return {...s,frame,cachedBodyFrame:frame,actionState:frame>=254?40:11,actionGrants:frame>=259?F({bishaUP:"上必杀",bishaUPQi:100,jump:"跳"}):none,
  ...(frame===239?{qi:Math.min(300,(a.qi??0)+10)}:{}),upJCue:frame===239?221:frame===244?230:null,upJShine:frame===250,attackEvent:entered?238:null};
}
const hits=new WeakSet();export const isIchigoUpJHit=h=>hits.has(h);
const valid=(a,id,symbol)=>a?.fighterId===id&&a.actorSymbol===symbol&&a.alive&&a.grounded&&!a.inAir&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&[1,-1].includes(a.facing);
const vulnerable=b=>b.cachedBodyFrame===b.frame&&b.canBeHit&&b.isAllowBeHit!==false&&b.hitGap===0&&b.allowLoseHP!==false&&b.defenseRate===1&&b.flatDefense===0&&b.hpMax===1000&&Number.isFinite(b.hp)&&b.hp>=0&&b.hp<=1000&&!b.hurtOverride&&!b.steel;
function contact(a,b,h,owner,target,marker,bodyRect){const hitRect=stockSecondJIntersection(stockSecondJWorldRect(marker,a),stockSecondJWorldRect(bodyRect,b));if(!hitRect)return null;
 return {id:h.id,hitVO:h,hitType:h.hitType,attacker:owner,target,sourceFrame:a.frame,rawDamage:h.power,hitRect,hitCenter:F({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hpBefore:b.hp,hurtVelocity:F({x:h.hitx*a.facing,y:h.hity<0?h.hity-6:0}),ownerQiDelta:Math.min(15,h.power*.17),targetQiDelta:Math.min(20,h.power*.08)};}
export function resolveIchigoUpJHit(a,b){
 const marker=readIchigoUpJAttack(a?.frame);if(!marker||!valid(a,"ichigo",642)||a.active!=="ichigo-up-j"||a.actionState!==11||a.actionLabel!=="砍技2"||a.cachedBodyFrame!==a.frame||a.powerRate!==1||!valid(b,"naruto",737)||!vulnerable(b)||a.isTouchSide||b.isTouchSide)return null;
 const guarding=b.active==="guard"&&b.actionState===20&&b.defenseType===1;
 const bdy=guarding?readStockGuardBody(b.frame):readNarutoSecondJTargetBody(b.frame);if(!bdy)return null;
 const h=readIchigoUpJHitVO(a.frame);if(!h)return null;const c=contact(a,b,h,"p1","p2",marker,bdy);if(!c)return null;
 if(guarding&&b.defenseActive===true&&!stockGuardRearHit(b,a)){
  const cost=h.power/5,broke=b.energy<cost,hpAfter=Math.max(0,b.hp-h.power*(broke?.15:.05));
  const out=F({...c,kind:broke?"break":"block",hpAfter,hpLost:b.hp-hpAfter,energyCost:cost,energyBefore:b.energy,energyAfter:Math.max(0,b.energy-cost),hitGap:4,holdAnimation:broke?42:5,vectorX:(broke?5:h.hitx)*a.facing,dampingX:broke?.1:1,attackerQiGain:c.ownerQiDelta,victimQiGain:c.targetQiDelta,effectFacing:a.facing});hits.add(out);return out;
 }
 if(!guarding&&!((b.frame===1&&b.actionState===0&&b.actionLabel==="站立")||(b.actionState===21&&b.actionLabel==="被打")))return null;
 const hpAfter=Math.max(0,b.hp-h.power),out=F({...c,kind:"hit",hpAfter,hpLost:b.hp-hpAfter});hits.add(out);return out;
}
export function resolveIchigoUpJCounter(a,b){
 if(!valid(a,"naruto",737)||a.actionLabel!=="砍1"||a.actionState!==10||a.powerRate!==1||![132,133].includes(a.frame)||!valid(b,"ichigo",642)||b.active!=="ichigo-up-j"||!vulnerable(b)||!readIchigoUpJBody(b.frame))return null;
 const h=readStockFirstJHitVO("naruto"),attack=readStockFirstJFrame("naruto",a.frame)?.attack;if(!h||!attack)return null;const c=contact(a,b,h,"p2","p1",attack,body);if(!c)return null;const hpAfter=Math.max(0,b.hp-h.power);return F({...c,kind:"hit",hpAfter,hpLost:b.hp-hpAfter});
}
export function beginIchigoUpJAirHurt(v,h){
 if(!isIchigoUpJHit(h)||h.id!=="kj2"||h.kind!=="hit")return null;
 return {...v,hp:h.hpAfter,active:"ichigo-up-j-hurt",pose:"hurt",actionState:21,actionLabel:"被打",frame:1033,cachedBodyFrame:null,hurtAge:0,hurtHold:18,hitGap:4,canBeHit:false,isAllowBeHit:false,vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:v.gravity??4,isApplyG:true,isFighter:true,isAlive:true,platformContact:v.platformContact??null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,justDefenseFrames:0};
}
