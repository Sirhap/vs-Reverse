// Native #270 招1/F237 and 招3/F315 fire actual detached Bullet children.
import {isOriginalIchigoZeroGroundProjectiles,isOriginalIchigoZeroChain,isOriginalIchigoZeroDirectionJ} from "./original-stock-ichigo-zero.mjs";
import {hasZeroDownUGrant} from "./stock-ichigo-zero-down-u.mjs";
import {hasIchigoZeroGroundGrant} from "./stock-ichigo-zero-first-j.mjs";
import {hasIchigoZeroDirectionJGrant} from "./stock-ichigo-zero-direction-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,actions=new WeakMap(),shots=new WeakMap(),issued=new WeakSet(),sampledHits=new WeakMap();
const own=(map,p,s)=>(map.set(s,p),F(s));
const neutralVO=F({id:"zh1",power:80,hitType:5,hitx:3,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
const upperVO=F({...neutralVO,id:"zh3",hity:-3});
export const ownsZeroGroundProjectileAction=(p,s)=>actions.get(s)===p&&isOriginalIchigoZeroGroundProjectiles(p);
export const ownsZeroShot=(p,s)=>shots.get(s)===p&&isOriginalIchigoZeroGroundProjectiles(p);
export function enterZeroGroundProjectile(p,a,input,{chainPack,directionPack,downPack,enabled=true,x=a?.x}={}){
 const upper=Boolean(input?.up),label=upper?"招3":"招1";
 if(!isOriginalIchigoZeroGroundProjectiles(p)||!enabled||a?.id!=="ichigo_zero"||a.actorSymbol!==270||!a.alive||!a.grounded||a.inAir||!input?.skill||
  input.down||input.attack||input.jump||input.dash||input.super||input.assist||input.catch||![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite))return null;
 const chain=a.active==="candidate-j"&&isOriginalIchigoZeroChain(chainPack)&&a.frame===a.candidateJ?.frame&&hasIchigoZeroGroundGrant(a.candidateJ,label);
 const direction=a.active==="zero-direction-j"&&isOriginalIchigoZeroDirectionJ(directionPack)&&a.frame===a.zeroDirectionJ?.frame&&hasIchigoZeroDirectionJGrant(directionPack,a.zeroDirectionJ,label);
 const neutral=a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&["idle","walk"].includes(a.pose);
 const down=upper&&a.active==="zero-down-u"&&hasZeroDownUGrant(downPack,a.zeroDownU,label)&&a.frame===a.zeroDownU.frame;
 if(!chain&&!direction&&!down&&!neutral)return null;
 return own(actions,p,{id:a.id,actorSymbol:270,kind:upper?"zh3":"zh1",frame:upper?308:230,pose:"attack",actionLabel:label,actionState:11,
  x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,qiDelta:0,cue:null,shine:null,fire:false});
}
export function stepZeroGroundProjectile(p,s,{animation=false,worldRan=true,x=s?.x}={}){
 if(!ownsZeroGroundProjectileAction(p,s)||s.pose==="idle"||!Number.isFinite(x))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation),up=s.kind==="zh3",idle=up?331:260;
 return own(actions,p,{...s,x,frame:frame===idle?1:frame,pose:frame===idle?"idle":"attack",actionState:frame===idle?0:frame>=(up?327:252)?40:11,
  actionLabel:frame===idle?"站立":s.actionLabel,qiDelta:animation&&[231,309].includes(frame)?5:0,cue:animation&&[232,236,310,313].includes(frame)?frame:null,
  shine:animation&&[236,313].includes(frame)?9697014:null,fire:animation&&[237,315].includes(frame)});
}
export function hasZeroProjectileGrant(p,s,label){
 return ownsZeroGroundProjectileAction(p,s)&&s.kind==="zh3"&&s.actionState===11&&s.frame>=323&&s.frame<327&&["瞬步","跳"].includes(label);
}
export function fireZeroGroundProjectile(p,s,a,tick){
 if(!ownsZeroGroundProjectileAction(p,s)||!s.fire||issued.has(s)||a?.id!==s.id||a.slot!=="p2"||a.actorSymbol!==270||a.frame!==s.frame||a.facing!==s.facing||!Number.isFinite(tick))return null;
 const spec=p.projectile(s.kind),up=s.kind==="zh3";if(!spec||s.frame!==(up?315:237))return null;issued.add(s);
 return own(shots,p,{id:`p2-${s.kind}-${tick}`,kind:s.kind,symbol:spec.symbol,owner:"p2",facing:s.facing,x:a.x+spec.x*s.facing+1,y:a.y+spec.y-479/20,
  vx:(up?15:10)*s.facing,vy:up?-10:0,ttl:up?120:3600,frame:1,phase:"flight",hp:100});
}
export function advanceZeroShot(p,s,{animation=false,worldRan=true,stage,speedPlus=.5}={}){
 if(!ownsZeroShot(p,s)||!stage)return null;if(!worldRan)return s;
 let n={...s};
 if(n.phase==="flight"){
  n.x+=n.vx*speedPlus;n.y+=n.vy*speedPlus;if(n.kind==="zh1")n.vx=n.facing*Math.min(20,n.vx*n.facing+2*speedPlus);
  if(--n.ttl<=0)return null;
  if(n.y>stage.playerBottom){n.phase="hit";n.frame=5;n.floor=true;}
  else if(n.x<stage.left-20||n.x>stage.right+20||n.y>stage.bottom+20)return null;
 }
 if(animation){n.frame++;if(n.phase==="flight"&&n.frame===4)n.frame=1;if(n.phase==="hit"&&n.frame>=8)return null;}
 return own(shots,p,n);
}
export function sampleZeroShot(p,s,target,body,{animation=false}={}){
 if(!ownsZeroShot(p,s)||s.phase!=="flight"||!animation||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||target.canBeHit===false||target.isAllowBeHit===false||target.hitGap>0||target.cachedBodyFrame!==target.frame)return null;
 const spec=p.projectile(s.kind),r=spec?.rect,rect=r&&intersectStockBodies({x:s.x+(s.facing===1?r.x:-r.x-r.width),y:s.y+r.y,width:r.width,height:r.height},body);if(!rect)return null;
 return own(sampledHits,s,{hitVO:s.kind==="zh3"?upperVO:neutralVO,rect,sourceFrame:s.frame,detachedSymbol:s.symbol,zeroShot:s});
}
export function hitZeroShot(p,s,h){return ownsZeroShot(p,s)&&sampledHits.get(h)===s&&s.phase==="flight"?own(shots,p,{...s,frame:5,phase:"hit"}):null;}
