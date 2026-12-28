// Original #602 W+I (F944), or authenticated W+U cancel (F947).
import {isOriginalSasukeXzUpperBisha} from "./original-stock-sasuke-xz.mjs";
import {readSasukeXzJ4HitVO,hasSasukeXzDashGrant} from "./stock-sasuke-xz-first-j.mjs";
import {isSasukeXzUpU} from "./stock-sasuke-xz-up-u.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),children=new WeakMap(),own=(m,p,s)=>{m.set(s,p);return F(s);};
const HIT=F({id:"sbs",power:260,hitType:7,hitx:12,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false});
export const isSasukeXzUpperBisha=(p,s)=>isOriginalSasukeXzUpperBisha(p)&&states.get(s)===p;
export const isSasukeXzUpperBishaChild=(p,s)=>isOriginalSasukeXzUpperBisha(p)&&children.get(s)===p;
function advance(p,s,{animation=false,target}={}){
 let n={...s,cues:F([]),bishaEvent:null,shine:null,spawn:false,targetX:null};
 if(animation){
  ++n.frame;n.childTick++;n.bodyWarm=true;
  if(n.frame===948)n.cues=F([330]);
  if(n.frame===949){n.casterOnly=true;n.bishaEvent="start";n.cues=F([8]);}
  if(n.frame===978){n.casterOnly=false;n.bishaEvent="end";n.steelBody=true;n.spawn=true;n.targetX=Number.isFinite(target?.x)?target.x:null;}
  if(n.frame===980)n.cues=F([320]);
  if(n.frame===981)n.shine=0;
  if(n.frame===1016)return own(states,p,{...n,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,steelBody:false});
 }
 return own(states,p,n);
}
export function enterSasukeXzUpperBisha(p,a,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5,j4Pack=null,j5Pack=null,upUPack=null,target}={}){
 if(!enabled||!isOriginalSasukeXzUpperBisha(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<100||
 input?.super!==true||input.up!==true||["down","attack","skill","dash","assist","jump"].some(k=>input[k]))return null;
 const j=a.candidateJ,u=a.xzUpU;
 const j4=a.active==="candidate-j"&&j?.actionLabel==="砍4"&&j.frame>=283&&j.frame<293&&readSasukeXzJ4HitVO(j4Pack,j);
 const j5=a.active==="candidate-j"&&hasSasukeXzDashGrant(j5Pack,j);
 const upU=a.active==="xz-up-u"&&isSasukeXzUpU(upUPack,u)&&u.frame>=719&&u.frame<724&&u.grants.includes("上必杀1");
 if(!j4&&!j5&&!upU&&(a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0))return null;
 return advance(p,{frame:upU?947:944,childTick:0,phase:"upper-bisha",pose:"skill",actionLabel:upU?"上必杀1":"上必杀",actionState:12,x:constrainedX+a.vecX*speedPlus,y:a.y,facing:a.facing,
  vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false,casterOnly:false,steelBody:false,qi:a.qi-100},{animation,target});
}
export function stepSasukeXzUpperBisha(p,s,{animation=false,worldRan=true,paused=false,target,x=s.x}={}){
 if(!isSasukeXzUpperBisha(p,s)||s.phase!=="upper-bisha")throw Error("Expected original #602 W+I");
 if(paused||!worldRan&&!s.casterOnly)return s;
 return advance(p,s.casterOnly?s:{...s,x},{animation,target});
}
export function spawnSasukeXzUpperBishaChild(p,s,birthTick=null){
 if(!isSasukeXzUpperBisha(p,s)||!s.spawn||s.frame!==978)return null;
 // addAttacker parameter offset 0 overrides initial local 1071/20 only for X.
 const dx=s.targetX===null?0:Math.max(50,Math.min(300,(s.targetX-s.x)*s.facing));
 return own(children,p,{symbol:382,frame:2,birthTick,x:s.targetX===null?s.x-.55:s.x+dx*s.facing,y:s.y-1.1,facing:s.facing,vecX:0,vecY:0,isApplyG:false});
}
export function stepSasukeXzUpperBishaChild(p,s,{worldRan=true,animation=false}={}){
 if(!isSasukeXzUpperBishaChild(p,s))throw Error("Expected original #382");
 if(!worldRan||!animation)return s;
 const frame=s.frame+1;return frame>=87?null:own(children,p,{...s,frame});
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzUpperBishaChild(p,s,b,body,{animation}={}){
 if(!animation||!isSasukeXzUpperBishaChild(p,s)||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const marker=p.detachedAttackArea(s.frame,s.x,s.y,s.facing,"sbsatm"),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO:HIT,rect:r,sourceFrame:s.frame,detachedSymbol:382}):null;
}
