// Original Uryuu #387 F292–327 upper ground U. The F303–304 zh3
// rectangle belongs to the fighter, not a detached projectile.
import {isOriginalUryuuUpU,isOriginalUryuuGroundU} from "./original-stock-uryuu.mjs";
import {hasUryuuUpUGrant,hasUryuuGroundUGrant} from "./stock-uryuu-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s));
const hitVO=F({id:"zh3",power:150,hitType:5,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false});
export function enterUryuuUpU(pack,a,input,{enabled=false}={}){
 if(!enabled||!isOriginalUryuuUpU(pack)||a?.id!=="uryuu"||a.slot!=="p2"||a.actorSymbol!==387||!a.alive||!a.grounded||a.inAir||
   ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.up||!input.skill||input.attack||input.super||input.left||input.right)return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),grant=a.active==="candidate-j"&&hasUryuuUpUGrant(a.candidateJ)&&a.frame===a.candidateJ.frame;
 if(!free&&!grant)return null;
 return own(pack,{frame:292,x:a.x,y:a.y,facing:a.facing,pose:"attack",actionState:11,actionLabel:"招3",vecX:0,vecY:0,dampingX:0,dampingY:0,qiDelta:0,soundFrame:null,shine:null,from:free?a.pose:a.candidateJ.actionLabel});
}
export function stepUryuuUpU(pack,a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!isOriginalUryuuUpU(pack)||states.get(a)!==pack)throw TypeError("authentic original upper U required");
 if(!worldRan)return a;
 const frame=a.frame+Number(animation),s={...a,x:constrainedX,frame,qiDelta:animation&&frame===293?10:0,soundFrame:animation&&[294,299].includes(frame)?frame:null,shine:animation&&frame===303?11382189:null};
 if(frame===327)return F({...s,frame:1,pose:"idle",actionState:0,actionLabel:"站立"});
 if(frame>=311)s.actionState=40;
 return own(pack,s);
}
export function sampleUryuuUpU(pack,a,actor,target){
 if(!isOriginalUryuuUpU(pack)||states.get(a)!==pack||![303,304].includes(a.frame)||!target)return null;
 const marker=pack.attackArea(a.frame,actor.x,actor.y,actor.facing);
 const r=marker&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 return r?{hitVO,rect:r}:null;
}

// Original neutral U fires the independently owned #88 at F336.
export function enterUryuuGroundU(pack,a,input,{enabled=false}={}){
 if(!enabled||!isOriginalUryuuGroundU(pack)||a?.id!=="uryuu"||a.slot!=="p2"||a.actorSymbol!==387||!a.alive||!a.grounded||a.inAir||
   ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.skill||input.up||input.down||input.attack||input.super||input.left||input.right)return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),grant=a.active==="candidate-j"&&hasUryuuGroundUGrant(a.candidateJ)&&a.frame===a.candidateJ.frame;
 if(!free&&!grant)return null;
 return own(pack,{frame:328,x:a.x,y:a.y,facing:a.facing,pose:"attack",actionState:11,actionLabel:"招1",vecX:0,vecY:0,dampingX:0,dampingY:0,qiDelta:0,soundFrame:null,fire:false,childTick:0,from:free?a.pose:a.candidateJ.actionLabel});
}
export function stepUryuuGroundU(pack,a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!isOriginalUryuuGroundU(pack)||states.get(a)!==pack)throw TypeError("authentic original neutral U required");
 if(!worldRan)return a;
 const frame=a.frame+Number(animation),s={...a,x:constrainedX,frame,qiDelta:animation&&frame===329?5:0,soundFrame:animation&&[330,339].includes(frame)?frame:null,fire:animation&&frame===336,childTick:frame>=330&&frame<=335?(frame-330)%4:0};
 if(frame===349)return F({...s,frame:1,pose:"idle",actionState:0,actionLabel:"站立"});
 if(frame>=341)s.actionState=40;
 return own(pack,s);
}
export function groundUryuuArrowSeed(pack,a){
 return isOriginalUryuuGroundU(pack)&&states.get(a)===pack&&a.frame===336&&a.fire?pack.groundArrowSeed(a.x,a.y,a.facing):null;
}
