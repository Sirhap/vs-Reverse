// #505 招2/招22, #213 tu, #220 kuwu. The tu branch is a current, actual
// hurtHit test on the target, not "was ever hit" or a collision with its body.
import {isOriginalJuggoDownU} from "./original-stock-juggo.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const F=Object.freeze,clocks=new WeakMap(),children=new WeakMap(),samples=new WeakMap(),receipts=new WeakMap(),branches=new WeakMap(),issued=new WeakSet(),own=(map,p,n)=>(map.set(n,p),F(n));
export const isJuggoDownU=(p,s)=>isOriginalJuggoDownU(p)&&clocks.get(s)===p;
export const isJuggoAttacker=(p,q)=>isOriginalJuggoDownU(p)&&children.get(q)===p;
const vo=(id,power,hitType,hitx,hurtTime,hurtType,isBreakDef)=>F({id,power,hitType,hitx,hity:0,hurtTime,hurtType,isBreakDef});
const vos=F({zh21atm:vo("zh21",10,2,0,300,0,false),zh2atm:vo("zh2",50,3,0,600,0,true),zh22atm:vo("zh22",120,7,20,0,1,true)});
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-Math.max(0,d));
export function enterJuggoDownU(p,a,input,{enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!enabled||!isOriginalJuggoDownU(p)||a?.id!=="juggo"||a.actorSymbol!==505||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||a.active!=="move"||a.actionState!==0||a.pose!=="idle"||a.frame!==1||a.vecX!==0||a.vecY!==0||a.move?.jumpState||![1,-1].includes(a.facing)||![x,a.y,a.vec2X??0,speedPlus].every(Number.isFinite)||
  !input?.skill||!input.down||input.up||input.attack||input.dash||input.assist||input.jump||input.super||input.catch||input.special||input.burst)return null;
 const v=a.vec2X??0,d=a.damping2X??0;
 return own(clocks,p,{frame:355,pose:"attack",actionState:11,actionLabel:"招2",x:x+v*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,vec2X:decay(v,d*speedPlus/.5),damping2X:d,entry:true,castId:F({}),qiDelta:0,cue:null,fire:false});
}
// FighterAttackerCtrler.justHit only inspects target.hurtHit.id. The
// frame callback targets the still-present owner controller, not a cast serial.
export const isJuggoTuFollow=(p,token)=>isOriginalJuggoDownU(p)&&branches.get(token)?.pack===p;
export function stepJuggoDownU(p,s,{worldRan=true,animation=false,x=s?.x,vec2X=s?.vec2X,damping2X=s?.damping2X,speedPlus=.5,branch=null}={}){
 if(!isJuggoDownU(p,s)||s.pose!=="attack")return null;if(!worldRan)return s;
 const n={...s,x:x+(s.entry?0:vec2X*speedPlus),vec2X:s.entry?vec2X:decay(vec2X,damping2X*speedPlus/.5),damping2X,entry:false,fire:false,qiDelta:0,cue:null};
 if(isJuggoTuFollow(p,branch)&&s.actionLabel==="招2"){
  n.frame=415;n.actionLabel="招22"; // gotoAndPlay does not grant a new action state.
 }else if(animation){n.frame++;
  if(n.frame===361)n.qiDelta=10;
  if([365,375,378,424].includes(n.frame))n.cue=n.frame;
  if(n.frame===378||n.frame===425)n.fire=true;
  if(n.frame===395||n.frame===453)n.actionState=40;
  if(n.frame===407||n.frame===464)Object.assign(n,{frame:1,actionLabel:"站立",actionState:0,pose:"idle"});
 }
 return own(clocks,p,n);
}
export function spawnJuggoAttacker(p,s,a,target,tick){
 if(!isJuggoDownU(p,s)||!s.fire||issued.has(s)||a?.id!=="juggo"||a.actorSymbol!==505||a.slot!=="p2"||!a.alive||a.frame!==s.frame||a.facing!==s.facing||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||![a.x,a.y,target.x].every(Number.isFinite))return null;
 const m=p.attackerMount(s.frame);if(!m)return null;issued.add(s);
 const tu=m.symbol===213,d=s.facing,x=tu?a.x+d*Math.min(500,Math.max(50,d*(target.x-a.x))):a.x+d*m.x-.65;
 return own(children,p,{id:"juggo-"+m.symbol+"-"+tick,castId:s.castId,symbol:m.symbol,sourceFrame:s.frame,frame:1,childAge:0,x,y:a.y+m.y-23.9,facing:d,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:tu,inAir:false,allowCrossMapXY:false,allowCrossMapBottom:false,platformContact:null,checking:false,stopped:false,bodyWarm:false,rename:null,cue:null});
}
export function sampleJuggoAttacker(p,q,target,body,{worldRan=true,animation=false}={}){
 if(!worldRan||!animation||!isJuggoAttacker(p,q)||!q.bodyWarm||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||target.cachedBodyFrame!==target.frame||target.canBeHit===false||target.isAllowBeHit===false||target.hitGap||!body)return null;
 const area=p.attackerMark(q.symbol,q.frame,q.x,q.y,q.facing),hitVO=area&&vos[area.name],rect=hitVO&&intersectStockBodies(area,body);
 if(!rect)return null;const h=F({hitVO,rect,sourceFrame:q.sourceFrame,detachedSymbol:q.symbol});samples.set(h,{p,castId:q.castId});return h;
}
export function recordJuggoTuHurt(p,sample,actual){
 const ref=samples.get(sample);if(ref?.p!==p||!isOriginalJuggoDownU(p)||sample.hitVO!==vos.zh2atm||actual?.kind!=="hit"||actual.attacker!=="p2"||actual.target!=="p1"||actual.id!=="zh2"||actual.detachedSymbol!==213)return null;
 const token=F({id:"zh2"});receipts.set(token,ref);return token;
}
export function advanceJuggoAttacker(p,q,{worldRan=true,animation=false,stage,speedPlus=.5,targetBody=null,ownerAvailable=true,targetHurt=null,bow=null}={}){
 if(!isJuggoAttacker(p,q))return null;if(!worldRan)return q;
 const n=stepStockJumpPhysics(q,{stage,speedPlus});n.rename=null;n.cue=null;
 if(q.symbol===213&&isJuggoAttacker(p,bow)&&bow.symbol===220&&bow.rename==="bow"){
  n.frame=70;n.stopped=false;n.bodyWarm=false;return own(children,p,n);
 }
 if(q.symbol===220&&q.checking&&q.frame<=5){
  const mark=p.attackerMark(220,q.frame,n.x,n.y,n.facing);
  if(mark?.name==="hitmc"&&intersectStockBodies(mark,targetBody)){
   n.frame=6;n.stopped=false;n.checking=false;n.vecX=0;n.cue=160;n.rename="bow";n.bodyWarm=false;
  }
 }
 if(animation){n.childAge++;if(!n.stopped){
  n.frame++;n.bodyWarm=true;
  if(n.symbol===213&&n.frame===16){
   const proof=receipts.get(targetHurt);
   if(ownerAvailable&&proof?.p===p){n.rename=F({label:"招22"});branches.set(n.rename,{pack:p,castId:n.castId});}
   else n.frame=49;
  }
  if(n.symbol===213&&(n.frame===56||n.frame===78)||n.symbol===220&&n.frame===18)return null;
  if(n.symbol===220&&n.frame===2){n.vecX=30*n.facing;n.checking=true;n.allowCrossMapXY=n.allowCrossMapBottom=true;}
  if(n.symbol===220&&n.frame===5)n.stopped=true;
 }}
 return own(children,p,n);
}

// #213 F16 calls owner_mc_ctrler.gotoAndPlay regardless of the owner's
// interrupted/root label; this only changes its timeline, not actionState.
export function forceJuggoTuFollow(p,token,a){
 if(!isJuggoTuFollow(p,token)||a?.id!=="juggo"||a.slot!=="p2"||a.actorSymbol!==505||!a.alive)return null;
 return own(clocks,p,{frame:415,pose:"attack",actionState:a.actionState,actionLabel:"招22",x:a.x,y:a.y,facing:a.facing,
  vecX:a.vecX,vecY:a.vecY,vec2X:a.vec2X??0,damping2X:a.damping2X??0,entry:false,castId:branches.get(token).castId,qiDelta:0,cue:null,fire:false});
}
export function bowJuggoAttacker(p,tu,kuwu){
 return isJuggoAttacker(p,tu)&&tu.symbol===213&&isJuggoAttacker(p,kuwu)&&kuwu.symbol===220&&kuwu.rename==="bow"?
  own(children,p,{...tu,frame:70,rename:null,stopped:false,bodyWarm:false,cue:null}):null;
}
