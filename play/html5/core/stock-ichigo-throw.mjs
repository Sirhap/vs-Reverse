// Source-bound #642 F405–422 摔1; the two hits are independent strict markers.
import {stockSecondJWorldRect,stockSecondJIntersection,NARUTO_STOPPED_HURT_BODY} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
const freeze=Object.freeze;
const rect=(a,d,x,y)=>freeze({x:(20+x)/20,y:(y-479)/20,width:1319*a/65536/20,height:810*d/65536/20});
const markers=freeze({406:rect(17339,67478,25,-367),407:rect(17339,67478,25,-367),
  411:rect(20036,67478,1,-367),412:rect(20036,67478,1,-367)});
const vo=(id,power,hitType,hitx)=>freeze({id,power,hitType,hitx,hity:0,hurtTime:1000,hurtType:0,isBreakDef:hitType===11,checkDirect:true});
const opening=vo("sh1",0,11,0),finish=vo("sh12",50,3,5);
export function enterIchigoThrow(a){
  return {...a,active:"ichigo-throw",pose:"attack",frame:405,actionState:11,actionLabel:"摔1",
    trainingCatch:"spent",vecX:0,vecY:0,dampingX:0,dampingY:0,cachedBodyFrame:null,attackEvent:405};
}
export function stepIchigoThrow(a,animation){
  // Ground motion paid by the parent before this callback. Original damping
  // is applied on each world render, not each 30Hz actor animation.
  const s={...a,throwCue:false,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-(a.dampingX??0))};
  if(!animation)return s;
  const frame=a.frame+1;
  if(frame===423)return {...s,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,dampingX:0};
  return {...s,frame,cachedBodyFrame:frame,...(frame===406?{qi:Math.min(300,(s.qi??0)+10)}:{}),
    ...(frame===410?{throwCue:true}:{}),...(frame===411?{vecX:6*a.facing,dampingX:1.2}:{})};
}
export function ichigoThrowBody(a){return a.active==="ichigo-throw"?readStockFirstJFrame("ichigo",1).body:null;}
export function throwHeldBody(a){return a.active==="throw-held"&&a.frame===1033?NARUTO_STOPPED_HURT_BODY:null;}
export function resolveIchigoThrowHit(a,b){
  const marker=markers[a.frame];
  if(a.active!=="ichigo-throw"||a.cachedBodyFrame!==a.frame||!marker||!a.alive||!b.alive||
     !a.grounded||!b.grounded||!b.canBeHit||b.cachedBodyFrame!==b.frame||!b.body||
     a.isTouchSide||b.isTouchSide||b.steel||b.hurtOverride||b.hp<0||b.hp>1000)return null;
  const first=a.frame<410,h=first?opening:finish;
  // Source catch bypasses active guard. The second marker is not a scripted
  // injury: if the target escaped, normal body geometry still decides.
  if(!first&&b.active==="guard")return null;
  const attackRect=stockSecondJWorldRect(marker,a),bodyRect={left:b.body.x,right:b.body.x+b.body.width,top:b.body.y,bottom:b.body.y+b.body.height};
  const hitRect=stockSecondJIntersection(attackRect,bodyRect);if(!hitRect)return null;
  const hpAfter=Math.max(0,b.hp-h.power);
  return freeze({type:"stock-ichigo-throw-hit",kind:"hit",id:h.id,attacker:"p1",target:"p2",
    sourceFrame:a.frame,victimFrame:b.frame,hitVO:h,hitType:h.hitType,attackRect:freeze(attackRect),bodyRect:freeze(bodyRect),hitRect,
    hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hpBefore:b.hp,hpAfter,hpLost:b.hp-hpAfter,rawDamage:h.power,ownerQiDelta:h.power*.17,targetQiDelta:h.power*.08,
    hurtVelocity:freeze({x:h.hitx*a.facing,y:0}),effect:freeze({symbolId:first?397:651,soundId:first?25:9,freezeMs:400}),bypassedGuard:first&&b.defenseActive===true});
}
export function beginIchigoThrowHeld(v){
  return {...v,active:"throw-held",pose:"hurt",actionState:21,actionLabel:"被打",frame:1033,cachedBodyFrame:null,
    hurtAge:0,hitGap:4,canBeHit:false,vecX:0,vecY:0,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null};
}
export function stepIchigoThrowHeld(a,animation){
  if(!animation)return a;
  const age=a.hurtAge+1;
  if(age===34)return {...a,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",hitGap:0,canBeHit:true};
  return {...a,hurtAge:age,cachedBodyFrame:1033,hitGap:Math.max(0,4-age),canBeHit:age>=4};
}
