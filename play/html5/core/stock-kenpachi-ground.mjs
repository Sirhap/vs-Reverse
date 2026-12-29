// Ordinary F2/#503 source root: directional J family incl. alternate F259 entry, neutral U.
import {isOriginalKenpachiGround} from "./original-stock-kenpachi.mjs";
import {hasKenpachiGuardGroundGrant} from "./stock-kenpachi-guard.mjs";
import {hasKenpachiGroundChainGrant} from "./stock-kenpachi-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s)),box=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const cases=F({"down-j":{start:210,end:228,idle:242,label:"砍技1"},"up-j":{start:246,end:276,idle:283,label:"砍技2"},"up-j-22":{start:287,end:309,idle:319,label:"砍技22"},u:{start:333,end:348,idle:361,label:"招1"}});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,breakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:breakDef});
const hits=F({kj11atm:vo("kj11",40,1,6,0,400,0),kj1atm:vo("kj1",60,7,10,0,0,1,true),kj2atm:vo("kj2",70,6,1,0,500,0),kj21atm:vo("kj21",70,6,5,-8,500,0),zh1atm:vo("zh1",120,5,20,0,500,1)});
const cues=new Set([217,219,259,264,291,294,336,338]);
export function isKenpachiGroundClock(p,s){return !!s&&isOriginalKenpachiGround(p,s.group)&&states.get(s)===p;}
export function hasKenpachiDirectionGrant(p,s,next){
 if(!isKenpachiGroundClock(p,s))return false;
 if(s.group==="up-j"&&s.frame>=269&&s.frame<276)return ["up-j-22","super-bisha","neutral-bisha","ground-u"].includes(next);
 if(s.group==="up-j-22"&&s.frame>=301&&s.frame<309)return ["up-u","jump","upper-bisha"].includes(next);
 return false;
}
export function kenpachiGroundInput(packs,a,i,{enabled=true}={}){
 if(!enabled||!a?.alive||!a.grounded||a.inAir||a.actorSymbol!==503||a.id!=="kenpachi"||a.slot!=="p2"||!i)return null;
 const stand=a.active==="move"&&a.actionState===0&&a.pose==="idle",walk=a.active==="move"&&a.actionState===0&&a.pose==="walk",chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame,current=a.active==="kenpachi-ground"&&a.kenpachiGround?.frame===a.frame;
 const can=g=>g==="down-j"&&hasKenpachiGuardGroundGrant(packs,a)||stand&&g!=="up-j-21"&&g!=="up-j-22"||walk&&["up-j","u"].includes(g)||chain&&hasKenpachiGroundChainGrant(a.candidateJ,g==="u"?"ground-u":g)||current&&hasKenpachiDirectionGrant(packs[a.kenpachiGround.group],a.kenpachiGround,g==="u"?"ground-u":g);
 const inputs=[["up-j-22",i.attack&&!i.down],["up-j-21",i.up&&i.attack],["up-j",i.up&&i.attack],["down-j",i.down&&i.attack],["u",i.skill&&!i.up&&!i.down]];
 for(const [g,held] of inputs){const group=g==="up-j-21"?"up-j":g;if(held&&can(g)&&isOriginalKenpachiGround(packs[group],group))return g;}
 return null;
}
export function enterKenpachiGround(packs,a,i,{enabled=true,x=a?.x,speedPlus=.5}={}){
 const route=kenpachiGroundInput(packs,a,i,{enabled});if(!route||![1,-1].includes(a.facing)||![x,a.y,speedPlus].every(Number.isFinite))return null;
 const group=route==="up-j-21"?"up-j":route,p=packs[group],q=cases[group],frame=route==="up-j-21"?259:q.start;
 return own(p,{id:"kenpachi",actorSymbol:503,group,route,frame,pose:"attack",actionLabel:route==="up-j-21"?"砍技21":q.label,actionState:11,x:x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,qiDelta:0,soundFrame:cues.has(frame)?frame:null,shine:null,shadow:false,dustCue:false,slowCue:false,steelBody:false,bodyWarm:!!p.bodyArea(frame,x,a.y,a.facing)});
}
export function stepKenpachiGround(p,s,{worldRan=true,animation=false,paused=false,constrainedX=s.x,target,stage,speedPlus=.5}={}){
 if(!isKenpachiGroundClock(p,s)||s.pose!=="attack")throw TypeError("Original Kenpachi ground state");
 if(paused||!worldRan)return s;if(!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus))throw TypeError("Invalid world geometry");
 const n={...s,x:constrainedX+s.vecX*speedPlus,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5),qiDelta:0,soundFrame:null,shine:null,dustCue:false,slowCue:false};
 if(animation){
  const f=++n.frame,q=cases[n.group];
  if([211,247,288].includes(f))n.qiDelta=5;if(f===334)n.qiDelta=10;
  if([217,258].includes(f)){n.vecX=20*n.facing;n.dampingX=f===217?2:1;}
  if(f===217)n.shine=0;
  if([250,288,338].includes(f))n.shadow=true;
  if(f===253){n.vecX=30*n.facing;n.dampingX=0;n.dustCue=true;}
  if(f===256){n.vecX=0;n.dampingX=0;}
  if(f===257&&target&&[target.x,target.y,stage?.right].every(Number.isFinite)){
   const x=target.x<150?target.x+150:target.x>stage.right-150?target.x-150:target.x+150*n.facing;
   Object.assign(n,{x,y:target.y,facing:x<target.x?1:-1});
  }
  if(f===258)n.slowCue=true;
  if(f===259)n.actionLabel="砍技21";
  if(f===288){n.vecX=10*n.facing;n.dampingX=1;}
  if([271,301,354].includes(f))n.shadow=false;
  if(f===338){n.steelBody=true;n.shine=16776960;}
  if(f===339){n.vecX=30*n.facing;n.dampingX=0;}
  if(f===350)n.dampingX=2;
  if(cues.has(f))n.soundFrame=f;
  if(f===q.end){n.actionState=40;n.steelBody=false;}
  if(f===q.idle)Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,shadow:false});
  n.bodyWarm=n.frame===1||!!p.bodyArea(n.frame,n.x,n.y,n.facing);
 }
 return own(p,n);
}
export function readKenpachiGroundHitVO(p,s){return isKenpachiGroundClock(p,s)?hits[p.attackLabel(s.frame)]??null:null;}
export function sampleKenpachiGround(p,s,a,target){
 const h=readKenpachiGroundHitVO(p,s);if(!h||a.frame!==s.frame||!target)return null;const m=box(p.attackArea(a.frame,a.x,a.y,a.facing)),r=m&&stockSecondJIntersection(m,box(target));return r?F({hitVO:h,rect:r,sourceFrame:s.frame}):null;
}
