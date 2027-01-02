import {hasKenshinDefenseGrant} from "./stock-kenshin-defense.mjs";
// #618 original I and W+I. F542 checker changes action without dealing
// damage; each of eight light windows and the separate heavy requires contact.
import {isOriginalKenshinNeutralBisha,isOriginalKenshinUpperBisha,isOriginalKenshinSuperBisha} from "./original-stock-kenshin.mjs";
import {hasKenshinNeutralBishaGrant,hasKenshinUpperBishaGrant} from "./stock-kenshin-first-j.mjs";
import {hasKenshinFloorDashBishaGrant} from "./stock-ground-dash.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
const F=Object.freeze,clocks=new WeakMap(),seal=(p,s)=>(clocks.set(s,p),F(s));
const vo=(id,hitType,hity,hurtType)=>F({id,power:60,hitType,hitx:0,hity,hurtTime:500,hurtType,isBreakDef:false,isBisha:true});
const light=vo("bs",1,0,0),heavy=vo("bs1",6,-5,1),upper=F({id:"sbs",power:400,hitType:6,hitx:0,hity:0,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
const cbs1=F({id:"cbs1",power:300,hitType:6,hitx:-3,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true}),cbs2=F({id:"cbs2",power:10,hitType:2,hitx:-1,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true}),cbs=F({id:"cbs",power:400,hitType:5,hitx:20,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const intersect=(a,b)=>a&&b?stockSecondJIntersection(box(a),box(b)):null;
export const isKenshinNeutralBisha=(p,s)=>isOriginalKenshinNeutralBisha(p)&&clocks.get(s)===p;
const isSuper=(p,s)=>isOriginalKenshinSuperBisha(p)&&clocks.get(s)===p;
const isUpper=(p,s)=>isOriginalKenshinUpperBisha(p)&&clocks.get(s)===p;
export const kenshinBishaPack=(e,s)=>s?.group==="super"?e?.kenshinSuperBisha:s?.group==="upper"?e?.kenshinUpperBisha:e?.kenshinBisha;
export const isKenshinBisha=(e,s)=>s?.group==="super"?isSuper(e?.kenshinSuperBisha,s):s?.group==="upper"?isUpper(e?.kenshinUpperBisha,s):isKenshinNeutralBisha(e?.kenshinBisha,s);
export const ownsKenshinBisha=(e,a)=>a?.id==="kenshin"&&a.actorSymbol===618&&a.slot==="p2"&&a.active==="kenshin-bisha"&&a.frame===a.kenshinBisha?.frame&&isKenshinBisha(e,a.kenshinBisha);
const granted=(e,a)=>hasKenshinDefenseGrant(e,a)?{from:"防御",super:true}:hasKenshinFloorDashBishaGrant(e,a)?{from:"瞬步",normal:true,upper:true,super:true}:
 a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasKenshinNeutralBishaGrant(a.candidateJ,e.kenshinChain)?{from:"砍2",normal:true}:
 a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasKenshinUpperBishaGrant(a.candidateJ,e.firstJ)?{from:"砍1",upper:true}:
 a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=20)?{from:a.pose,normal:true,upper:true,super:a.pose==="idle"}:null;
// A payable but unsigned super gesture must not become another I when its six-pulse buffer survives direction release.
export const reservesKenshinSuperBisha=(e,a,input,c)=>c.mode===40&&isOriginalKenshinNeutralBisha(e?.kenshinBisha)&&!isOriginalKenshinSuperBisha(e?.kenshinSuperBisha)&&c.actionEnabled!==false&&a?.id==="kenshin"&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===618)&&a.alive&&a.grounded&&!a.inAir&&a.qi>=300&&input.down&&(granted(e,a)?.super||hasKenshinDefenseGrant(e,a));
function motion(a,c){
 const m=stepStockJumpPhysics(createStockJump("kenshin",{...a,isFighter:true,isAlive:true}),c);
 return Object.fromEntries(["x","y","vecX","vecY","vec2X","vec2Y","dampingX","dampingY","damping2X","damping2Y","gravity","inAir","isTouchBottom","isTouchSide","platformContact"].map(k=>[k,m[k]]));
}
export function enterKenshinNeutralBisha(e,a,input,c){return enterKenshinBisha(e,a,input,c,"normal");}
export function enterKenshinBisha(e,a,input,c,only){
 if(c.mode!==40||c.actionEnabled===false||a?.id!=="kenshin"||a.actorSymbol!==618||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||a.hitGap||!input?.super||!Number.isFinite(a.qi)||a.qi<100)return null;
 const grant=granted(e,a);if(!grant)return null;
 // SUPER is polled first. If insufficient qi, AS3 doBisha returns without clearing grants; UP remains legal.
 const group=input.down&&grant.super&&a.qi>=300?"super":input.up?"upper":!input.down?"normal":null;
 if(!group||only&&only!==group||!grant[group])return null;
 const p=kenshinBishaPack(e,{group});if(!(group==="super"?isOriginalKenshinSuperBisha(p):group==="upper"?isOriginalKenshinUpperBisha(p):isOriginalKenshinNeutralBisha(p)))return null;
 const m=motion(a,c);if(m.inAir)return null;
 const frame=group==="super"?687:group==="upper"?624:520;
 return seal(p,{...m,id:"kenshin",actorSymbol:618,group,frame,from:grant.from,phase:"cast",pose:"bisha",actionLabel:group==="super"?"超必杀":group==="upper"?"上必杀":"必杀",actionState:group==="super"?13:12,qi:a.qi-(group==="super"?300:100),facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  casterOnly:false,cutInStart:false,cutInEnd:false,checker:false,earlyFrom:null,branch:null,branchFrame:null,childTick:0,steelBody:false,isSuperSteelBody:false,shadow:false,bodyWarm:!!p.bodyArea(frame,m.x,m.y,a.facing),soundFrame:null,dashCue:false,shine:false,slowStart:false});
}
export function stepKenshinBisha(e,a,b,c,targetBody){
 if(!ownsKenshinBisha(e,a))return null;const p=kenshinBishaPack(e,a.kenshinBisha),s=a.kenshinBisha;
 if(c.paused||c.worldRan===false&&!s.casterOnly)return s;
 let n={...s,...(s.casterOnly?{}:motion(a,c)),cutInStart:false,cutInEnd:false,soundFrame:null,dashCue:false,shine:false,slowStart:false};
 if(s.group==="super"){
  if(c.animation){++n.frame;
   if(n.frame===690)Object.assign(n,{casterOnly:true,cutInStart:true});
   if(n.frame===740)Object.assign(n,{casterOnly:false,cutInEnd:true});
   if([734,741,746,776,801].includes(n.frame))n.soundFrame=n.frame;
   if([742,776,778].includes(n.frame))n.shine=true;
   if(n.frame===778)n.actionState=40;
   if(n.frame===806)return seal(p,{...n,phase:n.inAir?"fall":"idle",frame:n.inAir?806:1,pose:n.inAir?"jump":"idle",actionState:0,actionLabel:n.inAir?"落":"站立",bodyWarm:false,vecX:0,vecY:0});
  }
  n.bodyWarm=!!p.bodyArea(n.frame,n.x,n.y,n.facing);return seal(p,n);
 }
 if(s.group==="upper"){
  if(c.animation){++n.frame;
   if(n.frame===626)Object.assign(n,{casterOnly:true,cutInStart:true});
   if(n.frame===638)Object.assign(n,{casterOnly:false,cutInEnd:true});
   if([642,645].includes(n.frame))n.soundFrame=n.frame;
   if(n.frame===643)n.shine=true;
   if(n.frame===646)n.actionState=40;
   if(n.frame===675)return seal(p,{...n,phase:n.inAir?"fall":"idle",frame:n.inAir?675:1,pose:n.inAir?"jump":"idle",actionState:0,actionLabel:n.inAir?"落":"站立",bodyWarm:false,vecX:0,vecY:0});
  }
  n.bodyWarm=!!p.bodyArea(n.frame,n.x,n.y,n.facing);return seal(p,n);
 }
 const ready=!!n.checker&&intersect(p.checkerArea(s.frame,n.x,n.y,a.facing),targetBody);
 if(!s.casterOnly&&ready){
  // Original renderCheckTargetHit calls doAction("必杀1"), resetting primary velocity.
  n={...n,frame:555,actionLabel:"必杀1",checker:false,branch:"contact",branchFrame:555,earlyFrom:s.frame,vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,childTick:0};
 }else if(c.animation){
  ++n.frame;
  if(n.frame===524)Object.assign(n,{casterOnly:true,cutInStart:true});
  if(n.frame===542)Object.assign(n,{casterOnly:false,cutInEnd:true,soundFrame:542,dashCue:true,checker:true,vecX:24*n.facing,dampingX:0,steelBody:true,isSuperSteelBody:true,shadow:true});
  if(n.frame===554)Object.assign(n,{frame:601,actionLabel:"必杀0",checker:false,branch:"miss",branchFrame:601,dampingX:2.4,childTick:0});
  else if(n.branch)n.childTick++;
  if(n.frame===556){
   // Original moveToTarget(100,null,false) does not flip facing or change Y.
   const x=b?.x;if(Number.isFinite(x))n.x=x<100?x+100:x>c.stage.right-100?x-100:x+100*n.facing;
   Object.assign(n,{vecX:5*n.facing,dampingX:.2,steelBody:false,isSuperSteelBody:false,shadow:false,shine:true,slowStart:true});
  }
  if(n.frame===602)Object.assign(n,{actionState:40,steelBody:false,isSuperSteelBody:false});
  if(n.frame===616)return seal(p,{...n,phase:n.inAir?"fall":"idle",frame:n.inAir?616:1,pose:n.inAir?"jump":"idle",actionState:0,actionLabel:n.inAir?"落":"站立",bodyWarm:false,vecX:0,vecY:0,shadow:false});
 }
 n.bodyWarm=!!p.bodyArea(n.frame,n.x,n.y,n.facing);return seal(p,n);
}
export function sampleKenshinBisha(e,a,b,targetBody,{animation}={}){
 if(!animation||!ownsKenshinBisha(e,a)||a.kenshinBisha.casterOnly||a.kenshinBisha.group!=="super"&&(!a.kenshinBisha.bodyWarm||a.cachedBodyFrame!==a.frame)||!a.alive||b?.id!=="ichigo"||b.slot!=="p1"||!b.alive||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const f=a.frame,hitVO=a.kenshinBisha.group==="super"?([741,742].includes(f)?cbs1:f>=744&&f<=769?cbs2:[776,777].includes(f)?cbs:null):a.kenshinBisha.group==="upper"?([644,645].includes(f)?upper:null):f>=558&&f<=594&&((f-558)%5===0||(f-558)%5===1)?light:[598,599].includes(f)?heavy:null;
 const rect=hitVO&&intersect(kenshinBishaPack(e,a.kenshinBisha).attackArea(f,a.x,a.y,a.facing),targetBody);
 return rect?F({hitVO,rect,kenshinBisha:true}):null;
}
