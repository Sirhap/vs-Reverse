// Original #425 F578 neutral I; F627 creates a stationary detached #230
// at target.x and target.y plus the source child offset, not following later.
import {isOriginalKarinNeutralBisha} from "./original-stock-karin.mjs";
import {hasKarinChainGrant} from "./stock-karin-first-j.mjs";
import {hasKarinGroundGrant} from "./stock-karin-ground.mjs";
import {hasKarinUpperFreeGrant} from "./stock-karin-upper-bisha.mjs";
import {isKarinGroundDashReceipt} from "./stock-ground-dash.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,clocks=new WeakMap(),attackers=new WeakMap(),issued=new WeakSet(),own=(m,p,s)=>(m.set(s,p),F(s));
const hitVO=F({id:"bs",power:230,hitType:5,hitx:5,hity:-3,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export const isKarinNeutralBishaClock=(p,s)=>isOriginalKarinNeutralBisha(p)&&clocks.get(s)===p;
export function enterKarinNeutralBisha(p,a,i,{enabled=true,entry,speedPlus=.5}={}){
 if(!enabled||!isOriginalKarinNeutralBisha(p)||a?.id!=="karin"||a.actorSymbol!==425||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||![1,-1].includes(a.facing)||i?.super!==true||i.up||i.down)return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasKarinChainGrant(a.candidateJ,"neutral-bisha"),dash=a.active==="dash"&&isKarinGroundDashReceipt(a.karinDash)&&a.frame>=25&&a.frame<32,
  from=a.active==="karin-ground"&&a.karinGround?.frame===a.frame&&hasKarinGroundGrant(entry?.karinDirections?.[a.karinGround.group],a.karinGround,"neutral-bisha"),
  heal=a.active==="karin-upper-bisha"&&a.karinUpperBisha?.frame===a.frame&&hasKarinUpperFreeGrant(entry?.karinUpperBisha,a.karinUpperBisha);
 if(!ordinary&&!chain&&!dash&&!from&&!heal)return null;
 return own(clocks,p,{id:"karin",actorSymbol:425,x:a.x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,qi:a.qi-100,frame:578,pose:"bisha",phase:"cast",actionLabel:"必杀",actionState:12,vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,bodyWarm:!!p.bodyArea(578,a.x,a.y,a.facing),fire:false,cues:F([]),shine:null});
}
export function stepKarinNeutralBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x,y=s?.y}={}){
 if(!isKarinNeutralBishaClock(p,s)||s.phase!=="cast")throw TypeError("Original Karin neutral Bisha clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,x,y,cues:F([]),shine:null,fire:false};
 if(animation){
  ++n.frame;if(n.frame===580)n.casterOnly=true;if(n.frame===623)n.casterOnly=false;
  if(n.frame===583||n.frame===627)n.cues=F([n.frame]);
  if(n.frame===627)Object.assign(n,{shine:16777215,fire:true});
  if(n.frame===635)n.actionState=40;
  if(n.frame===653)Object.assign(n,{frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立"});
  n.bodyWarm=n.frame===1||!!p.bodyArea(n.frame,x,y,n.facing);
 }
 return own(clocks,p,n);
}
export function spawnKarinNeutralAttacker(p,s,a,target,tick){
 if(!isKarinNeutralBishaClock(p,s)||!s.fire||issued.has(s)||a?.slot!=="p2"||a.actorSymbol!==425||a.frame!==s.frame||!target?.alive||![target.x,target.y,tick].every(Number.isFinite))return null;
 const place=p.attackerPlacement(s.frame);if(!place||place[0]!==230)return null;issued.add(s);
 return own(attackers,p,{id:"karin-neutral-"+tick,symbol:230,sourceFrame:s.frame,owner:"p2",facing:s.facing,x:target.x,y:target.y+place[1][5]/20,frame:1,applyG:false});
}
export function advanceKarinNeutralAttacker(p,s,{worldRan=true,animation=false}={}){
 if(!isOriginalKarinNeutralBisha(p)||attackers.get(s)!==p)return null;if(!worldRan||!animation)return s;
 const frame=s.frame+1;return frame===6?null:own(attackers,p,{...s,frame});
}
export function sampleKarinNeutralAttacker(p,s,target,body,{animation=false}={}){
 if(!isOriginalKarinNeutralBisha(p)||attackers.get(s)!==p||!animation||!target?.alive||target.slot!=="p1"||target.id!=="ichigo"||target.cachedBodyFrame!==target.frame||target.hitGap>0||target.canBeHit===false||target.isAllowBeHit===false)return null;
 const area=p.attackerArea(s.frame,s.x,s.y,s.facing),rect=area&&intersectStockBodies(area,body);
 return rect?F({hitVO,rect,sourceFrame:s.sourceFrame,detachedSymbol:230,karinAttacker:s}):null;
}
