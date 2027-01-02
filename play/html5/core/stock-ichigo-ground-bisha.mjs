// Original #642 ordinary 必杀. This clock does not advance the opposing fighter during justRenderAnimate.
import {hasIchigoFloorDashBishaGrant} from "./stock-ground-dash.mjs";
import {hasIchigoDownUBishaGrant} from "./stock-ichigo-down-u.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stockGuardRearHit} from "./stock-guard.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
const F=Object.freeze,owners=new WeakMap(),shots=new WeakMap();
const own=(map,p,s)=>{const v=F(s);map.set(v,p);return v;};
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export const isIchigoGroundBishaAction=(s,p)=>!!s&&owners.has(s)&&(!p||owners.get(s)===p);
export const isIchigoGroundBishaShot=(s,p)=>!!s&&shots.has(s)&&(!p||shots.get(s)===p);
export function enterIchigoGroundBisha(pack,a,input,{enabled=false,animation=false,constrainedX=a?.x}={}){
 if(!isOriginalIchigoGroundBisha(pack)||!enabled||a?.id!=="ichigo"||a.slot!=="p1"||a.alive!==true||!a.grounded||a.inAir||a.actorSymbol!=null&&a.actorSymbol!==642||![1,-1].includes(a.facing)||
  ![constrainedX,a.y,a.qi,a.vecX??0,a.vec2X??0].every(Number.isFinite)||a.qi<100||a.qi>300||!input?.super||input.up||input.down||input.assist)return null;
 const neutral=a.active==="move"&&["idle","walk"].includes(a.pose)&&a.actionState===0;
 const j1=a.active==="attack"&&a.actionState===10&&a.actionLabel==="砍1"&&a.frame>=135&&a.frame<=138&&a.actionGrants?.bisha==="必杀"&&a.actionGrants.bishaQi===100;
 const downU=hasIchigoDownUBishaGrant(a),dash=hasIchigoFloorDashBishaGrant(a);
 if(!neutral&&!j1&&!downU&&!dash)return null;
 // renderFloorAction checks horizontal throws before 必杀, but ordinary J/U and jump/dash after it.
 if(neutral&&(input.left||input.right)&&(input.attack||input.skill))return null;
 const v2=a.vec2X??0;
 return own(owners,pack,{frame:animation?487:486,x:constrainedX+((a.vecX??0)+v2)*.5,y:a.y,facing:a.facing,vecX:0,vec2X:damp(v2,.9),dampingX:0,qi:a.qi-100,
  actionState:12,casterOnly:false,cue:null,issuedAt:null,shine:null,from:j1?"j1":downU?"down-u":dash?"dash":a.pose});
}
export function stepIchigoGroundBisha(pack,s,{animation=false,worldRan=true,paused=false,constrainedX=s?.x}={}){
 if(!isOriginalIchigoGroundBisha(pack)||!isIchigoGroundBishaAction(s,pack)||s.frame<486||s.frame>=600||!Number.isFinite(constrainedX))return null;
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,cue:null,issuedAt:null,shine:null};
 if(!s.casterOnly){
  n.x=constrainedX+(s.vecX+s.vec2X)*.5;n.vecX=damp(s.vecX,s.dampingX);n.vec2X=damp(s.vec2X,.9);
 }
 if(animation){
  const f=++n.frame;
  if(f===488)n.casterOnly=true;if(f===516)n.casterOnly=false;
  if([517,527,549].includes(f)){n.vecX=3*n.facing;n.dampingX=.3;}
  if(pack.cue(f))n.cue=f;
  if(pack.marker(f)){n.issuedAt=f;n.shine=9697014;}
  if(f===580)n.actionState=40;
  if(f===600){n.frame=1;n.actionState=0;n.vecX=0;n.dampingX=0;}
 }
 return own(owners,pack,n);
}
export function fireIchigoGroundBishaShot(pack,actor){
 if(!isOriginalIchigoGroundBisha(pack)||!isIchigoGroundBishaAction(actor,pack)||actor.issuedAt!==actor.frame)return null;
 const m=pack.marker(actor.frame);if(!m)return null;
 const big=m.id===340,v=big?20:10,f=actor.facing;
 return own(shots,pack,{issuedAt:actor.frame,symbol:m.id,frame:1,phase:"flight",facing:f,x:actor.x+m.matrix[4]/20*f+1,y:actor.y+(m.matrix[5]-479)/20,
  vx:v*f,add:big?4:2,max:big?30:20,hp:big?300:100,hpMax:big?300:100,ttl:3600});
}
export function advanceIchigoGroundBishaShot(pack,s,{animation=false,worldRan=true,stage}={}){
 if(!isOriginalIchigoGroundBisha(pack)||!isIchigoGroundBishaShot(s,pack)||!stage||![stage.left,stage.right,stage.bottom,stage.playerBottom].every(Number.isFinite))return null;
 if(!worldRan)return s;
 let n={...s};if(n.phase==="flight"){
  n.x+=n.vx*.5;n.vx=n.facing*Math.min(n.max,n.vx*n.facing+n.add*.5);
  if(--n.ttl<=0)return null;
  if(n.y>stage.playerBottom){n.phase="hit";n.frame=n.symbol===340?36:5;}
  else if(n.x<stage.left-20||n.x>stage.right+20||n.y>stage.bottom+20)return null;
 }
 if(animation){
  n.frame++;if(n.phase==="flight"&&n.frame===(n.symbol===340?35:4))n.frame=1;
  if(n.phase==="hit"&&n.frame===(n.symbol===340?46:8))return null;
 }
 return own(shots,pack,n);
}
const hitRows=new WeakMap();
const small=F({id:"bs1",power:80,hitType:5,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,checkDirect:true});
const large=F({id:"bs",power:240,hitType:5,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:false,checkDirect:true});
export const readIchigoGroundBishaShotVO=s=>s?.symbol===340?large:s?.symbol===107?small:null;
export function readIchigoGroundBishaShotOverlap(pack,s,body){
 if(!isOriginalIchigoGroundBisha(pack)||!isIchigoGroundBishaShot(s,pack)||s.phase!=="flight")return null;
 return stockSecondJIntersection(stockSecondJWorldRect(pack.shotBody(s.issuedAt),s),body);
}
export function stopIchigoGroundBishaShot(pack,s){
 if(!isOriginalIchigoGroundBisha(pack)||!isIchigoGroundBishaShot(s,pack)||s.phase!=="flight")return null;
 return own(shots,pack,{...s,phase:"hit",frame:s.symbol===340?36:5});
}
export const isIchigoGroundBishaHit=(c,target)=>hitRows.has(c)&&(!target||hitRows.get(c)===target);
export function resolveIchigoGroundBishaContact(pack,s,target,owner,{animation=false,stage,mode=40}={}){
 if(!animation||mode!==40||stage!==XIANSHI_STAGE||!isOriginalIchigoGroundBisha(pack)||!isIchigoGroundBishaShot(s,pack)||s.phase!=="flight"||owner?.id!=="ichigo"||owner.slot!=="p1")return null;
 const local=readIchigoProjectileTargetBody(target);if(!local)return null;
 const overlap=stockSecondJIntersection(stockSecondJWorldRect(pack.shotBody(s.issuedAt),s),stockSecondJWorldRect(local,target));if(!overlap)return null;
 const big=s.symbol===340,vo=big?large:small,x=vo.hitx*s.facing,guard=target.active==="guard"&&target.defenseActive===true&&!stockGuardRearHit(target,s);
 const stamina=vo.power/5,broken=guard&&target.energy<stamina,damage=guard?vo.power*(broken?.15:.05):vo.power,hpAfter=Math.max(0,target.hp-damage);
 const hit=F({id:vo.id,kind:guard?(broken?"break":"block"):"hit",hitType:5,hitVO:vo,attacker:"p1",target:"p2",sourceFrame:s.frame,sourceActorFrame:owner.frame,issuedAt:s.issuedAt,
  hitRect:overlap,hitCenter:F({x:overlap.x+overlap.width/2,y:overlap.y+overlap.height/2}),rawDamage:vo.power,hpBefore:target.hp,hpAfter,hpLost:target.hp-hpAfter,
  ownerQiDelta:vo.power*.1,targetQiDelta:Math.min(20,vo.power*.08),hurtVelocity:F({x,y:target.inAir?-3:0}),
  ...(guard?{energyBefore:target.energy,energyAfter:Math.max(0,target.energy-stamina),energyCost:stamina,holdAnimation:broken?42:10,hitGap:big?(broken?10:8):4,vectorX:x,dampingX:broken?.1:1,effectFacing:s.facing,victimQiGain:Math.min(20,vo.power*.08)}:{})});
 hitRows.set(hit,target);return F({hit,shot:own(shots,pack,{...s,phase:"hit",frame:big?36:5})});
}
