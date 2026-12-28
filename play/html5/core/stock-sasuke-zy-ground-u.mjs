// Native #966 F316 Bullet #615; parent does not own a zh1 melee rectangle.
import {isOriginalSasukeZyGroundU} from "./original-stock-sasuke-zy.mjs";
import {isSasukeZyJClock} from "./stock-sasuke-zy-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,actions=new WeakMap(),shots=new WeakMap(),receipts=new WeakMap(),issued=new WeakSet(),consumed=new WeakSet();
const own=(m,p,s)=>(m.set(s,p),F(s)),hit=F({id:"zh1",power:20,hitType:1,hitx:5,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
export const ownsSasukeZyGroundU=(p,s)=>isOriginalSasukeZyGroundU(p)&&actions.get(s)===p;
export const ownsSasukeZyBullet=(p,s)=>isOriginalSasukeZyGroundU(p)&&shots.get(s)===p;
export function enterSasukeZyGroundU(p,a,input,{enabled=true}={}){
 if(!isOriginalSasukeZyGroundU(p)||!enabled||a?.id!=="sasuke_zy"||a.actorSymbol!==966||!a.alive||!a.grounded||a.inAir||!input?.skill||input.up||input.down||input.left||input.right||input.attack||input.jump||input.super||input.dash||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite))return null;
 const move=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
 const j=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&isSasukeZyJClock(a.candidateJ)&&((a.actionLabel==="砍1"&&a.frame>=139&&a.frame<144)||(a.actionLabel==="砍2"&&a.frame>=160&&a.frame<167));
 if(!move&&!j)return null;
 return own(actions,p,{pose:"attack",actionLabel:"招1",actionState:11,frame:314,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,bodyWarm:false,qiDelta:0,soundFrame:null,fire:false});
}
export function stepSasukeZyGroundU(p,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!ownsSasukeZyGroundU(p,s)||!Number.isFinite(constrainedX))return null;if(!worldRan)return s;
 const f=s.frame+Number(animation);
 if(f===343)return own(actions,p,{...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,qiDelta:0,soundFrame:null,fire:false,bodyWarm:false});
 return own(actions,p,{...s,x:constrainedX,frame:f,qiDelta:animation&&f===315?5:0,soundFrame:animation&&[316,317].includes(f)?f:null,fire:animation&&f===316,bodyWarm:animation||s.bodyWarm});
}
export const sasukeZyGroundUGrant=(p,s,kind)=>ownsSasukeZyGroundU(p,s)&&(s.frame>=327&&s.frame<343&&kind==="bisha"||s.frame>=331&&s.frame<343&&kind==="dash");
export function fireSasukeZyGroundU(p,s,a,tick){
 if(!ownsSasukeZyGroundU(p,s)||s.frame!==316||!s.fire||issued.has(s)||a?.id!=="sasuke_zy"||a.slot!=="p2"||a.actorSymbol!==966||a.frame!==s.frame||a.facing!==s.facing||!Number.isFinite(tick))return null;
 const spec=p.bullet();if(!spec)return null;issued.add(s);
 return own(shots,p,{id:"p2-zy-zh1-"+tick,symbol:615,facing:s.facing,x:a.x+spec.x*s.facing+spec.outerX,y:a.y+spec.y,vx:20*s.facing,vy:0,ttl:180,frame:1,phase:"flight",hp:200,hitsLeft:4,hitSpeed:8});
}
export function advanceSasukeZyBullet(p,s,{worldRan=true,animation=false,stage,speedPlus=.5}={}){
 if(!ownsSasukeZyBullet(p,s)||!stage||!Number.isFinite(speedPlus)||speedPlus<=0)return null;if(!worldRan)return s;
 let n={...s};
 if(n.phase==="flight"){
  n.x+=n.vx*speedPlus;n.vx=n.facing*Math.max(8,Math.abs(n.vx)-speedPlus);
  if(--n.ttl<=0||n.x<stage.left-20||n.x>stage.right+20||n.y>stage.bottom+20)return null;
  if(n.y>stage.playerBottom){n.hitsLeft--;if(!n.hitsLeft){n.phase="hit";n.frame=17;}}
 }
 if(animation){n.frame++;if(n.phase==="flight"&&n.frame===16)n.frame=1;if(n.phase==="hit"&&n.frame>=24)return null;}
 return own(shots,p,n);
}
export function sampleSasukeZyBullet(p,s,target,body,{animation=false}={}){
 if(!ownsSasukeZyBullet(p,s)||s.phase!=="flight"||!animation||target?.slot!=="p1"||target.id!=="ichigo"||!target.alive||target.canBeHit===false||target.isAllowBeHit===false||target.hitGap>0||target.cachedBodyFrame!==target.frame)return null;
 const r=p.bullet()?.rect,rect=r&&intersectStockBodies({x:s.x+(s.facing===1?r.x:-r.x-r.width),y:s.y+r.y,width:r.width,height:r.height},body);if(!rect)return null;
 const q=own(receipts,s,{hitVO:hit,rect,sourceFrame:s.frame,detachedSymbol:615,ownerQiGain:2,touchSide:target.isTouchSide===true,bullet:s});return q;
}
export function hitSasukeZyBullet(p,s,h){
 if(!ownsSasukeZyBullet(p,s)||receipts.get(h)!==s||consumed.has(h)||s.phase!=="flight")return null;consumed.add(h);
 const hitsLeft=s.hitsLeft-1,hitSpeed=h.touchSide?s.hitSpeed*.5:s.hitSpeed;
 return own(shots,p,{...s,hitsLeft,hitSpeed,vx:s.facing*hitSpeed,...(hitsLeft===0?{frame:17,phase:"hit"}:{})});
}

export const isOwnedSasukeZyBulletSample=(p,s,h)=>ownsSasukeZyBullet(p,s)&&receipts.get(h)===s;
