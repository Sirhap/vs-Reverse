// Original #642 S+U: frame308 movement/checker; checker transfers to 320 without damage.
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit,hasFirstIchigoGuardGrant,clearFirstIchigoGuard} from "./stock-guard.mjs";
const downUActionTag=Symbol("Original #642 S+U");
const hasIchigoDownUGrantFrame=a=>a?.[downUActionTag]===true&&a.active==="ichigo-down-u"&&a.actionLabel==="招21"&&a.actionState===11&&a.pose==="ground-u"&&(a.actorSymbol==null||a.actorSymbol===642)&&Number.isInteger(a.frame)&&a.frame>=328&&a.frame<=340;
export const hasIchigoDownUGroundUGrant=a=>hasIchigoDownUGrantFrame(a)&&a.actionGrants?.zhao1==="招1";
export const hasIchigoDownUBishaGrant=(a,key="bisha")=>hasIchigoDownUGrantFrame(a)&&(key==="bisha"?a.actionGrants?.bisha==="必杀"&&a.actionGrants.bishaQi===100:key==="bishaSUPER"&&a.actionGrants?.bishaSUPER==="超必杀"&&a.actionGrants.bishaSUPERQi===300);
const F=Object.freeze,none=F({}),vo=F({id:"zh2",power:80,hitType:6,hitx:8,hity:-3,hurtTime:600,hurtType:0,isBreakDef:false,checkDirect:true});
const rect=(a,d,x,y)=>F({x:(20+x)/20,y:(-479+y)/20,width:1319*a/65536/20,height:810*d/65536/20});
const check=rect(79422,196598,-474,-1951),attack=rect(142454,196598,-460,-2011),body=readStockFirstJFrame("ichigo",1).body;
export const readIchigoDownUChecker=f=>Number.isInteger(f)&&f>=308&&f<=318?check:null;
export const readIchigoDownUAttack=f=>Number.isInteger(f)&&f>=321&&f<=323?attack:null;
export const readIchigoDownUBody=f=>Number.isInteger(f)&&f>=306&&f<=340?body:null;
export function enterIchigoDownU(a,input,{enabled}={}){
 const guard=hasFirstIchigoGuardGrant(a);
 if(enabled!==true||a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||!input?.down||!input.skill||!guard&&(input.up||input.left||input.right||input.attack||input.jump||input.super||input.assist)||
  !(guard||(a.active==="move"&&a.actionState===0&&a.pose==="idle")||a.active==="attack"&&a.actionGrants?.zhao2==="招2"&&(a.actionLabel==="砍2"&&a.frame>=152&&a.frame<160||a.actionLabel==="砍3"&&a.frame>=173&&a.frame<=183)))return null;
 return {...a,...(guard?clearFirstIchigoGuard():{}),[downUActionTag]:true,active:"ichigo-down-u",pose:"ground-u",frame:306,actionLabel:"招2",actionState:11,vecX:0,vecY:0,dampingX:0,dampingY:0,actionGrants:none,downUCue:null,downULaunch:false,downUChecker:false,downUTriggered:false,downUShadow:false,j2Active:false,j3Active:false,j3Sound:null,swingFrame:null,attackEvent:306};
}
function targetBody(v){
 if(v?.id!=="naruto"||!v.alive||v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame);
 return readNarutoSecondJTargetBody(v.frame)??readStockFirstJFrame("naruto",v.frame)?.body??(v.pose==="walk"?readStockFirstJFrame("naruto",1).body:null);
}
export function readIchigoDownUContactChecker(a,b){
 if(a?.active!=="ichigo-down-u"||!a.downUChecker||a.cachedBodyFrame!==a.frame||!readIchigoDownUChecker(a.frame)||!targetBody(b))return null;
 return stockSecondJIntersection(stockSecondJWorldRect(check,a),stockSecondJWorldRect(targetBody(b),b));
}
export function advanceIchigoDownU(a,{animation=false,target,speedPlus=.5,entered=false}={}){
 const vx=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-(a.dampingX??0)*speedPlus/.5);
 let s={...a,vecX:vx,downUCue:null,downULaunch:false,downUTriggered:false};
 // Native source checker is evaluated on every gameplay callback against last rendered target body, after old motion.
 if(readIchigoDownUContactChecker(s,target))s={...s,frame:320,actionLabel:"招21",actionGrants:none,vecX:0,vecY:0,dampingX:3.6,downUChecker:false,downUShadow:false,downUTriggered:true,downUCue:290};
 if(!animation)return s;
 const frame=s.frame+1;if(frame===341)return {...s,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,dampingX:0,downUChecker:false,downUShadow:false,actionGrants:none};
 const start=frame===308,follow=frame===320;
 return {...s,frame,cachedBodyFrame:frame,attackEvent:entered?306:null,
  ...(frame===307?{qi:Math.min(300,(s.qi??0)+10)}:{}),...(start?{vecX:18*s.facing,dampingX:0,downUChecker:true,downUShadow:true,downULaunch:true}:{}),
  ...(follow?{actionLabel:"招21",dampingX:3.6,downUChecker:false,downUCue:290}:{}),...(frame===323?{downUShadow:false}:{}),
  actionGrants:frame>=328?F({bishaSUPER:"超必杀",bishaSUPERQi:300,bisha:"必杀",bishaQi:100,zhao3:"招3",zhao1:"招1"}):none};
}
const hits=new WeakSet();export const isIchigoDownUHit=h=>hits.has(h);
const valid=(a,id,symbol)=>a?.fighterId===id&&a.actorSymbol===symbol&&a.alive&&a.grounded&&!a.inAir&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&[1,-1].includes(a.facing);
const vulnerable=b=>b.cachedBodyFrame===b.frame&&b.canBeHit&&b.isAllowBeHit!==false&&b.hitGap===0&&b.allowLoseHP!==false&&b.defenseRate===1&&b.flatDefense===0&&b.hpMax===1000&&Number.isFinite(b.hp)&&b.hp>=0&&b.hp<=1000&&!b.hurtOverride&&!b.steel;
function contact(a,b,h,owner,target,marker,bodyRect){const hitRect=stockSecondJIntersection(stockSecondJWorldRect(marker,a),stockSecondJWorldRect(bodyRect,b));if(!hitRect)return null;
 return {id:h.id,hitVO:h,hitType:h.hitType,attacker:owner,target,sourceFrame:a.frame,rawDamage:h.power,hitRect,hitCenter:F({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hpBefore:b.hp,hurtVelocity:F({x:h.hitx*a.facing,y:h.hity<0?h.hity-(b.inAir?3:6):0}),ownerQiDelta:Math.min(15,h.power*.17),targetQiDelta:Math.min(20,h.power*.08)};}
export function resolveIchigoDownUHit(a,b){
 const marker=readIchigoDownUAttack(a?.frame);if(!marker||!valid(a,"ichigo",642)||a.active!=="ichigo-down-u"||a.actionState!==11||a.actionLabel!=="招21"||a.cachedBodyFrame!==a.frame||a.powerRate!==1||!(valid(b,"naruto",737)||b?.fighterId==="naruto"&&b.actorSymbol===737&&b.alive&&b.inAir===true&&["ichigo-j3-hurt","ichigo-up-j-hurt","ichigo-down-u-hurt"].includes(b.active)&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&[1,-1].includes(b.facing))||!vulnerable(b)||a.isTouchSide||b.isTouchSide)return null;
 const guarding=b.active==="guard"&&b.actionState===20&&b.defenseType===1,bdy=guarding?readStockGuardBody(b.frame):readNarutoSecondJTargetBody(b.frame);if(!bdy)return null;
 const c=contact(a,b,vo,"p1","p2",marker,bdy);if(!c)return null;
 if(guarding&&b.defenseActive===true&&!stockGuardRearHit(b,a)){
  const cost=16,broke=b.energy<cost,hpAfter=Math.max(0,b.hp-(broke?12:4));
  const out=F({...c,kind:broke?"break":"block",hpAfter,hpLost:b.hp-hpAfter,energyCost:cost,energyBefore:b.energy,energyAfter:Math.max(0,b.energy-cost),hitGap:4,holdAnimation:broke?42:5,vectorX:8*a.facing,dampingX:broke?.1:1,attackerQiGain:c.ownerQiDelta,victimQiGain:c.targetQiDelta,effectFacing:a.facing});hits.add(out);return out;
 }
 if(!guarding&&!((b.frame===1&&b.actionState===0&&b.actionLabel==="站立")||(b.actionState===21&&b.actionLabel==="被打")))return null;
 const hpAfter=Math.max(0,b.hp-80),out=F({...c,kind:"hit",hpAfter,hpLost:b.hp-hpAfter});hits.add(out);return out;
}
export function resolveIchigoDownUCounter(a,b){
 if(!valid(a,"naruto",737)||a.actionLabel!=="砍1"||a.actionState!==10||a.powerRate!==1||![132,133].includes(a.frame)||!valid(b,"ichigo",642)||b.active!=="ichigo-down-u"||!vulnerable(b)||!readIchigoDownUBody(b.frame))return null;
 const h=readStockFirstJHitVO("naruto"),marker=readStockFirstJFrame("naruto",a.frame)?.attack;if(!h||!marker)return null;const c=contact(a,b,h,"p2","p1",marker,body);if(!c)return null;const hpAfter=Math.max(0,b.hp-h.power);return F({...c,kind:"hit",hpAfter,hpLost:b.hp-hpAfter});
}
export function beginIchigoDownUAirHurt(v,h){
 if(!isIchigoDownUHit(h)||h.kind!=="hit")return null;
 return {...v,hp:h.hpAfter,active:"ichigo-down-u-hurt",pose:"hurt",actionState:21,actionLabel:"被打",frame:1033,cachedBodyFrame:null,hurtAge:0,hurtHold:21,hitGap:4,canBeHit:false,isAllowBeHit:false,vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:v.gravity??4,isApplyG:true,isFighter:true,isAlive:true,platformContact:v.platformContact??null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,justDefenseFrames:0};
}
