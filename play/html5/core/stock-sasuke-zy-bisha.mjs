// Native #966 normal and upper special. Root markers do not become detached shots.
import {isOriginalSasukeZyGroundBisha,isOriginalSasukeZyUpperBisha} from "./original-stock-sasuke-zy.mjs";
import {readSasukeZyFirstJHitVO,isSasukeZyChainClock} from "./stock-sasuke-zy-first-j.mjs";
import {sasukeZyUpJGrant} from "./stock-sasuke-zy-up-j.mjs";
import {sasukeZyDownJGrant} from "./stock-sasuke-zy-down-j.mjs";
import {sasukeZyGroundUGrant} from "./stock-sasuke-zy-ground-u.mjs";
import {sasukeZyUpUGrant} from "./stock-sasuke-zy-up-u.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
const spec=F({ground:{signed:isOriginalSasukeZyGroundBisha,start:514,cut:518,endCut:547,end:586,idle:605,cues:[519,534,551,553]},
 upper:{signed:isOriginalSasukeZyUpperBisha,start:615,cut:617,endCut:630,end:665,idle:678,cues:[629,630]}});
const HIT=F({
 bs1:F({id:"bs1",power:60,hitType:9,hitx:10,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true}),
 bs:F({id:"bs",power:30,hitType:4,hitx:10,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true}),
 bs2:F({id:"bs2",power:30,hitType:4,hitx:10,hity:0,hurtTime:1000,hurtType:1,isBreakDef:false,isBisha:true}),
 sbs:F({id:"sbs",power:280,hitType:7,hitx:10,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true}),
});
export const ownsSasukeZyBisha=(p,s)=>!!spec[s?.kind]?.signed(p)&&owners.get(s)===p;
const activeClock=(a,key)=>a[key]?.frame===a.frame&&a[key].facing===a.facing&&a[key];
export function readSasukeZyBishaGrant(e,a,kind){
 if(!["ground","upper"].includes(kind)||!a||a.id!=="sasuke_zy"||a.slot!=="p2"||a.actorSymbol!==966||!a.alive||!a.grounded||a.inAir)return null;
 if(a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose))return a.pose;
 if(a.active==="candidate-j"){
  const j=activeClock(a,"candidateJ");
  if(j&&(isSasukeZyChainClock(j)||j.actionLabel==="砍1"&&readSasukeZyFirstJHitVO(e?.firstJ,j))&&a.actionState===10){
   if(kind==="ground"&&(j.actionLabel==="砍1"&&j.frame>=139&&j.frame<144||j.actionLabel==="砍2"&&j.frame>=160&&j.frame<167))return j.actionLabel;
   if(kind==="upper"&&j.actionLabel==="砍3"&&j.frame>=193&&j.frame<201)return j.actionLabel;
  }
 }
 const table=kind==="ground"?[["zy-ground-u","zyGroundU",sasukeZyGroundUGrant,"bisha"],["zy-up-u","zyUpU",sasukeZyUpUGrant,"bisha"]]:
 [["zy-up-j","zyUpJ",sasukeZyUpJGrant,"upper-bisha"],["zy-down-j","zyDownJ",sasukeZyDownJGrant,"upper-bisha"],["zy-up-u","zyUpU",sasukeZyUpUGrant,"upper-bisha"]];
 for(const [active,key,grant,label] of table)if(a.active===active&&activeClock(a,key)&&grant(e?.[key],a[key],label))return active;
 return null;
}
export function enterSasukeZyBisha(entry,a,input,{enabled=true,constrainedX=a?.x,speedPlus=.5}={}){
 const kind=input?.down?null:input?.up?"upper":"ground",p=kind==="ground"?entry?.zyGroundBisha:entry?.zyUpperBisha,g=spec[kind];
 if(!g?.signed(p)||!enabled||input?.super!==true||![a?.x,a?.y,a?.qi,constrainedX,speedPlus].every(Number.isFinite)||speedPlus<=0||a.qi<100||![1,-1].includes(a.facing))return null;
 const from=readSasukeZyBishaGrant(entry,a,kind);if(!from)return null;
 return own(p,{kind,from,frame:g.start,x:constrainedX+((a.vecX??0)+(a.vec2X??0))*speedPlus,y:a.y,facing:a.facing,qi:a.qi-100,
   active:"zy-bisha",pose:"bisha",actionLabel:kind==="ground"?"必杀":"上必杀",actionState:12,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,
   casterOnly:false,bodyWarm:false,cues:F([]),shine:null,bishaEvent:null});
}
export function stepSasukeZyBisha(p,s,{animation=false,worldRan=true,paused=false,target,x=s?.x,y=s?.y,speedPlus=.5}={}){
 if(!ownsSasukeZyBisha(p,s)||s.pose!=="bisha")throw TypeError("Expected original #966 special");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const g=spec[s.kind],n={...s,cues:[],shine:null,bishaEvent:null};
 if(!s.casterOnly){n.x=x+s.vecX*speedPlus;n.y=y;n.vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5);}
 if(animation){
  const f=++n.frame;
  n.bodyWarm=s.kind==="ground"?f<=516||f>=550:f>=665;
  if(f===g.cut){n.casterOnly=true;n.bishaEvent="start";n.cues.push(8);}
  if(f===g.endCut){n.casterOnly=false;n.bishaEvent="end";}
  if(g.cues.includes(f))n.cues.push(f);
  if(s.kind==="ground"){
   if(f===543){if(Number.isFinite(target?.x)&&Number.isFinite(target?.y)){n.x=target.x-150*n.facing;n.y=target.y;n.facing=n.x<target.x?1:-1;}n.isApplyG=false;}
   if(f===547)n.vecX=10*n.facing;
   if(f===554)n.shine=118;
   if(f===589)n.isApplyG=true;
   if(f===592)n.dampingX=1;
  }else{
   if(f===631){n.vecX=-10*n.facing;n.dampingX=1;}
   if(f===633)n.shine=16724480;
  }
  if(f===g.end)n.actionState=40;
  if(f===g.idle)Object.assign(n,{frame:1,pose:"idle",active:"move",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,bodyWarm:false,isApplyG:true});
 }
 n.cues=F(n.cues);return own(p,n);
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeZyBisha(p,s,a,b,body,{animation=false}={}){
 if(!animation||!ownsSasukeZyBisha(p,s)||s.casterOnly||s.pose!=="bisha"||a?.active!=="zy-bisha"||a.frame!==s.frame||a.slot!=="p2"||a.id!=="sasuke_zy"||b?.id!=="ichigo"||b.slot!=="p1"||!b.alive||b.cachedBodyFrame!==b.frame||b.hitGap>0||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const f=s.frame,id=s.kind==="ground"?(f>=553&&f<=554?"bs1":f>=555&&f<=584?"bs":f>=585&&f<=588?"bs2":null):f>=635&&f<=654?"sbs":null;
 const h=id&&stockSecondJIntersection(rect(p.attackArea(f,a.x,a.y,a.facing)),rect(body));return h?F({hitVO:HIT[id],rect:h,sourceFrame:f,zyBisha:true}):null;
}
