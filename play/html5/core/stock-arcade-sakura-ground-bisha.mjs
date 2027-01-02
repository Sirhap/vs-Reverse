// Original #629 ordinary I: source checker is non-damaging and may only
// branch on a real opposing body. The damaging branch is a separate gate.
import {isOriginalSakuraGroundBisha} from "./original-stock-sakura-ground-bisha.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,owned=new WeakMap(),own=(p,s)=>{owned.set(s,p);return f(s);};
const damp=(n,d)=>Math.sign(n)*Math.max(0,Math.abs(n)-d);
export const ownsSakuraGroundBisha=(p,s)=>isOriginalSakuraGroundBisha(p)&&owned.get(s)===p;
export function beginSakuraGroundBisha(pack,a,command,{enabled=false,animation=false,x=a?.x,speedPlus=.5}={}){
 if(!enabled||!isOriginalSakuraGroundBisha(pack)||command?.action!=="bisha"||a?.id!=="sakura"||a.actorSymbol!==629||a.slot!=="p2"||!a.alive||a.inAir||!a.grounded||!a.isTouchBottom||
  a.active!=="move"||a.actionState!==0||a.cachedBodyFrame!==a.frame||!(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=23)||
  ![a.x,a.y,a.qi,x,speedPlus].every(Number.isFinite)||a.qi<100||speedPlus<=0||![1,-1].includes(a.facing))return null;
 return own(pack,{frame:animation?557:556,pose:"bisha",actionState:12,actionLabel:"必杀",x:x+((a.vecX??0)+(a.vec2X??0))*speedPlus,y:a.y,
  facing:a.facing,qi:a.qi-100,casterOnly:false,checker:false,branch:false,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:damp(a.vec2X??0,(a.damping2X??.9)*speedPlus/.5),
  damping2X:a.damping2X??0,bodyWarm:animation,events:f([])});
}
export function stepSakuraGroundBisha(pack,s,{worldRan=true,animation=false,paused=false,x=s?.x,speedPlus=.5,targetBody=null}={}){
 if(!ownsSakuraGroundBisha(pack,s)||s.frame<556||s.frame>=603)return null;
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(!Number.isFinite(x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const n={...s,bodyWarm:s.bodyWarm,events:[],branch:false};
 if(!s.casterOnly){
  n.x=x+(s.vecX+s.vec2X)*speedPlus;n.vecX=damp(s.vecX,s.dampingX*speedPlus/.5);n.vec2X=damp(s.vec2X,s.damping2X*speedPlus/.5);
  if(s.checker&&targetBody&&stockSecondJIntersection(pack.marker(n,"checker"),targetBody)){
   // FighterMcCtrler.doAction stops primary velocity, clears old grant,
   // and jumps to the original 必杀2. No HP debit on this scanner.
   Object.assign(n,{frame:603,actionLabel:"必杀2",vecX:0,dampingX:0,checker:false,branch:true,bodyWarm:false});
   n.events.push("checker");
   return own(pack,{...n,events:f(n.events)});
  }
 }
 if(animation){
  const frame=++n.frame;n.bodyWarm=true;
  if(frame===560){n.casterOnly=true;n.events.push("cinema-start");}
  if(frame===583){n.casterOnly=false;n.events.push("cinema-end");}
  if(frame===588){n.checker=true;n.vecX=18*n.facing;n.dampingX=.6;n.events.push("cue-58");}
  if(frame===593){n.checker=false;n.actionState=40;}
  if(frame===600){Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,checker:false,bodyWarm:false});}
 }
 n.events=f(n.events);return own(pack,n);
}
