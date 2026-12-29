import {hasSasukeXzGuardGrant} from "./stock-sasuke-xz-guard.mjs";
// Original #602 ground S+I: full root timeline and four distinct source matrices.
import {isOriginalSasukeXzSuperBisha} from "./original-stock-sasuke-xz.mjs";
import {readSasukeXzJ4HitVO} from "./stock-sasuke-xz-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>{states.set(s,p);return F(s);};
const hits=F({
 cbs1:F({id:"cbs1",power:150,hitType:5,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false}),
 cbs2:F({id:"cbs2",power:150,hitType:7,hitx:0,hity:-3,hurtTime:1000,hurtType:0,isBreakDef:true}),
 cbs3:F({id:"cbs3",power:20,hitType:4,hitx:0,hity:-2,hurtTime:1000,hurtType:0,isBreakDef:false}),
 cbs:F({id:"cbs",power:20,hitType:4,hitx:5,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false})
});
export const isSasukeXzSuperBisha=(p,s)=>isOriginalSasukeXzSuperBisha(p)&&states.get(s)===p;
function advance(p,s,{animation=false}={}){
 let n={...s,cues:F([]),bishaEvent:null,shine:null,slow:null};
 if(animation){
  ++n.frame;n.childTick++;n.bodyWarm=true;
  if(n.frame===1157)n.cues=F([417]);
  if(n.frame===1158){n.casterOnly=true;n.bishaEvent="start-super";n.cues=F([4]);}
  if(n.frame===1193)n.slow=F({factor:1.5,durationMs:1000});
  if(n.frame===1204)n.cues=F([439,440]);
  if(n.frame===1215){n.casterOnly=false;n.bishaEvent="end";}
  if(n.frame===1219){n.shine=5422583;n.cues=F([448]);}
  if(n.frame===1285)return own(p,{...n,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false});
 }
 return own(p,n);
}
export function enterSasukeXzSuperBisha(p,a,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5,j4Pack=null,entry=null}={}){
 if(!enabled||!isOriginalSasukeXzSuperBisha(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<300||
 input?.super!==true||input.down!==true||["up","attack","skill","dash","assist","jump"].some(k=>input[k]))return null;
 const j=a.candidateJ,j4=a.active==="candidate-j"&&j?.actionLabel==="砍4"&&j.frame>=283&&j.frame<293&&readSasukeXzJ4HitVO(j4Pack,j);
 if(!j4&&!hasSasukeXzGuardGrant(entry,a)&&(a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0))return null;
 // F1155 is itself a script: shine(648163) before the cut-in, even if
 // the same world callback also advances the root to F1156.
 const s=advance(p,{frame:1155,childTick:0,phase:"super-bisha",pose:"skill",actionLabel:"超必杀",actionState:13,x:constrainedX+a.vecX*speedPlus,y:a.y,facing:a.facing,
  vecX:0,vecY:0,dampingX:0,dampingY:0,bodyWarm:false,casterOnly:false,qi:a.qi-300},{animation});
 return own(p,{...s,shine:648163});
}
export function stepSasukeXzSuperBisha(p,s,{animation=false,worldRan=true,paused=false,x=s.x}={}){
 if(!isSasukeXzSuperBisha(p,s)||s.phase!=="super-bisha")throw Error("Expected source #602 super I");
 if(paused||!worldRan&&!s.casterOnly)return s;
 return advance(p,s.casterOnly?s:{...s,x},{animation});
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzSuperBisha(p,s,a,b,body,{animation}={}){
 if(!animation||!isSasukeXzSuperBisha(p,s)||s.casterOnly||!s.bodyWarm||a?.cachedBodyFrame!==s.frame||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const f=s.frame,key=f>=1219&&f<=1221?"cbs1":f>=1224&&f<=1226?"cbs2":f>=1227&&f<=1256?"cbs3":f>=1257&&f<=1260?"cbs":null;
 if(!key)return null;const m=p.superBishaArea(f,a.x,a.y,a.facing,key+"atm"),r=m&&stockSecondJIntersection(rect(m),rect(body));
 return r?F({hitVO:hits[key],rect:r,sourceFrame:f}):null;
}
