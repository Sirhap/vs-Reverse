import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
// Original #642 air U 跳招 and independently detached slanted-down #107.
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {resumeIchigoAirAction} from "./stock-ichigo-air-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
import {stockGuardRearHit} from "./stock-guard.mjs";
const F=Object.freeze,body=readStockFirstJFrame("ichigo",1).body,vo=F({id:"tz",power:80,hitType:5,hitx:5,hity:5,hurtTime:300,hurtType:1,isBreakDef:false,checkDirect:true});
const m=[45114,46531,-46531,45114],sx=-946/20,sy=-729/20,w=1319*52412/65536/20,h=810*119652/65536/20;
const corners=[[sx,sy],[sx+w,sy],[sx,sy+h],[sx+w,sy+h]].map(([x,y])=>[(m[0]*x+m[2]*y)/65536,(m[1]*x+m[3]*y)/65536]);
const left=Math.min(...corners.map(p=>p[0])),right=Math.max(...corners.map(p=>p[0])),top=Math.min(...corners.map(p=>p[1])),bottom=Math.max(...corners.map(p=>p[1]));
export const STOCK_ICHIGO_AIR_U_PROJECTILE=F({marker:107,rect:F({x:left,y:top,width:right-left,height:bottom-top}),scale:Math.hypot(m[0],m[1])/65536,rotation:Math.trunc(Math.atan2(m[1],m[0])*180/Math.PI),hitVO:vo});
export const STOCK_ICHIGO_AIR_U_SHINE=F({type:"shine",color:9697014,alpha:.2});
export const readIchigoAirUBody=f=>Number.isInteger(f)&&f>=103&&f<=119?body:null;
const physics=(s,c)=>stepStockJumpPhysics(s,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5});
export function enterIchigoAirU(a,input,c){
 // renderAirAction checks skillAIR before bishaAIR. #642 has no air I label.
 if(c.mode!==40||c.ichigoAirU!==true)return null;
 return enterIchigoAirUMotion(a,input,c);
}
// Source-only clock: the calling lane must prove its actual motion and
// source grant before entering this shared #642 action.
export function enterIchigoAirUMotion(a,input,c){
 if(c.actionEnabled===false||a.id!=="ichigo"||a.slot!=="p1"||!a.alive||!input.skill)return null;
 // The F94 callback reopens only skillAIR; an old held J cannot veto it.
 const fromJ=a.active==="ichigo-air-j"&&a.frame>=94&&a.frame<98&&a.airJSkill,fromMove=!input.attack&&a.active==="move"&&a.inAir&&!a.airJSpent&&a.move?.jumpState&&["rise","midair","descent","fall"].includes(a.move.jumpState.phase);
 if(!fromJ&&!fromMove)return null;
 const n=physics(fromJ?a:{...a.move.jumpState,x:a.x,y:a.y},c);if(!n.inAir&&!fromJ)return null;
 // Original F103 addQi(5), move(0,-5), damping(0,.5); no air move grant.
 const next={...a,...n,active:"ichigo-air-u",pose:"jump",actionLabel:"跳招",actionState:11,frame:103,grounded:!n.inAir,isApplyG:true,isAlive:true,isFighter:true,airJSpent:true,airHitTimes:0,jumpTimes:0,vecX:0,vecY:-5,dampingX:0,dampingY:.5,qi:Math.min(300,(a.qi??0)+5),airJSkill:false,airJCue:null,airUCue:null,airUFire:false,airUShine:null,attackEvent:103};
 return advanceIchigoAirU(next,c,true);
}
export function advanceIchigoAirU(a,c,entered=false){
 const n=entered?{...a}:physics(a,c),frame=a.frame+Number(c.animation);
 const next={...n,frame,grounded:!n.inAir,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,airUCue:c.animation?(frame===104?84:frame===106?87:null):null,airUFire:c.animation&&frame===110,airUShine:c.animation&&frame===110?STOCK_ICHIGO_AIR_U_SHINE:null,attackEvent:entered?103:null};
 return frame>=119?resumeIchigoAirAction(next,c):next;
}
const owned=new WeakSet(),seal=s=>{const v=F(s);owned.add(v);return v;};export const isIchigoAirUProjectile=s=>owned.has(s);
export function createIchigoAirUProjectile(a,tick){if(a?.id!=="ichigo"||a.active!=="ichigo-air-u"||a.frame!==110||!a.airUFire||![1,-1].includes(a.facing))return null;
 return seal({id:`p1-tz-${tick}`,owner:"p1",facing:a.facing,x:a.x+633/20*a.facing+1,y:a.y+(673-479)/20,vx:5*a.facing,vy:5,ttl:3600,frame:1,phase:"flight",floorImpact:false});}
export function advanceIchigoAirUProjectile(p,{animation=false,stage,speedPlus=.5}={}){
 if(!isIchigoAirUProjectile(p))return null;let s={...p,floorImpact:false};
 if(s.phase==="flight"){
  s.x+=s.vx*speedPlus;s.y+=s.vy*speedPlus;s.vx=s.facing*Math.min(15,s.vx*s.facing+2*speedPlus);s.vy=Math.min(15,s.vy+2*speedPlus);
  if(--s.ttl<=0)return null;
  if(s.y>stage.playerBottom){s.phase="hit";s.frame=5;s.floorImpact=true;}
  else if(s.x<stage.left-20||s.x>stage.right+20||s.y>stage.bottom+20)return null;
 }
 if(animation){if(++s.frame===4&&s.phase==="flight")s.frame=1;else if(s.phase==="hit"&&s.frame>=8)return null;}
 return seal(s);
}
// Bullet.getCurrentHits exposes its detached, signed translated rectangle
// until doHit. The caller supplies the actually rendered opposing body.
export function sampleIchigoAirUProjectileBody(p,body,{animation=false}={}){
 if(!isIchigoAirUProjectile(p)||p.phase!=="flight"||animation!==true||!body||
    ![body.left,body.right,body.top,body.bottom].every(Number.isFinite)||body.right<=body.left||body.bottom<=body.top)return null;
 return stockSecondJIntersection(stockSecondJWorldRect(STOCK_ICHIGO_AIR_U_PROJECTILE.rect,p),body);
}
export function stopIchigoAirUProjectile(p){
 return isIchigoAirUProjectile(p)&&p.phase==="flight"?seal({...p,phase:"hit",frame:5}):null;
}
const hits=new WeakMap(),hitStages=new WeakMap();export const isIchigoAirUHit=(h,v)=>hits.has(h)&&(v===undefined||hits.get(h)===v);
export const ichigoAirUHitStage=(h,v)=>isIchigoAirUHit(h,v)?hitStages.get(h):undefined;
export function resolveIchigoAirUProjectile(p,v,owner,{animation=false,stage=XIANSHI_STAGE}={}){
 if(stage!==XIANSHI_STAGE&&!["senlin","muyecun","liuhunjie","jianchang","zoulang","shihunjietongdao","jingyantin","wenquan","yuzhibocun","wuyingcun","shuangji","pubu","louding"].includes(stage?.id))return null;
 if(!isIchigoAirUProjectile(p)||p.phase!=="flight"||!animation||owner?.id!=="ichigo"||owner.slot!=="p1")return null;
 const stableWall=stage?.id==="jianchang"&&v?.grounded===true&&(v?.active==="move"&&v.pose==="idle"&&v.frame===1||v?.active==="guard"&&v.pose==="guard"&&v.frame===1018&&v.defenseActive===true)&&v.vecX===0&&v.vecY===0&&(v.x===stage.left+10||v.x===stage.right-10);
 const local=readIchigoProjectileTargetBody(v,{stableWall});if(!local)return null;const hitRect=sampleIchigoAirUProjectileBody(p,stockSecondJWorldRect(local,v),{animation});if(!hitRect)return null;
 const base={id:"tz",hitType:5,hitVO:vo,attacker:"p1",target:"p2",sourceAction:"air-u",sourceFrame:p.frame,sourceActorFrame:owner.frame,projectileId:p.id,...(stableWall?{stableWall:true}:{}),rawDamage:80,hitRect,hitCenter:F({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hpBefore:v.hp,
  hurtVelocity:F({x:5*p.facing,y:5}),ownerQiDelta:8,targetQiDelta:6.4};
 let hit;if(v.active==="guard"&&v.defenseActive===true&&!stockGuardRearHit(v,p)){
  const broken=v.energy<16,hpAfter=Math.max(0,v.hp-(broken?12:4));hit=F({...base,kind:broken?"break":"block",hpAfter,hpLost:v.hp-hpAfter,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-16),energyCost:16,hitGap:broken?10:8,holdAnimation:broken?42:10,vectorX:5*p.facing,dampingX:broken?.1:1,victimQiGain:6.4,effectFacing:p.facing});
 }else{const hpAfter=Math.max(0,v.hp-80);hit=F({...base,kind:"hit",hpAfter,hpLost:v.hp-hpAfter});}
 hits.set(hit,v);hitStages.set(hit,stage);return F({hit,shot:stopIchigoAirUProjectile(p)});
}
