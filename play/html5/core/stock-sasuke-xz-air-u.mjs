// Signed #602 air U: rising start, downward source-loop and touch-floor branch.
// No generic projectile, fabricated body region or ground U substitution.
import {isOriginalSasukeXzAirU} from "./original-stock-sasuke-xz.mjs";
import {isStockSasukeXzAirJ} from "./stock-sasuke-xz-air-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);};
const hitVO=F({id:"tz",power:130,hitType:7,hitx:5,hity:10,hurtTime:0,hurtType:1,isBreakDef:false});
export const isStockSasukeXzAirU=s=>owned.has(s)&&["air-u","air-u-floor"].includes(s.phase);
const activeJump=s=>s&&["rise","midair","descent","fall"].includes(s.phase);
function advance(s,{animation}){
 let n={...s,soundFrame:null,shadowEvent:null,shine:null,touchFloor:false,looped:false};
 // The controller observes the stage contact from the world callback before
 // FighterMC.renderAnimate. F110 grants the floor label only after its own script.
 if(n.phase==="air-u"&&n.floorGrant&&!n.inAir){
  n={...n,phase:"air-u-floor",frame:139,actionLabel:"跳招2",vecX:0,vecY:0,controllerOnFloor:true,
   isApplyG:true,shadowActive:false,shadowEvent:"end",touchFloor:true,bodyWarm:false,
   floorGrant:false,airHitTimes:1,jumpTimes:2,childTick:1};
 }
 if(!animation)return own(n);
 ++n.frame;
 n.bodyWarm=true;
 if(n.phase==="air-u-floor")n.childTick=Math.min(16,n.childTick+1);
 switch(n.frame){
 case 100:case 103:case 140:n.soundFrame=n.frame;break;
 case 106:n.vecX=0;n.vecY=12;n.shadowActive=true;n.shadowEvent="start";break;
 case 110:n.floorGrant=true;n.shine=0x52bdf7;break;
 case 128:n.frame=112;n.actionLabel="跳招loop";n.looped=true;break;
 case 147:n.actionState=40;break;
 case 159:return own({...n,phase:"idle",frame:1,actionLabel:"站立",pose:"idle",actionState:0,childTick:0});
 }
 return own(n);
}
export function enterSasukeXzAirU(pack,actor,input,{animation=false,stage,camera,enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalSasukeXzAirU(pack)||actor?.id!=="sasuke_xz"||!actor.alive||input?.skill!==true)return null;
 const airJ=actor.active==="xz-air-j"&&isStockSasukeXzAirJ(actor.xzAirJ)&&actor.xzAirJ.frame>=82&&actor.xzAirJ.frame<=85;
 const jump=actor.active==="move"&&activeJump(actor.move?.jumpState)&&actor.xzAirJSpent!==true;
 if(!airJ&&(!jump||input.attack))return null; // true air J priority from normal jump.
 const p=stepStockJumpPhysics({...(airJ?actor.xzAirJ:actor.move.jumpState),x:actor.x,y:actor.y,facing:actor.facing},{stage,camera,speedPlus});
 if(!p.inAir)return null;
 return advance({...p,phase:"air-u",frame:98,actionLabel:"跳招",actionState:11,pose:"air-u",
  vecX:0,vecY:-5,dampingX:0,dampingY:.5,isApplyG:true,airHitTimes:0,jumpTimes:0,
  jumping:false,falling:false,controllerOnFloor:false,bodyWarm:false,shadowActive:false,floorGrant:false,childTick:0},{animation});
}
export function stepSasukeXzAirU(pack,s,{animation=false,stage,camera,speedPlus=.5,worldRan=true,x=s.x,y=s.y}={}){
 if(!isOriginalSasukeXzAirU(pack)||!isStockSasukeXzAirU(s))throw Error("Expected signed #602 airborne U");
 if(!worldRan)return s;
 return advance(stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus}),{animation});
}
const rect=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzAirU(pack,s,actor,target,body,{animation}={}){
 if(!animation||!isOriginalSasukeXzAirU(pack)||!isStockSasukeXzAirU(s)||!s.bodyWarm||
   actor.id!=="sasuke_xz"||actor.cachedBodyFrame!==s.frame||target.id!=="ichigo"||!target.alive||
   target.canBeHit===false||target.isAllowBeHit===false||(target.hitGap??0)!==0||!body)return null;
 const marker=pack.attackArea(s.frame,actor.x,actor.y,actor.facing),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO,rect:r}):null;
}
