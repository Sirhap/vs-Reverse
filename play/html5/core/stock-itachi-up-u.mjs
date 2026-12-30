// Ordinary #566 招3/F300–324; original #178 diagonal bullet.
import {isOriginalItachiUpU} from "./original-stock-itachi.mjs";
import {readItachiChainHitVO} from "./stock-itachi-first-j.mjs";
import {hasItachiDownUGrant} from "./stock-itachi-down-u.mjs";
import {createStockGroundProjectile,advanceStockGroundProjectile,resolveStockGroundProjectileContact} from "./stock-ichigo-ground-u.mjs";
const F=Object.freeze,clocks=new WeakMap(),shots=new WeakMap(),issued=new WeakSet();
const own=(set,p,s)=>{if(s)set.set(s,p);return F(s);};
const vo=F({id:"zh3",power:60,hitType:6,hitx:3,hity:-3,hurtTime:500,hurtType:0,isBreakDef:false});
export function enterItachiUpU(p,a,input,{chainPack,downUPack,enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalItachiUpU(p)||a?.id!=="itachi"||a.actorSymbol!==566||!a.alive||!a.grounded||a.inAir||a.vecY!==0||
  ![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,speedPlus].every(Number.isFinite)||input?.up!==true||input.skill!==true||
  ["left","right","down","attack","jump","dash","guard","catch","super","special","burst","assist"].some(k=>input[k]))return null;
 const j=a.candidateJ,k4=a.active==="candidate-j"&&j?.frame===a.frame&&a.frame>=217&&a.frame<225&&readItachiChainHitVO(chainPack,j)?.id==="k4";
 const down=a.active==="itachi-down-u"&&a.itachiDownU?.frame===a.frame&&hasItachiDownUGrant(downUPack,a.itachiDownU,"up-u");
 const idle=a.active==="move"&&a.actionState===0&&a.pose==="idle"&&a.frame===1&&a.vecX===0;
 if(!k4&&!down&&!idle)return null;
 return own(clocks,p,{pose:"attack",actionLabel:"招3",actionState:11,frame:300,facing:a.facing,x:a.x+a.vecX*speedPlus,y:a.y,vecX:0,vecY:0,dampingX:0,qiDelta:0,soundFrame:null,fire:false,from:k4?"k4":down?"down-u":"idle"});
}
export function stepItachiUpU(p,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!isOriginalItachiUpU(p)||clocks.get(s)!==p||!Number.isFinite(constrainedX))return null;
 if(!worldRan)return s;
 const f=s.frame+Number(animation);
 if(f===324)return F({...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,fire:false,soundFrame:null,qiDelta:0});
 return own(clocks,p,{...s,x:constrainedX,frame:f,actionState:f>=319?40:11,fire:animation&&f===303,qiDelta:animation&&f===301?10:0,soundFrame:animation&&[301,303].includes(f)?f:null});
}
export const hasItachiUpUGrant=(p,s,route)=>isOriginalItachiUpU(p)&&clocks.get(s)===p&&s.frame>=310&&s.frame<319&&["follow-up-u","up-bisha"].includes(route);
export function advanceItachiUpUShots(p,prior,clock,c){
 if(!isOriginalItachiUpU(p))return F([]);if(c.worldRan===false)return prior;
 const live=prior.filter(q=>shots.get(q)===p);
 if(clocks.get(clock)===p&&clock.fire&&!issued.has(clock)){
  const profile=F({...p.fireMarker(1),symbol:178,start:20,startY:-20,add:-.8,addY:.8,max:999,loopAt:3,hitAt:7,removeAt:11,holdSeconds:.9,hits:1,hitVO:vo});issued.add(clock);
  live.push(createStockGroundProjectile(profile,{...clock,slot:"p2"},"p2-zh3-"+c.tick));
 }
 return F(live.map(q=>own(shots,p,advanceStockGroundProjectile(q,c))).filter(Boolean));
}
export function collideItachiUpUShot(p,q,target,c){
 if(!isOriginalItachiUpU(p)||shots.get(q)!==p||c.worldRan===false)return null;
 const {projectile,contact}=resolveStockGroundProjectileContact(q,target,c);if(!contact)return null;
 return {shot:own(shots,p,projectile),gain:contact.ownerQiDelta,hit:{hitVO:vo,rect:contact.hitRect,sourceFrame:q.frame,detachedSymbol:178}};
}
