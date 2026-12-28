import {hasSasukeXzGuardGrant} from "./stock-sasuke-xz-guard.mjs";
// Original #602 S+J approach/checker then F388→411, no invented F417 branch.
import {isOriginalSasukeXzDownJStart} from "./original-stock-sasuke-xz.mjs";
import {readSasukeXzChainHitVO} from "./stock-sasuke-xz-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakSet(),own=s=>{states.add(s);return F(s);};
const V=F({id:"kj11",power:40,hitType:9,hitx:0,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export const isSasukeXzDownJStart=s=>states.has(s);
function advance(p,s,{animation=false,worldRan=true,constrainedX=s.x,targetBody=null,speedPlus=.5,move=true}={}){
 if(!worldRan)return s;
 let n={...s,x:move?constrainedX+s.vecX*speedPlus:constrainedX,vecX:move?Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX):s.vecX,qiDelta:0,soundFrame:null,dash:false,shine:false,moveOnce:0,checkerHit:false};
 if(move&&n.checker){
  const marker=p.checkerArea(n.frame,n.x,n.y,n.facing);
  if(marker&&targetBody&&stockSecondJIntersection(rect(marker),rect(targetBody))){
   // doAction() ends shadow/shake, resets velocity, then F388 script adds 100 raw px.
   n={...n,frame:388,phase:"strike",actionLabel:"砍技11",shadow:false,checker:false,vecX:0,dampingX:0,x:n.x+100*n.facing,moveOnce:100*n.facing,checkerHit:true,bodyWarm:false};
  }
 }
 if(animation){
  ++n.frame;n.bodyWarm=true;
  if(n.frame===360){n.qiDelta=10;n.soundFrame=360;n.dash=true;}
  if(n.frame===363)n.checker=true;
  if(n.frame===369)n.dampingX=2.4;
  if(n.frame===376)n.shadow=false;
  if(n.frame===389){n.shine=true;n.soundFrame=389;}
  if(n.frame===394)n.grants=F(["砍技12","招30","招1","必杀"]);
  if(n.frame===402){n.grants=F([]);n.actionState=40;}
  if(n.frame===382||n.frame===411)return own({...n,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,checker:false,shadow:false,vecX:0,dampingX:0,bodyWarm:false});
 }
 return own(n);
}
const inputOK=i=>i?.attack===true&&i.down===true&&!["up","jump","skill","dash","super","assist"].some(k=>i[k]);
export function enterSasukeXzDownJStart(p,a,input,{animation=false,enabled=true,constrainedX=a?.x,speedPlus=.5,chainPack=null,guardEntry=null}={}){
 if(!enabled||!isOriginalSasukeXzDownJStart(p)||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||!a.alive||!a.grounded||a.inAir||!inputOK(input))return null;
 const combo=a.active==="candidate-j"&&a.candidateJ?.actionLabel==="砍2"&&a.candidateJ.frame>=213&&a.candidateJ.frame<216&&readSasukeXzChainHitVO(chainPack,a.candidateJ);
 if(!combo&&!hasSasukeXzGuardGrant(guardEntry,a)&&(a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0))return null;
 const x=constrainedX+a.vecX*speedPlus;
 return advance(p,{frame:combo?363:359,phase:"approach",pose:"attack",actionLabel:combo?"砍技1x":"砍技1",actionState:11,x,y:a.y,facing:a.facing,vecX:combo?0:24*a.facing,vecY:0,dampingX:0,dampingY:0,shadow:!combo,checker:!!combo,grants:F([]),bodyWarm:false},{animation,move:false,constrainedX:x});
}
export function stepSasukeXzDownJStart(p,s,opts){
 if(!isOriginalSasukeXzDownJStart(p)||!states.has(s)||s.phase==="idle")throw Error("Expected signed #602 S+J");
 return advance(p,s,opts);
}
export function sampleSasukeXzDownJStart(p,s,b,body,{animation,x=s?.x,y=s?.y}={}){
 if(!animation||!isOriginalSasukeXzDownJStart(p)||!states.has(s)||s.phase!=="strike"||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!body)return null;
 const marker=p.attackArea(s.frame,x,y,s.facing),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO:V,rect:r,sourceFrame:s.frame}):null;
}
