// Original #966 S+I and detached #883 麒麟. The detached owner earns raw .13 Qi,
// unlike the caster's root normal/upper special. FighterAttacker removes at totalFrames-1.
import {isOriginalSasukeZySuperBisha} from "./original-stock-sasuke-zy.mjs";
import {isSasukeZyChainClock} from "./stock-sasuke-zy-first-j.mjs";
import {sasukeZyDownJGrant} from "./stock-sasuke-zy-down-j.mjs";
import {sasukeZyDownUGrant} from "./stock-sasuke-zy-down-u.mjs";
import {hasCursedSasukeRecoveryGrant,hasSasukeXzGuardGrant} from "./stock-sasuke-xz-guard.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),shots=new WeakMap(),issued=new WeakSet(),own=(map,p,s)=>(map.set(s,p),F(s));
const vo=F({cbs1atm:F({id:"cbs1",power:200,hitType:9,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:true,isBisha:true}),cbsatm:F({id:"cbs",power:300,hitType:5,hitx:15,hity:-10,hurtTime:500,hurtType:1,isBreakDef:true,isBisha:true})});
export const ownsSasukeZySuperBisha=(p,s)=>isOriginalSasukeZySuperBisha(p)&&states.get(s)===p;
export const ownsSasukeZyKirin=(p,s)=>isOriginalSasukeZySuperBisha(p)&&shots.get(s)===p;
function live(a,key){const s=a[key];return s&&s.frame===a.frame&&s.facing===a.facing?s:null;}
export function sasukeZySuperGrant(e,a){
 if(a?.id!=="sasuke_zy"||a.actorSymbol!==966||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir)return null;
 if(a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose))return a.pose;
 if(a.active==="candidate-j"){const j=live(a,"candidateJ");if(isSasukeZyChainClock(j)&&j.actionLabel==="砍3"&&j.frame>=193&&j.frame<201)return "砍3";}
 if(a.active==="zy-down-j"&&sasukeZyDownJGrant(e?.zyDownJ,live(a,"zyDownJ"),"super-bisha"))return a.active;
 if(a.active==="zy-down-u"&&sasukeZyDownUGrant(e?.zyDownU,live(a,"zyDownU"),"super-bisha"))return a.active;
 if(a.active==="guard"&&!a.defenseHiting&&(hasSasukeXzGuardGrant(e,a)||hasCursedSasukeRecoveryGrant(e,a)))return "guard";
 return null;
}
export function enterSasukeZySuperBisha(e,a,input,{enabled=true,constrainedX=a?.x,speedPlus=.5}={}){
 const p=e?.zySuperBisha;if(!isOriginalSasukeZySuperBisha(p)||!enabled||input?.super!==true||input.down!==true||![a?.x,a?.y,a?.qi,constrainedX,speedPlus].every(Number.isFinite)||speedPlus<=0||a.qi<300||![1,-1].includes(a.facing))return null;
 const from=sasukeZySuperGrant(e,a);if(!from)return null;
 return own(states,p,{from,frame:692,x:constrainedX+((a.vecX??0)+(a.vec2X??0))*speedPlus,y:a.y,facing:a.facing,qi:a.qi-300,active:"zy-super-bisha",pose:"bisha",actionLabel:"超必杀",actionState:13,vecX:0,vecY:0,dampingX:0,dampingY:0,
  bodyWarm:false,casterOnly:false,bishaEvent:null,spawn:false,shine:false,cues:F([])});
}
export function stepSasukeZySuperBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x}={}){
 if(!ownsSasukeZySuperBisha(p,s)||s.pose!=="bisha")throw TypeError("Expected signed #966 super");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,x:s.casterOnly?s.x:x,bishaEvent:null,spawn:false,shine:false,cues:[]};
 if(animation){
  const f=++n.frame;n.bodyWarm=f>=729;
  if(f===694){n.casterOnly=true;n.bishaEvent="start";n.cues.push(4);}
  if(f===701||f===711)n.cues.push(f);
  if(f===725){n.casterOnly=false;n.bishaEvent="end";}
  if(f===729)n.spawn=true;
  if(f===735)n.shine=true;
  if(f===746)n.actionState=40;
  if(f===760)Object.assign(n,{frame:1,active:"move",pose:"idle",actionState:0,actionLabel:"站立",bodyWarm:false});
 }
 n.cues=F(n.cues);return own(states,p,n);
}
export function spawnSasukeZyKirin(p,s,a,target,tick){
 if(!ownsSasukeZySuperBisha(p,s)||s.frame!==729||!s.spawn||issued.has(s)||a?.frame!==729||a.slot!=="p2"||target?.id!=="ichigo"||target.slot!=="p1"||!Number.isFinite(target.x)||!Number.isFinite(tick)||p.bullet()?.symbol!==883)return null;
 issued.add(s);return own(shots,p,{symbol:883,frame:1,x:target.x,y:a.y+3.25,facing:a.facing,birthTick:tick,cue:false});
}
export function stepSasukeZyKirin(p,s,{animation=false,worldRan=true}={}){
 if(!ownsSasukeZyKirin(p,s))throw Error("Expected original #883");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation);return frame===36?null:own(shots,p,{...s,frame,cue:animation&&frame===10});
}
const corners=r=>r&&({left:r.x,right:r.x+r.width,top:r.y,bottom:r.y+r.height});
export function sampleSasukeZyKirin(p,s,b,body,{animation=false}={}){
 if(!animation||!ownsSasukeZyKirin(p,s)||b?.id!=="ichigo"||b.slot!=="p1"||!b.alive||b.hitGap>0||b.canBeHit===false||b.isAllowBeHit===false||b.frame!==b.cachedBodyFrame)return null;
 const marker=p.bulletArea(s.frame,s.x,s.y,s.facing),hitVO=marker&&vo[marker.label],r=hitVO&&stockSecondJIntersection(corners(marker),corners(body));
 return r?F({hitVO,rect:r,sourceFrame:s.frame,detachedSymbol:883,ownerQiGain:hitVO.power*.13,child:s}):null;
}
