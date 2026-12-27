import {hasSasukeGroundDashBishaGrant} from "./stock-ground-dash.mjs";
import {isOriginalSasukeUpBisha} from "./original-stock-sasuke-up-bisha.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>{owners.set(s,p);return F(s);};
export const isSasukeUpBishaClock=(p,s)=>isOriginalSasukeUpBisha(p)&&owners.get(s)===p;
export function enterSasukeUpBisha(p,a,input,{enabled=true}={}){
 if(!isOriginalSasukeUpBisha(p)||!enabled||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||!a.alive||!a.grounded||a.inAir||
   a.qi<100||![a.qi,a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||input?.super!==true||input.up!==true||input.down)return null;
 if(!hasSasukeGroundDashBishaGrant(a)&&!(a.active==="move"&&a.actionState===0&&["walk","idle"].includes(a.pose)))return null;
 return own(p,{x:a.x,y:a.y,facing:a.facing,frame:611,qi:a.qi-100,pose:"bisha",actionLabel:"上必杀",actionState:12,casterOnly:false,bodyWarm:false,cues:F([]),shine:null,vecX:0});
}
export function stepSasukeUpBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x}={}){
 if(!isSasukeUpBishaClock(p,s)||s.pose!=="bisha")throw TypeError("Expected signed W+I");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const f=s.frame+Number(animation),n={...s,x,frame:f,cues:F([]),shine:null};
 if(animation){
  n.bodyWarm=f<=612||f>=636;
  if(f===613){n.casterOnly=true;n.cues=F([8]);}
  if(f===625){n.casterOnly=false;n.cues=F([118]);}
  if(f===626)n.cues=F([312]);
  if(f===627)n.shine=0xffffff;
  if(f===628)n.shine=648163;
  if(f===643)n.actionState=40;
  if(f===651)Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立",bodyWarm:false});
 }
 return own(p,n);
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const upperHit=id=>F({id,power:250,hitType:9,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:id==="sbs2"});
const hits=F({sbs:upperHit("sbs"),sbs2:upperHit("sbs2")});
export function sampleSasukeUpBisha(p,s,target){
 if(!isSasukeUpBishaClock(p,s)||s.casterOnly||s.pose!=="bisha"||s.frame<627||s.frame>642)return null;
 const isBreakDef=s.frame<=628,id=isBreakDef?"sbs2":"sbs",r=stockSecondJIntersection(rect(p.area(s.frame,s.x,s.y,s.facing,id+"atm")),rect(target));
 return r?F({sourceFrame:s.frame,rect:r,hitVO:hits[id]}):null;
}
