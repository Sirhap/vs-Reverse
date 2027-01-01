// Source 上必杀 clock for the normal F2 #642. No autonomous cloned attacker or missile.
import {hasIchigoFloorDashBishaGrant} from "./stock-ground-dash.mjs";
import {isOriginalIchigoUpperBisha} from "./original-stock-ichigo-upper-bisha.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
import {stockGuardRearHit} from "./stock-guard.mjs";
const F=Object.freeze,owners=new WeakMap(),hits=new WeakMap(),damp=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.9);
const seal=(p,s)=>{owners.set(s,p);return F(s);};
export const isIchigoUpperBishaAction=(s,pack)=>owners.has(s)&&(!pack||owners.get(s)===pack)&&isOriginalIchigoUpperBisha(owners.get(s));
export const readIchigoUpperBishaBody=s=>isIchigoUpperBishaAction(s)&&s.bodyWarm?owners.get(s).body(s.frame):null;
export function enterIchigoUpperBisha(pack,a,i,{enabled=false,animation=false,constrainedX=a?.x}={}){
 if(!enabled||!isOriginalIchigoUpperBisha(pack)||a?.id!=="ichigo"||a.slot!=="p1"||a.actorSymbol!=null&&a.actorSymbol!==642||a.alive!==true||!a.grounded||a.inAir||
  ![constrainedX,a.y,a.qi,a.vecX??0,a.vec2X??0].every(Number.isFinite)||a.qi<100||a.qi>300||![1,-1].includes(a.facing)||!i?.super||!i.up||i.down||i.assist)return null;
 const neutral=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
 const upJ=a.active==="ichigo-up-j"&&a.actionState===40&&a.actionLabel==="砍技2"&&a.frame>=259&&a.frame<=264&&a.actionGrants?.bishaUP==="上必杀"&&a.actionGrants.bishaUPQi===100;
 const dash=hasIchigoFloorDashBishaGrant(a);
 if(!neutral&&!upJ&&!dash)return null;
 // Horizontal attack/skill retains the earlier throw check in renderFloorAction.
 if(neutral&&(i.left||i.right)&&(i.attack||i.skill))return null;
 const v2=a.vec2X??0;return seal(pack,{frame:animation?618:617,x:constrainedX+((a.vecX??0)+v2)*.5,y:a.y,vec2X:damp(v2),facing:a.facing,
  qi:a.qi-100,actionState:12,casterOnly:false,bodyWarm:animation,overlayChild:1,sound:null,shine:null,from:upJ?"up-j":dash?"dash":a.pose});
}
export function stepIchigoUpperBisha(pack,s,{worldRan=true,animation=false,paused=false,constrainedX=s?.x}={}){
 if(!isIchigoUpperBishaAction(s,pack)||s.frame===1||!Number.isFinite(constrainedX))return null;
 if(paused||!s.casterOnly&&!worldRan)return s;
 const n={...s,sound:null,shine:null};if(!s.casterOnly){n.x=constrainedX+s.vec2X*.5;n.vec2X=damp(s.vec2X);}
 if(animation){
  const f=++n.frame;n.bodyWarm=!!pack.body(f);
  if(f===619){n.casterOnly=true;n.sound=8;}if(f===631)n.casterOnly=false;
  if(f===635)n.sound=329;if(f===636)n.sound=341;if(f===637)n.shine=9697014;
  if(f>=637&&f<=657)n.overlayChild=(f-637)%2+1;
  if(f===651)n.actionState=40;if(f===661){n.frame=1;n.actionState=0;n.bodyWarm=true;}
 }
 return seal(pack,n);
}
export const isIchigoUpperBishaHit=(c,target)=>hits.has(c)&&(!target||hits.get(c)===target);
const vo=F({id:"sbs",power:250,hitType:5,hitx:3,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false,checkDirect:true});
// Strict source body aperture; side-wall bodies need a separately verified layout.
export function probeIchigoUpperBishaHit(pack,s,v,{animation=false}={}){
 if(!animation||!isIchigoUpperBishaAction(s,pack)||s.casterOnly||!s.bodyWarm||v?.isTouchSide)return null;
 const marker=pack.hit(s.frame),target=readIchigoProjectileTargetBody(v);if(!marker||!target)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(marker,s),stockSecondJWorldRect(target,v));if(!rect)return null;
 const guard=v.active==="guard"&&v.defenseActive===true&&!stockGuardRearHit(v,s),broken=guard&&v.energy<50;
 const hpAfter=Math.max(0,v.hp-(guard?(broken?37.5:12.5):250)),h=F({kind:guard?(broken?"break":"block"):"hit",id:"sbs",hitVO:vo,hitType:5,sourceFrame:s.frame,hitRect:rect,hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  attacker:"p1",target:"p2",hpBefore:v.hp,hpAfter,hpLost:v.hp-hpAfter,ownerQiDelta:0,targetQiDelta:20,...(guard?{energyBefore:v.energy,energyAfter:Math.max(0,v.energy-50),energyCost:50,hitGap:broken?10:8,holdAnimation:broken?42:10,vectorX:(broken?5:3)*s.facing,dampingX:broken?.1:1,effectFacing:s.facing,victimQiGain:20}:{}),hurtVelocity:F({x:3*s.facing,y:v.inAir?-11:-14})});
 hits.set(h,v);return h;
}
