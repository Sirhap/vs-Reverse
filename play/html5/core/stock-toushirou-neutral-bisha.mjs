import {hasToushirouGroundDashBishaGrant} from "./stock-ground-dash.mjs";
import {hasToushirouDefenseGrant} from "./stock-toushirou-defense.mjs";
// Ordinary #612 Bisha roots; the super has an independent attacker clock.
import {isOriginalToushirouNeutralBisha as neutral,isOriginalToushirouUpperBisha as upper,isOriginalToushirouSuperBisha as superArt} from "./original-stock-toushirou.mjs";
import {hasToushirouChainGrant} from "./stock-toushirou-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const signed=p=>neutral(p)||upper(p)||superArt(p);
const live=new WeakMap(),own=(p,s)=>(live.set(s,p),Object.freeze(s));
export const isToushirouBisha=(p,s)=>signed(p)&&live.get(s)===p;
const bs=Object.freeze({id:"bs",power:50,hitType:4,hitx:15,hity:0,hurtTime:400,hurtType:0,isBreakDef:false,isBisha:true});
const bs2=Object.freeze({...bs,id:"bs2",power:100,hitType:5,hitx:20,hurtTime:0,hurtType:1});
const sbs1=Object.freeze({...bs,id:"sbs1",hitType:6,hitx:10,hity:-3,hurtTime:500});
const sbs2=Object.freeze({...sbs1,id:"sbs2",hitType:1});
const sbs=Object.freeze({...sbs2,id:"sbs",hurtTime:0,hurtType:1});
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export function enterToushirouBisha(p,a,input,{enabled=true,x=a?.x,speedPlus=.5}={}){
 const superCast=superArt(p),up=upper(p),actionLabel=superCast?"超必杀":up?"上必杀":"必杀",cost=superCast?300:100;
 if(!enabled||!signed(p)||a?.id!=="toushirou"||a.actorSymbol!==612||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||
  !input?.super||(superCast?!input.down:!!input.up!==up||input.down)||a.qi<cost||![a.qi,x,a.y,speedPlus].every(Number.isFinite)||speedPlus<=0||![1,-1].includes(a.facing))return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
 const chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasToushirouChainGrant(a.candidateJ,actionLabel);
 const guard=superCast&&hasToushirouDefenseGrant(a);
 const dash=hasToushirouGroundDashBishaGrant(a);
 if(!free&&!chain&&!guard&&!dash)return null;
 return own(p,{pose:"bisha",up,superCast,frame:superCast?653:up?581:517,actionState:superCast?13:12,actionLabel,from:dash?"瞬步":free?a.pose:guard?"防御":a.candidateJ.actionLabel,qi:a.qi-cost,
  x:x+((a.vecX??0)+(a.vec2X??0))*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5),damping2X:a.damping2X??0,
  bodyWarm:true,casterOnly:false,cutInStart:false,cutInEnd:false,shine:null,soundFrame:null,slow:null,fireFrame:null});
}
export function stepToushirouBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x,speedPlus=.5}={}){
 if(!isToushirouBisha(p,s)||s.pose!=="bisha")throw TypeError("Expected a live #612 Bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(![x,speedPlus].every(Number.isFinite)||speedPlus<=0)throw TypeError("Invalid Bisha movement");
 const n={...s,cutInStart:false,cutInEnd:false,shine:null,soundFrame:null,slow:null,fireFrame:null};
 if(!s.casterOnly){n.x=x+s.vec2X*speedPlus;n.vec2X=damp(s.vec2X,s.damping2X*speedPlus/.5);}
 if(animation){
  const f=++n.frame;
  n.bodyWarm=!!p.bodyArea(f,n.x,n.y,n.facing);
  if(f===(s.superCast?656:s.up?583:521))n.casterOnly=n.cutInStart=true;
  if(f===(s.superCast?701:s.up?599:534)){n.casterOnly=false;n.cutInEnd=true;}
  if(f===536||f===597||f===601)n.soundFrame=f;
  if(f===537||f===600)n.shine=6867176;
  if(f===562||f===794)n.actionState=40;
  if(s.superCast){
   if([665,703,705].includes(f))n.soundFrame=f;
   if(f===702)n.slow=Object.freeze({factor:1.5,durationMs:500});
   if(f===704){n.fireFrame=f;n.shine=0xffffff;}
   if(f===705)n.shine=6867176;
  }
  if(f===(s.superCast?834:s.up?646:574))Object.assign(n,{pose:"idle",frame:1,actionState:0,actionLabel:"站立"});
 }
 return own(p,n);
}
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function readToushirouBishaHit(p,s){
 if(!isToushirouBisha(p,s)||s.pose!=="bisha"||!s.bodyWarm||!p.attackArea(s.frame,s.x,s.y,s.facing))return null;
 if(s.up)return s.frame<608?sbs1:s.frame<620?sbs2:sbs;
 return s.frame<551?bs:bs2;
}
export function sampleToushirouBisha(p,s,a,target,{animation}={}){
 if(!animation||!target||!s||s.frame!==a.frame||a.cachedBodyFrame!==a.frame)return null;
 const hitVO=readToushirouBishaHit(p,s),mark=hitVO&&p.attackArea(s.frame,a.x,a.y,a.facing);
 const rect=mark&&stockSecondJIntersection(box(mark),box(target));
 return rect?Object.freeze({hitVO,rect}):null;
}
