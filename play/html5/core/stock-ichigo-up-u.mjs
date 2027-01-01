// Original #642 W+U 招3 and rotated #107 detached projectile, no borrowing a horizontal U contact.
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
const upUTag=Symbol("Original #642 W+U");
export const hasIchigoUpUDashGrant=a=>a?.[upUTag]===true&&a.active==="ichigo-up-u"&&a.actionLabel==="招3"&&a.actionState===40&&Number.isInteger(a.frame)&&a.frame>=383&&a.frame<=390&&a.actionGrants?.dash==="瞬步";
export const hasIchigoUpUJumpGrant=a=>hasIchigoUpUDashGrant(a)&&a.actionGrants?.jump==="跳";
const F=Object.freeze,none=F({}),body=readStockFirstJFrame("ichigo",1).body;
const vo=F({id:"zh3",power:80,hitType:5,hitx:5,hity:-5,hurtTime:300,hurtType:1,isBreakDef:false,checkDirect:true});
const m=[36420,-53915,-53915,-36420],sx=-946/20,sy=-729/20,w=1319*52412/65536/20,h=810*119652/65536/20;
const corners=[[sx,sy],[sx+w,sy],[sx,sy+h],[sx+w,sy+h]].map(([x,y])=>[(m[0]*x+m[2]*y)/65536,(m[1]*x+m[3]*y)/65536]);
const left=Math.min(...corners.map(p=>p[0])),right=Math.max(...corners.map(p=>p[0])),top=Math.min(...corners.map(p=>p[1])),bottom=Math.max(...corners.map(p=>p[1]));
export const STOCK_ICHIGO_UP_U_PROJECTILE=F({marker:107,rect:F({x:left,y:top,width:right-left,height:bottom-top}),scale:Math.hypot(m[0],m[1])/65536,rotation:Math.trunc(Math.atan2(m[1],m[0])*180/Math.PI),hitVO:vo});
export const readIchigoUpUBody=f=>Number.isInteger(f)&&f>=368&&f<=390?body:null;
export function enterIchigoUpU(a,input,{enabled}={}){
 if(enabled!==true||a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||!input?.up||!input.skill||input.down||input.left||input.right||input.attack||input.jump||input.super||input.assist||
  !((a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose))||a.active==="attack"&&a.actionLabel==="砍3"&&a.frame>=173&&a.frame<=183&&a.actionGrants?.zhao3==="招3"||a.active==="ichigo-down-u"&&a.frame>=328&&a.frame<=340&&a.actionGrants?.zhao3==="招3"))return null;
 return {...a,[upUTag]:true,active:"ichigo-up-u",pose:"ground-u",frame:368,actionLabel:"招3",actionState:11,vecX:0,vecY:0,dampingX:0,dampingY:0,actionGrants:none,upUCue:null,upUFire:false,upUShine:false,j3Sound:null,j3Active:false,downUChecker:false,downUShadow:false,swingFrame:null,attackEvent:368};
}
export function advanceIchigoUpU(a,{animation=false,entered=false}={}){
 const s={...a,upUCue:null,upUFire:false,upUShine:false};if(!animation)return s;
 const frame=a.frame+1;if(frame===391)return {...s,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",actionGrants:none};
 return {...s,frame,cachedBodyFrame:frame,actionState:frame>=383?40:11,actionGrants:frame>=383?F({dash:"瞬步",jump:"跳"}):none,attackEvent:entered?368:null,
  ...(frame===369?{qi:Math.min(300,(a.qi??0)+5)}:{}),upUCue:frame===372?84:frame===373?87:null,upUShine:frame===373,upUFire:frame===375};
}
const owned=new WeakSet(),seal=s=>{const v=F(s);owned.add(v);return v;};export const isIchigoUpUProjectile=s=>owned.has(s);
export function createIchigoUpUProjectile(a,tick){if(a?.id!=="ichigo"||a.active!=="ichigo-up-u"||a.frame!==375||!a.upUFire||![1,-1].includes(a.facing))return null;
 return seal({id:`p1-zh3-${tick}`,owner:"p1",facing:a.facing,x:a.x+1105/20*a.facing+20/20,y:a.y+(-1302-479)/20,vx:5*a.facing,vy:-2,ttl:3600,frame:1,phase:"flight"});}
export function advanceIchigoUpUProjectile(p,{animation=false,stage,speedPlus=.5}={}){
 if(!isIchigoUpUProjectile(p))return null;let s={...p};
 if(s.phase==="flight"){
  s.x+=s.vx*speedPlus;s.y=Math.min(s.y,stage.bottom)+s.vy*speedPlus;s.vx=s.facing*Math.min(15,s.vx*s.facing+2*speedPlus);
  // Bullet.render checks speed.y > maxSpeed.y; negative max -15 therefore clamps the first -2.5 step, then later speed keeps decreasing.
  s.vy=Math.max(-999,Math.min(-15,s.vy-speedPlus));if(--s.ttl<=0)return null;
  if(s.y>stage.playerBottom){s.phase="hit";s.frame=5;}
  else if(s.x<stage.left-20||s.x>stage.right+20||s.y>stage.bottom+20)return null;
 }
 if(animation){if(++s.frame===4&&s.phase==="flight")s.frame=1;else if(s.phase==="hit"&&s.frame>=8)return null;}
 return seal(s);
}
const hits=new WeakMap();export const isIchigoUpUHit=(h,v)=>hits.has(h)&&(v===undefined||hits.get(h)===v);
export function readIchigoProjectileTargetBody(v,{stableWall=false}={}){
 if(v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.canBeHit===false||v.isAllowBeHit===false||v.hitGap>0||v.cachedBodyFrame!==v.frame||v.steelBody||v.hurtOverride||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||(v.isTouchSide&&!stableWall)||![1,-1].includes(v.facing))return null;
 if(v.active==="guard"&&v.actionState===20&&v.defenseType===1)return readStockGuardBody(v.frame);
 if(v.active==="move"&&(v.actionState===0&&(v.frame===1||v.pose==="walk")||[0,14].includes(v.actionState)&&v.move?.jumpState&&v.frame>=54&&v.frame<79))return readStockFirstJFrame("naruto",1).body;
 if(v.actionState===21&&v.actionLabel==="被打")return readNarutoSecondJTargetBody(v.frame);
 return null;
}
export function resolveIchigoUpUProjectile(p,v,owner,{animation=false}={}){
 if(!isIchigoUpUProjectile(p)||p.phase!=="flight"||!animation||owner?.id!=="ichigo"||owner.slot!=="p1")return null;
 const local=readIchigoProjectileTargetBody(v);if(!local)return null;const hitRect=stockSecondJIntersection(stockSecondJWorldRect(STOCK_ICHIGO_UP_U_PROJECTILE.rect,p),stockSecondJWorldRect(local,v));if(!hitRect)return null;
 const base={id:"zh3",hitType:5,hitVO:vo,attacker:"p1",target:"p2",sourceAction:"up-u",sourceFrame:p.frame,sourceActorFrame:owner.frame,projectileId:p.id,rawDamage:80,hitRect,hitCenter:F({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hpBefore:v.hp,
  hurtVelocity:F({x:5*p.facing,y:v.inAir?-8:-11}),ownerQiDelta:8,targetQiDelta:6.4};
 let hit;if(v.active==="guard"&&v.defenseActive===true&&!stockGuardRearHit(v,p)){
  const broken=v.energy<16,hpAfter=Math.max(0,v.hp-(broken?12:4));hit=F({...base,kind:broken?"break":"block",hpAfter,hpLost:v.hp-hpAfter,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-16),energyCost:16,hitGap:broken?10:8,holdAnimation:broken?42:10,vectorX:5*p.facing,dampingX:broken?.1:1,victimQiGain:6.4,effectFacing:p.facing});
 }else{const hpAfter=Math.max(0,v.hp-80);hit=F({...base,kind:"hit",hpAfter,hpLost:v.hp-hpAfter});}
 hits.set(hit,v);return F({hit,shot:seal({...p,phase:"hit",frame:5})});
}
export function resolveIchigoUpUCounter(a,b){return b?.active==="ichigo-up-u"?resolveOriginalNarutoJOnIchigoBody(a,b,body):null;}
export function resolveOriginalNarutoJOnIchigoBody(a,b,targetBody){
 if(!targetBody||!b||a?.fighterId!=="naruto"||a.actorSymbol!==737||!a.alive||!a.grounded||a.actionLabel!=="砍1"||a.actionState!==10||a.powerRate!==1||![132,133].includes(a.frame)||!b.grounded||!b.alive||b.hitGap!==0||b.cachedBodyFrame!==b.frame||!b.canBeHit)return null;
 const h=readStockFirstJHitVO("naruto"),marker=readStockFirstJFrame("naruto",a.frame)?.attack;if(!h||!marker)return null;
 const overlap=stockSecondJIntersection(stockSecondJWorldRect(marker,a),stockSecondJWorldRect(targetBody,b));if(!overlap)return null;const hpAfter=Math.max(0,b.hp-h.power);
 return F({id:h.id,hitVO:h,hitType:h.hitType,kind:"hit",attacker:"p2",target:"p1",sourceFrame:a.frame,rawDamage:h.power,hitRect:overlap,hitCenter:F({x:overlap.x+overlap.width/2,y:overlap.y+overlap.height/2}),hpBefore:b.hp,hpAfter,hpLost:b.hp-hpAfter,hurtVelocity:F({x:h.hitx*a.facing,y:0})});
}
