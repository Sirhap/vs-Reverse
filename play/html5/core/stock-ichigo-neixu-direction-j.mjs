import {hasNeixuGuardGrant} from "./stock-ichigo-neixu-guard.mjs";
// Native #729 reachable S+J and W+J -> 砍技21. F284 is an unreferenced
// timeline behind an unconditional F280 idle; no synthetic route to it.
import {isOriginalIchigoNeixuDirectionJ} from "./original-stock-ichigo-neixu.mjs";
import {hasIchigoNeixuGroundGrant} from "./stock-ichigo-neixu-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType=0)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:false});
const attacks=F({kj1:vo("kj1",30,6,4,0,500),kj12:vo("kj12",30,1,-12,0,400),kj2:vo("kj2",20,1,0,0,200),kj22:vo("kj22",20,1,0,-.1,200),kj21:vo("kj21",30,7,3,-10,0,1)});
const timelines=F({"砍技1":F({entry:250,idle:280,end:275}),"砍技2":F({entry:341,idle:370,end:364}),"砍技21":F({entry:374,idle:409,end:406})});
export const ownsNeixuDirection=(p,s)=>isOriginalIchigoNeixuDirectionJ(p)&&owners.get(s)===p;
export function enterNeixuDirection(p,a,input,{enabled=true,x=a?.x}={}){
 if(!isOriginalIchigoNeixuDirectionJ(p)||!enabled||!["ichigo_neixu","ichigo_zero"].includes(a?.id)||a.actorSymbol!==729||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||
  !input?.attack||Boolean(input.up)===Boolean(input.down)||input.jump||input.dash||input.super||input.skill||input.assist||![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite))return null;
 const label=input.down?"砍技1":"砍技2",ordinary=a.active==="move"&&a.actionState===0&&(a.pose==="idle"||label==="砍技2"&&a.pose==="walk"),
  chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasIchigoNeixuGroundGrant(a.candidateJ,label);
 if(!ordinary&&!chain&&!(label==="砍技1"&&hasNeixuGuardGrant(a)))return null;
 return own(p,{id:a.id,actorSymbol:729,frame:timelines[label].entry,actionLabel:label,actionState:10,pose:"attack",x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,qiDelta:0,cue:null,shine:0});
}
export function stepNeixuDirection(p,s,input,{animation=false,worldRan=true,enabled=true,x=s?.x,speedPlus=.5}={}){
 if(!ownsNeixuDirection(p,s)||s.pose==="idle"||!Number.isFinite(x))return null;if(!worldRan)return s;
 const nextX=x+s.vecX*speedPlus,nextV=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX),r=timelines[s.actionLabel];
 if(enabled&&s.actionLabel==="砍技2"&&s.frame>=359&&s.frame<364&&input?.up&&input.attack&&!input.down&&!input.jump&&!input.super&&!input.skill&&!input.dash){
  const n={...s,x:nextX,frame:374,actionLabel:"砍技21",vecX:0,dampingX:0,qiDelta:0,cue:374,shine:0xff0000};return own(p,n);
 }
 if(enabled&&hasNeixuDirectionGrant(p,s,"砍技2")&&input?.up&&input.attack&&!input.down&&!input.jump&&!input.super&&!input.skill&&!input.dash&&!input.assist)
  return own(p,{...s,x:nextX,frame:341,actionLabel:"砍技2",actionState:10,vecX:0,dampingX:0,qiDelta:0,cue:null,shine:0});
 const frame=s.frame+Number(animation);if(frame===r.idle)return own(p,{...s,x:nextX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,qiDelta:0,cue:null,shine:0});
 return own(p,{...s,x:nextX,frame,actionState:frame>=r.end?40:10,vecX:animation&&frame===347?9*s.facing:nextV,dampingX:animation&&frame===347?.9:s.dampingX,
  qiDelta:animation&&frame===342?10:0,cue:animation&&[255,257,264,343,349].includes(frame)?frame:null,shine:animation&&frame===351?9697014:0});
}
export function hasNeixuDirectionGrant(p,s,label){
 if(!ownsNeixuDirection(p,s)||s.actionState!==10)return false;
 if(s.actionLabel==="砍技1"&&s.frame>=267&&s.frame<275)return ["必杀","砍技2","招2","砍1"].includes(label);
 if(s.actionLabel==="砍技2"&&s.frame>=359&&s.frame<364)return ["上必杀","超必杀","砍技21","瞬步"].includes(label);
 return false;
}
export function sampleNeixuDirection(p,s,a,targetBody){
 if(!ownsNeixuDirection(p,s)||a.frame!==s.frame||!targetBody)return null;const f=s.frame;
 const h=f>=257&&f<=258?attacks.kj1:f>=264&&f<=265?attacks.kj12:f>=349&&f<=362?attacks.kj2:f>=374&&f<=397?attacks.kj22:f>=402&&f<=405?attacks.kj21:null;
 const r=h&&p.attackArea(f,a.x,a.y,a.facing),box=o=>({left:o.x,top:o.y,right:o.x+o.width,bottom:o.y+o.height}),rect=r&&stockSecondJIntersection(box(r),box(targetBody));return rect?F({hitVO:h,rect}):null;
}
