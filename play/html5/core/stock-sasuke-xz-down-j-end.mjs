// Original #602 F417 continuation only from the signed F394–401 grant.
import {isOriginalSasukeXzDownJEnd,isOriginalSasukeXzDownJStart} from "./original-stock-sasuke-xz.mjs";
import {isSasukeXzDownJStart} from "./stock-sasuke-xz-down-j-start.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),children=new WeakMap();
const own=(map,p,s)=>{map.set(s,p);return F(s);};
const vo=F({id:"kj12",power:80,hitType:7,hitx:5,hity:-4,hurtTime:0,hurtType:1,isBreakDef:false});
export const isSasukeXzDownJEnd=(p,s)=>isOriginalSasukeXzDownJEnd(p)&&states.get(s)===p;
export const isSasukeXzDownJEndChild=(p,s)=>isOriginalSasukeXzDownJEnd(p)&&children.get(s)===p;
function advance(p,s,{animation=false,worldRan=true,x=s.x,targetX=null}={}){
 if(!worldRan)return s;
 const n={...s,x,soundFrame:null,spawn:false,spawnTargetX:null};
 if(animation){
  ++n.frame;n.bodyWarm=true;
  if(n.frame===418||n.frame===422)n.soundFrame=n.frame;
  if(n.frame===422&&Number.isFinite(targetX)){n.spawn=true;n.spawnTargetX=targetX;}
  if(n.frame===434)n.actionState=40;
  if(n.frame===441)return own(states,p,{...n,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false});
 }
 return own(states,p,n);
}
export function enterSasukeXzDownJEnd(p,startPack,a,b,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5}={}){
 const prior=a?.xzDownJStart;
 if(!enabled||!isOriginalSasukeXzDownJEnd(p)||!isOriginalSasukeXzDownJStart(startPack)||!isSasukeXzDownJStart(prior)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||
 a.active!=="xz-down-j-start"||prior.phase!=="strike"||prior.frame<394||prior.frame>=402||prior.actionState!==11||!prior.grants.includes("砍技12")||input?.attack!==true||["up","jump","skill","dash","super","assist"].some(k=>input[k]))return null;
 const x=constrainedX+a.vecX*speedPlus,facing=b.x<x?-1:b.x>x?1:a.facing;
 return advance(p,{frame:417,phase:"down-j-end",pose:"attack",actionLabel:"砍技12",actionState:11,x,y:a.y,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false},{animation,targetX:b.x});
}
export function stepSasukeXzDownJEnd(p,s,opts){
 if(!isSasukeXzDownJEnd(p,s)||s.phase!=="down-j-end")throw Error("Expected signed #602 砍技12");
 return advance(p,s,opts);
}
export function spawnSasukeXzDownJEndChild(p,s,birthTick=null){
 if(!isSasukeXzDownJEnd(p,s)||!s.spawn||s.frame!==422)return null;
 return own(children,p,{symbol:202,frame:2,birthTick,x:s.spawnTargetX,y:s.y-2.8,facing:s.facing,vecX:0,vecY:0,isApplyG:false});
}
export function stepSasukeXzDownJEndChild(p,s,{animation=false,worldRan=true}={}){
 if(!isSasukeXzDownJEndChild(p,s))throw Error("Expected signed #202");
 if(!worldRan||!animation)return s;
 const frame=s.frame+1;return frame>=28?null:own(children,p,{...s,frame});
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzDownJEndChild(p,s,b,body,{animation}={}){
 if(!animation||!isSasukeXzDownJEndChild(p,s)||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const marker=p.detachedAttackArea(s.frame,s.x,s.y,s.facing,"kj12atm"),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO:vo,rect:r,sourceFrame:s.frame,detachedSymbol:202}):null;
}
