import {hasSasukeXzGuardGrant} from "./stock-sasuke-xz-guard.mjs";
// Original #602 down U F596→627, conditional branch F629→669.
import {isOriginalSasukeXzDownU} from "./original-stock-sasuke-xz.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),hits=new WeakMap();
const own=(p,s)=>{states.set(s,p);return F(s);};
export const isSasukeXzDownU=(p,s)=>isOriginalSasukeXzDownU(p)&&states.get(s)===p;
const vo=F({
 zh2:F({id:"zh2",power:50,hitType:5,hitx:4,hity:0,hurtTime:800,hurtType:0,isBreakDef:false}),
 zh21:F({id:"zh21",power:50,hitType:5,hitx:4,hity:-7,hurtTime:800,hurtType:0,isBreakDef:false}),
 zh22:F({id:"zh22",power:50,hitType:5,hitx:7,hity:9,hurtTime:0,hurtType:1,isBreakDef:true})
});
function advance(p,s,{animation=false,worldRan=true,x=s.x,targetReceipt=null}={}){
 if(!worldRan)return s;
 let n={...s,x,qiDelta:0,soundFrame:null,shine:null};
 if(animation){
  ++n.frame;n.bodyWarm=true;n.childTick++;
  if(n.frame===597)n.qiDelta=10;
  if([598,610,631,644].includes(n.frame))n.soundFrame=n.frame;
  if(n.frame===610||n.frame===631)n.shine=6968203;
  if(n.frame===619&&hits.get(targetReceipt)===p&&targetReceipt.hitVO===vo.zh2)n.frame=629;
  if(n.frame===627||n.frame===669)return own(p,{...n,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false});
 }
 return own(p,n);
}
export function enterSasukeXzDownU(p,a,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5,guardEntry=null}={}){
 if(!enabled||!isOriginalSasukeXzDownU(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||(!hasSasukeXzGuardGrant(guardEntry,a)&&(a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0))||
 input?.skill!==true||input.down!==true||["up","attack","super","dash","assist","jump"].some(k=>input[k]))return null;
 return advance(p,{frame:596,phase:"down-u",pose:"skill",actionLabel:"招2",actionState:11,x:constrainedX+a.vecX*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,childTick:0,bodyWarm:false},{animation});
}
export function stepSasukeXzDownU(p,s,opts){
 if(!isSasukeXzDownU(p,s)||s.phase!=="down-u")throw Error("Expected signed #602 S+U");
 return advance(p,s,opts);
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzDownU(p,s,b,body,{animation,x=s?.x,y=s?.y}={}){
 if(!animation||!isSasukeXzDownU(p,s)||s.phase!=="down-u"||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const key=p.row(s.frame)?.hitId,marker=key&&p.attackArea(s.frame,x,y,s.facing),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 if(!r)return null;
 const h=F({hitVO:vo[key],rect:r,sourceFrame:s.frame});hits.set(h,p);return h;
}
