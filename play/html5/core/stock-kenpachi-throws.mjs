// Both native #503 throws have an ordinary input proximity gate, followed by
// separately intersecting markers. Neither move grants entry Qi or snap-to-target.
import {isOriginalKenpachiThrow} from "./original-stock-kenpachi.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s));
const vo=(id,power,hitType,hitx,hity,hurtType=0)=>F({id,power,hitType,hitx,hity,hurtTime:hurtType?0:1000,hurtType,isBreakDef:hitType===11});
const hits={sh1atm:vo("sh1",0,11,0,0),sh2atm:vo("sh2",0,11,0,0),sh12atm:vo("sh12",50,3,5,0),sh22atm:vo("sh22",30,1,0,0),sh23atm:vo("sh23",100,5,15,-5,1)};
const source=(e,n)=>n===1?e.kenpachiThrow1:e.kenpachiThrow2,cast=[null,{start:490,end:504},{start:512,end:573}];
const warm=a=>a?.alive&&a.frame===a.cachedBodyFrame;
export function tickKenpachiThrow(entry,a,target,i,{body,targetBody,constrainedX=a.x,speedPlus=.5,attackBuffer,skillBuffer,animation=false,enabled=true}={}){
 if(!isOriginalKenpachiThrow(entry?.kenpachiThrow1,1)||!isOriginalKenpachiThrow(entry?.kenpachiThrow2,2)||a.id!=="kenpachi"||a.actorSymbol!==503||a.slot!=="p2"||!a.alive)return null;
 let s=a.kenpachiThrow,kind=s?.kind;
 if(a.active==="kenpachi-throw"){
  if(!s||states.get(s)!==source(entry,kind)||s.phase!=="throw")return null;
  s={...s,x:constrainedX+s.vec2X*speedPlus};
 }else{
  const active=t=>Number.isInteger(t?.left)&&t.left>0&&t.left<=6;
  kind=active(attackBuffer)?1:active(skillBuffer)?2:0;
  if(!enabled||!kind||(!i.left&&!i.right)||a.active!=="move"||a.actionState!==0||!["idle","walk"].includes(a.pose)||!warm(a)||!warm(target)||!a.grounded||!target.grounded||a.inAir||target.inAir||target.slot!=="p1"||target.id!=="ichigo"||(a.vec2Y??0)!==0||!body||!targetBody)return null;
  const x=constrainedX+((a.vecX??0)+(a.vec2X??0))*speedPlus;
  if(!stockJAllowsCatch({...a,x},{attackerBody:{...body,x:body.x+x-a.x},targetBody,targetY:target.y,targetActionState:target.actionState}))return null;
  s={kind,frame:cast[kind].start,phase:"throw",pose:"throw",actionLabel:"摔"+kind,actionState:11,x,y:a.y,facing:a.facing,vecX:0,vecY:0,vec2X:a.vec2X??0,damping2X:a.damping2X??0,bodyWarm:false,childTick:0};
 }
 s.vec2X=Math.sign(s.vec2X)*Math.max(0,Math.abs(s.vec2X)-s.damping2X*speedPlus/.5);
 s.cueFrame=null;if(animation){s.frame++;s.bodyWarm=true;if(s.frame>=532)s.childTick=Math.min(30,s.frame-532);
  if(source(entry,kind).sound(s.frame))s.cueFrame=s.frame;
  if(s.frame===cast[kind].end)Object.assign(s,{phase:"idle",frame:1,actionState:0,actionLabel:"站立",pose:"idle",bodyWarm:false});
 }
 return own(source(entry,kind),s);
}
export function sampleKenpachiThrow(e,a,b,target,{animation}={}){
 const s=a.kenpachiThrow,p=s&&source(e,s.kind);if(!s||!isOriginalKenpachiThrow(p,s.kind)||states.get(s)!==p||a.active!=="kenpachi-throw"||s.frame!==a.frame||!s.bodyWarm||!animation||!warm(a)||!warm(b)||!target||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap)return null;
 const h=hits[p.attackLabel(s.frame)],area=p.attackArea(s.frame,a.x,a.y,a.facing);if(!h||!area||h.hitType===11&&(!b.grounded||b.inAir))return null;
 const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height}),rect=stockSecondJIntersection(box(area),box(target));return rect?F({hitVO:h,rect,kenpachiThrow:true}):null;
}
