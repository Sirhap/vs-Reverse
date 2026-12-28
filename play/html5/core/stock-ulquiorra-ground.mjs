import {hasUlquiorraDefenseGrant} from "./stock-ulquiorra-defense.mjs";
// F2/#373 five root ground attacks; no detached attacker or invented hit branch.
import {isOriginalUlquiorraGround} from "./original-stock-ulquiorra.mjs";
import {hasUlquiorraGroundChainGrant} from "./stock-ulquiorra-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s)),rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const cases=F({"down-j":{start:183,end:204,idle:214,label:"砍技1",initialQi:10},"up-j":{start:220,end:236,idle:249,label:"砍技2",qi:221},"u":{start:255,end:272,idle:286,label:"招1",qi:256},"down-u":{start:307,end:339,idle:355,label:"招2",qi:308},"up-u":{start:378,end:395,idle:418,label:"招3",qi:379}});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef});
const hits=F({kj1atm:vo("kj1",80,1,10,-5,600,0),kj12atm:vo("kj12",100,5,10,-5,0,1),kj2atm:vo("kj2",100,6,8,-10,600,0),zh1atm:vo("zh1",100,5,10,0,0,1),zh2atm:vo("zh2",40,4,5,-7,800,0,true),zh3atm:vo("zh3",120,5,10,-8,0,1)});
const cues=F([184,193,197,222,259,309,319,385]);
export function isUlquiorraGroundClock(p,s){return !!s&&isOriginalUlquiorraGround(p,s.group)&&states.get(s)===p;}
export function hasUlquiorraDirectionGrant(p,s,next){
 if(!isUlquiorraGroundClock(p,s))return false;
 if(s.group==="up-j"&&s.frame>=226&&s.frame<236)return ["up-u","jump","upper-bisha"].includes(next);
 if(s.group==="down-u"&&s.frame>=332&&s.frame<339)return ["up-j","up-u","upper-bisha"].includes(next);
 return false;
}
// Source checks skill2, skill1, zhao3, zhao2 and zhao1 in that order.
export function ulquiorraGroundInput(entry,a,i,{enabled=true}={}){
 if(!enabled||a?.id!=="ulquiorra"||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!i)return null;
 const stand=a.active==="move"&&a.actionState===0&&a.pose==="idle",walk=a.active==="move"&&a.actionState===0&&a.pose==="walk",chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame,current=a.active==="ulquiorra-ground"&&a.ulquiorraGround?.frame===a.frame;
 const can=g=>hasUlquiorraDefenseGrant(a)&&["down-j","down-u"].includes(g)||stand||walk&&["up-j","u","up-u"].includes(g)||chain&&hasUlquiorraGroundChainGrant(a.candidateJ,g==="u"?"ground-u":g)||current&&hasUlquiorraDirectionGrant(entry[a.ulquiorraGround.group],a.ulquiorraGround,g);
 for(const [g,held] of [["up-j",i.up&&i.attack],["down-j",i.down&&i.attack],["up-u",i.up&&i.skill],["down-u",i.down&&i.skill],["u",i.skill&&!i.up&&!i.down]])if(held&&can(g)&&isOriginalUlquiorraGround(entry[g],g))return g;
 return null;
}
export function enterUlquiorraGround(entry,a,i,{enabled=true,x=a?.x,speedPlus=.5}={}){
 const group=ulquiorraGroundInput(entry,a,i,{enabled});if(!group||a.actorSymbol!==373||![1,-1].includes(a.facing)||![x,a.y,speedPlus].every(Number.isFinite))return null;
 const p=entry[group],q=cases[group];return own(p,{id:"ulquiorra",actorSymbol:373,group,frame:q.start,pose:"attack",actionLabel:q.label,actionState:11,x:x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,qiDelta:q.initialQi??0,soundFrame:null,shine:null,slowCue:false,teleported:false,bodyWarm:true});
}
export function stepUlquiorraGround(p,s,{worldRan=true,animation=false,paused=false,constrainedX=s.x,target,stage}={}){
 if(!isUlquiorraGroundClock(p,s)||s.pose!=="attack")throw TypeError("Original Ulquiorra ground state");
 if(paused||!worldRan)return s;
 const n={...s,x:constrainedX,qiDelta:0,soundFrame:null,shine:null,slowCue:false};
 if(animation){const f=++n.frame,q=cases[n.group];n.bodyWarm=!(n.group==="down-j"&&f>=186&&f<=190);
  if(f===189&&n.group==="down-j"&&target&&[target.x,target.y,stage?.right].every(Number.isFinite)){
   const x=target.x<100?target.x+100:target.x>stage.right-100?target.x-100:target.x+100*n.facing;
   Object.assign(n,{x,y:target.y,facing:x<target.x?1:-1,teleported:true});
  }
  if(f===190&&n.group==="down-j")n.slowCue=true;
  if(f===q.qi)n.qiDelta=n.group==="u"?5:10;
  if(cues.includes(f))n.soundFrame=f;
  if(f===266||f===389)n.shine=38656;
  if(f===q.end)n.actionState=40;
  if(f===q.idle)Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立"});
 }
 return own(p,n);
}
export function readUlquiorraGroundHitVO(p,s){return isUlquiorraGroundClock(p,s)?hits[p.attackLabel(s.frame)]??null:null;}
export function sampleUlquiorraGround(p,s,a,target){
 const hitVO=readUlquiorraGroundHitVO(p,s);if(!hitVO||a.frame!==s.frame||!target)return null;const m=rect(p.attackArea(a.frame,a.x,a.y,a.facing));if(!m)return null;const r=stockSecondJIntersection(m,rect(target));return r?F({hitVO,rect:r,sourceFrame:s.frame}):null;
}
