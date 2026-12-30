// #566 ordinary 招1. Only the signed F382 callback may issue a #61.
import {isOriginalItachiNeutralU} from "./original-stock-itachi.mjs";
import {readItachiChainHitVO} from "./stock-itachi-first-j.mjs";
import {createStockGroundProjectile,advanceStockGroundProjectile,resolveStockGroundProjectileContact} from "./stock-ichigo-ground-u.mjs";

const clocks=new WeakMap(),shots=new WeakMap();
const own=(map,pack,s)=>{if(s)map.set(s,pack);return Object.freeze(s);};
const hitVO=Object.freeze({id:"zh1",power:70,hitType:6,hitx:7,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export function enterItachiU(pack,a,input,{chainPack,enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalItachiNeutralU(pack)||a?.id!=="itachi"||a.actorSymbol!==566||!a.alive||!a.grounded||a.inAir||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,speedPlus].every(Number.isFinite)||input?.skill!==true||
    ["left","right","up","down","attack","jump","dash","guard","catch","super","special","burst","assist"].some(k=>input[k]))return null;
 const j=a.candidateJ,link=a.active==="candidate-j"&&j?.frame===a.frame&&a.frame>=185&&a.frame<192&&readItachiChainHitVO(chainPack,j)?.id==="k3";
 const move=a.active==="move"&&a.actionState===0&&(a.pose==="idle"&&a.frame===1&&a.vecX===0||
   a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing);
 if(!link&&!move)return null;
 return own(clocks,pack,{pose:"attack",actionLabel:"招1",actionState:11,frame:372,facing:a.facing,
   x:a.x+a.vecX*speedPlus,y:a.y,vecX:0,vecY:0,dampingX:0,qiDelta:0,soundFrame:null,fire:false});
}
export function stepItachiU(pack,s,{worldRan=true,animation=false,constrainedX=s?.x,speedPlus=.5}={}){
 if(!isOriginalItachiNeutralU(pack)||clocks.get(s)!==pack||![constrainedX,speedPlus].every(Number.isFinite))return null;
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),d=s.facing;
 let x=constrainedX+s.vecX*speedPlus,vecX=s.vecX,dampingX=s.dampingX;
 // BaseGameSprite.renderVelocity ignores nonpositive damping.
 if(dampingX>0)vecX=Math.sign(vecX)*Math.max(0,Math.abs(vecX)-dampingX);
 if(animation&&frame===376){x-=15*d;vecX=-15*d;dampingX=1;}
 const fire=animation&&frame===382;
 if(fire){vecX=-.7*d;dampingX=-.4;}
 if(frame===400)return Object.freeze({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,fire:false});
 return own(clocks,pack,{...s,frame,x,vecX,dampingX,fire,actionState:frame>=392?40:11,
   qiDelta:animation&&frame===373?5:0,soundFrame:animation&&[374,382].includes(frame)?frame:null});
}
export function advanceItachiFire(pack,prior,clock,context){
 if(!isOriginalItachiNeutralU(pack))return Object.freeze([]);
 if(context.worldRan===false)return prior;
 const live=prior.filter(q=>shots.get(q)===pack);
 if(clocks.get(clock)===pack&&clock.fire){
  const profile=Object.freeze({...pack.fireMarker(1),symbol:61,start:15,hitSpeed:1,max:999,add:0,loopAt:7,hitAt:8,removeAt:13,holdSeconds:2,hits:1,hitVO});
  live.push(createStockGroundProjectile(profile,{...clock,slot:"p2"},"p2-zh1-"+context.tick));
 }
 // As in stepIchigoGroundProjectiles, the new child receives this render callback.
 return Object.freeze(live.map(q=>own(shots,pack,advanceStockGroundProjectile(q,context))).filter(Boolean));
}
export function collideItachiFire(pack,q,target,context){
 if(!isOriginalItachiNeutralU(pack)||shots.get(q)!==pack||context.worldRan===false)return null;
 const {projectile,contact}=resolveStockGroundProjectileContact(q,target,context);
 if(!contact)return null;
 // Bullet.hit updates speed even though render no longer moves the hit clip.
 const velocity=q.facing*q.profile.hitSpeed*(target.isTouchSide?.5:1);
 return {shot:own(shots,pack,{...projectile,velocity}),gain:contact.ownerQiDelta,
  hit:{hitVO,rect:contact.hitRect,sourceFrame:q.frame,detachedSymbol:61}};
}
