// Original #602 neutral I and its independent #319 source.
import {isOriginalSasukeXzGroundBisha,isOriginalSasukeXzDownJStart} from "./original-stock-sasuke-xz.mjs";
import {readSasukeXzChainHitVO,hasSasukeXzDashGrant} from "./stock-sasuke-xz-first-j.mjs";
import {isSasukeXzDownJStart} from "./stock-sasuke-xz-down-j-start.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),children=new WeakMap(),own=(m,p,s)=>{m.set(s,p);return F(s);};
const HIT=F({id:"bs",power:280,hitType:7,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false});
export const isSasukeXzGroundBisha=(p,s)=>isOriginalSasukeXzGroundBisha(p)&&states.get(s)===p;
export const isSasukeXzGroundBishaChild=(p,s)=>isOriginalSasukeXzGroundBisha(p)&&children.get(s)===p;
function advance(p,s,{animation=false,target}={}){
 let n={...s,cues:F([]),bishaEvent:null,shine:null,spawn:false};
 if(animation){
  ++n.frame;n.bodyWarm=true;
  if(n.frame===835){n.casterOnly=true;n.bishaEvent="start";n.cues=F([8]);}
  if(n.frame===845)n.cues=F([303]);
  if(n.frame===864){n.casterOnly=false;n.bishaEvent="end";n.vecX=6*n.facing;n.dampingX=.4;n.facing=target?.x<n.x?-1:target?.x>n.x?1:n.facing;}
  if(n.frame===865){n.shine=0;n.spawn=true;n.cues=F([320]);}
  if(n.frame===891)return own(states,p,{...n,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,vecX:0,dampingX:0});
 }
 return own(states,p,n);
}
export function enterSasukeXzGroundBisha(p,a,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5,chainPack=null,j5Pack=null,downJPack=null,target}={}){
 if(!enabled||!isOriginalSasukeXzGroundBisha(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<100||
 input?.super!==true||["up","down","attack","skill","dash","assist","jump"].some(k=>input[k]))return null;
 const j=a.candidateJ,d=a.xzDownJStart;
 const j3=a.active==="candidate-j"&&j?.actionLabel==="砍3"&&j.frame>=247&&j.frame<252&&readSasukeXzChainHitVO(chainPack,j);
 const j5=a.active==="candidate-j"&&hasSasukeXzDashGrant(j5Pack,j);
 const sj=a.active==="xz-down-j-start"&&isOriginalSasukeXzDownJStart(downJPack)&&isSasukeXzDownJStart(d)&&d.frame>=394&&d.frame<402&&d.grants.includes("必杀");
 if(!j3&&!j5&&!sj&&(a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0))return null;
 const x=constrainedX+a.vecX*speedPlus;
 return advance(p,{frame:833,phase:"ground-bisha",pose:"skill",actionLabel:"必杀",actionState:12,x,y:a.y,facing:a.facing,
  vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false,casterOnly:false,qi:a.qi-100},{animation,target});
}
export function stepSasukeXzGroundBisha(p,s,{animation=false,worldRan=true,paused=false,target,x=s.x,constrainedX=x,speedPlus=.5}={}){
 if(!isSasukeXzGroundBisha(p,s)||s.phase!=="ground-bisha")throw Error("Expected signed #602 neutral I");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n=s.casterOnly?s:{...s,x:constrainedX+s.vecX*speedPlus,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX)};
 return advance(p,n,{animation,target});
}
export function spawnSasukeXzGroundBishaChild(p,s,birthTick=null){
 if(!isSasukeXzGroundBisha(p,s)||!s.spawn||s.frame!==865)return null;
 // BaseGameSprite.direct overwrites scaleX but not original scaleY=.744857.
 return own(children,p,{symbol:319,frame:2,phase:"travel",birthTick,x:s.x+12*s.facing-.55,y:s.y-2.25,facing:s.facing,
  vecX:13*s.facing,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:false,isFighter:false,inAir:true});
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function stepSasukeXzGroundBishaChild(p,s,body,{worldRan=true,animation=false,stage,camera,speedPlus=.5}={}){
 if(!isSasukeXzGroundBishaChild(p,s))throw Error("Expected signed #319");
 if(!worldRan)return s;
 let n=stepStockJumpPhysics(s,{stage,camera,speedPlus});
 const marker=s.phase==="travel"&&p.detachedAttackArea(s.frame,n.x,n.y,s.facing,"mian");
 if(marker&&body&&stockSecondJIntersection(rect(marker),rect(body)))n={...n,frame:25,phase:"hit",vecX:5*s.facing,dampingX:.1};
 if(animation){++n.frame;if(n.phase==="travel"&&n.frame===24||n.frame>=44)return null;if(n.frame===28)n.phase="tail";}
 return own(children,p,n);
}
export function sampleSasukeXzGroundBishaChild(p,s,b,body,{animation}={}){
 if(!animation||!isSasukeXzGroundBishaChild(p,s)||s.phase!=="hit"||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const marker=p.detachedAttackArea(s.frame,s.x,s.y,s.facing,"bsatm"),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO:HIT,rect:r,sourceFrame:s.frame,detachedSymbol:319}):null;
}
