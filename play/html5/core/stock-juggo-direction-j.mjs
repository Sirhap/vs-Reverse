// Original #505 directional J: two non-damaging source target checks, then native follow-ups.
import {isOriginalJuggoDirectionJ} from "./original-stock-juggo.mjs";
import {hasJuggoChainGrant} from "./stock-juggo-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap();
const sign=(p,s)=>{const q=F(s);states.set(q,p);return q;};
const owns=(p,s)=>isOriginalJuggoDirectionJ(p)&&states.get(s)===p;
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef});
const hits=F({kj1:vo("kj1",100,3,10,0,600,0,false),kj2:vo("kj2",20,11,0,0,500,0,true),kj21:vo("kj21",50,0,-15,0,0,1,false)});
export const isJuggoDirectionJ=owns;
export function enterJuggoDirectionJ(pack,a,input,{enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!isOriginalJuggoDirectionJ(pack)||!enabled||a?.id!=="juggo"||a.actorSymbol!==505||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||
    ![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite)||!input?.attack||Boolean(input.up)===Boolean(input.down)||input.jump)return null;
 const down=!!input.down,group=down?"down-j":"up-j";
 const idle=a.active==="move"&&a.actionState===0&&a.pose==="idle",walk=!down&&a.active==="move"&&a.pose==="walk"&&a.actionState===0&&a.frame>=10&&a.frame<23&&a.vecX===7*a.facing;
 const chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasJuggoChainGrant(a.candidateJ,group);
 if(!idle&&!walk&&!chain)return null;
 const residual=a.vec2X??0,damping2X=a.damping2X??0;
 return sign(pack,{id:"juggo",actorSymbol:505,group,from:a.active==="candidate-j"?a.actionLabel:a.pose,x:x+((idle?0:a.vecX??0)+residual)*speedPlus,y:a.y,facing:a.facing,vec2X:decay(residual,damping2X*speedPlus/.5),damping2X,
  frame:down?195:258,actionLabel:down?"砍技1":"砍技2",actionState:11,pose:"attack",vecX:(down?10.5:14)*a.facing,vecY:0,dampingX:down?0:1.4,
  pendingEntry:true,steelBody:false,shadow:true,checking:down,branch:false,qiDelta:0,soundFrame:null,dustCue:false,event:"begin"});
}
export function stepJuggoDirectionJ(pack,s,{animation=false,worldRan=true,constrainedX=s.x,speedPlus=.5,targetBody=null,vec2X=s.vec2X??0,damping2X=s.damping2X??0}={}){
 if(!owns(pack,s))throw TypeError("Original Juggo directional J required");
 if(!worldRan)return s;
 let frame=s.frame,x=constrainedX+(s.pendingEntry?0:(s.vecX+vec2X)*speedPlus),v=s.pendingEntry?s.vecX:decay(s.vecX,s.dampingX*speedPlus/.5),
  v2=s.pendingEntry?vec2X:decay(vec2X,damping2X*speedPlus/.5),
  d=s.dampingX,checking=s.checking,shadow=s.shadow,steel=s.steelBody,branch=s.branch,actionLabel=s.actionLabel,actionState=s.actionState,qiDelta=0,soundFrame=null,dustCue=false,event=null;
 // The checker is not a HitVO; original renderCheckTargetHit uses target body intersection,
 // before action input. It must not manufacture damage or require a damage-capable victim.
 if(!s.pendingEntry&&checking&&stockSecondJIntersection(rect(pack.checkerArea(frame,x,s.y,s.facing)),rect(targetBody))){
  const down=s.group==="down-j";frame=down?221:277;actionLabel=down?"砍技12":"砍技21";v=down?10.5*s.facing:0;d=down?2.1:0;
  checking=false;shadow=false;branch=true;event="target-branch";
 }else if(animation){
  frame++;
  switch(frame){
   case 196:qiDelta=5;dustCue=true;steel=true;event="steel-dash";break;
   case 197:case 223:case 284:case 285:soundFrame=frame;break;
   case 222:qiDelta=5;shadow=false;break;
   case 225:case 227:steel=false;break;
   case 259:qiDelta=10;break;
   case 264:soundFrame=frame;checking=true;shadow=false;event="checker";break;
   case 237:case 268:case 290:checking=false;steel=false;actionState=40;event="end";break;
   case 209:case 242:case 276:case 301:return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,vec2X:v2,damping2X,checking:false,steelBody:false,shadow:false,pendingEntry:false,qiDelta:0,soundFrame:null,dustCue:false,event:"idle"});
  }
 }
 return sign(pack,{...s,x,frame,vecX:v,dampingX:d,vec2X:v2,damping2X,checking,shadow,steelBody:steel,branch,actionLabel,actionState,pendingEntry:false,qiDelta,soundFrame,dustCue,event});
}
export function readJuggoDirectionJHitVO(pack,s){
 return owns(pack,s)?hits[pack.attackId(s.frame)]??null:null;
}
export function hasJuggoDirectionJGrant(pack,s,next){
 return owns(pack,s)&&s.actionLabel==="砍技12"&&s.actionState===11&&s.frame>=232&&s.frame<237&&["neutral-bisha","super-bisha","u","dash"].includes(next);
}
