// F2 #642 floor S+I. Paid actionState 13; true focus-one and two flashes belong to its own timeline.
import {hasIchigoFloorDashBishaGrant} from "./stock-ground-dash.mjs";
import {isOriginalIchigoSuperBisha} from "./original-stock-ichigo-super-bisha.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stockGuardRearHit,hasFirstIchigoGuardGrant} from "./stock-guard.mjs";
const F=Object.freeze,owners=new WeakMap(),hits=new WeakMap(),seal=(p,s)=>{owners.set(s,p);return F(s);},damp=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.9);
export const isIchigoSuperBishaAction=(s,p)=>owners.has(s)&&(!p||p===owners.get(s))&&isOriginalIchigoSuperBisha(owners.get(s));
export const readIchigoSuperBishaBody=s=>isIchigoSuperBishaAction(s)&&s.bodyWarm?owners.get(s).body(s.frame):null;
export function enterIchigoSuperBisha(pack,a,input,{enabled=false,animation=false,constrainedX=a?.x}={}){
 const guard=hasFirstIchigoGuardGrant(a);
 if(!enabled||!isOriginalIchigoSuperBisha(pack)||a?.id!=="ichigo"||a.slot!=="p1"||a.actorSymbol!=null&&a.actorSymbol!==642||a.alive!==true||!a.grounded||a.inAir||
  ![constrainedX,a.y,a.vecX??0,a.vec2X??0].every(Number.isFinite)||a.qi!==300||![1,-1].includes(a.facing)||!input?.down||!input.super||!guard&&input.up||input.assist)return null;
 // setAllAct in idle provides SUPER; setMoveAction in a walk does not.
 const stand=a.active==="move"&&a.pose==="idle"&&a.actionState===0;
 const grant=a.actionGrants?.bishaSUPER==="超必杀"&&a.actionGrants.bishaSUPERQi===300;
 const j2=grant&&a.active==="attack"&&a.actionLabel==="砍2"&&a.actionState===10&&a.frame>=152&&a.frame<=159;
 const downU=grant&&a.active==="ichigo-down-u"&&a.actionLabel==="招21"&&a.frame>=328&&a.frame<=340;
 const dash=hasIchigoFloorDashBishaGrant(a);
 if(!stand&&!j2&&!downU&&!dash&&!guard||!j2&&!downU&&!dash&&!guard&&(input.jump||input.attack||input.skill||input.dash))return null;
 const v=a.vec2X??0;return seal(pack,{frame:animation?672:671,x:constrainedX+((a.vecX??0)+v)*.5,y:a.y,facing:a.facing,vec2X:damp(v),qi:0,actionState:13,
  casterOnly:false,focusOne:false,bodyWarm:animation,overlayChild:1,sound:null,shines:null,from:stand?"stand":j2?"j2":dash?"dash":guard?"guard":"down-u"});
}
export function stepIchigoSuperBisha(pack,s,{worldRan=true,animation=false,paused=false,constrainedX=s?.x}={}){
 if(!isIchigoSuperBishaAction(s,pack)||s.frame===1||!Number.isFinite(constrainedX))return null;
 if(paused||!s.casterOnly&&!worldRan)return s;
 const n={...s,sound:null,shines:null};if(!s.casterOnly){n.x=constrainedX+s.vec2X*.5;n.vec2X=damp(s.vec2X);}
 if(animation){const f=++n.frame;n.bodyWarm=!!pack.body(f);
  if(f===674){n.casterOnly=true;n.focusOne=true;n.sound=4;}if(f===675)n.sound=410;
  if(f===690){n.casterOnly=false;n.focusOne=false;}if(f===695){n.sound=432;n.shines=F([9697014,16777215]);}
  if(f>=695&&f<=720)n.overlayChild=(f-695)%2+1;
  if(f===720)n.actionState=40;if(f===728){n.frame=1;n.bodyWarm=true;n.actionState=0;}
 }
 return seal(pack,n);
}
export const isIchigoSuperBishaHit=(h,v)=>hits.has(h)&&(!v||v===hits.get(h));
const vo=F({id:"cbs",power:450,hitType:5,hitx:40,hity:0,hurtTime:0,hurtType:1,isBreakDef:false,checkDirect:true});
export function probeIchigoSuperBishaHit(pack,s,v,{animation=false}={}){
 if(!animation||!isIchigoSuperBishaAction(s,pack)||s.casterOnly||!s.bodyWarm||v?.isTouchSide)return null;
 const marker=pack.hit(s.frame),target=readIchigoProjectileTargetBody(v);if(!marker||!target)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(marker,s),stockSecondJWorldRect(target,v));if(!rect)return null;
 const guard=v.active==="guard"&&v.defenseActive===true&&!stockGuardRearHit(v,s),broken=guard&&v.energy<50;
 const hpAfter=Math.max(0,v.hp-(guard?(broken?67.5:22.5):450)),h=F({id:"cbs",kind:guard?(broken?"break":"block"):"hit",hitVO:vo,hitType:5,sourceFrame:s.frame,hitRect:rect,hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  attacker:"p1",target:"p2",hpBefore:v.hp,hpAfter,hpLost:v.hp-hpAfter,ownerQiDelta:0,targetQiDelta:20,
  ...(guard?{energyBefore:v.energy,energyAfter:Math.max(0,v.energy-50),energyCost:50,hitGap:broken?10:8,holdAnimation:broken?42:10,vectorX:(broken?10:40)*s.facing,dampingX:broken?.1:1,effectFacing:s.facing,victimQiGain:20}:{}),
  hurtVelocity:F({x:40*s.facing,y:v.inAir?-3:0})});hits.set(h,v);return h;
}
