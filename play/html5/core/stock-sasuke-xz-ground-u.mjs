// Signed #602 neutral ground U F539–565 with detached #253 checker/hit branch.
import {isOriginalSasukeXzGroundU,isOriginalSasukeXzDownJStart} from "./original-stock-sasuke-xz.mjs";
import {isSasukeXzDownJStart} from "./stock-sasuke-xz-down-j-start.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,clocks=new WeakMap(),children=new WeakMap();
const own=(map,p,s)=>{map.set(s,p);return F(s);};
const VO=F({
 zh11atm:F({id:"zh11",power:10,hitType:2,hitx:1,hity:0,hurtTime:400,hurtType:0,isBreakDef:false}),
 zh1atm:F({id:"zh1",power:100,hitType:7,hitx:7,hity:0,hurtTime:0,hurtType:1,isBreakDef:false}),
});
export const isStockSasukeXzGroundU=(p,s)=>isOriginalSasukeXzGroundU(p)&&clocks.get(s)===p;
export const isStockSasukeXzGroundUChild=(p,s)=>isOriginalSasukeXzGroundU(p)&&children.get(s)===p;
function advance(p,s,animation){
 let n={...s,qiDelta:0,soundFrame:null,spawn:false};
 if(animation){
  ++n.frame;n.bodyWarm=true;
  if(n.frame===540)n.qiDelta=5;
  if(n.frame===542||n.frame===543)n.soundFrame=n.frame;
  if(n.frame===544)n.spawn=true;
  if(n.frame===565)return own(clocks,p,{...n,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false});
 }
 return own(clocks,p,n);
}
export function enterSasukeXzGroundU(p,a,b,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5,downJPack=null}={}){
 if(!enabled||!isOriginalSasukeXzGroundU(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||
  input?.skill!==true||["up","down","attack","super","dash","assist","jump"].some(k=>input[k]))return null;
 const d=a.xzDownJStart,downJ=a.active==="xz-down-j-start"&&isOriginalSasukeXzDownJStart(downJPack)&&isSasukeXzDownJStart(d)&&d.frame>=394&&d.frame<402&&d.grants.includes("招1");
 if(!downJ&&(a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0))return null;
 const x=constrainedX+a.vecX*speedPlus,facing=b.x<x?-1:b.x>x?1:a.facing;
 return advance(p,{frame:539,phase:"ground-u",pose:"skill",actionLabel:"招1",actionState:11,x,y:a.y,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false},animation);
}
export function stepSasukeXzGroundU(p,s,{animation=false,worldRan=true,x=s.x}={}){
 if(!isStockSasukeXzGroundU(p,s)||s.phase!=="ground-u")throw Error("Expected signed #602 ground U");
 return worldRan?advance(p,{...s,x},animation):s;
}
export function spawnSasukeXzGroundUChild(p,s,birthTick=null){
 if(!isStockSasukeXzGroundU(p,s)||!s.spawn||s.frame!==544)return null;
 // FighterAttacker.init: owner + signed local #253 placement, default applyG true.
 return own(children,p,{symbol:253,id:544,frame:2,phase:"travel",birthTick,x:s.x+25*s.facing-.55,y:s.y-2.25,facing:s.facing,vecX:8*s.facing,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:true,isFighter:false,inAir:true});
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function stepSasukeXzGroundUChild(p,s,targetBody,{animation=false,worldRan=true,stage,camera,speedPlus=.5}={}){
 if(!isStockSasukeXzGroundUChild(p,s))throw Error("Expected signed #253");
 if(!worldRan)return s;
 let n=stepStockJumpPhysics(s,{stage,camera,speedPlus});
 // renderCheckTargetHit detects real target body, not a damage or hit-gap grant.
 if(s.phase==="travel"&&s.frame>=2&&p.detachedAttackArea(s.frame,n.x,n.y,n.facing,"zh10atm")&&targetBody){
  const checker=p.detachedAttackArea(s.frame,n.x,n.y,n.facing,"zh10atm");
  if(stockSecondJIntersection(rect(checker),rect(targetBody)))n={...n,frame:38,phase:"hit",dampingX:10};
 }
 if(animation){++n.frame;
  if(n.frame===2)n.vecX=8*n.facing;
  if(n.phase==="travel"&&n.frame===37||n.frame>=65)return null;
  if(n.frame===48)n.phase="tail";
 }
 return own(children,p,n);
}
export function sampleSasukeXzGroundUChild(p,s,b,body,{animation}={}){
 if(!animation||!isStockSasukeXzGroundUChild(p,s)||s.phase!=="hit"||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const key=s.frame<45?"zh11atm":"zh1atm",marker=p.detachedAttackArea(s.frame,s.x,s.y,s.facing,key),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO:VO[key],rect:r,sourceFrame:s.frame,detachedSymbol:253}):null;
}
