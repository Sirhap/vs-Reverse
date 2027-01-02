// #618 original ordinary I. F542 checker changes action without dealing
// damage; each of eight light windows and the separate heavy requires contact.
import {isOriginalKenshinNeutralBisha} from "./original-stock-kenshin.mjs";
import {hasKenshinNeutralBishaGrant} from "./stock-kenshin-first-j.mjs";
import {hasKenshinFloorDashBishaGrant} from "./stock-ground-dash.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
const F=Object.freeze,clocks=new WeakMap(),seal=(p,s)=>(clocks.set(s,p),F(s));
const vo=(id,hitType,hity,hurtType)=>F({id,power:60,hitType,hitx:0,hity,hurtTime:500,hurtType,isBreakDef:false,isBisha:true});
const light=vo("bs",1,0,0),heavy=vo("bs1",6,-5,1);
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const intersect=(a,b)=>a&&b?stockSecondJIntersection(box(a),box(b)):null;
export const isKenshinNeutralBisha=(p,s)=>isOriginalKenshinNeutralBisha(p)&&clocks.get(s)===p;
export const ownsKenshinNeutralBisha=(e,a)=>a?.id==="kenshin"&&a.actorSymbol===618&&a.slot==="p2"&&a.active==="kenshin-bisha"&&a.frame===a.kenshinBisha?.frame&&isKenshinNeutralBisha(e?.kenshinBisha,a.kenshinBisha);
const granted=(e,a)=>hasKenshinFloorDashBishaGrant(e,a)?"瞬步":a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasKenshinNeutralBishaGrant(a.candidateJ,e.kenshinChain)?"砍2":a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=20)?a.pose:null;
function motion(a,c){
 const m=stepStockJumpPhysics(createStockJump("kenshin",{...a,isFighter:true,isAlive:true}),c);
 return Object.fromEntries(["x","y","vecX","vecY","vec2X","vec2Y","dampingX","dampingY","damping2X","damping2Y","gravity","inAir","isTouchBottom","isTouchSide","platformContact"].map(k=>[k,m[k]]));
}
export function enterKenshinNeutralBisha(e,a,input,c){
 const p=e?.kenshinBisha;if(!isOriginalKenshinNeutralBisha(p)||c.mode!==40||c.actionEnabled===false||a?.id!=="kenshin"||a.actorSymbol!==618||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||a.hitGap||!input?.super||input.up||input.down||!Number.isFinite(a.qi)||a.qi<100)return null;
 const from=granted(e,a);if(!from)return null;const m=motion(a,c);if(m.inAir)return null;
 return seal(p,{...m,id:"kenshin",actorSymbol:618,frame:520,from,phase:"cast",pose:"bisha",actionLabel:"必杀",actionState:12,qi:a.qi-100,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  casterOnly:false,cutInStart:false,cutInEnd:false,checker:false,earlyFrom:null,branch:null,branchFrame:null,childTick:0,steelBody:false,isSuperSteelBody:false,shadow:false,bodyWarm:!!p.bodyArea(520,m.x,m.y,a.facing),soundFrame:null,dashCue:false,shine:false,slowStart:false});
}
export function stepKenshinNeutralBisha(e,a,b,c,targetBody){
 if(!ownsKenshinNeutralBisha(e,a))return null;const p=e.kenshinBisha,s=a.kenshinBisha;
 if(c.paused||c.worldRan===false&&!s.casterOnly)return s;
 let n={...s,...(s.casterOnly?{}:motion(a,c)),cutInStart:false,cutInEnd:false,soundFrame:null,dashCue:false,shine:false,slowStart:false};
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
export function sampleKenshinNeutralBisha(e,a,b,targetBody,{animation}={}){
 if(!animation||!ownsKenshinNeutralBisha(e,a)||a.kenshinBisha.casterOnly||!a.kenshinBisha.bodyWarm||a.cachedBodyFrame!==a.frame||!a.alive||b?.id!=="ichigo"||b.slot!=="p1"||!b.alive||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const f=a.frame,hitVO=f>=558&&f<=594&&((f-558)%5===0||(f-558)%5===1)?light:[598,599].includes(f)?heavy:null;
 const rect=hitVO&&intersect(e.kenshinBisha.attackArea(f,a.x,a.y,a.facing),targetBody);
 return rect?F({hitVO,rect,kenshinBisha:true}):null;
}
