// Original #602 W+J F474–510, target-relative teleport/retreat and static child #233.
import {isOriginalSasukeXzUpJ} from "./original-stock-sasuke-xz.mjs";
import {readSasukeXzJ4HitVO} from "./stock-sasuke-xz-first-j.mjs";
import {isSasukeXzUpU} from "./stock-sasuke-xz-up-u.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const F=Object.freeze,states=new WeakMap(),children=new WeakMap();
const own=(map,p,s)=>{map.set(s,p);return F(s);};
const vo=F({
 kj21:F({id:"kj21",power:30,hitType:2,hitx:3,hity:0,hurtTime:600,hurtType:0,isBreakDef:false}),
 kj2:F({id:"kj2",power:30,hitType:7,hitx:10,hity:5,hurtTime:0,hurtType:1,isBreakDef:false})
});
export const isSasukeXzUpJ=(p,s)=>isOriginalSasukeXzUpJ(p)&&states.get(s)===p;
export const isSasukeXzUpJChild=(p,s)=>isOriginalSasukeXzUpJ(p)&&children.get(s)===p;
function advance(p,s,{animation=false,worldRan=true,stage,camera,target=null,move=true,speedPlus=.5,actor=null}={}){
 if(!worldRan)return s;
 let n={...(move?stepStockJumpPhysics(actor?{...s,x:actor.x,y:actor.y}:s,{stage,camera,speedPlus}):s),qiDelta:0,soundFrame:null,dash:false,teleport:false,slow:null,spawn:false};
 n.grounded=!n.inAir;
 if(animation){
  ++n.frame;n.bodyWarm=true;
  if(n.frame===475){n.qiDelta=10;n.isApplyG=false;n.soundFrame=475;}
  if(n.frame===477)n.dash=true;
  if(n.frame===479&&Number.isFinite(target?.x)&&Number.isFinite(target.y)){
   let x=target.x+50*n.facing;if(target.x<50)x=target.x+50;else if(Number.isFinite(stage?.right)&&target.x>stage.right-50)x=target.x-50;
   n={...n,x,y:target.y-30,facing:x<target.x?1:-1,inAir:true,grounded:false,teleport:true,slow:F({factor:1.5,durationMs:500}),gravity:0};
  }
  if(n.frame===482){n.vecX=-3*n.facing;n.vecY=-3;n.dampingX=.3;n.dampingY=.3;}
  if(n.frame===485){n.vecX=-7*n.facing;n.vecY=-7;n.dampingX=.3;n.dampingY=.3;n.soundFrame=485;n.spawn=true;}
  if(n.frame===493)n.actionState=40;
  if(n.frame===497)n.isApplyG=true;
  if(n.frame===511)return own(states,p,{...n,frame:n.inAir?50:1,phase:n.inAir?"fall-request":"idle",actionState:0,actionLabel:n.inAir?"落":"站立",pose:n.inAir?"jump":"idle",vecX:0,...(n.inAir?{}:{vecY:0,dampingX:0,dampingY:0}),bodyWarm:false});
 }
 return own(states,p,n);
}
export function enterSasukeXzUpJ(p,a,b,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5,stage,camera,j4Pack=null,upUPack=null}={}){
 if(!enabled||!isOriginalSasukeXzUpJ(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||input?.attack!==true||input.up!==true||["down","jump","skill","dash","super","assist"].some(k=>input[k]))return null;
 const j4=a.active==="candidate-j"&&a.candidateJ?.actionLabel==="砍4"&&a.candidateJ.frame>=283&&a.candidateJ.frame<293&&readSasukeXzJ4HitVO(j4Pack,a.candidateJ);
 const upU=a.active==="xz-up-u"&&isSasukeXzUpU(upUPack,a.xzUpU)&&a.xzUpU.frame>=719&&a.xzUpU.frame<724&&a.xzUpU.grants.includes("砍技2");
 if(!j4&&!upU&&(a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0))return null;
 const x=constrainedX+a.vecX*speedPlus;
 return advance(p,{frame:474,phase:"up-j",pose:"skill",actionState:11,actionLabel:"砍技2",x,y:a.y,facing:a.facing,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:a.gravity??4,isApplyG:true,isFighter:true,inAir:false,grounded:true,bodyWarm:false},{animation,move:false,stage,camera,target:b,speedPlus});
}
export function stepSasukeXzUpJ(p,s,opts){
 if(!isSasukeXzUpJ(p,s)||s.phase!=="up-j")throw Error("Expected signed #602 W+J");
 return advance(p,s,opts);
}
export function spawnSasukeXzUpJChild(p,s,birthTick=null){
 if(!isSasukeXzUpJ(p,s)||!s.spawn||s.frame!==485)return null;
 return own(children,p,{symbol:233,frame:2,birthTick,x:s.x+50.7*s.facing-.55,y:s.y+17.65,facing:s.facing,vecX:0,vecY:0,isApplyG:false});
}
export function stepSasukeXzUpJChild(p,s,{animation=false,worldRan=true}={}){
 if(!isSasukeXzUpJChild(p,s))throw Error("Expected signed #233");
 if(!worldRan||!animation)return s;
 const frame=s.frame+1;return frame>=34?null:own(children,p,{...s,frame});
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzUpJChild(p,s,b,body,{animation}={}){
 if(!animation||!isSasukeXzUpJChild(p,s)||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const key=s.frame<13?"kj21":"kj2",marker=p.detachedAttackArea(s.frame,s.x,s.y,s.facing,key+"atm"),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO:vo[key],rect:r,sourceFrame:s.frame,detachedSymbol:233}):null;
}
