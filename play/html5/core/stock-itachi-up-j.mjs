// Ordinary #566 standing 砍技2. setHurtAction installs 砍技21 at F414.
// FighterMcCtrler.beHit calls doAction directly, retaining state 16 while
// clearing the grant. MainTimeline's second kj2 definition wins.
import {isOriginalItachiUpJ} from "./original-stock-itachi.mjs";
import {isItachiWalk} from "./stock-itachi-first-j.mjs";
import {readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const clocks=new WeakMap(),F=Object.freeze;
const own=(pack,s)=>{clocks.set(s,pack);return F(s);};
const vo=F({id:"kj2",power:120,hitType:6,hitx:0,hity:10,hurtTime:0,hurtType:1,isBreakDef:true});
export const isItachiUpJClock=(p,s)=>isOriginalItachiUpJ(p)&&clocks.get(s)===p;
export function enterItachiUpJ(p,a,input,{enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalItachiUpJ(p)||a?.id!=="itachi"||a.actorSymbol!==566||!a.alive||!a.grounded||a.inAir||
    a.active!=="move"||a.actionState!==0||a.vecY!==0||!(a.pose==="idle"&&a.frame===1&&a.vecX===0||isItachiWalk(a))||
    ![1,-1].includes(a.facing)||![a.x,a.y,speedPlus].every(Number.isFinite)||input?.up!==true||input.attack!==true||
    ["down","left","right","skill","super","special","guard","dash","assist","jump","catch","burst"].some(k=>input[k]))return null;
 return own(p,{frame:412,pose:"attack",actionLabel:"砍技2",actionState:11,x:a.x+a.vecX*speedPlus,y:a.y,facing:a.facing,
  vecX:0,vecY:0,dampingX:0,dampingY:0,qiDelta:0,soundFrame:null,counterGrant:false,slowCue:false});
}
export function triggerItachiCounter(p,a,incoming){
 const s=a?.itachiUpJ;
 if(!isItachiUpJClock(p,s)||!s.counterGrant||a.frame!==s.frame||!a.alive||a.actorSymbol!==566||
    a.active!=="itachi-up-j"||incoming!==readStockFirstJHitVO("ichigo"))return null;
 // Collision runs after the timeline: keep this callback’s signed StartSound,
 // including F414 when contact immediately replaces the pose with F451.
 return own(p,{...s,x:a.x,y:a.y,frame:451,actionLabel:"砍技21",counterGrant:false,slowCue:true,qiDelta:0});
}
export function stepItachiUpJ(p,s,{worldRan=true,animation=false,constrainedX=s?.x,target}={}){
 if(!isItachiUpJClock(p,s)||!Number.isFinite(constrainedX))return null;
 if(!worldRan)return s;
 const f=s.frame+Number(animation),warp=animation&&f===457&&target&&[target.x,target.y].every(Number.isFinite);
 const n={...s,frame:f,x:warp?target.x:constrainedX,y:warp?target.y:s.y,slowCue:false,qiDelta:animation&&f===413?10:0,
  soundFrame:animation&&[414,452,453,465].includes(f)?f:null,counterGrant:f>=414&&f<437};
 if(f===440||f===473)return F({...n,frame:1,pose:"idle",actionLabel:"站立",actionState:0});
 if(f===414)n.actionState=16;
 if(f===437)n.actionState=40;
 return own(p,n);
}
export function sampleItachiCounter(p,s,x,y,body){
 if(!isItachiUpJClock(p,s)||!body)return null;
 const mark=p.attackArea(s.frame,x,y,s.facing),box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
 const rect=mark&&stockSecondJIntersection(box(mark),box(body));
 return rect?{hitVO:vo,rect}:null;
}
