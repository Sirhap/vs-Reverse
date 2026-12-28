// Original #602 neutral W+U starts F701; F700 auto-face is a distinct S+J derivation.
import {isOriginalSasukeXzUpU,isOriginalSasukeXzDownJStart} from "./original-stock-sasuke-xz.mjs";
import {readSasukeXzJ4HitVO} from "./stock-sasuke-xz-first-j.mjs";
import {isSasukeXzDownJStart} from "./stock-sasuke-xz-down-j-start.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),children=new WeakMap();
const own=(map,p,s)=>{map.set(s,p);return F(s);};
const vo=F({
 zh31:F({id:"zh31",power:30,hitType:2,hitx:3,hity:-3,hurtTime:400,hurtType:0,isBreakDef:false}),
 zh3:F({id:"zh3",power:60,hitType:3,hitx:5,hity:-8,hurtTime:600,hurtType:0,isBreakDef:false})
});
export const isSasukeXzUpU=(p,s)=>isOriginalSasukeXzUpU(p)&&states.get(s)===p;
export const isSasukeXzUpUChild=(p,s)=>isOriginalSasukeXzUpU(p)&&children.get(s)===p;
function advance(p,s,{animation=false,worldRan=true,x=s.x}={}){
 if(!worldRan)return s;
 let n={...s,x,qiDelta:0,soundFrame:null,shine:null,spawn:false};
 if(animation){
  ++n.frame;n.bodyWarm=true;
  if(n.frame===701)n.qiDelta=5;
  if(n.frame===702||n.frame===707)n.soundFrame=n.frame;
  if(n.frame===707){n.shine=5422583;n.spawn=true;}
  if(n.frame===711)n.steel=false;
  // No 招22 frame label exists. Original setZhao2("招22") is rejected by checkFrame().
  if(n.frame===719)n.grants=F(["砍技2","上必杀1"]);
  if(n.frame===724)n.grants=F([]);
  if(n.frame===733)return own(states,p,{...n,frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",bodyWarm:false});
 }
 return own(states,p,n);
}
export function enterSasukeXzUpU(p,a,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5,j4Pack=null,downJPack=null,target=null}={}){
 if(!enabled||!isOriginalSasukeXzUpU(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||
 input?.skill!==true||input.up!==true||["down","attack","super","dash","assist","jump"].some(k=>input[k]))return null;
 const j4=a.active==="candidate-j"&&a.candidateJ?.actionLabel==="砍4"&&a.candidateJ.frame>=283&&a.candidateJ.frame<293&&readSasukeXzJ4HitVO(j4Pack,a.candidateJ);
 const d=a.xzDownJStart,downJ=a.active==="xz-down-j-start"&&isOriginalSasukeXzDownJStart(downJPack)&&isSasukeXzDownJStart(d)&&d.frame>=394&&d.frame<402&&d.grants.includes("招30")&&Number.isFinite(target?.x);
 if(!j4&&!downJ&&(a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0))return null;
 const x=constrainedX+a.vecX*speedPlus,facing=downJ?(target.x<x?-1:target.x>x?1:a.facing):a.facing;
 const s=advance(p,{frame:downJ?700:701,phase:"up-u",pose:"skill",actionLabel:downJ?"招30":"招3",actionState:11,x,y:a.y,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false,steel:false,grants:F([])},{animation});
 return downJ?s:own(states,p,{...s,qiDelta:5});
}
export function stepSasukeXzUpU(p,s,opts){
 if(!isSasukeXzUpU(p,s)||s.phase!=="up-u")throw Error("Expected signed #602 W+U");
 return advance(p,s,opts);
}
export function spawnSasukeXzUpUChild(p,s,birthTick=null){
 if(!isSasukeXzUpU(p,s)||!s.spawn||s.frame!==707)return null;
 return own(children,p,{symbol:289,frame:2,birthTick,x:s.x+22.1*s.facing-.55,y:s.y-2.3,facing:s.facing,vecX:0,vecY:0,isApplyG:false});
}
export function stepSasukeXzUpUChild(p,s,{animation=false,worldRan=true}={}){
 if(!isSasukeXzUpUChild(p,s))throw Error("Expected signed #289");
 if(!worldRan||!animation)return s;
 const frame=s.frame+1;return frame>=24?null:own(children,p,{...s,frame});
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzUpUChild(p,s,b,body,{animation}={}){
 if(!animation||!isSasukeXzUpUChild(p,s)||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const key=s.frame<10?"zh31":"zh3",marker=p.detachedAttackArea(s.frame,s.x,s.y,s.facing,key+"atm"),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO:vo[key],rect:r,sourceFrame:s.frame,detachedSymbol:289}):null;
}
