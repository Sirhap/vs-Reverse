// #505 F312 addQi(5); only the two actual frame callbacks detach #171s.
// doAction clears primary velocity after the current world movement; secondary knockback survives.
import {isOriginalJuggoNeutralU} from "./original-stock-juggo.mjs";
import {hasJuggoChainGrant} from "./stock-juggo-first-j.mjs";
import {hasJuggoDirectionJGrant} from "./stock-juggo-direction-j.mjs";
import {createStockGroundProjectile,advanceStockGroundProjectile,resolveStockGroundProjectileContact} from "./stock-ichigo-ground-u.mjs";
const F=Object.freeze,clocks=new WeakMap(),shots=new WeakMap(),issued=new WeakSet();
const own=(map,p,s)=>{map.set(s,p);return F(s);};
export const isJuggoNeutralU=(p,s)=>isOriginalJuggoNeutralU(p)&&clocks.get(s)===p;
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-Math.max(0,d));
const hitVO=(id,hitType,hurtType)=>F({id,power:50,hitType,hitx:8,hity:0,hurtTime:500,hurtType,isBreakDef:false});
const damage=F({314:hitVO("zh1",4,0),322:hitVO("zh11",7,1)});
export function enterJuggoU(p,a,i,{direction,enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!enabled||!isOriginalJuggoNeutralU(p)||a?.id!=="juggo"||a.actorSymbol!==505||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||a.vecY!==0||
    ![1,-1].includes(a.facing)||![x,a.y,a.vecX,speedPlus].every(Number.isFinite)||!i?.skill||i.up||i.down||
    i.attack||i.super||i.assist||i.jump||i.dash||i.catch||i.burst||i.special)return null;
 const free=a.active==="move"&&a.actionState===0&&(a.pose==="idle"&&a.frame===1&&a.vecX===0||
   a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<23&&a.vecX===7*a.facing);
 const chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasJuggoChainGrant(a.candidateJ,"u");
 const follow=a.active==="juggo-direction-j"&&a.juggoDirectionJ?.frame===a.frame&&hasJuggoDirectionJGrant(direction,a.juggoDirectionJ,"u");
 if(!free&&!chain&&!follow)return null;
 const v=a.vec2X??0,d=a.damping2X??0;
 return own(clocks,p,{from:free?a.pose:a.actionLabel,frame:312,pose:"attack",actionLabel:"招1",actionState:11,
  x:x+(a.vecX+v)*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,vec2X:decay(v,d*speedPlus/.5),damping2X:d,pendingEntry:true,qiDelta:5,soundFrame:null,fire:false});
}
export function stepJuggoU(p,s,{worldRan=true,animation=false,constrainedX=s?.x,speedPlus=.5,vec2X=s?.vec2X,damping2X=s?.damping2X}={}){
 if(!isJuggoNeutralU(p,s)||![constrainedX,speedPlus,vec2X,damping2X].every(Number.isFinite))return null;
 if(!worldRan)return s;
 const f=s.frame+Number(animation),fire=animation&&Object.hasOwn(damage,f),
  x=constrainedX+(s.pendingEntry?0:vec2X*speedPlus),v=s.pendingEntry?vec2X:decay(vec2X,damping2X*speedPlus/.5);
 const n={...s,frame:f,x,vec2X:v,damping2X,pendingEntry:false,qiDelta:s.pendingEntry?5:0,soundFrame:fire?f:null,fire};
 if(f===342)return F({...n,frame:1,pose:"idle",actionLabel:"站立",actionState:0});
 return own(clocks,p,n);
}
export function advanceJuggoShots(p,prior,clock,c){
 if(!isOriginalJuggoNeutralU(p))return F([]);
 if(c.worldRan===false)return prior;
 const active=prior.filter(q=>shots.get(q)===p);
 if(isJuggoNeutralU(p,clock)&&clock.fire&&!issued.has(clock)){
  const s=p.shotSpec(clock.frame);issued.add(clock);
  const profile=F({...s,rect:s.bounds,start:20,max:999,add:0,loopAt:s.loop,hitAt:s.hit,removeAt:s.total-1,holdSeconds:2,hits:1,hitVO:damage[clock.frame],sourceFrame:clock.frame});
  active.push(createStockGroundProjectile(profile,{...clock,slot:"p2"},"juggo-"+clock.frame+"-"+c.tick));
 }
 return F(active.map(q=>advanceStockGroundProjectile(q,c)).filter(Boolean).map(q=>own(shots,p,q)));
}
export function collideJuggoShot(p,q,target,c){
 if(!isOriginalJuggoNeutralU(p)||shots.get(q)!==p||target?.slot!=="p1"||c.worldRan===false)return null;
 const {projectile,contact}=resolveStockGroundProjectileContact(q,target,c);if(!contact)return null;
 const shot=own(shots,p,target.isTouchSide?{...projectile,velocity:projectile.velocity*.5}:projectile);
 return {shot,gain:contact.ownerQiDelta,hit:{hitVO:contact.hitVO,rect:contact.hitRect,sourceFrame:q.profile.sourceFrame,detachedSymbol:171}};
}
