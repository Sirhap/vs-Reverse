import {isStockRukiaMode40ThrowPair} from "./stock-rukia-naruto-practice.mjs";
// Zero-power Type11 grabs are real hit events, including 400ms freeze and
// stopped F1033. The finish is a second swept marker, not guaranteed damage.
import {readStockRukiaThrowMarker} from "./stock-rukia-throws.mjs";
import {NARUTO_STOPPED_HURT_BODY,readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {isStockNarutoPracticeGuard} from "./stock-rukia-j1-guard.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {makeStockNarutoLaunchedHurt} from "./stock-rukia-ground-launcher-hit.mjs";
import {isStockRukiaPushForTarget} from "./stock-rukia-body-pair.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
const freeze=Object.freeze,contacts=new WeakMap(),victims=new WeakSet(),spent=new WeakSet();
const hold=s=>{victims.add(s);return freeze(s);},snap=s=>freeze({x:s.x,y:s.y,facing:s.facing,frame:s.frame});
const vo=(id,power,hitType,hitx,hity,hurtType)=>freeze({id,power,hitType,hitx,hity,hurtTime:1000,hurtType,isBreakDef:hitType===11,checkDirect:true});
const vos=freeze({sh1:vo("sh1",0,11,0,0,0),sh2:vo("sh2",0,11,0,0,0),sh12:vo("sh12",50,3,5,-5,0),sh22:vo("sh22",150,5,15,0,1)});
const shikaiVos=freeze({sh1:vos.sh1,sh2:vos.sh2,sh12:vo("sh12",50,8,5,0,0),sh21:vo("sh21",50,1,5,-5,0),sh22:vo("sh22",100,8,10,-10,1)});
const fx=(symbolId,soundId,extra={})=>freeze({symbolId,soundId,freezeMs:400,defaultFreezeCounter:24,...extra});
const heavy=freeze({blendMode:"add",randomRotation:true,shake:freeze({y:6}),shine:freeze({color:16777215,alpha:.2})});
const effects=freeze({11:fx(397,25,{blendMode:"normal"}),3:fx(651,9,heavy),5:fx(679,6,heavy),1:fx(519,27,{blendMode:"add",randRotate:true,freezeMs:50,defaultFreezeCounter:3}),8:fx(765,13,{blendMode:"add",specialEffectId:"ice_ing",shine:freeze({color:0xa3e5f5,alpha:.2}),shake:freeze({y:6})})});
export const isStockRukiaThrowHit=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c).v===v);
export function stockThrowWallRecoil(c,a){const q=contacts.get(c);return q?.a===a&&q.wall?Math.max(-20,Math.min(20,-c.hitVO.hitx*a.facing*1.4)):null;}
export function resolveStockRukiaThrowHit({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const marker=readStockRukiaThrowMarker(a),shikai=a?.actorSymbol===952,airFinal=shikai&&[569,570].includes(a.frame)&&stockThrowMidReaction.ownsVictim(v)&&v.inAir===true;
 if(!marker||animationTick!==true||opposingPair!==true||counterContact!==false||v?.fighterId!=="naruto"||v.actorSymbol!==737||
  !airFinal&&(v.grounded!==true||v.inAir===true||!(v.y===stage.playerBottom||stage.floors.some(f=>stageFloorHitTest(f,v.x,v.y,5)&&v.y===f.y)))||
  !v.alive||!v.canBeHit||v.hitGap!==0||v.cachedBodyFrame!==v.frame||v.steel!==false||v.hurtOverride!==false||!v.allowLoseHP||
  v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000)return null;
 const opening=shikai?[533,534,558,559].includes(a.frame):a.frame<=482||a.frame>=511&&a.frame<=512,id=opening?a.throwId:a.throwId==="sh1"?"sh12":shikai&&a.frame<=567?"sh21":"sh22",h=(shikai?shikaiVos:vos)[id],guard=isStockNarutoPracticeGuard(v)&&v.actionState===20;
 let local;if(guard&&opening)local=readStockGuardBody(v.frame);
 else if(victims.has(v)&&v.phase==="throw-held"&&v.frame===1033)local=NARUTO_STOPPED_HURT_BODY;
 else if(!guard&&(v.frame===1&&v.actionState===0||v.frame>=1034&&v.frame<=1040&&v.actionState===21))local=readNarutoSecondJTargetBody(v.frame);
 if(!local||v.hp<=h.power&&!isStockRukiaMode40ThrowPair(a,v))return null; // Only a sealed Mode40 match may opt into nonlethal zero.
 const attackRect=stockSecondJWorldRect(marker,a),bodyRect=stockSecondJWorldRect(local,v),hitRect=stockSecondJIntersection(attackRect,bodyRect);if(!hitRect)return null;
 const c=freeze({type:"stock-rukia-throw-hit",kind:"hit",form:a.actorSymbol,hitVO:h,hitType:h.hitType,sourceFrame:a.frame,victimFrame:v.frame,
  attacker:snap(a),target:snap(v),attackRect:freeze(attackRect),bodyRect:freeze(bodyRect),hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
  hpBefore:v.hp,hpAfter:Math.max(0,v.hp-h.power),hpLost:Math.min(v.hp,h.power),rawDamage:h.power,ownerQiDelta:Math.min(15,h.power*.17),targetQiDelta:Math.min(20,h.power*.08),
  effect:effects[h.hitType],hurtVelocity:freeze({x:h.hitx*a.facing,y:h.hity-(v.inAir&&h.hity<=0?3:!v.inAir&&h.hity<0?6:0)}),bypassedGuard:guard&&v.defenseActive===true});
 contacts.set(c,{a,v,wall:v.isTouchSide===true&&Math.abs(a.x-v.x)<100});return c;
}
export const stockThrowJReaction=makeStockNarutoLaunchedHurt({matches:(c,v)=>isStockRukiaThrowHit(c,v)&&c.hitVO.id==="sh12",hurtTime:1000,heavy:true});
export const stockThrowMidReaction=makeStockNarutoLaunchedHurt({matches:(c,v)=>isStockRukiaThrowHit(c,v)&&c.form===952&&c.hitVO.id==="sh21",hurtTime:1000,heavy:false});
export function beginStockNarutoThrowHeld(v,c){
 if(!isStockRukiaThrowHit(c,v)||c.hitType!==11||spent.has(c))return null;spent.add(c);
 return hold({...v,id:"naruto",pose:"hurt",phase:"throw-held",actionLabel:"被打",actionState:21,frame:1033,hurtAge:0,
   hp:c.hpAfter,vecX:0,vecY:0,hitGap:4,canBeHit:false,cachedBodyFrame:null,defending:false,defenseActive:false,defenseHiting:false});
}
export function stepStockNarutoThrowHeld(v,animation){
 if(!victims.has(v)||v.phase!=="throw-held")throw TypeError("Expected owned #737 caught state");
 if(!animation)return v;const age=v.hurtAge+1;
 if(age===34)return hold({...v,pose:"idle",phase:"idle",frame:1,actionState:0,actionLabel:"站立",hitGap:0,cachedBodyFrame:null,canBeHit:false,idleFacingTicks:1,justDefenseFrames:6});
 return hold({...v,cachedBodyFrame:1033,hurtAge:age,hitGap:Math.max(0,4-age),canBeHit:age>=4});
}
export function pushStockNarutoThrowHeld(v,push){return victims.has(v)&&isStockRukiaPushForTarget(push,v)?hold({...v,x:push.xB}):null;}
