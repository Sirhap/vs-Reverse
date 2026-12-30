// Native #729 neutral U uses a non-damaging checker before F447; true/miss
// grants lead to F465 and fire an independent source #340. W+U is F592.
import {isOriginalIchigoNeixuGroundProjectiles} from "./original-stock-ichigo-neixu.mjs";
import {hasIchigoNeixuGroundGrant} from "./stock-ichigo-neixu-first-j.mjs";
import {hasNeixuDirectionGrant} from "./stock-ichigo-neixu-direction-j.mjs";
import {hasNeixuDownUGrant} from "./stock-ichigo-neixu-down-u.mjs";
import {ownsNeixuBisha} from "./stock-ichigo-neixu-bisha.mjs";
import {ownsNeixuAir} from "./stock-ichigo-neixu-air.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,actions=new WeakMap(),shots=new WeakMap(),issued=new WeakSet(),hits=new WeakMap(),own=(map,p,s)=>(map.set(s,p),F(s));
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:false});
const airSword=vo("tk",50,4,3,5,500,0),superHit=kind=>F({...vo(kind,40,4,1,0,500,0),isBisha:true});
const real=vo("zh1",40,6,3,0,400,0),neutral=vo("zh12",80,5,7,-3,0,1),upper=vo("zh3",100,5,6,-6,0,1);
export const ownsNeixuGroundProjectile=(p,s)=>isOriginalIchigoNeixuGroundProjectiles(p)&&actions.get(s)===p;
export const ownsNeixuShot=(p,s)=>isOriginalIchigoNeixuGroundProjectiles(p)&&shots.get(s)===p;
export function enterNeixuGroundProjectile(p,a,input,{entry,enabled=true,x=a?.x}={}){
 const up=!!input?.up,label=up?"招3":"招1";
 if(!isOriginalIchigoNeixuGroundProjectiles(p)||!enabled||!["ichigo_neixu","ichigo_zero"].includes(a?.id)||a.actorSymbol!==729||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!input?.skill||input.down||input.attack||input.jump||input.dash||input.super||input.assist||![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite))return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasIchigoNeixuGroundGrant(a.candidateJ,label),direction=a.active==="neixu-direction-j"&&a.frame===a.neixuDirectionJ?.frame&&hasNeixuDirectionGrant(entry?.neixuDirectionJ,a.neixuDirectionJ,label),down=up&&a.active==="neixu-down-u"&&a.frame===a.neixuDownU?.frame&&hasNeixuDownUGrant(entry?.neixuDownU,a.neixuDownU,label);
 if(!ordinary&&!chain&&!direction&&!down)return null;
 return own(actions,p,{id:a.id,actorSymbol:729,frame:up?592:420,pose:"attack",actionLabel:label,actionState:11,x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,qiDelta:0,cues:F([]),shine:0,dashCue:false,shadow:false,fire:false});
}
export function stepNeixuGroundProjectile(p,s,input,{animation=false,worldRan=true,enabled=true,x=s?.x,targetBody,speedPlus=.5}={}){
 if(!ownsNeixuGroundProjectile(p,s)||s.pose==="idle"||!Number.isFinite(x))return null;if(!worldRan)return s;
 const n={...s,x:x+s.vecX*speedPlus,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX),qiDelta:0,cues:F([]),shine:0,dashCue:false,fire:false};
 const branch=(frame,label,extra={})=>own(actions,p,{...n,frame,actionLabel:label,...extra});
 const check=s.actionLabel==="招1"&&p.checkArea(s.frame,n.x,s.y,s.facing);
 if(check&&targetBody&&intersectStockBodies(check,targetBody))return branch(447,"招12",{vecX:2.25*s.facing,dampingX:.135,cues:F([447]),shadow:false});
 // F439 grants up-U on a miss; F456 grants neutral U on contact.
 if(enabled&&input?.skill&&!input.attack&&!input.down&&!input.jump&&!input.dash&&!input.super&&!input.assist&&((s.actionLabel==="招1"&&s.frame>=439&&s.frame<441&&input.up)||(s.actionLabel==="招12"&&s.frame>=456&&s.frame<464&&!input.up)))return branch(465,"招13",{vecX:0,dampingX:0,shine:0xff0000,shadow:false});
 if(!animation)return own(actions,p,n);
 const frame=s.frame+1,idle={"招1":441,"招12":464,"招13":476,"招3":615}[s.actionLabel];if(frame===idle)return branch(1,"站立",{pose:"idle",actionState:0,vecX:0,dampingX:0,shadow:false});
 n.frame=frame;
 if([421,593].includes(frame))n.qiDelta=5;
 if(frame===424)Object.assign(n,{vecX:27*s.facing,dampingX:0,dashCue:true,shadow:true});
 if(frame===428)n.dampingX=2.7;
 if(frame===466)Object.assign(n,{cues:F([466,1466]),fire:true});
 if(frame===594)n.cues=F([594]);if(frame===597)Object.assign(n,{cues:F([597]),shine:0xff0000});if(frame===598)n.fire=true;
 if(frame===471||frame===611){n.actionState=40;n.shadow=false;}
 return own(actions,p,n);
}
export function hasNeixuGroundProjectileGrant(p,s,label){
 if(!ownsNeixuGroundProjectile(p,s)||s.actionState!==11)return false;
 if(s.actionLabel==="招12"&&s.frame>=456&&s.frame<464)return ["砍1","招13","超必杀"].includes(label);
 if(s.actionLabel==="招1"&&s.frame>=439&&s.frame<441)return label==="招13";
 return s.actionLabel==="招3"&&s.frame>=607&&s.frame<611&&["瞬步","跳"].includes(label);
}
export function sampleNeixuGroundProjectileRoot(p,s,a,targetBody){
 if(!ownsNeixuGroundProjectile(p,s)||a.frame!==s.frame||s.actionLabel!=="招12"||!targetBody)return null;const area=p.attackArea(s.frame,a.x,a.y,a.facing),rect=area&&intersectStockBodies(area,targetBody);return rect?F({hitVO:real,rect}):null;
}
export function fireNeixuShot(p,s,a,tick){
 if(!ownsNeixuGroundProjectile(p,s)||!s.fire||issued.has(s)||a?.id!==s.id||a.slot!=="p2"||a.actorSymbol!==729||a.frame!==s.frame||a.facing!==s.facing||!Number.isFinite(tick))return null;
 const kind=s.frame===466?"zh12":s.frame===598?"zh3":null,spec=kind&&p.projectile(kind);if(!spec)return null;issued.add(s);return own(shots,p,{id:`p2-${kind}-${tick}`,kind,symbol:340,owner:"p2",facing:s.facing,x:a.x+spec.x*s.facing+1,y:a.y+spec.y-479/20,vx:(kind==="zh3"?5:13)*s.facing,vy:kind==="zh3"?-5:0,ttl:3600,frame:1,child:1,phase:"flight",hp:100});
}
export function fireNeixuAirShot(p,air,s,a,tick){
 if(!isOriginalIchigoNeixuGroundProjectiles(p)||!ownsNeixuAir(air,s)||s.phase!=="sword"||!s.fire||s.frame!==119||issued.has(s)||a.id!==s.id||a.slot!=="p2"||a.actorSymbol!==729||a.frame!==119)return null;
 const spec=p.projectile("tk",air);if(!spec)return null;issued.add(s);
 return own(shots,p,{id:`p2-tk-${tick}`,kind:"tk",air,symbol:340,owner:"p2",facing:s.facing,x:a.x+spec.x*s.facing+1,y:a.y+spec.y-479/20,vx:10*s.facing,vy:10,ttl:120,frame:1,child:1,phase:"flight",hp:100});
}
export function fireNeixuSuperShot(p,art,s,a,tick){
 if(!isOriginalIchigoNeixuGroundProjectiles(p)||!ownsNeixuBisha(art,s)||s.kind!=="super"||!s.fireKind||issued.has(s)||a.id!==s.id||a.actorSymbol!==729||a.frame!==s.frame)return null;
 const kind=s.fireKind,spec=p.projectile(kind,art);if(!spec)return null;issued.add(s);return own(shots,p,{id:`p2-${kind}-${tick}`,kind,air:art,symbol:340,owner:"p2",facing:s.facing,x:a.x+spec.x*s.facing+1,y:a.y+spec.y-479/20,vx:13*s.facing,vy:0,ttl:3600,frame:1,child:1,phase:"flight",hp:100});
}
export function advanceNeixuShot(p,s,{animation=false,worldRan=true,stage,speedPlus=.5}={}){
 if(!ownsNeixuShot(p,s)||!stage)return null;if(!worldRan)return s;let n={...s};
 if(n.phase==="flight"){
  const up=n.kind==="zh3";n.x+=n.vx*speedPlus;n.y+=n.vy*speedPlus;n.vx=n.facing*Math.min(up?15:30,n.vx*n.facing+(up||n.kind==="tk"?2:4)*speedPlus);
  // Weird but original: source maxSpeed.y is -15 (not min), so first update
  // jumps to -15 then accelerates negative until default min=-999.
  if(up)n.vy=Math.max(-999,Math.min(-15,n.vy-2*speedPlus));
  if(n.kind==="tk")n.vy=Math.min(30,n.vy+2*speedPlus);
  if(--n.ttl<=0)return null;
  if(n.y>stage.playerBottom){n.phase="hit";n.frame=6;n.floor=true;}
  else if(n.x<stage.left-20||n.x>stage.right+20||n.y>stage.bottom+20)return null;
 }
 if(animation){n.frame++;n.child=n.child%6+1;if(n.phase==="flight"&&n.frame===5)n.frame=1;if(n.phase==="hit"&&n.frame>=24)return null;}
 return own(shots,p,n);
}
export function sampleNeixuShot(p,s,a,body,{animation=false}={}){
 if(!ownsNeixuShot(p,s)||s.phase!=="flight"||!animation||a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||a.canBeHit===false||a.isAllowBeHit===false||a.hitGap>0||a.cachedBodyFrame!==a.frame)return null;
 const area=p.projectile(s.kind,s.air)?.rect,rect=area&&intersectStockBodies({x:s.x+(s.facing===1?area.x:-area.x-area.width),y:s.y+area.y,width:area.width,height:area.height},body);return rect?own(hits,s,{hitVO:s.kind==="tk"?airSword:s.kind.startsWith("cbs")?superHit(s.kind):s.kind==="zh3"?upper:neutral,rect,sourceFrame:s.frame,detachedSymbol:340,neixuShot:s}):null;
}
export const hitNeixuShot=(p,s,h)=>ownsNeixuShot(p,s)&&hits.get(h)===s&&s.phase==="flight"?own(shots,p,{...s,phase:"hit",frame:6}):null;
