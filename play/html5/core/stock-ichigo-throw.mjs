// Source-bound #642 摔1 / 摔2; each opening and finish uses an independent strict marker.
import {stockSecondJWorldRect,stockSecondJIntersection,NARUTO_STOPPED_HURT_BODY} from "./stock-second-j.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
const freeze=Object.freeze;
const rect=(a,d,x,y)=>freeze({x:(20+x)/20,y:(y-479)/20,width:1319*a/65536/20,height:810*d/65536/20});
const markers=freeze({406:rect(17339,67478,25,-367),407:rect(17339,67478,25,-367),
  411:rect(20036,67478,1,-367),412:rect(20036,67478,1,-367),
  448:rect(17339,67478,25,-367),449:rect(17339,67478,25,-367),
  453:rect(48851,121010,30,-1169),454:rect(48851,121010,30,-1169)});
const vo=(id,power,hitType,hitx)=>freeze({id,power,hitType,hitx,hity:0,hurtTime:1000,hurtType:0,isBreakDef:hitType===11,checkDirect:true});
const opening=vo("sh1",0,11,0),finish=vo("sh12",50,3,5),opening2=vo("sh2",0,11,0),
  finish2=freeze({...vo("sh22",150,6,10),hity:-10,hurtTime:0,hurtType:1});
const launched=new WeakMap();
export const isIchigoThrow2Hit=(hit,target)=>launched.has(hit)&&launched.get(hit)===target;
export const ichigoThrow2Body=rect(22012,72356,-126,-416);
export function enterIchigoThrow(a,kind=1){
  const second=kind===2,frame=second?447:405;
  return {...a,active:"ichigo-throw",pose:"attack",frame,actionState:11,actionLabel:second?"摔2":"摔1",
    ...(second?{trainingCatchU:"spent"}:{trainingCatch:"spent"}),vecX:0,vecY:0,dampingX:0,dampingY:0,canBeHit:true,cachedBodyFrame:null,attackEvent:frame};
}
export function stepIchigoThrow(a,animation){
  // Ground motion paid by the parent before this callback. Original damping
  // is applied on each world render, not each 30Hz actor animation.
  const s={...a,throwCue:false,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-(a.dampingX??0))};
  if(!animation)return s;
  const frame=a.frame+1;
  const second=a.actionLabel==="摔2";
  if(frame===(second?466:423))return {...s,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,dampingX:0};
  return {...s,frame,cachedBodyFrame:frame,...(frame===(second?448:406)?{qi:Math.min(300,(s.qi??0)+(second?20:10))}:{}),
    ...(frame===(second?451:410)?{throwCue:second?146:84}:{}),...(frame===(second?453:411)?{vecX:6*a.facing,dampingX:1.2}:{})};
}
export function ichigoThrowBody(a){return a.active==="ichigo-throw"?(a.actionLabel==="摔2"?ichigoThrow2Body:readStockFirstJFrame("ichigo",1).body):null;}
// #642 stopped F777 and F778 have identical original depth52 bdmn #16 MATRIX (23976,0,0,67456,-166,-385).
export function throwHeldBody(a){return a.active!=="throw-held"?null:a.id==="ichigo"&&a.frame===777?readIchigoNarutoJ1TargetBody(778):a.frame===1033?NARUTO_STOPPED_HURT_BODY:null;}
export function resolveIchigoThrowHit(a,b){
  const marker=markers[a.frame];
  if(a.active!=="ichigo-throw"||a.cachedBodyFrame!==a.frame||!marker||!a.alive||!b.alive||
     !a.grounded||!b.grounded||!b.canBeHit||b.cachedBodyFrame!==b.frame||!b.body||
     a.isTouchSide||b.isTouchSide||b.steel||b.hurtOverride||b.hp<0||b.hp>1000)return null;
  const second=a.actionLabel==="摔2",first=a.frame<(second?452:410),h=second?(first?opening2:finish2):(first?opening:finish);
  // Source catch bypasses active guard. The second marker is not a scripted
  // injury: if the target escaped, normal body geometry still decides.
  if(!first&&b.active==="guard")return null;
  const attackRect=stockSecondJWorldRect(marker,a),bodyRect={left:b.body.x,right:b.body.x+b.body.width,top:b.body.y,bottom:b.body.y+b.body.height};
  const hitRect=stockSecondJIntersection(attackRect,bodyRect);if(!hitRect)return null;
  const hpAfter=Math.max(0,b.hp-h.power);
  const contact=freeze({type:"stock-ichigo-throw-hit",kind:"hit",id:h.id,attacker:"p1",target:"p2",
    sourceFrame:a.frame,victimFrame:b.frame,hitVO:h,hitType:h.hitType,attackRect:freeze(attackRect),bodyRect:freeze(bodyRect),hitRect,
    hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hpBefore:b.hp,hpAfter,hpLost:b.hp-hpAfter,rawDamage:h.power,ownerQiDelta:Math.min(15,h.power*.17),targetQiDelta:Math.min(20,h.power*.08),
    hurtVelocity:freeze({x:h.hitx*a.facing,y:h.hity<0?h.hity-6:0}),effect:freeze({symbolId:first?397:second?507:651,soundId:first?25:second?29:9,freezeMs:400}),bypassedGuard:first&&b.defenseActive===true});
  if(h===finish2)launched.set(contact,b);return contact;
}
export function beginIchigoThrowHeld(v,{exactResume=false}={}){
  return {...v,active:"throw-held",pose:"hurt",actionState:21,actionLabel:"被打",frame:v.id==="ichigo"?777:1033,childFrame:0,cachedBodyFrame:null,
    ...(v.active==="naruto-throw1"?{narutoThrow1:null,narutoThrow1Pack:null}:{}),
    ...(exactResume?{exactThrowResume:true,throwResumePending:false,isAllowBeHit:false,steelBody:false,dampingX:0,dampingY:0}:{}),
    hurtAge:0,hitGap:4,canBeHit:false,vecX:0,vecY:0,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null};
}
export function stepIchigoThrowHeld(a,animation){
  if(!animation)return a;
  const age=a.hurtAge+1;
  if(age===34)return {...a,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",hitGap:0,canBeHit:!a.exactThrowResume,
    ...(a.exactThrowResume?{exactThrowResume:false,throwResumePending:true,isAllowBeHit:false}:{})};
  return {...a,hurtAge:age,cachedBodyFrame:a.frame,hitGap:Math.max(0,4-age),canBeHit:age>=4,
    ...(a.exactThrowResume?{isAllowBeHit:age>=4}:{})};
}
