// Original #642 AIR U action and detached projectile. Admission remains
// bound to the actual first-stage Arcade Sakura mission, not a Mode40 shim.
import {enterIchigoAirUMotion,advanceIchigoAirU,createIchigoAirUProjectile,
 advanceIchigoAirUProjectile,sampleIchigoAirUProjectileBody,stopIchigoAirUProjectile,
 STOCK_ICHIGO_AIR_U_PROJECTILE} from "./stock-ichigo-air-u.mjs";
import {startArcadeIchigoAirUFly} from "./stock-arcade-ground-u-fly.mjs";
import {ownsArcadeIchigoAirJ} from "./stock-arcade-ichigo-air-j.mjs";
import {ownsArcadeTieredJumpTrack} from "./stock-arcade-tiered-movement.mjs";
import {isOriginalIchigoAirU} from "./original-stock-ichigo-air-u.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";

const F=Object.freeze,actors=new WeakMap(),shots=new WeakMap(),hurtActors=new WeakMap();
const valid=(r,receipts)=>r?.mode===20&&isStockArcadeCandidateFirstStage(r.mission)&&r.mission.p2.fighter==="sakura"&&
 isOriginalArcadeCandidateEntry(r.p2?.candidate,"sakura")&&isVerifiedOriginalMode40MuyecunPack(r.map)&&
 isOriginalIchigoAirU(r.p1?.arcadeAirU)&&ownsStockBattleLoadingReceipts(r,receipts);
const context=(r,receipts,t)=>valid(r,receipts)&&t.mode===20&&t.arcadeMission===r.mission&&t.stage===r.map.stage;
export function ownsArcadeIchigoAirU(a,resources,mission){
 const o=actors.get(a?.arcadeAirU);
 return !!o&&!!(resources||mission)&&(!resources||resources===o.resources)&&(!mission||mission===o.resources.mission)&&
 o.cast.current===a.arcadeAirU&&valid(o.resources,o.receipts)&&a.id==="ichigo"&&a.actorSymbol===642&&a.slot==="p1"&&a.active==="ichigo-air-u"&&a.frame===o.frame;
}
export function stepArcadeIchigoAirU(a,input,t,{resources,receipts}={}){
 if(!context(resources,receipts,t)||a?.id!=="ichigo"||a.actorSymbol!==642||a.slot!=="p1"||!a.alive||a.vec2X)return null;
 const current=ownsArcadeIchigoAirU(a,resources),c={...t,tick:t.outerTick};let next;
 if(current)next=advanceIchigoAirU(a,c);
 else if(ownsArcadeIchigoAirJ(a,resources)&&a.frame>=94&&a.frame<98&&a.airJSkill&&input.skill)
   next=enterIchigoAirUMotion(a,input,c);
 else if(a.active==="jump"&&a.pose==="jump"&&ownsArcadeTieredJumpTrack(a.jumpTrack,a,resources.map)&&a.inAir&&!a.airJSpent&&input.skill)
   next=enterIchigoAirUMotion({...a,active:"move",move:a.jumpTrack},input,c);
 if(!next)return null;
 if(next.active==="ichigo-air-u"){
   const token=F({}),cast=current?actors.get(a.arcadeAirU).cast:{fired:false};cast.current=token;actors.set(token,{resources,receipts,frame:next.frame,cast});
   return {...next,arcadeAirJ:null,arcadeAirU:token,jumpTrack:null,child:0};
 }
 if(current)actors.get(a.arcadeAirU).cast.current=null;
 return {...next,active:next.pose==="jump"?"jump":"move",arcadeAirJ:null,arcadeAirU:null,jumpTrack:next.move,child:next.move?.evidence?.childFrame??0};
}
export function ownsArcadeIchigoAirUShot(s,resources,mission){
 const o=shots.get(s);return !!o&&o.current===s&&!!(resources||mission)&&(!resources||o.resources===resources)&&(!mission||o.resources.mission===mission)&&valid(o.resources,o.receipts);
}
export function createArcadeIchigoAirUShot(a,t,resources){
 const o=actors.get(a?.arcadeAirU);
 if(!o||!ownsArcadeIchigoAirU(a,resources)||!context(resources,o.receipts,t)||o.cast.fired||t.animation!==true||a.frame!==110||!a.airUFire)return null;
 const shot=createIchigoAirUProjectile(a,t.outerTick);if(!shot)return null;
 o.cast.fired=true;shots.set(shot,{resources,receipts:o.receipts,current:shot});return shot;
}
export function advanceArcadeIchigoAirUShot(s,t,resources){
 const o=shots.get(s);if(!ownsArcadeIchigoAirUShot(s,resources)||!context(resources,o.receipts,t))return null;
 const next=advanceIchigoAirUProjectile(s,t);o.current=next;if(next)shots.set(next,o);return next;
}
// Preserve an actual unsupported overlap (guard, airborne/side, fatal,
// competing contact). Only stock living ordinary fly on the signed bottom
// can be committed here. The caller supplies its current real body.
export function resolveArcadeIchigoAirUContact(s,v,body,t,resources,{competing=false}={}){
 const o=shots.get(s);
 if(!ownsArcadeIchigoAirUShot(s,resources)||!context(resources,o.receipts,t)||!v?.alive||v.hitGap!==0||!v.isAllowBeHit||!body||v.cachedBodyFrame!==v.frame)return null;
 const rect=sampleIchigoAirUProjectileBody(s,{left:body.x,right:body.x+body.width,top:body.y,bottom:body.y+body.height},t);
 if(!rect)return null;
 const entry=resources.p2.candidate;
 if(competing||t.timeoutHpLocked||v.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||!v.grounded||v.inAir||v.isTouchBottom!==true||v.y!==resources.map.stage.playerBottom||
    v.isTouchSide!==false||v.active!=="move"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0)return F({boundary:true});
 const actual=entry.movement.body(v);
 if(!actual||["x","y","width","height"].some(k=>actual[k]!==body[k]))return F({boundary:true});
 const hit=F({sourceAction:"ichigo-air-u",attacker:"p1",target:"p2",hitVO:STOCK_ICHIGO_AIR_U_PROJECTILE.hitVO,hitType:5,rawDamage:80,
   hpBefore:v.hp,hpAfter:v.hp-80,hurtVelocity:F({x:5*s.facing,y:5}),ownerQiDelta:8,targetQiDelta:6.4,sourceFrame:s.frame,
   projectileId:s.id,hitRect:rect,hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2})});
 const next=startArcadeIchigoAirUFly(v,hit);if(!next)return F({boundary:true});
 const stopped=stopIchigoAirUProjectile(s);if(!stopped)return F({boundary:true});
 o.current=stopped;shots.set(stopped,o);
 const token=F({});hurtActors.set(token,o);
 return F({hit,shot:stopped,actor:{...next,arcadeAirUHurt:token}});
}
export function ownsArcadeIchigoAirUHurt(a,resources,mission){
 const o=hurtActors.get(a?.arcadeAirUHurt);return !!o&&!!(resources||mission)&&(!resources||o.resources===resources)&&(!mission||o.resources.mission===mission)&&valid(o.resources,o.receipts)&&
 a.id==="sakura"&&a.actorSymbol===629&&a.slot==="p2"&&a.active==="ground-u-fly"&&["beaten","fly","land","bounce","down","get-up"].includes(a.flyPhase);
}
