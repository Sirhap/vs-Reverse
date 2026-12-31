// Ordinary #612 F517–573. The travelling second layer stays on the actor.
import {isOriginalToushirouNeutralBisha as signed} from "./original-stock-toushirou.mjs";
import {hasToushirouChainGrant} from "./stock-toushirou-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const live=new WeakMap(),own=(p,s)=>(live.set(s,p),Object.freeze(s));
export const isToushirouBisha=(p,s)=>signed(p)&&live.get(s)===p;
const bs=Object.freeze({id:"bs",power:50,hitType:4,hitx:15,hity:0,hurtTime:400,hurtType:0,isBreakDef:false,isBisha:true});
const bs2=Object.freeze({...bs,id:"bs2",power:100,hitType:5,hitx:20,hurtTime:0,hurtType:1});
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export function enterToushirouBisha(p,a,input,{enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!enabled||!signed(p)||a?.id!=="toushirou"||a.actorSymbol!==612||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||
  !input?.super||input.up||input.down||a.qi<100||![a.qi,x,a.y,speedPlus].every(Number.isFinite)||speedPlus<=0||![1,-1].includes(a.facing))return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
 const chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasToushirouChainGrant(a.candidateJ,"必杀");
 if(!free&&!chain)return null;
 return own(p,{pose:"bisha",frame:517,actionState:12,actionLabel:"必杀",from:free?a.pose:"砍1",qi:a.qi-100,
  x:x+((a.vecX??0)+(a.vec2X??0))*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5),damping2X:a.damping2X??0,
  bodyWarm:true,casterOnly:false,cutInStart:false,cutInEnd:false,shine:null,soundFrame:null});
}
export function stepToushirouBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x,speedPlus=.5}={}){
 if(!isToushirouBisha(p,s)||s.pose!=="bisha")throw TypeError("Expected a live #612 neutral Bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(![x,speedPlus].every(Number.isFinite)||speedPlus<=0)throw TypeError("Invalid Bisha movement");
 const n={...s,cutInStart:false,cutInEnd:false,shine:null,soundFrame:null};
 if(!s.casterOnly){n.x=x+s.vec2X*speedPlus;n.vec2X=damp(s.vec2X,s.damping2X*speedPlus/.5);}
 if(animation){
  const f=++n.frame;
  n.bodyWarm=!!p.bodyArea(f,n.x,n.y,n.facing);
  if(f===521)n.casterOnly=n.cutInStart=true;
  if(f===534){n.casterOnly=false;n.cutInEnd=true;}
  if(f===536)n.soundFrame=536;
  if(f===537)n.shine=6867176;
  if(f===562)n.actionState=40;
  if(f===574)Object.assign(n,{pose:"idle",frame:1,actionState:0,actionLabel:"站立"});
 }
 return own(p,n);
}
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function readToushirouBishaHit(p,s){
 if(!isToushirouBisha(p,s)||s.pose!=="bisha"||!s.bodyWarm||!p.attackArea(s.frame,s.x,s.y,s.facing))return null;
 return s.frame<551?bs:bs2;
}
export function sampleToushirouBisha(p,s,a,target,{animation}={}){
 if(!animation||!target||!s||s.frame!==a.frame||a.cachedBodyFrame!==a.frame)return null;
 const hitVO=readToushirouBishaHit(p,s),mark=hitVO&&p.attackArea(s.frame,a.x,a.y,a.facing);
 const rect=mark&&stockSecondJIntersection(box(mark),box(target));
 return rect?Object.freeze({hitVO,rect}):null;
}
